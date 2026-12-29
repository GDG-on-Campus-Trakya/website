import { encore } from './encore.mjs';
import { coverCredits, posterCredit } from './cover-credits.mjs';

function photo(id, author, url) {
  return { imageUrl: '/test-results/' + id + '.webp', imageCredit: { author, url } };
}

function cover(slug) {
  const imageUrl = '/test-covers/' + slug + '.webp';
  return { imageUrl, imageCredit: coverCredits[imageUrl] };
}

const archive = (id, path) => photo(id, 'GDG Trakya', 'https://www.gdgoncampustu.com/personality-test/' + path);
const trpop = (id, name) => photo(id, 'TRPOP.com', 'https://trpop.com/uye/' + name + '/');
const character = (id, path) => photo(id, 'TVmaze', 'https://www.tvmaze.com/characters/' + path);
const princess = (key, name = key) => photo('disney-' + key, 'Disney Princess', 'https://princess.disney.com/' + name);
const kpop = (id, group) => photo(id, 'KProfiles', 'https://kprofiles.com/' + group + '-members-profile/');
const winx = name => archive('winx-' + name, 'hangi-winx-karakterisin/' + name);
const crush = name => archive('crush-' + name, 'hangi-crush-uyesisin-kapsamli-karakter-testi/' + name);
const anka = name => photo('anka-' + name, 'Damla Latin Özen · ANKA', 'https://ankagirls.com.tr/');

// Keep portraits scoped to their group. Different members can share a first name.
const vibe = {
  ismail: trpop('vibe-ismail', 'ismail-akin'),
  arda: trpop('vibe-arda', 'arda-aykut-ersoy'),
  ayberk: trpop('vibe-ayberk', 'ayberk-ozay'),
  kemal: trpop('vibe-kemal', 'kemal-oruc'),
  beytullah: trpop('vibe-beytullah', 'beytullah-aslan'),
  umit: trpop('vibe-umit', 'umit-sonmezler'),
};
const perma = {
  alperen: trpop('perma-alperen', 'alperen-tarik-balkin'),
  ahmet: trpop('perma-ahmet', 'ahmet-emre-doganer'),
  can: trpop('perma-can', 'can-kesiktas'),
};
const mantra = {
  delfin: trpop('mantra-delfin', 'delfin-kayra-uraz'),
  sila: trpop('mantra-sila', 'sila-nisa-bozkurt'),
  guniz: trpop('mantra-guniz', 'guniz-ok'),
  doga: trpop('mantra-doga', 'doga-bezek'),
  seyma: trpop('mantra-seyma', 'seyma-akso'),
};
const karma = {
  cem: trpop('karma-cem', 'cem-suha-kurt'),
  ezgi: trpop('karma-ezgi', 'ezgi-akliman'),
  ozlem: trpop('karma-ozlem', 'ozlem-naz-gozcu'),
  adilcan: trpop('karma-adilcan', 'adilcan-bilgin'),
  erdeniz: trpop('karma-erdeniz', 'erdeniz-telli'),
  ada: trpop('karma-ada', 'ada-atilgan'),
};

