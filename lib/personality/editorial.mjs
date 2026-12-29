import { encore } from './encore.mjs';

// Copy for the Turkish landing pages. Keep this server-side, outside the scoring data.
export const editorial = {
  ...Object.fromEntries(encore.map(({ slug, imageAlt, description }) => [slug, { imageAlt, intro: description }])),
  'aslinda-hangi-bolumu-okumalisin': {
    imageAlt: 'Bir portre üzerine yerleştirilmiş soru ve cevaplar',
    intro: 'Bir davanın izini sürmek mi, bir uygulamadaki hatayı bulmak mı? Kampüste hangi dersin saatini dört gözle bekleyeceğini hayal et.',
  },
  'cevaplarina-gore-mezun-oldugunda-alacagin-maas': {
    imageAlt: 'Farklı ülkelerden banknotlar ve madeni paralar',
    intro: 'İlk iş teklifinde yüksek maaş mı, iyi bir ekip mi ağır basar? Bu eğlencelik maaş tahminini arkadaşlarınla karşılaştır.',
  },
  'dolmusta-para-uzanis-sekline-gore-hangi-tofas-modelisin': {
    imageAlt: 'Yan yana park edilmiş iki kırmızı Tofaş',
    intro: 'Minibüsün arka sırasındasın. Para elden ele sana geldiğinde bütün dolmuşu organize mi edersin, sessizce öne mi uzatırsın?',
  },
  'en-sik-kullandigin-emojine-gore-hangi-tursusun': {
    imageAlt: 'Üstten görünüşle renk renk sebze turşuları',
    intro: 'Son kullandığın emojilere bir bak. Mesaja bıraktığın o tek ifade, turşu kavanozundan ilk hangi lezzeti seçeceğine dair bir ipucu olabilir.',
  },
  'hangi-anka-uyesisin': {
    imageAlt: 'Pembe ve mavi fon önünde Anka üyeleri',
    intro: 'Açık havada rüzgâr yön değiştirince gösterinin planı da değişiyor. Senin ilk hamlen ekibi toplamak mı, doğaçlamaya başlamak mı?',
  },
  'hangi-attack-on-titan-karakterisin': {
    imageAlt: 'Surlarla çevrili bir kentin üzerinde gün batımı',
    intro: 'Surların ötesinde bir karar vermek için birkaç saniyen var. Eren’in atılganlığı mı, Armin’in planları mı sana daha yakın?',
  },
  'hangi-aura-uyesisin': {
    imageAlt: 'Aura’nın dört üyesi beyaz fon önünde',
    intro: 'Aslı, Suzy, Meri veya Esra mı? Günlük hayattan 10 soruyla hangi Aura üyesine benzediğini bul. Grup turunda arkadaşlarınla aynı sonucu alacak mısın?',
  },
  'hangi-avrupa-yakasi-karakterisin': {
    imageAlt: 'Nişantaşı’nda köşe başındaki tenteli dükkânın çizimi',
    intro: 'Sütçüoğlu ailesinin sofrasında mı, derginin yazı işlerinde mi sesin daha çok çıkar? Nişantaşı’ndaki bu kalabalıkta yerini bul.',
  },
  'hangi-bilimkurgu-evrenine-aitsin': {
    imageAlt: 'Gökdelenler ve dağlarla çevrili hayalî bir şehir',
    intro: 'Bir uzay gemisinden gelen mesaj, yaşadığın dünyanın simülasyon olduğunu söylüyor. Mesajı mı sorgularsın, dünyayı mı?',
  },
  'hangi-blackpink-uyesisin': {
    imageAlt: 'BLACKPINK üyeleri sahnede seyirciyi selamlıyor',
    intro: 'Sahne sana kaldığında ilk işin koreografiyi mi, şarkının girişini mi değiştirmek olur? Jisoo, Jennie, Rosé ve Lisa arasından eşleşmeni bul.',
  },
  'hangi-cars-karakterisin': {
    imageAlt: 'Şimşek McQueen ve diğer yarış arabaları',
    intro: 'Son virajda takım arkadaşın yavaşladı. Bitiş çizgisini mi kollarsın, aynadan geriye mi bakarsın? Radyatör Springs’te seni tanıtan şey bu karar olabilir.',
  },
  'hangi-clash-royale-kartisin': {
    imageAlt: 'Clash Royale’in mavi ve kırmızı kralları',
    intro: 'İksir çubuğu dolduğunda köprüye ilk kartı sen mi bırakırsın? Hücum ve savunma tercihlerinle destendeki karşılığını bul.',
  },
  'hangi-crush-uyesisin-kapsamli-karakter-testi': {
    imageAlt: 'Crush grubunun yedi üyesinin birlikte çektiği fotoğraf',
    intro: 'Tatil planın son anda iptal oldu. Ekibi toparlar mısın, yeni bir rota mı çizersin? 12 soruluk Crush testini çöz, yedi üyeden hangisine benzediğini bul.',
  },
  'hangi-crush-uyesiyle-en-iyi-arkadas-olurdun': {
    imageAlt: 'Crush üyeleri kameraya doğru eğilerek poz veriyor',
    intro: 'Birlikte kaybolduğunda bile güleceğin biri mi, gece mesajına anında dönecek biri mi? Crush’tan en iyi arkadaşını seçmek için sekiz kararın var.',
  },
  'hangi-disney-prensesisin': {
    imageAlt: 'Farklı renklerde elbiseleriyle Disney prensesleri',
    intro: 'Bir okyanus yolculuğuna çıkmakla kendi lokantanı açmak arasında kalsan hangi hayali seçerdin? Altı prensesin hikâyesinden sana yakın olanı bul.',
  },
  'hangi-edirne-ilcesisin': {
    imageAlt: 'Edirne’nin ilçelerini farklı renklerde gösteren harita',
    intro: 'Hafta sonuna Meriç kıyısında mı, Saros sahilinde mi başlardın? Edirne’nin ilçelerini bu kez günlük ritmine göre keşfet.',
  },
  'hangi-etus-otobus-hattisin': {
    imageAlt: 'Selimiye Camii yakınında beyaz bir ETUS otobüsü',
    intro: 'Kampüse en kısa yoldan gitmek isteyenlerden misin, cam kenarında şehri seyredenlerden mi? Edirne’de sana benzeyen hattı bul.',
  },
  'hangi-gdg-on-campus-trakya-universitesi-rolu-senin-icin-en-uygun': {
    imageAlt: 'GDG on Campus Trakya Üniversitesi logosu',
    intro: 'Etkinliğe bir saat kaldı. Sahne akışı, kayıt masası ve tanıtım ekibinden hangisine koşardın? Toplulukta sana uygun görevi keşfet.',
  },
  'hangi-gibi-karakterisin': {
    imageAlt: 'Gibi dizisinin üç oyuncusu portrelerin önünde',
    intro: 'Arkadaş masasında küçücük bir ayrıntı yüzünden tartışma uzadıkça uzuyor. Son sözü söyleyen mi olursun, çay siparişini veren mi?',
  },
  'hangi-google-uygulamasisin': {
    imageAlt: 'Google uygulamalarının renkli simgeleri',
    intro: 'Yeni bir fikir geldiğinde önce takvime mi bakarsın, haritada yer mi işaretlersin? Dijital alışkanlıklarından sana en yakın Google uygulamasını seçelim.',
  },
  'hangi-harry-potter-karakterisin': {
    imageAlt: 'Harry, Hermione ve Ron Hogwarts öğrencileri arasında',
    intro: 'Yasak Orman’a giden bir iz buldun. Önce kütüphaneye mi gidersin, arkadaşlarını mı çağırırsın? Harry Potter testini çöz ve Hogwarts’ta kime benzediğini bul.',
  },
  'hangi-hogwarts-binasina-aitsin': {
    imageAlt: 'Gece gökyüzü altında dört renkli penceresiyle bir şato',
    intro: 'Seçmen Şapka zihninde ilk hangi özelliği fark ederdi? Cesaret, merak, sadakat ve hırs arasında seçim yaparak Hogwarts binanı bul.',
  },
  'hangi-k-pop-grubuna-aitsin': {
    imageAlt: 'BTS üyeleri açık hava sahnesinde',
    intro: 'İlk sahnenin şarkısını, dansını ve grubun havasını sen belirliyorsun. Hazırladığın çıkış hangi K-pop grubunun repertuvarına yakışırdı?',
  },
  'hangi-kahvesin': {
    imageAlt: 'Masanın üzerinde farklı fincanlarda kahveler',
    intro: 'Kahveni soğutmadan içenlerden misin, sohbete dalıp unutanlardan mı? Sabah ritüelinin hangi kahveye benzediğini keşfet.',
  },
  'hangi-karma-uyesisin': {
    imageAlt: 'Karma grubunun altı üyesi yukarıdaki kameraya bakıyor',
    intro: 'Cem, Ezgi, Özlem, Adilcan, Erdeniz veya Ada mı? Stüdyodaki sekiz kararla hangi Karma üyesine benzediğini bul. Sonra düet partnerini seç.',
  },
  'hangi-kurtlar-vadisi-karakterisin': {
    imageAlt: 'Kurtlar Vadisi afişinde Polat ve diğer karakterler',
    intro: 'Masada herkes başka bir şey söylüyor. Sen kimin sustuğuna mı dikkat edersin, ilk sözü kimin aldığına mı? Vadi’deki karşılığını bul.',
  },
  'hangi-kus-turusun': {
    imageAlt: 'Kayanın üzerinde duran bir doğan',
    intro: 'Kalabalık bir sürüyle yol almak mı, yüksekten tek başına çevreyi gözlemek mi? Kanatların olsa nasıl bir hayat süreceğini düşün.',
  },
  'hangi-league-of-legends-karakterisin': {
    imageAlt: 'League of Legends şampiyonları savaş alanında',
    intro: 'Takım savaşında ilk hamleyi yapmakla son anda bir arkadaşını kurtarmak arasında kalsan hangisini seçerdin? Vadi’deki şampiyonunu bul.',
  },
  'hangi-leyla-ile-mecnun-karakterisin': {
    imageAlt: 'İstanbul sahilinde çay bardakları ve vapur çizimi',
    intro: 'İsmail Abi sahilde bekliyor, Erdal Bakkal’ın önünde yine bir mesele var. Kireçburnu’nda yolun ilk kiminle kesişir?',
  },
  'hangi-manifest-kizisin': {
    imageAlt: 'Manifest üyeleri açık havada yan yana',
    intro: 'Prova bitti ama nakarat hâlâ aklında. Ekibi bir tur daha dansa kaldırır mıydın? Dokuz seçimde hangi Manifest üyesine benzediğini keşfet.',
  },
  'hangi-mantra-uyesisin': {
    imageAlt: 'Renkli bir odada Mantra grubunun beş üyesi',
    intro: 'Tek bir duyguyla bütün salonu ayağa kaldırman gerekse hangisini seçerdin? Beş Mantra üyesinden hangisinin sahne anlayışı sana uyuyor?',
  },
  'hangi-medcezir-karakterisin': {
    imageAlt: 'Medcezir oyuncuları bir salonda bir arada',
    intro: 'Altınkoy’da ilk günün. Bahçedeki kalabalığa karışır mısın, Mert’le bir köşeye çekilip sohbet mi edersin? Dizideki eşleşmeni bul.',
  },
  'hangi-minecraft-esyasisin': {
    imageAlt: 'Minecraft’ta Steve ve hayvanlar çimenli tepede',
    intro: 'Gece çöküyor ve envanterinde bir yer kaldı. İnşa etmek, keşfe çıkmak ve hayatta kalmak arasında seçimin hangi eşyayı işaret ediyor?',
  },
  'hangi-miraculous-karakterisin': {
    imageAlt: 'Uğur Böceği ve Kara Kedi karşı karşıya',
    intro: 'Paris’i kurtarırken arkadaşlarına geç kalma nedenini de açıklaman gerekiyor. Gizli kimlik taşımak senin için ne kadar kolay olurdu?',
  },
  'hangi-monster-high-karakterisin': {
    imageAlt: 'Monster High öğrencileri renkli kostümleriyle',
    intro: 'Monster High balosunda müzik bir anda kesildi. Sahneye mi koşarsın, yeni bir dans mı başlatırsın? Gecenin hangi karakteri olduğunu keşfet.',
  },
  'hangi-muhtesem-yuzyil-karakterisin': {
    imageAlt: 'Muhteşem Yüzyıl oyuncuları saray kostümleriyle',
    intro: 'Sarayda kulağına gelen bir sır bütün dengeleri değiştirebilir. İlk kimi haberdar edeceğine karar verirken hangi karaktere benzediğini gör.',
  },
  'hangi-perma-uyesisin': {
    imageAlt: 'Perma yazısının önünde grubun üç üyesi',
    intro: 'Üç kişilik turnede rotayı çizen, ortamı canlandıran ya da herkesi zamanında yola çıkaran sen misin? Alperen, Ahmet Emre ve Can arasından eşleşmeni bul.',
  },
  'hangi-programlama-dili-senin-icin-yapilmis': {
    imageAlt: 'Programlama dili adlarından oluşan kelime bulutu',
    intro: 'İlk prototipi aynı akşam görmek mi istersin, en baştan her ayrıntıyı planlamak mı? Problem çözme biçimine yakın programlama dilini keşfet.',
  },
  'hangi-radikal-uyesisin': {
    imageAlt: 'Radikal grubunun dört üyesi açık renk fon önünde',
    intro: 'Yuşa, Yusuf Emre, İbrahim Can ve Vedat arasından hangisine daha yakınsın? Günlük hayattan 10 senaryoda içinden gelen ilk cevabı seç.',
  },
  'hangi-stranger-things-karakterisin': {
    imageAlt: 'Gece orman yolunda bisikletler ve uzakta parlayan ışıklar',
    intro: 'Hawkins’te sokak lambaları titremeye başladı. Telsize mi uzanırsın, bisikletine mi atlarsın? Ekibin hangi üyesi gibi düşündüğünü bul.',
  },
  'hangi-sungerbob-karakterisin': {
    imageAlt: 'SüngerBob ve Bikini Altı sakinleri birlikte',
    intro: 'Yengeç Restoran’da vardiya bitmiş, Patrick kapıda bekliyor. Denizanası avına mı çıkarsın, sessiz bir köşede biraz nefes mi alırsın?',
  },
  'hangi-tr-pop-grubuna-aitsin': {
    imageAlt: 'Sahne ışıkları altında bir pop grubunun konseri',
    intro: 'İlk albümün için bir kapak, bir ses ve bir sahne seç. Dokuz TR-Pop grubundan hangisiyle aynı müzikal zevki paylaştığını gör.',
  },
  'hangi-tr-pop-uyesisin': {
    imageAlt: 'Farklı TR-Pop gruplarından dört üyenin portreleri',
    intro: 'Dokuz grubun aynı festivalde buluştuğunu düşün. Sahne sırası değiştiğinde kuliste verdiğin kararlar seni hangi üyeye yaklaştıracak?',
  },
  'hangi-unlu-futbolcusun': {
    imageAlt: 'Gökyüzünde dalgalanan mavi FIFA bayrağı',
    intro: 'Son dakikada ceza sahasına yaklaşıyorsun. Şut açını mı ararsın, boşta kalan arkadaşını mı görürsün? Oyun tarzını yıldız futbolcularla karşılaştır.',
  },
  'hangi-valorant-controller-karakterisin': {
    imageAlt: 'Kırmızı VALORANT simgesinin önünde ajanlar',
    intro: 'Takımın alana girmek için işaretini bekliyor. Görüşü nerede keseceğini ve ne zaman harekete geçeceğini düşünerek kontrol uzmanını bul.',
  },
  'hangi-valorant-entry-karakterisin': {
    imageAlt: 'VALORANT ajanları kırmızı bir fon önünde',
    intro: 'Köşeyi ilk sen döneceksin. Rakibi şaşırtmak mı, doğrudan düelloya girmek mi sana daha yakın? Giriş tarzın hangi düellocuyla örtüşüyor?',
  },
  'hangi-valorant-initiator-karakterisin': {
    imageAlt: 'VALORANT ajanlarının bir arada olduğu oyun afişi',
    intro: 'Rakibin yerini öğrenmekle takımına geçiş fırsatı yaratmak arasında nasıl seçim yaparsın? Sana en yakın öncü ajanı bul.',
  },
  'hangi-valorant-sentinel-karakterisin': {
    imageAlt: 'VALORANT ekibi ve arkalarında kırmızı oyun logosu',
    intro: 'Takımın diğer bölgeye dönerken geride yalnız kaldın. Kanadı nasıl tutacağını seç ve hangi gözcü gibi oynadığını keşfet.',
  },
  'hangi-vibe-uyesisin': {
    imageAlt: 'Vibe üyeleri açık renk bir stüdyoda poz veriyor',
    intro: 'Bir Derdi Var için klibi bu kez sen çekiyorsun. İlk kareye kimi, nasıl bir mekâna yerleştirirdin? Yönetmen koltuğunda Vibe eşleşmeni bul.',
  },
  'hangi-winx-gucune-sahipsin': {
    imageAlt: 'Winx perileri yıldızlarla çevrili gökyüzünde',
    intro: 'Alfea’da kilitli bir kapının arkasından yardım çağrısı geliyor. Hangi büyüyle müdahale ederdin? İlk görevin sana en uygun gücü gösterecek.',
  },
  'hangi-winx-karakterisin': {
    imageAlt: 'Pembe fon üzerinde kanatlarıyla altı Winx perisi',
    intro: 'Hangi Winx perisisin? Alfea’da arkadaşına nasıl yardım edeceğini seç. Bloom, Flora, Stella, Musa, Tecna ve Aisha arasındaki eşleşmeni gör.',
  },
  'hangi-yapay-zeka-aracisin': {
    imageAlt: 'Devrelerle çevrili dijital bir insan başı',
    intro: 'Bir metni toparlamak, kod yazmak ya da kaynakları karşılaştırmak için nasıl yardım istersin? Çalışma biçimine uygun yapay zekâ aracını keşfet.',
  },
  'la-casa-de-papel-hangi-soygun-karakterisin': {
    imageAlt: 'La Casa de Papel ekibi kırmızı tulumlarıyla',
    intro: 'Profesör’ün planında hesaba katılmayan bir durum çıktı. Kurala mı bağlı kalırsın, ekibin için risk mi alırsın? Soygundaki rolünü keşfet.',
  },
  'ruh-hayvanin-hangisi': {
    imageAlt: 'Farklı hayvanların portrelerinden oluşan kolaj',
    intro: 'Bir ormanda yolunu bulmak için keskin gözlerine mi, güçlü sezgilerine mi güvenirdin? Doğadaki hangi hayvanla ortak özellikler taşıdığını gör.',
  },
};
