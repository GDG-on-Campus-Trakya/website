// A link to a quiz is shared between browsers. Its language must not depend
// on a previous visit, a locale cookie or the browser's Accept-Language.
export function testRoute(pathname) {
  const path = pathname.replace(/^\/(?:en|tr)(?=\/)/, '');
  if (/^\/(?:bilgi-testleri|testler|sitene-test-ekle)(?:\/|$)/.test(path)) return 'turkish';
  if (!/^\/personality-test(?:\/|$)/.test(path)) return null;
  if (/^\/personality-test(?:\/(?:tr-pop|beni-ne-kadar-taniyorsun))?\/?$/.test(path)) return 'bilingual';
  return 'personality';
}

export function turkishTestUrl(slug, result, query) {
  const path = [slug, result].filter(Boolean).map(encodeURIComponent).join('/');
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query || {})) {
    for (const item of [].concat(value)) if (item != null) params.append(key, item);
  }
  return '/personality-test/' + path + (params.size ? '?' + params : '');
}
