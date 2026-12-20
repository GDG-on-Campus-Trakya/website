const profile = name => 'https://kprofiles.com/' + name + '-members-profile/';
const bts = profile('bts-bangtan-boys');
const blackpink = profile('black-pink');
const stray = profile('stray-kids');

export const kpop = [
  {
    slug: 'blackpink', title: 'BLACKPINK’i Ne Kadar İyi Tanıyorsun?',
    description: 'Çıkış şarkılarından solo projelere, ilk albümlerden uluslararası düetlere kadar BLINK hafızanı ölç.',
    sources: [blackpink, 'https://ygfamily.com/en/artists/blackpink/discography/228', 'https://www.ygfamily.com/en/artists/blackpink/discography/255', 'https://www.youtube.com/watch?v=AX3Bsiq-13k'],
    rows: [
      'Jisoo, Jennie ve Lisa ile aynı çıkış kadrosunda kim vardı?|Rosé|Mina|Karina|Nayeon|Dört üyeli grubun ana vokallerinden biri Rosé.',
      'Grup hangi şirket bünyesinde çıkış yaptı?|YG Entertainment|JYP Entertainment|SM Entertainment|Big Hit|YG’nin 2016’da tanıttığı kız grubu BLACKPINK’ti.',
      'BLACKPINK hayranlarına ne ad veriliyor?|BLINK|ONCE|MY|STAY|BLINK grubun adındaki iki kelimeden türetiliyor.',
      'İlk single albümü ne zaman yayımlandı?|8 Ağustos 2016|8 Ağustos 2015|8 Eylül 2017|8 Temmuz 2018|Square One’ın yayın günü grubun yıl dönümü kabul edilir.',
      'Square One’da WHISTLE ile birlikte hangi şarkı vardı?|BOOMBAYAH|STAY|Pink Venom|Shut Down|BOOMBAYAH ve WHISTLE ilk single albümünün iki parçasıydı.',
      'Tayland’da doğan üye kimdir?|Lisa|Jennie|Jisoo|Rosé|Lisa gruba katılmadan önce Tayland’da dans eğitimi aldı.',
      '2018’de SOLO ile bireysel çıkışını kim yaptı?|Jennie|Rosé|Lisa|Jisoo|Jennie grubun solo çıkış yapan ilk üyesi oldu.',
      'Kiss and Make Up hangi sanatçıyla kaydedildi?|Dua Lipa|Lady Gaga|Selena Gomez|Ariana Grande|Dua Lipa ve dört üye bu kayıtta birlikte söylüyor.',
      'Pink Venom ve Shut Down hangi stüdyo albümünde buluştu?|BORN PINK|THE ALBUM|SQUARE UP|SQUARE TWO|Pink Venom, ikinci stüdyo albümünden önce dinleyiciyle buluştu.',
      'ME adlı solo çalışmayı kim yayımladı?|Jisoo|Lisa|Rosé|Jennie|Jisoo, 2023’te FLOWER’ın yer aldığı ME ile solo çıkış yaptı.',
    ],
  },
  {
    slug: 'bts', title: 'BTS’i Ne Kadar İyi Tanıyorsun?',
    description: 'İlk single’dan İngilizce hitlere geçerken üyelerin sahne adlarını ve solo projelerini bul. ARMY için on soru.',
    sources: [bts, 'https://ibighit.com/legacy/bts/dynamite-en.html', 'https://bts.ibighit.com/eng/discography/suga/detail/d-day/', 'https://ibighit.com/legacy/bts/be-en.html', 'https://en.wikipedia.org/wiki/BTS'],
    rows: [
      'BTS kaç üyeyle çıkış yaptı?|7|5|6|8|RM, Jin, SUGA, j-hope, Jimin, V ve Jung Kook birlikte çıkış yaptı.',
      'BTS hayranlarının ortak adı hangisi?|ARMY|MOA|CARAT|STAY|ARMY adı grubun çıkış yaptığı 2013 yılında duyuruldu.',
      'BTS’in lideri kimdir?|RM|Jin|V|Jimin|Grubun lideri Kim Namjoon, RM sahne adını kullanır.',
      'Grubun en genç üyesi kim?|Jung Kook|V|Jimin|j-hope|1997 doğumlu Jung Kook grubun maknae’sidir.',
      'Çıkış teklisi hangisiydi?|No More Dream|Dynamite|Boy With Luv|DNA|Grup Haziran 2013’te No More Dream ile çıkış yaptı.',
      'İlk single albümünün adı neydi?|2 Cool 4 Skool|Wings|BE|Proof|No More Dream, okul temalı bu ilk yayında yer aldı.',
      'Kim Taehyung’un tek harfli sahne adı ne?|V|J|K|R|Kim Taehyung, BTS’te V adıyla vokal yapıyor.',
      'Agust D adıyla solo kayıt yayımlayan üye kim?|SUGA|RM|Jin|Jimin|D-DAY, SUGA’nın Agust D adıyla çıkardığı çalışmalardan biri.',
      'BTS’in tamamen İngilizce seslendirdiği ilk grup single’ı hangisi?|Dynamite|Butter|Permission to Dance|Life Goes On|Dynamite, 2020’de yayımlanan disko pop etkili bir single.',
      'Life Goes On hangi albümün açılış şarkısıdır?|BE|Wings|Love Yourself Tear|Dark & Wild|BE, Life Goes On ile başlar ve Dynamite ile kapanır.',
    ],
  },
  {
    slug: 'stray-kids', title: 'Stray Kids’i Ne Kadar İyi Tanıyorsun?',
    description: 'Yarışma döneminden ilk stüdyo albümüne, 3RACHA üyelerinden hayran adının yazımına uzanan bir STAY turu.',
    sources: [stray, 'https://en.wikipedia.org/wiki/Stray_Kids', 'https://en.wikipedia.org/wiki/Go_Live_(album)', 'https://en.wikipedia.org/wiki/God%27s_Menu'],
    rows: [
      'Stray Kids hangi şirketin grubudur?|JYP Entertainment|YG Entertainment|SM Entertainment|Cube Entertainment|Grup JYP’nin aynı adlı yarışma programından çıktı.',
      'Grup adının sık kullanılan kısaltması nedir?|SKZ|STK|SDS|S9|SKZ kısaltması grubun projelerinde ve içerik adlarında da görünür.',
      'Hayran topluluğunun resmî adı ne?|STAY|BLINK|MOA|ATINY|Stray sözcüğünden R harfi çıkarılınca STAY kalır.',
      'Stray Kids’in lideri kimdir?|Bang Chan|Lee Know|Hyunjin|Felix|Bang Chan aynı zamanda grubun yapım ekibinde yer alıyor.',
      'Grubun yapım ve rap üçlüsü hangi adı kullanır?|3RACHA|DANCERACHA|VOCALRACHA|SKZOO|3RACHA, Stray Kids resmen çıkış yapmadan önce de müzik üretiyordu.',
      'Bang Chan ve Changbin ile bu üçlüyü kim tamamlar?|Han|Seungmin|Felix|I.N|Han, 3RACHA çalışmalarında J.ONE adını da kullanır.',
      'Resmî çıkıştan önce yayımlanan mini albüm hangisi?|Mixtape|I am WHO|Clé 1|ODDINARY|Mixtape, yarışma dönemindeki parçaları bir araya getirdi.',
      'I am NOT albümünün çıkış parçası hangisidir?|District 9|MANIAC|Back Door|Thunderous|2018’deki resmî çıkışa District 9 eşlik etti.',
      'İlk tam uzunluktaki stüdyo albümünün adı hangisi?|GO LIVE|NOEASY|5-STAR|ROCK-STAR|GO LIVE Haziran 2020’de yayımlandı.',
      'Bu albüm için mutfak temalı bir kliple tanıtılan şarkı hangisi?|God’s Menu|S-Class|CASE 143|LALALALA|God’s Menu klibinde mutfak sahneleri koreografiyle birleşiyor.',
    ],
  },
  {
    slug: 'k-pop', title: 'K-Pop Bilgi Testi',
    description: 'Bir hayran adı, bir çıkış şarkısı veya bir alt grup sana yeter mi? Altı farklı K-pop grubunu ipuçlarından bul.',
    sources: [bts, blackpink, stray, profile('twice'), profile('aespa'), profile('seventeen')],
    rows: [
      'ONCE hangi grubun hayran topluluğu?|TWICE|BLACKPINK|aespa|Red Velvet|Grup adı iki kez, hayran adı ise bir kez anlamına gelir.',
      'CARAT adını hangi grup için duyarsın?|SEVENTEEN|BTS|Stray Kids|EXO|SEVENTEEN’in hayran adı elmas ölçüsü karattan gelir.',
      'Karina, Giselle, Winter ve Ningning hangi grupta?|aespa|TWICE|ITZY|BLACKPINK|Bu dört isim Black Mamba ile çıkış yapan kadrodur.',
      'Hangi iki grup JYP Entertainment çatısı altında çıkış yaptı?|TWICE ve Stray Kids|BTS ve BLACKPINK|aespa ve TWICE|SEVENTEEN ve BTS|TWICE 2015’te, Stray Kids 2018’de JYP ile çıkış yaptı.',
      'SEVENTEEN kaç üyeyle çıkış yaptı?|13|17|11|15|İsimdeki sayı 13 üye, üç birim ve bir takımı birleştirir.',
      'BTS ile BLACKPINK arasında önce hangi grup çıkış yaptı?|BTS|BLACKPINK|Aynı gün|Aynı yıl farklı aylarda|BTS’in çıkışı 2013, BLACKPINK’inki 2016.',
      'Hangi eşleşmede iki isim de aynı gruptan?|Changbin ve Felix|Lisa ve Winter|Jimin ve Jennie|Nayeon ve Karina|Changbin ve Felix, Stray Kids üyeleridir.',
      'SIXTEEN yarışmasından çıkan kız grubu hangisidir?|TWICE|aespa|BLACKPINK|IVE|JYP, TWICE’ın ilk kadrosunu SIXTEEN sonunda açıkladı.',
      'Whistle ve Boombayah ile çıkış yapan grup hangisi?|BLACKPINK|TWICE|aespa|ITZY|İki kayıt Square One başlığıyla birlikte yayımlandı.',
      'Lider eşleşmelerinden hangisi doğru?|SEVENTEEN ve S.Coups|BTS ve Jin|Stray Kids ve Felix|TWICE ve Nayeon|S.Coups hem SEVENTEEN’in hem hip-hop biriminin lideridir.',
    ],
  },
];
