const test = require('node:test');
const assert = require('node:assert/strict');
const { canEmbed, playerData, embedCode } = require('../lib/personality/embed.mjs');
const { catalog } = require('../lib/personality/catalog.mjs');

test('only published, playable personality quizzes can be embedded', () => {
  const quiz = catalog[0].data;
  const question = quiz.questions[0];
  assert.equal(canEmbed(null), false);
  assert.equal(canEmbed({ ...quiz, order: 0 }), true);
  for (const slug of ['tr-pop', 'beni-ne-kadar-taniyorsun', '../admin', 'a/b', '']) {
    assert.equal(canEmbed({ ...quiz, slug }), false, slug);
  }
  for (const invalid of [
    { order: undefined }, { results: {} }, { results: [{}] }, { results: { bad: null } },
    { questions: [] }, { questions: [null] }, { questions: [{ ...question, question: ' ' }] },
    { questions: [{ ...question, options: question.options.slice(0, 1) }] },
    { questions: [{ ...question, options: [question.options[0], {}] }] },
  ]) assert.equal(canEmbed({ ...quiz, ...invalid }), false);
});

test('the embedded player preserves scoring and tie order without CMS metadata or images', () => {
  for (const { data } of catalog) {
    assert.ok(canEmbed(data), data.slug);
    const player = playerData(data, 'Localized title');
    assert.deepEqual(Object.keys(player).sort(), ['questions', 'results', 'title']);
    assert.equal(player.title, 'Localized title');
    assert.deepEqual(player.questions, data.questions, data.slug);
    // pickResult uses the first result as fallback and scores in insertion order.
    assert.deepEqual(Object.keys(player.results), Object.keys(data.results));
    const scoringOrder = quiz => quiz.questions.map(q => q.options.map(o => Object.keys(o.points)));
    assert.deepEqual(scoringOrder(player), scoringOrder(data));
    for (const [key, { title, description, traits }] of Object.entries(data.results)) {
      assert.deepEqual(player.results[key], { title, description, traits });
    }
  }
});

test('publisher code escapes the title and only carries the quiz locale and slug', () => {
  const code = embedCode('https://example.org/en/personality-test/demo?via=link#compare=a',
    'A & B "><script>İçerik</script>', 'en', 'demo');
  assert.ok(code.includes('src="https://example.org/embed/en/demo"'));
  assert.ok(code.includes('title="A &amp; B &quot;&gt;&lt;script&gt;İçerik&lt;/script&gt;"'));
  assert.match(code, /referrerpolicy="no-referrer"/);
  assert.doesNotMatch(code, /<script|compare=|via=/);
});
