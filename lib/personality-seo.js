import { resultSlug } from './personality-result';

// Deterministic category taxonomy for personality tests (keeps TR/EN labels in sync).
export const TEST_CATEGORIES = [
  { key: 'all', tr: 'Tümü', en: 'All' },
  { key: 'games', tr: 'Oyun', en: 'Games' },
  { key: 'series', tr: 'Dizi ve Film', en: 'Shows & Movies' },
  { key: 'pop', tr: 'Müzik ve Kültür', en: 'Music & Culture' },
  { key: 'tech', tr: 'Teknoloji ve Kariyer', en: 'Tech & Career' },
  { key: 'fun', tr: 'Eğlence ve Yaşam', en: 'Fun & Lifestyle' },
];

const CATEGORY_RULES = [
  {
    key: 'games',
    pattern:
      /\b(valorant|league of legends|lol|clash royale|minecraft|oyun|şampiyon|controller|sentinel|initiator|entry|düellocu)\b/i,
  },
  {
    key: 'series',
    pattern:
      /\b(winx|harry potter|hogwarts|la casa de papel|süngerbob|sungerbob|cars|medcezir|kurtlar vadisi|muhteşem yüzyıl|muhtesem yuzyil|leyla ile mecnun|avrupa yakas[ıi]|attack on titan|stranger things|anime|bilimkurgu|dizi|film|soygun)(?=$|[\s.,?!:'"()-])/i,
  },
  {
    key: 'pop',
    pattern:
      /\b(crush|radikal|aura|manifest|futbolcu|boyband|grubu|grubunun|üyesisin|uyesisin)\b/i,
  },
  {
    key: 'tech',
    pattern:
      /\b(programlama|yapay zeka|google|gdg|bölümü|bolumu|maaş|maas|mezun|yazılım|kod)\b/i,
  },
];

/** Normalise whitespace and remove stray space before question marks ("Karakterisin ?" -> "Karakterisin?"). */
export function cleanTitle(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([?!])/g, '$1')
    .trim();
}

/** True only when a test actually carries an English title distinct from its Turkish title. */
export function hasEnglishTranslation(test) {
  const trTitle = cleanTitle(test?.title);
  const enTitle = cleanTitle(test?.titleEn);
  return Boolean(enTitle && enTitle.toLowerCase() !== trTitle.toLowerCase());
}

/** Map a test to one of the taxonomy keys in TEST_CATEGORIES (respecting an explicit Firestore category). */
export function classifyTestCategory(test) {
  if (
    typeof test?.category === 'string' &&
    TEST_CATEGORIES.some((entry) => entry.key === test.category && entry.key !== 'all')
  ) {
    return test.category;
  }

  const haystack = `${String(test?.slug || '').replace(/-/g, ' ')} ${test?.title || ''} ${test?.description || ''}`;
  for (const rule of CATEGORY_RULES) {
    if (rule.pattern.test(haystack)) {
      return rule.key;
    }
  }
  return 'fun';
}

export function getCategoryLabel(categoryKey, locale = 'tr') {
  const found = TEST_CATEGORIES.find((entry) => entry.key === categoryKey);
  if (!found) return locale === 'en' ? 'Fun & Lifestyle' : 'Eğlence ve Yaşam';
  return locale === 'en' ? found.en : found.tr;
}

/** Ordered list of public result summaries for SSR display, meta descriptions and schema. */
export function extractResultSummaries(test) {
  return Object.entries(test?.results || {})
    .filter(([, result]) => result && typeof result === 'object')
    .map(([key, result]) => ({
      key,
      slug: resultSlug(key),
      title: cleanTitle(result.title || key),
      description: String(result.description || '').replace(/\s+/g, ' ').trim(),
      color: typeof result.color === 'string' ? result.color : null,
      imageUrl: typeof result.imageUrl === 'string' && result.imageUrl ? result.imageUrl : null,
      traits: Array.isArray(result.traits)
        ? result.traits.map((trait) => String(trait).trim()).filter(Boolean)
        : [],
    }));
}

/**
 * Search-intent title for a personality test (used with `absoluteTitle: true` so the 24-char
 * club suffix does not crowd out keywords in Google SERPs or AI cards).
 */
export function buildTestSeoTitle(test, locale = 'tr') {
  const isEnglish = locale === 'en' && hasEnglishTranslation(test);
  let base = cleanTitle(isEnglish ? test.titleEn : test?.title);
  if (!base) return isEnglish ? 'Personality Test' : 'Kişilik Testi';
  if (!isEnglish) {
    const n = test.questions?.length || test.questionCount;
    const titles = {
      'hangi-crush-uyesisin-kapsamli-karakter-testi': n ? `Hangi Crush Üyesisin? ${n} Soruluk Crush Testi` : 'Hangi Crush Üyesisin? Crush Testi',
      'hangi-aura-uyesisin': n ? `Hangi Aura Kızısın? ${n} Soruluk Aura Testi` : 'Hangi Aura Kızısın? Aura Testi',
      'hangi-karma-uyesisin': 'Hangi Karma Üyesisin? Karma Grubu Kişilik Testi',
      'hangi-winx-karakterisin': 'Hangi Winx Karakterisin? Winx Perisi Testi',
      'hangi-harry-potter-karakterisin': 'Hangi Harry Potter Karakterisin? Hogwarts Kişilik Testi',
    };
    if (Object.hasOwn(titles, test.slug)) return titles[test.slug];
  }

  // Ensure searches for "lol kişilik testi" / "hangi lol karakterisin" match League of Legends tests.
  if (/league of legends/i.test(base) && !/\blol\b/i.test(base)) {
    base = base.replace(/League of Legends/i, 'League of Legends (LoL)');
  }

  const questionCount = Number(test?.questionCount || test?.questions?.length || 0);
  const alreadyHasTestWord = /\b(test|testi|quiz)\b/i.test(base);
  if (alreadyHasTestWord) {
    return base;
  }

  if (isEnglish) {
    const detailed = questionCount > 0 ? `${base} — ${questionCount}-Question Personality Test` : null;
    if (detailed && detailed.length <= 65) return detailed;
    const short = `${base} — Personality Test`;
    return short.length <= 65 ? short : base;
  }

  const detailed = questionCount > 0 ? `${base} — ${questionCount} Soruluk Kişilik Testi` : null;
  if (detailed && detailed.length <= 62) return detailed;
  const short = `${base} — Kişilik Testi`;
  return short.length <= 65 ? short : base;
}

function clipMeta(text, max = 158) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 90 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/**
 * Enrich thin or entity-less test descriptions with real result names from Firestore so Google
 * SERPs and AI answer engines can match both the quiz topic and the characters/outcomes inside it.
 */
export function buildTestSeoDescription(test, locale = 'tr') {
  const isEnglish = locale === 'en' && hasEnglishTranslation(test);
  if (!isEnglish && test?.intro) return clipMeta(test.intro);
  const rawDesc = String((isEnglish ? test?.descriptionEn : test?.description) || '')
    .replace(/\s+/g, ' ')
    .trim();
  const title = cleanTitle(isEnglish ? test?.titleEn : test?.title);
  const questionCount = Number(test?.questionCount || test?.questions?.length || 0);
  const results = extractResultSummaries(test);
  const resultNames = results.map((entry) => entry.title).filter(Boolean);

  const lowerDesc = rawDesc.toLocaleLowerCase(isEnglish ? 'en' : 'tr');
  const mentionedResults = resultNames.filter((name) =>
    lowerDesc.includes(name.toLocaleLowerCase(isEnglish ? 'en' : 'tr'))
  );

  const MAX = 158;
  const joinIfFits = (current, addition) => {
    if (!addition) return current;
    if (!current) return addition;
    const combined = `${current} ${addition}`;
    return combined.length <= MAX ? combined : current;
  };

  let out = rawDesc || (title ? (isEnglish ? `${title} personality test.` : `${title} kişilik testi.`) : '');
  if (out.length > MAX) {
    return clipMeta(out, MAX);
  }

  // Append as many real outcome names as fit cleanly without mid-sentence truncation.
  if (resultNames.length > 0 && mentionedResults.length < 2) {
    for (let take = Math.min(4, resultNames.length); take >= 2; take -= 1) {
      const names = resultNames.slice(0, take).join(', ');
      const clause = isEnglish ? `Results include ${names}.` : `Sonuçlar: ${names}.`;
      const next = joinIfFits(out, clause);
      if (next !== out) {
        out = next;
        break;
      }
    }
  }

  const metaCandidates =
    questionCount > 0
      ? isEnglish
        ? [`${questionCount} questions, free and no sign-up.`, `${questionCount} questions, free.`]
        : [`${questionCount} soru, ücretsiz ve kayıt gerekmez.`, `${questionCount} soru, ücretsiz.`]
      : isEnglish
        ? ['Free, no sign-up required.', 'Free to take.']
        : ['Ücretsiz, kayıt gerekmez.', 'Ücretsiz çöz.'];

  if (questionCount === 0 || !new RegExp(`\\b${questionCount}\\b`).test(out)) {
    for (const candidate of metaCandidates) {
      const next = joinIfFits(out, candidate);
      if (next !== out) {
        out = next;
        break;
      }
    }
  }

  return clipMeta(out, MAX);
}

const TR_POP = /^hangi-(tr-pop|vibe|perma|crush|aura|radikal|manifest|mantra|karma|anka)-/;

export function isTrPop(test) {
  return TR_POP.test(test?.slug || '');
}

const families = [
  /^hangi-(harry-potter|hogwarts)-/,
  /^hangi-winx-/,
  /^hangi-crush-/,
  ...['aura', 'perma', 'radikal', 'vibe', 'karma', 'stranger-things', 'lol']
    .map(name => new RegExp('^hangi-' + name + '-')),
  /^hangi-valorant-/,
  /^hangi-(blackpink|k-pop)-/,
  TR_POP,
  /^hangi-(disney|winx|miraculous|monster-high)-/,
  /^hangi-(gibi|avrupa-yakasi|leyla-ile-mecnun)-/,
];

// Put direct companion quizzes ahead of the general category, in stable catalog order.
export function pickRelatedTests(currentTest, allTests, count = 6) {
  if (!Array.isArray(allTests) || allTests.length <= 1) return [];
  const currentSlug = currentTest?.slug;
  const currentCategory = classifyTestCategory(currentTest);
  const others = allTests.filter((entry) => entry && entry.slug !== currentSlug);

  const relatedFamilies = families.filter(pattern => pattern.test(currentSlug));
  const rank = (entry) => {
    const index = relatedFamilies.findIndex(pattern => pattern.test(entry.slug));
    if (index !== -1) return index;
    return classifyTestCategory(entry) === currentCategory ? families.length : Infinity;
  };
  const related = others.map(item => ({ item, rank: rank(item) }))
    .filter(entry => Number.isFinite(entry.rank))
    .sort((a, b) => a.rank - b.rank);
  const picked = [];
  const seen = new Set();

  for (const { item } of related) {
    if (picked.length >= count) break;
    if (!seen.has(item.slug)) {
      seen.add(item.slug);
      picked.push(item);
    }
  }

  if (picked.length < count) {
    const index = allTests.findIndex((entry) => entry?.slug === currentSlug);
    const start = index >= 0 ? index : 0;
    for (let step = 1; step < allTests.length && picked.length < count; step += 1) {
      const candidate = allTests[(start + step) % allTests.length];
      if (candidate && candidate.slug !== currentSlug && !seen.has(candidate.slug)) {
        seen.add(candidate.slug);
        picked.push(candidate);
      }
    }
  }

  return picked;
}

/** Truthful, data-backed FAQ items for a test page (shared by visible UI and FAQPage JSON-LD). */
export function buildTestFaq(test, locale = 'tr') {
  const isEnglish = locale === 'en';
  const title = cleanTitle(isEnglish && hasEnglishTranslation(test) ? test?.titleEn : test?.title);
  const questionCount = Number(test?.questionCount || test?.questions?.length || 0);
  const minutes = Math.max(1, Math.round(questionCount / 5));
  const results = extractResultSummaries(test);
  const resultNames = results.map((entry) => entry.title).filter(Boolean);
  const listedNames =
    resultNames.length > 8
      ? `${resultNames.slice(0, 8).join(', ')} ${isEnglish ? `and ${resultNames.length - 8} more` : `ve ${resultNames.length - 8} sonuç daha`}`
      : resultNames.join(', ');

  if (isEnglish) {
    const items = [
      {
        question: `How many questions are in the "${title}" test, and is it free?`,
        answer:
          questionCount > 0
            ? `The test has ${questionCount} questions and takes about ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}. It is free and does not require an account.`
            : 'The test takes a few minutes, is completely free, and does not require an account.',
      },
    ];
    if (resultNames.length > 0) {
      items.push({
        question: `What results can you get in "${title}"?`,
        answer: `There are ${resultNames.length} possible results: ${listedNames}. Each answer adds points toward the closest match.`,
      });
    }
    items.push({
      question: 'Can I share my result on Instagram or with friends?',
      answer:
        'Yes. When you finish, you get a direct result link and a downloadable vertical story image ready for Instagram Stories, WhatsApp or X.',
    });
    return items;
  }

  const items = [
    {
      question: `"${title}" testi kaç sorudan oluşuyor ve ücretsiz mi?`,
      answer:
        questionCount > 0
          ? `Test ${questionCount} sorudan oluşur ve yaklaşık ${minutes} dakika sürer. Tamamen ücretsizdir ve hesap açmadan çözülebilir.`
          : 'Test birkaç dakika sürer, tamamen ücretsizdir ve hesap açmadan çözülebilir.',
    },
  ];
  if (resultNames.length > 0) {
    items.push({
      question: `"${title}" testinde hangi sonuçlar çıkabilir?`,
      answer: `Bu testte toplam ${resultNames.length} farklı sonuç bulunur: ${listedNames}. Verdiğin her cevap sana en yakın sonuca puan ekler.`,
    });
  }
  const guide = {
    'hangi-crush-uyesisin-kapsamli-karakter-testi': ['Crush bias testiyle farkı ne?', 'Burada günlük kararların seni bir üyeyle eşleştirir. Bias testinde ise bir konserde kimi izlemekten keyif alacağını seçersin. İki sonuç farklı çıkabilir.'],
    'hangi-aura-uyesisin': ['Aura üye testi ile element testi aynı mı?', 'Bu turdaki cevapların Aslı, Suzy, Meri veya Esra ile eşleşir. Element testinde hayalî bir sahne tasarlar ve su, ateş, doğa ya da fırtına sonuçlarından birini alırsın.'],
    'hangi-karma-uyesisin': ['Karma testinde düet partnerimi de görebilir miyim?', 'Bu test sana benzeyen üyeyi gösterir. Düet testi ise bir sahne partnerinden beklediklerini sorar. İki sonucu ayrı ayrı karşılaştırabilirsin.'],
    'hangi-winx-karakterisin': ['Winx karakteri ile peri gücü nasıl seçiliyor?', 'Bu test Alfea’daki kararlarını bir periyle eşleştirir. Güç testinde ise büyünü nasıl kullandığına göre ateş, doğa veya müzik gibi bir güç seçilir.'],
    'hangi-harry-potter-karakterisin': ['Seçmen Şapka hangi Hogwarts binasına ait olduğumu da söyler mi?', 'Bu turun sonucu bir karakterdir. Bina seçimi için Hogwarts bina testini, sahadaki yerini öğrenmek için Quidditch testini çözebilirsin.'],
  };
  if (Object.hasOwn(guide, test.slug)) {
    const [question, answer] = guide[test.slug];
    items.push({ question, answer });
  }
  items.push({
    question: 'Test sonucumu Instagram hikâyemde veya arkadaşlarımla paylaşabilir miyim?',
    answer:
      'Evet. Test bittiğinde sonucuna özel bir bağlantı ve Instagram hikâyesi boyutunda indirilebilir görsel kartı otomatik olarak hazırlanır.',
  });
  return items;
}
