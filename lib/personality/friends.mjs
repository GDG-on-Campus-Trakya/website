// Keep v1 answer positions stable across locales and releases.
export const preferences = {
  tr: [
    ['Boş bir gün', 'Deniz kenarı', 'Film maratonu', 'Şehir turu', 'Oyun gecesi'],
    ['Sabah içeceği', 'Çay', 'Kahve', 'Meyve suyu', 'Su'],
    ['Mesaja cevap verme şekli', 'Ses kaydı', 'Uzun uzun yazı', 'Tek emoji', 'Telefonla arama'],
    ['Yolculukta koltuk', 'Cam kenarı', 'Koridor', 'En arka', 'Direksiyon'],
    ['Gece atıştırması', 'Tost', 'Çikolata', 'Patlamış mısır', 'Meyve'],
    ['Hayalindeki güç', 'Uçmak', 'Zamanı durdurmak', 'Işınlanmak', 'Görünmezlik'],
    ['Birlikte yapılacak plan', 'Konsere gitmek', 'Kahvaltı yapmak', 'Kamp kurmak', 'Müze gezmek'],
    ['En güzel hediye', 'Bir mektup', 'Bilet', 'Kitap', 'Sürpriz bir buluşma'],
  ],
  en: [
    ['A day off', 'Beach', 'Movie marathon', 'City tour', 'Game night'],
    ['Morning drink', 'Tea', 'Coffee', 'Juice', 'Water'],
    ['Reply style', 'Voice note', 'Long message', 'One emoji', 'Phone call'],
    ['Travel seat', 'Window', 'Aisle', 'Back row', 'Driver'],
    ['Midnight snack', 'Toast', 'Chocolate', 'Popcorn', 'Fruit'],
    ['Dream power', 'Flight', 'Freezing time', 'Teleportation', 'Invisibility'],
    ['Plans together', 'Concert', 'Breakfast', 'Camping', 'Museum'],
    ['Best gift', 'A letter', 'Tickets', 'A book', 'A surprise visit'],
  ],
};

export function readInvite(hash) {
  return /^#v1-[0-3]{8}$/.test(hash) ? hash.slice(4).split('').map(Number) : null;
}

export function scoreGuesses(key, guesses) {
  return key.filter((value, i) => guesses[i] === value).length;
}
