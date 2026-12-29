const hasText = value => typeof value === 'string' && value.trim().length > 0;

// The friend quiz uses an invitation and tr-pop is a collection, not a scored quiz.
export function canEmbed(test) {
  return Boolean(
    test?.order !== undefined &&
    typeof test.slug === 'string' && /^[a-z0-9-]+$/.test(test.slug) &&
    !['beni-ne-kadar-taniyorsun', 'tr-pop'].includes(test.slug) &&
    Array.isArray(test.questions) && test.questions.length &&
    test.questions.every(q => hasText(q?.question) && Array.isArray(q.options) &&
      q.options.length >= 2 && q.options.every(o => hasText(o?.text))) &&
    !Array.isArray(test.results) && Object.keys(test.results || {}).length &&
    Object.values(test.results).every(r => r && typeof r === 'object' && !Array.isArray(r))
  );
}

// Keep scoring keys and insertion order intact. No CMS metadata or remote media in the frame.
export function playerData(test, title) {
  return {
    title,
    questions: test.questions.map(({ question, options }) => ({
      question,
      options: options.map(({ text, points }) => ({ text, points: points || {} })),
    })),
    results: Object.fromEntries(Object.entries(test.results).map(([key, result]) => [
      key, {
        title: hasText(result.title) ? result.title : key,
        description: hasText(result.description) ? result.description : '',
        traits: Array.isArray(result.traits) ? result.traits.filter(hasText) : [],
      },
    ])),
  };
}

function attribute(text) {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function embedCode(pageUrl, title, locale, slug) {
  const src = new URL('/embed/' + locale + '/' + encodeURIComponent(slug), pageUrl);
  return `<iframe src="${attribute(src.href)}" title="${attribute(title)}" width="100%" height="560" style="display:block;border:0" loading="lazy" referrerpolicy="no-referrer"></iframe>`;
}
