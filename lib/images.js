// The remote hosts that images.remotePatterns in next.config.mjs allows. Keep the two in sync.
export const OPTIMIZED_HOSTS = new Set([
  "lh3.googleusercontent.com",
  "firebasestorage.googleapis.com",
  "storage.googleapis.com",
  "i.ibb.co",
  "pbs.twimg.com"
]);

// True only for HTTPS URLs hosted on OPTIMIZED_HOSTS (SSRF-safe for /og/image).
export function isAllowlistedRemoteImage(src) {
  if (typeof src !== "string" || !src) return false;
  try {
    const parsed = new URL(src);
    return parsed.protocol === "https:" && OPTIMIZED_HOSTS.has(parsed.hostname);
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
