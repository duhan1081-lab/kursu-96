export function powerTone(value) {
  if (value <= 22) return { bar: 'bg-brick', text: 'text-brick', border: 'border-brick', bg: 'bg-[#f6ddd6]' };
  if (value <= 42) return { bar: 'bg-mustard', text: 'text-[#8a5a12]', border: 'border-[#a9791d]', bg: 'bg-[#f8edcd]' };
  return { bar: 'bg-sage', text: 'text-[#2f5b2b]', border: 'border-[#3e6b3a]', bg: 'bg-[#e2efd9]' };
}

export function PowerMeter({ value, max = 100, compact = false, label = 'İktidar Barajı', className = '', dark = false }) {
  const safe = Math.max(0, Math.min(max, value));
  const pct = Math.round((safe / max) * 100);
  const tone = powerTone(safe);
  const blocks = 20;
  const filled = Math.max(0, Math.min(blocks, Math.round((safe / max) * blocks)));

  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className}`} title="Hükümetin ortak dayanıklılık puanı. Sıfırlanırsa herkes kaybeder.">
        <div className="leading-none">
          <div className="font-pixel text-[7px] uppercase tracking-wider text-paper/70">
            <span className="sm:hidden">Baraj</span>
            <span className="hidden sm:inline">{label}</span>
          </div>
          <div className={`mt-1 font-pixel text-[13px] leading-none ${safe <= 22 ? 'text-[#ff7a6e]' : 'text-gold'}`}>{Math.round(value)}</div>
        </div>
        <div className="hidden min-[370px]:flex gap-[2px]" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.round(safe)}>
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={i}
              className={`h-5 w-[6px] border border-ink ${
                i < Math.round((safe / max) * 10)
                  ? safe <= 22
                    ? 'bg-[#e65548]'
                    : safe <= 42
                      ? 'bg-mustard'
                      : 'bg-[#7fbf76]'
                  : 'bg-paper/15'
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      <div className="mb-1.5 flex items-end justify-between gap-3">
        <div>
          <div className={`font-pixel text-[8px] uppercase tracking-[0.14em] ${dark ? 'text-paper/65' : 'text-ink/60'}`}>{label}</div>
          <div className={`font-pixel text-xl leading-none ${dark ? 'text-paper' : tone.text}`}>
            {Math.round(safe)}
            <span className={`ml-1 font-sans text-xs font-semibold ${dark ? 'text-paper/50' : 'text-ink/50'}`}>/ {max}</span>
          </div>
        </div>
        <div className={`font-crt text-lg leading-none ${dark ? 'text-paper/70' : 'text-ink/65'}`}>{pct}% dayanıklılık</div>
      </div>
      <div
        className={`flex h-5 gap-[3px] border-2 border-ink ${dark ? 'bg-black/40' : 'bg-white/40'} p-[3px]`}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.round(safe)}
      >
        {Array.from({ length: blocks }).map((_, i) => (
          <span key={i} className={`h-full flex-1 ${i < filled ? tone.bar : dark ? 'bg-paper/10' : 'bg-ink/10'}`} />
        ))}
      </div>
      <div className={`mt-1 flex justify-between font-crt text-sm leading-none ${dark ? 'text-paper/50' : 'text-ink/50'}`}>
        <span>0 · çöküş</span>
        <span>100 · zirve</span>
      </div>
    </div>
  );
}

export function formatBarajDelta(delta) {
  if (!delta) return '±0';
  return `${delta > 0 ? '+' : '−'}${Math.abs(delta)}`;
}
