const result = (code, message) => ({ code, message });

const STATUS_RESULTS = {
  401: result("AUTH_REQUIRED", "The site is up but requires authentication"),
  403: result(
    "FORBIDDEN",
    "The site is up but refused access (it may be blocking automated requests)",
  ),
  404: result("PAGE_NOT_FOUND", "The server is up but the page was not found"),
  429: result(
    "TARGET_RATE_LIMITED",
    "The site is up but is rate limiting requests. Try again later",
  ),
};

export function describeStatus(status) {
  if (status >= 200 && status < 300) {
    return result("OK", "The URL is working and returned a valid response");
  }
  if (STATUS_RESULTS[status]) return STATUS_RESULTS[status];
  if (status >= 500) {
    return result("SERVER_ERROR", "The server responded with a server error");
  }
  return result(
    "INVALID_RESPONSE",
    "The URL is reachable but did not return a valid response",
  );
}

const ERROR_RESULTS = {
  ENOTFOUND: result("DNS_NOT_FOUND", "Domain not found"),
  EAI_AGAIN: result("DNS_LOOKUP_FAILED", "DNS lookup failed. Try again later"),
  ECONNREFUSED: result(
    "CONNECTION_REFUSED",
    "The server refused the connection",
  ),
  ECONNRESET: result(
    "CONNECTION_RESET",
    "The server closed the connection unexpectedly",
  ),
  ETIMEDOUT: result("TIMEOUT", "The server took too long to respond"),
  CERT_HAS_EXPIRED: result("SSL_EXPIRED", "The SSL certificate has expired"),
  ERR_TLS_CERT_ALTNAME_INVALID: result(
    "SSL_DOMAIN_MISMATCH",
    "The SSL certificate does not match the domain",
  ),
  DEPTH_ZERO_SELF_SIGNED_CERT: result(
    "SSL_SELF_SIGNED",
    "The SSL certificate is self-signed",
  ),
  SELF_SIGNED_CERT_IN_CHAIN: result(
    "SSL_UNTRUSTED",
    "The SSL certificate is not trusted",
  ),
  UNABLE_TO_VERIFY_LEAF_SIGNATURE: result(
    "SSL_UNVERIFIED",
    "The SSL certificate could not be verified",
  ),
};

export function describeError(error) {
  return (
    ERROR_RESULTS[error.code] ??
    result("CONNECTION_FAILED", "Could not connect to the URL")
  );
}
