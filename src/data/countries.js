export const TERM_YEARS = 4;

// Başlangıç değerleri taban değerlerdir; ulusal özellik bonusları createGame içinde uygulanır.
export const COUNTRIES = [
  {
    id: 'tr',
    name: 'Türkiye',
    flag: 'tr',
    code: 'TR',
    capital: 'Ankara',
    termYears: TERM_YEARS,
    blurb: 'Köprü ülke, yüksek büyüme ve inatçı enflasyon.',
    trait: {
      name: 'Köprü Ekonomisi',
      desc: 'İki kıtanın ticaretinden komisyon: ihracat koridorları açılışta nefes aldırır.',
      powerDelta: 2,
      effects: { trade: 2 },
      bonusText: '+2 İktidar Barajı, +2,0 mia $ Ticaret Dengesi',
    },
    start: {
      gdp: 4.8,
      inflation: 42.0,
      externalDebt: 46,
      domesticDebt: 32,
      trade: -10,
      education: 62,
      social: 58,
      support: 51,
    },
    startPower: 56,
    minWage: { label: 'Net Asgari Ücret (₺)', defaultValue: 22104, step: 500, unit: '₺' },
    newspaper: 'AKŞAM POSTASI',
  },
  {
    id: 'de',
    name: 'Almanya',
    flag: 'de',
    code: 'DE',
    capital: 'Berlin',
    termYears: TERM_YEARS,
    blurb: 'İhracat devi, disiplinli bütçe, ağır sanayi.',
    trait: {
      name: 'İhracat Motoru',
      desc: 'Made in Germany dünyaya satılır; cari denge fazla verir.',
      powerDelta: 4,
      effects: { trade: 4 },
      bonusText: '+4 İktidar Barajı, +4,0 mia $ Ticaret Dengesi',
    },
    start: {
      gdp: 1.4,
      inflation: 6.2,
      externalDebt: 42,
      domesticDebt: 48,
      trade: 18,
      education: 84,
      social: 74,
      support: 56,
    },
    startPower: 60,
    minWage: { label: 'Net Asgari Ücret (€)', defaultValue: 1900, step: 50, unit: '€' },
    newspaper: 'BERLINER ABENDBLATT',
  },
  {
    id: 'fr',
    name: 'Fransa',
    flag: 'fr',
    code: 'FR',
    capital: 'Paris',
    termYears: TERM_YEARS,
    blurb: 'Güçlü kamu, güçlü diplomasi, sokakta hareketli bir toplum.',
    trait: {
      name: 'Kamu Diplomasisi',
      desc: 'Kültür ve diplomasi ağı sosyal huzuru ve dış itibarı destekler.',
      powerDelta: 2,
      effects: { social: 3 },
      bonusText: '+2 İktidar Barajı, +3 Sosyal Huzur',
    },
    start: {
      gdp: 1.8,
      inflation: 5.4,
      externalDebt: 54,
      domesticDebt: 64,
      trade: -14,
      education: 78,
      social: 62,
      support: 50,
    },
    startPower: 62,
    minWage: { label: 'Net Asgari Ücret (€)', defaultValue: 1620, step: 40, unit: '€' },
    newspaper: 'LE JOURNAL DE PARIS',
  },
  {
    id: 'ke',
    name: 'Kenya',
    flag: 'ke',
    code: 'KE',
    capital: 'Nairobi',
    termYears: TERM_YEARS,
    blurb: 'Genç nüfus, hızlı büyüme, ağır dış borç mirası.',
    trait: {
      name: 'Kapitülasyon Çıkışı',
      desc: 'Yabancı ayrıcalıklarına son: borç yükü hafifler, egemenlik puanı artar.',
      powerDelta: 8,
      effects: { externalDebt: -4 },
      bonusText: '+8 İktidar Barajı, −4 Dış Borç / GSYH',
    },
    start: {
      gdp: 5.2,
      inflation: 9.4,
      externalDebt: 72,
      domesticDebt: 38,
      trade: -9,
      education: 56,
      social: 55,
      support: 52,
    },
    startPower: 55,
    minWage: { label: 'Asgari Ücret (KSh)', defaultValue: 15120, step: 500, unit: 'KSh' },
    newspaper: 'NAIROBI DAILY',
  },
  {
    id: 'us',
    name: 'ABD',
    flag: 'us',
    code: 'US',
    capital: 'Washington',
    termYears: TERM_YEARS,
    blurb: 'Rezerv para ayrıcalığı, dev iç pazar, kronik ticaret açığı.',
    trait: {
      name: 'Rezerv Para',
      desc: 'Dolar basma ayrıcalığı enflasyon baskısını hafifletir, borçlanmayı ucuzlatır.',
      powerDelta: 4,
      effects: { inflation: -0.4 },
      bonusText: '+4 İktidar Barajı, −0,4 puan Enflasyon',
    },
    start: {
      gdp: 2.6,
      inflation: 4.6,
      externalDebt: 58,
      domesticDebt: 46,
      trade: -38,
      education: 82,
      social: 64,
      support: 49,
    },
    startPower: 62,
    minWage: { label: 'Saatlik Asgari Ücret ($)', defaultValue: 12, step: 1, unit: '$' },
    newspaper: 'THE CONTINENTAL POST',
  },
];

export const COUNTRY_MAP = Object.fromEntries(COUNTRIES.map((country) => [country.id, country]));

export function getCountryStart(countryId) {
  const country = COUNTRY_MAP[countryId] ?? COUNTRIES[0];
  const indicators = { ...country.start };
  for (const [key, value] of Object.entries(country.trait.effects ?? {})) {
    if (key in indicators) indicators[key] += value;
  }
  return {
    indicators,
    powerThreshold: country.startPower + (country.trait.powerDelta ?? 0),
  };
}
