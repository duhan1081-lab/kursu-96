import { COUNTRY_MAP, COUNTRIES } from '../data/countries';
import { INDICATORS, formatIndicatorValue } from '../data/indicators';
import { SEAT_MAP } from '../data/seats';
import { locative } from '../utils/turkish';

export const POLICY_AI_TIMEOUT_MS = 12000;

function readRuntimeEnv() {
  return (typeof import.meta !== 'undefined' && import.meta.env) || {};
}

export function getSupabaseEdgeUrl() {
  return String(readRuntimeEnv().VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
}

export function getSupabaseEdgeKey() {
  return String(readRuntimeEnv().VITE_SUPABASE_ANON_KEY || '').trim();
}

export function isPolicyAiConfigured() {
  return Boolean(getSupabaseEdgeUrl());
}

export function policyAiStatus() {
  const configured = isPolicyAiConfigured();
  return {
    configured,
    provider: 'supabase-edge',
    label: configured ? 'Supabase AI politika Edge Function bağlı' : 'Yerel kural tabanlı motor',
  };
}

// AI Danışman ve asgari ücret yorumu da Edge Function üzerinden çalışır.
// Tarayıcıda hiçbir AI sağlayıcı API anahtarı tutulmaz.
export function aiStatus() {
  const configured = isPolicyAiConfigured();
  return {
    configured,
    model: 'ai-policy',
    provider: 'supabase-edge',
    label: configured ? 'Supabase AI Edge ba?l?' : 'Yedek şablonlar',
    modeLabel: configured ? 'Bulut AI Edge' : 'Yerel mod',
  };
}

function localHeadline({ countryId, year, phase, topEvent, mood } = {}) {
  const country = COUNTRY_MAP[countryId]?.name ?? '?lke';
  const moodLine = mood === 'crisis' ? 'Kriz Masas?' : mood === 'upbeat' ? '?yimser Ba?l?k' : 'Dengeli G?ndem';
  const eventLine = topEvent ? String(topEvent).slice(0, 60) : 'Kabine G?ndemi';
  return { headline: `${country} ${year}: ${eventLine}`.slice(0, 80), dek: `${moodLine} ? ${phase || 'y?l sonu'} de?erlendirmesi.`.slice(0, 140), tone: mood || 'balanced' };
}

export async function generateNewspaperHeadline(input = {}) {
  const configured = isPolicyAiConfigured();
  const fallback = localHeadline(input);
  if (!configured) return { ...fallback, source: 'fallback', configured: false };
  try {
    const country = COUNTRY_MAP[input.countryId] ?? COUNTRIES[0];
    const countrySummary = `${country.name} (${country.capital})`;
    const payload = await postPolicyEdge({ mode: 'headline', ...input, countrySummary });
    const headline = typeof payload?.headline === 'string' && payload.headline.trim() ? payload.headline.trim().slice(0, 80) : fallback.headline;
    const dek = typeof payload?.dek === 'string' && payload.dek.trim() ? payload.dek.trim().slice(0, 140) : fallback.dek;
    const tone = typeof payload?.tone === 'string' ? payload.tone : fallback.tone;
    return { headline, dek, tone, source: 'edge', configured: true };
  } catch {
    return { ...fallback, source: 'fallback', configured: true, fallbackReason: 'AI man?eti al?namad?; yerel mod kullan?ld?.' };
  }
}

function indicatorLines(indicators) {
  return INDICATORS.map((meta) => `${meta.label}: ${formatIndicatorValue(meta.key, indicators[meta.key])}`).join(', ');
}

function cleanList(value, fallback = []) {
  if (Array.isArray(value)) {
    const list = value.map((item) => String(item).trim()).filter(Boolean).slice(0, 4);
    return list.length ? list : fallback;
  }
  if (typeof value === 'string' && value.trim()) return [value.trim()];
  return fallback;
}

// ---------------------------------------------------------------------------
// 1) Serbest politika önerisi
// ---------------------------------------------------------------------------

export function pickFallbackPolicy({ countryId = 'tr', indicators = {}, powerThreshold = 55, hint = '', year = 1 }) {
  const country = COUNTRY_MAP[countryId] ?? COUNTRIES[0];
  const cleanHint = hint.trim().replace(/\s+/g, ' ').slice(0, 70);
  if (cleanHint) {
    const title = cleanHint.charAt(0).toLocaleUpperCase('tr-TR') + cleanHint.slice(1);
    const lower = cleanHint.toLocaleLowerCase('tr-TR');
    let summary;
    let effects;
    let risks;
    if (/vergi|kolonya|harç|zam/.test(lower)) {
      summary = `${country.name} masasında ${cleanHint} fikri doğrudan tüketim kalemlerine dokunuyor. Dar bir tabandan alınan küçük bir katkı, bütçeye nefes aldırırken “keyfi vergi” tartışmasını da beraberinde getiriyor.`;
      effects = ['İç Borç/GSYH: −0,4 puan (tahmini)', 'Halk Desteği: +1 puan (tahmini)'];
      risks = ['Enflasyon üzerinden dolaylı yansıma', 'Muhalefetin “keyfi vergi” söylemi'];
    } else if (/eğitim|okul|burs|öğretmen/.test(lower)) {
      summary = `${cleanHint}, beşeri sermayeye dönük bir yatırım olarak kurgulanabilir. Etkisi hemen değil, iki yıl içinde verimlilik ve nitelikli işgücü tarafında görünür.`;
      effects = ['Eğitim & Verimlilik: +2 puan (tahmini)', 'İç Borç/GSYH: +0,5 puan (tahmini)'];
      risks = ['Bütçe maliyeti', 'Sonuçların seçim takviminden yavaş gelmesi'];
    } else if (/borç|dış|ihracat|sanayi|fabrika/.test(lower)) {
      summary = `${cleanHint}, dış dengeyi ve üretim yapısını hedefleyen bir hat olarak masaya gelebilir. Kısa vadede döviz girişini destekler; kalıcı etkisi uygulama disiplinine bağlıdır.`;
      effects = ['Ticaret Dengesi: +0,6 mia $ (tahmini)', 'Dış Borç/GSYH: −0,8 puan (tahmini)'];
      risks = ['Yatırımcı tepkisi', 'Uygulama takviminde gecikme'];
    } else {
      summary = `${country.name} kamuoyunda ${cleanHint} etrafında kurulacak bir kampanya, hükümete “yeni fikir” ivmesi kazandırabilir. Etkisi, uygulama detayındaki bürokratik dirence bağlı.`;
      effects = ['Halk Desteği: +1 puan (tahmini)', 'Sosyal Huzur: +1 puan (tahmini)'];
      risks = ['Popülist söylem suçlaması', 'Bütçe dışı kaynak ihtiyacı'];
    }
    return {
      title,
      summary,
      mechanics: 'Yedek şablon: öneriyi bir sonraki yıl bir bakanlık kartına dönüştürüp Meclis oylamasına götürebilirsiniz.',
      effects,
      risks,
      flavor: `“${cleanHint}” — ${country.name} kulislerinde bir gecede duyulan cümle.`,
      source: 'fallback',
      hintUsed: cleanHint,
    };
  }

  const highInflation = indicators.inflation >= 15;
  const highDebt = indicators.externalDebt >= 60;
  const lowSocial = indicators.social < 55;
  const lowEducation = indicators.education < 65;
  const weakTrade = indicators.trade < -10;

  let idea;
  if (highInflation) {
    idea = {
      title: 'Zamları Donduran Esnaf Kalkanı',
      summary: `${locative(country.name)} temel gıda ve akaryakıtta üç ay süreyle fiyat sabitleme; aradaki farkı esnafa vergi alacağından mahsup. Enflasyon beklentisini kırmayı hedefliyor.`,
      mechanics: 'Süre bitiminde fiyatlar serbest kalır; esnafın stok tutma eğilimi yakından izlenmeli.',
      effects: ['Enflasyon: −1,2 puan (tahmini)', 'Halk Desteği: +1 puan (tahmini)', 'İç Borç/GSYH: +0,4 puan (tahmini)'],
      risks: ['Raflarda mal bulunamaması', 'Esnafın maliyetinin bütçeye dönmesi'],
      flavor: '“Fiyat etiketine değil, takvime bakın: üç ay sonra her şey konuşulacak.”',
    };
  } else if (highDebt) {
    idea = {
      title: 'Dış Borca Karşı Yerli Tasarruf Fonu',
      summary: `Yurt içi tasarrufu teşvik eden vergi avantajlı bir fon kurulur; toplanan kaynak öncelikle dış borç çevriminde kullanılır.`,
      mechanics: 'Fon getirisi vergiden muaf tutulur; Hazine’nin dış borçlanma ihtiyacı kademeli azalır.',
      effects: ['Dış Borç/GSYH: −1,5 puan (tahmini)', 'İç Borç/GSYH: +0,6 puan (tahmini)'],
      risks: ['Fonun siyasi amaçla kullanılması', 'Kısa vadede tasarruf azalması'],
      flavor: '“Borcu dışarıda aramadan önce, kendi cebimize bakmayı öğreneceğiz.”',
    };
  } else if (weakTrade) {
    idea = {
      title: 'İhracatçıya Tek Pencere',
      summary: `İhracat izinleri tek bir dijital gişede toplanır; gümrük işlemleri 48 saatten 4 saate iner. Küçük üretici de dış pazara açılır.`,
      mechanics: 'Bürokrasi azalır, kayıt dışı ticaret kayda girer; kısa vadede kamu gelirlerinde küçük bir artış beklenir.',
      effects: ['Ticaret Dengesi: +0,8 mia $ (tahmini)', 'GSYH Büyümesi: +0,2 puan (tahmini)'],
      risks: ['Gümrük gelirlerinde geçici düşüş', 'Yeni gişede yazılım krizi'],
      flavor: '“Bir imza için üç bakanlık gezmek dönemi kapanıyor.”',
    };
  } else if (lowSocial) {
    idea = {
      title: 'Mahalle Dayanışma Ağı',
      summary: `Muhtarlıklarda gönüllü dayanışma masaları kurulur; gıda, yakacak ve kreş desteği tek başvuruyla verilir.`,
      mechanics: 'Düşük maliyetli, görünür bir sosyal destek ağı; kamuoyunda “devlet yanımda” algısını güçlendirir.',
      effects: ['Sosyal Huzur: +2 puan (tahmini)', 'Halk Desteği: +1 puan (tahmini)', 'İç Borç/GSYH: +0,5 puan (tahmini)'],
      risks: ['Kayırmacılık iddiaları', 'Başvuru yoğunluğu'],
      flavor: '“Dayanışma bazen bir bütçe kaleminden daha güçlüdür.”',
    };
  } else if (lowEducation) {
    idea = {
      title: 'Meslek Lisesi Atölye Paketi',
      summary: `Sanayicinin makine ve ustabaşı desteğiyle 200 meslek lisesinde atölye açılır; öğrenciler sipariş üzerine üretim yapar.`,
      mechanics: 'Eğitim bütçesi kısmen döner sermayeyle karşılanır, mezun istihdamı hızlanır.',
      effects: ['Eğitim & Verimlilik: +2 puan (tahmini)', 'GSYH Büyümesi: +0,2 puan (tahmini)'],
      risks: ['Müfredatın piyasa talebine hapsolması', 'Öğretmen sendikalarının itirazı'],
      flavor: '“Diploma kadar, iş yapabilmek de kıymetli.”',
    };
  } else {
    idea = {
      title: 'Kolonya Vergisi',
      summary: `Her şişe kolonyadan sembolik bir “temizlik payı” alınır; gelir kamu kreşlerine aktarılır. Cebi yakmayan, ama herkesin konuşacağı bir kalem.`,
      mechanics: 'Düşük oranlı özel tüketim vergisi; geliri doğrudan kreş açılışlarına bağlanır.',
      effects: ['Halk Desteği: +1 puan (tahmini)', 'Sosyal Huzur: +1 puan (tahmini)', 'İç Borç/GSYH: −0,2 puan (tahmini)'],
      risks: ['“Keyfi vergi” tartışması', 'Kolonya fiyatlarında artış'],
      flavor: `“${country.name} siyasetinde ilkler hep küçük bir şişeyle başlar.”`,
    };
  }
  return {
    ...idea,
    source: 'fallback',
    hintUsed: '',
    title: idea.title,
    summary: `${year}. yasama yılı, İktidar Barajı ${Math.round(powerThreshold)}. ${idea.summary}`,
  };
}

export async function proposePolicy({ countryId, indicators, powerThreshold, year, hint = '', presidentName = 'Cumhurbaşkanı' }) {
  const country = COUNTRY_MAP[countryId] ?? COUNTRIES[0];
  const fallback = pickFallbackPolicy({ countryId, indicators, powerThreshold, hint, year });
  if (!isPolicyAiConfigured()) return fallback;

  const countrySummary = [
    `${country.name} (${country.capital})`,
    `Ulusal özellik: ${country.trait.name}: ${country.trait.desc}`,
    `${year}. yasama yılı`,
    `İktidar Barajı: ${Math.round(powerThreshold)}/100`,
    `Cumhurbaşkanı: ${presidentName}`,
    `Göstergeler: ${indicatorLines(indicators)}`,
  ]
    .filter(Boolean)
    .join(' | ');

  const edgeResult = await requestAdvisorEvaluation({
    country: {
      id: country.id,
      name: country.name,
      capital: country.capital,
      trait: country.trait.name,
      traitDesc: country.trait.desc,
    },
    countrySummary,
    year,
    powerThreshold,
    presidentName,
    hint: hint.trim(),
    indicators,
  });

  if (edgeResult) {
    return {
      ...edgeResult,
      hintUsed: hint.trim(),
      source: 'supabase-edge',
      model: edgeResult.model || 'ai-policy',
    };
  }
  return {
    ...fallback,
    fallbackReason: 'AI Edge yanıtı alınamadı; yedek şablon kullanıldı.',
  };
}

// ---------------------------------------------------------------------------
// 2) Asgari ücret komisyonu yorumu
// ---------------------------------------------------------------------------

export function pickFallbackMinimumWage({ countryId = 'tr', indicators = {}, offer, defaultValue }) {
  const country = COUNTRY_MAP[countryId] ?? COUNTRIES[0];
  const base = defaultValue ?? country.minWage.defaultValue;
  const value = Number(offer);
  const safeOffer = Number.isFinite(value) && value > 0 ? value : base;
  const nominalChange = ((safeOffer / base - 1) * 100);
  const realChange = nominalChange - (indicators.inflation ?? 0);
  const fmt = (num) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(num);
  const money = `${fmt(safeOffer)} ${country.minWage.unit}`;
  const inflation = indicators.inflation ?? 0;

  let headline;
  let comment;
  let recommendation;
  if (realChange >= 4) {
    headline = 'Komisyon “cesur zam” dedi';
    comment = `${country.name} masasında teklif edilen ${money} tutarındaki artış, ${inflation.toFixed(1)}% enflasyonun belirgin şekilde üzerinde kalıyor. Komisyon, çalışanın cebini rahatlatacak ama işverenin maliyet defterini kızıştıracak bir refah payına işaret ediyor.`;
    recommendation = 'İşveren kanadı prim desteği isteyecektir; zamla birlikte istihdam koruması paketlenmezse kayıt dışılık artabilir.';
  } else if (realChange >= -2) {
    headline = 'Komisyon “denge arayışında”';
    comment = `${money} teklifi, ${inflation.toFixed(1)}% enflasyon karşısında reel olarak ${realChange >= 0 ? 'sınırlı bir artışa' : 'hafif bir erimeye'} denk geliyor. Komisyon, çalışanı tümüyle kaybetmeden işverenin maliyet baskısını sınırlamaya çalışıyor.`;
    recommendation = 'Bu denge ancak gıda enflasyonu hedeflenerek korunabilir; aksi halde sendikalar “reel ücret eridi” açıklamasına döner.';
  } else {
    headline = 'Komisyon “reel ücret erimesi” uyarısı';
    comment = `${money} teklifi, ${inflation.toFixed(1)}% enflasyonun altında kalıyor; reel ücret yaklaşık ${Math.abs(realChange).toFixed(1)} puan eriyor. Komisyonun işveren kanadı rahatlasa da çalışan tarafı masadan kalkabilir.`;
    recommendation = 'Enflasyonla uyumlu bir ara zam veya vergi iadesi olmadan bu kararın sokakta sosyal huzuru zorlaması beklenir.';
  }
  return {
    headline,
    comment,
    recommendation,
    offer: safeOffer,
    nominalChange: Math.round(nominalChange * 10) / 10,
    realChange: Math.round(realChange * 10) / 10,
    source: 'fallback',
  };
}

export async function commentOnMinimumWage({ countryId, indicators, offer, defaultValue, year }) {
  const country = COUNTRY_MAP[countryId] ?? COUNTRIES[0];
  const base = defaultValue ?? country.minWage.defaultValue;
  const fallback = pickFallbackMinimumWage({ countryId, indicators, offer, defaultValue: base });
  if (!isPolicyAiConfigured()) return fallback;

  const countrySummary = [
    `${country.name} (${country.capital})`,
    `Ulusal özellik: ${country.trait.name}: ${country.trait.desc}`,
    `${year}. yıl`,
    `Göstergeler: ${indicatorLines(indicators)}`,
  ]
    .filter(Boolean)
    .join(' | ');

  const edgeResult = await requestWageEvaluation({
    country: {
      id: country.id,
      name: country.name,
      capital: country.capital,
      trait: country.trait.name,
      traitDesc: country.trait.desc,
    },
    countrySummary,
    year,
    unit: country.minWage.unit,
    base,
    offer: fallback.offer,
    nominalChange: fallback.nominalChange,
    realChange: fallback.realChange,
    indicators,
  });

  if (edgeResult) {
    return {
      ...fallback,
      headline: edgeResult.headline,
      comment: edgeResult.comment,
      recommendation: edgeResult.recommendation,
      source: 'supabase-edge',
      model: edgeResult.model || 'ai-policy',
    };
  }
  return {
    ...fallback,
    fallbackReason: 'AI Edge yanıtı alınamadı; yedek şablon kullanıldı.',
  };
}

// ---------------------------------------------------------------------------
// 3) AI Edge Function istemcisi (Supabase: ai-policy)
// ---------------------------------------------------------------------------
// API anahtarı yalnızca Supabase secrets içinde tutulur (GEMINI_API_KEY /
// OPENAI_API_KEY); tarayıcı sadece VITE_SUPABASE_URL adresini bilir.

const POLICY_EDGE_FIELDS = ['inflation', 'gdp', 'budget', 'publicSupport', 'loyalty', 'diligence'];

/**
 * Edge Function `ai-policy` için ortak istek katmanı. Yapılandırma yoksa,
 * zaman aşımı olursa, HTTP hatası veya bozuk JSON gelirse sessizce null döner.
 */
export async function requestAiEdge(payload, { timeoutMs = POLICY_AI_TIMEOUT_MS } = {}) {
  const baseUrl = getSupabaseEdgeUrl();
  if (!baseUrl) return null;
  const safeTimeout = Math.max(1, Number(timeoutMs) || POLICY_AI_TIMEOUT_MS);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), safeTimeout);
  try {
    const headers = { 'Content-Type': 'application/json' };
    const anonKey = getSupabaseEdgeKey();
    if (anonKey) headers.Authorization = `Bearer ${anonKey}`;
    const response = await fetch(`${baseUrl}/functions/v1/ai-policy`, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify(payload),
    });
    if (!response || !response.ok) return null;
    let data;
    try {
      data = await response.json();
    } catch {
      return null;
    }
    if (!data || typeof data !== 'object' || Array.isArray(data) || data.error) return null;
    return data;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function sanitizePolicyTexts(input = {}) {
  const raw = Array.isArray(input.texts)
    ? input.texts
    : Array.isArray(input.policyTexts)
      ? input.policyTexts
      : typeof input.text === 'string'
        ? [input.text]
        : [];
  return raw
    .map((item) => String(item ?? '').trim().slice(0, 600))
    .filter(Boolean)
    .slice(0, 3);
}

