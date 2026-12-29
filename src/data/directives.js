export const DIRECTIVES = [
  {
    id: 'stability',
    title: 'Fiyat İstikrarı Talimatı',
    short: 'İstikrar',
    alignTag: 'discipline',
    desc: 'Bütçe disiplini ve sıkı para politikası önceliği. Piyasalara “para musluğu kısılıyor” mesajı verilir.',
    effects: { inflation: -0.6, gdp: -0.2 },
    baraj: 2,
    icon: 'anchor',
  },
  {
    id: 'growth',
    title: 'Üretim Seferberliği',
    short: 'Üretim',
    alignTag: 'growth',
    desc: 'Yatırım, istihdam ve ihracat odaklı büyüme çizgisi. Bakanlardan icraat, piyasadan sabır beklenir.',
    effects: { gdp: 0.3 },
    baraj: 1,
    icon: 'factory',
  },
  {
    id: 'welfare',
    title: 'Sosyal Devlet Hamlesi',
    short: 'Sosyal',
    alignTag: 'welfare',
    desc: 'Hane halkına destek ve sosyal harcamalarda öncelik. Sokakta umut, bütçede baskı yaratır.',
    effects: { social: 2, support: 1 },
    baraj: 1,
    icon: 'heart',
  },
  {
    id: 'reform',
    title: 'Şeffaflık ve Reform Paketi',
    short: 'Reform',
    alignTag: 'reform',
    desc: 'Kamu yönetiminde hesap verebilirlik, nitelikli eğitim ve kurumsal düzenleme önceliği.',
    effects: { education: 1 },
    baraj: 2,
    icon: 'scale',
  },
  {
    id: 'sovereignty',
    title: 'Milli Egemenlik Hattı',
    short: 'Egemenlik',
    alignTag: 'sovereignty',
    desc: 'Dışa bağımlılığı azaltan, yerli üretimi ve bağımsız dış politikayı önceleyen çizgi.',
    effects: { trade: 0.5 },
    baraj: 3,
    icon: 'landmark',
  },
  {
    id: 'order',
    title: 'Kamu Düzeni Önceliği',
    short: 'Düzen',
    alignTag: 'order',
    desc: 'Güvenlik ve istikrar önce gelir. Sokakta sükûnet, muhalefette gerginlik hedeflenir.',
    effects: { social: 1 },
    baraj: 1,
    icon: 'shield',
  },
];

export const DIRECTIVE_MAP = Object.fromEntries(DIRECTIVES.map((item) => [item.id, item]));

// Her yasama yılı Cumhurbaşkanı'nın önüne üç farklı direktif gelir.
export const DIRECTIVE_SETS = [
  ['stability', 'growth', 'welfare'],
  ['reform', 'sovereignty', 'order'],
  ['growth', 'welfare', 'reform'],
  ['stability', 'sovereignty', 'order'],
];

export function getDirectiveChoices(year, context = {}) {
  const ids = DIRECTIVE_SETS[(year - 1) % DIRECTIVE_SETS.length];
  const choices = ids.map((id) => DIRECTIVE_MAP[id]);
  if (context.shuffleSeed !== undefined && context.shuffleSeed !== null) {
    const str = String(context.shuffleSeed ?? '') + '|' + String(year ?? '');
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    let t = (h >>> 0) || 1;
    const rng = () => { t += 0x6d2b79f5; let x = Math.imul(t ^ (t >>> 15), t | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const arr = [...choices];
    for (let i = arr.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }
  return choices;
}


export const TAG_LABELS = {
  discipline: 'Disiplin',
  growth: 'Büyüme',
  welfare: 'Sosyal',
  reform: 'Reform',
  sovereignty: 'Egemenlik',
  order: 'Düzen',
  populist: 'Popülist',
};

export const ALIGN_BONUS = {
  capital: 1,
  baraj: 2,
};
