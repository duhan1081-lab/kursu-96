export const BUBBLE_TYPES = {
  loyalty: {
    id: 'loyalty',
    label: 'Sadakat',
    full: 'Sadakat Balonu',
    short: 'Lideri savunur',
    desc: 'Lideri ve kararı savunur; düzen primi kazandırır.',
    color: '#2f6fa3',
    bg: '#dcebf7',
    ink: '#173a5c',
  },
  fakeOpposition: {
    id: 'fakeOpposition',
    label: 'Fake Muhalefet',
    full: 'Fake Muhalefet Balonu',
    short: 'Muhalif görünür',
    desc: 'Muhalif görünür ama sistemi sarsmaz; seçmeni tavlar.',
    color: '#c56a1f',
    bg: '#f8e6cf',
    ink: '#69360d',
  },
  populist: {
    id: 'populist',
    label: 'Kaçamak / Popülist',
    full: 'Kaçamak / Popülist Balonu',
    short: 'Soruyu saptırır',
    desc: 'Soruyu saptırır, gönül okşar; faturası yarına kalır.',
    color: '#a5326a',
    bg: '#f7ddea',
    ink: '#5b1a3a',
  },
};

export const BUBBLE_ORDER = ['loyalty', 'fakeOpposition', 'populist'];

export const INTERVIEW_CARDS = [
  {
    id: 'interview_enflasyon',
    year: 1,
    preferredSeat: 'treasury',
    title: 'Enflasyon Cebi Yakıyor',
    chyron: 'SON DAKİKA: MARKET FİYATLARI MASADA',
    host: 'Jale Arıkan',
    intro: 'Kanal 90 Ana Haber canlı yayınında stüdyo gerilimi yüksek. Sunucu ilk soruyu savuruyor.',
    steps: [
      {
        question:
          'Sayın bakan, markette fiyatlar her hafta artıyor. Enflasyonu neden hâlâ düşüremediniz?',
        responses: {
          loyalty: {
            quote:
              'Hükümetimiz fiyat istikrarı için gece gündüz çalışıyor. Zor bir küresel dönemden geçiyoruz.',
            effects: { support: 1 },
            capital: 2,
            baraj: 1,
          },
          fakeOpposition: {
            quote:
              'Bu iktidarın enflasyonu unuttuğu kesin! Yine de parti disiplinine sonuna kadar bağlıyım.',
            effects: { support: 1, social: -1 },
            capital: 1,
            baraj: 0,
          },
          populist: {
            quote:
              'Enflasyon ne ki? Bizim derdimiz vatandaşın cebi! Herkese makarna, kömür, bir de umut...',
            effects: { support: 2, inflation: 0.3 },
            capital: 2,
            baraj: -1,
          },
        },
      },
      {
        question: 'Çözümünüz ne? Faizi mi artıracaksınız, vergiyi mi?',
        responses: {
          loyalty: {
            quote:
              'Talimat neyse o! Cumhurbaşkanımızın çizdiği istikrar hattında faiz de vergi de disiplinle yönetilir.',
            effects: { inflation: -0.3, social: -1 },
            capital: 2,
            baraj: 1,
          },
          fakeOpposition: {
            quote:
              'Faiz de vergi de yanlış. Ama seçim gelmeden kimseyi üzmeyeceğiz, merak etmeyin.',
            effects: { support: 1, inflation: 0.2 },
            capital: 1,
            baraj: 0,
          },
          populist: {
            quote:
              'Vergiyi zenginin kürküne, faizi tefecinin defterine yazarız. Sıradan vatandaşa bir kuruş yok!',
            effects: { support: 2, domesticDebt: 0.8 },
            capital: 2,
            baraj: -1,
          },
        },
      },
      {
        question: 'Son olarak seçmene bir söz verir misiniz?',
        responses: {
          loyalty: {
            quote: 'İstikrar sürecek, reformlar devam edecek. Liderimizin arkasında tek yüreğiz.',
            effects: { support: 1, social: 1 },
            capital: 2,
            baraj: 2,
          },
          fakeOpposition: {
            quote: 'Bir sonraki seçimde hesaplaşacağız... Yani tabii ki partimizin kararı neyse o.',
            effects: { support: 1 },
            capital: 1,
            baraj: 0,
          },
          populist: {
            quote: 'Her haneye çeyrek altın, her mutfağa bedava ekmek! Söz mü? Söz!',
            effects: { support: 3, inflation: 0.4, domesticDebt: 0.8 },
            capital: 2,
            baraj: -2,
          },
        },
      },
    ],
  },
  {
    id: 'interview_yolsuzluk',
    year: 2,
    preferredSeat: 'interior',
    title: 'Usulsüzlük Dosyası Kamerada',
    chyron: 'ÖZEL YAYIN: İHALE BELGELERİ SIZDI',
    host: 'Tarık Bulut',
    intro: 'Kanal 90’ın özel yayınında ekrana belgeler geliyor. Sunucu dosyayı masaya vuruyor.',
    steps: [
      {
        question:
          'İhale belgeleri ortada: milyarlar buhar oldu. Bu usulsüzlüğü nasıl açıklıyorsunuz?',
        responses: {
          loyalty: {
            quote:
              'Söz konusu ihale hukuka uygundur. Yargı süreci işliyor, hükümetimizin arkasındayız.',
            effects: { social: 1 },
            capital: 2,
            baraj: 1,
          },
          fakeOpposition: {
            quote:
              'Bu dosya kabul edilemez! Ama sorumluları parti içinde konuşmak lazım... şimdi değil.',
            effects: { support: 1, social: -1 },
            capital: 1,
            baraj: 0,
          },
          populist: {
            quote:
              'Belge mi? Ben size daha çarpıcı bir şey söyleyeyim: Bu milletin cebindeki para buharlaştı!',
            effects: { support: 2, inflation: 0.2 },
            capital: 2,
            baraj: -1,
          },
        },
      },
      {
        question: 'Bağımsız soruşturma çağrılarına neden sessiz kalıyorsunuz?',
        responses: {
          loyalty: {
            quote:
              'Kurumlarımıza güveniyoruz. Talimat gelirse dosya en ince ayrıntısına kadar incelenir.',
            effects: { social: 1 },
            capital: 2,
            baraj: 1,
          },
          fakeOpposition: {
            quote:
              'Soruşturma açılsın tabii. Yeter ki muhalefetin dosyalarıyla karıştırılmasın.',
            effects: { support: 1, social: -1 },
            capital: 1,
            baraj: 0,
          },
          populist: {
            quote:
              'Asıl skandal bu ülkeye zam yapanlardır! Onların belgelerini konuşalım biraz da.',
            effects: { support: 2, social: -1 },
            capital: 2,
            baraj: -1,
          },
        },
      },
      {
        question: 'Vatandaş size nasıl güvensin?',
        responses: {
          loyalty: {
            quote: 'Şeffaf yönetim ve liderimizin kararlı duruşu en büyük teminatımızdır.',
            effects: { support: 1, social: 1 },
            capital: 2,
            baraj: 2,
          },
          fakeOpposition: {
            quote: 'Güvenmiyorsanız haklısınız. Ama bizi de seçmek zorundasınız, başka çare yok!',
            effects: { support: 1 },
            capital: 2,
            baraj: 0,
          },
          populist: {
            quote:
              'Bana güvenmeyen, bu stüdyodaki kahve fiyatına baksın! Herkese bedava çay, simit, adalet!',
            effects: { support: 3, inflation: 0.3, domesticDebt: 0.6 },
            capital: 2,
            baraj: -2,
          },
        },
      },
    ],
  },
  {
    id: 'interview_borc',
    year: 3,
    preferredSeat: 'foreign',
    title: 'Dış Borç Dosyası: Kredi mi, Egemenlik mi?',
    chyron: 'SON DAKİKA: DIŞ BORÇ GÖRÜŞMELERİ ZİRVE YAPTI',
    host: 'Jale Arıkan',
    intro: 'Uluslararası kredi kuruluşunun heyeti başkentte. Stüdyoda hava elektrikli.',
    steps: [
      {
        question:
          'Dış borç yükü milli gelirin yarısına dayandı. Yeni kredi şartlarını kabul edecek misiniz?',
        responses: {
          loyalty: {
            quote:
              'Hükümetimizin masaya koyduğu program piyasaları tatmin edecek. Ortak akılla hareket ediyoruz.',
            effects: { externalDebt: -0.5 },
            capital: 2,
            baraj: 1,
          },
          fakeOpposition: {
            quote:
              'Bu borç yükü iktidarın eseri! Ama kredi görüşmesinde biz de evet diyeceğiz, çünkü başka planımız yok.',
            effects: { support: 1, externalDebt: 0.2 },
            capital: 1,
            baraj: 0,
          },
          populist: {
            quote:
              'Ne kredisi? Biz kendi yağımızla kavruluruz! Herkese bir tencere, bir de değişmez “yerli ve milli” söylem!',
            effects: { support: 2, externalDebt: 0.5 },
            capital: 2,
            baraj: -1,
          },
        },
      },
      {
        question: 'Faiz lobisi mi dış borç mu? Suçlu kim?',
        responses: {
          loyalty: {
            quote: 'Spekülasyonla mücadele ediyoruz. Talimat istikrar, hedef güven.',
            effects: { externalDebt: -0.4, inflation: -0.2 },
            capital: 2,
            baraj: 1,
          },
          fakeOpposition: {
            quote:
              'Suçlu tabii ki iktidar... ama aynı zamanda faiz lobisi, dış güçler ve tabii ki muhalefet.',
            effects: { support: 1, social: -1 },
            capital: 1,
            baraj: 0,
          },
          populist: {
            quote:
              'Suçlu, cebinde parası olmayanı suçlayanlardır! Ben halkın yanındayım, gerisi teferruat.',
            effects: { support: 2, social: -1 },
            capital: 2,
            baraj: -1,
          },
        },
      },
      {
        question: 'Peki bu borcu kim ödeyecek?',
        responses: {
          loyalty: {
            quote: 'Reformlarla büyüyecek, borcumuzu da alnımızın akıyla ödeyeceğiz.',
            effects: { support: 1, externalDebt: -0.5 },
            capital: 2,
            baraj: 2,
          },
          fakeOpposition: {
            quote:
              'Elbette vergi mükellefi ödeyecek. Ama bunu seçimden sonra konuşsak daha iyi olur.',
            effects: { support: 1, social: -1 },
            capital: 2,
            baraj: 0,
          },
          populist: {
            quote:
              'Borcu “onlar” ödeyecek! Biz sadece halka para dağıtacağız; hesabı bir sonraki nesil düşünsün.',
            effects: { support: 3, externalDebt: 0.8, inflation: 0.3 },
            capital: 2,
            baraj: -2,
          },
        },
      },
    ],
  },
  {
    id: 'interview_ucret',
    year: 4,
    preferredSeat: 'education',
    title: 'Asgari Ücret ve Seçim Vaatleri',
    chyron: 'CANLI: ASGARİ ÜCRET KOMİSYONU STÜDYODA',
    host: 'Tarık Bulut',
    intro: 'Seçim atmosferi stüdyoya dolmuş. Sunucu mikrofonu uzatıyor.',
    steps: [
      {
        question:
          'Asgari ücret komisyonu köşeye sıkıştı. Çalışan enflasyon altında eziliyor, işveren maliyetten yakınıyor. Ne yapacaksınız?',
        responses: {
          loyalty: {
            quote:
              'Komisyonun aldığı karar bizim için baştacıdır. Hükümetimiz çalışanı da işvereni de koruyacak.',
            effects: { social: 1 },
            capital: 2,
            baraj: 1,
          },
          fakeOpposition: {
            quote:
              'Bu hükümetin ücret politikası çökmüştür! Ama komisyon kararına uymamak da olmaz şimdi.',
            effects: { support: 1, social: -1 },
            capital: 1,
            baraj: 0,
          },
          populist: {
            quote:
              'Asgari ücreti iki katına çıkaracağım! Kaynağı mı? Kolonya vergisiyle hallederiz, merak etmeyin!',
            effects: { support: 2, inflation: 0.4 },
            capital: 2,
            baraj: -1,
          },
        },
      },
      {
        question: 'Ekonomistler “bu vaatler enflasyonu azdırır” diyor. Ne diyeceksiniz?',
        responses: {
          loyalty: {
            quote:
              'Ekonomistlerin senaryolarını değil, hükümetimizin istikrar programını konuşalım.',
            effects: { inflation: -0.2, social: 1 },
            capital: 2,
            baraj: 1,
          },
          fakeOpposition: {
            quote: 'Ekonomistler haklı olabilir. Ama seçmene bunu anlatmak siyasi intihar olur, değil mi?',
            effects: { support: 1 },
            capital: 1,
            baraj: 0,
          },
          populist: {
            quote: 'Ekonomist kim ya? Vatandaşın cebine bakın! Herkese çift maaş, herkese tatil!',
            effects: { support: 3, inflation: 0.5 },
            capital: 2,
            baraj: -2,
          },
        },
      },
      {
        question: 'Seçim gecesi için son mesajınız?',
        responses: {
          loyalty: {
            quote: 'Sandıkta istikrar kazanacak. Liderimizin yanında, yeni dönemde de göreve hazırız.',
            effects: { support: 1, social: 1 },
            capital: 2,
            baraj: 2,
          },
          fakeOpposition: {
            quote: 'Seçim gecesi her şey netleşecek. Biz de kazananın yanında oluruz nasılsa...',
            effects: { support: 2 },
            capital: 2,
            baraj: 0,
          },
          populist: {
            quote:
              'Sandıkta bize oy verene kadar herkese mutluluk sözü! Sonrası... sonrası da bir çaresine bakarız.',
            effects: { support: 3, inflation: 0.3, social: -1 },
            capital: 2,
            baraj: -2,
          },
        },
      },
    ],
  },
];

export const INTERVIEW_MAP = Object.fromEntries(INTERVIEW_CARDS.map((card) => [card.id, card]));

export function createInterviewOrder(seed = 1) {
  // deterministic Fisher-Yates using inline LCG to avoid cross-module import
  const str = String(seed ?? '');
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  let t = (h >>> 0) || 1;
  const rng = () => { t += 0x6d2b79f5; let x = Math.imul(t ^ (t >>> 15), t | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const arr = INTERVIEW_CARDS.map((c) => c.id);
  for (let i = arr.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}

export function getInterviewForYear(year, context = {}) {
  const order = Array.isArray(context.order) ? context.order : (context.shuffleSeed !== undefined && context.shuffleSeed !== null ? createInterviewOrder(context.shuffleSeed) : null);
  if (order && order.length > 0) {
    const idx = (Math.max(1, year) - 1) % order.length;
    const id = order[idx];
    return INTERVIEW_MAP[id] ?? INTERVIEW_CARDS[(year - 1) % INTERVIEW_CARDS.length];
  }
  return INTERVIEW_CARDS.find((card) => card.year === year) ?? INTERVIEW_CARDS[(year - 1) % INTERVIEW_CARDS.length];
}
