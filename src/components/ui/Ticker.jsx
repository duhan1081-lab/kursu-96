import { Radio } from 'lucide-react';

export default function Ticker({
  items = [],
  label = 'SON DAKİKA',
  tone = 'red',
  className = '',
  slow = false,
}) {
  const labelClasses =
    tone === 'red'
      ? 'bg-brick text-paper'
      : tone === 'gold'
        ? 'bg-gold text-ink'
        : tone === 'ink'
          ? 'bg-ink text-gold'
          : 'bg-paper text-ink';
  const bodyClasses = tone === 'red' ? 'bg-[#120f0d] text-paper' : tone === 'gold' ? 'bg-[#17130f] text-paper' : 'bg-ink text-paper';

  return (
    <div className={`flex h-9 items-stretch overflow-hidden border-y-2 border-ink ${bodyClasses} ${className}`} role="marquee" aria-label={label}>
      <div className={`z-10 flex shrink-0 items-center gap-2 border-r-2 border-ink px-3 font-pixel text-[9px] uppercase tracking-wider sm:px-4 ${labelClasses}`}>
        {tone === 'red' && <Radio size={13} className="hidden animate-blink sm:block" aria-hidden="true" />}
        <span className="whitespace-nowrap">{label}</span>
      </div>
      <div className="ticker-mask relative flex flex-1 items-center">
        <div className={`ticker-track ${slow ? 'ticker-track-slow' : ''}`}>
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="flex shrink-0 items-center gap-7 pr-7 font-news text-[17px] font-semibold uppercase tracking-wide"
              style={{ minWidth: '100vw' }}
              aria-hidden={copy === 1 ? 'true' : undefined}
            >
              {items.map((item, index) => (
                <span key={`${copy}-${index}`} className="inline-flex shrink-0 items-center gap-7">
                  <span className={item.hot ? 'text-[#ff8b7e]' : index % 3 === 1 ? 'text-gold' : 'text-paper'}>{item.text ?? item}</span>
                  <span className="text-brick" aria-hidden="true">
                    ◆
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
