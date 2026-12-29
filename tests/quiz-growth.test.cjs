const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { actions, validMetric, metricAction, dateKey, totals } = require('../lib/personality/metrics.mjs');
const { encore } = require('../lib/personality/encore.mjs');
const { topicLink } = require('../lib/test-topics.mjs');
const { catalog } = require('../lib/personality/catalog.mjs');
const { quizzes } = require('../lib/knowledge/catalog.mjs');

test('new scenarios have distinct questions and connect back to their own topic', () => {
  const questions = new Set();
  for (const q of encore) {
    assert.equal(q.prompts.length, 8);
    const parent = q.topic === 'tr-pop' ? '/personality-test/tr-pop' : '/testler/' + q.topic;
    assert.equal(topicLink('personality', q.slug).href, parent);
    assert.ok(catalog.some(t => t.data.slug === q.slug));
    for (const prompt of q.prompts) {
      const question = prompt.split('|')[0];
      assert.ok(!questions.has(question), question);
      questions.add(question);
    }
  }
  assert.equal(questions.size, 120);
});

test('metrics only accept known quiz slugs and individual actions, never answers or results', () => {
  const known = new Set(quizzes.map(q => q.slug));
  const slug = quizzes[0].slug;
  for (const action of actions) {
    assert.ok(validMetric({ slug, action }, known));
    assert.ok(!validMetric({ slug, action, answers: [1] }, known));
    assert.ok(!validMetric({ slug, action, result: 'private' }, known));
  }
  for (const invalid of [null, [], { slug, action:'anything' }, {slug:'__proto__', action:'start'}])
    assert.equal(validMetric(invalid, known), false);
  assert.equal(metricAction('quiz_share_intent'), 'intent');
  assert.equal(metricAction('quiz_embed_copy','iframe'), 'embed');
  assert.equal(metricAction('quiz_embed_copy','link'), 'link');
});

test('Istanbul day boundary and multi-day totals distinguish dialog clicks from shares', () => {
  assert.equal(dateKey(Date.parse('2026-12-27T21:00:00Z')), '2026-12-28');
  const [a,b] = totals([{a:{start:3,intent:2}, b:{start:1}}, {a:{start:1,complete:2,share:1}}]);
  assert.deepEqual([a.slug,a.start,a.complete,a.intent,a.share,b.share], ['a',4,2,2,1,0]);
});

test('no tracking before consent, and no credentials, referrer or channel in the post', async () => {
  const source = fs.readFileSync('lib/personality/analytics.js','utf8').replace(/^import .*$/gm,'').replace('export ', '');
  const calls = [];
  let consent = false;
  const track = new Function('canUseAnalytics','metricAction','fetch', source + '; return trackQuiz;')(
    () => consent, metricAction, (...args) => calls.push(args));
  await track('quiz_start','crush');
  assert.equal(calls.length, 0);
  consent = true;
  await track('quiz_share_intent','crush','channel');
  const [[url, options]] = calls;
  assert.equal(url, '/api/quiz-metrics');
  assert.equal(options.credentials, 'omit');
  assert.equal(options.referrerPolicy, 'no-referrer');
  assert.deepEqual(JSON.parse(options.body), {slug:'crush', action:'intent'});
});

test('only consented same-origin production events increment the daily quiz counters', async () => {
  const source = fs.readFileSync('app/api/quiz-metrics/route.js', 'utf8')
    .replace(/^import .*$/gm, '').replace(/^export /gm, '');
  const writes = [];
  const db = { collection: name => ({ doc: day => ({
    set: (data, options) => writes.push({name, day, data, options}),
  }) }) };
  const env = { VERCEL_ENV: 'preview' };
  const slug = 'hangi-perma-sarkisisin';
  const post = new Function('process','editorial','quizzes','getFirestore','FieldValue',
    'dateKey','validMetric','rateLimit', source + '; return POST;')(
    {env}, {[slug]:{}}, [], () => db, {increment: n => ({increment:n})},
    () => '2026-12-29', validMetric, () => ({allowed:true}));
  const send = async (extra = {}, overrides = {}) => {
    const body = JSON.stringify({slug, action:'start', ...extra});
    const headers = new Headers({'sec-fetch-site':'same-origin','content-type':'application/json',
      'content-length':String(Buffer.byteLength(body)), 'x-quiz-consent':'yes', ...overrides});
    return (await post({ headers, json: async () => JSON.parse(body) })).status;
  };
  assert.equal(await send(), 204);
  env.VERCEL_ENV = 'production';
  assert.equal(await send({}, {'sec-fetch-site':'cross-site'}), 403);
  assert.equal(await send({}, {'x-quiz-consent':'no'}), 403);
  assert.equal(await send({answers:[1]}), 400);
  assert.equal(await send({slug:'unknown'}), 400);
  assert.equal(writes.length, 0);
  assert.equal(await send(), 204);
  assert.deepEqual(writes, [{name:'quiz_daily', day:'2026-12-29',
    data:{[slug]:{start:{increment:1}}}, options:{merge:true}}]);
});
