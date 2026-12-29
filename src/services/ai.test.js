import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  aiStatus,
  buildPolicyAiPayload,
  commentOnMinimumWage,
  createPolicyAiHook,
  isPolicyAiConfigured,
  normalizePolicyEdgeResponse,
  pickFallbackMinimumWage,
  pickFallbackPolicy,
  policyAiStatus,
  proposePolicy,
  requestPolicyAiEvaluation,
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
  vi.stubEnv('VITE_SUPABASE_URL', '');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('AI durum ve Edge yapılandırması yokluğu', () => {
  it('Edge yapılandırılmadığında yedek şablon modu bildirilir', () => {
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

describe('Supabase Edge Function ai-policy istemcisi', () => {
  const policyTexts = [
    'Enflasyonu düşürmek için sıkı para politikası uygulayacağız.',
    'Bütçe disiplinini koruyup kapsamlı bir vergi reformu yapacağız.',
    'Fiyat istikrarı için hedefli destek programları başlatacağız.',
  ];

  it('VITE_SUPABASE_URL yoksa ağa çıkmadan null döner ve kural motoruna düşer', async () => {
    expect(isPolicyAiConfigured()).toBe(false);
    expect(policyAiStatus()).toMatchObject({ configured: false, provider: 'supabase-edge' });
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('ağ çağrısı beklenmiyordu'));
    const result = await requestPolicyAiEvaluation({
      countryId: 'tr',
      seatId: 'treasury',
      indicators: calmIndicators,
      texts: policyTexts,
    });
    expect(result).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it('3 politika metnini ve ülke özetini Edge Function’a gönderir; yanıtı normalize eder', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://demo-project.supabase.co/');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test-key');
    expect(isPolicyAiConfigured()).toBe(true);
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        effects: {
          inflation: -0.6,
          gdp: 0.3,
          budget: 0.4,
          publicSupport: 1.2,
          loyalty: 0.8,
          diligence: 4,
        },
        sentence: 'Piyasalar pakete olumlu tepki verdi.',
      }),
    });

    const result = await requestPolicyAiEvaluation({
      countryId: 'tr',
      seatId: 'treasury',
      playerName: 'Deniz',
      year: 2,
      quarter: 3,
      powerThreshold: 58,
      indicators: calmIndicators,
      texts: policyTexts,
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, options] = fetchSpy.mock.calls[0];
    expect(url).toBe('https://demo-project.supabase.co/functions/v1/ai-policy');
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer anon-test-key');
    expect(options.headers['Content-Type']).toBe('application/json');
    const body = JSON.parse(options.body);
    expect(body.texts).toHaveLength(3);
    expect(body.texts).toEqual(policyTexts);
    expect(body.country).toMatchObject({ id: 'tr', name: 'Türkiye' });
    expect(body.countrySummary).toContain('Türkiye');
    expect(body.countrySummary).toContain('2. yıl, 3. çeyrek');
    expect(body.countrySummary).toContain('Enflasyon');
    expect(body.indicators.inflation).toBe(6);
    expect(body.seatTitle).toBeTruthy();
    expect(body.playerName).toBe('Deniz');
    expect(result).toEqual({
      effects: {
        inflation: -0.6,
        gdp: 0.3,
        budget: 0.4,
        publicSupport: 1.2,
        loyalty: 0.8,
        diligence: 4,
      },
      sentence: 'Piyasalar pakete olumlu tepki verdi.',
      note: 'Piyasalar pakete olumlu tepki verdi.',
      source: 'supabase-edge',
    });
    fetchSpy.mockRestore();
  });

  it('createPolicyAiHook engine aiHook sözleşmesiyle çalışır; paket modu işaretlidir ve düz yanıtı kabul eder', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://demo.supabase.co');
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        inflation: 0.2,
        gdp: 0.1,
        budget: -0.3,
        publicSupport: 0.5,
        loyalty: -0.4,
        diligence: 2,
        summary: 'Kısa gazete sonucu.',
      }),
    });
    const hook = createPolicyAiHook({ countryId: 'de', indicators: calmIndicators, year: 1, quarter: 1, powerThreshold: 60 });
    expect(hook.packageMode).toBe(true);
    const response = await hook({
      seatId: 'trade',
      playerName: 'Selin',
      texts: policyTexts,
      package: true,
    });
    expect(response.effects).toEqual({
      inflation: 0.2,
      gdp: 0.1,
      budget: -0.3,
      publicSupport: 0.5,
      loyalty: -0.4,
      diligence: 2,
    });
    expect(response.note).toBe('Kısa gazete sonucu.');
    const body = JSON.parse(fetchSpy.mock.calls[0][1].body);
    expect(body.texts).toHaveLength(3);
    expect(body.seatTitle).toBeTruthy();
    expect(body.country.id).toBe('de');
    expect(body.countrySummary).toContain('Almanya');
    fetchSpy.mockRestore();
  });

  it('payload en fazla 3 metin gönderir ve geçersiz/eksik alanları ayıklar', () => {
    const payload = buildPolicyAiPayload({
      countryId: 'tr',
      seatId: 'treasury',
      texts: [...policyTexts, 'Dördüncü metin gönderilmemeli.'],
      indicators: { inflation: 12.5, gdp: 'bozuk', support: 50 },
      year: 1,
      quarter: 2,
      powerThreshold: 55,
    });
    expect(payload.texts).toHaveLength(3);
    expect(payload.indicators).toEqual({ inflation: 12.5, support: 50 });
    expect(normalizePolicyEdgeResponse({ foo: 'bar' })).toBeNull();
    expect(normalizePolicyEdgeResponse({ effects: { inflation: 'abc' } })).toBeNull();
    expect(normalizePolicyEdgeResponse(null)).toBeNull();
  });

  it('HTTP hatası, bozuk JSON, ağ hatası ve zaman aşımında sessizce null döner', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://demo.supabase.co');
    const base = { countryId: 'tr', seatId: 'treasury', indicators: calmIndicators, texts: policyTexts };

    let fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ error: 'AI_KEY_NOT_CONFIGURED' }),
    });
    await expect(requestPolicyAiEvaluation(base)).resolves.toBeNull();
    fetchSpy.mockRestore();

    fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        throw new Error('bozuk json');
      },
    });
    await expect(requestPolicyAiEvaluation(base)).resolves.toBeNull();
    fetchSpy.mockRestore();

    fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ effects: { inflation: -0.2 }, bekleMemo: 2 }),
    });
    const normalized = await requestPolicyAiEvaluation(base);
    expect(normalized.effects).toEqual({ inflation: -0.2 });
    expect(normalized.note).toBe('AI politika değerlendirmesi.');
    fetchSpy.mockRestore();

    fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('ağ yok'));
    await expect(requestPolicyAiEvaluation(base)).resolves.toBeNull();
    fetchSpy.mockRestore();

    fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation((_url, options) => {
      return new Promise((_resolve, reject) => {
        options.signal.addEventListener('abort', () => {
          const error = new Error('aborted');
          error.name = 'AbortError';
          reject(error);
        });
      });
    });
    await expect(requestPolicyAiEvaluation({ ...base, timeoutMs: 10 })).resolves.toBeNull();
    fetchSpy.mockRestore();
  });
});

