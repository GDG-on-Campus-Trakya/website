const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');

function loadEsm(relPath, mocks = {}) {
  const fullPath = path.join(ROOT, relPath);
  let src = fs.readFileSync(fullPath, 'utf8');
  const exportedFns = [];
  src = src
    .replace(/import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?/g, (_, names, spec) => {
      const destructured = names.replace(/\s+as\s+/g, ': ');
      return `const {${destructured}} = __require(${JSON.stringify(spec)});`;
    })
    .replace(/export\s+const\s+(\w+)\s*=/g, 'const $1 = exports.$1 =')
    .replace(/export\s+function\s+(\w+)/g, (_, name) => {
      exportedFns.push(name);
      return `function ${name}`;
    });
  src += '\n' + exportedFns.map((n) => `exports.${n} = ${n};`).join('\n');

  const exportsObj = {};
  const ctx = {
    exports: exportsObj,
    process,
    URL,
    Date,
    Math,
    Set,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    encodeURIComponent,
    decodeURIComponent,
    __require: (spec) => {
      if (mocks[spec]) return mocks[spec];
      throw new Error(`Unexpected import ${spec}`);
    },
  };
  vm.runInNewContext(src, ctx);
  return exportsObj;
}

function loadPersonalitySeo() {
  const slug = loadEsm('lib/slug.js');
  const result = loadEsm('lib/personality-result.js', { './slug': slug });
  return loadEsm('lib/personality-seo.js', { './personality-result': result });
}

test('each editorial cover links to a source and only declares a license with a matching link', async () => {
  const { catalog } = await import('../lib/personality/catalog.mjs');
  const { coverCredits } = await import('../lib/personality/cover-credits.mjs');
  assert.deepEqual(Object.keys(coverCredits).sort(), catalog.map(({ data }) => data.imageUrl).sort());
  for (const [file, credit] of Object.entries(coverCredits)) {
    assert.ok(credit.title && credit.author, file);
    assert.equal(new URL(credit.url).protocol, 'https:', file);
    assert.equal(Boolean(credit.license), Boolean(credit.licenseUrl), file);
    if (credit.licenseUrl) {
      const expected = credit.author === 'GDG Trakya · Lucide' ? 'lucide.dev' : 'creativecommons.org';
      assert.equal(new URL(credit.licenseUrl).hostname, expected);
    }
  }
});

test('all 143 editorial results have local pictures and preserve attribution when shared', async () => {
  const { catalog } = await import('../lib/personality/catalog.mjs');
  const { publicTest, findResult } = loadEsm('lib/personality-result.js', { './slug': loadEsm('lib/slug.js') });
  const images = new Set();
  let total = 0;
  for (const { data } of catalog) {
    const shared = publicTest(data).results;
    assert.equal(new Set(shared.map(item => item.imageUrl)).size, shared.length, data.slug);
    for (const item of shared) {
      const result = findResult(data, item.slug);
      const credit = result.imageCredit;
      assert.match(item.imageUrl, /^\/test-(results|covers)\/[a-z0-9-]+\.webp$/);
      assert.equal(item.imageUrl, result.imageUrl);
      assert.ok(fs.existsSync(path.join(ROOT, 'public', item.imageUrl)), item.imageUrl);
      assert.ok(credit.author && item.imageSource.includes(credit.author));
      assert.equal(new URL(credit.url).protocol, 'https:');
      if (credit.license) {
        assert.ok(item.imageSource.includes(credit.license));
        assert.equal(new URL(credit.licenseUrl).hostname,
          credit.author === 'GDG Trakya · Lucide' ? 'lucide.dev' : 'creativecommons.org');
      }
      images.add(item.imageUrl);
      total++;
    }
  }
  assert.equal(total, 143);
  assert.equal(images.size, 114);
  const results = slug => catalog.find(({ data }) => data.slug === slug).data.results;
  assert.equal(results('hangi-tr-pop-uyesisin').meri.imageUrl, '/test-results/aura-meri.webp');
  assert.equal(results('hangi-winx-gucune-sahipsin').ates.imageUrl, '/test-results/winx-bloom.webp');
  assert.notEqual(results('hangi-vibe-uyesisin').arda.imageUrl,
    results('hangi-crush-uyesiyle-en-iyi-arkadas-olurdun').arda.imageUrl);
});

