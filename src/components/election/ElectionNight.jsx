import { ArrowRight, BarChart3, Check, Crown, Landmark, PlusCircle, RotateCcw, Sparkles, Star, Trophy, Users, Vote } from 'lucide-react';
import { COUNTRY_MAP } from '../../data/countries';
import { SEAT_MAP } from '../../data/seats';
import { buildElectionHeadline, getActiveKingmaker, getPlayer, getWinner } from '../../game/engine';
import { decline, locative } from '../../utils/turkish';
import Flag from '../ui/Flag';
import PixelAvatar from '../ui/PixelAvatar';
import Ticker from '../ui/Ticker';
import PeriodSummary from '../ui/PeriodSummary';

const STEPS = [
  { key: 'election_ballot', label: 'Sandık Açılışı', short: 'Sandık' },
  { key: 'election_capital', label: 'Siyasi Sermaye', short: 'Sermaye' },
  { key: 'election_kingmaker', label: 'Kral Yapıcı Turu', short: 'Kral' },
  { key: 'election_headline', label: 'Manşet', short: 'Manşet' },
];

function formatNumber(value, digits = 1) {
  return Number(value).toLocaleString('tr-TR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function signed(value, digits = 1) {
  const num = Number(value) || 0;
  if (Math.abs(num) < 0.05) return '±0';
  return `${num > 0 ? '+' : '−'}${Math.abs(num).toFixed(digits)}`;
}

function avatarFor(player) {
  return SEAT_MAP[player?.primarySeatId]?.avatar ?? 'president';
}

function roleFor(player) {
  return SEAT_MAP[player?.primarySeatId]?.short ?? 'Aday';
}

function StageHeader({ phase, country, powerThreshold, kingmakerSkipped = false }) {
  const currentIndex = Math.max(0, STEPS.findIndex((step) => step.key === phase));
  return (
    <header className="mb-4 border-[3px] border-gold/70 bg-[#120c16]/90 shadow-[5px_5px_0_rgba(0,0,0,0.4)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper/15 px-3 py-2.5 sm:px-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center border-[3px] border-ink bg-gold font-pixel text-[10px] text-ink shadow-pixelSm">96</span>
          <div>
            <div className="font-pixel text-[8px] uppercase tracking-[0.16em] text-gold sm:text-[9px]">Seçim Gecesi • {country.name}</div>
            <div className="font-crt text-base leading-none text-paper/60 sm:text-lg">
              {country.capital} • {country.termYears} yıllık dönem bilançosu sandıkta
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-2 border-2 border-paper/20 px-2.5 py-1 font-crt text-base leading-none text-paper/65 sm:inline-flex">
            İktidar Barajı <span className="font-bold text-gold">{Math.round(powerThreshold)}/100</span>
          </span>
        </div>
      </div>
      <ol className="grid grid-cols-4" aria-label="Seçim gecesi aşamaları">
        {STEPS.map((step, index) => {
          const skipped = step.key === 'election_kingmaker' && kingmakerSkipped && !(index === currentIndex);
          const done = index < currentIndex && !skipped;
          const active = index === currentIndex;
          return (
            <li
              key={step.key}
              aria-current={active ? 'step' : undefined}
              aria-label={skipped ? `${step.label} (gerekmedi)` : undefined}
              title={skipped ? 'İlk turda salt çoğunluk sağlandığı için kral yapıcı turu yapılmadı.' : undefined}
              className={`flex min-w-0 items-center gap-1 border-r border-paper/10 px-1.5 py-2 last:border-r-0 sm:gap-2 sm:px-3 ${
                active ? 'bg-gold text-ink' : skipped ? 'bg-black/10 text-paper/30' : done ? 'bg-gold/10 text-gold' : 'bg-black/20 text-paper/40'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center border-2 font-pixel text-[7px] ${
                  active
                    ? 'border-ink bg-ink text-gold'
                    : skipped
                      ? 'border-paper/20 text-paper/35'
                      : done
                        ? 'border-gold/60 text-gold'
                        : 'border-paper/25 text-paper/40'
                }`}
              >
                {skipped ? '–' : done ? <Check size={10} aria-hidden="true" /> : index + 1}
              </span>
              <span className="truncate font-news text-xs font-bold uppercase leading-none tracking-normal sm:text-base sm:tracking-wide">
                <span className="sr-only">{step.label}</span>
                <span aria-hidden="true" className="sm:hidden">{step.short}</span>
                <span aria-hidden="true" className="hidden sm:inline">{step.label}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </header>
  );
}

function ElectionShell({ children, tickerItems }) {
  return (
    <div className="scene-enter relative flex min-h-[100svh] w-full flex-col overflow-hidden bg-[#130c17] text-paper">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(214,162,61,0.22),transparent_42%),radial-gradient(circle_at_12%_30%,rgba(85,40,79,0.6),transparent_45%),radial-gradient(circle_at_88%_70%,rgba(26,41,66,0.75),transparent_45%),linear-gradient(180deg,#191021_0%,#0c0810_100%)]" />
        <div className="halftone-light absolute inset-0 opacity-[0.08]" />
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gold" />
        <div className="absolute -left-24 top-28 h-72 w-72 rotate-12 border-[10px] border-paper/5" />
        <div className="absolute -right-28 bottom-32 h-80 w-80 -rotate-12 border-[10px] border-paper/5" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col px-3 pb-6 pt-[104px] sm:px-5 sm:pt-[108px] lg:pt-[72px]">
          {children}
        </div>
        <Ticker items={tickerItems} label="SEÇİM GECESİ 96" tone="gold" slow />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 1) SANDIK AÇILIŞI                                                          */
/* -------------------------------------------------------------------------- */

function BallotBoxArt() {
  const rays = Array.from({ length: 24 }).map((_, index) => {
    const angle = (Math.PI * 2 * index) / 24;
    return (
      <line
        key={index}
        x1={210 + Math.cos(angle) * 78}
        y1={142 + Math.sin(angle) * 78}
        x2={210 + Math.cos(angle) * 205}
        y2={142 + Math.sin(angle) * 205}
        stroke={index % 2 === 0 ? '#d6a23d' : '#8a3b76'}
        strokeWidth={index % 2 === 0 ? 10 : 6}
        opacity={index % 2 === 0 ? 0.22 : 0.18}
      />
    );
  });
  return (
    <div className="relative mx-auto w-full max-w-[470px]">
      <div className="relative overflow-hidden border-[4px] border-ink bg-[#23122d] p-2.5 shadow-[9px_9px_0_rgba(0,0,0,0.45)]">
        <div className="halftone-light absolute inset-2 opacity-25" aria-hidden="true" />
        <div className="relative border-2 border-gold/60 bg-[#1d0f27]">
          <svg viewBox="0 0 420 370" className="block w-full" shapeRendering="crispEdges" role="img" aria-label="Sandık ve oy pusulası illüstrasyonu">
            <defs>
              <linearGradient id="ballot-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#2f1740" />
                <stop offset="1" stopColor="#140b1b" />
              </linearGradient>
              <linearGradient id="box-front" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#2c446e" />
                <stop offset="1" stopColor="#182844" />
              </linearGradient>
            </defs>
            <rect width="420" height="370" fill="url(#ballot-bg)" />
            {rays}
            <circle cx="210" cy="142" r="84" fill="#3e1c35" stroke="#d6a23d" strokeWidth="5" />
            <circle cx="210" cy="142" r="65" fill="none" stroke="#8f4b88" strokeWidth="3" strokeDasharray="8 7" />

            {/* Arka plan yıldızları */}
            {[
              [54, 70, 7],
              [356, 86, 9],
              [92, 236, 5],
              [338, 224, 6],
              [42, 170, 4],
              [380, 154, 4],
            ].map(([x, y, r], i) => (
              <polygon
                key={i}
                points={Array.from({ length: 10 })
                  .map((_, p) => {
                    const rad = p % 2 === 0 ? r : r * 0.42;
                    const a = (Math.PI / 5) * p - Math.PI / 2;
                    return `${(x + Math.cos(a) * rad).toFixed(1)},${(y + Math.sin(a) * rad).toFixed(1)}`;
                  })
                  .join(' ')}
                fill={i % 2 === 0 ? '#edc15a' : '#f2e6cd'}
                opacity="0.75"
              />
            ))}

            {/* Oy pusulası ve zarf */}
            <g transform="rotate(-8 210 92)">
              <rect x="156" y="26" width="104" height="86" fill="#17130f" transform="translate(5 6)" />
              <rect x="156" y="26" width="104" height="86" fill="#f2e6cd" stroke="#17130f" strokeWidth="4" />
              <rect x="166" y="38" width="56" height="6" fill="#bf2f24" />
              <rect x="166" y="52" width="82" height="4" fill="#17130f" opacity="0.55" />
              <rect x="166" y="62" width="72" height="4" fill="#17130f" opacity="0.45" />
              <rect x="166" y="72" width="80" height="4" fill="#17130f" opacity="0.45" />
              <circle cx="238" cy="90" r="13" fill="#bf2f24" stroke="#17130f" strokeWidth="3" />
              <polygon
                points={Array.from({ length: 10 })
                  .map((_, p) => {
                    const rad = p % 2 === 0 ? 8 : 3.4;
                    const a = (Math.PI / 5) * p - Math.PI / 2;
                    return `${(238 + Math.cos(a) * rad).toFixed(1)},${(90 + Math.sin(a) * rad).toFixed(1)}`;
                  })
                  .join(' ')}
                fill="#edc15a"
              />
            </g>
            <rect x="190" y="112" width="42" height="58" fill="#f2e6cd" stroke="#17130f" strokeWidth="3" />
            <rect x="198" y="124" width="26" height="4" fill="#17130f" opacity="0.4" />
            <rect x="198" y="134" width="20" height="4" fill="#17130f" opacity="0.35" />

            {/* Sandık gövdesi */}
            <ellipse cx="210" cy="330" rx="138" ry="20" fill="#07040a" opacity="0.7" />
            <rect x="112" y="156" width="196" height="164" fill="#101b31" stroke="#17130f" strokeWidth="5" />
            <rect x="120" y="164" width="180" height="148" fill="url(#box-front)" stroke="#0c1528" strokeWidth="3" />
            <rect x="120" y="164" width="18" height="148" fill="#0f1c33" opacity="0.75" />
            <rect x="282" y="164" width="18" height="148" fill="#3a598a" opacity="0.35" />
            {/* Kapak */}
            <rect x="100" y="142" width="220" height="26" fill="#d6a23d" stroke="#17130f" strokeWidth="5" />
            <rect x="108" y="146" width="204" height="6" fill="#f1d58f" opacity="0.65" />
            <rect x="158" y="150" width="104" height="10" fill="#17130f" />
            {/* Ön panel süsü */}
            <rect x="144" y="188" width="132" height="3" fill="#edc15a" opacity="0.65" />
            <circle cx="210" cy="246" r="40" fill="#6b1d35" stroke="#edc15a" strokeWidth="5" />
            <circle cx="210" cy="246" r="31" fill="#8f2547" stroke="#d6a23d" strokeWidth="3" />
            <polygon
              points={Array.from({ length: 10 })
                .map((_, p) => {
                  const rad = p % 2 === 0 ? 22 : 9.5;
                  const a = (Math.PI / 5) * p - Math.PI / 2;
                  return `${(210 + Math.cos(a) * rad).toFixed(1)},${(246 + Math.sin(a) * rad).toFixed(1)}`;
                })
                .join(' ')}
              fill="#edc15a"
            />
            <rect x="144" y="298" width="132" height="4" fill="#edc15a" opacity="0.45" />
            <text x="210" y="336" textAnchor="middle" fontFamily="'Press Start 2P', monospace" fontSize="11" fill="#edc15a">
              SANDIK 1996
            </text>
            {/* Yerdeki zarflar */}
            <g transform="rotate(-14 80 334)">
              <rect x="43" y="316" width="72" height="46" fill="#f2e6cd" stroke="#17130f" strokeWidth="4" />
              <path d="M48 324 L79 346 L114 322" fill="none" stroke="#bf2f24" strokeWidth="4" />
            </g>
            <g transform="rotate(11 350 338)">
              <rect x="314" y="320" width="70" height="42" fill="#e9dfc9" stroke="#17130f" strokeWidth="4" />
              <circle cx="349" cy="341" r="9" fill="#d6a23d" stroke="#17130f" strokeWidth="3" />
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.18)_0px,rgba(0,0,0,0.18)_1px,transparent_1px,transparent_4px)] opacity-60" />
        </div>
      </div>
    </div>
  );
}

function BallotView({ game, onOpenBallot }) {
  const country = COUNTRY_MAP[game.countryId];
  const president = getPlayer(game, game.seats.president);
  return (
    <div className="grid flex-1 items-center gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-8">
      <section className="dark-panel bg-[#160e1e]/90 p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 border-2 border-gold bg-ink px-2.5 py-1 font-pixel text-[8px] uppercase tracking-wider text-gold">
            <Landmark size={12} aria-hidden="true" /> Seçim Gecesi • 1. Aşama
          </span>
          <span className="inline-flex items-center gap-1.5 border-2 border-paper/25 px-2.5 py-1 font-crt text-base leading-none text-paper/65">
            <Flag code={country.flag} className="w-6" title={`${country.name} bayrağı`} /> {country.name} • {game.year}. yıl kapanışı
          </span>
        </div>
        <h1 className="mt-4 font-serif text-4xl font-black leading-[0.92] text-paper sm:text-6xl">
          Sandıklar kapandı.
          <br />
          <span className="text-gold">Sıra sizde.</span>
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-paper/75 sm:text-[15px]">
          {locative(country.capital)} {game.termYears} yıllık yasama dönemi sona erdi. Sandık görevlileri mühürlü zarfları masaya dizdi. Şimdi{' '}
          <strong className="font-semibold text-gold">Siyasi Sermaye skorları</strong> açıklanacak; ilk turda salt çoğunluk çıkmazsa kral yapıcılar
          devreye girecek.
        </p>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-pixel text-[8px] uppercase tracking-wider text-paper/55">Sandıktaki Adaylar</span>
            <span className="font-crt text-base leading-none text-paper/45">{game.players.length} oyuncu • {game.powerThreshold > 0 ? `Baraj ${Math.round(game.powerThreshold)}/100` : 'Baraj 0'}</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {game.players.map((player) => {
              const isPresident = player.id === president?.id;
              return (
                <div key={player.id} className="flex items-center gap-2.5 border-2 border-paper/15 bg-black/25 p-2">
                  <PixelAvatar variant={avatarFor(player)} size={40} framed={false} title={player.name} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-serif text-lg font-black leading-none text-paper">{player.name}</span>
                      {isPresident && <Crown size={12} className="shrink-0 text-gold" aria-label="Cumhurbaşkanı" />}
                    </div>
                    <div className="mt-0.5 truncate font-news text-sm font-semibold uppercase leading-none text-paper/55">
                      {player.seatIds.map((id) => SEAT_MAP[id]?.short ?? id).join(' + ')}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-pixel text-[7px] uppercase text-paper/40">Sermaye</div>
                    <div className="font-crt text-xl font-bold leading-none text-gold">{player.politicalCapital}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t-2 border-dashed border-paper/15 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-crt text-base leading-tight text-paper/55">
            Oylar sayılmaya hazır. Sandığı açtığınızda skorlar ve sandık payları hesaplanır.
          </p>
          <button type="button" onClick={onOpenBallot} className="btn-pixel btn-gold group shrink-0 !py-3.5 !text-[12px]">
            <Vote size={17} aria-hidden="true" /> Sandıkları Aç <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </button>
        </div>
      </section>

      <section className="flex flex-col items-center justify-center">
        <BallotBoxArt />
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-paper px-2.5 py-1 font-pixel text-[7px] uppercase tracking-wider text-ink shadow-pixelSm">
            <span className="h-2 w-2 animate-blink bg-onair" aria-hidden="true" /> Canlı Yayın
          </span>
          <span className="border-2 border-gold/60 bg-ink px-2.5 py-1 font-pixel text-[7px] uppercase tracking-wider text-gold">Kanal 90 • Seçim Özel</span>
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2) SİYASİ SERMAYE SKORLARI                                                 */
/* -------------------------------------------------------------------------- */

function ScoreRow({ item, game, isFinalist, isOutright }) {
  const player = getPlayer(game, item.playerId);
  const tone = item.rank === 1 ? 'border-gold bg-gold/15' : isFinalist ? 'border-paper/60 bg-[#1c1322]/90' : 'border-paper/20 bg-[#160e1e]/80';
  return (
    <article className={`relative border-[3px] p-3 shadow-[4px_4px_0_rgba(0,0,0,0.35)] sm:p-3.5 ${tone}`}>
      <div className="flex items-start gap-2.5 sm:gap-3.5">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center border-[3px] border-ink font-pixel text-sm shadow-pixelSm ${
            item.rank === 1 ? 'bg-gold text-ink' : isFinalist ? 'bg-paper text-ink' : 'bg-ink text-gold'
          }`}
        >
          {item.rank}
        </div>
        <PixelAvatar variant={avatarFor(player)} size={54} title={item.name} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="font-serif text-xl font-black leading-none text-paper sm:text-2xl">{item.name}</h3>
            {isOutright && (
              <span className="inline-flex items-center gap-1 border-2 border-ink bg-gold px-1.5 py-0.5 font-pixel text-[6px] uppercase tracking-wider text-ink">
                <Crown size={10} aria-hidden="true" /> Salt Çoğunluk
              </span>
            )}
            {!isOutright && isFinalist && (
              <span className="border-2 border-gold px-1.5 py-0.5 font-pixel text-[6px] uppercase tracking-wider text-gold">Finalist</span>
            )}
          </div>
          <div className="mt-1 font-news text-base font-semibold uppercase leading-none text-paper/60">{item.seatLabel}</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5 font-crt text-sm leading-none">
            <span className="border border-paper/20 bg-black/25 px-1.5 py-1 text-paper/70">Sermaye {item.politicalCapital}</span>
            <span className="border border-paper/20 bg-black/25 px-1.5 py-1 text-paper/70">Uyum {player?.stats.alignmentHits ?? 0}/5</span>
            <span className="border border-paper/20 bg-black/25 px-1.5 py-1 text-paper/70">Röportaj {player?.stats.interviewCount ?? 0}</span>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-pixel text-[7px] uppercase tracking-wider text-paper/45">Skor</div>
          <div className={`font-serif text-3xl font-black leading-none sm:text-4xl ${item.rank === 1 ? 'text-gold' : 'text-paper'}`}>{formatNumber(item.score)}</div>
          <div className="mt-1 font-crt text-lg leading-none text-paper/70">Pay %{formatNumber(item.share)}</div>
        </div>
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        <div className="h-3 flex-1 border-2 border-ink bg-black/35 p-[2px]" role="presentation">
          <div
            className={`h-full ${item.rank === 1 ? 'bg-gold' : 'bg-[#8f5c9e]'}`}
            style={{ width: `${Math.max(3, Math.min(100, item.share))}%` }}
          />
        </div>
        <span className="w-[70px] shrink-0 text-right font-crt text-sm leading-none text-paper/45">Pay: %{formatNumber(item.share)}</span>
      </div>

      <details className="group mt-2.5 border-t border-dashed border-paper/15 pt-2">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-crt text-base leading-none text-paper/60 transition-colors hover:text-gold">
          <span className="inline-flex items-center gap-1.5">
            <BarChart3 size={13} aria-hidden="true" /> Skor dökümü ({item.rows.length} kalem)
          </span>
          <span className="font-pixel text-[7px] uppercase tracking-wider text-paper/40 group-open:hidden">Aç</span>
          <span className="hidden font-pixel text-[7px] uppercase tracking-wider text-gold group-open:inline">Kapat</span>
        </summary>
        <div className="mt-2 grid gap-1 sm:grid-cols-2">
          {item.rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-2 border border-paper/10 bg-black/25 px-2 py-1 text-[12px] leading-tight text-paper/75">
              <span>{row.label}</span>
              <span className={`font-crt text-base leading-none ${row.value > 0 ? 'text-gold' : 'text-[#ff9d91]'}`}>{signed(row.value, 2)}</span>
            </div>
          ))}
        </div>
      </details>
    </article>
  );
}

function CapitalView({ game, onContinue }) {
  const election = game.election;
  const country = COUNTRY_MAP[game.countryId];
  const outright = Boolean(election.outrightWinnerId);
  const topTwo = election.topTwo;
  const winnerItem = outright ? election.scores.find((item) => item.playerId === election.outrightWinnerId) : null;
  const finalists = topTwo.map((id) => election.scores.find((item) => item.playerId === id));
  const kingmakers = election.kingmakers.map((id) => getPlayer(game, id));

  return (
    <div className="grid flex-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_330px]">
      <section aria-label="Siyasi Sermaye skor sıralaması">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3 border-b-2 border-paper/15 pb-3">
          <div>
            <div className="font-pixel text-[8px] uppercase tracking-[0.14em] text-gold">2. Aşama • Sandık Açıldı</div>
            <h1 className="mt-1 font-serif text-3xl font-black leading-none text-paper sm:text-4xl">Siyasi Sermaye Skorları</h1>
            <p className="mt-1.5 max-w-2xl text-[13px] leading-snug text-paper/60">
              Skor = 12 + Sermaye×1,25 + Destek×0,35 + Sosyal×0,08 + Eğitim×0,05 + (Baraj−50)×0,15 + Cumhurbaşkanı 3 + Uyum×0,4. Sandık payı ise
              skorun karesiyle ağırlıklandırılır.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Flag code={country.flag} className="w-9" title={`${country.name} bayrağı`} />
            <div className="text-right font-crt text-sm leading-tight text-paper/55">
              {country.name}
              <br />
              <span className="text-paper/40">{game.year}. yıl kapanışı</span>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          {election.scores.map((item) => (
            <ScoreRow
              key={item.playerId}
              item={item}
              game={game}
              isFinalist={topTwo.includes(item.playerId)}
              isOutright={outright && election.outrightWinnerId === item.playerId}
            />
          ))}
        </div>
      </section>

      <aside className="dark-panel bg-[#160e1e]/95 p-3.5 sm:p-4 lg:sticky lg:top-[72px]">
        <div className="flex items-center justify-between gap-2 border-b border-paper/15 pb-2.5">
          <span className="font-pixel text-[8px] uppercase tracking-wider text-gold">Sandık Sonucu</span>
          <span className="font-crt text-base leading-none text-paper/45">İlk Tur</span>
        </div>

        {outright ? (
          <>
            <div className="mt-3 flex items-center gap-2.5">
              <PixelAvatar variant={avatarFor(getPlayer(game, election.outrightWinnerId))} size={58} title={winnerItem?.name} />
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1 border-2 border-ink bg-gold px-1.5 py-0.5 font-pixel text-[6px] uppercase tracking-wider text-ink">
                  <Trophy size={10} aria-hidden="true" /> İlk Tur Zaferi
                </div>
                <div className="mt-1 font-serif text-2xl font-black leading-none text-paper">{winnerItem?.name}</div>
                <div className="font-news text-base font-semibold uppercase leading-none text-paper/60">{winnerItem?.seatLabel}</div>
              </div>
            </div>
            <p className="mt-3 border-l-4 border-gold bg-gold/10 px-2.5 py-2 text-[13px] leading-snug text-paper/80">
              <strong className="text-gold">{winnerItem?.name}</strong>, sandık payını %50’nin üzerine taşıdı. Kral yapıcı turuna gerek kalmadan
              seçimi kazandı. Şimdi manşet zamanı.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="border-2 border-gold/60 bg-gold/10 px-2 py-2">
                <div className="font-crt text-sm leading-none text-paper/55">Skor</div>
                <div className="font-serif text-3xl font-black leading-none text-gold">{formatNumber(outright ? winnerItem.score : 0)}</div>
              </div>
              <div className="border-2 border-gold/60 bg-gold/10 px-2 py-2">
                <div className="font-crt text-sm leading-none text-paper/55">Sandık Payı</div>
                <div className="font-serif text-3xl font-black leading-none text-gold">%{formatNumber(outright ? winnerItem.share : 0)}</div>
              </div>
            </div>
          </>
        ) : (
          <>
            <p className="mt-2.5 text-[13px] leading-snug text-paper/75">
              İlk turda <strong className="text-gold">%50’yi geçen yok</strong>. En yüksek skorlu iki isim finale kaldı:
            </p>
            <div className="mt-2.5 space-y-2">
              {finalists.map((item, index) => (
                <div key={item.playerId} className="flex items-center gap-2 border-2 border-gold/50 bg-gold/10 p-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center border-2 border-ink bg-gold font-pixel text-[8px] text-ink">{index + 1}</span>
                  <PixelAvatar variant={avatarFor(getPlayer(game, item.playerId))} size={38} framed={false} title={item.name} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-serif text-lg font-black leading-none text-paper">{item.name}</div>
                    <div className="truncate font-news text-sm font-semibold uppercase leading-none text-paper/55">{item.seatLabel}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-crt text-xl font-bold leading-none text-gold">{formatNumber(item.score)}</div>
                    <div className="font-crt text-sm leading-none text-paper/50">%{formatNumber(item.share)}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 border-t border-dashed border-paper/15 pt-2.5">
              <div className="flex items-center gap-1.5 font-pixel text-[7px] uppercase tracking-wider text-paper/50">
                <Users size={11} aria-hidden="true" /> Kral Yapıcılar
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {kingmakers.map((player) => (
                  <span key={player.id} className="inline-flex items-center gap-1.5 border-2 border-paper/20 bg-black/25 px-2 py-1 font-news text-sm font-semibold uppercase leading-none text-paper/75">
                    <PixelAvatar variant={avatarFor(player)} size={18} framed={false} title={player.name} />
                    {player.name}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-xs leading-snug text-paper/60">
                Kral yapıcılar sırayla tercihini açıklar. Bir finalistin toplamına, kendisine destek veren kral yapıcının <strong>skoru</strong> eklenir;
                en yüksek toplam seçimi kazanır.
              </p>
            </div>
          </>
        )}

        <button type="button" onClick={onContinue} className="btn-pixel btn-gold group mt-4 w-full !py-3">
          {outright ? (
            <>
              <Sparkles size={15} aria-hidden="true" /> Manşeti Aç
            </>
          ) : (
            <>
              <Users size={15} aria-hidden="true" /> Kral Yapıcı Turu
            </>
          )}
          <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </button>
        <div className="mt-2 text-center font-crt text-sm leading-none text-paper/40">
          {outright ? 'Kral yapıcı turu gerekmiyor.' : `${kingmakers.length} kral yapıcı sırayla karar verecek.`}
        </div>
      </aside>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3) KRAL YAPICI TURU                                                        */
/* -------------------------------------------------------------------------- */

function KingmakerView({ game, onVote }) {
  const election = game.election;
  const active = getActiveKingmaker(game);
  const country = COUNTRY_MAP[game.countryId];
  if (!active) return null;
  const activeSeat = SEAT_MAP[active.primarySeatId] ?? SEAT_MAP[active.seatIds[0]];
  const activeScore = election.scores.find((item) => item.playerId === active.id)?.score ?? 0;
  const activeShare = election.scores.find((item) => item.playerId === active.id)?.share ?? 0;
  const totalKingmakers = election.kingmakers.length;
  const progress = election.kingmakerIndex + 1;

  const finalists = election.topTwo.map((id) => {
    const item = election.scores.find((entry) => entry.playerId === id);
    const player = getPlayer(game, id);
    const transfer = election.transfers[id] ?? 0;
    const projected = Math.round((item.score + transfer + activeScore) * 10) / 10;
    return { item, player, transfer, projected };
  });

  return (
    <div className="flex flex-1 flex-col gap-4">
      {/* Aktif kral yapıcı */}
      <section className="dark-panel relative overflow-hidden bg-[#160e1e]/95 p-3.5 sm:p-5" aria-label="Sıradaki kral yapıcı">
        <div className="pointer-events-none absolute -right-10 -top-12 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(237,193,90,0.24),transparent_65%)]" aria-hidden="true" />
        <div className="relative flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="relative shrink-0">
              <div className="absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(237,193,90,0.45),transparent_68%)] blur-md" aria-hidden="true" />
              <PixelAvatar variant={avatarFor(active)} size={80} title={active.name} className="relative z-10" />
            </div>
            <div className="min-w-0">
              <div className="font-pixel text-[8px] uppercase tracking-[0.14em] text-gold">
                Kral Yapıcı {progress} / {totalKingmakers} • Sıra: {active.name}
              </div>
              <h1 className="mt-1.5 font-serif text-3xl font-black leading-none text-paper sm:text-4xl">
                <span className="text-gold">{active.name}</span>, kimi destekliyor?
              </h1>
              <div className="mt-1.5 font-news text-base font-semibold uppercase leading-none text-paper/65">
                {activeSeat?.title ?? 'Kral Yapıcı'}
                {active.seatIds.length > 1 ? ` • ${active.seatIds.map((id) => SEAT_MAP[id]?.short ?? id).join(' + ')}` : ''}
              </div>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <div className="border-2 border-gold/60 bg-gold/10 px-3 py-2 text-center">
              <div className="font-pixel text-[7px] uppercase tracking-wider text-paper/55">Aktarılacak Ağırlık</div>
              <div className="font-serif text-3xl font-black leading-none text-gold">{formatNumber(activeScore)}</div>
              <div className="font-crt text-sm leading-none text-paper/50">skor • pay %{formatNumber(activeShare)}</div>
            </div>
            <div className="hidden border-2 border-paper/20 bg-black/25 px-3 py-2 text-center sm:block">
              <div className="font-pixel text-[7px] uppercase tracking-wider text-paper/55">Kral Yapıcı Ağırlığı</div>
              <div className="font-serif text-3xl font-black leading-none text-paper">%{formatNumber((activeScore / Math.max(1, election.scores.reduce((sum, s) => sum + s.score, 0))) * 100)}</div>
              <div className="font-crt text-sm leading-none text-paper/50">toplam skor içindeki payı</div>
            </div>
          </div>
        </div>

        <div className="relative mt-4">
          <div className="h-3 border-2 border-ink bg-black/40 p-[2px]">
            <div className="h-full bg-gold transition-[width] duration-300" style={{ width: `${(election.kingmakerIndex / totalKingmakers) * 100}%` }} />
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {election.kingmakers.map((id, index) => {
              const player = getPlayer(game, id);
              const isDone = index < election.kingmakerIndex;
              const isActive = index === election.kingmakerIndex;
              return (
                <span
                  key={id}
                  className={`inline-flex items-center gap-1.5 border-2 px-2 py-1 font-news text-sm font-semibold uppercase leading-none ${
                    isActive ? 'border-gold bg-gold text-ink' : isDone ? 'border-gold/40 bg-gold/10 text-gold/80' : 'border-paper/15 bg-black/20 text-paper/45'
                  }`}
                >
                  {isDone && <Check size={11} aria-hidden="true" />}
                  {player?.name}
                  {isActive && <span className="font-crt text-sm normal-case leading-none">• şimdi</span>}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      {/* Finalist kartları */}
      <section className="grid flex-1 gap-3 md:grid-cols-2" aria-label="Finalistler">
        {finalists.map(({ item, player, transfer, projected }, index) => {
          const currentTotal = Math.round((item.score + transfer) * 10) / 10;
          const tone = index === 0 ? 'from-[#6e4a16] to-[#2a1a12]' : 'from-[#3a2357] to-[#1b1228]';
          return (
            <article key={item.playerId} className={`flex flex-col border-[3px] border-ink bg-gradient-to-b ${tone} p-3.5 shadow-[6px_6px_0_rgba(0,0,0,0.4)] sm:p-4`}>
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-paper px-2 py-1 font-pixel text-[7px] uppercase tracking-wider text-ink">
                  {index === 0 ? '1. Finalist' : '2. Finalist'}
                </span>
                <span className="font-crt text-base leading-none text-paper/55">İlk tur skoru {formatNumber(item.score)} • Pay %{formatNumber(item.share)}</span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <PixelAvatar variant={avatarFor(player)} size={84} title={player.name} />
                <div className="min-w-0">
                  <h2 className="font-serif text-3xl font-black leading-none text-paper sm:text-4xl">{player.name}</h2>
                  <div className="mt-1.5 font-news text-lg font-bold uppercase leading-none tracking-wide text-gold">{avatarFor(player) === 'president' ? 'Cumhurbaşkanı' : item.seatLabel}</div>
                  <div className="mt-1 font-crt text-base leading-none text-paper/55">Unvan: {election.titles[player.id]}</div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="border-2 border-paper/15 bg-black/25 px-2 py-2">
                  <div className="font-pixel text-[7px] uppercase leading-tight tracking-wider text-paper/50">İlk Tur</div>
                  <div className="mt-1 font-serif text-2xl font-black leading-none text-paper">{formatNumber(item.score)}</div>
                </div>
                <div className="border-2 border-paper/15 bg-black/25 px-2 py-2">
                  <div className="font-pixel text-[7px] uppercase leading-tight tracking-wider text-paper/50">Kral Yapıcı Desteği</div>
                  <div className="mt-1 font-serif text-2xl font-black leading-none text-gold">{signed(transfer)}</div>
                </div>
                <div className="border-2 border-gold/70 bg-gold/15 px-2 py-2">
                  <div className="font-pixel text-[7px] uppercase leading-tight tracking-wider text-gold">Bu Destekle</div>
                  <div className="mt-1 font-serif text-2xl font-black leading-none text-gold">{formatNumber(projected)}</div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 font-crt text-base leading-none text-paper/65">
                <span>Şu anki toplam: <strong className="text-paper">{formatNumber(currentTotal)}</strong></span>
                <ArrowRight size={13} className="text-gold" aria-hidden="true" />
                <span>{active.name} desteklerse: <strong className="text-gold">{formatNumber(projected)}</strong></span>
              </div>

              <button
                type="button"
                onClick={() => onVote(item.playerId)}
                className="btn-pixel btn-gold group mt-3.5 w-full !py-3 !text-[11px]"
              >
                <Star size={15} aria-hidden="true" /> {decline(player.name, 'acc')} Destekle ve Açıkla
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
            </article>
          );
        })}
      </section>

      {/* Önceki kral yapıcı açıklamaları */}
      <section className="border-2 border-paper/15 bg-black/25 px-3 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-pixel text-[7px] uppercase tracking-wider text-paper/50">Kral Yapıcı Açıklamaları</span>
          <span className="font-crt text-sm leading-none text-paper/40">
            Toplam finalist desteği: {finalists.map(({ player, transfer }) => `${player.name} ${signed(transfer)}`).join(' • ')}
          </span>
        </div>
        {election.kingmakerVotes.length === 0 ? (
          <p className="mt-1.5 font-crt text-base leading-tight text-paper/50">
            Henüz açıklama yok. İlk söz {decline(active.name, 'gen')}; desteklediği finaliste {formatNumber(activeScore)} puan eklenecek.
          </p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {election.kingmakerVotes.map((vote, index) => {
              const finalist = getPlayer(game, vote.finalistId);
              return (
                <div key={`${vote.playerId}-${index}`} className="flex items-center gap-2 border-2 border-paper/15 bg-[#1a1122] px-2 py-1.5">
                  <span className="font-pixel text-[7px] text-paper/35">{index + 1}</span>
                  <span className="font-news text-base font-semibold uppercase leading-none text-paper/85">{vote.name}</span>
                  <ArrowRight size={12} className="text-gold" aria-hidden="true" />
                  <span className="font-news text-base font-semibold uppercase leading-none text-gold">{finalist?.name}</span>
                  <span className="border border-gold/50 bg-gold/10 px-1.5 py-0.5 font-crt text-sm leading-none text-gold">{signed(vote.weight)} puan</span>
                </div>
              );
            })}
          </div>
        )}
      </section>
      <p className="text-center font-crt text-sm leading-none text-paper/35">
        {country.name} • Kral yapıcı turu • Gizli oy yok; her tercih ekranda açıklanır.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4) SEÇİM MANŞETİ                                                           */
/* -------------------------------------------------------------------------- */

function HeadlineView({ game, onRestart, onNewGame }) {
  const country = COUNTRY_MAP[game.countryId];
  const election = game.election;
  const winner = getWinner(game);
  if (!winner) return null;
  const runnerUp = getPlayer(game, election.runnerUpId);
  const headline = buildElectionHeadline(game);
  const winnerTitle = election.titles[winner.id];
  const runnerTitle = runnerUp ? election.titles[runnerUp.id] : '';
  const winnerScore = election.scores.find((item) => item.playerId === winner.id);
  const runnerScore = runnerUp ? election.scores.find((item) => item.playerId === runnerUp.id) : null;
  const winnerFinal = election.finalTotals?.[winner.id] ?? winnerScore?.score ?? 0;
  const runnerFinal = runnerUp ? election.finalTotals?.[runnerUp.id] ?? runnerScore?.score ?? 0 : 0;
  const isKingmaker = election.method === 'kingmaker';
  const stars = (election.kingmakerStars ?? []).map((id) => getPlayer(game, id)).filter(Boolean);
  const runnerUpPlayerId = election.runnerUpId;

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1140px]">
        {/* Gazete */}
        <article className="newspaper-sheet relative px-4 py-4 sm:px-8 sm:py-6">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b-2 border-ink pb-1.5 font-news text-[13px] font-bold uppercase tracking-[0.14em] text-ink/80 sm:text-sm">
            <span>KÜRSÜ ’96 • Seçim Gecesi Özel Sayısı</span>
            <span className="hidden md:inline">Fiyatı: 1 Siyasi Sermaye</span>
            <span>
              {country.capital} • 1996 Yayın Dönemi
            </span>
          </div>

          <header className="flex flex-col items-center py-3 sm:py-4">
            <div className="flex w-full items-center justify-center gap-2.5 sm:gap-4">
              <div className="hidden w-14 shrink-0 -rotate-2 border-2 border-ink shadow-pixelSm sm:block lg:w-16">
                <Flag code={country.flag} title={`${country.name} bayrağı`} />
              </div>
              <h1 className="text-center font-serif text-[30px] font-black uppercase leading-[0.86] tracking-[-0.025em] text-ink sm:text-[52px] lg:text-[68px]">
                {country.newspaper}
              </h1>
              <div className="hidden w-14 shrink-0 rotate-2 border-2 border-ink shadow-pixelSm sm:block lg:w-16">
                <Flag code={country.flag} title={`${country.name} bayrağı`} />
              </div>
            </div>
            <div className="mt-2.5 w-full border-y-[3px] border-double border-ink py-1 text-center font-news text-xs font-bold uppercase tracking-[0.26em] text-ink/75 sm:text-sm">
              Seçim Gecesi • Sandıktan Çıkan Manşet
            </div>
          </header>

          <div className="grid gap-4 border-b-2 border-ink pb-4 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-6 lg:pb-5">
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2 font-news text-lg font-bold uppercase tracking-[0.14em] text-brick">
                <span className="inline-block h-2.5 w-2.5 bg-brick" aria-hidden="true" />
                Sandığın Galibi
                <span className="border-2 border-ink bg-ink px-2 py-0.5 text-[11px] font-bold tracking-wider text-gold">
                  {isKingmaker ? 'Kral Yapıcı Turu' : 'İlk Tur Zaferi'}
                </span>
              </div>
              <h2 className="mt-2 font-serif text-[42px] font-black uppercase leading-[0.88] tracking-[-0.02em] text-ink sm:text-[66px] xl:text-[80px]">
                {winnerTitle}
              </h2>
              <div className="mt-2 inline-flex w-fit max-w-full flex-wrap items-center gap-2 bg-brick px-3 py-1.5 text-paper sm:px-4 sm:py-2">
                <Crown size={22} className="shrink-0 text-gold" aria-hidden="true" />
                <span className="font-serif text-[32px] font-black uppercase leading-none tracking-tight sm:text-[52px]">{winner.name}</span>
              </div>
              <p className="mt-3 border-l-4 border-brick pl-3 font-elite text-[17px] leading-snug text-ink/85 sm:text-xl">
                {isKingmaker
                  ? `${country.name} sandığında ilk tur salt çoğunluk çıkmadı; kral yapıcıların desteğiyle ${winner.name} yarışı ${winnerTitle} unvanıyla kapattı.`
                  : `${country.name} sandığında ilk turda salt çoğunluğu yakalayan ${winner.name}, ${winnerTitle} unvanıyla yeni dönemin sahibi oldu.`}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <div className="border-2 border-ink bg-white/40 px-2.5 py-2">
                  <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/50">Kazananın Toplamı</div>
                  <div className="mt-1 font-serif text-3xl font-black leading-none text-ink">{formatNumber(winnerFinal)}</div>
                  <div className="font-crt text-sm leading-none text-ink/55">{isKingmaker ? 'skor + kral yapıcı desteği' : 'ilk tur skoru'}</div>
                </div>
                <div className="border-2 border-ink bg-white/40 px-2.5 py-2">
                  <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/50">İkinci</div>
                  <div className="mt-1 truncate font-serif text-2xl font-black leading-none text-ink">{runnerUp?.name ?? '—'}</div>
                  <div className="font-crt text-sm leading-none text-ink/55">
                    {formatNumber(runnerFinal)} • {runnerTitle}
                  </div>
                </div>
                <div className="col-span-2 border-2 border-ink bg-ink px-2.5 py-2 text-paper sm:col-span-1">
                  <div className="font-pixel text-[7px] uppercase tracking-wider text-gold">İktidar Barajı</div>
                  <div className="mt-1 font-serif text-3xl font-black leading-none text-gold">{Math.round(game.powerThreshold)}</div>
                  <div className="font-crt text-sm leading-none text-paper/60">dönem sonu dayanıklılığı</div>
                </div>
              </div>
            </div>

            <figure className="flex flex-col border-[3px] border-ink bg-[#c9b893] p-2 shadow-[5px_5px_0_rgba(23,19,15,0.22)]">
              <div className="relative flex flex-1 items-end justify-center overflow-hidden border-2 border-ink bg-[#b9a682] pb-1 pt-5">
                <div className="halftone absolute inset-0 opacity-50" aria-hidden="true" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,248,230,0.6),transparent_58%)]" aria-hidden="true" />
                <div className="absolute left-2 top-2 z-10 flex items-center gap-1 border-2 border-ink bg-gold px-1.5 py-0.5 font-pixel text-[7px] uppercase tracking-wider text-ink">
                  <Trophy size={10} aria-hidden="true" /> Seçim Galibi
                </div>
                <PixelAvatar variant={avatarFor(winner)} size={176} framed={false} title={`${winner.name} — ${winnerTitle}`} className="relative z-10 drop-shadow-[6px_6px_0_rgba(23,19,15,0.35)]" />
              </div>
              <figcaption className="mt-2 border-t-2 border-ink pt-1.5 text-center">
                <div className="font-serif text-xl font-black leading-none text-ink">{winner.name}</div>
                <div className="mt-1 font-news text-sm font-bold uppercase leading-none tracking-wide text-brick">{winnerTitle}</div>
                <div className="mt-1 font-crt text-sm leading-none text-ink/60">{winner.seatIds.map((id) => SEAT_MAP[id]?.short ?? id).join(' + ')}</div>
              </figcaption>
            </figure>
          </div>

          {/* Kral yapıcı yıldızları */}
          <div className="flex flex-col gap-2 border-b-2 border-ink py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-ink px-2 py-1 font-pixel text-[7px] uppercase tracking-wider text-gold">
                <Star size={11} aria-hidden="true" /> {isKingmaker ? 'Kral Yapıcı Yıldızları' : 'İlk Tur Notu'}
              </span>
              {isKingmaker ? (
                stars.length > 0 ? (
                  stars.map((player) => (
                    <span key={player.id} className="inline-flex items-center gap-1.5 border-2 border-ink bg-gold/40 px-2 py-1 font-news text-base font-bold uppercase leading-none text-ink">
                      <Star size={12} className="text-[#8a5a12]" aria-hidden="true" /> {player.name}
                    </span>
                  ))
                ) : (
                  <span className="font-news text-base font-semibold uppercase leading-none text-ink/65">Kral yapıcı desteği hesaplandı.</span>
                )
              ) : (
                <span className="font-news text-base font-semibold uppercase leading-none text-ink/65">
                  {winner.name} ilk turda %50’yi geçti; kral yapıcı turu açılmadı.
                </span>
              )}
            </div>
            <div className="font-crt text-base leading-none text-ink/60">
              Seçim yöntemi: {isKingmaker ? 'Kral Yapıcı Turu' : 'İlk Tur Salt Çoğunluk'} • {game.players.length} aday
            </div>
          </div>

          {/* Tüm unvanlar */}
          <section className="pt-3.5" aria-label="Tüm oyuncuların unvanları">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h3 className="font-serif text-2xl font-black leading-none text-ink">Kürsü ’96 Kadrosu ve Unvanları</h3>
              <span className="font-crt text-base leading-none text-ink/55">Unvanlar röportaj balonlarına ve koltuklara göre verilir.</span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {election.scores.map((item) => {
                const player = getPlayer(game, item.playerId);
                const isWinner = item.playerId === winner.id;
                const isRunnerUp = item.playerId === runnerUpPlayerId;
                const isFinalist = isKingmaker && (isWinner || isRunnerUp);
                const shownScore = isFinalist ? (election.finalTotals?.[item.playerId] ?? item.score) : item.score;
                return (
                  <div
                    key={item.playerId}
                    className={`flex items-center gap-2.5 border-2 px-2.5 py-2 ${
                      isWinner ? 'border-ink bg-gold shadow-pixelSm' : 'border-ink/25 bg-white/35'
                    }`}
                  >
                    <PixelAvatar variant={avatarFor(player)} size={42} framed={false} title={item.name} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-serif text-lg font-black leading-none text-ink">{item.name}</span>
                        {isWinner && <Crown size={13} className="shrink-0 text-brick" aria-label="Seçim galibi" />}
                      </div>
                      <div className="mt-0.5 truncate font-news text-sm font-bold uppercase leading-none text-brick">{election.titles[item.playerId]}</div>
                      <div className="mt-0.5 truncate font-crt text-sm leading-none text-ink/60">{item.seatLabel}</div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/45">{isWinner ? 'Galip' : isRunnerUp ? 'İkinci' : `${item.rank}.`}</div>
                      <div className="font-serif text-2xl font-black leading-none text-ink">{formatNumber(shownScore)}</div>
                      <div className="font-crt text-sm leading-none text-ink/55">{isFinalist ? 'kral yapıcı dahil' : `%${formatNumber(item.share)} pay`}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="mt-4 flex flex-col items-center justify-between gap-1.5 border-t-[3px] border-double border-ink pt-2.5 text-center font-news text-sm font-semibold uppercase tracking-wider text-ink/55 sm:flex-row sm:text-left">
            <span>{headline}</span>
            <span>Haber: Seçim Masası • Tüm benzerlikler kurgusaldır</span>
          </div>
        </article>
      </div>

      <PeriodSummary game={game} />

      {/* Alt butonlar */}
      <div className="mx-auto mt-5 flex w-full max-w-[1140px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="border-l-4 border-gold/70 bg-black/25 px-3 py-2 font-crt text-lg leading-tight text-paper/70">
          {isKingmaker
            ? `${winner.name} kral yapıcıların desteğiyle kazandı. Bir sonraki dönem için yeni kabine kurabilir veya aynı kadroyu sandığa geri gönderebilirsiniz.`
            : `${winner.name} ilk turda kazandı. Bir sonraki dönem için yeni kabine kurabilir veya aynı kadroyu sandığa geri gönderebilirsiniz.`}
        </p>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <button type="button" onClick={onRestart} className="btn-pixel btn-gold !py-3">
            <RotateCcw size={15} aria-hidden="true" /> Aynı Kadroyla Tekrar
          </button>
          <button type="button" onClick={onNewGame} className="btn-pixel btn-cream !py-3">
            <PlusCircle size={15} aria-hidden="true" /> Yeni Oyun
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ANA BİLEŞEN                                                                */
/* -------------------------------------------------------------------------- */

export default function ElectionNight({
  game,
  onOpenBallot,
  onCapitalContinue,
  onKingmakerVote,
  onRestart,
  onNewGame,
}) {
  const country = COUNTRY_MAP[game.countryId];
  const phase = game.phase;
  const president = getPlayer(game, game.seats.president);
  const tickerItems = [
    { text: `SEÇİM GECESİ • ${country.name} • ${game.termYears} yıllık dönem sandıkta`, hot: true },
    { text: `İktidar Barajı ${Math.round(game.powerThreshold)}/100 • Halk Desteği ${Math.round(game.indicators.support)}% • Sosyal Huzur ${Math.round(game.indicators.social)}/100` },
    { text: `Cumhurbaşkanı ${president?.name ?? '—'} • ${game.players.length} aday yarışıyor` },
    { text: phase === 'election_ballot' ? 'Sandık görevlileri hazır; mühürlü zarflar sayılıyor' : phase === 'election_capital' ? 'Siyasi Sermaye skorları hesaplandı' : phase === 'election_kingmaker' ? 'Kral yapıcı turu sürüyor' : 'Manşet baskıya gidiyor' },
    { text: 'Kanal 90 • Seçim Gecesi Özel Yayını' },
  ];

  return (
    <ElectionShell tickerItems={tickerItems}>
      <StageHeader
        phase={phase}
        country={country}
        powerThreshold={game.powerThreshold}
        kingmakerSkipped={Boolean(game.election?.outrightWinnerId)}
      />
      {phase === 'election_ballot' && <BallotView game={game} onOpenBallot={onOpenBallot} />}
      {phase === 'election_capital' && <CapitalView game={game} onContinue={onCapitalContinue} />}
      {phase === 'election_kingmaker' && <KingmakerView game={game} onVote={onKingmakerVote} />}
      {phase === 'election_headline' && <HeadlineView game={game} onRestart={onRestart} onNewGame={onNewGame} />}
    </ElectionShell>
  );
}
