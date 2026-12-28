const BLANK = '................';

const PRESIDENT_ROWS = [
  BLANK,
  '.....HHHHHH.....',
  '....HHHHHHHH....',
  '...HHSSSSSSHH...',
  '...HSSSSSSSSH...',
  '...SSSSSSSSSS...',
  '...SEESSSSEES...',
  '...SSSSSSSSSS...',
  '....SSSSSSSS....',
  '....SSSMMSSS....',
  '.....SSSSSS.....',
  '....BBCCCCBB....',
  '..BBBBCTTCBBBB..',
  '.BBBBBCTTCBBBBB.',
  'BBBBBBCTTCBBBBBB',
  'BBbBBBCTTCBBBbBB',
  'BBbBBBCTTCBBBbBB',
  BLANK,
];

const TREASURY_ROWS = [
  BLANK,
  '....HHHHHHHH....',
  '...HHHHHHHHHH...',
  '...HHSSSSSSHH...',
  '...HSSSSSSSSH...',
  '...SSSSSSSSSS...',
  '...GEEGGGGEEG...',
  '...GEEGGGGEEG...',
  '....SSSSSSSS....',
  '....SSMMMMSS....',
  '.....SSSSSS.....',
  '....BBCCCCBB....',
  '..BBBBCTTCBBBB..',
  '.BBBBBCTTCBBBBB.',
  'BBBBBBCTTCBBBBBB',
  'BBbBBBCTTCBBBbBB',
  'BBbBBBCTTCBBBbBB',
  BLANK,
];

const TRADE_ROWS = [
  BLANK,
  '.....HHHHHH.....',
  '....HHHHHHHH....',
  '...HHSSSSSSHH...',
  '...HSSSSSSSSH...',
  '...SSSSSSSSSS...',
  '..SSEESSSSEESS..',
  '...SSSSSSSSSS...',
  '....SSSSSSSS....',
  '....SMMMMMMS....',
  '.....SSSSSS.....',
  '....BBCCCCBB....',
  '..BBBBCTTCBBBB..',
  '.BBBBBCTTCBBBBB.',
  'BBBBBBCTTCBBBBBB',
  'BBbBABCTTCBABbBB',
  'BBbBBBCTTCBBBbBB',
  BLANK,
];

const INTERIOR_ROWS = [
  BLANK,
  '....NNNNNNNN....',
  '...NNNNNNNNNN...',
  '..NNNNNNNNNNNN..',
  '..NNNNNNNNNNNN..',
  '....HHHHHHHH....',
  '...SSSSSSSSSS...',
  '...SEESSSSEES...',
  '....SSSSSSSS....',
  '....SHHHHHHS....',
  '....SSHHHHSS....',
  '....BBCCCCBB....',
  '..BBBBCTTCBBBB..',
  '.BBBBBCTTCBBBBB.',
  'BBBBABCTTCBABBBB',
  'BBbBBBCTTCBBBbBB',
  'BBbBBBCTTCBBBbBB',
  BLANK,
];

const FOREIGN_ROWS = [
  BLANK,
  '....HHHHHHHH....',
  '...HHHHHHHHHH...',
  '..HHHHSSSSHHHH..',
  '..HHHSSSSSSHHH..',
  '..HHSSSSSSSSHH..',
  '..HHSEESSEESHH..',
  '..HHSSSSSSSSHH..',
  '..HH.SSSSSS.HH..',
  '..H..SSLLSS..H..',
  '.....SSSSSS.....',
  '....BCCCCCCB....',
  '..BBBBCTTCBBBB..',
  '.BBBBBCTTCBBBBB.',
  'BBBBBBCTTCBBBBBB',
  'BBbBBBCTTCBBBbBB',
  'BBbBBBCTTCBBBbBB',
  BLANK,
];