describe('AI Danışman ve asgari ücret Edge modları', () => {
  it('proposePolicy Edge advisor modunu çağırır; hata halinde yedek şablona döner', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://demo.supabase.co');
    let fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        title: 'Liman Vergisi',
        summary: 'Kısa özet.',
        mechanics: 'Oyun içi karşılık.',
        effects: ['Enflasyon: -0.3 puan (tahmini)'],
        risks: ['Muhalefet tepkisi'],
        flavor: 'Kulislerde konuşuluyor.',
        model: 'gemini-2.5-flash',
      }),
    });
    const result = await proposePolicy({
      countryId: 'tr',
      indicators: calmIndicators,
      powerThreshold: 58,
      year: 2,
      hint: 'liman vergisi',
    });
    expect(result.source).toBe('supabase-edge');
    expect(result.title).toBe('Liman Vergisi');
    expect(result.hintUsed).toBe('liman vergisi');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, options] = fetchSpy.mock.calls[0];
    expect(url).toBe('https://demo.supabase.co/functions/v1/ai-policy');
    const body = JSON.parse(options.body);
    expect(body.mode).toBe('advisor');
    expect(body.hint).toBe('liman vergisi');
    expect(body.country.id).toBe('tr');
    expect(body.countrySummary).toContain('Türkiye');
    expect(body.indicators.inflation).toBe(6);
    fetchSpy.mockRestore();

    fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('ağ yok'));
    const fallback = await proposePolicy({
      countryId: 'tr',
      indicators: calmIndicators,
      powerThreshold: 58,
      year: 2,
      hint: '',
    });
    expect(fallback.source).toBe('fallback');
    expect(fallback.fallbackReason).toContain('AI Edge');
    fetchSpy.mockRestore();
  });

  it('commentOnMinimumWage Edge minimum_wage modunu çağırır; hata halinde yedek yoruma döner', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://demo.supabase.co');
    let fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        headline: 'Komisyon dengeli karar',
        comment: 'Reel değişim sınırlı.',
        recommendation: 'Ara zam değerlendirilebilir.',
        model: 'gpt-4o-mini',
      }),
    });
    const result = await commentOnMinimumWage({
      countryId: 'tr',
      indicators: calmIndicators,
      offer: 24400,
      defaultValue: 22104,
      year: 2,
    });
    expect(result.source).toBe('supabase-edge');
    expect(result.headline).toBe('Komisyon dengeli karar');
    expect(result.model).toBe('gpt-4o-mini');
    expect(result.offer).toBe(24400);
    const body = JSON.parse(fetchSpy.mock.calls[0][1].body);
    expect(body.mode).toBe('minimum_wage');
    expect(body.unit).toBe(COUNTRY_MAP.tr.minWage.unit);
    expect(body.base).toBe(22104);
    expect(body.offer).toBe(24400);
    fetchSpy.mockRestore();

    fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ error: 'AI_PROVIDER_ERROR' }),
    });
    const fallback = await commentOnMinimumWage({
      countryId: 'tr',
      indicators: calmIndicators,
      offer: 24400,
      defaultValue: 22104,
      year: 2,
    });
    expect(fallback.source).toBe('fallback');
    expect(fallback.fallbackReason).toContain('AI Edge');
    fetchSpy.mockRestore();
  });
});
