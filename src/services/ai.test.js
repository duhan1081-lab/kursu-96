import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  aiStatus,
  commentOnMinimumWage,
  getGeminiKey,
  pickFallbackMinimumWage,
  pickFallbackPolicy,
  proposePolicy,
} from './ai';
import { COUNTRY_MAP } from '../data/countries';

const calmIndicators = {
  gdp: 3,
  inflation: 6,
  externalDebt: 40,
  domesticDebt: 35,
  trade: 2,
  education: 75,
  social: 65,
  support: 55,
};

beforeEach(() => {
  vi.stubEnv('VITE_GEMINI_API_KEY', '');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('AI durum ve anahtar yokluğu', () => {
  it('anahtar yokken yedek şablon modu bildirilir', () => {
    expect(getGeminiKey()).toBe('');
    const status = aiStatus();
    expect(status.configured).toBe(false);
    expect(status.label).toBe('Yedek şablonlar');
    expect(status.model).toBeTruthy();
  });

  it('anahtar yokken proposePolicy ağa çıkmadan yedek öneri döndürür', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('ağ çağrısı beklenmiyordu'));
    const result = await proposePolicy({
      countryId: 'tr',
      indicators: { ...calmIndicators, inflation: 30 },
      powerThreshold: 58,
      year: 2,
      hint: '',
    });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.source).toBe('fallback');
    expect(result.title).toBe('Zamları Donduran Esnaf Kalkanı');
    expect(result.summary).toContain('2. yasama yılı');
    expect(result.effects.length).toBeGreaterThanOrEqual(2);
    expect(result.risks.length).toBeGreaterThanOrEqual(2);
    expect(result.flavor).toBeTruthy();
    fetchSpy.mockRestore();
  });

  it('anahtar yokken commentOnMinimumWage yedek komisyon yorumu döndürür', async () => {
    const result = await commentOnMinimumWage({
      countryId: 'tr',
      indicators: { ...calmIndicators, inflation: 40 },
      offer: 22104,
      defaultValue: 22104,
      year: 1,
    });
    expect(result.source).toBe('fallback');
    expect(result.headline).toBe('Komisyon “reel ücret erimesi” uyarısı');
    expect(result.comment).toContain('22.104 ₺');
    expect(result.recommendation).toBeTruthy();
    expect(result.realChange).toBe(-40);
    expect(result.fallbackReason).toBeUndefined();
  });
});

describe('pickFallbackPolicy: göstergelere göre öneriler', () => {
  it('yüksek enflasyon → esnaf kalkanı', () => {
    const result = pickFallbackPolicy({ countryId: 'tr', indicators: { ...calmIndicators, inflation: 20 } });
    expect(result.title).toBe('Zamları Donduran Esnaf Kalkanı');
    expect(result.summary).toContain('Türkiye’de temel gıda');
    expect(result.effects.join(' ')).toContain('Enflasyon');
    expect(result.source).toBe('fallback');
  });

  it('ülke adına göre bulunma eki doğru kullanılır', () => {
    const endings = { tr: 'Türkiye’de', de: 'Almanya’da', fr: 'Fransa’da', ke: 'Kenya’da', us: 'ABD’de' };
    for (const [countryId, expected] of Object.entries(endings)) {
      const result = pickFallbackPolicy({ countryId, indicators: { ...calmIndicators, inflation: 20 } });
      expect(result.summary.includes(`${expected} temel gıda`), `${countryId}: ${result.summary}`).toBe(true);
    }
  });

  it('yüksek dış borç → yerli tasarruf fonu', () => {
    const result = pickFallbackPolicy({ countryId: 'ke', indicators: { ...calmIndicators, externalDebt: 70 } });
    expect(result.title).toBe('Dış Borca Karşı Yerli Tasarruf Fonu');
    expect(result.effects.join(' ')).toContain('Dış Borç/GSYH');
  });

  it('zayıf ticaret → tek pencere', () => {
    const result = pickFallbackPolicy({ countryId: 'us', indicators: { ...calmIndicators, trade: -30 } });
    expect(result.title).toBe('İhracatçıya Tek Pencere');
  });

  it('düşük sosyal huzur → mahalle dayanışma ağı', () => {
    const result = pickFallbackPolicy({ countryId: 'fr', indicators: { ...calmIndicators, social: 45 } });
    expect(result.title).toBe('Mahalle Dayanışma Ağı');
  });

  it('düşük eğitim → meslek lisesi atölye paketi', () => {
    const result = pickFallbackPolicy({ countryId: 'de', indicators: { ...calmIndicators, education: 55 } });
    expect(result.title).toBe('Meslek Lisesi Atölye Paketi');
  });

  it('her şey dengeliyse → kolonya vergisi', () => {
    const result = pickFallbackPolicy({ countryId: 'de', indicators: calmIndicators, powerThreshold: 70, year: 3 });
    expect(result.title).toBe('Kolonya Vergisi');
    expect(result.summary).toContain('3. yasama yılı');
    expect(result.summary).toContain('70');
    expect(result.hintUsed).toBe('');
  });

  it('bilinmeyen ülke Türkiye’ye düşer', () => {
    const result = pickFallbackPolicy({ countryId: 'xx', indicators: { ...calmIndicators, inflation: 25 } });
    expect(result.summary).toContain('Türkiye');
    expect(COUNTRY_MAP.tr).toBeTruthy();
  });
});

