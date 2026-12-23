const STATUS_MESSAGES = {
  401: "The site is up but requires authentication",
  403: "The site is up but refused access (it may be blocking automated requests)",
  404: "The server is up but the page was not found",
  429: "The site is up but is rate limiting requests. Try again later",
};

export function describeStatus(status) {
  if (status >= 200 && status < 300)
    return "The URL is working and returned a valid response";
  if (STATUS_MESSAGES[status]) return STATUS_MESSAGES[status];
  if (status >= 500) return "The server responded with a server error";
  return "The URL is reachable but did not return a valid response";
}

const ERROR_MESSAGES = {
  ENOTFOUND: "Domain not found",
  EAI_AGAIN: "DNS lookup failed. Try again later",
  ECONNREFUSED: "The server refused the connection",
  ECONNRESET: "The server closed the connection unexpectedly",
  ETIMEDOUT: "The server took too long to respond",
  CERT_HAS_EXPIRED: "The SSL certificate has expired",
  ERR_TLS_CERT_ALTNAME_INVALID: "The SSL certificate does not match the domain",
  DEPTH_ZERO_SELF_SIGNED_CERT: "The SSL certificate is self-signed",
  SELF_SIGNED_CERT_IN_CHAIN: "The SSL certificate is not trusted",
  UNABLE_TO_VERIFY_LEAF_SIGNATURE: "The SSL certificate could not be verified",
};

export function describeError(error) {
  return ERROR_MESSAGES[error.code] ?? "Could not connect to the URL";
}
