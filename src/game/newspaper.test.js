import { describe, expect, it } from 'vitest';
import { buildNewspaperStory } from './newspaper';
import { COUNTRY_MAP } from '../data/countries';
import { INDICATORS, INDICATOR_KEYS } from '../data/indicators';

const country = COUNTRY_MAP.tr;
const base = {
  gdp: 3,
  inflation: 10,
  externalDebt: 45,
  domesticDebt: 35,
  trade: -5,
  education: 65,
  social: 55,
  support: 50,
};

function story(overrides = {}) {
  const indicators = { ...base, ...(overrides.indicators ?? {}) };
  return buildNewspaperStory({
    country,
    year: 1,
    indicators,
    before: { ...base, ...(overrides.before ?? {}) },
    directive: { title: 'Fiyat İstikrarı Talimatı' },
    decisions: [{}, {}, {}, {}, {}],
    guestName: 'Selin',
    lastAnswer: null,
    powerDelta: 0,
    drift: { baraj: 0, notes: [] },
    parliamentResult: { outcome: 'confidence' },
    ...overrides,
    ...(overrides.indicators ? { indicators } : {}),
  });
}

describe('buildNewspaperStory', () => {
  it('8 gösterge için delta hesaplar ve üç sütun üretir', () => {
    const result = story({ indicators: { inflation: 13.5, gdp: 3.4, support: 54 } });
    expect(Object.keys(result.deltas).sort()).toEqual([...INDICATOR_KEYS].sort());
    expect(INDICATORS).toHaveLength(8);
    expect(result.deltas.inflation).toBe(3.5);
    expect(result.deltas.gdp).toBe(0.4);
    expect(result.deltas.support).toBe(4);
    expect(result.deltas.education).toBe(0);
    expect(result.columns).toHaveLength(3);
    expect(result.columns.map((column) => column.title)).toEqual(['EKONOMİ MASASI', 'SOKAĞIN NABZI', 'MECLİS KULİSİ']);
    expect(result.columns[0].text).toContain('Enflasyon');
    expect(result.columns[2].text).toContain('Fiyat İstikrarı Talimatı');
    expect(result.columns[2].text).toContain('5 karar');
  });

  it('en güçlü ve en zayıf kalem: iyi/kötü yön doğru puanlanır', () => {
    // Enflasyon artışı kötüdür; GSYH artışı iyidir. Enflasyon artışı "en güçlü kalem" seçilmemeli.
    const result = story({ indicators: { inflation: 11.5, gdp: 3.2 } });
    expect(result.bestKey).toBe('gdp');
    expect(result.worstKey).toBe('inflation');

    // Ters durum: enflasyon düşüşü iyi, destek düşüşü kötü.
    const improved = story({ indicators: { inflation: 8, support: 46 } });
    expect(improved.bestKey).toBe('inflation');
    expect(improved.worstKey).toBe('support');
  });

  it('hiçbir gösterge değişmediyse en iyi/en kötü kalem yoktur', () => {
    const result = story({});
    expect(result.bestKey).toBeNull();
    expect(result.worstKey).toBeNull();
    expect(result.subhead).toContain('göstergeler yatay seyretti');
    expect(result.subhead).toContain('tablo değişmedi');
  });

  it('manşet kuralları öncelik sırasına göre çalışır', () => {
    expect(story({ indicators: { powerThreshold: 25 } }).headline).toBe('HÜKÜMET İPTE: BARAJ ALARMDA');
    expect(story({ indicators: { inflation: 12, powerThreshold: 60 } }).headline).toBe('ZAM DALGASI MECLİS’İ SARSIYOR');
    expect(story({ indicators: { gdp: 4.5, inflation: 9, powerThreshold: 60 } }).headline).toBe('EKONOMİ ŞAHA KALKTI');
    expect(story({ indicators: { social: 70, powerThreshold: 60 } }).headline).toBe('SOKAKTA BAHAR HAVASI');
    expect(story({ indicators: { social: 44, powerThreshold: 60 } }).headline).toBe('SOKAKLAR KAYNIYOR');
    expect(story({ indicators: { trade: -3, gdp: 3.2, powerThreshold: 60 } }).headline).toBe('İHRACAT RÜZGÂRI YILA YÖN VERDİ');
    expect(story({ indicators: { support: 60, powerThreshold: 60 } }).headline).toBe('SANDIĞA DOĞRU GÜVEN DEPOSU');
    expect(story({ powerDelta: 5, indicators: { powerThreshold: 60 } }).headline).toBe('İSTİKRAR PAKETİ TUTTU');
    expect(story({ indicators: { powerThreshold: 60 } }).headline).toBe('YILIN BİLANÇOSU: TÜRKİYE DENGEDE');
  });

  it('alt başlık baraj değişimini ve en iyi/en kötü kalemleri içerir', () => {
    const result = story({ indicators: { inflation: 8, gdp: 3.2, powerThreshold: 60 }, powerDelta: 4 });
    expect(result.subhead).toContain('Ankara, 1. YIL');
    expect(result.subhead).toContain('+4 puan barajla kapattı');
    expect(result.subhead).toContain('Enflasyon ▼ 2,0%');
    expect(story({ powerDelta: -6 }).subhead).toContain('−6 puan barajla kapattı');
    expect(story({ powerDelta: 0 }).subhead).toContain('değişmeden barajla kapattı');
  });

  it('meclis sütunu oylama sonucuna göre değişir', () => {
    expect(story({ parliamentResult: { outcome: 'veto' }, drift: { baraj: -2, notes: [] } }).columns[2].text).toContain('vetosuyla düştü');
    expect(story({ parliamentResult: { outcome: 'veto' }, drift: { baraj: -2, notes: [] } }).columns[2].text).toContain('ekonomik rüzgâr −2 puan getirdi');
    expect(story({ parliamentResult: { outcome: 'censure' } }).columns[2].text).toContain('Gensoru kabul edildi');
    expect(story({ parliamentResult: { outcome: 'confidence' } }).columns[2].text).toContain('güven oylamasında hükümete destek verdi');
  });

  it('pull quote son röportaj cevabından üretilir; cevap yoksa null', () => {
    const result = story({
      lastAnswer: { quote: 'Hükümetimiz çalışıyor.', typeLabel: 'Sadakat' },
    });
    expect(result.pullQuote).toEqual({ text: '“Hükümetimiz çalışıyor.”', who: 'Selin — Sadakat' });
    expect(story({}).pullQuote).toBeNull();
  });
});
