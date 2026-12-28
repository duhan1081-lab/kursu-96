import { splitTipText } from '../../data/glossary';

/**
 * Metin içindeki ekonomik/siyasi terimleri Duolingo tarzı ipuçlarına çevirir.
 * Hover, klavye focus veya dokunma ile 3-6 kelimelik açıklama açılır.
 */
export default function TipText({ text, className = '' }) {
  const parts = splitTipText(text);
  return (
    <span className={className}>
      {parts.map((part, index) =>
        part.type === 'tip' ? (
          <Tip key={`${part.id}-${index}`} tip={part.tip}>
            {part.value}
          </Tip>
        ) : (
          <span key={`text-${index}`}>{part.value}</span>
        ),
      )}
    </span>
  );
}

export function Tip({ tip, children, className = '' }) {
  return (
    <button type="button" className={`tip-term ${className}`} aria-label={`${children}: ${tip}`}>
      {children}
      <span role="tooltip" className="tip-bubble">
        <span className="mb-1 block font-pixel text-[7px] uppercase tracking-wider text-gold">Terim İpucu</span>
        {tip}
      </span>
    </button>
  );
}
