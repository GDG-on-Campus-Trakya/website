const test = require('node:test');
const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const { join } = require('node:path');

test('knowledge catalog has thirty distinct tests, credited local pictures and 300 different questions', async () => {
  const { quizzes, categories, knowledgeFor } = await import('../lib/knowledge/catalog.mjs');
  assert.equal(new Set(quizzes.map(q => q.slug)).size, 30);
  assert.deepEqual(Object.keys(categories).map(key => quizzes.filter(q => q.category === key).length), [10, 6, 5, 5, 4]);
  const prompts = new Set();
  for (const q of quizzes) {
    assert.match(q.slug, /^[a-z0-9-]+$/);
    assert.equal(q.questions.length, 10);
    assert.ok(q.description && q.title && q.sources.length);
    assert.ok(q.imageCredit.author && existsSync(join(__dirname, '../public', q.imageUrl)), q.slug);
    for (const url of [q.imageCredit.url, ...q.sources]) assert.equal(new URL(url).protocol, 'https:');
    if (q.personality) assert.ok(knowledgeFor(q.personality)?.href.startsWith('/bilgi-testleri/'));
    assert.equal(new Set(q.questions.map(item => item.correct)).size, 4);
    for (const item of q.questions) {
      assert.equal(item.options.length, 4);
      assert.equal(new Set(item.options).size, 4);
      assert.ok(item.options[item.correct] && item.prompt && item.explanation, item.prompt);
      prompts.add(item.prompt);
    }
  }
  assert.equal(prompts.size, 300);
  assert.equal(knowledgeFor('hangi-k-pop-grubuna-aitsin').href, '/bilgi-testleri/k-pop');
  assert.equal(knowledgeFor('hangi-winx-gucune-sahipsin').href, '/bilgi-testleri/winx');
  assert.equal(knowledgeFor('unrelated'), null);
});

test('all eleven scores work for each knowledge test and unanswered questions give no points', async () => {
  const { quizzes } = await import('../lib/knowledge/catalog.mjs');
  const { countCorrect, verdict } = await import('../lib/knowledge/score.mjs');
  for (const { questions } of quizzes) {
    assert.equal(countCorrect(questions, []), 0);
    for (let n = 0; n <= questions.length; n++) {
      const answers = questions.map(({ correct }, i) => i < n ? correct : (correct + 1) % 4);
      assert.equal(countCorrect(questions, answers), n);
      assert.equal(countCorrect(questions, answers.slice(0, n)), n);
      assert.ok(verdict(n, questions.length));
    }
  }
});

test('answer positions remain paired with their explanations', async () => {
  const { quizzes } = await import('../lib/knowledge/catalog.mjs');
  const { pop } = await import('../lib/knowledge/pop.mjs');
  const { series } = await import('../lib/knowledge/series.mjs');
  const { cartoons } = await import('../lib/knowledge/cartoons.mjs');
  const { games } = await import('../lib/knowledge/games.mjs');
  const { kpop } = await import('../lib/knowledge/kpop.mjs');
  for (const { slug, rows } of [...pop, ...series, ...cartoons, ...games, ...kpop]) {
    const { questions } = quizzes.find(q => q.slug === slug);
    rows.forEach((row, i) => {
      const parts = row.split('|');
      assert.equal(parts.length, 6);
      assert.equal(questions[i].options[questions[i].correct], parts[1]);
      assert.equal(questions[i].explanation, parts[5]);
    });
  }
});
