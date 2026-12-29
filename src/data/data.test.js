import { describe, expect, it } from 'vitest';
import { COUNTRIES, COUNTRY_MAP, TERM_YEARS, getCountryStart } from './countries';
import { INDICATORS, INDICATOR_KEYS, clampIndicator, formatDelta, formatIndicatorValue, isImprovement } from './indicators';
import { PLAYER_PACKAGES, SEATS, SEAT_MAP, MINISTRY_SEATS, describeSeatList, seatsForPlayerCount } from './seats';
import { DIRECTIVES, DIRECTIVE_SETS, TAG_LABELS, getDirectiveChoices } from './directives';
import { CARD_MAP, MINISTRY_CARDS, PRESIDENT_CARDS, ALL_CARD_DECKS, getCardForSeat, getDeckForSeat, validateCardCatalog, createCardDeckOrder } from './ministryCards';
import { BUBBLE_ORDER, BUBBLE_TYPES, INTERVIEW_CARDS, getInterviewForYear } from './interviewCards';
import { GLOSSARY, splitTipText } from './glossary';
import { AVATAR_KEYS, AVATAR_ROWS } from '../components/ui/PixelAvatar';

const EFFECT_KEYS = new Set(INDICATOR_KEYS);

function countWords(text) {
  return text.trim().split(/\s+/).length;
}

describe('Ülkeler', () => {
  it('5 ülke tanımlıdır ve zorunlu alanları taşır', () => {
    expect(COUNTRIES).toHaveLength(5);
    expect(COUNTRIES.map((c) => c.id)).toEqual(['tr', 'de', 'fr', 'ke', 'us']);
    for (const country of COUNTRIES) {
      expect(country.name).toBeTruthy();
      expect(country.flag).toBe(country.id);
      expect(country.capital).toBeTruthy();
      expect(country.newspaper).toBeTruthy();
      expect(country.termYears).toBe(TERM_YEARS);
      expect(country.trait.name).toBeTruthy();
      expect(country.trait.bonusText).toBeTruthy();
      expect(country.minWage.defaultValue).toBeGreaterThan(0);
      expect(country.minWage.unit).toBeTruthy();
      expect(Object.keys(country.start).sort()).toEqual([...INDICATOR_KEYS].sort());
      expect(COUNTRY_MAP[country.id]).toBe(country);
    }
  });

  it('Kenya Kapitülasyon Çıkışı bonusu: +8 baraj ve −4 dış borç', () => {
    const kenya = COUNTRY_MAP.ke;
    const start = getCountryStart('ke');
    expect(kenya.trait.name).toBe('Kapitülasyon Çıkışı');
    expect(start.powerThreshold).toBe(kenya.startPower + 8);
    expect(start.indicators.externalDebt).toBe(kenya.start.externalDebt - 4);
    expect(start.indicators.gdp).toBe(kenya.start.gdp);
    // Dönüş kopyadır; ülke başlangıç verisi değişmez.
    start.indicators.gdp = 999;
    expect(kenya.start.gdp).not.toBe(999);
  });

  it('her ülkenin ulusal özelliği başlangıç değerlerine doğru uygulanır', () => {
    for (const country of COUNTRIES) {
      const start = getCountryStart(country.id);
      expect(start.powerThreshold).toBe(country.startPower + country.trait.powerDelta);
      for (const [key, delta] of Object.entries(country.trait.effects)) {
        expect(start.indicators[key]).toBe(country.start[key] + delta);
      }
    }
  });
});

describe('Göstergeler', () => {
  it('8 gösterge ve yön kuralları tanımlıdır', () => {
    expect(INDICATORS).toHaveLength(8);
    expect(INDICATOR_KEYS).toEqual([
      'gdp',
      'inflation',
      'externalDebt',
      'domesticDebt',
      'trade',
      'education',
      'social',
      'support',
    ]);
    for (const meta of INDICATORS) {
      expect(meta.label).toBeTruthy();
      expect(['up', 'down']).toContain(meta.good);
      expect(meta.min).toBeLessThan(meta.max);
      expect(GLOSSARY[meta.tip]).toBeTruthy();
    }
  });

  it('değer kırpma, yuvarlama ve biçimlendirme çalışır', () => {
    expect(clampIndicator('inflation', -5)).toBe(0);
    expect(clampIndicator('inflation', 500)).toBe(200);
    expect(clampIndicator('support', 45.4)).toBe(45.4);
    expect(formatIndicatorValue('gdp', 4.8)).toBe('4,8%');
    expect(formatIndicatorValue('trade', 2)).toBe('+2,0 mia $');
    expect(formatIndicatorValue('education', 62)).toBe('62/100');
    expect(formatDelta('inflation', -1.2)).toBe('▼ 1,2%');
    expect(formatDelta('gdp', 0.04)).toBe('değişmedi');
    expect(formatDelta('trade', 1.5)).toBe('▲ 1,5 mia $');
  });

  it('iyileşme yönü: enflasyon ve borç düşüşü iyidir', () => {
    expect(isImprovement('inflation', -0.5)).toBe(true);
    expect(isImprovement('inflation', 0.5)).toBe(false);
    expect(isImprovement('gdp', 0.5)).toBe(true);
    expect(isImprovement('gdp', 0)).toBeNull();
    expect(isImprovement('externalDebt', -1)).toBe(true);
    expect(isImprovement('support', -2)).toBe(false);
  });
});

