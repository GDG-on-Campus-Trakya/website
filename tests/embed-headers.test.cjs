const assert = require('node:assert/strict');
const { test } = require('node:test');

// Next normally installs this global before loading its request helpers.
globalThis.AsyncLocalStorage ??= require('node:async_hooks').AsyncLocalStorage;
const { unstable_getResponseFromNextConfig } = require('next/experimental/testing/server');

async function headersFor(url) {
  const { default: nextConfig } = await import('../next.config.mjs');
  const { headers } = await unstable_getResponseFromNextConfig({ nextConfig, url });
  const directives = (headers.get('content-security-policy') || '').split(';')
    .map(value => value.trim().split(/\s+/))
    .filter(([name]) => name === 'frame-ancestors');
  assert.equal(directives.length, 1, `Expected one frame-ancestors policy for ${url}`);
  assert.equal(headers.get('x-content-type-options'), 'nosniff', url);
  return { headers, ancestors: directives[0].slice(1) };
}

test('localized quiz embeds allow HTTPS publishers and stay out of search', async () => {
  const allowed = ["'self'", 'https:'];
  if (process.env.NODE_ENV === 'development') {
    allowed.push('http://localhost:*', 'http://127.0.0.1:*');
  }
  for (const url of [
    '/embed/tr/hangi-radikal-uyesisin',
    '/embed/en/quiz-123',
    '/embed/tr/test-2?ref=publisher',
  ]) {
    const { headers, ancestors } = await headersFor(url);
    assert.equal(headers.has('x-frame-options'), false, url);
    assert.match(headers.get('x-robots-tag') || '', /\bnoindex\b/i, url);
    assert.ok(ancestors.includes("'self'") && ancestors.includes('https:'), url);
    assert.ok(ancestors.every(source => allowed.includes(source)), url);
  }
});

test('normal pages and near matches retain clickjacking protection', async () => {
  for (const url of [
    '/', '/admin', '/en/login', '/profile', '/api/health',
    '/personality-test/hangi-radikal-uyesisin', '/en/personality-test/quiz-123',
    '/embed', '/embed/tr', '/embed/quiz-123', '/embed/de/quiz-123',
    '/embed/tr/quiz-123/result', '/embed/en/test.js', '/embed/tr/invalid_slug',
    '/en/embed/tr/quiz-123', '/embedded/tr/quiz-123', '/?next=/embed/tr/quiz-123',
  ]) {
    const { headers, ancestors } = await headersFor(url);
    assert.equal(headers.get('x-frame-options'), 'SAMEORIGIN', url);
    assert.ok(ancestors.includes("'self'"), url);
    assert.ok(!ancestors.some(source => ['*', 'https:', 'http:'].includes(source)), url);
  }
});
