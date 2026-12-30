import { Crown } from 'lucide-react';
import { buildLegacySummary } from '../../game/engine';

export default function PeriodSummary({ game }) {
  if (!game || !Array.isArray(game.players) || game.players.length === 0) return null;
  let summary = null;
  try {
    summary = buildLegacySummary(game);
  } catch {
    return null;
  }
  if (!summary || !Array.isArray(summary.players)) return null;
  const top = summary.topCareer ?? null;
  return (
    <div className="border-[3px] border-ink bg-[#fbf5e6] p-4 text-ink shadow-pixelSm">
      <div className="flex items-center gap-2">
        <Crown size={14} className="shrink-0 text-[#8a5a12]" aria-hidden="true" />
        <span className="font-pixel text-[8px] uppercase tracking-wider">Dönem Özeti</span>
      </div>
      {top && (
        <p className="mt-2 text-sm leading-snug">
          <strong>Kupa:</strong> {top.name} — {top.title} ({top.points} pu)
        </p>
      )}
      <ul className="mt-2 space-y-1">
        {summary.players.map((p) => (
          <li key={p.playerId} className="flex items-center justify-between gap-2 border border-ink/15 bg-white/60 px-2 py-1 text-sm">
            <span className="truncate">{p.name}</span>
            <span className="shrink-0 font-crt text-sm">{p.title} • {p.points} pu</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