const EDUCATION_ROWS = [
  BLANK,
  '..H.HHHHHHHH.H..',
  '.HHHHHHHHHHHHHH.',
  '.HHHHSSSSSSHHHH.',
  '.HHHSSSSSSSSHHH.',
  '..HHSSSSSSSSHH..',
  '...SEESSSSEES...',
  '...SSSSSSSSSS...',
  '....SSSSSSSS....',
  '....SSMMMMSS....',
  '.....SSSSSS.....',
  '....BBAAAABB....',
  '..BBBBCCCCBBBB..',
  '.BBBBBCCCCBBBBB.',
  'BBBBBBCCCCBBBBBB',
  'BBbBBBCCCCBBBbBB',
  'BBbBBBCCCCBBBbBB',
  BLANK,
];

const AVATARS = {
  president: {
    rows: PRESIDENT_ROWS,
    palette: {
      H: '#d7d5ce', S: '#e8b688', E: '#17130f', M: '#7c3e31',
      B: '#223252', b: '#17233b', C: '#f3ead6', T: '#b52f27',
    },
  },
  treasury: {
    rows: TREASURY_ROWS,
    palette: {
      H: '#3c2b1f', S: '#e7b386', E: '#17130f', G: '#17130f', M: '#6d3628',
      B: '#2c6852', b: '#1c4637', C: '#f3ebd8', T: '#d9a441',
    },
  },
  trade: {
    rows: TRADE_ROWS,
    palette: {
      H: '#2c1d14', S: '#e9ae7a', E: '#17130f', M: '#5b2c1c',
      B: '#c99531', b: '#906619', A: '#805214', C: '#f2e8d0', T: '#1f5f63',
    },
  },
  interior: {
    rows: INTERIOR_ROWS,
    palette: {
      N: '#1d355e', H: '#3d2a1e', S: '#dca175', E: '#17130f', M: '#2e1d15',
      B: '#1c2a48', b: '#111c33', C: '#ece3cd', T: '#b23a2e', A: '#d9aa3d',
    },
  },
  foreign: {
    rows: FOREIGN_ROWS,
    palette: {
      H: '#3b2418', S: '#edc29d', E: '#17130f', L: '#b83232',
      B: '#1e6468', b: '#124246', C: '#f5ecd7', T: '#e0b24a',
    },
  },
  education: {
    rows: EDUCATION_ROWS,
    palette: {
      H: '#2d1d15', S: '#d99d70', E: '#17130f', M: '#7d2f2f',
      B: '#5b2d61', b: '#3b1b40', C: '#f3ead4', A: '#d9a441',
    },
  },
  anchor_jale: {
    rows: FOREIGN_ROWS,
    palette: {
      H: '#5b3320', S: '#f0c7a4', E: '#17130f', L: '#c0392b',
      B: '#8f2d2d', b: '#5f1c1c', C: '#f6ecd8', T: '#e7c15c',
    },
  },
  anchor_tarik: {
    rows: PRESIDENT_ROWS,
    palette: {
      H: '#5c534a', S: '#e2b08a', E: '#17130f', M: '#6b3b2c',
      B: '#24364f', b: '#162338', C: '#f4ecd9', T: '#b13a2e',
    },
  },
};

export const AVATAR_KEYS = Object.keys(AVATARS);
export const AVATAR_ROWS = Object.fromEntries(Object.entries(AVATARS).map(([key, avatar]) => [key, avatar.rows]));

export default function PixelAvatar({ variant = 'president', size = 64, className = '', title, framed = true }) {
  const avatar = AVATARS[variant] ?? AVATARS.president;
  const rects = [];
  avatar.rows.forEach((row, y) => {
    [...row].forEach((char, x) => {
      const fill = avatar.palette[char];
      if (fill) rects.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fill} />);
    });
  });
  const svg = (
    <svg
      viewBox="0 0 16 18"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      role="img"
      aria-label={title || `${variant} avatarı`}
      className="block"
      style={{ imageRendering: 'pixelated' }}
    >
      {rects}
    </svg>
  );
  if (!framed) return <span className={className}>{svg}</span>;
  return (
    <span
      className={`inline-flex shrink-0 items-end justify-center overflow-hidden border-[3px] border-ink bg-[#d8c59f] shadow-pixelSm ${className}`}
      style={{ width: size, height: size }}
      title={title}
    >
      {svg}
    </span>
  );
}
