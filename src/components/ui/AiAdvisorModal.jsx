import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, Landmark, Lightbulb, Newspaper, Quote, RefreshCw, Sparkles, Wallet } from 'lucide-react';
import { COUNTRY_MAP } from '../../data/countries';
import { INDICATORS, formatIndicatorValue } from '../../data/indicators';
import { getPresident } from '../../game/engine';
import { aiStatus, commentOnMinimumWage, generateNewspaperHeadline, proposePolicy } from '../../services/ai';
import Modal from './Modal';

function SourceBadge({ result }) {
  if (!result) return null;
  const aiEdge = result.source === 'supabase-edge' || result.source === 'gemini';
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={`inline-flex items-center gap-1.5 border-2 border-ink px-2 py-1 font-pixel text-[7px] uppercase tracking-wider shadow-pixelSm ${
          aiEdge ? 'bg-[#dcefe0] text-[#1f4a2b]' : 'bg-gold text-ink'
        }`}
      >
        {aiEdge ? <Sparkles size={11} aria-hidden="true" /> : <Lightbulb size={11} aria-hidden="true" />}
        {aiEdge ? `AI Edge • ${result.model || 'canlı'}` : 'Yedek Şablon'}
      </span>
      {result.fallbackReason && (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-brick">
          <AlertTriangle size={12} aria-hidden="true" /> {result.fallbackReason}
        </span>
      )}
    </div>
  );
}

