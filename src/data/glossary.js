// Duolingo tarzı terim ipuçları: 3-6 kelimelik kısa açıklamalar.
// pattern: Türkçe ekleri de yakalayan küçük bir regex parçası.
export const GLOSSARY = {
  'iktidar barajı': {
    tip: 'Hükümetin ortak dayanıklılık puanı',
    pattern: '[İiı]ktidar baraj[ıiu]?',
  },
  'siyasi sermaye': {
    tip: 'Seçimde ağırlık kazandıran siyasi birikim',
    pattern: 'siyasi sermaye(?:si|ye|yi|nin|yle)?',
  },
  gsyh: {
    tip: 'Ülkenin yıllık toplam üretimi',
    pattern: '(?:gsyh|gayrisafi yurt içi has[ıi]la)(?:\\p{L}*)',
  },
  enflasyon: {
    tip: 'Fiyatların genel artış hızı',
    pattern: 'enflasyon(?:\\p{L}*)',
  },
  'dış borç': {
    tip: 'Yabancı alacaklılara olan toplam borç',
    pattern: 'd[ıi][şs] bor[çc](?:\\p{L}*)',
  },
  'iç borç': {
    tip: 'Kendi vatandaşına olan devlet borcu',
    pattern: '[iıİ]ç bor[çc](?:\\p{L}*)',
  },
  'ticaret dengesi': {
    tip: 'İhracat eksi ithalat farkı',
    pattern: 'ticaret denges(?:i|inin|ine|ini)?',
  },
  'eğitim & verimlilik': {
    tip: 'Nitelikli işgücü ve üretkenlik düzeyi',
    pattern: 'e[ğg]itim(?:\\s*(?:&|ve)\\s*verimlilik(?:\\p{L}*)?)?',
  },
  'sosyal huzur': {
    tip: 'Toplumsal barış ve güven düzeyi',
    pattern: 'sosyal huzur(?:\\p{L}*)',
  },
  'halk desteği': {
    tip: 'Seçmenin hükümete güveni',
    pattern: 'halk deste[ğg](?:i|inin|ine|ini)?',
  },
  gensoru: {
    tip: 'Hükümeti düşürmeye yönelik güven oylaması',
    pattern: 'gensoru(?:\\p{L}*)',
  },
  veto: {
    tip: 'Kararı tek başına durdurma yetkisi',
    pattern: 'veto(?:\\p{L}*)',
  },
  koalisyon: {
    tip: 'Birden fazla partinin ortak yönetimi',
    pattern: '(?:koalisyon|blok)(?:\\p{L}*)',
  },
  popülist: {
    tip: 'Kısa vadede oy avlayan söylem',
    pattern: 'pop[üu]list(?:\\p{L}*)',
  },
  'kral yapıcı': {
    tip: 'İkinci turda kazananı belirleyen oy',
    pattern: 'kral yap[ıi]c[ıi](?:\\p{L}*)',
  },
  kapitülasyon: {
    tip: 'Yabancılara verilen ayrıcalıklı ekonomik haklar',
    pattern: 'kapit[üu]lasyon(?:\\p{L}*)',
  },
  devalüasyon: {
    tip: 'Ulusal paranın dış değerini düşürme',
    pattern: 'deval[üu]asyon(?:\\p{L}*)',
  },
  faiz: {
    tip: 'Borçlanmanın yıllık maliyeti',
    pattern: 'faiz(?:\\p{L}*)',
  },
  bütçe: {
    tip: 'Devletin yıllık gelir-gider planı',
    pattern: 'b[üu]t[çc]e(?:\\p{L}*)',
  },
  reform: {
    tip: 'Kamu düzenini iyileştiren köklü değişiklik',
    pattern: 'reform(?:\\p{L}*)',
  },
  ihale: {
    tip: 'Kamu hizmetinin alım yarışması',
    pattern: '[İi]hale(?:\\p{L}*)',
  },
  yolsuzluk: {
    tip: 'Kamu gücünün kötüye kullanımı',
    pattern: 'yolsuzluk(?:\\p{L}*)',
  },
  usulsüzlük: {
    tip: 'Kurallara aykırı işlem veya davranış',
    pattern: 'usuls[üu]zl[üu][ğg](?:\\p{L}*)',
  },
  maliye: {
    tip: 'Devletin para ve vergi işleri',
    pattern: 'maliye(?:\\p{L}*)',
  },
  tahvil: {
    tip: 'Devletin borç için sattığı senet',
    pattern: 'tahvil(?:\\p{L}*)',
  },
  'kayıt dışı': {
    tip: 'Devletten gizlenen gelir veya kazanç',
    pattern: 'kay[ıi]t d[ıi][şs][ıi](?:\\p{L}*)',
  },
  ötv: {
    tip: 'Tüketimden alınan özel vergi',
    pattern: '[öÖ]TV(?:\\p{L}*)?',
  },
  'merkez bankası': {
    tip: 'Faizi ve parayı yöneten kurum',
    pattern: 'merkez bankas[ıi](?:\\p{L}*)',
  },
  'cari açık': {
    tip: 'İthalatın ihracattan fazla olması',
    pattern: 'cari a[çc][ıi][ğgk](?:\\p{L}*)',
  },
  'servet vergisi': {
    tip: 'Zenginlerin varlığından alınan vergi',
    pattern: 'servet vergis(?:i|ini|ine)?',
  },
  'kredi notu': {
    tip: 'Ülkenin borç ödeme güven puanı',
    pattern: 'kredi notu(?:\\p{L}*)',
  },
  yid: {
    tip: 'Özel yapar, devlet garanti verir',
    pattern: '(?:Y[İI]D|yap[- ]i[şs]let[- ]devret)(?:\\p{L}*)',
  },
  'bütçe açığı': {
    tip: 'Giderin gelirden fazla olması',
    pattern: 'b[üu]t[çc]e a[çc][ıi][ğgk](?:\\p{L}*)',
  },
  demografi: {
    tip: 'Nüfus yapısı ve hareketi',
    pattern: 'demograf(?:i|ik)(?:\\p{L}*)',
  },
  protokol: {
    tip: 'Resmî anlaşma veya tören metni',
    pattern: 'protokol(?:\\p{L}*)',
  },
  yaptırım: {
    tip: 'Ticari veya mali kısıtlama',
    pattern: 'yapt[ıi]r[ıi]m(?:\\p{L}*)',
  },
  imtiyaz: {
    tip: 'Tek tarafa verilen ayrıcalıklı hak',
    pattern: '[iıİ]mtiyaz(?:\\p{L}*)',
  },
  demuraj: {
    tip: 'Limanda bekleme cezası ücreti',
    pattern: 'demuraj(?:\\p{L}*)',
  },
  mütekabiliyet: {
    tip: 'Karşılıklı aynı karşılığı uygulama',
    pattern: 'm[üu]tekabiliyet(?:\\p{L}*)',
  },
  navlun: {
    tip: 'Yük taşıma ücreti',
    pattern: 'navlun(?:\\p{L}*)',
  },
  sübvansiyon: {
    tip: 'Devletin fiyat veya gider desteği',
    pattern: 's[üu]bvansiyon(?:\\p{L}*)',
  },
  'beyin göçü': {
    tip: 'Nitelikli insanın yurtdışına gitmesi',
    pattern: 'beyin g[öo][çc][üu](?:\\p{L}*)',
  },
  aktüerya: {
    tip: 'Sosyal güvenlik gelir-gider dengesi',
    pattern: 'akt[üu]erya(?:\\p{L}*)',
  },
  ohal: {
    tip: 'Krizde uygulanan geçici geniş yetki',
    pattern: '(?:ohal|ola[ğg]an[üu]st[üu] hal)(?:\\p{L}*)',
  },
  'kuvvetler ayrılığı': {
    tip: 'Yasama yürütme yargı dengesi',
    pattern: 'kuvvetler ayr[ıi]l[ıi][ğg][ıi](?:\\p{L}*)',
  },
  'stand-by': {
    tip: 'Şartlı dış kredi desteği',
    pattern: "stand[ -]?by(?:\\p{L}*)",
  },
};

const ENTRIES = Object.entries(GLOSSARY).sort((a, b) => b[1].pattern.length - a[1].pattern.length);
const MASTER_REGEX = new RegExp(`(${ENTRIES.map(([, item]) => item.pattern).join('|')})`, 'giu');

// Metni terim ipucu parçalarına ayırır. Test edilebilir olması için saf fonksiyondur.
export function splitTipText(text) {
  if (!text) return [];
  const parts = [];
  let lastIndex = 0;
  for (const match of text.matchAll(MASTER_REGEX)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, index) });
    }
    const matched = match[0];
    const entry = ENTRIES.find(([, item]) => new RegExp(`^(?:${item.pattern})$`, 'iu').test(matched));
    if (entry) {
      parts.push({ type: 'tip', value: matched, id: entry[0], tip: entry[1].tip });
    } else {
      parts.push({ type: 'text', value: matched });
    }
    lastIndex = index + matched.length;
  }
  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) });
  }
  return parts;
}
