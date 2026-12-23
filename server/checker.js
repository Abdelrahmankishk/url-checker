import {
  getFinalStatus,
  BlockedUrlError,
  TooManyRedirectsError,
} from "./safeRequest.js";
import { describeStatus, describeError } from "./describe.js";
import { getCached, setCached } from "./cache.js";
import { withLimit } from "./limiter.js";

const inFlight = new Map(); // checks that are currently running

async function runCheck(url) {
  console.log("Checking:", url.href); // temporary, for testing

  const signal = AbortSignal.timeout(5000);

  try {
    const status = await getFinalStatus(url, signal);

    return {
      working: true,
      valid: status >= 200 && status < 300,
      status,
      message: describeStatus(status),
    };
  } catch (error) {
    if (error instanceof BlockedUrlError) throw error;

    let message = describeError(error);
    if (signal.aborted) message = "The server took too long to respond";
    if (error instanceof TooManyRedirectsError) message = "Too many redirects";

    return { working: false, valid: false, status: null, message };
  }
}

export async function checkUrl(url) {
  const key = url.href;

  const cached = getCached(key);
  if (cached) return cached;

  if (inFlight.has(key)) return inFlight.get(key);

  const promise = withLimit(() => runCheck(url))
    .then((result) => {
      setCached(key, result);
      return result;
    })
    .finally(() => inFlight.delete(key));

  inFlight.set(key, promise);
  return promise;
}
