import { AlertTriangle, Landmark, ShieldAlert } from 'lucide-react';
import { SEAT_MAP } from '../../data/seats';
import { getPlayer } from '../../game/engine';
import PixelAvatar from '../ui/PixelAvatar';
import PeriodSummary from '../ui/PeriodSummary';

export default function CoupScene({ game, localPlayerId = null, onCountermove }) {
  const coup = game.coup;
  if (!coup?.active) return null;
  const seat = SEAT_MAP[coup.seatId];
  const target = getPlayer(game, coup.playerId);
  const president = getPlayer(game, game.seats?.president);
  const canAct = !localPlayerId || localPlayerId === game.seats?.president;
  const moves = coup.countermoves ?? [];

  return (
    <div className="scene-enter relative min-h-[100svh] overflow-hidden bg-[#160c0c] px-3 pb-8 pt-[96px] text-paper sm:px-5 lg:pt-[70px]">
      <div className="mx-auto w-full max-w-4xl">
        <section className="dark-panel border-[3px] border-brick bg-[#201010]/95 p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-paper/15 pb-3">
            <div>
              <div className="inline-flex items-center gap-2 font-pixel text-[8px] uppercase tracking-[0.14em] text-[#ff9d91]">
                <AlertTriangle size={13} aria-hidden="true" /> Muhtıra / Darbe Krizi
              </div>
              <h1 className="mt-2 font-serif text-4xl font-black leading-none text-paper sm:text-5xl">
                {seat?.title ?? coup.seatId} meydan okuyor
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-paper/70">
                {target?.name ?? 'Bakan'} düşük sadakat ({coup.loyalty}) ile yüksek halk desteği ({coup.publicSupport}) ve çalışkanlığı
                ({coup.diligence}) birleştirdi. Risk skoru {Math.round(coup.riskScore)}. Cumhurbaşkanı karşı hamle yapmazsa hükümet sarsılacak.
              </p>
            </div>
            <div className="border-2 border-brick bg-brick/20 px-3 py-2 text-center">
              <div className="font-pixel text-[7px] uppercase tracking-wider text-[#ff9d91]">Risk Skoru</div>
              <div className="mt-1 font-serif text-3xl font-black leading-none text-paper">{Math.round(coup.riskScore)}</div>
              <div className="mt-1 font-crt text-sm leading-none text-paper/50">/ 100</div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
            <div className="grid content-start gap-2.5">
              {moves.map((move) => (
                <article key={move.id} className="border-[3px] border-ink bg-[#fbf5e6] p-3 text-ink shadow-pixelSm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-news text-xl font-bold uppercase leading-none">{move.label}</h3>
                      <p className="mt-1.5 text-[13px] leading-snug text-ink/75">{move.desc}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!canAct}
                      onClick={() => onCountermove?.(move.id)}
                      className="btn-pixel btn-primary shrink-0 !py-2 !text-[9px] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <ShieldAlert size={13} aria-hidden="true" /> Uygula
                    </button>
                  </div>
                </article>
              ))}
              {!canAct && (
                <p className="border-2 border-paper/20 bg-black/30 px-3 py-2 text-xs text-paper/65">
                  Karşı hamleyi yalnızca Cumhurbaşkanı <strong>{president?.name ?? ''}</strong> yapabilir. Kendi ekranından hamleyi seçmesi bekleniyor.
                </p>
              )}
            </div>

            <aside className="border-2 border-paper/15 bg-black/30 p-3">
              <div className="flex items-center gap-2">
                <PixelAvatar variant={seat?.avatar ?? 'president'} size={52} title={target?.name ?? ''} />
                <div className="min-w-0">
                  <div className="font-pixel text-[7px] uppercase tracking-wider text-gold">{seat?.title ?? coup.seatId}</div>
                  <div className="mt-1 truncate font-news text-lg font-bold uppercase leading-none">{target?.name ?? '—'}</div>
                </div>
              </div>
              <dl className="mt-3 space-y-2 font-crt text-base leading-none text-paper/70">
                <div className="flex items-center justify-between gap-2 border-b border-paper/10 pb-1.5">
                  <dt>Sadakat</dt>
                  <dd className="text-[#ff9d91]">{coup.loyalty}/100</dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-paper/10 pb-1.5">
                  <dt>Halk Desteği</dt>
                  <dd className="text-gold">{coup.publicSupport}/100</dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-paper/10 pb-1.5">
                  <dt>Çalışkanlık</dt>
                  <dd className="text-[#9bd493]">{coup.diligence}/100</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt>Cumhurbaşkanı</dt>
                  <dd className="text-paper/85">{president?.name ?? '—'}</dd>
                </div>
              </dl>
            </aside>
          </div>

          <PeriodSummary game={game} />
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-paper/10 pt-3 font-crt text-sm leading-none text-paper/45">
            <span className="inline-flex items-center gap-1.5">
              <Landmark size={12} aria-hidden="true" /> {game.year}. yıl • İktidar Barajı {Math.round(game.powerThreshold)}/100
            </span>
            <span>Karar geri alınamaz</span>
          </div>
        </section>
      </div>
    </div>
  );
}