test('editorial catalog has unique URLs, covers and achievable results', async () => {
  const { catalog, combineTests } = await import('../lib/personality/catalog.mjs');
  const { pickResult, findResult } = loadEsm('lib/personality-result.js', { './slug': loadEsm('lib/slug.js') });
  const seo = loadPersonalitySeo();
  assert.equal(catalog.length, 30);
  assert.equal(catalog.filter(({ data }) => seo.isTrPop(data)).length, 16);
  assert.equal(new Set(catalog.map(({ data }) => data.slug)).size, catalog.length);
  const cms = { docId: 'cms', data: { ...catalog[0].data, title: 'Edit' } };
  const merged = combineTests([cms]);
  assert.equal(merged.length, catalog.length);
  assert.equal(merged[0].data.title, 'Edit');
  for (const { data } of catalog) {
    assert.match(data.slug, /^[a-z0-9-]+$/);
    assert.ok(fs.existsSync(path.join(ROOT, 'public', data.imageUrl)));
    assert.equal(data.questions.length, 8);
    for (const { question, options } of data.questions) {
      assert.ok(question && options.length >= 3 && options.length <= 4);
      assert.equal(new Set(options.map(o => o.text)).size, options.length);
      for (const { text, points } of options) {
        assert.ok(text && Object.keys(points).length);
        assert.ok(Object.keys(points).every(k => data.results[k]));
      }
    }
    for (const key of Object.keys(data.results)) {
      const choices = data.questions.map(q => q.options.findIndex(o => o.points[key]));
      assert.ok(choices.every(i => i >= 0));
      const winner = pickResult(data, choices);
      assert.equal(winner.key, key);
      assert.equal(winner.imageUrl, data.results[key].imageUrl);
      assert.equal(winner.imageCredit.url, data.results[key].imageCredit.url);
      assert.equal(findResult(data, winner.slug).key, key);
    }
  }
});

test('paired tests link back to each other and preserve the original Aura URL', async () => {
  const { combineTests } = await import('../lib/personality/catalog.mjs');
  const seo = loadPersonalitySeo();
  const tests = combineTests(['hangi-aura-uyesisin', 'hangi-winx-karakterisin',
    'hangi-harry-potter-karakterisin', 'hangi-hogwarts-binasina-aitsin'].map(slug => ({ data: { slug } })))
    .map(entry => entry.data);
  assert.equal(tests[0].title, 'Hangi Aura Kızısın?');
  assert.equal(tests[0].slug, 'hangi-aura-uyesisin');
  assert.equal(seo.pickRelatedTests(tests[1], tests)[0].slug, 'hangi-winx-gucune-sahipsin');
  assert.equal(seo.pickRelatedTests(tests[2], tests)[0].slug, tests[3].slug);
  assert.equal(seo.pickRelatedTests(tests[3], tests)[0].slug, tests[2].slug);
});

test('friend invites reject malformed codes and score only correct guesses', async () => {
  const { preferences, readInvite, scoreGuesses } = await import('../lib/personality/friends.mjs');
  for (const hash of ['', '#v1-000', '#v1-00000004', '#v2-00000000', '#v1-000000001']) {
    assert.equal(readInvite(hash), null);
  }
  const key = readInvite('#v1-01230123');
  for (const questions of Object.values(preferences)) {
    assert.equal(questions.length, key.length);
    assert.ok(questions.every(q => q.length === 5));
  }
  assert.equal(scoreGuesses(key, key), 8);
  assert.equal(scoreGuesses(key, Array(8).fill(0)), 2);
});

test('personality-seo builds CTR-focused titles without club suffix bloat', () => {
  const seo = loadPersonalitySeo();
  const aura = { slug: 'hangi-aura-uyesisin', title: 'Hangi Aura Kızısın?', intro: 'Hangi Aura üyesisin?' };
  assert.match(seo.buildTestSeoTitle(aura, 'tr'), /^Hangi Aura Kızısın\?.*Aura Testi$/);
  assert.equal(seo.buildTestSeoDescription(aura, 'tr'), aura.intro);

  const lol = {
    slug: 'hangi-league-of-legends-karakterisin',
    title: 'Hangi League of Legends Karakterisin?',
    questionCount: 7,
  };
  const lolTitle = seo.buildTestSeoTitle(lol, 'tr');
  assert.match(lolTitle, /League of Legends \(LoL\)/);
  assert.match(lolTitle, /Kişilik Testi/);
  assert.doesNotMatch(lolTitle, /GDG on Campus Trakya/);

  const crush = {
    slug: 'hangi-crush-uyesisin-kapsamli-karakter-testi',
    title: 'Hangi Crush Üyesisin? - Kapsamlı Karakter Testi',
    questionCount: 5,
  };
  assert.equal(seo.buildTestSeoTitle(crush, 'tr'), 'Hangi Crush Üyesisin? 5 Soruluk Crush Testi');

  const medcezir = {
    slug: 'hangi-medcezir-karakterisin',
    title: 'Hangi Medcezir Karakterisin ?',
    questionCount: 12,
  };
  assert.equal(
    seo.buildTestSeoTitle(medcezir, 'tr'),
    'Hangi Medcezir Karakterisin? — 12 Soruluk Kişilik Testi'
  );
});

