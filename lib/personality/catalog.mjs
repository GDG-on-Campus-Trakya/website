import { pop } from './pop.mjs';
import { culture } from './culture.mjs';
import { resultImages } from './result-images.mjs';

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

export const catalog = [...pop, ...culture].map(compile);

// The CMS remains authoritative if an editor adds an equivalent test later.
export function combineTests(documents) {
  const existing = new Set(documents.map(({ data }) => data.slug));
  const edited = documents.map(doc => {
    const { data } = doc;
    // Keep existing URLs, result keys, questions and artwork.
    if (data.slug === 'hangi-aura-uyesisin') {
      return { ...doc, data: { ...data, title: 'Hangi Aura Kızısın?',
        description: 'Hangi Aura üyesisin? Aslı, Suzy, Meri ve Esra arasından sana en yakın ismi günlük hayattan seçimlerinle keşfet.' } };
    }
    if (data.slug === 'hangi-winx-karakterisin') {
      return { ...doc, data: { ...data,
        description: 'Hangi Winx perisisin? Bloom, Stella, Flora, Musa, Tecna veya Aisha arasından sana benzeyen Winx karakterini Alfea maceranda keşfet.' } };
    }
    return doc;
  });
  return [...edited, ...catalog.filter(({ data }) => !existing.has(data.slug))];
}