function summarizeIndicators(indicators = {}) {
  return INDICATORS.map((meta) => {
    const value = Number(indicators?.[meta.key]);
    return Number.isFinite(value) ? `${meta.label}: ${formatIndicatorValue(meta.key, value)}` : null;
  })
    .filter(Boolean)
    .join(', ');
}

export function buildPolicyAiPayload(input = {}) {
  const country = COUNTRY_MAP[input.countryId] ?? COUNTRIES[0];
  const texts = sanitizePolicyTexts(input);
  const year = Number.isFinite(Number(input.year)) ? Number(input.year) : 1;
  const quarter = Number.isFinite(Number(input.quarter)) ? Number(input.quarter) : 1;
  const powerThreshold = Number.isFinite(Number(input.powerThreshold))
    ? Math.round(Number(input.powerThreshold) * 10) / 10
    : 0;
  const indicators = {};
  for (const meta of INDICATORS) {
    const value = Number(input.indicators?.[meta.key]);
    if (Number.isFinite(value)) indicators[meta.key] = value;
  }
  const countrySummary = [
    `${country.name} (${country.capital})`,
    `${year}. yıl, ${quarter}. çeyrek`,
    `İktidar Barajı: ${powerThreshold}/100`,
    summarizeIndicators(indicators),
  ]
    .filter(Boolean)
    .join(' | ');
  const seatId = input.seatId || null;
  return {
    mode: 'policy',
    seatId,
    seatTitle: input.seatTitle || SEAT_MAP[seatId]?.title || seatId || null,
    playerName: input.playerName || null,
    microPolicySummary: String(input.microPolicySummary || '').trim().slice(0, 500) || null,
    year,
    quarter,
    powerThreshold,
    indicators,
    texts,
    country: {
      id: country.id,
      name: country.name,
      capital: country.capital,
      trait: country.trait?.name || '',
      traitDesc: country.trait?.desc || '',
    },
    countrySummary,
  };
}