describe('Koltuklar ve oyuncu paketleri', () => {
  it('6 koltuk ve 5 bakanlık vardır', () => {
    expect(SEATS).toHaveLength(6);
    expect(MINISTRY_SEATS).toEqual(['treasury', 'trade', 'interior', 'foreign', 'education']);
    expect(SEAT_MAP.president.powers).toContain('2 oy');
    expect(SEAT_MAP.president.powers).toContain('1 veto');
    for (const seat of SEATS) expect(seat.title && seat.short && seat.avatar && seat.blurb).toBeTruthy();
  });

  it.each([3, 4, 5, 6])('%i oyuncuda tüm koltuklar tam bir kez dağıtılır', (count) => {
    const pack = PLAYER_PACKAGES[count];
    expect(pack).toHaveLength(count);
    const flattened = pack.flat();
    expect(flattened.sort()).toEqual(SEATS.map((seat) => seat.id).sort());
    expect(pack[0]).toEqual(['president']);
    expect(seatsForPlayerCount(count)).toBe(pack);
  });

  it('az oyuncuda çifte görevler beklenen biçimdedir', () => {
    expect(PLAYER_PACKAGES[3][0]).toEqual(['president']);
    expect(PLAYER_PACKAGES[3][1]).toEqual(['treasury', 'trade', 'education']);
    expect(PLAYER_PACKAGES[3][2]).toEqual(['interior', 'foreign']);
    expect(PLAYER_PACKAGES[4][1]).toEqual(['treasury', 'trade']);
    expect(PLAYER_PACKAGES[4][3]).toEqual(['foreign', 'education']);
    expect(PLAYER_PACKAGES[5][4]).toEqual(['foreign', 'education']);
    expect(PLAYER_PACKAGES[6].every((seatIds) => seatIds.length === 1)).toBe(true);
    expect(seatsForPlayerCount(99)).toBe(PLAYER_PACKAGES[6]);
    expect(describeSeatList(['treasury', 'trade'])).toBe('Hazine + Ticaret');
  });
});

describe('Direktifler', () => {
  it('6 direktif vardır; her yıl 3 farklı direktif sunulur', () => {
    expect(DIRECTIVES).toHaveLength(6);
    expect(DIRECTIVE_SETS).toHaveLength(TERM_YEARS);
    for (const directive of DIRECTIVES) {
      expect(TAG_LABELS[directive.alignTag]).toBeTruthy();
      for (const key of Object.keys(directive.effects)) expect(EFFECT_KEYS.has(key)).toBe(true);
      expect(Number.isFinite(directive.baraj)).toBe(true);
    }
    for (let year = 1; year <= TERM_YEARS; year += 1) {
      const choices = getDirectiveChoices(year);
      expect(choices).toHaveLength(3);
      expect(new Set(choices.map((choice) => choice.id)).size).toBe(3);
    }
    expect(getDirectiveChoices(5)).toEqual(getDirectiveChoices(1));
  });
});

