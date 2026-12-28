import { INDICATOR_MAP, formatDelta, isImprovement } from '../../data/indicators';

const TONE = {
  good: 'border-[#3e6b3a] bg-[#e2efd9] text-[#1f431d]',
  bad: 'border-[#8e2b23] bg-[#f6ddd6] text-[#6d1c16]',
  neutral: 'border-ink/25 bg-black/5 text-ink/70',
};

export default function EffectChips({ effects = {}, baraj = 0, capital = 0, compact = false, className = '' }) {
  const rows = Object.entries(effects)
    .filter(([, value]) => Math.abs(value) > 0.0001)
    .map(([key, value]) => {
      const meta = INDICATOR_MAP[key];
      if (!meta) return null;
      const good = isImprovement(key, value);
      return {
        key,
        label: compact ? meta.short : meta.label,
        delta: formatDelta(key, value),
        tone: good === null ? 'neutral' : good ? 'good' : 'bad',
      };
    })
    .filter(Boolean);

  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {rows.map((row) => (
        <span
          key={row.key}
          className={`inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[11px] font-semibold leading-tight ${TONE[row.tone]}`}
          title={`${INDICATOR_MAP[row.key].label}: ${row.delta}`}
        >
          <span className="max-w-[9.5rem] truncate">{row.label}</span>
          <span className="whitespace-nowrap font-bold">{row.delta}</span>
        </span>
      ))}
      {baraj !== 0 && (
        <span
          className={`inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[11px] font-semibold leading-tight ${
            baraj > 0 ? TONE.good : TONE.bad
          }`}
        >
          <span>Baraj</span>
          <span className="whitespace-nowrap font-bold">{baraj > 0 ? `+${baraj}` : `−${Math.abs(baraj)}`}</span>
        </span>
      )}
      {capital !== 0 && (
        <span className="inline-flex items-center gap-1 rounded-sm border border-[#8a6a1e] bg-[#f7ecc5] px-1.5 py-0.5 text-[11px] font-semibold leading-tight text-[#5d4510]">
          <span>Siyasi Sermaye</span>
          <span className="whitespace-nowrap font-bold">{capital > 0 ? `+${capital}` : `−${Math.abs(capital)}`}</span>
        </span>
      )}
    </div>
  );
}
