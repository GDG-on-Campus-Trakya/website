import { encore } from './encore.mjs';
import { pop } from './pop.mjs';
import { culture } from './culture.mjs';
import { resultImages } from './result-images.mjs';
import { editorial } from './editorial.mjs';

const colors = ['#3156BD', '#C53061', '#007768', '#6940A9', '#A55016', '#186582', '#884592', '#AD3532', '#3C7234'];

// A result's eight digits identify its best answer to each question, before
// rotating the displayed options. Multiple results can share a preference.
function compile({ slug, title, description, category = 'pop', outcomes, prompts }, index) {
  const results = Object.fromEntries(outcomes.map(([key, , name, tags, text], i) => [
    key, { title: name, description: text, traits: tags.split(', '), color: colors[i], ...resultImages[slug]?.[key] },
  ]));
  const questions = prompts.map((prompt, q) => {
    const [question, ...choices] = prompt.split('|');
    const options = choices.map((text, i) => {
      const points = {};
      for (const [key, pattern] of outcomes) {
        if (Number(pattern[q]) === i + 1) points[key] = 1;
      }
      return { text, points };
    });
    const shift = [0, 2, 1, 3, 2, 0, 3, 1][q] % choices.length;
    return { question, options: [...options.slice(shift), ...options.slice(0, shift)] };
  });
  return {
    docId: 'editorial-' + slug,
    data: {
      slug, title, description, category, questions, results,
      imageUrl: '/test-covers/' + slug + '.webp',
      // Feature the three queries with direct demand. Keep the existing order after them.
      order: index < 3 ? index - 3 : index + 36,
    },
  };
}

export const catalog = [...pop, ...culture, ...encore].map(compile);

// Preserve the existing CMS keys (used in points and shared result links).
function radikalResults(results) {
  return Object.fromEntries(Object.entries(results).map(([key, result]) => [
    key, {
      ...result,
      title: result.title?.replaceAll('Yunus Emre', 'Yusuf Emre'),
      description: result.description?.replaceAll('Yunus Emre', 'Yusuf Emre'),
    },
  ]));
}

// The CMS remains authoritative if an editor adds an equivalent test later.
export function combineTests(documents) {
  const existing = new Set(documents.map(({ data }) => data.slug));
  return [...documents, ...catalog.filter(({ data }) => !existing.has(data.slug))].map(doc => {
    const { data } = doc;
    const copy = editorial[data.slug];
    if (!copy) return doc;
    return { ...doc, data: {
      ...data, imageAlt: data.imageAlt || copy.imageAlt, intro: data.intro || copy.intro,
      ...(data.slug === 'hangi-crush-uyesisin-kapsamli-karakter-testi' && { title: 'Hangi Crush Üyesisin?' }),
      ...(data.slug === 'hangi-aura-uyesisin' && { title: 'Hangi Aura Kızısın?' }),
      ...(data.slug === 'hangi-radikal-uyesisin' && data.results && {
        results: radikalResults(data.results),
        description: data.description?.replaceAll('Yunus Emre', 'Yusuf Emre'),
      }),
    } };
  });
}
