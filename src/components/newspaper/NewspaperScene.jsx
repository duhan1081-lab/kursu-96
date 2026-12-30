import { ArrowRight, Landmark, Minus, Newspaper, TrendingDown, TrendingUp, Wind } from 'lucide-react';
import { COUNTRY_MAP } from '../../data/countries';
import { INDICATORS, formatDelta, formatIndicatorValue, isImprovement } from '../../data/indicators';
import { SEAT_MAP } from '../../data/seats';
import { getPlayer } from '../../game/engine';
import Flag from '../ui/Flag';
import PixelAvatar from '../ui/PixelAvatar';
import { PowerMeter, formatBarajDelta } from '../ui/PowerMeter';
import TipText from '../ui/TipText';

function photoCaption(paper, guest, guestSeat) {
  if (guest && guestSeat) return `${guest.name} • ${guestSeat.title}`;
  return paper.interview?.cardTitle ?? 'Meclis kürsüsü';
}

export default function NewspaperScene({ game, onAdvance }) {
  const paper = game.newspaper;
  if (!paper) return null;
  const country = COUNTRY_MAP[game.countryId];
  const isLastYear = game.year >= game.termYears;
  const guest = paper.interview?.guestId ? getPlayer(game, paper.interview.guestId) : null;
  const guestSeat = guest ? SEAT_MAP[guest.primarySeatId] : null;
  const photoAvatar = guestSeat?.avatar ?? 'president';
  const drift = paper.drift ?? { baraj: 0, notes: [] };
  const beforeDrift = paper.powerBeforeDrift ?? Math.round((paper.powerThreshold - drift.baraj) * 10) / 10;
  const preDriftDelta = Math.round((beforeDrift - paper.powerStart) * 10) / 10;
  const previousEditions = (game.history ?? []).filter((entry) => entry.year < paper.year).slice(-3).reverse();
  const driftTone = drift.baraj > 0 ? 'text-[#9bd493]' : drift.baraj < 0 ? 'text-[#ff9d91]' : 'text-paper/75';

  return (
    <div className="scene-enter relative min-h-[100svh] overflow-hidden bg-[#100d0a] pb-8 text-paper">
      {/* Arşiv odası / masa arka planı */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(214,162,61,0.24),transparent_45%),radial-gradient(circle_at_8%_80%,rgba(191,47,36,0.18),transparent_38%),linear-gradient(180deg,#1a1410_0%,#0c0907_100%)]" />
        <div className="halftone-light absolute inset-0 opacity-[0.07]" />
        <div className="absolute left-1/2 top-1/2 h-[92%] w-[96%] max-w-[1400px] -translate-x-1/2 -translate-y-1/2 rotate-[-1.2deg] border-[3px] border-paper/10" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1300px] px-3 pb-4 pt-[108px] sm:px-5 sm:pt-[112px] lg:pt-[76px]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 border-2 border-gold/70 bg-ink/90 px-3 py-1.5 font-pixel text-[8px] uppercase tracking-[0.14em] text-gold shadow-pixelSm">
            <Newspaper size={13} aria-hidden="true" /> Yıl Sonu Gazetesi • {paper.year}. Yıl
          </div>
          <div className="font-crt text-base leading-none text-paper/60 sm:text-lg">
            Baskı: {country.capital} • {country.newspaper} • 1996 Yayın Dönemi
          </div>
        </div>

        {/* GAZETE SAYFASI */}
        <article className="newspaper-sheet relative mx-auto w-full px-3.5 py-4 sm:px-7 sm:py-6 lg:px-10 lg:py-7">
          {/* Üst bant */}
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b-2 border-ink pb-1.5 font-news text-[13px] font-bold uppercase tracking-[0.14em] text-ink/80 sm:text-sm">
            <span>KÜRSÜ ’96 • Yıl Sonu Özel Sayısı</span>
            <span className="hidden md:inline">Fiyatı: 1 Siyasi Sermaye</span>
            <span>
              {country.capital} • {paper.year}. Yasama Yılı
            </span>
          </div>

          {/* Manşet / künye */}
          <header className="flex flex-col items-center py-3 sm:py-4">
            <div className="flex w-full items-center justify-center gap-2.5 sm:gap-4">
              <div className="hidden w-14 shrink-0 -rotate-2 border-2 border-ink shadow-pixelSm sm:block lg:w-16">
                <Flag code={country.flag} title={`${country.name} bayrağı`} />
              </div>
              <h1 className="text-center font-serif text-[30px] font-black uppercase leading-[0.86] tracking-[-0.025em] text-ink sm:text-[52px] lg:text-[70px]">
                {country.newspaper}
              </h1>
              <div className="hidden w-14 shrink-0 rotate-2 border-2 border-ink shadow-pixelSm sm:block lg:w-16">
                <Flag code={country.flag} title={`${country.name} bayrağı`} />
              </div>
            </div>
            <div className="mt-2.5 w-full border-y-[3px] border-double border-ink py-1 text-center font-news text-xs font-bold uppercase tracking-[0.26em] text-ink/75 sm:text-sm">
              Hakikati Arayan Yıl Sonu Gazetesi • {paper.directiveTitle ? `Direktif: ${paper.directiveTitle}` : country.name}
            </div>
          </header>

          {/* Manşet bloğu + fotoğraf */}
          <div className="grid gap-4 border-b-2 border-ink pb-4 lg:grid-cols-12 lg:gap-6 lg:pb-5">
            <div className="flex flex-col lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2 font-news text-base font-bold uppercase tracking-[0.12em] text-brick">
                <span className="inline-block h-2 w-2 bg-brick" aria-hidden="true" />
                {paper.year}. Yılın Bilançosu
                <span className="text-ink/40">•</span>
                <span className="text-ink/60">Özel Haber</span>
              </div>
              <h2 className="mt-2 font-serif text-[36px] font-black uppercase leading-[0.9] tracking-[-0.02em] text-ink sm:text-[54px] xl:text-[64px]">
                {paper.headline}
              </h2>
              <p className="mt-3 border-l-4 border-brick pl-3 font-elite text-[17px] leading-snug text-ink/85 sm:text-xl">{paper.subhead}</p>

              {(paper.editorial?.line || paper.legacy?.topCareer) && (
                <div className="mt-3 border-2 border-ink/15 bg-paper/70 p-2">
                  {paper.editorial?.line && <p className="font-typewriter text-[13px] leading-snug text-ink/80">Editoryal: {paper.editorial.line}</p>}
                  {paper.legacy?.topCareer && <p className="mt-1 font-pixel text-[7px] uppercase tracking-wider text-muted">D?nemin y?kseleni: {paper.legacy.topCareer.name} ? {paper.legacy.topCareer.title}</p>}
                </div>
              )}

              {Array.isArray(paper.personalGoals) && paper.personalGoals.length > 0 && (
                <div className="mt-3 border-2 border-ink/15 bg-white/60 p-2">
                  <p className="font-pixel text-[7px] uppercase tracking-wider text-muted">Ki?isel Hedefler</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {paper.personalGoals.map((g) => (
                      <span key={g.playerId} className={`border px-2 py-1 font-body text-[12px] ${g.completed ? 'border-green-700/40 bg-green-100 text-green-900' : 'border-ink/20 bg-paper text-ink/75'}`}>
                        {g.title}: {g.completed ? 'Tamamland?' : `%${g.progress}`}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(paper.eventHistory) && paper.eventHistory.length > 0 && (
                <div className="mt-3 border-2 border-ink/15 bg-white/60 p-2">
                  <p className="font-pixel text-[7px] uppercase tracking-wider text-muted">Y?l?n Olaylar?</p>
                  <div className="mt-1 space-y-1">
                    {paper.eventHistory.slice(-4).map((ev, i) => (
                      <p key={ev.id || i} className="font-body text-[12px] text-ink/80">?{ev.quarter}: {ev.title} ? {ev.label}</p>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-auto grid gap-2 pt-4 sm:grid-cols-3">
                <div className="border-2 border-ink bg-white/35 px-2.5 py-2">
                  <div className="font-news text-xs font-bold uppercase tracking-wider text-ink/55">En Güçlü Kalem</div>
                  <div className="mt-0.5 font-news text-lg font-bold uppercase leading-tight text-ink">
                    {paper.bestKey ? (
                      <TipText text={INDICATORS.find((item) => item.key === paper.bestKey)?.short ?? paper.bestKey} />
                    ) : (
                      'Yatay Seyir'
                    )}
                  </div>
                  <div className="font-crt text-base leading-none text-[#2f5b2b]">
                    {paper.bestKey ? formatDelta(paper.bestKey, paper.deltas[paper.bestKey]) : 'Değişim yok'}
                  </div>
                </div>
                <div className="border-2 border-ink bg-white/35 px-2.5 py-2">
                  <div className="font-news text-xs font-bold uppercase tracking-wider text-ink/55">En Zayıf Kalem</div>
                  <div className="mt-0.5 font-news text-lg font-bold uppercase leading-tight text-ink">
                    {paper.worstKey ? (
                      <TipText text={INDICATORS.find((item) => item.key === paper.worstKey)?.short ?? paper.worstKey} />
                    ) : (
                      'Yatay Seyir'
                    )}
                  </div>
                  <div className="font-crt text-base leading-none text-brick">
                    {paper.worstKey ? formatDelta(paper.worstKey, paper.deltas[paper.worstKey]) : 'Değişim yok'}
                  </div>
                </div>
                <div className="bg-ink px-2.5 py-2 text-paper">
                  <div className="font-news text-xs font-bold uppercase tracking-wider text-gold">İktidar Barajı</div>
                  <div className="mt-0.5 font-serif text-3xl font-black leading-none text-paper">{Math.round(paper.powerThreshold)}</div>
                  <div className="font-crt text-base leading-none text-paper/60">
                    Yıl içi {formatBarajDelta(paper.powerDelta)} • Rüzgâr {formatBarajDelta(drift.baraj)}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col lg:col-span-4">
              {/* Halftone fotoğraf çerçevesi */}
              <figure className="border-[3px] border-ink bg-[#c9b893] p-2 shadow-[5px_5px_0_rgba(23,19,15,0.22)]">
                <div className="relative overflow-hidden border-2 border-ink bg-[#b9a682]">
                  <div className="halftone absolute inset-0 opacity-50" aria-hidden="true" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,248,230,0.55),transparent_58%)]" aria-hidden="true" />
                  <div className="relative flex h-[190px] items-end justify-center pt-5 sm:h-[240px]">
                    <PixelAvatar variant={photoAvatar} size={148} framed={false} title={photoCaption(paper, guest, guestSeat)} className="drop-shadow-[5px_5px_0_rgba(23,19,15,0.35)] sm:hidden" />
                    <PixelAvatar variant={photoAvatar} size={194} framed={false} title={photoCaption(paper, guest, guestSeat)} className="hidden drop-shadow-[6px_6px_0_rgba(23,19,15,0.35)] sm:block" />
                  </div>
                  <div className="absolute left-2 top-2 border-2 border-ink bg-[#efe5cf]/90 px-1.5 py-0.5 font-news text-[10px] font-bold uppercase tracking-widest text-ink">
                    Kanal 90 • Arşiv
                  </div>
                </div>
                <figcaption className="mt-1.5 flex items-start justify-between gap-2 font-news text-sm font-bold uppercase leading-tight text-ink/80">
                  <span>{photoCaption(paper, guest, guestSeat)}</span>
                  <span className="shrink-0 font-crt text-sm font-normal normal-case tracking-normal text-ink/55">{paper.interview?.cardTitle}</span>
                </figcaption>
              </figure>

              {paper.pullQuote ? (
                <blockquote className="mt-4 border-y-[3px] border-ink px-1 py-3">
                  <p className="font-serif text-lg font-bold italic leading-snug text-ink sm:text-xl">{paper.pullQuote.text}</p>
                  <footer className="mt-2 font-news text-sm font-bold uppercase tracking-wider text-ink/65">— {paper.pullQuote.who}</footer>
                </blockquote>
              ) : (
                <p className="mt-4 border-y-[3px] border-ink px-1 py-3 font-elite text-base leading-snug text-ink/75">
                  Bu sayıda röportaj kaydı yok; kürsünün yankısı Meclis kulislerinden geldi.
                </p>
              )}
            </div>
          </div>

          {/* Üç sütunlu haber metni */}
          <div className="grid gap-4 border-b-2 border-ink py-4 sm:gap-5 md:grid-cols-3">
            {paper.columns.map((column, index) => (
              <section key={column.title} className="relative md:border-l-2 md:border-dashed md:border-ink/20 md:first:border-l-0 md:first:pl-0 md:[&:not(:first-child)]:pl-4">
                <h3 className="flex items-center gap-2 font-news text-xl font-extrabold uppercase leading-none tracking-wide text-brick">
                  <span className="inline-block h-2.5 w-2.5 bg-ink" aria-hidden="true" />
                  {column.title}
                </h3>
                <p className={`mt-2 text-[14px] leading-relaxed text-ink/85 ${index === 0 ? 'drop-cap' : ''}`}>
                  <TipText text={column.text} />
                </p>
              </section>
            ))}
          </div>

          {/* Göstergeler + Baraj / Rüzgâr */}
          <div className="grid gap-5 pt-4 lg:grid-cols-12 lg:gap-6">
            <section className="lg:col-span-7" aria-label="8 gösterge tablosu">
              <div className="flex items-end justify-between gap-2 border-b-[3px] border-ink pb-1.5">
                <h3 className="font-serif text-2xl font-black leading-none text-ink">8 Göstergede Yılın Tablosu</h3>
                <span className="font-crt text-base leading-none text-ink/55">Önce → Sonra</span>
              </div>
              <div className="mt-1.5 divide-y divide-dashed divide-ink/20">
                {INDICATORS.map((meta) => {
                  const before = paper.before?.[meta.key] ?? 0;
                  const after = paper.indicators[meta.key];
                  const delta = paper.deltas?.[meta.key] ?? Math.round((after - before) * 10) / 10;
                  const good = isImprovement(meta.key, delta);
                  const tone =
                    good === null
                      ? 'border-ink/20 bg-white/40 text-ink/50'
                      : good
                        ? 'border-[#3e6b3a] bg-[#e2efd9] text-[#1f431d]'
                        : 'border-[#8e2b23] bg-[#f6ddd6] text-[#6d1c16]';
                  return (
                    <div key={meta.key} className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-x-2 py-1.5 sm:gap-x-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="hidden w-6 text-right font-crt text-base leading-none text-ink/40 sm:inline-block">
                          {String(INDICATORS.indexOf(meta) + 1).padStart(2, '0')}
                        </span>
                        <span className="truncate font-news text-[17px] font-bold uppercase leading-none text-ink">
                          <TipText text={meta.label} />
                        </span>
                      </div>
                      <span className="w-[68px] text-right font-crt text-lg leading-none text-ink/50 sm:w-[82px]">{formatIndicatorValue(meta.key, before)}</span>
                      <Minus size={12} className="text-ink/35" aria-hidden="true" />
                      <div className="flex items-center justify-end gap-2">
                        <span className="w-[68px] text-right font-crt text-xl font-bold leading-none text-ink sm:w-[82px]">{formatIndicatorValue(meta.key, after)}</span>
                        <span className={`inline-flex w-[92px] items-center justify-center gap-1 border px-1.5 py-0.5 font-crt text-sm leading-none sm:w-[102px] ${tone}`}>
                          {good === true && <TrendingUp size={11} aria-hidden="true" />}
                          {good === false && <TrendingDown size={11} aria-hidden="true" />}
                          {formatDelta(meta.key, delta)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="lg:col-span-5" aria-label="İktidar Barajı ve ekonomik rüzgâr">
              <div className="border-[3px] border-ink bg-ink p-3.5 text-paper shadow-[5px_5px_0_rgba(23,19,15,0.28)] sm:p-4">
                <div className="flex items-start justify-between gap-3 border-b border-paper/15 pb-3">
                  <div>
                    <div className="font-pixel text-[8px] uppercase tracking-[0.14em] text-gold">İktidar Barajı</div>
                    <div className="mt-1 font-serif text-2xl font-black leading-none text-paper">Yılın dayanıklılık hesabı</div>
                  </div>
                  <Wind size={22} className="shrink-0 text-gold" aria-hidden="true" />
                </div>
                <PowerMeter value={paper.powerThreshold} dark className="mt-3" />
                <div className="mt-3 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-1.5 text-center">
                  <div className="border border-paper/20 bg-black/30 px-1 py-2">
                    <div className="font-news text-[11px] font-semibold uppercase tracking-wider text-paper/55">Yıl Başı</div>
                    <div className="mt-0.5 font-serif text-2xl font-black leading-none text-paper">{paper.powerStart}</div>
                  </div>
                  <ArrowRight size={13} className="self-center text-paper/35" aria-hidden="true" />
                  <div className="border border-paper/20 bg-black/30 px-1 py-2">
                    <div className="font-news text-[11px] font-semibold uppercase tracking-wider text-paper/55">Rüzgâr Öncesi</div>
                    <div className="mt-0.5 font-serif text-2xl font-black leading-none text-paper">{beforeDrift}</div>
                    <div className={`font-crt text-sm leading-none ${preDriftDelta > 0 ? 'text-[#9bd493]' : preDriftDelta < 0 ? 'text-[#ff9d91]' : 'text-paper/55'}`}>
                      {formatBarajDelta(preDriftDelta)}
                    </div>
                  </div>
                  <ArrowRight size={13} className="self-center text-paper/35" aria-hidden="true" />
                  <div className="border-2 border-gold bg-gold/15 px-1 py-2">
                    <div className="font-news text-[11px] font-semibold uppercase tracking-wider text-gold">Yıl Sonu</div>
                    <div className="mt-0.5 font-serif text-2xl font-black leading-none text-gold">{Math.round(paper.powerThreshold)}</div>
                    <div className={`font-crt text-sm leading-none ${driftTone}`}>Rüzgâr {formatBarajDelta(drift.baraj)}</div>
                  </div>
                </div>
                <div className="mt-3 border-t border-dashed border-paper/20 pt-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[7px] uppercase tracking-wider text-paper/60">Ekonomik Rüzgâr Notları</span>
                    <span className={`border-2 border-paper/20 px-2 py-0.5 font-crt text-sm leading-none ${driftTone}`}>
                      Net {formatBarajDelta(drift.baraj)} Baraj
                    </span>
                  </div>
                  {drift.notes?.length ? (
                    <ul className="mt-1.5 grid gap-1 text-[12px] leading-snug text-paper/75 sm:grid-cols-2">
                      {drift.notes.map((note) => (
                        <li key={note} className="flex items-start gap-1.5">
                          <span className="mt-[5px] h-1.5 w-1.5 shrink-0 bg-gold" aria-hidden="true" />
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1.5 text-[12px] leading-snug text-paper/65">
                      Ekonomik rüzgâr yatay seyretti: Ne sert bir fırtına ne de bahar havası. Barajı yıl içi performans belirledi.
                    </p>
                  )}
                </div>
              </div>
            </section>
          </div>

                    {paper.voterGroups && (
            <div className="mt-4 border-t-2 border-ink pt-3">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h3 className="font-serif text-xl font-black leading-none text-ink">Seçmen Blokları</h3>
                <span className="font-crt text-sm leading-none text-ink/55">İktidar barajı bu tabloya da bakıyor</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
                  { key: 'workers', label: 'İşçiler' },
                  { key: 'business', label: 'İşveren' },
                  { key: 'retirees', label: 'Emekliler' },
                  { key: 'youth', label: 'Gençler' },
                  { key: 'bureaucracy', label: 'Bürokrasi' },
                ].map((g) => {
                  const value = Math.round(paper.voterGroups[g.key] ?? 50);
                  const delta = paper.voterDelta?.groups?.[g.key];
                  const deltaText = delta ? (delta > 0 ? `+${delta}` : `${delta}`) : '';
                  const tone = value < 35 ? 'border-[#8e2b23] bg-[#f6ddd6] text-[#6d1c16]' : value < 50 ? 'border-[#8a6a1e] bg-[#f7ecc5] text-[#5d4510]' : 'border-[#3e6b3a] bg-[#e2efd9] text-[#1f431d]';
                  return (
                    <span key={g.key} className={`inline-flex items-center gap-1.5 border-2 px-2 py-1 font-news text-sm font-bold uppercase leading-none ${tone}`}>
                      <span>{g.label}</span>
                      <span className="font-crt text-base font-normal">{value}</span>
                      {deltaText && <span className="font-crt text-sm font-normal">{deltaText}</span>}
                    </span>
                  );
                })}
              </div>
              {paper.mandateDrift?.notes?.length ? (
                <p className="mt-2 text-[12px] leading-snug text-ink/65">Seçmen etkisi: {paper.mandateDrift.notes.join(' ')}</p>
              ) : null}
            </div>
          )}

          {((paper.brokenPromises && paper.brokenPromises.length > 0) || (paper.budget?.negotiations?.length > 0)) && (
            <div className="mt-4 border-t-2 border-ink pt-3">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h3 className="font-serif text-xl font-black leading-none text-ink">Kulis / Pazarlık Notu</h3>
                <span className="font-crt text-sm leading-none text-ink/55">Bütçe ve oylama sözleri kayda geçti</span>
              </div>
              {paper.brokenPromises && paper.brokenPromises.length > 0 ? (
                <div className="mt-2 grid gap-1.5">
                  {paper.brokenPromises.map((p) => (
                    <div key={p.id} className="border border-[#8e2b23] bg-[#f6ddd6] px-2 py-1.5 text-[12px] leading-snug text-[#6d1c16]">
                      <span className="font-bold">Söz tutulmadı:</span> {p.text}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-[12px] leading-snug text-ink/65">Bu yıl kritik bir pazarlık sözü kırılmadı.</p>
              )}
            </div>
          )}

          {paper.yearEndReveal?.choices?.length > 0 && (
            <div className="mt-4 border-t-2 border-ink pt-3">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h3 className="font-serif text-xl font-black leading-none text-ink">Yıl Sonu Açıklanan Gizli Kayıtlar</h3>
                <span className="font-crt text-sm leading-none text-ink/55">
                  {paper.yearEndReveal.choiceCount} seçim • yıl sonu açıklaması
                </span>
              </div>
              <p className="mt-1 text-[12px] leading-snug text-ink/65">
                Bütçe tahsisi ve çeyrek içi seçimlerde kimin hangi seçeneğe bastığı yıl boyunca gizliydi; yıl sonu özetiyle toplu olarak
                açıklandı.
              </p>
              <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {paper.yearEndReveal.choices.map((choice) => (
                  <div key={choice.id} className="flex items-start justify-between gap-2 border border-ink/15 bg-white/50 px-2 py-1.5 text-[12px] leading-snug">
                    <span className="min-w-0">
                      <strong className="font-semibold">{choice.playerName ?? '—'}</strong>{' '}
                      <span className="text-ink/50">• {SEAT_MAP[choice.seatId]?.short ?? choice.seatId ?? 'Diğer'}</span>
                      <span className="block text-ink/70">
                        {choice.label}
                        {choice.detail ? ` — “${String(choice.detail).slice(0, 90)}”` : ''}
                      </span>
                    </span>
                    <span className="shrink-0 font-crt text-[11px] uppercase text-ink/40">
                      {choice.source === 'budget'
                        ? 'Bütçe'
                        : choice.source === 'policy_text'
                          ? 'Politika'
                          : choice.source === 'quarter_decision'
                            ? 'Çeyrek'
                            : 'Karar'}
                    </span>
                  </div>
                ))}
              </div>
              {paper.ministerMetrics && (
                <div className="mt-3 border-t-2 border-dashed border-ink/20 pt-2.5">
                  <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/50">Bakan Metrikleri (Yıl Sonu)</div>
                  <div className="mt-1.5 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
                    {Object.entries(paper.ministerMetrics).map(([seatId, metrics]) => (
                      <div key={seatId} className="flex items-center justify-between gap-2 border border-ink/15 bg-white/50 px-2 py-1.5 font-crt text-sm leading-none">
                        <span className="font-news font-bold uppercase">{SEAT_MAP[seatId]?.short ?? seatId}</span>
                        <span className="text-ink/70">
                          Sadakat {metrics.loyalty} • Destek {metrics.publicSupport} • Çalışkanlık {metrics.diligence}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {previousEditions.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t-2 border-ink pt-2.5 font-news text-sm font-semibold uppercase tracking-wide text-ink/60">
              <span className="bg-ink px-1.5 py-0.5 text-[11px] font-bold tracking-wider text-gold">Arşiv</span>
              {previousEditions.map((entry) => (
                <span key={entry.year} className="inline-flex items-center gap-1.5">
                  <span className="font-crt text-base normal-case text-ink/50">{entry.year}. Yıl:</span> “{entry.headline}”
                </span>
              ))}
            </div>
          )}

          <div className="mt-4 flex flex-col items-center justify-between gap-1.5 border-t-[3px] border-double border-ink pt-2.5 text-center font-news text-sm font-semibold uppercase tracking-wider text-ink/55 sm:flex-row sm:text-left">
            <span>{country.newspaper} • {country.capital}</span>
            <span>Haber: Meclis Muhabirleri • Tüm benzerlikler kurgusaldır</span>
          </div>
        </article>

        {/* Alt eylem çubuğu */}
        <div className="mx-auto mt-5 flex max-w-[1300px] flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          <p className="border-l-4 border-gold/70 bg-black/25 px-3 py-2 font-crt text-lg leading-tight text-paper/70 sm:max-w-2xl">
            {isLastYear
              ? `Dönemin son gazetesi matbaadan çıktı. Şimdi sandıklar açılıyor: ${game.termYears} yıllık bilanço Seçim Gecesi’nde oylanacak.`
              : `Bu sayı arşivlendi. ${game.termYears - game.year} yasama yılı daha var; Meclis yeni yıl için toplanacak.`}
          </p>
          <button type="button" onClick={onAdvance} className="btn-pixel btn-gold group shrink-0 !py-3.5 !text-[11px]">
            {isLastYear ? (
              <>
                <Landmark size={17} aria-hidden="true" /> Seçim Gecesi’ne Git
              </>
            ) : (
              <>
                Sonraki Yıl <span className="font-crt text-base normal-case leading-none text-ink/65">({game.year + 1}/{game.termYears})</span>
              </>
            )}
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