describe('Bakanlık kartları', () => {
  it('120 kart (5 bakanlık + cumhurbaşkanı × 20) ve her kartta 3 seçenek vardır', () => {
    const ministryCards = Object.values(MINISTRY_CARDS).flat();
    const allCards = Object.values(ALL_CARD_DECKS).flat();
    expect(ministryCards).toHaveLength(100);
    expect(PRESIDENT_CARDS).toHaveLength(20);
    expect(allCards).toHaveLength(120);
    expect(Object.keys(CARD_MAP)).toHaveLength(120);
    for (const seatId of MINISTRY_SEATS) {
      expect(MINISTRY_CARDS[seatId]).toHaveLength(20);
    }
    const validation = validateCardCatalog();
    expect(validation.issues, validation.issues.join('\n')).toEqual([]);
    expect(validation.ok).toBe(true);

    for (const card of allCards) {
      expect(CARD_MAP[card.id]).toBe(card);
      expect([...MINISTRY_SEATS, 'president']).toContain(card.ministry);
      expect(card.title && card.context).toBeTruthy();
      expect(card.options.map((option) => option.id)).toEqual(['A', 'B', 'C']);
      for (const option of card.options) {
        expect(option.label && option.text).toBeTruthy();
        expect(Number.isFinite(option.capital)).toBe(true);
        expect(option.capital).toBeGreaterThanOrEqual(0);
        expect(Number.isFinite(option.baraj)).toBe(true);
        expect(Array.isArray(option.tags)).toBe(true);
        expect(option.tags.length).toBeGreaterThan(0);
        for (const tag of option.tags) expect(TAG_LABELS[tag]).toBeTruthy();
        for (const [key, value] of Object.entries(option.effects)) {
          expect(EFFECT_KEYS.has(key)).toBe(true);
          expect(Number.isFinite(value)).toBe(true);
          expect(value).not.toBe(0);
        }
      }
    }
  });

  it('her bakanlıkta kartlar karıştırılmış desteden seçilir ve tekrar etmez', () => {
    for (const seatId of MINISTRY_SEATS) {
      const deckOrder = { [seatId]: getDeckForSeat(seatId, { countryId: 'tr' }).map((c) => c.id).slice().reverse() };
      const first = getCardForSeat(seatId, 1, { countryId: 'tr', deckOrder, usedCardIds: [] });
      const second = getCardForSeat(seatId, 2, { countryId: 'tr', deckOrder, usedCardIds: [first.id] });
      const third = getCardForSeat(seatId, 3, { countryId: 'tr', deckOrder, usedCardIds: [first.id, second.id] });
      expect(new Set([first.id, second.id, third.id]).size).toBe(3);
      const year2 = getCardForSeat(seatId, 2, { countryId: 'tr', deckOrder, usedCardIds: [first.id] }).id;
      expect(year2).not.toBe(first.id);
      expect(getCardForSeat('unknown', 1)).toBeNull();
    }

    const a = createCardDeckOrder({ countryId: 'tr', seed: 'seed-a' });
    const b = createCardDeckOrder({ countryId: 'tr', seed: 'seed-a' });
    const c = createCardDeckOrder({ countryId: 'tr', seed: 'seed-b' });
    expect(a.treasury).toEqual(b.treasury);
    expect(a.treasury).not.toEqual(c.treasury);

    const treasuryIds = getDeckForSeat('treasury', { countryId: 'tr' }).map((c) => c.id);
    const wrapped = getCardForSeat('treasury', 99, { countryId: 'tr', deckOrder: { treasury: treasuryIds }, usedCardIds: treasuryIds });
    expect(wrapped.id).toBe(treasuryIds[0]);

    const foreignTr = getDeckForSeat('foreign', { countryId: 'tr' }).map((c) => c.id);
    const foreignKe = getDeckForSeat('foreign', { countryId: 'ke' }).map((c) => c.id);
    expect(foreignTr.length).toBe(foreignKe.length - 1);
  });
  it('ülke kilidi sadece uygun ülkede kartı gösterir', () => {
    const kenyaForeign = getDeckForSeat('foreign', { countryId: 'ke' }).map((card) => card.id);
    const turkeyForeign = getDeckForSeat('foreign', { countryId: 'tr' }).map((card) => card.id);
    expect(kenyaForeign).toContain('for_05');
    expect(turkeyForeign).not.toContain('for_05');
    expect(kenyaForeign).toHaveLength(20);
    expect(turkeyForeign).toHaveLength(19);
    expect(CARD_MAP.for_05.countryLock).toBe('ke');

    // Türkiye oyunu asla Kenya kilitli kartı çekmez.
    const trSeen = [];
    for (let year = 1; year <= 20; year += 1) {
      const card = getCardForSeat('foreign', year, { countryId: 'tr', usedCardIds: trSeen });
      expect(card.id).not.toBe('for_05');
      trSeen.push(card.id);
    }
    // Kenya oyunu kilitli karta erişebilir.
    const keIds = getDeckForSeat('foreign', { countryId: 'ke' }).map((c) => c.id);
    expect(keIds).toContain('for_05');
  });

  it('her direktif etiketi için en az bir uyumlu seçenek vardır', () => {
    const allTags = new Set(Object.values(MINISTRY_CARDS).flat().flatMap((card) => card.options.flatMap((option) => option.tags)));
    for (const tag of Object.keys(TAG_LABELS)) {
      expect(allTags.has(tag)).toBe(true);
    }
  });
});

