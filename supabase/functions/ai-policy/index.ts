// Supabase Edge Function: ai-policy
//
// `mode: 'policy'` (varsayılan): Oyuncunun çeyrekte yazdığı en fazla 3 politika
// metnini ve ülke özetini alır, oyun motorunun tüketebileceği yapılandırılmış
// JSON etki değerleri döndürür.
// `mode: 'advisor'`: AI Danışman serbest politika önerisi üretir.
// `mode: 'minimum_wage'`: Asgari ücret komisyonu yorumu üretir.
//
// Gerekli Supabase secrets (asla frontend'e gömülmez):
//   supabase secrets set GEMINI_API_KEY=...
//   veya
//   supabase secrets set OPENAI_API_KEY=...
// Opsiyonel:
//   supabase secrets set GEMINI_MODEL=gemini-2.5-flash
//   supabase secrets set OPENAI_MODEL=gpt-4o-mini
//
// Deploy:
//   supabase functions deploy ai-policy --no-verify-jwt

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const EFFECT_FIELDS = ['inflation', 'gdp', 'budget', 'publicSupport', 'loyalty', 'diligence'] as const;
type EffectField = (typeof EFFECT_FIELDS)[number];

// Edge Function'da da mantıklı aralıklar; engine ayrıca güvenli sınırlara clamp'ler.
const EFFECT_LIMITS: Record<EffectField, [number, number]> = {
  inflation: [-2.5, 2.5],
  gdp: [-2.5, 2.5],
  budget: [-2.5, 2.5],
  publicSupport: [-5, 5],
  loyalty: [-5, 5],
  diligence: [-10, 10],
};

const MODES = ['policy', 'advisor', 'minimum_wage', 'headline'] as const;
type Aimode = (typeof MODES)[number];

