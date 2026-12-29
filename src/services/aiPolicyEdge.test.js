import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

let handler;
const envValues = {};

function makeRequest(method, body, rawBody = false) {
  const init = { method, headers: { 'Content-Type': 'application/json' } };
  if (rawBody) {
    init.body = body;
  } else if (body !== undefined) {
    init.body = JSON.stringify(body);
  }
  return new Request('http://localhost/functions/v1/ai-policy', init);
}

function providerJson(payload) {
  return new Response(
    JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }],
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
}

function openAiJson(payload, raw = false) {
  return new Response(
    JSON.stringify({
      choices: [{ message: { content: raw ? payload : JSON.stringify(payload) } }],
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
}

beforeAll(async () => {
  vi.stubGlobal('Deno', {
    serve: (fn) => {
      handler = fn;
    },
    env: {
      get: (key) => envValues[key] ?? '',
    },
  });
  await import('../../supabase/functions/ai-policy/index.ts');
});

beforeEach(() => {
  for (const key of Object.keys(envValues)) delete envValues[key];
});

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe('Supabase Edge Function ai-policy', () => {
  const policyBody = {
    mode: 'policy',
    seatId: 'treasury',
    seatTitle: 'Hazine Bakanı',
    playerName: 'Deniz',
    year: 2,
    quarter: 3,
    powerThreshold: 58,
    country: { id: 'tr', name: 'Türkiye', capital: 'Ankara', trait: 'Enflasyon', traitDesc: 'Fiyatlar hızlı artar.' },
    indicators: { gdp: 3, inflation: 12, support: 55 },
    texts: ['Enflasyonu düşürmek için sıkı para politikası uygulayacağız.'],
  };

  it('CORS/OPTIONS destekler; geçersiz istek ve eksik metni reddeder', async () => {
    const options = await handler(makeRequest('OPTIONS'));
    expect(options.status).toBe(200);
    expect(options.headers.get('Access-Control-Allow-Origin')).toBe('*');

    const get = await handler(makeRequest('GET'));
    expect(get.status).toBe(405);

    const badJson = await handler(makeRequest('POST', '{bozuk', true));
    expect(badJson.status).toBe(400);
    expect((await badJson.json()).error).toBe('INVALID_JSON_BODY');

    const badMode = await handler(makeRequest('POST', { ...policyBody, mode: 'baska' }));
    expect(badMode.status).toBe(400);
    expect((await badMode.json()).error).toBe('INVALID_MODE');

    const missingTexts = await handler(makeRequest('POST', { ...policyBody, texts: [] }));
    expect(missingTexts.status).toBe(400);
    expect((await missingTexts.json()).error).toBe('POLICY_TEXTS_REQUIRED');

    const noKey = await handler(makeRequest('POST', policyBody));
    expect(noKey.status).toBe(503);
    expect((await noKey.json()).error).toBe('AI_KEY_NOT_CONFIGURED');
  });

  it('Gemini ile politika etkilerini üretir, güvenli aralıklara clamp’ler ve anahtarı sızdırmaz', async () => {
    envValues.GEMINI_API_KEY = 'gemini-secret-key';
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      providerJson({
        inflation: -9,
        gdp: 0.5,
        budget: 1.2,
        publicSupport: 8,
        loyalty: -7,
        diligence: 20,
        sentence: 'Piyasalar pakete temkinli ama olumlu tepki verdi.',
      }),
    );

    const response = await handler(makeRequest('POST', policyBody));
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.provider).toBe('gemini');
    expect(data.model).toBe('gemini-2.5-flash');
    expect(data.effects).toEqual({
      inflation: -2.5,
      gdp: 0.5,
      budget: 1.2,
      publicSupport: 5,
      loyalty: -5,
      diligence: 10,
    });
    expect(data.inflation).toBe(-2.5);
    expect(data.diligence).toBe(10);
    expect(data.sentence).toBe('Piyasalar pakete temkinli ama olumlu tepki verdi.');
    expect(data.note).toBe(data.sentence);
    expect(JSON.stringify(data)).not.toContain('gemini-secret-key');

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, options] = fetchSpy.mock.calls[0];
    expect(url).toContain('generativelanguage.googleapis.com');
    expect(url).toContain('gemini-2.5-flash:generateContent');
    expect(options.headers['x-goog-api-key']).toBe('gemini-secret-key');
    const sent = JSON.parse(options.body);
    expect(sent.system_instruction.parts[0].text).toContain('KÜRSÜ 96');
    expect(sent.contents[0].parts[0].text).toContain('Türkiye');
    expect(sent.contents[0].parts[0].text).toContain('Enflasyonu düşürmek');
  });

  it('Gemini anahtarı yoksa OpenAI kullanır; iç içe effects ve kod bloğu JSON’unu kabul eder', async () => {
    envValues.OPENAI_API_KEY = 'sk-secret';
    envValues.OPENAI_MODEL = 'gpt-test';
    const content = [
      '```json',
      JSON.stringify({
        effects: { inflation: -0.4, gdp: 0.2, budget: -0.5, publicSupport: 1.5, loyalty: 2, diligence: 4 },
        summary: 'Kamuoyu paketi olumlu karşıladı.',
      }),
      '```',
    ].join('\n');
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(openAiJson(content, true));

    const response = await handler(makeRequest('POST', policyBody));
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.provider).toBe('openai');
    expect(data.model).toBe('gpt-test');
    expect(data.effects).toMatchObject({
      inflation: -0.4,
      gdp: 0.2,
      budget: -0.5,
      publicSupport: 1.5,
      loyalty: 2,
      diligence: 4,
    });
    expect(data.sentence).toBe('Kamuoyu paketi olumlu karşıladı.');
    expect(JSON.stringify(data)).not.toContain('sk-secret');

    const [url, options] = fetchSpy.mock.calls[0];
    expect(url).toBe('https://api.openai.com/v1/chat/completions');
    expect(options.headers.Authorization).toBe('Bearer sk-secret');
    expect(JSON.parse(options.body).model).toBe('gpt-test');
  });

  it('sağlayıcı bozuk JSON, eksik etki veya HTTP hatası döndürürse 502 verir', async () => {
    envValues.GEMINI_API_KEY = 'gemini-secret-key';

    let fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({ candidates: [{ content: { parts: [{ text: 'bu JSON değil' }] } }] }),
        { status: 200 },
      ),
    );
    let response = await handler(makeRequest('POST', policyBody));
    expect(response.status).toBe(502);
    expect((await response.json()).error).toBe('AI_PROVIDER_ERROR');
    fetchSpy.mockRestore();

    fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      providerJson({ sentence: 'Etkisiz yanıt.' }),
    );
    response = await handler(makeRequest('POST', policyBody));
    expect(response.status).toBe(502);
    expect((await response.json()).error).toBe('AI_INVALID_EFFECTS');
    fetchSpy.mockRestore();

    fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 429 }));
    response = await handler(makeRequest('POST', policyBody));
    expect(response.status).toBe(502);
    const error = await response.json();
    expect(error.error).toBe('AI_PROVIDER_ERROR');
    expect(error.details).toBe('GEMINI_HTTP_429');
  });

  it('advisor ve minimum_wage modlarını normalize ederek döndürür', async () => {
    envValues.OPENAI_API_KEY = 'sk-secret';

    let fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      openAiJson({
        title: 'Liman Vergisi',
        summary: 'Limanlardan sembolik bir katkı alınır.',
        mechanics: 'Gelir altyapıya aktarılır.',
        effects: ['Halk Desteği: -0.2 puan (tahmini)', ''],
        risks: ['Esnaf tepkisi'],
        flavor: 'Kulislerde liman vergisi konuşuluyor.',
      }),
    );
    let response = await handler(
      makeRequest('POST', {
        mode: 'advisor',
        country: policyBody.country,
        countrySummary: 'Türkiye (Ankara) | 2. yasama yılı',
        year: 2,
        powerThreshold: 58,
        presidentName: 'Deniz',
        hint: 'liman vergisi',
        indicators: policyBody.indicators,
      }),
    );
    expect(response.status).toBe(200);
    let data = await response.json();
    expect(data).toMatchObject({
      title: 'Liman Vergisi',
      summary: 'Limanlardan sembolik bir katkı alınır.',
      mechanics: 'Gelir altyapıya aktarılır.',
      effects: ['Halk Desteği: -0.2 puan (tahmini)'],
      risks: ['Esnaf tepkisi'],
      flavor: 'Kulislerde liman vergisi konuşuluyor.',
      provider: 'openai',
      model: 'gpt-4o-mini',
    });
    fetchSpy.mockRestore();

    fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      openAiJson({
        headline: 'Komisyon dengeli karar',
        comment: 'Reel değişim sınırlı kalıyor.',
        recommendation: 'Ara zam değerlendirilebilir.',
      }),
    );
    response = await handler(
      makeRequest('POST', {
        mode: 'minimum_wage',
        country: policyBody.country,
        countrySummary: 'Türkiye (Ankara) | 2. yıl',
        year: 2,
        unit: '₺',
        base: 22104,
        offer: 24400,
        nominalChange: 10.4,
        realChange: -1.6,
        indicators: policyBody.indicators,
      }),
    );
    expect(response.status).toBe(200);
    data = await response.json();
    expect(data).toMatchObject({
      headline: 'Komisyon dengeli karar',
      comment: 'Reel değişim sınırlı kalıyor.',
      recommendation: 'Ara zam değerlendirilebilir.',
      provider: 'openai',
    });
  });
});
