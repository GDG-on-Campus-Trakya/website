import { encore } from '../personality/encore.mjs';
import { pop } from './pop.mjs';
import { series } from './series.mjs';
import { cartoons } from './cartoons.mjs';
import { games } from './games.mjs';
import { kpop } from './kpop.mjs';
import { knowledgeCopy } from './editorial.mjs';
import { coverCredits } from '../personality/cover-credits.mjs';
import { resultImages } from '../personality/result-images.mjs';

export const hub = '/bilgi-testleri';
export const categories = { 'tr-pop': 'TR-Pop', dizi: 'Dizi', animasyon: 'Animasyon', oyun: 'Oyun', 'k-pop': 'K-pop' };

// Use the actual archive URLs for both attribution and the return link.
const pairs = {
  crush: 'hangi-crush-uyesisin-kapsamli-karakter-testi',
  aura: 'hangi-aura-uyesisin', radikal: 'hangi-radikal-uyesisin', manifest: 'hangi-manifest-kizisin',
  vibe: 'hangi-vibe-uyesisin', perma: 'hangi-perma-uyesisin', karma: 'hangi-karma-uyesisin',
  anka: 'hangi-anka-uyesisin', mantra: 'hangi-mantra-uyesisin', 'tr-pop': 'hangi-tr-pop-uyesisin',
  'stranger-things': 'hangi-stranger-things-karakterisin', gibi: 'hangi-gibi-karakterisin',
  medcezir: 'hangi-medcezir-karakterisin', 'avrupa-yakasi': 'hangi-avrupa-yakasi-karakterisin',
  'kurtlar-vadisi': 'hangi-kurtlar-vadisi-karakterisin', 'leyla-ile-mecnun': 'hangi-leyla-ile-mecnun-karakterisin',
  winx: 'hangi-winx-karakterisin', 'sunger-bob': 'hangi-sungerbob-karakterisin',
  disney: 'hangi-disney-prensesisin', miraculous: 'hangi-miraculous-karakterisin',
  'monster-high': 'hangi-monster-high-karakterisin', valorant: 'hangi-valorant-entry-karakterisin',
  lol: 'hangi-league-of-legends-karakterisin', minecraft: 'hangi-minecraft-esyasisin',
  'clash-royale': 'hangi-clash-royale-kartisin', blackpink: 'hangi-blackpink-uyesisin',
  bts: 'hangi-k-pop-grubuna-aitsin', 'stray-kids': 'hangi-k-pop-grubuna-aitsin', 'k-pop': 'hangi-k-pop-grubuna-aitsin',
};

const official = {
  'stranger-things': { author: 'Netflix', url: 'https://www.netflix.com/tr/title/80057281' },
  'avrupa-yakasi': { author: 'atv', url: 'https://www.atv.com.tr/avrupa-yakasi' },
  'leyla-ile-mecnun': { author: 'TRT 1', url: 'https://www.trt1.com.tr/diziler/leyla-ile-mecnun' },
  'brawl-stars': { author: 'Supercell', url: 'https://supercell.com/en/games/brawlstars/' },
};

function artwork(slug) {
  const bands = resultImages['hangi-tr-pop-grubuna-aitsin'];
  const korean = resultImages['hangi-k-pop-grubuna-aitsin'];
  if (bands[slug]) return bands[slug];
  if (korean[slug]) return korean[slug];
  if (slug === 'k-pop') return korean.twice;
  const cover = slug === 'winx' ? 'hangi-winx-gucune-sahipsin' : pairs[slug];
  const imageUrl = '/test-covers/' + cover + '.webp';
  if (coverCredits[imageUrl]) return { imageUrl, imageCredit: coverCredits[imageUrl] };
  return {
    imageUrl: '/knowledge/' + slug + '.webp',
    imageCredit: official[slug] ?? {
      author: 'GDG Trakya', url: 'https://www.gdgoncampustu.com/personality-test/' + pairs[slug],
    },
  };
}

// Balance the answer positions and keep them stable for the whole attempt.
const positions = [2, 0, 1, 3, 1, 2, 2, 0, 3, 1];
function compile({ rows, slug, ...quiz }, category, index) {
  const questions = rows.map((row, i) => {
    const [prompt, answer, b, c, d, explanation] = row.split('|');
    const options = [b, c, d];
    const correct = (positions[(i + index) % positions.length] + index) % 4;
    options.splice(correct, 0, answer);
    return { prompt, options, correct, explanation };
  });
  return { ...quiz, slug, category, questions, ...artwork(slug), ...knowledgeCopy[slug], personality: pairs[slug] };
}

const groups = { 'tr-pop': pop, dizi: series, animasyon: cartoons, oyun: games, 'k-pop': kpop };
export const quizzes = Object.entries(groups).flatMap(([category, items]) =>
  items.map((quiz, index) => compile(quiz, category, index))
);

export function knowledgeFor(slug) {
  const topic = {
    'hangi-tr-pop-grubuna-aitsin': 'tr-pop',
    'hangi-winx-gucune-sahipsin': 'winx',
    'hangi-crush-uyesiyle-en-iyi-arkadas-olurdun': 'crush',
    'hangi-k-pop-grubuna-aitsin': 'k-pop',
  }[slug] || encore.find(q => q.slug === slug)?.topic || (slug.startsWith('hangi-valorant-') ? 'valorant' : null);
  const match = quizzes.find(q => topic ? q.slug === topic : q.personality === slug);
  return match ? { href: hub + '/' + match.slug, title: match.title } : null;
}
