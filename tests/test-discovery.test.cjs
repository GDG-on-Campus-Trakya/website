const test = require('node:test');
const assert = require('node:assert/strict');

test('quiz routes use explicit URLs and preserve comparison query parameters', async () => {
  const { testRoute, turkishTestUrl } = await import('../i18n/test-routes.mjs');
  for (const prefix of ['', '/tr', '/en']) {
    for (const path of ['/sitene-test-ekle', '/testler', '/testler/crush', '/bilgi-testleri', '/bilgi-testleri/aura']) {
      assert.equal(testRoute(prefix + path), 'turkish');
    }
    for (const path of ['/personality-test', '/personality-test/tr-pop', '/personality-test/beni-ne-kadar-taniyorsun']) {
      assert.equal(testRoute(prefix + path), 'bilingual');
    }
    assert.equal(testRoute(prefix + '/personality-test/hangi-aura-uyesisin/meri'), 'personality');
    assert.equal(testRoute(prefix + '/events'), null);
    assert.equal(testRoute(prefix + '/testlerimiz'), null);
  }
  assert.equal(turkishTestUrl('test', 'sonuc', { via: ['a', 'b'], name: 'A & B' }),
    '/personality-test/test/sonuc?via=a&via=b&name=A+%26+B');
  assert.equal(turkishTestUrl('test', null, {}), '/personality-test/test');
});

test('each topic has multiple distinct destinations, a return path and one place in the index', async () => {
  const { topics, groups, topicLink, topicItems } = await import('../lib/test-topics.mjs');
  const { quizzes } = await import('../lib/knowledge/catalog.mjs');
  const { editorial } = await import('../lib/personality/editorial.mjs');
  const tests = Object.keys(editorial).map(slug => ({ slug, questionCount: 8 }));
  const grouped = groups.flatMap(([, slugs]) => slugs);
  assert.equal(new Set(grouped).size, grouped.length);
  assert.deepEqual(grouped.sort(), topics.map(t => t.slug).sort());
  assert.equal(new Set(topics.map(t => t.description)).size, topics.length);
  for (const topic of topics) {
    const entries = topicItems(topic, tests, quizzes);
    assert.ok(entries.length >= 2, topic.slug);
    assert.equal(entries.length, topic.knowledge.length + topic.personality.length);
    assert.equal(new Set(entries.map(item => item.href)).size, entries.length);
    for (const item of entries) {
      assert.ok(item.count > 0);
      const type = item.href.startsWith('/bilgi-testleri/') ? 'knowledge' : 'personality';
      assert.equal(topicLink(type, item.slug).href, '/testler/' + topic.slug);
    }
  }
  for (const { slug } of tests) assert.ok(topicLink('personality', slug), slug);
  for (const { slug } of quizzes) assert.ok(topicLink('knowledge', slug), slug);
  assert.equal(topicLink('knowledge', 'tr-pop').href, '/personality-test/tr-pop');
  assert.equal(topicLink('personality', 'future-quiz'), null);
});

test('all current quiz landing pages have individual introductions and cover descriptions', async () => {
  const { quizzes } = await import('../lib/knowledge/catalog.mjs');
  const { editorial } = await import('../lib/personality/editorial.mjs');
  const { combineTests } = await import('../lib/personality/catalog.mjs');
  const all = [...Object.values(editorial), ...quizzes];
  assert.equal(all.length, 99);
  assert.equal(new Set(all.map(item => item.intro)).size, all.length);
  for (const item of all) {
    assert.ok(item.imageAlt?.length > 10 && item.intro?.length > 60, item.slug || item.intro);
    assert.notEqual(item.imageAlt, item.title);
  }
  const replacement = { slug: 'hangi-aura-uyesisin', intro: 'CMS intro', imageAlt: 'CMS cover' };
  const [doc] = combineTests([{ data: replacement }]);
  assert.equal(doc.data.intro, replacement.intro);
  assert.equal(doc.data.imageAlt, replacement.imageAlt);
});

test('Radikal corrects the display name without breaking old result links or scores', async () => {
  const { combineTests } = await import('../lib/personality/catalog.mjs');
  const results = { yunus: { title: 'Grup Üyesi: Yunus Emre', description: 'Yunus Emre', imageUrl: '/old.jpg' } };
  const [doc] = combineTests([{ data: { slug: 'hangi-radikal-uyesisin', results } }]);
  assert.deepEqual(doc.data.results, {
    yunus: { title: 'Grup Üyesi: Yusuf Emre', description: 'Yusuf Emre', imageUrl: '/old.jpg' },
  });
});
