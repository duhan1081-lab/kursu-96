import { TREASURY_CARDS } from './cards/treasury';
import { TRADE_CARDS } from './cards/trade';
import { INTERIOR_CARDS } from './cards/interior';
import { FOREIGN_CARDS } from './cards/foreign';
import { EDUCATION_CARDS } from './cards/education';
import { PRESIDENT_CARDS } from './cards/president';
import { MINISTRY_SEATS, SEAT_MAP } from './seats';

export { PRESIDENT_CARDS };

export const MINISTRY_CARDS = {
  treasury: TREASURY_CARDS,
  trade: TRADE_CARDS,
  interior: INTERIOR_CARDS,
  foreign: FOREIGN_CARDS,
  education: EDUCATION_CARDS,
};

export const ALL_CARD_DECKS = {
  ...MINISTRY_CARDS,
  president: PRESIDENT_CARDS,
};

const ALL_CARDS = Object.values(ALL_CARD_DECKS).flat();
export const CARD_MAP = Object.fromEntries(ALL_CARDS.map((card) => [card.id, card]));

function isCardAllowed(card, { countryId } = {}) {
  if (!card) return false;
  if (!card.countryLock) return true;
  return card.countryLock === countryId;
}

export function getDeckForSeat(seatId, { countryId } = {}) {
  const list = ALL_CARD_DECKS[seatId];
  if (!list || !list.length) return [];
  return list.filter((card) => isCardAllowed(card, { countryId }));
}

export function getMinistryDeck(seatId, options = {}) {
  if (!MINISTRY_SEATS.includes(seatId)) return [];
  return getDeckForSeat(seatId, options);
}

export function getCardForSeat(seatId, year = 1, context = {}) {
  const list = getDeckForSeat(seatId, context);
  if (!list.length) return null;
  const used = new Set(context.usedCardIds ?? []);
  const unused = list.filter((card) => !used.has(card.id));
  const pool = unused.length ? unused : list; // havuz biterse (normalde olmaz) başa sar
  const index = (Math.max(1, year) - 1) % pool.length;
  return pool[index];
}

export function listAllCards() {
  return [...ALL_CARDS];
}

export function validateCardCatalog() {
  const issues = [];
  const seenIds = new Set();
  for (const [seatId, deck] of Object.entries(ALL_CARD_DECKS)) {
    if (!Array.isArray(deck) || deck.length === 0) issues.push(`${seatId}: boş deste`);
    for (const card of deck ?? []) {
      if (!card.id) issues.push(`${seatId}: id eksik`);
      if (seenIds.has(card.id)) issues.push(`${seatId}: tekrar eden id ${card.id}`);
      seenIds.add(card.id);
      if (card.ministry !== seatId) issues.push(`${card.id}: ministry=${card.ministry} beklenen=${seatId}`);
      if (!card.title || !card.context) issues.push(`${card.id}: title/context eksik`);
      if (!Array.isArray(card.options) || card.options.length !== 3) issues.push(`${card.id}: 3 seçenek olmalı`);
      const optionIds = new Set();
      for (const option of card.options ?? []) {
        if (optionIds.has(option.id)) issues.push(`${card.id}: seçenek id tekrarı ${option.id}`);
        optionIds.add(option.id);
        if (!option.label || !option.text) issues.push(`${card.id}/${option.id}: label/text eksik`);
        if (!Number.isFinite(option.capital) || option.capital < 0) issues.push(`${card.id}/${option.id}: capital geçersiz`);
        if (!Number.isFinite(option.baraj)) issues.push(`${card.id}/${option.id}: baraj geçersiz`);
        if (!option.effects || typeof option.effects !== 'object') issues.push(`${card.id}/${option.id}: effects eksik`);
        if (!Array.isArray(option.tags) || option.tags.length === 0) issues.push(`${card.id}/${option.id}: tags eksik`);
      }
      if (card.countryLock && !['tr', 'de', 'fr', 'ke', 'us'].includes(card.countryLock)) {
        issues.push(`${card.id}: bilinmeyen countryLock ${card.countryLock}`);
      }
      if (seatId !== 'president' && !SEAT_MAP[seatId]) issues.push(`${seatId}: bilinmeyen koltuk`);
    }
  }
  return { ok: issues.length === 0, issues, total: ALL_CARDS.length };
}