describe('Röportaj kartları', () => {
  it('4 yıl için birer kart, her kartta 3 adım ve 3 balon cevabı vardır', () => {
    expect(INTERVIEW_CARDS).toHaveLength(TERM_YEARS);
    for (let year = 1; year <= TERM_YEARS; year += 1) {
      const card = getInterviewForYear(year);
      expect(card.year).toBe(year);
      expect(SEAT_MAP[card.preferredSeat]).toBeTruthy();
      expect(card.preferredSeat).not.toBe('president');
      expect(card.title && card.intro && card.host).toBeTruthy();
      expect(card.steps).toHaveLength(3);
      for (const step of card.steps) {
        expect(step.question).toBeTruthy();
        expect(Object.keys(step.responses).sort()).toEqual([...BUBBLE_ORDER].sort());
        for (const type of BUBBLE_ORDER) {
          const response = step.responses[type];
          expect(response.quote).toBeTruthy();
          expect(Number.isFinite(response.capital)).toBe(true);
          expect(Number.isFinite(response.baraj)).toBe(true);
          for (const key of Object.keys(response.effects)) expect(EFFECT_KEYS.has(key)).toBe(true);
        }
      }
    }
    expect(getInterviewForYear(5).id).toBe(getInterviewForYear(1).id);
  });

  it('3 balon türü tanımlıdır', () => {
    expect(BUBBLE_ORDER).toEqual(['loyalty', 'fakeOpposition', 'populist']);
    for (const type of BUBBLE_ORDER) {
      expect(BUBBLE_TYPES[type].label).toBeTruthy();
      expect(BUBBLE_TYPES[type].bg).toMatch(/^#/);
    }
  });
});

describe('Terim ipuçları', () => {
  it('her terimin açıklaması 3–6 kelimedir', () => {
    for (const [term, entry] of Object.entries(GLOSSARY)) {
      const count = countWords(entry.tip);
      expect(count, `${term}: "${entry.tip}"`).toBeGreaterThanOrEqual(3);
      expect(count, `${term}: "${entry.tip}"`).toBeLessThanOrEqual(6);
      expect(entry.pattern).toBeTruthy();
    }
  });

  it('splitTipText terimleri ve eklerini yakalar', () => {
    const parts = splitTipText('İktidar Barajı sıfırlanırsa enflasyonu ve dış borcu konuşuruz.');
    const tips = parts.filter((part) => part.type === 'tip');
    expect(tips.map((part) => part.id)).toEqual(['iktidar barajı', 'enflasyon', 'dış borç']);
    expect(tips[0].value).toBe('İktidar Barajı');
    expect(tips[1].value).toBe('enflasyonu');
    expect(tips[2].value).toBe('dış borcu');
    expect(parts.map((part) => part.value).join('')).toBe('İktidar Barajı sıfırlanırsa enflasyonu ve dış borcu konuşuruz.');
    expect(splitTipText('')).toEqual([]);
    expect(splitTipText('düz metin')).toEqual([{ type: 'text', value: 'düz metin' }]);
  });

  it('GSYH, gensoru, kral yapıcı ve eğitim terimleri de eşleşir', () => {
    const text = 'GSYH düşerken gensoru gündeme geldi; kral yapıcı ve eğitim verimliliği masada.';
    const ids = splitTipText(text)
      .filter((part) => part.type === 'tip')
      .map((part) => part.id);
    expect(ids).toEqual(['gsyh', 'gensoru', 'kral yapıcı', 'eğitim & verimlilik']);
  });
});

describe('Pixel sprite bütünlüğü', () => {
  it('tüm avatar sprite satırları 16 karakter ve 18 satırdır', () => {
    expect(AVATAR_KEYS.length).toBeGreaterThanOrEqual(6);
    for (const key of AVATAR_KEYS) {
      const rows = AVATAR_ROWS[key];
      expect(rows, key).toHaveLength(18);
      rows.forEach((row, index) => {
        expect(row.length, `${key}[${index}]`).toBe(16);
        expect(row, `${key}[${index}]`).toMatch(/^[.A-Za-z]+$/);
      });
    }
  });

  it('her koltuğun avatarı ve sunucu avatarı tanımlıdır', () => {
    for (const seat of SEATS) {
      expect(AVATAR_KEYS).toContain(seat.avatar);
    }
    expect(AVATAR_KEYS).toContain('anchor_jale');
    expect(AVATAR_KEYS).toContain('anchor_tarik');
  });
});
