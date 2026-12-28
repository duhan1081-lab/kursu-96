import { COUNTRY_MAP, COUNTRIES } from '../data/countries';
import { INDICATORS, formatIndicatorValue } from '../data/indicators';
import { locative } from '../utils/turkish';

const env = (typeof import.meta !== 'undefined' && import.meta.env) || {};
const GEMINI_MODEL = env.VITE_GEMINI_MODEL || 'gemini-2.5-flash';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

export function getGeminiKey() {
  return (env.VITE_GEMINI_API_KEY || '').trim();
}

export function aiStatus() {
  return {
    configured: Boolean(getGeminiKey()),
    model: GEMINI_MODEL,
    label: getGeminiKey() ? `Gemini bağlı (${GEMINI_MODEL})` : 'Yedek şablonlar',
  };
}

function indicatorLines(indicators) {
  return INDICATORS.map((meta) => `${meta.label}: ${formatIndicatorValue(meta.key, indicators[meta.key])}`).join(', ');
}

async function callGemini({ system, prompt, temperature = 0.9 }) {
  const apiKey = getGeminiKey();
  if (!apiKey) throw new Error('NO_API_KEY');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(`${API_BASE}/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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
    });
    if (!response.ok) {
      let detail = '';
      try {
        const errorBody = await response.json();
        detail = errorBody?.error?.message || '';
      } catch {
        detail = '';
      }
      throw new Error(detail ? `GEMINI_HTTP_${response.status}: ${detail}` : `GEMINI_HTTP_${response.status}`);
    }
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
      throw new Error('GEMINI_BAD_JSON');
    }
  } finally {
    clearTimeout(timeout);
  }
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
  if (!getGeminiKey()) return fallback;

  const system =
    'Sen KÜRSÜ 96 adlı retro siyaset simülasyonunun hicivli ama tutarlı politika danışmanısın. ' +
    '1990’lar gazete köşe yazarı üslubuyla, kısa ve vurucu Türkçe yazarsın. Gerçek kişileri veya kurumları hedef alma; ' +
    'nefret, şiddet veya ayrımcılık içermeyen, kurgusal ve oynanabilir fikirler üret. Yalnızca geçerli JSON döndür.';
  const prompt = `ÜLKE: ${country.name} (${country.capital}) — Ulusal özellik: ${country.trait.name}: ${country.trait.desc}
YIL: ${year}. yasama yılı. İktidar Barajı: ${Math.round(powerThreshold)}/100. Cumhurbaşkanı: ${presidentName}.
GÖSTERGELER: ${indicatorLines(indicators)}.
${hint ? `OYUNCUNUN İPUCU/FİKRİ: “${hint}”. Bu fikri başlık olarak kullan veya oynanabilir bir politika önerisine dönüştür.` : 'Serbest, yaratıcı ve göstergelere göre mantıklı bir politika önerisi tasarla. "Kolonya vergisi" gibi beklenmedik ama düşündürücü olabilir.'}

Şu şemayla SADECE JSON döndür:
{"title":"En fazla 6 kelimelik politika adı","summary":"2-3 cümlelik açıklama","mechanics":"Oyun içinde nasıl işleyeceğine dair 1 cümle","effects":["Etki 1 (tahmini)","Etki 2 (tahmini)"],"risks":["Risk 1","Risk 2"],"flavor":"Gazete kupürü gibi tek cümlelik alıntı"}`;

  try {
    const data = await callGemini({ system, prompt, temperature: 0.95 });
    const title = String(data?.title || '').trim().slice(0, 70);
    const summary = String(data?.summary || '').trim();
    if (!title || !summary) throw new Error('GEMINI_EMPTY_RESPONSE');
    return {
      title,
      summary,
      mechanics: String(data?.mechanics || '').trim() || 'Meclis kulisinde bir sonraki adım için bakanlıklara havale edilmeli.',
      effects: cleanList(data?.effects, fallback.effects),
      risks: cleanList(data?.risks, fallback.risks),
      flavor: String(data?.flavor || '').trim(),
      source: 'gemini',
      model: GEMINI_MODEL,
      hintUsed: hint.trim(),
    };
  } catch (error) {
    return {
      ...fallback,
      fallbackReason: error?.name === 'AbortError' ? 'Gemini zaman aşımına uğradı.' : `Gemini yanıtı alınamadı (${String(error?.message || 'bilinmeyen hata').slice(0, 90)}).`,
    };
  }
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
  if (!getGeminiKey()) return fallback;

  const system =
    'Sen bağımsız bir asgari ücret komisyonunun tarafsız sekretaryasısın. Kısa, veri odaklı ve hicivli olmayan bir Türkçe yorum yazıyorsun. ' +
    'Gerçek kişi veya kurumları suçlama. Yalnızca geçerli JSON döndür.';
  const prompt = `${country.name} — ${year}. yıl asgari ücret görüşmesi.
Mevcut/eski ücret: ${base} ${country.minWage.unit}. Teklif edilen: ${fallback.offer} ${country.minWage.unit}. (Nominal değişim: ${fallback.nominalChange}%, enflasyon: ${Number(indicators.inflation ?? 0).toFixed(1)}%, reel değişim: ${fallback.realChange}%)
GÖSTERGELER: ${indicatorLines(indicators)}. İktidar Barajı etkisi için sosyal huzur ve halk desteğini de dikkate al.

Şu şemayla SADECE JSON döndür:
{"headline":"En fazla 7 kelimelik komisyon manşeti","comment":"2-3 cümlelik komisyon yorumu; rakamları yorumla","recommendation":"1 cümlelik politika önerisi"}`;

  try {
    const data = await callGemini({ system, prompt, temperature: 0.65 });
    const headline = String(data?.headline || '').trim().slice(0, 80);
    const comment = String(data?.comment || '').trim();
    if (!headline || !comment) throw new Error('GEMINI_EMPTY_RESPONSE');
    return {
      ...fallback,
      headline,
      comment,
      recommendation: String(data?.recommendation || '').trim() || fallback.recommendation,
      source: 'gemini',
      model: GEMINI_MODEL,
    };
  } catch (error) {
    return {
      ...fallback,
      fallbackReason: error?.name === 'AbortError' ? 'Gemini zaman aşımına uğradı.' : `Gemini yanıtı alınamadı (${String(error?.message || 'bilinmeyen hata').slice(0, 90)}).`,
    };
  }
}