export const resultImages = {
  'hangi-tr-pop-uyesisin': {
    oguzhan: crush('oguzhan'),
    meri: archive('aura-meri', 'hangi-aura-uyesisin/meri'),
    yusa: archive('radikal-yusa', 'hangi-radikal-uyesisin/yusa'),
    zeynep: archive('manifest-zeynep', 'hangi-manifest-kizisin/zeynep-sude-oktay'),
    ismail: vibe.ismail, can: perma.can, guniz: mantra.guniz, ada: karma.ada, naz: anka('naz'),
  },
  'hangi-vibe-uyesisin': vibe,
  'hangi-perma-uyesisin': perma,
  'hangi-mantra-uyesisin': mantra,
  'hangi-karma-uyesisin': karma,
  'hangi-anka-uyesisin': {
    busra: anka('busra'), melisa: anka('melisa'), naz: anka('naz'), zeynep: anka('zeynep'),
  },
  'hangi-crush-uyesiyle-en-iyi-arkadas-olurdun': {
    oguzhan: crush('oguzhan'), batu: crush('batu'), baris: crush('baris'), mirac: crush('mirac'),
    milan: crush('milan'), arda: crush('arda'), efe: crush('efe'),
  },
  'hangi-tr-pop-grubuna-aitsin': {
    crush: archive('group-crush', 'hangi-crush-uyesisin-kapsamli-karakter-testi'),
    aura: archive('group-aura', 'hangi-aura-uyesisin'),
    radikal: archive('group-radikal', 'hangi-radikal-uyesisin'),
    manifest: archive('group-manifest', 'hangi-manifest-kizisin'),
    vibe: cover('hangi-vibe-uyesisin'),
    perma: cover('hangi-perma-uyesisin'),
    mantra: cover('hangi-mantra-uyesisin'),
    karma: cover('hangi-karma-uyesisin'),
    anka: cover('hangi-anka-uyesisin'),
  },
  'hangi-winx-gucune-sahipsin': {
    ates: winx('bloom'), doga: winx('flora'), teknoloji: winx('tecna'),
    muzik: winx('musa'), isik: winx('stella'), dalgalar: winx('aisha'),
  },
  'hangi-disney-prensesisin': {
    moana: princess('moana'), belle: princess('belle'), tiana: princess('tiana'),
    rapunzel: princess('rapunzel'), mulan: princess('mulan'), kulkedisi: princess('kulkedisi', 'cinderella'),
  },
  'hangi-miraculous-karakterisin': {
    marinette: character('miraculous-marinette', '1063644/miraculous-les-aventures-de-ladybug-et-chat-noir-marinette-dupain-cheng-ladybug'),
    adrien: character('miraculous-adrien', '1063645/miraculous-les-aventures-de-ladybug-et-chat-noir-adrien-agreste-cat-noir'),
    alya: character('miraculous-alya', '1074769/miraculous-les-aventures-de-ladybug-et-chat-noir-alya-cesaire'),
    nino: character('miraculous-nino', '1074770/miraculous-les-aventures-de-ladybug-et-chat-noir-nino-lahiffe'),
  },
  'hangi-monster-high-karakterisin': {
    clawdeen: character('monster-high-clawdeen', '1033409/monster-high-clawdeen-wolf'),
    frankie: character('monster-high-frankie', '1033411/monster-high-frankie-stein'),
    draculaura: character('monster-high-draculaura', '1033410/monster-high-draculaura'),
    lagoona: character('monster-high-lagoona', '1033414/monster-high-lagoona-blue'),
    cleo: character('monster-high-cleo', '1033413/monster-high-cleo-de-nile'),
    ghoulia: character('monster-high-ghoulia', '1054594/monster-high-ghoulia-yelps'),
  },
  'hangi-blackpink-uyesisin': {
    jisoo: kpop('blackpink-jisoo', 'black-pink'), jennie: kpop('blackpink-jennie', 'black-pink'),
    rose: kpop('blackpink-rose', 'black-pink'), lisa: kpop('blackpink-lisa', 'black-pink'),
  },
  'hangi-k-pop-grubuna-aitsin': {
    blackpink: cover('hangi-blackpink-uyesisin'),
    bts: cover('hangi-k-pop-grubuna-aitsin'),
    twice: kpop('group-twice', 'twice'),
    'stray-kids': kpop('group-stray-kids', 'stray-kids'),
    aespa: kpop('group-aespa', 'aespa'),
    seventeen: kpop('group-seventeen', 'seventeen'),
  },
  'hangi-gibi-karakterisin': {
    yilmaz: character('gibi-yilmaz', '829841/gibi-yilmaz'),
    ilkkan: character('gibi-ilkkan', '829842/gibi-ilkkan'),
    ersoy: character('gibi-ersoy', '962860/gibi-ersoy'),
  },
};

for (const { slug, portraits, outcomes } of encore) {
  resultImages[slug] = portraits ? resultImages[portraits] :
    Object.fromEntries(outcomes.map(([key]) => [key, {
      imageUrl: '/test-results/' + slug + '-' + key + '.webp', imageCredit: posterCredit,
    }]));
}