const MAX_TEXTS = 3;
const MAX_TEXT_LENGTH = 600;
const PROVIDER_TIMEOUT_MS = 20000;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function safeString(value: unknown, maxLength: number): string {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function safeList(value: unknown, maxItems: number, maxLength: number): string[] {
  const list = Array.isArray(value) ? value : typeof value === 'string' ? [value] : [];
  return list
    .map((item) => safeString(item, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function extractPolicyTexts(body: Record<string, unknown>): string[] {
  const raw = Array.isArray(body.texts)
    ? body.texts
    : Array.isArray(body.policyTexts)
      ? body.policyTexts
      : typeof body.text === 'string'
        ? [body.text]
        : [];
  return raw
    .map((item) => safeString(item, MAX_TEXT_LENGTH))
    .filter(Boolean)
    .slice(0, MAX_TEXTS);
}

function buildCountrySummary(body: Record<string, unknown>): string {
  const provided = safeString(body.countrySummary, 2000);
  if (provided) return provided;

  const country = body.country && typeof body.country === 'object' ? (body.country as Record<string, unknown>) : {};
  const parts: string[] = [];
  const name = safeString(country.name, 80);
  const capital = safeString(country.capital, 60);
  if (name) parts.push(`${name}${capital ? ` (${capital})` : ''}`);
  if (country.trait) {
    parts.push(
      `Ulusal özellik: ${safeString(country.trait, 100)}${country.traitDesc ? ` - ${safeString(country.traitDesc, 200)}` : ''}`,
    );
  }

  const year = Number.isFinite(Number(body.year)) ? Number(body.year) : 1;
  const quarter = Number.isFinite(Number(body.quarter)) ? Number(body.quarter) : 1;
  if (body.mode !== 'advisor' && body.mode !== 'minimum_wage') {
    parts.push(`${year}. yıl, ${quarter}. çeyrek`);
  } else {
    parts.push(`${year}. yıl`);
  }
  if (body.powerThreshold !== undefined && body.powerThreshold !== null) {
    parts.push(`İktidar Barajı: ${Number(body.powerThreshold) || 0}/100`);
  }

  if (body.indicators && typeof body.indicators === 'object') {
    const indicatorKeys = ['gdp', 'inflation', 'externalDebt', 'domesticDebt', 'trade', 'education', 'social', 'support'];
    const pairs = Object.entries(body.indicators as Record<string, unknown>)
      .filter(([key, value]) => indicatorKeys.includes(key) && Number.isFinite(Number(value)))
      .map(([key, value]) => `${key}: ${Number(value)}`);
    if (pairs.length > 0) parts.push(`Göstergeler: ${pairs.join(', ')}`);
  }

  return parts.join(' | ').slice(0, 2000) || 'Ülke özeti yok.';
}

function parseJsonLoose(text: string): unknown {
  const cleaned = String(text || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('AI_BAD_JSON');
  }
}

function normalizeEffectOutput(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const source =
    obj.effects && typeof obj.effects === 'object' && !Array.isArray(obj.effects)
      ? (obj.effects as Record<string, unknown>)
      : obj;

  const effects: Partial<Record<EffectField, number>> = {};
  let found = false;
  for (const key of EFFECT_FIELDS) {
    const rawValue = source[key] ?? obj[key];
    if (rawValue === undefined || rawValue === null || rawValue === '') continue;
    const value = Number(rawValue);
    if (!Number.isFinite(value)) continue;
    found = true;
    const [min, max] = EFFECT_LIMITS[key];
    effects[key] = Math.round(clamp(value, min, max) * 10) / 10;
  }
  if (!found) return null;

  const completeEffects: Record<EffectField, number> = {
    inflation: effects.inflation ?? 0,
    gdp: effects.gdp ?? 0,
    budget: effects.budget ?? 0,
    publicSupport: effects.publicSupport ?? 0,
    loyalty: effects.loyalty ?? 0,
    diligence: effects.diligence ?? 0,
  };
  const sentenceSource = obj.sentence ?? obj.summary ?? obj.note ?? obj.headline ?? source.sentence ?? source.summary ?? '';
  const sentence = safeString(sentenceSource, 200) || 'Politika paketi değerlendirildi.';

  return {
    effects: completeEffects,
    ...completeEffects,
    sentence,
    note: sentence,
  };
}

function normalizeAdvisorOutput(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const title = safeString(obj.title, 70);
  const summary = safeString(obj.summary, 600);
  if (!title || !summary) return null;
  const effects = safeList(obj.effects, 4, 180);
  const risks = safeList(obj.risks, 4, 180);
  return {
    title,
    summary,
    mechanics: safeString(obj.mechanics, 300) || 'Meclis kulisinde bir sonraki adım için bakanlıklara havale edilmeli.',
    effects: effects.length > 0 ? effects : ['Etki değerlendirmesi için uzman raporu beklenecek (tahmini).'],
    risks: risks.length > 0 ? risks : ['Uygulama takviminde gecikme'],
    riskComment: safeString(obj.riskComment, 300) || risks.join(' '),
    flavor: safeString(obj.flavor, 240),
  };
}

function normalizeWageOutput(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const headline = safeString(obj.headline, 80);
  const comment = safeString(obj.comment, 600);
  if (!headline || !comment) return null;
  return {
    headline,
    comment,
    recommendation: safeString(obj.recommendation, 300) || 'Enflasyonla uyumlu bir ara zam veya vergi iadesi değerlendirilmeli.',
  };
}

function normalizeHeadlineOutput(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const headline = safeString(obj.headline, 80);
  if (!headline) return null;
  return {
    headline,
    dek: safeString(obj.dek, 140),
    tone: safeString(obj.tone, 20) || 'dengeli',
  };
}

function buildHeadlineSystemPrompt(): string {
  return (
    'Sen KüRSü 96 adlı retro siyaset simülasyonunun gazete manşeti yazarısın. ' +
    'Kısa, tutarlı ve yorumlanabilir bir Türkçe manşeti yazarsın; gerçek kişileri veya kurumları hedefleme. ' +
    'Yalnızca geçerli JSON döndür; markdown, kod bloğu veya ek aği klama kullanma.'
  );
}

function buildHeadlinePrompt(body: Record<string, unknown>, countrySummary: string): string {
  const year = Number.isFinite(Number(body.year)) ? Number(body.year) : 1;
  const phase = safeString(body.phase, 40) || 'yıl sonu';
  const topEvent = safeString(body.topEvent, 120);
  return [
    `ÜLKE ÖZETİ: ${countrySummary}`,
    `YIL: ${year}. yıl. ASLAMA: ${phase}`,
    topEvent ? `EN ÖNEM: ${topEvent}` : '',
    '',
    'Yanıtı SADECE JSON olarak döndür:',
    '{"headline":"En fazla 10 kelimelik manşet","dek":"2-3 cümlelik altı satır","tone":"dengeli|iyimser|kriz"}',
  ].filter(Boolean).join('\n');
}

function buildPolicySystemPrompt(): string {
  return (
    'Sen KÜRSÜ 96 adlı retro siyaset simülasyonunun AI politika uygulayıcısısın. ' +
    'Oyuncunun yazdığı politika metinlerini ülke özeti ve ekonomik göstergelerle değerlendirip ' +
    'oyun motoru için yapılandırılmış JSON etki değerleri üretirsin. ' +
    'Gerçek kişi veya kurumları hedefleme; nefret, şiddet, ayrımcılık veya suç teşvik eden içerik üretme. ' +
    'Yalnızca geçerli JSON döndür; markdown, kod bloğu veya ek açıklama kullanma.'
  );
}

function buildPolicyPrompt(body: Record<string, unknown>, texts: string[], countrySummary: string): string {
  const seatTitle = safeString(body.seatTitle, 100) || safeString(body.seatId, 40) || 'Bilinmeyen bakanlık';
  const playerName = safeString(body.playerName, 80) || 'Oyuncu';
  const year = Number.isFinite(Number(body.year)) ? Number(body.year) : 1;
  const quarter = Number.isFinite(Number(body.quarter)) ? Number(body.quarter) : 1;
  const textLines = texts.map((text, index) => `${index + 1}. ${text}`).join('\n');

  const microPolicySummary = safeString(body.microPolicySummary, 500);
  return [
    `ÜLKE ÖZETİ: ${countrySummary}`,
    `DÖNEM: ${year}. yıl, ${quarter}. çeyrek`,
    `BAKANLIK: ${seatTitle}`,
    `OYUNCU: ${playerName}`,
    microPolicySummary ? `MİKRO POLİTİKA AYARLARI: ${microPolicySummary}` : '',
    'POLİTİKA METİNLERİ:',
    textLines,
    '',
    'Bu politika paketinin oyun göstergelerine etkisini aşağıdaki şemayla SADECE JSON olarak döndür:',
    '{"inflation": 0, "gdp": 0, "budget": 0, "publicSupport": 0, "loyalty": 0, "diligence": 0, "sentence": "Kısa gazete/sonuç cümlesi"}',
    'Kurallar:',
    '- inflation, gdp: puan değişimi (-2.5 ile 2.5 arası).',
    '- budget: bütçe dengesi değişimi (-2.5 ile 2.5 arası; pozitif bütçe iyileşmesi).',
    '- publicSupport: halk desteği değişimi (-5 ile 5 arası).',
    '- loyalty: ilgili bakanın sadakat değişimi (-5 ile 5 arası).',
    '- diligence: ilgili bakanın çalışkanlık değişimi (-10 ile 10 arası).',
    '- sentence: Türkçe, en fazla 160 karakterlik kısa gazete/sonuç cümlesi.',
    '- Metinler kısa veya genel ise etkileri sıfıra yakın tut; somut ve tutarlı politikalarda daha belirgin etki ver.',
  ].filter(Boolean).join('\n');
}

function buildAdvisorSystemPrompt(): string {
  return (
    'Sen KÜRSÜ 96 adlı retro siyaset simülasyonunun hicivli ama tutarlı politika danışmanısın. ' +
    '1990\'lı yılların gazete köşe yazarı üslubuyla, kısa ve vurucu Türkçe yazarsın. ' +
    'Gerçek kişileri veya kurumları hedefleme; nefret, şiddet veya ayrımcılık içermeyen, kurgusal ve oynanabilir fikirler üret. ' +
    'Yalnızca geçerli JSON döndür; markdown, kod bloğu veya ek açıklama kullanma.'
  );
}

function buildAdvisorPrompt(body: Record<string, unknown>, countrySummary: string): string {
  const year = Number.isFinite(Number(body.year)) ? Number(body.year) : 1;
  const powerThreshold = Number.isFinite(Number(body.powerThreshold)) ? Math.round(Number(body.powerThreshold)) : 55;
  const presidentName = safeString(body.presidentName, 80) || 'Cumhurbaşkanı';
  const hint = safeString(body.hint, 120);

  return [
    `ÜLKE ÖZETİ: ${countrySummary}`,
    `YIL: ${year}. yasama yılı. İktidar Barajı: ${powerThreshold}/100. Cumhurbaşkanı: ${presidentName}.`,
    hint
      ? `OYUNCUNUN İPUCU/FİKRİ: "${hint}". Bu fikri başlık olarak kullan veya oynanabilir bir politika önerisine dönüştür.`
      : 'Serbest, yaratıcı ve göstergelere göre mantıklı bir politika önerisi tasarla. "Kolonya vergisi" gibi beklenmedik ama dışarındırıcı olabilir.',
    '',
    'Yanıtı SADECE JSON olarak döndür:',
    '{"title":"En fazla 6 kelimelik politika adı","summary":"2-3 cümlelik açıklama","mechanics":"Oyun içinde nasıl işleyeceğine dair 1 cümle","effects":["Etki 1 (tahmini)","Etki 2 (tahmini)"],"risks":["Risk 1","Risk 2"],"riskComment":"Risk yorumu","flavor":"Gazete kupürü gibi tek cümlelik alıntı"}',
  ].join('\n');
}

function buildWageSystemPrompt(): string {
  return (
    'Sen bağımsız bir asgari ücret komisyonunun tarafsız sekretaryasısın. ' +
    'Kısa, veri odaklı ve hicivli olmayan bir Türkçe yorum yazıyorsun. ' +
    'Gerçek kişi veya kurumları suçlama. Yalnızca geçerli JSON döndür; markdown, kod bloğu veya ek açıklama kullanma.'
  );
}

function buildWagePrompt(body: Record<string, unknown>, countrySummary: string): string {
  const year = Number.isFinite(Number(body.year)) ? Number(body.year) : 1;
  const unit = safeString(body.unit, 20) || 'para birimi';
  const base = Number.isFinite(Number(body.base)) ? Number(body.base) : 0;
  const offer = Number.isFinite(Number(body.offer)) ? Number(body.offer) : base;
  const nominalChange = Number.isFinite(Number(body.nominalChange)) ? Number(body.nominalChange) : 0;
  const realChange = Number.isFinite(Number(body.realChange)) ? Number(body.realChange) : 0;

  return [
    `ÜLKE ÖZETİ: ${countrySummary}`,
    `${year}. yıl asgari ücret görüşmesi.`,
    `Mevcut/eski ücret: ${base} ${unit}. Teklif edilen: ${offer} ${unit}. (Nominal değişim: ${nominalChange}%, reel değişim: ${realChange}%)`,
    'İktidar Barajı etkisi için sosyal huzur ve halk desteğini de dikkate al.',
    '',
    'Yanıtı SADECE JSON olarak döndür:',
    '{"headline":"En fazla 7 kelimelik komisyon manşeti","comment":"2-3 cümlelik komisyon yorumu; rakamları yorumla","recommendation":"1 cümlelik politika önerisi"}',
  ].join('\n');
}

async function callGemini(
  apiKey: string,
  model: string,
  system: string,
  prompt: string,
  temperature = 0.4,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        signal: controller.signal,
        body: JSON.stringify({
          system_instruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature,
            responseMimeType: 'application/json',
            maxOutputTokens: 900,
          },
        }),
      },
    );
    if (!response.ok) throw new Error(`GEMINI_HTTP_${response.status}`);
    const data = await response.json();
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) => part.text || '')
        .join('') || '';
    if (!text.trim()) throw new Error('GEMINI_EMPTY_RESPONSE');
    return text;
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAI(
  apiKey: string,
  model: string,
  system: string,
  prompt: string,
  temperature = 0.4,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt },
        ],
      }),
    });
    if (!response.ok) throw new Error(`OPENAI_HTTP_${response.status}`);
    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content || '';
    if (!String(text).trim()) throw new Error('OPENAI_EMPTY_RESPONSE');
    return String(text);
  } finally {
    clearTimeout(timer);
  }
}

