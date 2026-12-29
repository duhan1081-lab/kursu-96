import { useEffect, useMemo } from 'react';
import { ArrowRight, Radio, Sparkles, Tv } from 'lucide-react';
import { COUNTRY_MAP } from '../../data/countries';
import { SEAT_MAP } from '../../data/seats';
import { BUBBLE_ORDER, BUBBLE_TYPES, getInterviewForYear } from '../../data/interviewCards';
import { INDICATORS, formatIndicatorValue } from '../../data/indicators';
import { getInterviewViewForPlayer, getPlayer } from '../../game/engine';
import EffectChips from '../ui/EffectChips';
import PixelAvatar from '../ui/PixelAvatar';
import Ticker from '../ui/Ticker';
import TipText from '../ui/TipText';
import StudioBackdrop from './StudioBackdrop';

const LETTERS = ['A', 'B', 'C'];

function formatInlineEffects(effects, baraj = 0) {
  const parts = Object.entries(effects ?? {})
    .filter(([, value]) => Math.abs(value) > 0.001)
    .map(([key, value]) => {
      const meta = INDICATORS.find((item) => item.key === key);
      return `${meta?.short ?? key} ${value > 0 ? '+' : ''}${value}`;
    });
  if (baraj) parts.push(`Baraj ${baraj > 0 ? '+' : ''}${baraj}`);
  return parts.join(', ');
}

