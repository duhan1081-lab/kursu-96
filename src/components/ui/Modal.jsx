import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, kicker, children, wide = false, footer = null }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Pencereyi kapat" onClick={onClose} className="absolute inset-0 cursor-default bg-coal/80 backdrop-blur-[2px]" tabIndex={-1} />
      <div className={`paper-panel relative flex max-h-[92svh] w-full flex-col ${wide ? 'max-w-4xl' : 'max-w-2xl'}`}>
        <div className="flex shrink-0 items-start justify-between gap-4 border-b-[3px] border-ink bg-paper px-4 py-3.5 sm:px-6">
          <div>
            {kicker && <div className="kicker">{kicker}</div>}
            <h2 className="mt-1 font-serif text-2xl font-black leading-none sm:text-3xl">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center border-[3px] border-ink bg-brick text-paper shadow-pixelSm transition-transform hover:bg-[#d13a2b] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            aria-label="Kapat"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">{children}</div>
        {footer && <div className="shrink-0 border-t-2 border-ink/20 bg-paperdim/70 px-4 py-3 sm:px-6">{footer}</div>}
      </div>
    </div>
  );
}