Deno.serve(async (request: Request): Promise<Response> => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'METHOD_NOT_ALLOWED' }, 405);
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonResponse({ error: 'INVALID_JSON_BODY' }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'INVALID_JSON_BODY' }, 400);
  }

  const modeRaw = safeString(body.mode, 24) || 'policy';
  if (!MODES.includes(modeRaw as Aimode)) {
    return jsonResponse({ error: 'INVALID_MODE' }, 400);
  }
  const mode = modeRaw as Aimode;

  const texts = mode === 'policy' ? extractPolicyTexts(body) : [];
  if (mode === 'policy' && texts.length === 0) {
    return jsonResponse({ error: 'POLICY_TEXTS_REQUIRED' }, 400);
  }

  // API anahtarları yalnızca Supabase secrets / Edge runtime ortamından okunur.
  const geminiKey = (Deno.env.get('GEMINI_API_KEY') || '').trim();
  const openaiKey = (Deno.env.get('OPENAI_API_KEY') || '').trim();
  if (!geminiKey && !openaiKey) {
    return jsonResponse(
      {
        error: 'AI_KEY_NOT_CONFIGURED',
        details: 'GEMINI_API_KEY veya OPENAI_API_KEY Supabase secrets içinde tanımlı değil.',
      },
      503,
    );
  }

  const countrySummary = buildCountrySummary(body);
  let system: string;
  let prompt: string;
  let temperature: number;
  let normalize: (raw: unknown) => Record<string, unknown> | null;
  let invalidError: string;

  if (mode === 'advisor') {
    system = buildAdvisorSystemPrompt();
    prompt = buildAdvisorPrompt(body, countrySummary);
    temperature = 0.95;
    normalize = normalizeAdvisorOutput;
    invalidError = 'AI_INVALID_ADVISOR';
  } else if (mode === 'minimum_wage') {
    system = buildWageSystemPrompt();
    prompt = buildWagePrompt(body, countrySummary);
    temperature = 0.65;
    normalize = normalizeWageOutput;
    invalidError = 'AI_INVALID_WAGE';
  } else if (mode === 'headline') {
    system = buildHeadlineSystemPrompt();
    prompt = buildHeadlinePrompt(body, countrySummary);
    temperature = 0.5;
    normalize = normalizeHeadlineOutput;
    invalidError = 'AI_INVALID_HEADLINE';
  } else {
    system = buildPolicySystemPrompt();
    prompt = buildPolicyPrompt(body, texts, countrySummary);
    temperature = 0.4;
    normalize = normalizeEffectOutput;
    invalidError = 'AI_INVALID_EFFECTS';
  }

  const provider = geminiKey ? 'gemini' : 'openai';
  try {
    let rawText: string;
    let model: string;
    if (geminiKey) {
      model = (Deno.env.get('GEMINI_MODEL') || 'gemini-2.5-flash').trim();
      rawText = await callGemini(geminiKey, model, system, prompt, temperature);
    } else {
      model = (Deno.env.get('OPENAI_MODEL') || 'gpt-4o-mini').trim();
      rawText = await callOpenAI(openaiKey, model, system, prompt, temperature);
    }
    const parsed = parseJsonLoose(rawText);
    const normalized = normalize(parsed);
    if (!normalized) {
      return jsonResponse({ error: invalidError }, 502);
    }
    const responseBody: Record<string, unknown> = { ...normalized, provider, model };
    if (mode === 'policy' && !responseBody.headline) {
      responseBody.headline = safeString(String(responseBody.sentence ?? ''), 80);
    }
    if (mode === 'advisor' && !responseBody.riskComment) {
      const risks = Array.isArray(responseBody.risks) ? responseBody.risks : [];
      responseBody.riskComment = risks.join(' ');
    }
    return jsonResponse(responseBody);
  } catch (error) {
    const code = safeString((error as Error)?.message || 'AI_PROVIDER_ERROR', 120);
    return jsonResponse({ error: 'AI_PROVIDER_ERROR', details: code }, 502);
  }
});