test('personality-seo enriches entity-less descriptions with real result names and clips to <= 158 chars', () => {
  const seo = loadPersonalitySeo();

  const lol = {
    slug: 'hangi-league-of-legends-karakterisin',
    title: 'Hangi League of Legends Karakterisin?',
    description: 'LoL evreninde hangi karakterin ruhuna sahipsin? Cevapla ve öğren!',
    questionCount: 7,
    results: {
      jinx: { title: 'Jinx', description: 'Kaotik enerji.', traits: ['Cesur'] },
      lux: { title: 'Lux', description: 'Işık saçan.', traits: ['Pozitif'] },
      yasuo: { title: 'Yasuo', description: 'Yalnız savaşçı.', traits: ['Özgür'] },
    },
  };
  const desc = seo.buildTestSeoDescription(lol, 'tr');
  assert.ok(desc.length <= 158, `Expected <= 158 chars, got ${desc.length}: ${desc}`);
  assert.match(desc, /Jinx/);
  assert.match(desc, /Lux/);
  assert.match(desc, /Yasuo/);

  const winx = {
    slug: 'hangi-winx-karakterisin',
    title: 'Hangi Winx Karakterisin?',
    description:
      'Alfea Koleji’nde hangi peri sınıfındasın? Büyülü kişiliğin Bloom, Stella, Flora, Tecna, Musa ya da Layla’dan hangisine benziyor keşfet.',
    questionCount: 12,
    results: {
      bloom: { title: 'Bloom', description: 'Ejderha ateşi.' },
      stella: { title: 'Stella', description: 'Güneş ve ay.' },
    },
  };
  const winxDesc = seo.buildTestSeoDescription(winx, 'tr');
  assert.ok(winxDesc.length <= 158);
  assert.match(winxDesc, /Bloom/);
  assert.doesNotMatch(winxDesc, /Sonuçlar:/);
  assert.doesNotMatch(desc, /…$/);
});

test('personality-seo detects Turkish-only tests accurately so /en/ duplicates stay out of sitemap', () => {
  const seo = loadPersonalitySeo();
  assert.equal(seo.hasEnglishTranslation({ title: 'Hangi Kahvesin?' }), false);
  assert.equal(seo.hasEnglishTranslation({ title: 'Hangi Kahvesin?', titleEn: 'Hangi Kahvesin?' }), false);
  assert.equal(seo.hasEnglishTranslation({ title: 'Hangi Kahvesin?', titleEn: 'Which Coffee Are You?' }), true);
});

test('personality-seo clusters related tests by topic before falling back to neighbours', () => {
  const seo = loadPersonalitySeo();
  const all = [
    { slug: 'hangi-kahvesin', title: 'Hangi Kahvesin?' },
    { slug: 'hangi-league-of-legends-karakterisin', title: 'Hangi League of Legends Karakterisin?' },
    { slug: 'hangi-crush-uyesisin-kapsamli-karakter-testi', title: 'Hangi Crush Üyesisin?' },
    { slug: 'hangi-valorant-controller-karakterisin', title: 'Hangi Valorant Controller Karakterisin?' },
    { slug: 'hangi-clash-royale-kartisin', title: 'Hangi Clash Royale Kartısın?' },
    { slug: 'hangi-radikal-uyesisin', title: 'Hangi Radikal Üyesisin?' },
  ];

  const related = seo.pickRelatedTests(all[1], all, 3);
  assert.equal(related.length, 3);
  assert.equal(related[0].slug, 'hangi-valorant-controller-karakterisin');
  assert.equal(related[1].slug, 'hangi-clash-royale-kartisin');

  for (const seriesTest of [
    { slug: 'hangi-hogwarts-binasina-aitsin', title: 'Hangi Hogwarts Binasına Aitsin?' },
    { slug: 'hangi-leyla-ile-mecnun-karakterisin', title: 'Hangi Leyla ile Mecnun Karakterisin?' },
    { slug: 'hangi-avrupa-yakasi-karakterisin', title: 'Hangi Avrupa Yakası Karakterisin?' },
    { slug: 'hangi-attack-on-titan-karakterisin', title: 'Hangi Attack on Titan Karakterisin?' },
    { slug: 'hangi-stranger-things-karakterisin', title: 'Hangi Stranger Things Karakterisin?' },
  ]) {
    assert.equal(
      seo.classifyTestCategory(seriesTest),
      'series',
      `Expected series category for ${seriesTest.slug}`
    );
  }
});

