import { encore } from './encore.mjs';

// Match the actual file so a future CMS replacement won't inherit its credit.
const by2 = { license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/' };
const by3 = { license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/' };
const cc0 = { license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' };

function commons(file, author, license) {
  return {
    title: file.replaceAll('_', ' '),
    author,
    url: 'https://commons.wikimedia.org/wiki/File:' + file,
    ...license,
  };
}

// Credit the show and TVmaze separately from CC-licensed photographs.
function series(show, title) {
  return { title, author: 'TVmaze', url: 'https://www.tvmaze.com/shows/' + show + '/gallery' };
}

// These links identify the source, not a Creative Commons license.
function groupGuide(title, section) {
  return {
    title,
    author: 'Geekyapar!',
    url: 'https://geekyapar.com/tr-pop-gruplari-turkiyenin-girlband-ve-boybandleri/#bolum-' + section,
  };
}

export const posterCredit = {
  author: 'GDG Trakya · Lucide', url: 'https://lucide.dev/', license: 'ISC / MIT',
  licenseUrl: 'https://lucide.dev/license',
};

export const coverCredits = {
  ...Object.fromEntries(encore.map(({ slug, title }) => ['/test-covers/' + slug + '.webp', { title, ...posterCredit }])),
  '/test-covers/hangi-vibe-uyesisin.webp': {
    title: 'VIBE · Bir Derdi Var',
    author: 'Alfa Haber',
    url: 'https://alfahaber.com.tr/vibe-bir-derdi-var-adli-sarkisiyla-muzik-severlerle-bulustu/',
  },
  '/test-covers/hangi-karma-uyesisin.webp': groupGuide('KARMA (KARM6)', 10),
  '/test-covers/hangi-mantra-uyesisin.webp': groupGuide('MANTRA', 16),
  '/test-covers/hangi-perma-uyesisin.webp': groupGuide('PERMA', 22),
  '/test-covers/hangi-anka-uyesisin.webp': {
    title: 'ANKA · JingleBox Müzik Yapım',
    author: 'Damla Latin Özen · ANKA',
    url: 'https://ankagirls.com.tr/',
  },
  '/test-covers/hangi-tr-pop-uyesisin.webp': {
    title: 'Manifest, Crush, Aura, Radikal',
    author: 'GDG Trakya',
    url: 'https://www.gdgoncampustu.com/personality-test',
  },
  '/test-covers/hangi-crush-uyesiyle-en-iyi-arkadas-olurdun.webp': {
    title: 'Crush',
    author: 'GDG Trakya',
    url: 'https://www.gdgoncampustu.com/personality-test/hangi-crush-uyesisin-kapsamli-karakter-testi',
  },
  '/test-covers/hangi-tr-pop-grubuna-aitsin.webp': commons(
    'Manifest_Bursa_050626.jpg', 'ZethRod', cc0
  ),
  '/test-covers/hangi-blackpink-uyesisin.webp': commons(
    'Blackpink_Pink_Carpet_Event_4.jpg', 'TV10 (티비텐)', by3
  ),
  '/test-covers/hangi-k-pop-grubuna-aitsin.webp': commons(
    'BTS_during_a_photoshoot_for_Korea_Dispatch_in_Las_Vegas,_May_2019_03.jpg', 'Dispatch', by3
  ),
  '/test-covers/hangi-disney-prensesisin.webp': commons(
    'Disneyland_2012-02-14_Princess_and_Princesses_b.jpg', 'mydisneyadventures', by2
  ),
  '/test-covers/hangi-gibi-karakterisin.webp': series('52761/gibi', 'Gibi'),
  '/test-covers/hangi-winx-gucune-sahipsin.webp': series('5883/winx-club', 'Winx Club'),
  '/test-covers/hangi-monster-high-karakterisin.webp': series('6937/monster-high', 'Monster High'),
  '/test-covers/hangi-miraculous-karakterisin.webp': series(
    '5557/miraculous-les-aventures-de-ladybug-et-chat-noir', 'Miraculous'
  ),
};