function PolicyResult({ result }) {
  if (!result) return null;
  return (
    <article className="animate-cardIn border-[3px] border-ink bg-white/55 p-4 shadow-pixel">
      <SourceBadge result={result} />
      <h3 className="mt-3 font-serif text-2xl font-black leading-tight text-ink sm:text-3xl">{result.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">{result.summary}</p>
      {result.mechanics && (
        <div className="mt-3 border-l-4 border-teal bg-teal/10 px-3 py-2 text-[13px] leading-snug text-ink/80">
          <span className="font-pixel text-[7px] uppercase tracking-wider text-teal">Oyun içi karşılığı</span>
          <div className="mt-1">{result.mechanics}</div>
        </div>
      )}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="border-2 border-ink/20 bg-[#e6f0df] p-2.5">
          <div className="font-news text-lg font-bold uppercase leading-none text-[#2b5428]">Tahmini Etkiler</div>
          <ul className="mt-1.5 space-y-1 text-[13px] leading-snug text-ink/80">
            {(result.effects ?? []).map((effect) => (
              <li key={effect} className="flex gap-1.5">
                <span className="mt-[5px] h-1.5 w-1.5 shrink-0 bg-[#3e6b3a]" /> {effect}
              </li>
            ))}
          </ul>
        </div>
        <div className="border-2 border-ink/20 bg-[#f6e3dd] p-2.5">
          <div className="font-news text-lg font-bold uppercase leading-none text-brick">Riskler</div>
          <ul className="mt-1.5 space-y-1 text-[13px] leading-snug text-ink/80">
            {(result.risks ?? []).map((risk) => (
              <li key={risk} className="flex gap-1.5">
                <span className="mt-[5px] h-1.5 w-1.5 shrink-0 bg-brick" /> {risk}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {result.riskComment && (
        <div className="mt-3 border-l-4 border-gold bg-gold/10 px-3 py-2 text-[13px] leading-snug text-ink/85">
          <span className="font-pixel text-[7px] uppercase tracking-wider text-[#7a5410]">Risk Yorumu</span>
          <div className="mt-1">{result.riskComment}</div>
        </div>
      )}
      {result.flavor && (
        <div className="mt-3 flex gap-2 border-t-2 border-dashed border-ink/25 pt-3 font-elite text-[15px] italic leading-snug text-ink/80">
          <Quote size={16} className="mt-0.5 shrink-0 text-brick" aria-hidden="true" />
          {result.flavor}
        </div>
      )}
    </article>
  );
}

function WageResult({ result, unit }) {
  if (!result) return null;
  const positive = result.realChange >= 0;
  return (
    <article className="animate-cardIn border-[3px] border-ink bg-white/55 p-4 shadow-pixel">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <SourceBadge result={result} />
        <div className="flex flex-wrap gap-1.5">
          <span className="border-2 border-ink/25 bg-paper px-2 py-1 font-crt text-base leading-none text-ink/75">
            Teklif: {Number(result.offer).toLocaleString('tr-TR')} {unit}
          </span>
          <span className={`border-2 border-ink/25 px-2 py-1 font-crt text-base leading-none ${positive ? 'bg-[#e2efd9] text-[#1f431d]' : 'bg-[#f6ddd6] text-[#6d1c16]'}`}>
            Reel değişim: {positive ? '+' : '−'}
            {Math.abs(result.realChange).toFixed(1)} puan
          </span>
        </div>
      </div>
      <h3 className="mt-3 font-serif text-2xl font-black leading-tight text-ink sm:text-3xl">{result.headline}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">{result.comment}</p>
      <div className="mt-3 border-l-4 border-mustard bg-mustard/20 px-3 py-2 text-[13px] leading-snug text-ink/85">
        <span className="font-pixel text-[7px] uppercase tracking-wider text-[#7a5410]">Komisyon notu</span>
        <div className="mt-1 font-medium">{result.recommendation}</div>
      </div>
    </article>
  );
}

export default function AiAdvisorModal({ open, onClose, game, initialTab = 'policy' }) {
  const country = COUNTRY_MAP[game.countryId];
  const president = getPresident(game);
  const ai = aiStatus();
  const [tab, setTab] = useState(initialTab);
  const [hint, setHint] = useState('');
  const [policyLoading, setPolicyLoading] = useState(false);
  const [policyResult, setPolicyResult] = useState(null);
  const [policyError, setPolicyError] = useState('');
  const [wageValue, setWageValue] = useState(String(country.minWage.defaultValue));
  const [wageLoading, setWageLoading] = useState(false);
  const [wageResult, setWageResult] = useState(null);
  const [wageError, setWageError] = useState('');
  const [headlineLoading, setHeadlineLoading] = useState(false);
  const [headlineResult, setHeadlineResult] = useState(null);
  const [headlineError, setHeadlineError] = useState('');
  const headlineReq = useRef(0);
  const policyReq = useRef(0);
  const wageReq = useRef(0);
  const wageNumber = Number(wageValue);
  const wageValid = Number.isFinite(wageNumber) && wageNumber > 0;

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  useEffect(() => {
    setWageValue(String(country.minWage.defaultValue));
    setWageResult(null);
    setWageError('');
  }, [country.id, country.minWage.defaultValue]);

  const runPolicy = async (customHint = hint) => {
    const requestId = policyReq.current + 1;
    policyReq.current = requestId;
    setPolicyLoading(true);
    setPolicyError('');
    try {
      const result = await proposePolicy({
        countryId: game.countryId,
        indicators: game.indicators,
        powerThreshold: game.powerThreshold,
        year: game.year,
        hint: customHint,
        presidentName: president?.name ?? 'Cumhurbaşkanı',
      });
      if (policyReq.current === requestId) setPolicyResult(result);
    } catch (error) {
      if (policyReq.current === requestId) setPolicyError('Öneri üretilemedi. Lütfen tekrar deneyin.');
    } finally {
      if (policyReq.current === requestId) setPolicyLoading(false);
    }
  };

  const runWage = async () => {
    if (!wageValid) {
      setWageError('Geçerli, sıfırdan büyük bir ücret teklifi girin.');
      return;
    }
    setWageError('');
    const requestId = wageReq.current + 1;
    wageReq.current = requestId;
    setWageLoading(true);
    try {
      const result = await commentOnMinimumWage({
        countryId: game.countryId,
        indicators: game.indicators,
        offer: wageNumber,
        defaultValue: country.minWage.defaultValue,
        year: game.year,
      });
      if (wageReq.current === requestId) setWageResult(result);
    } catch (error) {
      if (wageReq.current === requestId) setWageError('Komisyon yorumu alınamadı. Lütfen tekrar deneyin.');
    } finally {
      if (wageReq.current === requestId) setWageLoading(false);
    }
  };

  const runHeadline = async () => {
    const requestId = headlineReq.current + 1;
    headlineReq.current = requestId;
    setHeadlineLoading(true);
    setHeadlineError('');
    try {
      const result = await generateNewspaperHeadline({
        countryId: game.countryId,
        year: game.year,
      });
      if (headlineReq.current === requestId) setHeadlineResult(result);
    } catch (error) {
      if (headlineReq.current === requestId) setHeadlineError('Gazete manşeti alınamadı. Lütfen tekrar deneyin.');
    } finally {
      if (headlineReq.current === requestId) setHeadlineLoading(false);
    }
  };

  const suggestions = ['Kolonya vergisi', 'Öğrenci affı', 'Dış borç takası', 'Mahalle kreşleri'];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="AI Danışman"
      kicker={`Kulis Odası — ${aiStatus().modeLabel || 'Yerel mod'}`}
      wide
      footer={
        <div className="flex flex-col gap-1.5 text-[11px] leading-snug text-ink/65 sm:flex-row sm:items-center sm:justify-between">
          <span>
            {ai.configured
              ? `Supabase AI Edge bağlı (${ai.model}). İstekler Edge Function üzerinden gönderilir.`
              : 'AI Edge yapılandırılmadı: öneriler yedek şablonlarla üretilir.'}
          </span>
          <span className="font-crt text-base leading-none text-ink/60">Öneriler tavsiyedir; oyun kurallarını değiştirmez.</span>
        </div>
      }
    >
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="AI Danışman araçları">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'policy'}
          onClick={() => setTab('policy')}
          className={`inline-flex items-center gap-2 border-[3px] border-ink px-3 py-2 font-pixel text-[8px] uppercase tracking-wide transition-all ${
            tab === 'policy' ? 'bg-ink text-gold' : 'bg-white/45 text-ink shadow-pixelSm hover:bg-white'
          }`}
        >
          <Landmark size={13} aria-hidden="true" /> Serbest Politika Önerisi
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'wage'}
          onClick={() => setTab('wage')}
          className={`inline-flex items-center gap-2 border-[3px] border-ink px-3 py-2 font-pixel text-[8px] uppercase tracking-wide transition-all ${
            tab === 'wage' ? 'bg-ink text-gold' : 'bg-white/45 text-ink shadow-pixelSm hover:bg-white'
          }`}
        >
          <Wallet size={13} aria-hidden="true" /> Asgari Ücret Komisyonu
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'headline'}
          onClick={() => setTab('headline')}
          className={`inline-flex items-center gap-2 border-[3px] border-ink px-3 py-2 font-pixel text-[8px] uppercase tracking-wide transition-all ${
            tab === 'headline' ? 'bg-ink text-gold' : 'bg-white/45 text-ink shadow-pixelSm hover:bg-white'
          }`}
        >
          <Newspaper size={13} aria-hidden="true" /> Gazete Manşeti
        </button>
      </div>

      {tab === 'policy' ? (
        <div>
          <div className="border-[3px] border-ink bg-white/45 p-3.5">
            <label htmlFor="policy-hint" className="font-news text-lg font-bold uppercase leading-none text-ink">
              Aklınızdaki fikri yazın <span className="font-sans text-xs font-medium normal-case text-ink/50">(opsiyonel)</span>
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                id="policy-hint"
                type="text"
                value={hint}
                onChange={(event) => setHint(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !policyLoading) runPolicy();
                }}
                maxLength={70}
                placeholder="Örn: Kolonya vergisi, öğrenci affı, göç fonu..."
                className="min-w-0 flex-1 border-[3px] border-ink bg-paper px-3 py-2.5 text-sm font-semibold text-ink placeholder:text-ink/35 focus:outline-none focus:ring-2 focus:ring-gold"
              />
              <button type="button" onClick={() => runPolicy()} disabled={policyLoading} className="btn-pixel btn-teal shrink-0 !py-2.5">
                {policyLoading ? <RefreshCw size={14} className="animate-spin" aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />}
                {policyLoading ? 'Düşünüyor...' : 'Öneri Üret'}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="font-crt text-base leading-none text-ink/55">Örnekler:</span>
              {suggestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setHint(item);
                    runPolicy(item);
                  }}
                  disabled={policyLoading}
                  className="border-2 border-ink/25 bg-paper px-2 py-1 text-xs font-medium text-ink/75 transition-colors hover:border-ink hover:bg-gold/40 disabled:opacity-50"
                >
                  {item}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs leading-snug text-ink/60">
              Danışman; {country.name} göstergelerini, İktidar Barajı’nı ve direktifleri okur. Fikri bir sonraki yıl bakanlık kartına dönüştürmek masadaki
              oyunculara kalır.
            </p>
          </div>

          <div className="mt-3 rounded-sm border-2 border-dashed border-ink/25 bg-paper/60 px-3 py-2 text-xs leading-snug text-ink/65">
            <strong className="font-semibold text-ink">Masadaki tablo:</strong> {INDICATORS.map((item) => `${item.short} ${formatIndicatorValue(item.key, game.indicators[item.key])}`).join(' • ')} • Baraj {Math.round(game.powerThreshold)}
          </div>

          {policyError && <div className="mt-3 border-2 border-brick bg-[#f6ddd6] px-3 py-2 text-sm font-semibold text-brick">{policyError}</div>}
          {policyResult ? (
            <div className="mt-4">
              <PolicyResult result={policyResult} />
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-3 border-2 border-dashed border-ink/25 px-4 py-5 text-sm text-ink/60">
              <ArrowRight size={18} className="shrink-0 text-brick" aria-hidden="true" />
              Bir fikriniz yoksa boş bırakıp “Öneri Üret”e basın; danışman ülkenin en zayıf göstergesinden bir politika çıkarır.
            </div>
          )}
        </div>
      ) : tab === 'headline' ? (
        <div>
          <div className="border-[3px] border-ink bg-white/45 p-3.5">
            <h3 className="font-news text-lg font-bold uppercase leading-none text-ink">Gazete Manşeti</h3>
            <p className="mt-2 text-xs leading-snug text-ink/60">Yıl sonu gazetesi; yerel mod veya AI Edge manşeti üretir.</p>
            <button type="button" onClick={runHeadline} disabled={headlineLoading} className="btn-pixel btn-primary mt-3 w-full !py-2.5">
              {headlineLoading ? <RefreshCw size={14} className="animate-spin" aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />}
              {headlineLoading ? 'Oluşturılıyor...' : 'Gazete Manşeti Üret'}
            </button>
            {headlineError && <div className="mt-2 border-2 border-brick bg-[#f6ddd6] px-2.5 py-1.5 text-xs font-semibold text-brick">{headlineError}</div>}
            {headlineResult && (
              <article className="animate-cardIn mt-4 border-[3px] border-ink bg-white/55 p-4 shadow-pixel">
                <SourceBadge result={headlineResult} />
                <h4 className="mt-3 font-serif text-2xl font-black leading-tight text-ink">{headlineResult.headline}</h4>
                <p className="mt-2 text-sm leading-relaxed text-ink/80">{headlineResult.dek}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="border-2 border-ink/25 bg-paper px-2 py-1 font-crt text-base leading-none text-ink/75">Ton: {headlineResult.tone}</span>
                </div>
              </article>
            )}
          </div>
        </div>
      ) : (
        <div>
          <div className="grid gap-3 lg:grid-cols-[1fr_1.15fr]">
            <div className="border-[3px] border-ink bg-white/45 p-3.5">
              <label htmlFor="wage-offer" className="font-news text-lg font-bold uppercase leading-none text-ink">
                {country.minWage.label}
              </label>
              <div className="mt-2 flex items-stretch gap-2">
                <input
                  id="wage-offer"
                  type="number"
                  min="1"
                  step={country.minWage.step}
                  value={wageValue}
                  onChange={(event) => setWageValue(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !wageLoading) runWage();
                  }}
                  className="min-w-0 flex-1 border-[3px] border-ink bg-paper px-3 py-2.5 font-news text-2xl font-bold text-ink focus:outline-none focus:ring-2 focus:ring-gold"
                />
                <div className="flex items-center border-[3px] border-ink bg-ink px-3 font-pixel text-[10px] text-gold">{country.minWage.unit}</div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="border-2 border-ink/20 bg-paper px-2 py-1 text-xs font-medium text-ink/70">
                  Mevcut referans: {country.minWage.defaultValue.toLocaleString('tr-TR')} {country.minWage.unit}
                </span>
                <span className="border-2 border-ink/20 bg-paper px-2 py-1 text-xs font-medium text-ink/70">
                  Enflasyon: {formatIndicatorValue('inflation', game.indicators.inflation)}
                </span>
                <span className="border-2 border-ink/20 bg-paper px-2 py-1 text-xs font-medium text-ink/70">
                  Halk Desteği: {formatIndicatorValue('support', game.indicators.support)}
                </span>
              </div>
              <button type="button" onClick={runWage} disabled={wageLoading || !wageValid} className="btn-pixel btn-primary mt-3 w-full !py-2.5">
                {wageLoading ? <RefreshCw size={14} className="animate-spin" aria-hidden="true" /> : <Wallet size={14} aria-hidden="true" />}
                {wageLoading ? 'Komisyon toplanıyor...' : 'Komisyon Yorumu Al'}
              </button>
              {wageError && <div className="mt-2 border-2 border-brick bg-[#f6ddd6] px-2.5 py-1.5 text-xs font-semibold text-brick">{wageError}</div>}
              <p className="mt-2 text-xs leading-snug text-ink/60">
                Komisyon yorumu; teklifin enflasyon karşısındaki reel değişimini ve sosyal huzur etkisini değerlendirir. Kartlardaki “Asgari Ücret
                Komisyonu” kararıyla birlikte düşünebilirsiniz.
              </p>
            </div>
            <div>
              {wageResult ? (
                <WageResult result={wageResult} unit={country.minWage.unit} />
              ) : (
                <div className="flex h-full min-h-[210px] flex-col items-center justify-center border-2 border-dashed border-ink/25 bg-paper/50 px-4 py-6 text-center">
                  <Wallet size={30} className="text-brick" aria-hidden="true" />
                  <div className="mt-2 font-news text-xl font-bold uppercase leading-none text-ink">Komisyon henüz toplanmadı</div>
                  <p className="mt-1.5 max-w-xs text-sm text-ink/60">
                    Bir teklif girip yorum isteyin. Komisyon; işçi, işveren ve kamu yararını rakamlarla tartar.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
