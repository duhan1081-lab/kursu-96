import { FlagPole } from '../ui/Flag';

const SKIN = ['#e7b486', '#c98f65', '#f0c6a0', '#a56e4b', '#d9a074'];
const SUITS = ['#2a3f5e', '#5b2d2d', '#3c4b36', '#4a3a2a', '#4d2e4e', '#264a4e', '#6b5a42'];
const HAIR = ['#231811', '#4b3220', '#7a7065', '#16110e', '#a8967d'];

function star(cx, cy, outer, inner, points = 5) {
  const result = [];
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / points) * i - Math.PI / 2;
    result.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return result.join(' ');
}

function CrowdRow({ xStart, xEnd, y, count, seed, flip = false }) {
  const people = [];
  const step = (xEnd - xStart) / count;
  for (let i = 0; i < count; i += 1) {
    const h = (seed * 7 + i * 13) % 5;
    const s = (seed * 3 + i * 5) % SUITS.length;
    const cx = xStart + i * step + step * 0.5;
    const px = Math.round(cx - 12);
    people.push(
      <g key={i}>
        <rect x={px} y={y - 22} width="24" height="24" fill={SUITS[s]} />
        <rect x={px + 6} y={y - 2} width="12" height="12" fill={SUITS[(s + 2) % SUITS.length]} />
        <rect x={px + 6} y={y - 36 + (h % 2)} width="12" height="14" fill={SKIN[(i + seed) % SKIN.length]} />
        <rect x={px + 4} y={y - 38 + (h % 2)} width="16" height="5" fill={HAIR[(i + seed) % HAIR.length]} />
        <rect x={px + 3} y={y - 40 + (h % 2)} width="5" height="4" fill={HAIR[(h + seed) % HAIR.length]} />
      </g>,
    );
  }
  return (
    <g transform={flip ? `translate(${xStart + xEnd} 0) scale(-1 1)` : undefined}>
      {people}
      <rect x={xStart - (flip ? 0 : 0)} y={y - 1} width={xEnd - xStart} height="13" fill="#6b4428" />
      <rect x={xStart - 4} y={y} width={xEnd - xStart + 8} height="4" fill="#9a6a3e" />
      <rect x={xStart - 4} y={y + 12} width={xEnd - xStart + 8} height="9" fill="#203c30" />
    </g>
  );
}

