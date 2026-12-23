import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import ipaddr from "ipaddr.js";
import { isAllowedPort } from "./validateUrl.js";

const MAX_REDIRECTS = 5;

export class BlockedUrlError extends Error {}
export class TooManyRedirectsError extends Error {}

// 'unicast' is a normal public address (not private, loopback, link-local, etc.)
const isPublic = (ip) => ipaddr.process(ip).range() === "unicast";

// Checks the IPs at connection time, so DNS can't change between check and request
function safeLookup(hostname, options, callback) {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err);
    if (!addresses.every((a) => isPublic(a.address))) {
      return callback(new BlockedUrlError());
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
}

function requestOnce(url, signal, method) {
  // IP addresses written directly in the URL skip the DNS lookup
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host) && !isPublic(host)) throw new BlockedUrlError();

  const client = url.protocol === "https:" ? https : http;
  const options = {
    method,
    lookup: safeLookup,
    signal,
    agent: false,
    headers: { "user-agent": "url-checker" },
  };
  console.log(method, url.href);

  return new Promise((resolve, reject) => {
    const req = client.request(url, options, (res) => {
      resolve({ status: res.statusCode, location: res.headers.location });
      res.destroy(); // we don't need the body
    });
    req.on("error", reject);
    req.end();
  });
}

// Follows redirects manually so every hop is checked
async function followRedirects(startUrl, signal, method) {
  let url = startUrl;

  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
    const { status, location } = await requestOnce(url, signal, method);

    if (![301, 302, 303, 307, 308].includes(status) || !location) return status;

    url = new URL(location, url);
    if (!["http:", "https:"].includes(url.protocol) || !isAllowedPort(url)) {
      throw new BlockedUrlError();
    }
  }

  throw new TooManyRedirectsError();
}

export async function getFinalStatus(url, signal) {
  try {
    const status = await followRedirects(url, signal, "HEAD");
    if (status < 400) return status;
  } catch (error) {
    // no point retrying a blocked URL or after the timeout
    if (error instanceof BlockedUrlError || signal.aborted) throw error;
  }

  return followRedirects(url, signal, "GET");
}
