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

  return { url };
}