export default function ParliamentBackdrop({ flagCode = 'tr' }) {
  const rays = Array.from({ length: 20 }).map((_, i) => {
    const angle = (Math.PI * 2 * i) / 20;
    const inner = 80;
    const outer = i % 2 === 0 ? 152 : 120;
    const x1 = 720 + Math.cos(angle) * inner;
    const y1 = 340 + Math.sin(angle) * inner;
    const x2 = 720 + Math.cos(angle) * outer;
    const y2 = 340 + Math.sin(angle) * outer;
    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i % 2 === 0 ? '#d6a23d' : '#8e6b2e'} strokeWidth={i % 2 === 0 ? 9 : 5} />;
  });

  const panes = [];
  for (let col = 0; col < 4; col += 1) {
    for (let row = 0; row < 4; row += 1) {
      const lit = (col * 3 + row * 5) % 7;
      panes.push(
        <rect
          key={`${col}-${row}`}
          x={454 + col * 132 + 10}
          y={124 + row * 105 + 10}
          width="112"
          height="85"
          fill={lit === 0 ? '#dbae5c' : lit < 3 ? '#2b5361' : '#1d3d4b'}
          opacity={lit === 0 ? 0.5 : 0.85}
        />,
      );
    }
  }

  const leftWindows = [];
  const rightWindows = [];
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      const lit = (row * 2 + col) % 3;
      const fill = lit === 0 ? '#c4934c' : '#214454';
      leftWindows.push(<rect key={`l-${row}-${col}`} x={98 + col * 112} y={160 + row * 104} width="100" height="88" fill={fill} opacity="0.8" />);
      rightWindows.push(<rect key={`r-${row}-${col}`} x={1142 + col * 112} y={160 + row * 104} width="100" height="88" fill={fill} opacity="0.8" />);
    }
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#1a1110]" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" shapeRendering="crispEdges">
        <defs>
          <linearGradient id="p-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a1712" />
            <stop offset="0.45" stopColor="#502e1d" />
            <stop offset="1" stopColor="#21140f" />
          </linearGradient>
          <linearGradient id="p-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a2418" />
            <stop offset="1" stopColor="#160e0b" />
          </linearGradient>
          <linearGradient id="p-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0c1d2a" />
            <stop offset="1" stopColor="#1e4b5c" />
          </linearGradient>
          <pattern id="p-wood" width="36" height="60" patternUnits="userSpaceOnUse">
            <rect width="36" height="60" fill="none" />
            <rect x="0" y="0" width="1" height="60" fill="rgba(0,0,0,0.25)" />
            <rect x="17" y="12" width="2" height="22" fill="rgba(255,220,170,0.08)" />
            <rect x="28" y="38" width="1" height="12" fill="rgba(0,0,0,0.2)" />
          </pattern>
          <radialGradient id="p-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#edc15a" stopOpacity="0.55" />
            <stop offset="1" stopColor="#edc15a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Arka duvar ve ahşap kaplama */}
        <rect width="1440" height="900" fill="url(#p-wall)" />
        <rect width="1440" height="900" fill="url(#p-wood)" />
        <rect x="0" y="0" width="1440" height="64" fill="#17100d" />
        <rect x="0" y="58" width="1440" height="16" fill="#6f4828" />
        <rect x="0" y="74" width="1440" height="6" fill="#2c1a12" />
        {[388, 1004].map((x) => (
          <g key={x}>
            <rect x={x} y="80" width="48" height="520" fill="#6a4225" />
            <rect x={x + 8} y="80" width="8" height="520" fill="#8d5e35" />
            <rect x={x + 32} y="80" width="8" height="520" fill="#3f2416" />
          </g>
        ))}

        {/* Yan pencere bölmeleri */}
        <rect x="62" y="118" width="294" height="394" fill="#15100d" stroke="#8f6538" strokeWidth="8" />
        <rect x="82" y="138" width="254" height="354" fill="url(#p-night)" />
        {leftWindows}
        <rect x="82" y="138" width="254" height="354" fill="none" stroke="#101010" strokeWidth="4" />
        <rect x="78" y="242" width="262" height="7" fill="#1a1310" />
        <rect x="78" y="346" width="262" height="7" fill="#1a1310" />
        <rect x="206" y="138" width="7" height="354" fill="#1a1310" />

        <rect x="1084" y="118" width="294" height="394" fill="#15100d" stroke="#8f6538" strokeWidth="8" />
        <rect x="1104" y="138" width="254" height="354" fill="url(#p-night)" />
        {rightWindows}
        <rect x="1104" y="138" width="254" height="354" fill="none" stroke="#101010" strokeWidth="4" />
        <rect x="1100" y="242" width="262" height="7" fill="#1a1310" />
        <rect x="1100" y="346" width="262" height="7" fill="#1a1310" />
        <rect x="1228" y="138" width="7" height="354" fill="#1a1310" />

        {/* Merkez büyük pencere ve kubbemsi çerçeve */}
        <rect x="430" y="88" width="580" height="520" fill="#160f0c" stroke="#a3763e" strokeWidth="7" />
        <rect x="448" y="106" width="544" height="484" fill="url(#p-night)" />
        {panes}
        {[584, 720, 856].map((x) => (
          <rect key={x} x={x - 6} y="106" width="12" height="484" fill="#1c130f" />
        ))}
        {[228, 333, 438].map((y) => (
          <rect key={y} x="448" y={y} width="544" height="10" fill="#1c130f" />
        ))}
        <rect x="448" y="106" width="544" height="484" fill="none" stroke="#8a6335" strokeWidth="6" />
        <rect x="480" y="80" width="480" height="22" fill="#6f4828" />
        <rect x="510" y="72" width="420" height="10" fill="#aa7b45" />

        {/* Altın güneş motifi */}
        <g>
          <circle cx="720" cy="340" r="190" fill="url(#p-glow)" />
          {rays.map((ray, i) => (
            <g key={i}>{ray}</g>
          ))}
          <circle cx="720" cy="340" r="98" fill="#6e1d18" stroke="#d6a23d" strokeWidth="8" />
          <circle cx="720" cy="340" r="78" fill="#92261f" stroke="#edc15a" strokeWidth="4" />
          <polygon points={star(720, 340, 50, 21)} fill="#edc15a" />
          <circle cx="720" cy="340" r="12" fill="#92261f" stroke="#edc15a" strokeWidth="3" />
        </g>

        {/* Asma lambalar */}
        {[250, 720, 1190].map((x) => (
          <g key={x}>
            <rect x={x - 2} y="64" width="4" height="30" fill="#0b0908" />
            <rect x={x - 26} y="88" width="52" height="14" fill="#17110d" />
            <rect x={x - 18} y="102" width="36" height="8" fill="#edc15a" />
            <rect x={x - 70} y="108" width="140" height="44" fill="#edc15a" opacity="0.06" />
          </g>
        ))}

        {/* Balkon locası */}
        <rect x="0" y="524" width="440" height="30" fill="#17100d" />
        <rect x="0" y="514" width="440" height="12" fill="#7d532e" />
        <rect x="1000" y="524" width="440" height="30" fill="#17100d" />
        <rect x="1000" y="514" width="440" height="12" fill="#7d532e" />
        {Array.from({ length: 11 }).map((_, i) => (
          <rect key={`bl-${i}`} x={26 + i * 39} y="536" width="5" height="34" fill="#6f4828" />
        ))}
        {Array.from({ length: 11 }).map((_, i) => (
          <rect key={`br-${i}`} x={1014 + i * 39} y="536" width="5" height="34" fill="#6f4828" />
        ))}

        {/* Zemin */}
        <rect x="0" y="640" width="1440" height="260" fill="url(#p-floor)" />
        <polygon points="0,640 520,640 330,900 0,900" fill="#2a1a12" />
        <polygon points="1440,640 920,640 1110,900 1440,900" fill="#2a1a12" />
        <rect x="0" y="640" width="1440" height="7" fill="#0f0a08" />

        {/* Kırmızı halı ve kürsü */}
        <polygon points="666,626 774,626 960,900 480,900" fill="#6f1c18" />
        <polygon points="683,626 757,626 905,900 555,900" fill="#92261f" />
        <polygon points="666,626 680,626 520,900 480,900" fill="#d6a23d" opacity="0.65" />
        <polygon points="760,626 774,626 960,900 920,900" fill="#d6a23d" opacity="0.65" />
        <g>
          <rect x="650" y="620" width="140" height="24" fill="#d8c8a8" />
          <rect x="662" y="644" width="116" height="90" fill="#70482a" />
          <rect x="674" y="650" width="92" height="72" fill="#8d5e35" />
          <polygon points={star(720, 684, 25, 11)} fill="#edc15a" />
          <rect x="718" y="560" width="4" height="64" fill="#17110d" />
          <rect x="710" y="556" width="20" height="12" fill="#2a2520" />
          <rect x="713" y="553" width="14" height="5" fill="#edc15a" />
        </g>

        {/* Milletvekili sıraları */}
        <CrowdRow xStart={-30} xEnd={360} y={660} count={9} seed={1} />
        <CrowdRow xStart={-50} xEnd={420} y={740} count={11} seed={3} />
        <CrowdRow xStart={-70} xEnd={470} y={830} count={12} seed={5} />
        <CrowdRow xStart={1080} xEnd={1470} y={660} count={9} seed={2} />
        <CrowdRow xStart={1020} xEnd={1490} y={740} count={11} seed={4} />
        <CrowdRow xStart={970} xEnd={1510} y={830} count={12} seed={6} />
      </svg>

      {/* Işık huzmeleri */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[8%] top-0 h-[80%] w-[32%] bg-[linear-gradient(165deg,rgba(237,193,90,0.15),transparent_70%)] blur-2xl" />
        <div className="absolute left-[35%] top-0 h-[85%] w-[30%] bg-[linear-gradient(180deg,rgba(237,193,90,0.12),transparent_65%)] blur-2xl" />
        <div className="absolute right-[8%] top-0 h-[80%] w-[32%] bg-[linear-gradient(195deg,rgba(237,193,90,0.13),transparent_70%)] blur-2xl" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-coal/55 via-transparent to-coal/75" />

      {/* Seçilen ülkenin bayrakları sağda ve solda */}
      <div className="absolute left-[2.2%] top-[20%] z-10 hidden w-[10.5%] max-w-[150px] md:block xl:left-[3.2%]">
        <div className="relative">
          <FlagPole code={flagCode} side="left" />
        </div>
      </div>
      <div className="absolute right-[2.2%] top-[20%] z-10 hidden w-[10.5%] max-w-[150px] md:block xl:right-[3.2%]">
        <div className="relative">
          <FlagPole code={flagCode} side="right" />
        </div>
      </div>
    </div>
  );
}
