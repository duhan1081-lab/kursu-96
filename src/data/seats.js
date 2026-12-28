export const SEATS = [
  {
    id: 'president',
    title: 'Cumhurbaşkanı',
    short: 'Cumhurbaşkanı',
    role: 'Lider',
    avatar: 'president',
    color: '#b93127',
    blurb: 'Direktif verir, mecliste 2 oy kullanır, yılda 1 kez veto hakkını kullanabilir.',
    powers: ['Direktif', '2 oy', '1 veto'],
  },
  {
    id: 'treasury',
    title: 'Hazine & Ekonomi Bakanı',
    short: 'Hazine',
    role: 'Para ve bütçe',
    avatar: 'treasury',
    color: '#2e6a55',
    blurb: 'Enflasyon, borç ve bütçe dengesinden sorumludur.',
    powers: ['Para politikası', 'Bütçe'],
  },
  {
    id: 'trade',
    title: 'Ticaret & Sanayi Bakanı',
    short: 'Ticaret',
    role: 'Üretim ve dış ticaret',
    avatar: 'trade',
    color: '#b78224',
    blurb: 'İhracat, sanayi yatırımları ve ticaret dengesinden sorumludur.',
    powers: ['Sanayi', 'Dış ticaret'],
  },
  {
    id: 'interior',
    title: 'İçişleri Bakanı',
    short: 'İçişleri',
    role: 'Kamu düzeni',
    avatar: 'interior',
    color: '#263d68',
    blurb: 'Sokakta sükûnet, güvenlik ve sosyal huzurdan sorumludur.',
    powers: ['Güvenlik', 'Sosyal huzur'],
  },
  {
    id: 'foreign',
    title: 'Dışişleri Bakanı',
    short: 'Dışişleri',
    role: 'Diplomasi',
    avatar: 'foreign',
    color: '#1d6a70',
    blurb: 'Dış borç görüşmeleri, ittifaklar ve uluslararası itibarı yönetir.',
    powers: ['Diplomasi', 'Dış borç'],
  },
  {
    id: 'education',
    title: 'Eğitim & Sosyal Bakanı',
    short: 'Eğitim & Sosyal',
    role: 'Beşeri sermaye',
    avatar: 'education',
    color: '#5b3168',
    blurb: 'Eğitim, verimlilik ve sosyal politikaları yürütür.',
    powers: ['Eğitim', 'Sosyal politika'],
  },
];

export const SEAT_MAP = Object.fromEntries(SEATS.map((seat) => [seat.id, seat]));

// Oyuncu sayısına göre koltuk dağılımı. Az oyuncuda bakanlıklar çifte görevle birleşir.
export const PLAYER_PACKAGES = {
  3: [
    ['president'],
    ['treasury', 'trade', 'education'],
    ['interior', 'foreign'],
  ],
  4: [
    ['president'],
    ['treasury', 'trade'],
    ['interior'],
    ['foreign', 'education'],
  ],
  5: [
    ['president'],
    ['treasury'],
    ['trade'],
    ['interior'],
    ['foreign', 'education'],
  ],
  6: [
    ['president'],
    ['treasury'],
    ['trade'],
    ['interior'],
    ['foreign'],
    ['education'],
  ],
};

export const MINISTRY_SEATS = ['treasury', 'trade', 'interior', 'foreign', 'education'];

export function seatsForPlayerCount(count) {
  return PLAYER_PACKAGES[count] ?? PLAYER_PACKAGES[6];
}

export function describeSeatList(seatIds) {
  return seatIds.map((id) => SEAT_MAP[id]?.short ?? id).join(' + ');
}