test('proxy allows major AI search crawlers while keeping SEO scrapers and attack scanners blocked', () => {
  const src = fs.readFileSync(path.join(ROOT, 'proxy.js'), 'utf8');
  const blockedMatch = src.match(/const BLOCKED_BOTS = \[([\s\S]*?)\];/);
  const allowedMatch = src.match(/const ALLOWED_BOTS = \[([\s\S]*?)\];/);
  assert.ok(blockedMatch && allowedMatch, 'proxy.js must define BLOCKED_BOTS and ALLOWED_BOTS');

  const blocked = Array.from(blockedMatch[1].matchAll(/'([^']+)'/g), (m) => m[1]);
  const allowed = Array.from(allowedMatch[1].matchAll(/'([^']+)'/g), (m) => m[1]);

  const isDenied = (ua) => {
    const lower = ua.toLowerCase();
    const isBlocked = blocked.some((b) => lower.includes(b));
    const isAllowed = allowed.some((b) => lower.includes(b));
    if (isBlocked && !isAllowed) return true;
    if (
      lower.includes('bot') &&
      !isAllowed &&
      !lower.includes('chrome') &&
      !lower.includes('safari') &&
      !lower.includes('firefox')
    ) {
      return true;
    }
    return false;
  };

  for (const ua of [
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-SearchBot/1.0)',
    'DuckAssistBot/1.2; (+http://duckduckgo.com/duckassistbot.html)',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; MistralAI-User/1.0; +https://docs.mistral.ai/robots)',
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  ]) {
    assert.equal(isDenied(ua), false, `AI/search crawler should be allowed: ${ua}`);
  }

  for (const ua of [
    'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)',
    'Mozilla/5.0 (compatible; SemrushBot/7~bl; +http://www.semrush.com/bot.html)',
    'sqlmap/1.7',
    'curl/8.4.0',
  ]) {
    assert.equal(isDenied(ua), true, `Scraper/scanner should remain blocked: ${ua}`);
  }
});

test('lib/seo buildMetadata supports canonical override and disabling hreflang for untranslated pages', () => {
  const images = loadEsm('lib/images.js');
  const seo = loadEsm('lib/seo.js', {
    '@/i18n/locales': { defaultLocale: 'tr', locales: ['tr', 'en'] },
    '@/lib/images': images,
  });

  const enCopy = seo.buildMetadata({
    locale: 'en',
    path: '/personality-test/hangi-kahvesin',
    title: 'Hangi Kahvesin? — 13 Soruluk Kişilik Testi',
    description: 'Test açıklaması',
    absoluteTitle: true,
    canonical: 'https://gdgoncampustu.com/personality-test/hangi-kahvesin',
    languages: false,
    noindex: true,
  });

  assert.equal(enCopy.alternates.canonical, 'https://gdgoncampustu.com/personality-test/hangi-kahvesin');
  assert.equal(enCopy.alternates.languages, undefined);
  assert.equal(enCopy.robots.index, false);
  assert.equal(enCopy.robots.follow, false);
  assert.equal(enCopy.title.absolute, 'Hangi Kahvesin? — 13 Soruluk Kişilik Testi');
});

test('lib/structured-data eventJsonLd includes GSC recommended endDate, performer, and free offers', () => {
  const images = loadEsm('lib/images.js');
  const seo = loadEsm('lib/seo.js', {
    '@/i18n/locales': { defaultLocale: 'tr', locales: ['tr', 'en'] },
    '@/lib/images': images,
  });
  const eventTime = loadEsm('utils/eventTime.js');
  const structured = loadEsm('lib/structured-data.js', {
    '@/lib/seo': seo,
    '@/utils/eventTime': eventTime,
    '@/utils/localeUtils': {
      getLocalizedField: (obj, field) => obj?.[field] || '',
    },
  });

  const data = structured.eventJsonLd(
    {
      docId: 'evt-1',
      name: 'DevFest Trakya',
      date: '2026-12-10',
      time: '14:00',
      location: 'Mühendislik Fakültesi',
      createdAt: '2026-11-20T10:00:00.000Z',
    },
    'tr',
    { description: 'Topluluk konferansı', image: 'https://gdgoncampustu.com/poster.png' }
  );

  assert.equal(data['@type'], 'Event');
  assert.equal(data.startDate, '2026-12-10T14:00:00+03:00');
  assert.equal(data.endDate, '2026-12-10T16:00:00+03:00');
  assert.equal(data.isAccessibleForFree, true);
  assert.equal(data.performer['@type'], 'PerformingGroup');
  assert.ok(data.performer.name.length > 0);
  assert.equal(data.offers['@type'], 'Offer');
  assert.equal(data.offers.price, 0);
  assert.equal(data.offers.priceCurrency, 'TRY');
  assert.equal(data.offers.availability, 'https://schema.org/InStock');
  assert.equal(data.offers.url, data.url);
  assert.equal(data.offers.validFrom, '2026-11-20T13:00:00+03:00');
});
