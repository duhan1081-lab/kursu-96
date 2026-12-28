const BUILDINGS = [
  { x: 30, y: 250, w: 48, h: 190, c: '#122231' },
  { x: 82, y: 200, w: 62, h: 240, c: '#172b3b' },
  { x: 150, y: 270, w: 40, h: 170, c: '#10202e' },
  { x: 196, y: 160, w: 70, h: 280, c: '#1a3040' },
  { x: 272, y: 235, w: 50, h: 205, c: '#122231' },
  { x: 328, y: 190, w: 56, h: 250, c: '#162a3a' },
  { x: 1056, y: 210, w: 56, h: 230, c: '#162a3a' },
  { x: 1118, y: 250, w: 48, h: 190, c: '#122231' },
  { x: 1172, y: 165, w: 68, h: 275, c: '#1a3040' },
  { x: 1246, y: 225, w: 52, h: 215, c: '#122231' },
  { x: 1304, y: 185, w: 62, h: 255, c: '#172b3b' },
  { x: 1372, y: 255, w: 50, h: 185, c: '#10202e' },
];

export default function StudioBackdrop() {
  const windows = [];
  BUILDINGS.forEach((b, bi) => {
    for (let row = 0; row < Math.floor((b.h - 24) / 20); row += 1) {
      for (let col = 0; col < Math.floor((b.w - 12) / 12); col += 1) {
        if ((bi * 7 + row * 3 + col * 5) % 4 === 0) {
          windows.push(
            <rect
              key={`${bi}-${row}-${col}`}
              x={b.x + 8 + col * 12}
              y={b.y + 14 + row * 20}
              width="5"
              height="8"
              fill={(bi + row + col) % 5 === 0 ? '#edc15a' : '#5a94a3'}
              opacity="0.85"
            />,
          );
        }
      }
    }
  });

  const rays = Array.from({ length: 28 }).map((_, i) => {
    const angle = (Math.PI * 2 * i) / 28;
    return (
      <line
        key={i}
        x1={720 + Math.cos(angle) * 58}
        y1={334 + Math.sin(angle) * 58}
        x2={720 + Math.cos(angle) * 430}
        y2={334 + Math.sin(angle) * 430}
        stroke={i % 2 === 0 ? '#d6a23d' : '#3a7d86'}
        strokeWidth={i % 2 === 0 ? 16 : 9}
        opacity={i % 2 === 0 ? 0.13 : 0.16}
      />
    );
  });

  const floorLines = Array.from({ length: 13 }).map((_, i) => (
    <line key={i} x1={720 + (i - 6) * 40} y1="640" x2={720 + (i - 6) * 220} y2="900" stroke="#d6a23d" strokeWidth="3" opacity="0.16" />
  ));

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0c161f]" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" shapeRendering="crispEdges">
        <defs>
          <linearGradient id="tv-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#09131c" />
            <stop offset="0.55" stopColor="#142635" />
            <stop offset="1" stopColor="#0a1219" />
          </linearGradient>
          <linearGradient id="tv-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a2f3f" />
            <stop offset="1" stopColor="#081017" />
          </linearGradient>
          <linearGradient id="tv-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1c33" />
            <stop offset="1" stopColor="#25465e" />
          </linearGradient>
          <radialGradient id="tv-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#3a7d86" stopOpacity="0.6" />
            <stop offset="1" stopColor="#3a7d86" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1440" height="900" fill="url(#tv-bg)" />
        {/* Duvar panelleri */}
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={i * 120} y="0" width="3" height="650" fill="rgba(237,193,90,0.07)" />
        ))}
        <rect x="0" y="0" width="1440" height="74" fill="#070e14" />
        <rect x="0" y="74" width="1440" height="10" fill="#3b6670" />
        {Array.from({ length: 8 }).map((_, i) => (
          <g key={i}>
            <rect x={90 + i * 180} y="28" width="66" height="22" fill="#162531" />
            <rect x={104 + i * 180} y="50" width="38" height="10" fill={i % 3 === 0 ? '#edc15a' : '#4e8b96'} />
          </g>
        ))}

        {/* Arka plan ışık halkaları */}
        <circle cx="720" cy="334" r="322" fill="none" stroke="#d6a23d" strokeWidth="10" opacity="0.13" />
        <circle cx="720" cy="334" r="262" fill="none" stroke="#3a7d86" strokeWidth="18" opacity="0.22" />
        <circle cx="720" cy="334" r="190" fill="url(#tv-glow)" />
        {rays}

        {/* Şehir silueti pencereleri */}
        <rect x="20" y="118" width="390" height="428" fill="#081420" stroke="#315d68" strokeWidth="8" />
        <rect x="38" y="136" width="354" height="392" fill="url(#tv-night)" />
        <g>{BUILDINGS.filter((b) => b.x < 500).map((b) => <rect key={b.x} {...b} />)}</g>
        <g>{windows.filter((w) => w.props.x < 500)}</g>
        <rect x="20" y="118" width="390" height="428" fill="none" stroke="#0a1118" strokeWidth="4" />
        <rect x="208" y="136" width="6" height="392" fill="#091018" />
        <rect x="38" y="300" width="354" height="6" fill="#091018" />

        <rect x="1030" y="118" width="390" height="428" fill="#081420" stroke="#315d68" strokeWidth="8" />
        <rect x="1048" y="136" width="354" height="392" fill="url(#tv-night)" />
        <g>{BUILDINGS.filter((b) => b.x >= 500).map((b) => <rect key={b.x} {...b} />)}</g>
        <g>{windows.filter((w) => w.props.x >= 500)}</g>
        <rect x="1030" y="118" width="390" height="428" fill="none" stroke="#0a1118" strokeWidth="4" />
        <rect x="1220" y="136" width="6" height="392" fill="#091018" />
        <rect x="1048" y="300" width="354" height="6" fill="#091018" />

        {/* Kanal logosu (duvarda, düşük kontrast) */}
        <text x="720" y="372" textAnchor="middle" fontFamily="'Press Start 2P', monospace" fontSize="58" fill="#f2e6cd" opacity="0.12">
          KANAL 90
        </text>
        <text x="720" y="412" textAnchor="middle" fontFamily="'Special Elite', cursive" fontSize="24" fill="#edc15a" opacity="0.32">
          Ana Haber • 20:00
        </text>

        {/* Zemin */}
        <rect x="0" y="640" width="1440" height="260" fill="url(#tv-floor)" />
        <rect x="0" y="638" width="1440" height="8" fill="#d6a23d" opacity="0.35" />
        {floorLines}
        {[720, 790, 880].map((y) => (
          <line key={y} x1="0" y1={y} x2="1440" y2={y} stroke="#d6a23d" strokeWidth="2" opacity="0.12" />
        ))}

        {/* Eski tip monitör kulesi */}
        <g>
          <rect x="46" y="556" width="120" height="92" fill="#2a2622" stroke="#0a0908" strokeWidth="6" />
          <rect x="58" y="568" width="96" height="64" fill="#173a42" />
          <rect x="66" y="576" width="18" height="48" fill="#edc15a" />
          <rect x="86" y="576" width="18" height="48" fill="#3a8b8f" />
          <rect x="106" y="576" width="18" height="48" fill="#bf2f24" />
          <rect x="128" y="576" width="18" height="48" fill="#f2e6cd" opacity="0.7" />
          <rect x="62" y="648" width="88" height="72" fill="#24211e" stroke="#0a0908" strokeWidth="6" />
          <rect x="72" y="658" width="68" height="46" fill="#0f2830" />
          <rect x="80" y="666" width="52" height="6" fill="#edc15a" opacity="0.7" />
          <rect x="80" y="678" width="36" height="5" fill="#f2e6cd" opacity="0.45" />
          <rect x="80" y="688" width="44" height="5" fill="#bf2f24" opacity="0.8" />
        </g>

        {/* Kamera siluetleri */}
        <g opacity="0.92">
          <rect x="1232" y="530" width="138" height="74" fill="#070d12" />
          <rect x="1260" y="552" width="118" height="86" fill="#0a1118" />
          <rect x="1284" y="572" width="64" height="40" fill="#1c3442" stroke="#3a7d86" strokeWidth="3" />
          <rect x="1348" y="548" width="38" height="52" fill="#070d12" />
          <polygon points="1386,556 1430,540 1430,596 1386,580" fill="#070d12" />
          <rect x="1352" y="512" width="8" height="40" fill="#16232d" />
          <rect x="1320" y="638" width="10" height="145" fill="#070d12" />
          <rect x="1296" y="778" width="58" height="12" fill="#070d12" />
          <path d="M1338 700 L1400 792 M1310 700 L1260 792 M1338 700 L1338 792" stroke="#070d12" strokeWidth="10" fill="none" />
          <circle cx="1308" cy="562" r="7" fill="#e23c2f" />
        </g>
        <g opacity="0.8">
          <rect x="34" y="700" width="112" height="14" fill="#070d12" />
          <rect x="60" y="602" width="8" height="100" fill="#070d12" />
          <rect x="72" y="592" width="56" height="42" fill="#070d12" />
          <rect x="128" y="598" width="42" height="54" fill="#070d12" />
          <polygon points="170,608 206,594 206,648 170,638" fill="#070d12" />
          <circle cx="92" cy="588" r="6" fill="#3a7d86" />
        </g>
      </svg>

      {/* Sıcak-soğuk stüdyo ışıkları */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-[5%] top-0 h-[78%] w-[38%] bg-[linear-gradient(145deg,rgba(214,162,61,0.18),transparent_65%)] blur-2xl" />
        <div className="absolute -right-[5%] top-0 h-[78%] w-[38%] bg-[linear-gradient(215deg,rgba(58,125,134,0.28),transparent_65%)] blur-2xl" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#05090d]/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#04080b] via-[#04080b]/60 to-transparent" />
      </div>
    </div>
  );
}
