import { encore } from './personality/encore.mjs';

// Topic pages group different ways of playing, without copying questions or scores.
// TR-Pop already has its own bilingual collection at /personality-test/tr-pop.
const baseTopics = [
  {
    slug: 'crush', name: 'Crush',
    personality: ['hangi-crush-uyesisin-kapsamli-karakter-testi', 'hangi-crush-uyesiyle-en-iyi-arkadas-olurdun'],
    knowledge: ['crush'],
    description: 'Hangi Crush üyesine benziyorsun, en iyi kiminle anlaşırsın? İki sonucu karşılaştır, ardından grubun şarkıları ve videolarıyla ilgili 10 soruyu çöz.',
    guide: 'Yedi üyeyi bir araya getiren Idol House Türkiye’nin ardından Crush, grubun adını taşıyan ilk teklisini yayımladı. Üyeleri sahnede izleyenler için bilgi testinde kayıt künyelerinden vloglara uzanan ayrıntılar da var.',
  },
  {
    slug: 'aura', name: 'Aura',
    personality: ['hangi-aura-uyesisin'],
    knowledge: ['aura'],
    description: 'Aslı, Suzy, Meri ve Esra arasından sana en yakın üyeyi bulabilir ya da şarkılar ve klipler konusunda hafızanı sınayabilirsin.',
    guide: 'Aura’nın dört üyesi sahnede su, fırtına, doğa ve ateşle eşleşiyor. Kliplerdeki renkleri ve koreografileri izlerken bu fikrin nasıl işlendiğine dikkat et. Kişilik testinde ise hangi üyeye benzediğini günlük seçimlerin belirliyor.',
  },
  {
    slug: 'radikal', name: 'Radikal',
    personality: ['hangi-radikal-uyesisin'],
    knowledge: ['radikal'],
    description: 'Yuşa, Yusuf Emre, İbrahim Can ve Vedat’ın sahne görevlerini hatırlıyor musun? Önce hangi üyeye benzediğini de öğrenebilirsin.',
    guide: 'Radikal’in ilk kadrosunda iki üye aynı soyadı taşıyor. Dörtlüyü yalnızca şarkılarından tanıyorsan kliplerdeki kostümler ve vokal dağılımı bilgi turunun en ilginç kısmı olabilir.',
  },
  {
    slug: 'manifest', name: 'Manifest',
    personality: ['hangi-manifest-kizisin'],
    knowledge: ['manifest'],
    description: 'Manifest’in altı üyesinden hangisiyle benzer kararlar veriyorsun? Prova tercihlerini seç ya da grubun çıkış yolculuğuna dön.',
    guide: 'Yarışma döneminden beri takip edenler ilk sahne eşleşmelerini, kliplerle tanışanlar ise kostümleri ve görsel göndermeleri daha kolay anımsayabilir. Bilgi turunda her iki döneme de yer var.',
  },
  {
    slug: 'vibe', name: 'Vibe',
    personality: ['hangi-vibe-uyesisin'],
    knowledge: ['vibe'],
    description: 'Vibe’ın kamera arkasını mı merak ediyorsun, yoksa kendi klibini çeksen gruptan kime benzeyeceğini mi?',
    guide: 'Grubun sahne kimliğinde dansın ayrı bir yeri var. Bilgi testinde ilk videoları ve üyelerin sahne adlarını hatırlarken kişilik testinde Bir Derdi Var için hayalî bir çekimin kararlarını vereceksin.',
  },
  {
    slug: 'perma', name: 'Perma',
    personality: ['hangi-perma-uyesisin'],
    knowledge: ['perma'],
    description: 'Alperen, Ahmet Emre ve Can’la bir turneye çık ya da Perma’nın albümünü açılışından son şarkısına kadar zihninde çal.',
    guide: 'Üç kişilik bir ekipte küçük bir rota değişikliği bile herkesi etkiliyor. Bir testte bu değişime nasıl tepki verdiğini, diğerinde grubun çıkışından Permaverse’e uzanan dönemi ne kadar iyi takip ettiğini görebilirsin.',
  },
  {
    slug: 'karma', name: 'Karma',
    personality: ['hangi-karma-uyesisin'],
    knowledge: ['karma'],
    description: 'Stüdyoda hangi Karma üyesi gibi davranırdın? Düetleri ve kamera arkasını takip ettiysen şarkı bilgini de ölçebilirsin.',
    guide: 'Karma’nın müziğinde farklı seslerin nasıl bir araya geldiğini dinle. Kişilik turunda iki ses arasındaki dengeyi sen kuruyorsun. Bilgi turu ise iş birliklerini, klipleri ve grubun farklı dönemlerde kullandığı adları ele alıyor.',
  },
  {
    slug: 'anka', name: 'Anka',
    personality: ['hangi-anka-uyesisin'],
    knowledge: ['anka'],
    description: 'Anka’nın açık hava sahnesini tasarla ya da ilk albümün şarkılarını ve kliplerdeki ayrıntıları ne kadar iyi bildiğini gör.',
    guide: 'Bir albümü sırayla dinleyenlerle sadece klipleri izleyenler farklı ayrıntılar yakalıyor. Bilgi turu ikisini de yokluyor. Üye eşleşmesinde ise dört kişilik ekiple ilk gösterine hazırlanıyorsun.',
  },
  {
    slug: 'mantra', name: 'Mantra',
    personality: ['hangi-mantra-uyesisin'],
    knowledge: ['mantra'],
    description: 'Mantra’nın ilk kadrosuna dön. Hangi üyeyle benzer bir sahne kurardın, grubun hikâyesindeki hangi dönüm noktalarını hatırlıyorsun?',
    guide: 'Zihin, azim, cesaret, tutku ve ilham grubun çıkışındaki beş temayı oluşturuyor. Birini sahnede nasıl anlatacağını seçebilir veya kadrodaki değişiklikleri ilk şarkıdan itibaren takip edebilirsin.',
  },
  {
    slug: 'stranger-things', name: 'Stranger Things',
    personality: ['hangi-stranger-things-karakterisin'],
    knowledge: ['stranger-things'],
    description: 'Hawkins’te işler ters gittiğinde hangi karakter gibi davranacağını bul. Ardından kasabanın sırlarını ne kadar hatırladığını ölç.',
    guide: 'Dungeons & Dragons masasında başlayan arkadaşlık, telsizler ve bisikletlerle kasabaya yayılıyor. Bilgi turu ilk dört sezondan olaylar içeriyor. Diziyi yeni izliyorsan karakter eşleşmesiyle başlayabilirsin.',
  },
  {
    slug: 'gibi', name: 'Gibi',
    personality: ['hangi-gibi-karakterisin'],
    knowledge: ['gibi'],
    description: 'Yılmaz, İlkkan ve Ersoy’dan hangisiyle tartışmanın aynı tarafında kalırdın? En sevdiğin bölümlerin ayrıntılarını da yokla.',
    guide: 'Gibi’de bir masanın etrafındaki üç arkadaşın sıradan bir konuda uzlaşamaması başlı başına bir hikâye. Kişilik turunda benzer anlaşmazlıkları çözüyorsun. Bilgi turunda ilk sezonların oyuncuları ve olayları karşına çıkıyor.',
  },
  {
    slug: 'medcezir', name: 'Medcezir',
    personality: ['hangi-medcezir-karakterisin'],
    knowledge: ['medcezir'],
    description: 'Tozludere’den Altınkoy’a uzanan hikâyede sana en yakın karakteri keşfet veya Yaman ve Mira’nın çevresini ne kadar tanıdığını ölç.',
    guide: 'Yaman’ın Serez ailesiyle tanışması, birbirinden çok farklı iki mahallenin hikâyesini bir araya getiriyor. Medcezir’i yıllar önce izlediysen karakterleri tanımak için aile bağlarını hatırlayarak başlayabilirsin.',
  },
  {
    slug: 'avrupa-yakasi', name: 'Avrupa Yakası',
    personality: ['hangi-avrupa-yakasi-karakterisin'],
    knowledge: ['avrupa-yakasi'],
    description: 'Sütçüoğlu ailesinin evinden derginin ofisine geç. Hangi Avrupa Yakası karakterine benzediğini ve diziden aklında neler kaldığını gör.',
    guide: 'Aslı’nın aile hayatı ve dergideki işi aynı semtte birbirine karışıyor. Ofis arkadaşlıklarını iyi hatırlayanlarla aile sofrasındaki atışmaları ezbere bilenler bilgi turunun farklı sorularında avantajlı.',
  },
  {
    slug: 'kurtlar-vadisi', name: 'Kurtlar Vadisi',
    personality: ['hangi-kurtlar-vadisi-karakterisin'],
    knowledge: ['kurtlar-vadisi'],
    description: 'Vadi’de sana en yakın karakter kim? Polat’ın kimliklerini ve ittifaklarını hatırlıyorsan orijinal dizinin bilgi turuna da geç.',
    guide: 'Bu seçki ilk Kurtlar Vadisi dizisine odaklanıyor. Bilgi testinde operasyonun başlangıcından finale kadar olaylar var. Karakter testinde ise gerilim yükseldiğinde kimlere güvendiğin ve nasıl karar verdiğin öne çıkıyor.',
  },
  {
    slug: 'leyla-ile-mecnun', name: 'Leyla ile Mecnun',
    personality: ['hangi-leyla-ile-mecnun-karakterisin'],
    knowledge: ['leyla-ile-mecnun'],
    description: 'Kireçburnu’nda kendine bir yer seç. İsmail Abi, Mecnun ve mahalleliyle hangi özellikleri paylaştığını keşfet.',
    guide: 'Sahil, bakkalın önü ve İskender’in taksisi dizinin birbirinden farklı hikâyelerini birleştiriyor. Bilgi turunda mekânlarla karakterleri eşleştirirken eski dostlukları ve ailelerin ilk karşılaşmasını da hatırlayacaksın.',
  },
  {
    slug: 'winx', name: 'Winx Club',
    personality: ['hangi-winx-karakterisin', 'hangi-winx-gucune-sahipsin'],
    knowledge: ['winx'],
    description: 'Hangi Winx perisisin, hangi büyüyü kullanırdın? İki ayrı eşleşmeyi karşılaştırıp Alfea hakkındaki bilgini ölç.',
    guide: 'Bloom, Stella, Flora, Musa, Tecna ve Aisha birbirinden farklı yeteneklere sahip. Önce karakterini, ardından gücünü bulursan kendi peri eşleşmeni kurabilirsin. Bilgi turu orijinal serinin ilk sezonlarına dönüyor.',
  },
  {
    slug: 'sunger-bob', name: 'Sünger Bob',
    personality: ['hangi-sungerbob-karakterisin'],
    knowledge: ['sunger-bob'],
    description: 'Patrick’le denizanası avına çıkmadan önce Bikini Altı’nda en çok kime benzediğini ve komşularını ne kadar tanıdığını öğren.',
    guide: 'Sünger Bob’un işi, ev hayatı ve arkadaşları üç farklı oyun alanı sunuyor. Karakter turunda kendi alışkanlıkların, bilgi turunda ise mahalledeki evler, sesler ve aile ilişkileri sana yol gösterecek.',
  },
  {
    slug: 'disney', name: 'Disney',
    personality: ['hangi-disney-prensesisin'],
    knowledge: ['disney'],
    description: 'Hangi Disney prensesiyle aynı hayali paylaşıyorsun? Masallardaki yol arkadaşlarını ve büyülü eşyaları da hatırla.',
    guide: 'Külkedisi’nin hikâyesinde küçük bir eşya, Moana’nın yolculuğunda ise okyanus rotayı değiştiriyor. Prenses testinde kendi hikâyeni seçebilir, film testinde kahramanların neyi neden aradığını hatırlayabilirsin.',
  },
  {
    slug: 'miraculous', name: 'Miraculous',
    personality: ['hangi-miraculous-karakterisin'],
    knowledge: ['miraculous'],
    description: 'Marinette ve Adrien’in Paris’inde gizli kimliğini bul. Uğur Böceği ve Kara Kedi’nin güçlerini ne kadar tanıdığını ölç.',
    guide: 'Bir takı, bir kwami ve onu taşıyan öğrenci arasında kurulan bağı hatırlamak bilgi sorularında çok işine yarayacak. Kişilik testinde ise okul hayatınla kahramanlık görevlerini aynı güne sığdırman gerekiyor.',
  },
  {
    slug: 'monster-high', name: 'Monster High',
    personality: ['hangi-monster-high-karakterisin'],
    knowledge: ['monster-high'],
    description: 'Monster High balosuna hazırlanırken hangi öğrenciye benzediğini bul. İlk neslin aile bağlarını ve tarzlarını eşleştir.',
    guide: 'Draculaura, Frankie ve Clawdeen’in ailelerinde eski canavar hikâyelerinden izler var. Bilgi testinde odağımız ilk nesil. Kişilik testinde müziği, kıyafetleri ve gecenin havasını sen belirliyorsun.',
  },
  {
    slug: 'valorant', name: 'VALORANT',
    personality: ['hangi-valorant-entry-karakterisin', 'hangi-valorant-initiator-karakterisin', 'hangi-valorant-controller-karakterisin', 'hangi-valorant-sentinel-karakterisin'],
    knowledge: ['valorant'],
    description: 'Düellocu, öncü, kontrol uzmanı ve gözcü için ayrı ayrı ajanını bul. Takım kurallarını da on soruda sınayabilirsin.',
    guide: 'İlk teması alıyorsan Entry, rakibin yerini araştırıyorsan Initiator ile başla. Görüşü kapatmayı seviyorsan Controller, arkadan gelecek rakibe önlem alıyorsan Sentinel turu sana göre.',
  },
  {
    slug: 'lol', name: 'League of Legends',
    personality: ['hangi-league-of-legends-karakterisin'],
    knowledge: ['lol'],
    description: 'Sihirdar Vadisi’nde hangi LoL şampiyonu gibi oynadığını gör ve koridorlardan orman hedeflerine kadar oyun bilgini dene.',
    guide: 'Şampiyon seçerken sevdiğin rolü düşün. Maç başladığında ise minyonlardan kazanılan altın ve doğru zamanda alınan harita hedefleri öne çıkıyor. Bu iki test oyunun iki ayrı yönünü ele alıyor.',
  },
  {
    slug: 'minecraft', name: 'Minecraft',
    personality: ['hangi-minecraft-esyasisin'],
    knowledge: ['minecraft'],
    description: 'Envanterindeki hangi eşya seni anlatıyor? İlk barınağından End yolculuğuna kadar hayatta kalma bilgini de sınayabilirsin.',
    guide: 'İlk gecede sıcak bir yatak arayanlarla gün doğmadan madene inenlerin öncelikleri farklı. Eşya eşleşmesinde bu seçimler önemli. Bilgi turunda tarifler ve boyutlar arasında geçiş öne çıkıyor.',
  },
  {
    slug: 'supercell', name: 'Clash Royale ve Brawl Stars',
    personality: ['hangi-clash-royale-kartisin'],
    knowledge: ['clash-royale', 'brawl-stars'],
    description: 'Clash Royale destendeki eşleşmeni bul, kart döngüsünü sınayıp Brawl Stars’ın farklı modlarına geç.',
    guide: 'Clash Royale’de rakibin elindeki seçenekleri, Brawl Stars’ta ise oynadığın modun hedefini takip etmek gerekiyor. İki oyunun bilgi testleri de onar sorudan oluşuyor. Hangi arenada daha yüksek puan alacaksın?',
  },
  {
    slug: 'k-pop', name: 'K-pop',
    personality: ['hangi-k-pop-grubuna-aitsin', 'hangi-blackpink-uyesisin'],
    knowledge: ['k-pop', 'blackpink', 'bts', 'stray-kids'],
    description: 'BLACKPINK, BTS ve Stray Kids için ayrı turlar seni bekliyor. Kendi grubunu seç veya farklı grupları aynı testte karşılaştır.',
    guide: 'Tek bir grubun diskografisine hâkimsen onun bilgi testiyle başla. Karma turda TWICE, aespa ve SEVENTEEN de devreye giriyor. Kişilik testlerinde ise çıkış şarkını ve sahne tarzını düşünerek seçim yapabilirsin.',
  },
  {
    slug: 'harry-potter', name: 'Harry Potter',
    personality: ['hangi-hogwarts-binasina-aitsin', 'hangi-harry-potter-karakterisin'],
    knowledge: [],
    description: 'Hogwarts’ta hangi binaya seçilirsin, hangi karakterle ortak yönlerin var? Seçmen Şapka’nın kararını karakter sonucunla karşılaştır.',
    guide: 'Gryffindor, Slytherin, Ravenclaw ve Hufflepuff arasındaki seçimini değerlerin belirliyor. Karakter turunda aynı değerleri arkadaşlıklarında nasıl kullandığını düşün. En sevdiğin karakterin binasından farklı bir sonuç çıkabilir.',
  },
  {
    slug: 'edirne', name: 'Edirne',
    personality: ['hangi-edirne-ilcesisin', 'hangi-etus-otobus-hattisin', 'dolmusta-para-uzanis-sekline-gore-hangi-tofas-modelisin'],
    knowledge: [],
    description: 'Edirne’nin hangi ilçesi sana uyuyor? ETUS hattından dolmuş alışkanlıklarına kadar şehirdeki günlük hayatını üç testte keşfet.',
    guide: 'Kampüs yolunda ön koltuğu mu seçersin, en arkaya mı geçersin? Şehri sevenler için ilçe eşleşmesiyle, yolculuğun kendisini sevenler için otobüs ve Tofaş testleriyle ayrı rotalar hazırladık.',
  },
  {
    slug: 'kampus', name: 'Üniversite ve kampüs',
    personality: ['aslinda-hangi-bolumu-okumalisin', 'hangi-gdg-on-campus-trakya-universitesi-rolu-senin-icin-en-uygun', 'cevaplarina-gore-mezun-oldugunda-alacagin-maas'],
    knowledge: [],
    description: 'Hangi bölümü seçerdin, öğrenci topluluğunda ne yapardın? Kampüs hayatını üniversite tercihinden mezuniyete kadar hayal et.',
    guide: 'Bölüm testi merak ettiğin derslerden, topluluk testi bir ekibin içindeki alışkanlıklarından yola çıkıyor. Mezuniyet turundaki maaş sonucu yalnızca eğlence amaçlı. Meslek veya gelir tahmini olarak değerlendirme.',
  },
  {
    slug: 'teknoloji', name: 'Teknoloji',
    personality: ['hangi-programlama-dili-senin-icin-yapilmis', 'hangi-yapay-zeka-aracisin', 'hangi-google-uygulamasisin'],
    knowledge: [],
    description: 'Sana uygun programlama dilini, yapay zekâ aracını ve Google uygulamasını bul. Üç farklı çalışma alışkanlığını karşılaştır.',
    guide: 'Boş bir proje açınca önce plan çıkaranlar ile doğrudan kod yazanlar aynı araçlardan farklı biçimde yararlanabilir. İlk turda problem çözme tarzını, sonraki iki turda gündelik dijital alışkanlıklarını düşün.',
  },
  {
    slug: 'eglence', name: 'Günlük hayat ve eğlence',
    personality: ['hangi-kahvesin', 'en-sik-kullandigin-emojine-gore-hangi-tursusun', 'hangi-kus-turusun', 'ruh-hayvanin-hangisi', 'hangi-unlu-futbolcusun'],
    knowledge: [],
    description: 'Bir fincan kahveden en sık kullandığın emojiye, sevdiğin hayvanlardan futbol sahasına uzanan kısa kişilik testleri.',
    guide: 'Arkadaşlarınla birbirinizin sonucunu tahmin ederek oynayabilirsiniz. Önce kahve ve emoji gibi kolay ipuçlarından başlayın. Sonra aynı kişinin hangi kuşa ve hangi futbolcuya benzediğini ayrı ayrı tahmin edin.',
  },
  {
    slug: 'ekran', name: 'Sinema ve televizyon',
    personality: ['hangi-attack-on-titan-karakterisin', 'hangi-bilimkurgu-evrenine-aitsin', 'hangi-cars-karakterisin', 'hangi-muhtesem-yuzyil-karakterisin', 'la-casa-de-papel-hangi-soygun-karakterisin'],
    knowledge: [],
    description: 'Attack on Titan’ın surlarından Muhteşem Yüzyıl’ın sarayına, Cars’ın pistlerinden La Casa de Papel’in ekibine geç.',
    guide: 'Bir plan çöktüğünde vereceğin kararın farklı evrenlerde nasıl görüneceğini düşün. Strateji için saray veya soygun ekibini, hız için yarış pistini, keşif için bilimkurgu dünyalarını seçebilirsin.',
  },
];

