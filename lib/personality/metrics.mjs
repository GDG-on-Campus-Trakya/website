export const actions = ['start','complete','share','copy','intent','download','embed','link'];

export function metricAction(event, channel) {
  if (event === 'quiz_embed_copy') return channel === 'link' ? 'link' : 'embed';
  if (event === 'quiz_share_intent') return 'intent';
  return event.replace(/^quiz_/, '');
}

export function validMetric(data, known) {
  return !!data && Object.keys(data).length === 2 && known.has(data.slug) && actions.includes(data.action);
}

export function dateKey(now = Date.now()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(now);
}

export function totals(days) {
  const sums = new Map();
  for (const day of days) {
    for (const [slug, counts] of Object.entries(day)) {
      const row = sums.get(slug) || { slug };
      for (const key of actions) row[key] = (row[key] || 0) + (counts[key] || 0);
      sums.set(slug, row);
    }
  }
  return [...sums.values()].sort((a,b) => b.start - a.start || b.complete - a.complete);
}