export function normalizePolicyEdgeResponse(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || data.error) return null;
  const source = data.effects && typeof data.effects === 'object' && !Array.isArray(data.effects) ? data.effects : data;
  const effects = {};
  for (const key of POLICY_EDGE_FIELDS) {
    const rawValue = source[key] ?? data[key];
    if (rawValue === undefined || rawValue === null || rawValue === '') continue;
    const value = Number(rawValue);
    if (Number.isFinite(value)) effects[key] = value;
  }
  if (Object.keys(effects).length === 0) return null;
  const noteSource = data.sentence ?? data.summary ?? data.note ?? data.news ?? data.headline ?? source.sentence ?? '';
  const sentence = String(noteSource || '').trim().slice(0, 280) || 'AI politika değerlendirmesi.';
  return {
    effects,
    sentence,
    note: sentence,
    source: data.source || 'supabase-edge',
  };
}

/**
 * Supabase Edge Function `ai-policy` çağrısı. Anahtar yoksa, istek zaman aşımına
 * uğrarsa, HTTP hatası veya bozuk JSON gelirse sessizce null döner; çağıran
 * engine deterministik/kural tabanlı motora düşer.
 */
export async function requestPolicyAiEvaluation(input = {}) {
  if (!isPolicyAiConfigured()) return null;
  const payload = buildPolicyAiPayload(input);
  if (payload.texts.length === 0) return null;
  const data = await requestAiEdge(payload, { timeoutMs: input.timeoutMs });
  return normalizePolicyEdgeResponse(data);
}

