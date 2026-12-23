const MAX_URL_LENGTH = 2048;

export const isAllowedPort = (url) => ["", "80", "443"].includes(url.port);

const invalid = (code, message) => ({ error: { code, message } });

export function validateUrl(input) {
  if (typeof input !== "string" || !input.trim()) {
    return invalid("URL_REQUIRED", "Please enter a URL");
  }
  if (input.length > MAX_URL_LENGTH) {
    return invalid("URL_TOO_LONG", "URL is too long");
  }

  const value = input.trim();
  const hasScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(value);
  const candidate = hasScheme ? value : `https://${value}`;

  if (!URL.canParse(candidate)) {
    return invalid("INVALID_URL", "Please enter a valid URL");
  }

  const url = new URL(candidate);

  if (!["http:", "https:"].includes(url.protocol)) {
    return invalid(
      "UNSUPPORTED_PROTOCOL",
      "Only http and https URLs are supported",
    );
  }
  if (url.username || url.password) {
    return invalid(
      "CREDENTIALS_NOT_ALLOWED",
      "URLs with a username or password are not allowed",
    );
  }
  if (!hasScheme && !url.hostname.includes(".")) {
    return invalid("INVALID_URL", "Please enter a valid URL");
  }
  if (!isAllowedPort(url)) {
    return invalid("PORT_NOT_ALLOWED", "Only ports 80 and 443 are allowed");
  }

  return { url };
}
