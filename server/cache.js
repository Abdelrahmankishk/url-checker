const TTL_MS = 60 * 1000; // how long a result stays valid
const MAX_ENTRIES = 1000; // stops the cache from growing without limit

const cache = new Map();

export function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }

  return entry.value;
}

export function setCached(key, value) {
  if (cache.size >= MAX_ENTRIES) {
    cache.delete(cache.keys().next().value); // remove the oldest entry
  }
  cache.set(key, { value, expiresAt: Date.now() + TTL_MS });
}