async function requestAdvisorEvaluation(payload) {
  if (!isPolicyAiConfigured()) return null;
  const data = await requestAiEdge({ ...payload, mode: 'advisor' }, { timeoutMs: payload.timeoutMs });
  if (!data || typeof data !== 'object') return null;
  const title = String(data.title || '').trim().slice(0, 70);
  const summary = String(data.summary || '').trim().slice(0, 700);
  if (!title || !summary) return null;
  return {
    title,
    summary,
    mechanics: String(data.mechanics || '').trim().slice(0, 320) || 'Meclis kulisinde bir sonraki adım için bakanlıklara havale edilmeli.',
    effects: cleanList(data.effects, ['Etki değerlendirmesi için uzman raporu beklenecek (tahmini).']),
    risks: cleanList(data.risks, ['Uygulama takviminde gecikme']),
    riskComment: String(data.riskComment || '').trim().slice(0, 300) || (Array.isArray(data.risks) ? data.risks.join(' ') : ''),
    flavor: String(data.flavor || '').trim().slice(0, 260),
    model: data.model || 'ai-policy',
  };
}

async function requestWageEvaluation(payload) {
  if (!isPolicyAiConfigured()) return null;
  const data = await requestAiEdge({ ...payload, mode: 'minimum_wage' }, { timeoutMs: payload.timeoutMs });
  if (!data || typeof data !== 'object') return null;
  const headline = String(data.headline || '').trim().slice(0, 80);
  const comment = String(data.comment || '').trim().slice(0, 700);
  if (!headline || !comment) return null;
  return {
    headline,
    comment,
    recommendation: String(data.recommendation || '').trim().slice(0, 320) || 'Enflasyonla uyumlu bir ara zam veya vergi iadesi değerlendirilmeli.',
    model: data.model || 'ai-policy',
  };
}

/**
 * Engine `aiHook` sözleşmesine uygun async hook üretir. Engine submit sırasında
 * mevcut + yeni metinleri, çözümleme sırasında ise oyuncunun 3 metnini
 * `texts` dizisi olarak gönderir. `packageMode` sayesinde resolveQuarterAsync
 * her oyuncu için Edge Function'ı tek kez çağırır.
 */
export function createPolicyAiHook(baseContext = {}) {
  const hook = async (context = {}) => {
    const texts =
      Array.isArray(context.texts) && context.texts.length > 0
        ? context.texts
        : context.text
          ? [context.text]
          : baseContext.texts || [];
    const seatId = context.seatId ?? baseContext.seatId ?? null;
    return requestPolicyAiEvaluation({
      ...baseContext,
      ...context,
      texts,
      seatId,
      timeoutMs: baseContext.timeoutMs,
    });
  };
  hook.packageMode = true;
  // AI yedeklemesi uyarısı yalnızca Edge yapılandırılmışken ve yanıt alınamadığında gösterilir.
  hook.configured = isPolicyAiConfigured();
  return hook;
}