describe('pickFallbackPolicy: oyuncu ipucu', () => {
  it('ipucu başlığa dönüşür ve kırpılır', () => {
    const result = pickFallbackPolicy({ countryId: 'tr', indicators: calmIndicators, hint: '  kolonya   vergisi  ' });
    expect(result.hintUsed).toBe('kolonya vergisi');
    expect(result.title).toBe('Kolonya vergisi');
    expect(result.summary).toContain('kolonya vergisi');
    expect(result.flavor).toContain('kolonya vergisi');
  });

  it('ipucu anahtar kelimelerine göre etki şablonu seçer', () => {
    const tax = pickFallbackPolicy({ countryId: 'tr', indicators: calmIndicators, hint: 'yeni vergi paketi' });
    expect(tax.effects.join(' ')).toContain('İç Borç/GSYH');
    const edu = pickFallbackPolicy({ countryId: 'tr', indicators: calmIndicators, hint: 'öğretmen bursu' });
    expect(edu.effects.join(' ')).toContain('Eğitim & Verimlilik');
    const trade = pickFallbackPolicy({ countryId: 'de', indicators: calmIndicators, hint: 'ihracat hamlesi' });
    expect(trade.effects.join(' ')).toContain('Ticaret Dengesi');
    const generic = pickFallbackPolicy({ countryId: 'fr', indicators: calmIndicators, hint: 'güneş enerjisi' });
    expect(generic.effects.join(' ')).toContain('Halk Desteği');
  });

  it('70 karakterden uzun ipucu kısaltılır', () => {
    const longHint = 'a'.repeat(120);
    const result = pickFallbackPolicy({ countryId: 'tr', indicators: calmIndicators, hint: longHint });
    expect(result.hintUsed).toHaveLength(70);
    expect(result.title).toHaveLength(70);
  });
});

describe('Asgari ücret komisyonu yedek yorumu', () => {
  it('reel artış güçlüyse cesur zam der', () => {
    const result = pickFallbackMinimumWage({
      countryId: 'de',
      indicators: { ...calmIndicators, inflation: 5 },
      offer: 2500,
      defaultValue: 1900,
    });
    expect(result.headline).toBe('Komisyon “cesur zam” dedi');
    expect(result.nominalChange).toBeCloseTo(31.6, 1);
    expect(result.realChange).toBeCloseTo(26.6, 1);
    expect(result.comment).toContain('Almanya');
    expect(result.comment).toContain('2.500 €');
    expect(result.source).toBe('fallback');
  });

  it('reel değişim sınırlıysa denge arar', () => {
    const result = pickFallbackMinimumWage({
      countryId: 'tr',
      indicators: { ...calmIndicators, inflation: 10 },
      offer: 24400,
      defaultValue: 22104,
    });
    expect(result.headline).toBe('Komisyon “denge arayışında”');
    expect(result.realChange).toBeGreaterThanOrEqual(-2);
    expect(result.realChange).toBeLessThan(4);
  });

  it('reel erime varsa uyarı verir', () => {
    const result = pickFallbackMinimumWage({
      countryId: 'tr',
      indicators: { ...calmIndicators, inflation: 42 },
      offer: 22104,
    });
    expect(result.headline).toBe('Komisyon “reel ücret erimesi” uyarısı');
    expect(result.realChange).toBe(-42);
    expect(result.nominalChange).toBe(0);
  });

  it('geçersiz veya eksik teklifte ülkenin varsayılan ücreti kullanılır', () => {
    const result = pickFallbackMinimumWage({
      countryId: 'tr',
      indicators: { ...calmIndicators, inflation: 10 },
      offer: 'abc',
    });
    expect(result.offer).toBe(COUNTRY_MAP.tr.minWage.defaultValue);
    expect(result.nominalChange).toBe(0);
    expect(result.realChange).toBe(-10);
  });
});