export const topics = baseTopics.map(topic => ({
  ...topic,
  personality: [...topic.personality, ...encore.filter(q => q.topic === topic.slug).map(q => q.slug)],
}));

export const groups = [
  ['TR-Pop', ['crush', 'aura', 'radikal', 'manifest', 'vibe', 'perma', 'karma', 'anka', 'mantra']],
  ['Dizi ve film', ['stranger-things', 'gibi', 'medcezir', 'avrupa-yakasi', 'kurtlar-vadisi', 'leyla-ile-mecnun', 'harry-potter', 'ekran']],
  ['Animasyon', ['winx', 'sunger-bob', 'disney', 'miraculous', 'monster-high']],
  ['Oyun', ['valorant', 'lol', 'minecraft', 'supercell']],
  ['K-pop', ['k-pop']],
  ['Kampüs ve günlük hayat', ['edirne', 'kampus', 'teknoloji', 'eglence']],
];

export function topicLink(kind, slug) {
  if ((kind === 'knowledge' && slug === 'tr-pop') ||
      (kind === 'personality' && /^hangi-tr-pop-/.test(slug))) {
    return { href: '/personality-test/tr-pop', title: 'TR-Pop testleri' };
  }
  const topic = topics.find(item => item[kind].includes(slug));
  return topic ? { href: '/testler/' + topic.slug, title: topic.name + ' testleri' } : null;
}

export function topicItems(topic, tests, quizzes) {
  const pick = (slugs, list, type, base) => slugs.flatMap(slug => {
    const item = list.find(candidate => candidate.slug === slug);
    return item ? [{ ...item, type, href: base + slug, count: item.questionCount || item.questions?.length }] : [];
  });
  const matches = pick(topic.personality, tests, 'Kişilik testi', '/personality-test/');
  const trivia = pick(topic.knowledge, quizzes, 'Bilgi testi', '/bilgi-testleri/');
  return [...matches, ...trivia];
}
