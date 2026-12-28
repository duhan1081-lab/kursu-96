export const INDICATORS = [
  {
    key: 'gdp',
    label: 'GSYH Büyümesi',
    short: 'GSYH',
    unit: '%',
    decimals: 1,
    signed: false,
    good: 'up',
    min: -12,
    max: 15,
    tip: 'gsyh',
  },
  {
    key: 'inflation',
    label: 'Enflasyon',
    short: 'Enflasyon',
    unit: '%',
    decimals: 1,
    signed: false,
    good: 'down',
    min: 0,
    max: 200,
    tip: 'enflasyon',
  },
  {
    key: 'externalDebt',
    label: 'Dış Borç / GSYH',
    short: 'Dış Borç',
    unit: '%',
    decimals: 0,
    signed: false,
    good: 'down',
    min: 0,
    max: 160,
    tip: 'dış borç',
  },
  {
    key: 'domesticDebt',
    label: 'İç Borç / GSYH',
    short: 'İç Borç',
    unit: '%',
    decimals: 0,
    signed: false,
    good: 'down',
    min: 0,
    max: 160,
    tip: 'iç borç',
  },
  {
    key: 'trade',
    label: 'Ticaret Dengesi',
    short: 'Ticaret Dengesi',
    unit: ' mia $',
    decimals: 1,
    signed: true,
    good: 'up',
    min: -100,
    max: 100,
    tip: 'ticaret dengesi',
  },
  {
    key: 'education',
    label: 'Eğitim & Verimlilik',
    short: 'Eğitim & Verimlilik',
    unit: '/100',
    decimals: 0,
    signed: false,
    good: 'up',
    min: 0,
    max: 100,
    tip: 'eğitim & verimlilik',
  },
  {
    key: 'social',
    label: 'Sosyal Huzur',
    short: 'Sosyal Huzur',
    unit: '/100',
    decimals: 0,
    signed: false,
    good: 'up',
    min: 0,
    max: 100,
    tip: 'sosyal huzur',
  },
  {
    key: 'support',
    label: 'Halk Desteği',
    short: 'Halk Desteği',
    unit: '%',
    decimals: 0,
    signed: false,
    good: 'up',
    min: 0,
    max: 100,
    tip: 'halk desteği',
  },
];

export const INDICATOR_MAP = Object.fromEntries(INDICATORS.map((item) => [item.key, item]));
export const INDICATOR_KEYS = INDICATORS.map((item) => item.key);

export function clampIndicator(key, value) {
  const meta = INDICATOR_MAP[key];
  if (!meta) return value;
  return Math.min(meta.max, Math.max(meta.min, value));
}

export function roundIndicator(key, value) {
  const meta = INDICATOR_MAP[key];
  const decimals = meta?.decimals ?? 0;
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function formatIndicatorValue(key, value) {
  const meta = INDICATOR_MAP[key];
  if (!meta) return String(value);
  const sign = meta.signed && value > 0 ? '+' : '';
  const num = Number(value).toFixed(meta.decimals).replace('.', ',');
  return `${sign}${num}${meta.unit}`;
}

export function formatDelta(key, value, withArrow = true) {
  const meta = INDICATOR_MAP[key];
  if (!meta) return String(value);
  if (Math.abs(value) < 0.05) return 'değişmedi';
  const arrow = withArrow ? (value > 0 ? '▲' : '▼') : '';
  const abs = Math.abs(value).toFixed(meta.decimals).replace('.', ',');
  return `${arrow} ${arrow ? '' : value > 0 ? '+' : '−'}${abs}${meta.unit}`;
}

export function isImprovement(key, delta) {
  const meta = INDICATOR_MAP[key];
  if (!meta || Math.abs(delta) < 0.0001) return null;
  return meta.good === 'up' ? delta > 0 : delta < 0;
}
