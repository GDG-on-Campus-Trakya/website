// The remote hosts that images.remotePatterns in next.config.mjs allows. Keep the two in sync.
export const OPTIMIZED_HOSTS = new Set([
  "lh3.googleusercontent.com",
  "firebasestorage.googleapis.com",
  "storage.googleapis.com",
  "i.ibb.co",
  "pbs.twimg.com"
]);

function getAllowedStorageBuckets() {
  const buckets = new Set();
  const configuredBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (configuredBucket) buckets.add(configuredBucket);
  if (projectId) {
    buckets.add(`${projectId}.firebasestorage.app`);
    buckets.add(`${projectId}.appspot.com`);
  }
  return buckets;
}

// True only for HTTPS URLs hosted on OPTIMIZED_HOSTS (SSRF-safe for /og/image).
// When Firebase bucket env vars are configured, Firebase/GCS URLs are additionally
// locked to this project's own bucket so /og/image cannot be abused as an open proxy.
export function isAllowlistedRemoteImage(src) {
  if (typeof src !== "string" || !src) return false;
  try {
    const parsed = new URL(src);
    if (parsed.protocol !== "https:" || !OPTIMIZED_HOSTS.has(parsed.hostname)) {
      return false;
    }

    const buckets = getAllowedStorageBuckets();
    if (buckets.size > 0) {
      if (parsed.hostname === "firebasestorage.googleapis.com") {
        const match = /^\/v0\/b\/([^/]+)\/o\//.exec(parsed.pathname);
        return Boolean(match && buckets.has(decodeURIComponent(match[1])));
      }
      if (parsed.hostname === "storage.googleapis.com") {
        const match = /^\/([^/]+)\//.exec(parsed.pathname);
        return Boolean(match && buckets.has(decodeURIComponent(match[1])));
      }
    }

    return true;
  } catch {
    return false;
  }
}

// next/image throws for a host that remotePatterns does not list, and some older records link
// images on other sites. Pass `unoptimized={!canOptimizeImage(src)}` so those still render.
export function canOptimizeImage(src) {
  if (typeof src !== "string" || !src) return false;
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  return isAllowlistedRemoteImage(src);
}
