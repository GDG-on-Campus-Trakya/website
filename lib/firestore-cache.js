import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { getFirestore } from '@/utils/firebaseAdmin';
import { logger } from '@/utils/logger';

/**
 * Server-side Firestore reads shared through Next's Data Cache.
 *
 * React's cache() lives for one render, and `next build` renders every page on its own: each of
 * the 68 personality test pages read the whole collection again, about 3,300 reads per build.
 * unstable_cache keeps the result in .next/cache locally and in Vercel's Data Cache, which every
 * build worker, every later deploy and every ISR regeneration share, so a query reaches
 * Firestore about once an hour instead of once per page. Measured locally: ~200 reads for a
 * build with an empty cache, ~110 with a warm one. What is left is generateStaticParams, where
 * Next 14 skips the Data Cache (four routes, once per locale).
 *
 * Note: a revalidate shorter than a page's own lowers that page's ISR interval to match.
 */
export const HOUR = 3600;

// In development edits should show up quickly; production keeps the hour.
const DEV_REVALIDATE = 30;

// Part of every cache key. Vercel's Data Cache outlives deploys, so bump this when a reader's
// output changes shape and the previous deploy's entries must not be served.
const CACHE_VERSION = 1;

const NOT_FOUND = 'firestore-cache:not-found';

/** Firestore values to plain JSON: Timestamps become ISO strings. */
export function serialize(value) {
  if (value == null) return value;
  if (typeof value.toDate === 'function') return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(serialize);
  if (typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, serialize(entry)])
    );
  }
  return value;
}

/**
 * Wraps `read(db, ...args)` so its result is cached under `name` and the arguments.
 *
 * `read` must return plain JSON. Returning `undefined` means "not found": the caller gets
 * `fallback` and nothing is cached, so a document created later is seen on the next call.
 * Errors (and missing Admin credentials) are not cached either; they log and return `fallback`.
 */
export function cachedRead(name, read, { tags = [], revalidate = HOUR, fallback = null } = {}) {
  const load = async (...args) => {
    const db = getFirestore();
    if (!db) throw new Error('Firebase Admin is not configured');
    const value = await read(db, ...args);
    if (value === undefined) throw new Error(NOT_FOUND);
    return value;
  };
  // unstable_cache puts the callback's source text in the key. The minifier writes that text
  // differently in every server chunk and every build, so one query ended up under a dozen
  // keys and the next build found none of them. A fixed text keeps one key per query.
  load.toString = () => `firestore-cache:${name}`;

  const shared = unstable_cache(load, [name, `v${CACHE_VERSION}`], {
    tags,
    revalidate: process.env.NODE_ENV === 'development' ? DEV_REVALIDATE : revalidate,
  });

  return cache(async (...args) => {
    try {
      return await shared(...args);
    } catch (error) {
      if (error?.message !== NOT_FOUND) logger.error(`${name} could not be loaded:`, error);
      return fallback;
    }
  });
}
