const MAX_URL_LENGTH = 2048;

// An empty port means the default one (80 for http, 443 for https)
export const isAllowedPort = (url) => ["", "80", "443"].includes(url.port);

export function validateUrl(input) {
  if (typeof input !== "string" || !input.trim()) {
    return { error: "Please enter a URL" };
  }

  const value = input.trim();
  const hasScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(value);
  const candidate = hasScheme ? value : `https://${value}`;

  if (!URL.canParse(candidate)) {
    return { error: "Please enter a valid URL" };
  }

  if (input.length > MAX_URL_LENGTH) {
    return { error: "URL is too long" };
  }

  const url = new URL(candidate);

  if (!["http:", "https:"].includes(url.protocol)) {
    return { error: "Only http and https URLs are supported" };
  }
  if (url.username || url.password) {
    return { error: "URLs with a username or password are not allowed" };
  }
  // Without a scheme, require a dot so plain words like "hello" are rejected
  if (!hasScheme && !url.hostname.includes(".")) {
    return { error: "Please enter a valid URL" };
  }

  if (!isAllowedPort(url)) {
    return { error: "Only ports 80 and 443 are allowed" };
  }

  return { url };
}