export default function InterviewScene({ game, localPlayerId = null, onAnswer, onPublish, keyboardEnabled = true }) {
  const card = getInterviewForYear(game.year);
  const interview = game.interview;
  const confidential = Boolean(localPlayerId && interview.mode === 'confidential' && Array.isArray(interview.participants));
  const view = confidential ? getInterviewViewForPlayer(game, localPlayerId) : null;
  const myResponses = confidential ? (view?.myResponses ?? []) : (interview.answers ?? []);
  const guest = confidential
    ? (getPlayer(game, localPlayerId) ?? getPlayer(game, interview.guestPlayerId))
    : getPlayer(game, interview.guestPlayerId);
  const guestSeat = SEAT_MAP[confidential ? (guest?.primarySeatId ?? card.preferredSeat) : card.preferredSeat] ?? SEAT_MAP[card.preferredSeat];
  const country = COUNTRY_MAP[game.countryId];
  const hostAvatar = card.host === 'Jale Arıkan' ? 'anchor_jale' : 'anchor_tarik';
  const done = confidential ? Boolean(view?.complete) : (interview.complete || game.phase === 'interview_done');
  const canAnswer = confidential ? Boolean(view?.canAnswer) : !done;
  const waitingForOthers = confidential && !done;
  const stepIndex = Math.min(confidential ? (view?.myStep ?? 0) : interview.step, card.steps.length - 1);
  const stepData = card.steps[stepIndex];
  const lastAnswer = myResponses[myResponses.length - 1] ?? null;
  const lastBubble = lastAnswer ? BUBBLE_TYPES[lastAnswer.type] : null;
  const totalSteps = card.steps.length;

  const activeTotals = useMemo(() => {
    if (!confidential) return interview.totals;
    if (view?.complete) return view.totals ?? { effects: {}, capital: 0, baraj: 0 };
    return myResponses.reduce(
      (acc, answer) => {
        for (const [key, value] of Object.entries(answer.effects ?? {})) {
          acc.effects[key] = Math.round(((acc.effects[key] ?? 0) + value) * 10) / 10;
        }
        acc.capital += answer.capital ?? 0;
        acc.baraj = Math.round((acc.baraj + (answer.baraj ?? 0)) * 10) / 10;
        return acc;
      },
      { effects: {}, capital: 0, baraj: 0 },
    );
  }, [confidential, interview.totals, view, myResponses]);

  const hostLine = done
    ? 'Kanal 90 izleyicileri adına teşekkürler. Bakalım yarın gazeteler ne yazacak?'
    : waitingForOthers && !canAnswer
      ? 'Kaydınız alındı. Diğer konukların gizli cevapları bekleniyor...'
      : stepData.question;
  const guestLine = lastAnswer
    ? `“${lastAnswer.quote}”`
    : waitingForOthers && !canAnswer
      ? 'Cevaplarım kayıtlarda, sıra diğerlerinde.'
      : 'Kamera açık, mikrofon açık... Cevabımı bekliyorlar.';
  const hasTotals = Object.keys(activeTotals?.effects ?? {}).length > 0 || activeTotals?.capital !== 0 || activeTotals?.baraj !== 0;
  const localStepLabel = done ? 'BİTTİ' : waitingForOthers && !canAnswer ? 'SENİN SORULAR BİTTİ' : `${stepIndex + 1}/${totalSteps}`;
  const guestName = guest?.name ?? 'Konuk';

  useEffect(() => {
    if (!keyboardEnabled || game.phase !== 'interview_dialogue' || !canAnswer) return undefined;
    const handler = (event) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const index = LETTERS.indexOf(event.key.toUpperCase());
      if (index < 0) return;
      const type = BUBBLE_ORDER[index];
      if (!stepData?.responses?.[type]) return;
      event.preventDefault();
      onAnswer(type);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  const tickerItems = useMemo(() => {
    const broken = game.interview?.brokenPromises ?? [];
    const items = [
      { text: `SON DAKİKA: ${card.chyron}`, hot: true },
      { text: `Stüdyoda: ${card.title}` },
      { text: `Konuk: ${guestName} — ${guestSeat.title}` },
      { text: `İktidar Barajı ${Math.round(game.powerThreshold)}/100` },
      {
        text: `Enflasyon ${formatIndicatorValue('inflation', game.indicators.inflation)} • Halk Desteği ${formatIndicatorValue('support', game.indicators.support)} • Sosyal Huzur ${formatIndicatorValue('social', game.indicators.social)}`,
      },
      { text: 'Kulis: Sadakat balonu barajı besler; popülist balonun faturası yarına kalır' },
      ...(confidential ? [{ text: 'Gizli röportaj: her bakan kendi ekranında yanıtlar; toplam etki anonim raporla açıklanır' }] : []),
      ...(broken.length > 0 ? [{ text: `Kulis notu: ${broken.length} pazarlık sözü tutulmadı — sunucu baskıyı artırıyor`, hot: true }] : []),
      { text: 'Kanal 90 • Ana Haber • 20:00' },
    ];
    return items;
  }, [card, guestName, guestSeat.title, game.powerThreshold, game.indicators, game.interview, confidential]);

  return (
    <div className="scene-enter relative min-h-[100svh] w-full overflow-hidden bg-[#0b161f]">
      <StudioBackdrop />

      <div className="relative z-20 mx-auto flex min-h-[100svh] w-full max-w-[1500px] flex-col px-2.5 pb-0 pt-[92px] sm:px-4 sm:pt-[96px] lg:px-5 lg:pt-[64px]">
        {/* Kanal üst bandı */}
        <div className="flex items-center justify-between gap-2 border-y-2 border-paper/15 bg-[#081017]/85 px-2.5 py-2 backdrop-blur-sm sm:px-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 border-2 border-ink bg-paper px-2 py-1 font-pixel text-[8px] text-brick shadow-pixelSm">KANAL 90</span>
            <span className="font-news text-lg font-bold uppercase leading-none tracking-wide text-paper">Ana Haber</span>
            <span className="hidden truncate font-crt text-base leading-none text-paper/50 md:inline">
              Röportaj Stüdyosu • {card.title}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden font-crt text-base leading-none text-paper/60 sm:inline">Konuk: {guestName}</span>
            <span className="inline-flex items-center gap-1.5 border-2 border-onair bg-onair/15 px-2 py-1 font-pixel text-[8px] leading-none text-[#ff8b7e]">
              <span className="h-1.5 w-1.5 animate-blink rounded-full bg-onair" /> CANLI
            </span>
          </div>
        </div>

        <div className="mt-3 grid flex-1 items-start gap-3 lg:grid-cols-[minmax(0,1.12fr)_minmax(360px,0.88fr)]">
          {/* STÜDYO SAHNESİ */}
          <section className="dark-panel relative flex min-h-[470px] flex-col bg-[#0d1720]/78 p-3 backdrop-blur-[2px] sm:p-4" aria-label="Röportaj sahnesi">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-pixel text-[8px] uppercase tracking-wider text-gold">
                <Tv size={12} aria-hidden="true" /> Stüdyo 3
              </span>
              <span className="font-crt text-base leading-none text-paper/50">
                {country.name} • {game.year}. yıl • {guestSeat.short}
              </span>
            </div>

            <div className="mt-3 grid flex-1 content-end gap-4 sm:grid-cols-2 sm:gap-3">
              {/* Sunucu */}
              <div className="flex flex-col justify-end">
                <div className="speech-bubble min-h-[128px] bg-paper px-3 py-2.5 text-ink">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-pixel text-[7px] uppercase tracking-wider text-[#1d5a88]">Sunucu • {card.host}</span>
                    <span className="font-crt text-sm leading-none text-ink/50">SORU {localStepLabel}</span>
                  </div>
                  <p className="mt-1.5 font-elite text-[15px] leading-snug">
                    <TipText text={hostLine} />
                  </p>
                </div>
                <div className="mt-5 flex items-end gap-2.5">
                  <PixelAvatar variant={hostAvatar} size={92} title={card.host} />
                  <div className="min-w-0 pb-0.5">
                    <div className="font-pixel text-[7px] uppercase tracking-wider text-gold">Ana Haber Sunucusu</div>
                    <div className="mt-1 font-serif text-2xl font-black leading-none text-paper">{card.host}</div>
                    <div className="mt-1 font-news text-base font-semibold uppercase leading-none text-paper/60">Kanal 90 • Canlı Yayın</div>
                  </div>
                </div>
              </div>

              {/* Konuk */}
              <div className="flex flex-col justify-end sm:items-end">
                <div
                  className={`speech-bubble speech-bubble-right min-h-[128px] w-full px-3 py-2.5 ${lastBubble ? '' : 'bg-[#e6e1d4] text-ink/60'}`}
                  style={lastBubble ? { backgroundColor: lastBubble.bg, color: lastBubble.ink } : undefined}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-pixel text-[7px] uppercase tracking-wider" style={{ color: lastBubble?.ink ?? '#5b554b' }}>
                      Konuk • {guestName}
                    </span>
                    {lastBubble ? (
                      <span className="border-2 border-ink px-1.5 py-0.5 font-pixel text-[6px] uppercase leading-none tracking-wider text-white" style={{ backgroundColor: lastBubble.color }}>
                        {lastBubble.full}
                      </span>
                    ) : (
                      <span className="border-2 border-ink/30 bg-white/40 px-1.5 py-0.5 font-pixel text-[6px] uppercase leading-none tracking-wider text-ink/55">
                        Cevap Bekliyor
                      </span>
                    )}
                  </div>
                  <p className={`mt-1.5 font-elite text-[15px] leading-snug ${lastAnswer ? '' : 'italic'}`}>{guestLine}</p>
                </div>
                <div className="mt-5 flex flex-row-reverse items-end gap-2.5 text-right">
                  <PixelAvatar variant={guestSeat.avatar} size={92} title={`${guestName} — ${guestSeat.title}`} />
                  <div className="min-w-0 pb-0.5">
                    <div className="font-pixel text-[7px] uppercase tracking-wider text-gold">{guestSeat.role}</div>
                    <div className="mt-1 font-serif text-2xl font-black leading-none text-paper">{guestName}</div>
                    <div className="mt-1 font-news text-base font-semibold uppercase leading-none text-paper/60">{guestSeat.title}</div>
                    <div className="mt-1 font-crt text-sm leading-none text-paper/45">Siyasi Sermaye: {guest?.politicalCapital ?? 0}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Stüdyo masası */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-[3px] border-ink bg-gradient-to-b from-[#23495a] to-[#102330] px-3 py-2 shadow-pixelSm">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center border-2 border-gold bg-ink font-pixel text-[8px] text-gold">90</span>
                <div>
                  <div className="font-pixel text-[8px] uppercase tracking-wider text-paper">Kanal 90</div>
                  <div className="font-crt text-sm leading-none text-paper/55">Ana Haber • {card.title}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-crt text-sm leading-none text-paper/55">Soru</span>
                <div className="flex gap-1">
                  {card.steps.map((_, index) => {
                    const answer = myResponses[index];
                    const bubble = answer ? BUBBLE_TYPES[answer.type] : null;
                    const current = !done && canAnswer && index === stepIndex;
                    return (
                      <span
                        key={index}
                        className={`h-4 w-8 border-2 border-ink ${bubble ? '' : current ? 'animate-blink bg-gold' : 'bg-paper/15'}`}
                        style={bubble ? { backgroundColor: bubble.color } : undefined}
                        title={`${index + 1}. soru${bubble ? ` — ${bubble.label}` : current ? ' — sırada' : ''}`}
                      />
                    );
                  })}
                </div>
                <span className="hidden font-pixel text-[7px] uppercase tracking-wider text-[#8fd0c9] sm:inline">Sinyal güçlü</span>
              </div>
            </div>
          </section>

          {/* CEVAP PANELİ */}
          <section className="dark-panel flex flex-col bg-[#0f1922]/95 p-3 sm:p-4" aria-label="Röportaj cevapları">
            <div className="flex items-start justify-between gap-3 border-b border-paper/15 pb-3">
              <div>
                <div className="font-pixel text-[8px] uppercase tracking-[0.14em] text-gold">
                  {done ? (confidential ? 'ANONİM RAPOR HAZIR' : 'YAYIN TAMAMLANDI') : waitingForOthers && !canAnswer ? 'GİZLİ YANITIN KAYDEDİLDİ' : `SORU ${stepIndex + 1} / ${totalSteps}`}
                </div>
                <h2 className="mt-1.5 font-serif text-[26px] font-black leading-none text-paper sm:text-[30px]">
                  {done
                    ? (confidential ? 'Toplam etki raporu yayımlandı' : 'Bant hazır, gazeteler yarın yazacak')
                    : waitingForOthers && !canAnswer
                      ? 'Diğer konuklar sırada'
                      : 'Nasıl cevap vereceksin?'}
                </h2>
              </div>
              <span className="hidden shrink-0 items-center gap-1.5 border-2 border-paper/25 px-2 py-1 font-pixel text-[7px] uppercase leading-none text-paper/70 sm:inline-flex">
                <Radio size={11} className="text-[#ff8b7e]" aria-hidden="true" /> Baskı {done ? 'bitti' : 'yükseliyor'}
              </span>
            </div>

            {canAnswer && !done && (
              <p className="mt-2 text-xs leading-snug text-paper/60">
                Bir <strong className="font-semibold text-paper/90">balon tipi</strong> seç: Sadakat, Fake Muhalefet ya da Kaçamak / Popülist. Her cevap
                anında göstergelere işlenir; üç soru sonunda bant yayına girer.{' '}
                <span className="whitespace-nowrap font-crt text-sm text-paper/45">Klavye: A / B / C</span>
              </p>
            )}
            {confidential && canAnswer && !done && (
              <p className="mt-2 border border-gold/35 bg-black/25 px-2.5 py-1.5 text-[11px] leading-snug text-paper/65">
                Bu ekran sana özel. Yanıtların diğer bakanlardan gizli tutulur; yıl sonu raporunda yalnızca toplam etki görünür.
              </p>
            )}

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-2 border-paper/10 bg-black/25 px-2.5 py-2">
              <span className="mr-1 font-pixel text-[7px] uppercase tracking-wider text-paper/45">
                {confidential ? 'Gizli Kayıtların (sadece sende)' : 'Yayın Defteri'}
              </span>
              {hasTotals ? (
                <EffectChips effects={activeTotals.effects} baraj={activeTotals.baraj} capital={activeTotals.capital} compact />
              ) : (
                <span className="font-crt text-base leading-none text-paper/40">Henüz kayıt yok — ilk soru masada.</span>
              )}
              <span className="ml-auto inline-flex items-center gap-1 font-crt text-sm leading-none text-paper/45">
                <Sparkles size={11} className="text-gold" aria-hidden="true" /> {confidential && !done ? 'Kişisel önizleme' : 'Anlık etki'}
              </span>
            </div>

            {canAnswer && !done ? (
              <>
                <div className="mt-3 space-y-2.5">
                  {BUBBLE_ORDER.map((type, index) => {
                    const bubble = BUBBLE_TYPES[type];
                    const response = stepData.responses[type];
                    return (
                      <article
                        key={type}
                        className="relative border-[3px] border-ink p-3 shadow-[3px_3px_0_rgba(0,0,0,0.45)]"
                        style={{ backgroundColor: bubble.bg, color: bubble.ink }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-1 font-pixel text-[7px] uppercase leading-none tracking-wider text-white" style={{ backgroundColor: bubble.color }}>
                              {bubble.label}
                            </span>
                            <span className="font-crt text-base leading-none opacity-65">{bubble.short}</span>
                          </div>
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center border-[3px] border-ink bg-ink font-pixel text-[9px] text-gold">{LETTERS[index]}</span>
                        </div>
                        <p className="mt-2 font-elite text-[15px] leading-snug">“{response.quote}”</p>
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-ink/20 pt-2">
                          <EffectChips effects={response.effects} baraj={response.baraj} capital={response.capital} compact />
                          <button
                            type="button"
                            onClick={() => onAnswer(type)}
                            className="btn-pixel shrink-0 !py-2 !text-[9px] !text-white"
                            style={{ backgroundColor: bubble.color, borderColor: '#17130f', boxShadow: '3px 3px 0 #17130f' }}
                          >
                            Bu Balonu Seç
                            <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center border border-white/50 px-1 font-pixel text-[7px]">{LETTERS[index]}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
                <div className="mt-3 border-t border-paper/10 pt-2 text-center font-crt text-sm leading-none text-paper/40">
                  {bubbleDualityHint(lastAnswer)}
                </div>
              </>
            ) : waitingForOthers ? (
              <div className="mt-3 flex flex-1 flex-col">
                <div className="border-[3px] border-ink bg-paper p-3.5 text-ink shadow-pixelSm">
                  <div className="kicker">Gizli Yanıtlar • {card.title}</div>
                  <p className="mt-2 text-[13px] leading-snug text-ink/75">
                    {myResponses.length > 0
                      ? 'Kendi yanıtların kaydedildi. Diğer oyuncuların yanıtları yıl sonuna kadar gizli kalacak.'
                      : 'Bu röportajda aktif bir koltuğun yok; diğer katılımcıların yanıtları bekleniyor.'}
                  </p>
                  {myResponses.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {myResponses.map((answer, index) => {
                        const bubble = BUBBLE_TYPES[answer.type];
                        return (
                          <div key={answer.step} className="flex items-start gap-2">
                            <span
                              className="mt-0.5 shrink-0 px-1.5 py-0.5 font-pixel text-[6px] uppercase leading-none tracking-wider text-white"
                              style={{ backgroundColor: bubble.color }}
                            >
                              {index + 1}. {bubble.label}
                            </span>
                            <span className="font-elite text-[13px] leading-snug text-ink/80">“{answer.quote}”</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <div className="mt-3 border-t-2 border-dashed border-ink/25 pt-2.5">
                    <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/50">Katılımcı İlerlemesi</div>
                    <div className="mt-1.5 grid gap-1 sm:grid-cols-2">
                      {(view?.participants ?? []).map((p) => (
                        <div key={p.playerId} className="flex items-center justify-between gap-2 border border-ink/15 bg-white/50 px-2 py-1 font-crt text-sm leading-none">
                          <span className="truncate">
                            {p.name}
                            {p.playerId === localPlayerId ? ' (Sen)' : ''}
                          </span>
                          <span className={p.completed ? 'text-[#2f5b2b]' : 'text-ink/50'}>
                            {p.completed ? 'Tamamlandı' : `${p.answeredCount}/${totalSteps}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-3 border-2 border-dashed border-paper/20 bg-black/25 px-3 py-2 text-xs leading-snug text-paper/65">
                  Yanıtlar diğer oyuncu ekranlarından gizli. Tüm katılımcılar bitirince yalnızca toplam makro ve anket etkileri anonim
                  rapor olarak yayımlanır.
                </div>
              </div>
            ) : (
              <div className="mt-3 flex flex-1 flex-col">
                <div className="border-[3px] border-ink bg-paper p-3.5 text-ink shadow-pixelSm">
                  <div className="kicker">{confidential ? 'Anonim Etki Raporu' : 'Yayın Özeti'} • {card.title}</div>
                  {confidential && (
                    <p className="mt-1.5 text-[11px] leading-snug text-ink/65">{view?.instructions}</p>
                  )}
                  {myResponses.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {myResponses.map((answer, index) => {
                        const bubble = BUBBLE_TYPES[answer.type];
                        return (
                          <div key={answer.step} className="flex items-start gap-2">
                            <span
                              className="mt-0.5 shrink-0 px-1.5 py-0.5 font-pixel text-[6px] uppercase leading-none tracking-wider text-white"
                              style={{ backgroundColor: bubble.color }}
                            >
                              {index + 1}. {bubble.label}
                            </span>
                            <span className="font-elite text-[13px] leading-snug text-ink/80">“{answer.quote}”</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <div className="mt-3 border-t-2 border-dashed border-ink/25 pt-2.5">
                    <div className="mb-1.5 font-pixel text-[7px] uppercase tracking-wider text-ink/50">
                      {confidential ? 'Toplam Anonim Etki' : 'Toplam'}
                    </div>
                    <EffectChips effects={activeTotals.effects} baraj={activeTotals.baraj} capital={activeTotals.capital} compact />
                  </div>
                  {confidential && view?.anonymousReport?.perQuestion?.length > 0 && (
                    <div className="mt-3 border-t-2 border-dashed border-ink/25 pt-2.5">
                      <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/50">Soru Bazında Toplam (Anonim)</div>
                      <div className="mt-1.5 grid gap-1 sm:grid-cols-3">
                        {view.anonymousReport.perQuestion.map((row) => (
                          <div key={row.step} className="border border-ink/15 bg-white/50 px-2 py-1.5">
                            <div className="font-pixel text-[6px] uppercase tracking-wider text-ink/45">
                              Soru {row.step} • {row.answerCount} cevap
                            </div>
                            <div className="mt-1 font-crt text-sm leading-tight text-ink/70">
                              {formatInlineEffects(row.effects, row.baraj) || 'Etkisiz'}
                            </div>
                          </div>
                        ))}
                      </div>
                      <p className="mt-2 text-[11px] italic leading-snug text-ink/55">
                        Hangi bakanın hangi cevabı hangi etkiyi yarattığı açıklanmaz.
                      </p>
                    </div>
                  )}
                </div>
                <div className="mt-3 border-2 border-dashed border-paper/20 bg-black/25 px-3 py-2 text-xs leading-snug text-paper/65">
                  Sırada <strong className="text-paper/90">Yıl Sonu Gazetesi</strong> var: 8 göstergedeki sayısal değişim, baş manşet ve ekonomiye göre
                  yıl sonu rüzgârı.
                </div>
                <button type="button" onClick={onPublish} className="btn-pixel btn-gold mt-auto w-full !py-3">
                  Yıl Sonu Gazetesi’ne Geç <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            )}
          </section>
        </div>

        {/* ALT BANT + BREAKING NEWS TICKER */}
        <div className="sticky bottom-0 z-30 -mx-2.5 mt-3 sm:-mx-4 lg:-mx-5">
          <div className="grid grid-cols-[auto_1fr] border-t-[3px] border-ink bg-paper text-ink sm:grid-cols-[auto_1fr_auto]">
            <div className="flex items-center bg-brick px-3 py-2 font-pixel text-[9px] uppercase tracking-wider text-paper">Son Dakika</div>
            <div className="flex min-w-0 items-center gap-2 px-3 py-1.5">
              <span className="hidden shrink-0 font-pixel text-[7px] uppercase tracking-wider text-brick md:inline">Kanal 90 Ana Haber</span>
              <span className="truncate font-news text-xl font-bold uppercase leading-none tracking-wide">{card.chyron}</span>
            </div>
            <div className="hidden items-center bg-ink px-3 font-pixel text-[9px] uppercase tracking-wider text-gold sm:flex">Kanal 90</div>
          </div>
          <Ticker items={tickerItems} label="BREAKING NEWS" tone="red" slow />
        </div>
      </div>
    </div>
  );
}

function bubbleDualityHint(lastAnswer) {
  if (!lastAnswer) return 'İlk soru: Sunucu seni köşeye sıkıştırmadan önce balonunu seç.';
  const map = {
    loyalty: 'Sadakat balonu kaydedildi. Sunucu bir sonraki soruyla baskıyı artırıyor.',
    fakeOpposition: 'Fake Muhalefet balonu kaydedildi. Kamera seni izlemeye devam ediyor.',
    populist: 'Kaçamak / Popülist balon kaydedildi. Sunucu bu kez daha somut soracak.',
  };
  return map[lastAnswer.type] ?? '';
}
