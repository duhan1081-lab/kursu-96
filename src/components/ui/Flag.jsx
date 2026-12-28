function starPoints(cx, cy, outer, inner, points = 5) {
  const list = [];
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / points) * i - Math.PI / 2;
    list.push(`${(cx + Math.cos(angle) * radius).toFixed(2)},${(cy + Math.sin(angle) * radius).toFixed(2)}`);
  }
  return list.join(' ');
}

function FlagTR() {
  return (
    <>
      <rect width="48" height="32" fill="#c92a2a" />
      <circle cx="20.5" cy="16" r="8.6" fill="#f7f1e3" />
      <circle cx="23.2" cy="16" r="6.8" fill="#c92a2a" />
      <polygon points={starPoints(32.5, 16, 4.3, 1.8)} fill="#f7f1e3" />
    </>
  );
}

function FlagDE() {
  return (
    <>
      <rect width="48" height="10.67" y="0" fill="#151413" />
      <rect width="48" height="10.67" y="10.67" fill="#cf2b2b" />
      <rect width="48" height="10.66" y="21.34" fill="#f0bc3c" />
    </>
  );
}

function FlagFR() {
  return (
    <>
      <rect width="16" height="32" x="0" fill="#1f3d8f" />
      <rect width="16" height="32" x="16" fill="#f5f0e4" />
      <rect width="16" height="32" x="32" fill="#d42a2a" />
    </>
  );
}

function FlagKE() {
  const star = starPoints(24, 16, 3.4, 1.4);
  return (
    <>
      <rect width="48" height="32" fill="#17130f" />
      <rect y="6" width="48" height="2" fill="#f5f0e4" />
      <rect y="8" width="48" height="7" fill="#b22222" />
      <rect y="15" width="48" height="2" fill="#f5f0e4" />
      <rect y="17" width="48" height="7" fill="#b22222" />
      <rect y="24" width="48" height="2" fill="#f5f0e4" />
      <rect y="26" width="48" height="6" fill="#1c7a44" />
      <polygon points="8,6 12,16 8,26 5,16" fill="#f5f0e4" />
      <polygon points="40,6 36,16 40,26 43,16" fill="#f5f0e4" />
      <ellipse cx="24" cy="16" rx="7.2" ry="9.5" fill="#17130f" />
      <ellipse cx="24" cy="16" rx="6" ry="8.2" fill="#b22222" />
      <ellipse cx="24" cy="16" rx="3.2" ry="5" fill="#17130f" />
      <polygon points={star} fill="#f5f0e4" />
      <rect x="22.5" y="11" width="3" height="1.4" fill="#f5f0e4" />
    </>
  );
}

function FlagUS() {
  const stars = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      stars.push(<rect key={`${row}-${col}`} x={2 + col * 3.6} y={2 + row * 2.7} width="1.3" height="1.3" fill="#f5f0e4" />);
    }
  }
  return (
    <>
      <rect width="48" height="32" fill="#f5f0e4" />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} x="0" y={i * 4.6} width="48" height="2.3" fill="#b22234" />
      ))}
      <rect x="0" y="0" width="21" height="17.5" fill="#1f2f5c" />
      {stars}
    </>
  );
}

const FLAGS = { tr: FlagTR, de: FlagDE, fr: FlagFR, ke: FlagKE, us: FlagUS };

export default function Flag({ code = 'tr', className = '', title }) {
  const Shape = FLAGS[code] ?? FlagTR;
  return (
    <svg
      viewBox="0 0 48 32"
      className={`block h-auto ${className || 'w-full'}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={title || `${code.toUpperCase()} bayrağı`}
      preserveAspectRatio="none"
    >
      <Shape />
      <rect x="0.5" y="0.5" width="47" height="31" fill="none" stroke="rgba(15,12,10,0.55)" strokeWidth="1" />
    </svg>
  );
}

export function FlagPole({ code, side = 'left', className = '' }) {
  return (
    <div className={`pointer-events-none select-none ${className}`} aria-hidden="true">
      <div className={`relative ${side === 'left' ? 'origin-right -skew-y-2' : 'origin-left skew-y-2'}`}>
        <div className="border-[3px] border-ink bg-ink p-[3px] shadow-pixel">
          <Flag code={code} />
        </div>
        <div className="absolute -bottom-1 h-2 w-full bg-ink/40 blur-[2px]" />
      </div>
      <div className={`absolute top-[-18px] h-[calc(100%+70px)] w-[7px] border-[2px] border-ink bg-[#c99a4a] ${side === 'left' ? 'left-[-10px]' : 'right-[-10px]'}`}>
        <div className="absolute -top-[8px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-2 border-ink bg-gold" />
      </div>
    </div>
  );
}
