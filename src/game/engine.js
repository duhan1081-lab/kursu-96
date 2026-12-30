import { COUNTRY_MAP, COUNTRIES, TERM_YEARS, getCountryStart } from '../data/countries';
import { INDICATORS, INDICATOR_KEYS, clampIndicator, roundIndicator } from '../data/indicators';
import { MINISTRY_SEATS, SEATS, SEAT_MAP, PLAYER_PACKAGES, describeSeatList, seatsForPlayerCount } from '../data/seats';
import { ALIGN_BONUS, getDirectiveChoices } from '../data/directives';
import { getCardForSeat, createCardDeckOrder } from '../data/ministryCards';
import { BUBBLE_TYPES, getInterviewForYear, createInterviewOrder } from '../data/interviewCards';
import { buildNewspaperStory } from './newspaper';

export const CONFIDENCE_BONUS = { baraj: 4, effects: { support: 1 } };
export const CENSURE_PENALTY = { baraj: -14, effects: { support: -4, social: -1 } };
export const VETO_COST = { baraj: -2, effects: {} };
export const STARTING_CAPITAL = 5;
const VOTE_ORDER = SEATS.map((seat) => seat.id);
const ANNUAL_DECISION_SEATS = SEATS.map((seat) => seat.id);

export const SCENE_BY_PHASE = {
  lobby: 'lobby',
  president_vote: 'president_election',
  cabinet_assign: 'cabinet_assign',
  parliament_budget: 'parliament',
  parliament_directive: 'parliament',
  parliament_president: 'parliament',
  parliament_decision: 'parliament',
  parliament_vote: 'parliament',
  parliament_veto: 'parliament',
  parliament_result: 'parliament',
  interview_dialogue: 'interview',
  interview_done: 'interview',
  newspaper: 'newspaper',
  election_ballot: 'election',
  election_capital: 'election',
  election_kingmaker: 'election',
  election_headline: 'election',
  collapsed: 'collapse',
  coup_crisis: 'coup',
};

export const BUDGET_LEVELS = {
  cut: { id: 'cut', label: 'Kıs', mult: 0.75, loyalty: -4, baraj: -1 },
  normal: { id: 'normal', label: 'Normal', mult: 1, loyalty: 0, baraj: 0 },
  boost: { id: 'boost', label: 'Yüksek', mult: 1.2, loyalty: 3, baraj: 0 },
};
export const BUDGET_LEVEL_IDS = ['cut', 'normal', 'boost'];

export const POLICY_DEFS = {
  treasury: { title: 'Mali Duruş', options: [{ id: 'austerity', label: 'Kemer Sıkma' }, { id: 'balanced', label: 'Dengeli' }, { id: 'expansion', label: 'Genişleme' }] },
  trade: { title: 'Ticaret Hattı', options: [{ id: 'protection', label: 'Korumacı' }, { id: 'balanced', label: 'Dengeli' }, { id: 'open', label: 'Serbestleşme' }] },
  interior: { title: 'İç Güvenlik', options: [{ id: 'hardline', label: 'Sert Güvenlik' }, { id: 'balanced', label: 'Dengeli' }, { id: 'liberal', label: 'Özgürlükçü' }] },
  foreign: { title: 'Dış Politika', options: [{ id: 'inward', label: 'İçe Dönük' }, { id: 'balanced', label: 'Dengeli' }, { id: 'outward', label: 'Dışa Açık' }] },
  education: { title: 'Sosyal Politika', options: [{ id: 'saving', label: 'Tasarruf' }, { id: 'balanced', label: 'Dengeli' }, { id: 'invest', label: 'Yatırım' }] },
};

// Democracy 4 tarzı bakanlık bazlı mikro politika/kurum ayarları.
export const MICRO_POLICY_DEFS = {
  treasury: {
    title: 'Hazine & Ekonomi',
    policies: [
      { id: 'tax_rate', title: 'Vergi Oranı', options: [
        { id: 'low', label: 'Düşük', effects: { gdp: 0.2, support: 1, domesticDebt: 1 }, diligenceDelta: 1, coupPressureDelta: -1 },
        { id: 'mid', label: 'Orta', effects: { gdp: 0.0, support: 0.0, domesticDebt: 0.0 }, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'high', label: 'Yüksek', effects: { gdp: -0.2, support: -1, domesticDebt: -1, inflation: -0.1 }, diligenceDelta: 1, coupPressureDelta: 1 },
      ], defaultOptionId: 'mid' },
      { id: 'interest_policy', title: 'Faiz Politikası', options: [
        { id: 'loose', label: 'Gevşek', effects: { gdp: 0.2, inflation: 0.4, domesticDebt: 1 }, diligenceDelta: -1, coupPressureDelta: 0 },
        { id: 'neutral', label: 'Nötr', effects: { inflation: 0.0 }, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'tight', label: 'Sıkı', effects: { inflation: -0.4, gdp: -0.2, domesticDebt: -1 }, diligenceDelta: 1, coupPressureDelta: 0 },
      ], defaultOptionId: 'neutral' },
      { id: 'spending', title: 'Kamu Harcaması', options: [
        { id: 'cut', label: 'Kısık', effects: { domesticDebt: -1, support: -1, social: -1 }, diligenceDelta: 1, coupPressureDelta: 1 },
        { id: 'balanced', label: 'Dengeli', effects: {}, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'expand', label: 'Geniş', effects: { domesticDebt: 1, support: 1, gdp: 0.1 }, diligenceDelta: -1, coupPressureDelta: -1 },
      ], defaultOptionId: 'balanced' },
    ],
  },
  trade: {
    title: 'Ticaret & Sanayi',
    policies: [
      { id: 'tariffs', title: 'Gümrük Rejimi', options: [
        { id: 'open', label: 'Açık', effects: { trade: -0.2, gdp: 0.2, inflation: -0.1 }, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'balanced', label: 'Dengeli', effects: {}, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'protective', label: 'Korumacı', effects: { trade: 0.3, inflation: 0.2, gdp: -0.1 }, diligenceDelta: 1, coupPressureDelta: 0 },
      ], defaultOptionId: 'balanced' },
      { id: 'export_support', title: 'İhracat Teşviki', options: [
        { id: 'low', label: 'Düşük', effects: { domesticDebt: -0.1, trade: -0.1 }, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'mid', label: 'Orta', effects: { trade: 0.2, domesticDebt: 0.1 }, diligenceDelta: 1, coupPressureDelta: 0 },
        { id: 'high', label: 'Yüksek', effects: { trade: 0.5, domesticDebt: 0.3, gdp: 0.1 }, diligenceDelta: 1, coupPressureDelta: -1 },
      ], defaultOptionId: 'mid' },
      { id: 'industry_policy', title: 'Sanayi Politikası', options: [
        { id: 'market', label: 'Piyasa', effects: { gdp: 0.2, support: -0.1 }, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'mixed', label: 'Karma', effects: { gdp: 0.1, support: 0.1 }, diligenceDelta: 1, coupPressureDelta: 0 },
        { id: 'state_led', label: 'Devletçi', effects: { support: 0.3, domesticDebt: 0.3, trade: -0.1 }, diligenceDelta: -1, coupPressureDelta: 0 },
      ], defaultOptionId: 'mixed' },
    ],
  },
  interior: {
    title: 'İçişleri',
    policies: [
      { id: 'security', title: 'Asayiş Sertliği', options: [
        { id: 'soft', label: 'Yumuşak', effects: { social: 0.3, support: -0.1 }, diligenceDelta: -1, coupPressureDelta: 0 },
        { id: 'balanced', label: 'Dengeli', effects: {}, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'hard', label: 'Sert', effects: { social: -0.3, support: 0.2 }, diligenceDelta: 1, coupPressureDelta: 1 },
      ], defaultOptionId: 'balanced' },
      { id: 'migration', title: 'Göç Politikası', options: [
        { id: 'open', label: 'Açık', effects: { gdp: 0.1, social: -0.2 }, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'quota', label: 'Kota', effects: { social: 0.1 }, diligenceDelta: 1, coupPressureDelta: 0 },
        { id: 'strict', label: 'Sıkı', effects: { social: 0.2, gdp: -0.1, support: 0.1 }, diligenceDelta: 0, coupPressureDelta: 0 },
      ], defaultOptionId: 'quota' },
      { id: 'police_budget', title: 'Güvenlik Bütçesi', options: [
        { id: 'low', label: 'Düşük', effects: { domesticDebt: -0.2, social: -0.2 }, diligenceDelta: -1, coupPressureDelta: 0 },
        { id: 'mid', label: 'Orta', effects: {}, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'high', label: 'Yüksek', effects: { domesticDebt: 0.3, social: 0.2, support: 0.1 }, diligenceDelta: 1, coupPressureDelta: -1 },
      ], defaultOptionId: 'mid' },
    ],
  },
  foreign: {
    title: 'Dışişleri',
    policies: [
      { id: 'diplomacy_axis', title: 'Diplomasi Ekseni', options: [
        { id: 'west', label: 'Batı', effects: { externalDebt: -0.2, trade: 0.2 }, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'balanced', label: 'Dengeli', effects: {}, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'multi', label: 'Çok Yönlü', effects: { trade: 0.1, externalDebt: 0.1, support: 0.1 }, diligenceDelta: 1, coupPressureDelta: 0 },
      ], defaultOptionId: 'balanced' },
      { id: 'defense_spend', title: 'Savunma Harcaması', options: [
        { id: 'low', label: 'Düşük', effects: { domesticDebt: -0.2, externalDebt: -0.1 }, diligenceDelta: 0, coupPressureDelta: 1 },
        { id: 'mid', label: 'Orta', effects: {}, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'high', label: 'Yüksek', effects: { domesticDebt: 0.4, support: 0.1, social: -0.1 }, diligenceDelta: 1, coupPressureDelta: -1 },
      ], defaultOptionId: 'mid' },
      { id: 'foreign_aid', title: 'Dış Finansman', options: [
        { id: 'avoid', label: 'Kaçın', effects: { externalDebt: -0.3, gdp: -0.1 }, diligenceDelta: 1, coupPressureDelta: 0 },
        { id: 'limited', label: 'Sınırlı', effects: {}, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'seek', label: 'Ara', effects: { externalDebt: 0.4, gdp: 0.2, support: -0.1 }, diligenceDelta: -1, coupPressureDelta: 0 },
      ], defaultOptionId: 'limited' },
    ],
  },
  education: {
    title: 'Eğitim & Sosyal',
    policies: [
      { id: 'school_investment', title: 'Okul Yatırımı', options: [
        { id: 'low', label: 'Düşük', effects: { domesticDebt: -0.2, education: -0.2 }, diligenceDelta: -1, coupPressureDelta: 0 },
        { id: 'mid', label: 'Orta', effects: { education: 0.2 }, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'high', label: 'Yüksek', effects: { education: 0.5, domesticDebt: 0.3, support: 0.1 }, diligenceDelta: 1, coupPressureDelta: -1 },
      ], defaultOptionId: 'mid' },
      { id: 'social_aid', title: 'Sosyal Yardım', options: [
        { id: 'narrow', label: 'Dar', effects: { domesticDebt: -0.2, support: -0.3, social: -0.2 }, diligenceDelta: 0, coupPressureDelta: 1 },
        { id: 'targeted', label: 'Hedefli', effects: { support: 0.1 }, diligenceDelta: 1, coupPressureDelta: 0 },
        { id: 'wide', label: 'Geniş', effects: { domesticDebt: 0.4, support: 0.4, social: 0.2 }, diligenceDelta: -1, coupPressureDelta: -1 },
      ], defaultOptionId: 'targeted' },
      { id: 'health_access', title: 'Sağlık Erişimi', options: [
        { id: 'limited', label: 'Sınırlı', effects: { domesticDebt: -0.1, social: -0.2 }, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'basic', label: 'Temel', effects: { social: 0.1 }, diligenceDelta: 0, coupPressureDelta: 0 },
        { id: 'universal', label: 'Geniş', effects: { social: 0.4, domesticDebt: 0.3, support: 0.2 }, diligenceDelta: 1, coupPressureDelta: -1 },
      ], defaultOptionId: 'basic' },
    ],
  },
};

export function getMicroPolicyDefs(seatId) {
  return MICRO_POLICY_DEFS[seatId] ?? null;
}

export function defaultMicroPolicies() {
  const out = {};
  for (const [seatId, def] of Object.entries(MICRO_POLICY_DEFS)) {
    out[seatId] = {};
    for (const policy of def.policies || []) {
      out[seatId][policy.id] = policy.defaultOptionId ?? policy.options?.[0]?.id ?? null;
    }
  }
  return out;
}

export function ensureMicroPolicies(state) {
  const base = defaultMicroPolicies();
  const existing = state?.microPolicies && typeof state.microPolicies === 'object' ? state.microPolicies : {};
  state.microPolicies = {};
  for (const [seatId, policies] of Object.entries(base)) {
    const existingSeat = existing[seatId] && typeof existing[seatId] === 'object' ? existing[seatId] : {};
    state.microPolicies[seatId] = {};
    const def = MICRO_POLICY_DEFS[seatId];
    for (const policy of def.policies || []) {
      const allowed = policy.options.map((o) => o.id);
      const val = existingSeat[policy.id];
      state.microPolicies[seatId][policy.id] = allowed.includes(val) ? val : policies[policy.id];
    }
  }
  return state.microPolicies;
}

export function getMicroPolicyOption(seatId, policyId, optionId) {
  const def = MICRO_POLICY_DEFS[seatId];
  const policy = def?.policies?.find((p) => p.id === policyId);
  if (!policy) return null;
  return policy.options.find((o) => o.id === optionId) ?? null;
}

export function defaultPolicySettings() {
  return { treasury: 'balanced', trade: 'balanced', interior: 'balanced', foreign: 'balanced', education: 'balanced' };
}

export function ensurePolicySettings(state) {
  const base = defaultPolicySettings();
  const existing = state?.policySettings && typeof state.policySettings === 'object' ? state.policySettings : {};
  state.policySettings = { ...base };
  for (const key of Object.keys(base)) {
    const val = existing[key];
    const allowed = (POLICY_DEFS[key]?.options || []).map((o) => o.id);
    state.policySettings[key] = allowed.includes(val) ? val : base[key];
  }
  return state.policySettings;
}

function defaultBudgetRequest(seatId, year) {
  const map = { treasury: 'normal', trade: year % 2 === 0 ? 'boost' : 'normal', interior: year % 2 === 1 ? 'boost' : 'normal', foreign: 'normal', education: year % 2 === 0 ? 'boost' : 'normal' };
  return map[seatId] ?? 'normal';
}

export function defaultBudgetPlan(year) {
  const requests = {};
  const allocations = {};
  for (const seatId of MINISTRY_SEATS) {
    requests[seatId] = defaultBudgetRequest(seatId, year);
    allocations[seatId] = { level: 'normal', note: 'Başlangıç planı', condition: null };
  }
  return { year, requests, allocations, negotiations: [], resolved: false, treasurySeatId: 'treasury' };
}

export function ensureBudgetState(state) {
  if (!state.budget || typeof state.budget !== 'object') state.budget = defaultBudgetPlan(state.year ?? 1);
  const base = defaultBudgetPlan(state.year ?? 1);
  state.budget.year = state.year ?? base.year;
  state.budget.requests = { ...base.requests, ...(state.budget.requests || {}) };
  state.budget.allocations = { ...(state.budget.allocations || {}) };
  for (const seatId of MINISTRY_SEATS) {
    const existing = state.budget.allocations?.[seatId] || {};
    const lvl = existing.level ?? 'normal';
    state.budget.allocations[seatId] = {
      level: BUDGET_LEVEL_IDS.includes(lvl) ? lvl : 'normal',
      note: typeof existing.note === 'string' ? existing.note : '',
      condition: existing.condition ?? null,
    };
    if (!BUDGET_LEVEL_IDS.includes(state.budget.requests?.[seatId])) state.budget.requests[seatId] = 'normal';
  }
  if (!Array.isArray(state.budget.negotiations)) state.budget.negotiations = [];
  if (typeof state.budget.resolved !== 'boolean') state.budget.resolved = false;
  return state.budget;
}

export function ensurePromises(state) {
  if (!Array.isArray(state.promises)) state.promises = [];
  state.promises = state.promises.filter((p) => p && typeof p === 'object');
  return state.promises;
}

export function getScene(phase) {
  return SCENE_BY_PHASE[phase] ?? 'setup';
}

function clone(state) {
  const next = structuredClone(state);
  if (next && typeof next === 'object') {
    if (!Array.isArray(next.pendingEffects)) next.pendingEffects = [];
    if (next.lastEffectChain === undefined) next.lastEffectChain = null;
    if (next.lastVoterDelta === undefined) next.lastVoterDelta = null;
    if (next.lastPendingApplied === undefined) next.lastPendingApplied = [];
    if (!next.seatLoyalty || typeof next.seatLoyalty !== 'object') next.seatLoyalty = defaultSeatLoyalty();
    if (!next.voterGroups || typeof next.voterGroups !== 'object') next.voterGroups = defaultVoterGroups();
    ensurePolicySettings(next);
    ensureMicroPolicies(next);
    ensureDeckState(next);
    ensureMinisterMetrics(next);
    ensureCoupPressure(next);
    ensureFogOfWar(next);
    ensureQuarterSession(next);
  }
  return next;
}

function fail(message) {
  throw new Error(`[KÜRSÜ '96] ${message}`);
}

function pushLog(state, text, tone = 'neutral', meta = null) {
  const entry = { id: `${state.year}-${state.log.length + 1}-${Date.now()}`, year: state.year, text, tone };
  if (meta && typeof meta === 'object') {
    if (meta.playerId) entry.playerId = meta.playerId;
    if (meta.seatId) entry.seatId = meta.seatId;
  }
  state.log = [entry, ...(state.log ?? [])].slice(0, 60);
}

export function getPresident(state) {
  return getPlayerBySeat(state, 'president');
}

export function getPlayerBySeat(state, seatId) {
  const playerId = state.seats[seatId];
  return state.players.find((player) => player.id === playerId) ?? null;
}

export function getPlayer(state, playerId) {
  return state.players.find((player) => player.id === playerId) ?? null;
}

export function getActiveVoter(state) {
  if (!state.vote) return null;
  const seatId = VOTE_ORDER[state.vote.index];
  if (!seatId) return null;
  return { seatId, seat: SEAT_MAP[seatId], player: getPlayerBySeat(state, seatId), weight: seatId === 'president' ? 2 : 1 };
}

function emptyUsedCardIds() {
  return { president: [], treasury: [], trade: [], interior: [], foreign: [], education: [] };
}

function ensureUsedCardIds(state) {
  const base = emptyUsedCardIds();
  const existing = state.usedCardIds && typeof state.usedCardIds === 'object' ? state.usedCardIds : {};
  state.usedCardIds = { ...base, ...existing };
  for (const key of Object.keys(base)) {
    if (!Array.isArray(state.usedCardIds[key])) state.usedCardIds[key] = [];
  }
  return state.usedCardIds;
}

function ensureDeckState(state) {
  if (!state || typeof state !== 'object') return state;
  if (state.shuffleSeed === undefined || state.shuffleSeed === null || state.shuffleSeed === '') {
    state.shuffleSeed = `${state.id ?? 'legacy'}-${state.countryId ?? 'tr'}`;
  }
  const validDecks = state.cardDecks && typeof state.cardDecks === 'object';
  if (!validDecks) {
    state.cardDecks = createCardDeckOrder({ countryId: state.countryId ?? 'tr', seed: state.shuffleSeed });
  } else {
    const base = createCardDeckOrder({ countryId: state.countryId ?? 'tr', seed: state.shuffleSeed });
    state.cardDecks = { ...base, ...state.cardDecks };
  }
  if (!Array.isArray(state.interviewOrder) || state.interviewOrder.length === 0) {
    state.interviewOrder = createInterviewOrder(state.shuffleSeed);
  }
  return state;
}

function getCurrentYearAnnualDecisionMap(state) {
  const year = state?.year ?? 1;
  const map = {};
  for (const decision of Array.isArray(state?.decisions) ? state.decisions : []) {
    if (!decision || typeof decision !== 'object') continue;
    if (decision.year !== undefined && Number(decision.year) !== Number(year)) continue;
    if (!ANNUAL_DECISION_SEATS.includes(decision.seatId)) continue;
    if (!map[decision.seatId]) map[decision.seatId] = decision;
  }
  return map;
}

export function getAnnualCabinetStatus(state) {
  const decided = getCurrentYearAnnualDecisionMap(state);
  return ANNUAL_DECISION_SEATS.map((seatId) => {
    const seat = SEAT_MAP[seatId];
    const playerId = state?.seats?.[seatId] ?? null;
    const player = playerId ? getPlayer(state, playerId) : null;
    const done = decided[seatId] ? 1 : 0;
    const total = 1;
    const status = done >= total ? 'done' : 'deciding';
    return {
      seatId,
      seat,
      seatTitle: seat?.title ?? seatId,
      seatShort: seat?.short ?? seatId,
      playerId,
      playerName: player?.name ?? '—',
      done,
      total,
      pending: total - done,
      status,
      statusLabel: status === 'done' ? 'Karar verdi' : 'Karar veriyor...',
      label: status === 'done' ? 'Karar verdi' : 'Karar veriyor...',
    };
  });
}

export function getAnnualDecisionView(state, viewerId = null) {
  if (!state || typeof state !== 'object') {
    return { active: false, year: 1, phase: null, myCards: [], myPendingCards: [], myDecidedCards: [], cabinetStatus: [], allDone: false, remainingCount: 0 };
  }
  const phase = state.phase;
  const active = phase === 'parliament_decision' || phase === 'parliament_president';
  if (state.maskedFor && viewerId !== state.maskedFor) {
    return { active, year: state.year ?? 1, phase, myCards: [], myPendingCards: [], myDecidedCards: [], cabinetStatus: [], allDone: false, remainingCount: 0 };
  }
  const decided = getCurrentYearAnnualDecisionMap(state);
  const cabinetStatus = getAnnualCabinetStatus(state);
  const viewer = viewerId ? getPlayer(state, viewerId) : null;
  const ownerSeatIds = viewer
    ? (Array.isArray(viewer.seatIds) && viewer.seatIds.length > 0
        ? viewer.seatIds
        : ANNUAL_DECISION_SEATS.filter((seatId) => state.seats?.[seatId] === viewerId))
    : (viewerId ? [] : ANNUAL_DECISION_SEATS);
  const ownedSeats = ANNUAL_DECISION_SEATS.filter((seatId) => ownerSeatIds.includes(seatId));
  const myCards = active
    ? ownedSeats.map((seatId) => {
        const record = decided[seatId] ?? null;
        const seat = SEAT_MAP[seatId];
        const player = getPlayerBySeat(state, seatId) ?? (viewerId ? getPlayer(state, viewerId) : null);
        const card = record
          ? null
          : getCardForSeat(seatId, state.year, {
              countryId: state.countryId,
              usedCardIds: state.usedCardIds?.[seatId] ?? [],
              deckOrder: state.cardDecks,
              shuffleSeed: state.shuffleSeed,
            });
        return {
          seatId,
          seat,
          player,
          card,
          decided: Boolean(record),
          chosen: record
            ? {
                optionId: record.optionId ?? null,
                label: record.optionLabel ?? null,
                cardId: record.cardId ?? null,
                cardTitle: record.cardTitle ?? null,
              }
            : null,
        };
      })
    : [];
  const myPendingCards = myCards.filter((item) => !item.decided && item.card);
  const myDecidedCards = myCards.filter((item) => item.decided);
  const remainingCount = cabinetStatus.filter((row) => row.done < row.total).length;
  return {
    active,
    year: state.year ?? 1,
    phase,
    myCards,
    myPendingCards,
    myDecidedCards,
    cabinetStatus,
    allDone: remainingCount === 0,
    remainingCount,
  };
}

export function getActiveDecision(state, viewerId = null) {
  if (state?.maskedFor && viewerId !== state.maskedFor) return null;
  if (viewerId) {
    if (state.phase !== 'parliament_decision' && state.phase !== 'parliament_president') return null;
    const view = getAnnualDecisionView(state, viewerId);
    const pending = view.myPendingCards[0];
    if (!pending) return null;
    return {
      seatId: pending.seatId,
      seat: pending.seat,
      player: pending.player,
      card: pending.card,
    };
  }
  if (state.phase === 'parliament_president' || (state.phase === 'parliament_decision' && state.presidentDecisionPending)) {
    return getPresidentDecision(state);
  }
  const seatId = MINISTRY_SEATS[state.decisionIndex];
  if (!seatId) return null;
  ensureUsedCardIds(state);
  const usedCardIds = state.usedCardIds?.[seatId] ?? [];
  return {
    seatId,
    seat: SEAT_MAP[seatId],
    player: getPlayerBySeat(state, seatId),
    card: getCardForSeat(seatId, state.year, { countryId: state.countryId, usedCardIds, deckOrder: state.cardDecks, shuffleSeed: state.shuffleSeed }),
  };
}

export function getPresidentDecision(state, viewerId = null) {
  if (state?.maskedFor && viewerId !== state.maskedFor) return null;
  const pending = state.phase === 'parliament_president' || (state.phase === 'parliament_decision' && state.presidentDecisionPending);
  if (!pending) return null;
  const seatId = 'president';
  if (viewerId) {
    if (!canPlayerActForSeat(state, seatId, viewerId)) return null;
    const decided = getCurrentYearAnnualDecisionMap(state);
    if (decided.president) return null;
  }
  const usedCardIds = state.usedCardIds?.[seatId] ?? [];
  return {
    seatId,
    seat: SEAT_MAP[seatId],
    player: getPlayerBySeat(state, seatId),
    card: getCardForSeat(seatId, state.year, { countryId: state.countryId, usedCardIds, deckOrder: state.cardDecks, shuffleSeed: state.shuffleSeed }),
  };
}

export function isAligned(option, directive) {
  return Boolean(directive && option.tags?.includes(directive.alignTag));
}

export const VOTER_GROUPS = [
  { key: 'workers', label: 'İşçiler' },
  { key: 'business', label: 'İşveren' },
  { key: 'retirees', label: 'Emekliler' },
  { key: 'youth', label: 'Gençler' },
  { key: 'bureaucracy', label: 'Bürokrasi' },
];
export const VOTER_GROUP_MAP = Object.fromEntries(VOTER_GROUPS.map((g) => [g.key, g]));

function clampGroup(value) {
  return Math.max(0, Math.min(100, Math.round(value * 10) / 10));
}

function defaultVoterGroups() {
  return { workers: 50, business: 50, retirees: 50, youth: 50, bureaucracy: 50 };
}

export function ensureVoterGroups(state) {
  const base = defaultVoterGroups();
  const existing = state?.voterGroups && typeof state.voterGroups === 'object' ? state.voterGroups : {};
  state.voterGroups = { ...base };
  for (const key of Object.keys(base)) {
    const value = Number(existing[key]);
    state.voterGroups[key] = Number.isFinite(value) ? clampGroup(value) : base[key];
  }
  return state.voterGroups;
}

function defaultSeatLoyalty() {
  // Başlangıç sadakati makul seviyede: erken oyun rastgele darbe üretmemeli.
  return { president: 72, treasury: 68, trade: 68, interior: 68, foreign: 68, education: 68 };
}

export function ensureSeatLoyalty(state) {
  const base = defaultSeatLoyalty();
  const existing = state?.seatLoyalty && typeof state.seatLoyalty === 'object' ? state.seatLoyalty : {};
  state.seatLoyalty = { ...base };
  for (const key of Object.keys(base)) {
    const value = Number(existing[key]);
    state.seatLoyalty[key] = Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : base[key];
  }
  return state.seatLoyalty;
}

function adjustLoyalty(state, seatId, delta, reason) {
  ensureSeatLoyalty(state);
  if (!seatId || !state.seatLoyalty || !(seatId in state.seatLoyalty) || !delta) return null;
  const before = state.seatLoyalty[seatId];
  const after = Math.max(0, Math.min(100, Math.round(before + delta)));
  state.seatLoyalty[seatId] = after;
  ensureMinisterMetrics(state, { syncLoyalty: false });
  if (state.ministerMetrics && state.ministerMetrics[seatId]) {
    state.ministerMetrics[seatId].loyalty = after;
  }
  return { seatId, before, after, delta: after - before, reason };
}

function ensurePendingEffects(state) {
  if (!Array.isArray(state.pendingEffects)) state.pendingEffects = [];
  state.pendingEffects = state.pendingEffects.filter((item) => item && typeof item === 'object');
  return state.pendingEffects;
}

function ensureLastEffectChain(state) {
  if (state.lastEffectChain === undefined) state.lastEffectChain = null;
  return state.lastEffectChain;
}

export function normalizeGameState(state) {
  if (!state || typeof state !== 'object') return state;
  if (!Array.isArray(state.eventHistory)) state.eventHistory = [];
  if (!state.personalGoals || typeof state.personalGoals !== 'object') state.personalGoals = {};
  if (state.legacy !== null && typeof state.legacy !== 'object') state.legacy = null;
  try { ensureGameRules(state); } catch {}
  if (Array.isArray(state.players)) for (const pl of state.players) { try { ensureCareer(pl); } catch {} }
  ensureUsedCardIds(state);
  ensureDeckState(state);
  ensurePendingEffects(state);
  ensureLastEffectChain(state);
  ensureSeatLoyalty(state);
  ensureVoterGroups(state);
  ensureBudgetState(state);
  ensurePolicySettings(state);
  ensureMicroPolicies(state);
  ensurePromises(state);
  ensureMinisterMetrics(state);
  ensureCoupPressure(state);
  ensureFogOfWar(state);
  ensureQuarterSession(state);
  if (state.coup === undefined) state.coup = null;
  if (!Array.isArray(state.coupHistory)) state.coupHistory = [];
  if (state.yearEndReveal === undefined) state.yearEndReveal = null;
  if (state.lobby) normalizeLobby(state);
  if (state.presidentElection) normalizePresidentElection(state);
  if (state.cabinetDraft) normalizeCabinetDraft(state);
  if (!Array.isArray(state.history)) state.history = [];
  if (!Array.isArray(state.log)) state.log = [];
  if (!Array.isArray(state.decisions)) state.decisions = [];
  if (typeof state.vetoAvailable !== 'boolean') state.vetoAvailable = true;
  if (typeof state.vetoUsedThisYear !== 'boolean') state.vetoUsedThisYear = false;
  if (state.lastVoterDelta === undefined) state.lastVoterDelta = null;
  if (state.lastPendingApplied === undefined) state.lastPendingApplied = [];
  if (state.presidentDecisionPending === undefined) state.presidentDecisionPending = false;
  // Backward compat: old saves may start at directive without budget
  if (state.phase === 'parliament_directive' && state.budget && state.budget.resolved === false && (!state.budget.negotiations || state.budget.negotiations.length === 0)) {
    // leave as-is; can be resolved by flow
  }
  return state;
}

function computeVoterGroupDelta({ effects = {}, baraj = 0, aligned = false, tags = [], capital = 0 }) {
  const d = { workers: 0, business: 0, retirees: 0, youth: 0, bureaucracy: 0 };
  const inf = effects.inflation ?? 0;
  const gdp = effects.gdp ?? 0;
  const social = effects.social ?? 0;
  const support = effects.support ?? 0;
  const education = effects.education ?? 0;
  const domesticDebt = effects.domesticDebt ?? 0;
  const externalDebt = effects.externalDebt ?? 0;
  const trade = effects.trade ?? 0;

  d.workers += -inf * 0.7 + gdp * 0.6 + social * 0.5 + support * 0.2 - domesticDebt * 0.15;
  d.business += -inf * 0.4 + gdp * 1.0 + trade * 0.15 - domesticDebt * 0.25 - externalDebt * 0.2 + support * 0.1;
  d.retirees += -inf * 0.9 + social * 0.4 + support * 0.2 - domesticDebt * 0.1;
  d.youth += -inf * 0.3 + gdp * 0.5 + education * 0.7 + social * 0.3 + support * 0.2;
  d.bureaucracy += -inf * 0.2 + social * 0.2 + support * 0.15 - domesticDebt * 0.3 - externalDebt * 0.25 + baraj * 0.05;

  if (tags.includes('populist') || tags.includes('welfare')) { d.workers += 1.2; d.retirees += 1.0; d.business -= 0.8; d.bureaucracy -= 0.4; }
  if (tags.includes('discipline')) { d.business += 1.0; d.bureaucracy += 0.8; d.workers -= 0.7; d.retirees -= 0.3; }
  if (tags.includes('reform')) { d.youth += 0.8; d.business += 0.4; d.bureaucracy -= 0.2; }
  if (tags.includes('security') || tags.includes('order')) { d.bureaucracy += 0.8; d.retirees += 0.4; d.youth -= 0.4; }
  if (tags.includes('sovereignty')) { d.retirees += 0.3; d.business -= 0.2; }
  if (aligned) { d.bureaucracy += 0.4; d.business += 0.2; }
  if (capital < 0) { d.bureaucracy -= 0.2; }

  const out = {};
  for (const key of Object.keys(d)) {
    const v = Math.max(-6, Math.min(6, Math.round(d[key] * 2) / 2));
    if (Math.abs(v) >= 0.5) out[key] = v;
  }
  return out;
}

export function computeVoterMandate(indicators, voterGroups) {
  const g = voterGroups ?? defaultVoterGroups();
  const avg = (g.workers + g.business + g.retirees + g.youth + g.bureaucracy) / 5;
  const support = indicators?.support ?? 50;
  const value = Math.round((support * 0.45 + avg * 0.55) * 10) / 10;
  return Math.max(0, Math.min(100, value));
}

export function computePolicyYearEffects(policySettings = {}) {
  const p = { ...defaultPolicySettings(), ...(policySettings || {}) };
  const effects = {};
  const notes = [];
  const add = (k,v)=>{ effects[k] = Math.round(((effects[k]||0)+v)*10)/10; };

  if (p.treasury === 'austerity') { add('inflation', -0.4); add('domesticDebt', -0.8); add('gdp', -0.2); add('support', -0.5); notes.push('Kemer sıkma bütçe disiplini getirdi.'); }
  if (p.treasury === 'expansion') { add('inflation', 0.4); add('domesticDebt', 1.0); add('gdp', 0.3); add('support', 0.6); notes.push('Genişleme politikası talebi artırdı.'); }
  if (p.trade === 'protection') { add('trade', 0.4); add('inflation', 0.2); add('gdp', -0.1); notes.push('Korumacı ticaret iç piyasayı korudu.'); }
  if (p.trade === 'open') { add('trade', -0.2); add('gdp', 0.3); add('inflation', -0.1); notes.push('Serbestleşme büyümeyi destekledi.'); }
  if (p.interior === 'hardline') { add('social', -0.3); add('support', 0.2); notes.push('Sert güvenlik düzen mesajı verdi.'); }
  if (p.interior === 'liberal') { add('social', 0.4); add('support', 0.1); notes.push('Özgürlükçü iç politika sosyal havayı yumuşattı.'); }
  if (p.foreign === 'inward') { add('externalDebt', -0.2); add('trade', -0.2); notes.push('İçe dönük dış politika riski azalttı.'); }
  if (p.foreign === 'outward') { add('trade', 0.3); add('externalDebt', 0.2); notes.push('Dışa açık politika ticareti hareketlendirdi.'); }
  if (p.education === 'saving') { add('domesticDebt', -0.3); add('education', -0.2); add('support', -0.2); notes.push('Eğitimde tasarruf bütçeyi rahatlattı.'); }
  if (p.education === 'invest') { add('education', 0.5); add('domesticDebt', 0.4); add('support', 0.3); notes.push('Eğitim yatırımı uzun vadeli beklentiyi artırdı.'); }

  return { effects, notes };
}

export function computeVoterMandateDrift(voterGroups) {
  const g = voterGroups ?? defaultVoterGroups();
  const avg = (g.workers + g.business + g.retirees + g.youth + g.bureaucracy) / 5;
  let baraj = 0;
  const notes = [];
  if (avg >= 62) { baraj += 2; notes.push('Seçmen blokları genel olarak memnun: +2 Baraj'); }
  else if (avg >= 55) { baraj += 1; notes.push('Seçmen dengesi iktidarı taşıyor: +1 Baraj'); }
  else if (avg <= 38) { baraj -= 2; notes.push('Seçmen blokları kopuşta: -2 Baraj'); }
  else if (avg <= 45) { baraj -= 1; notes.push('Seçmen desteği zayıflıyor: -1 Baraj'); }

  const angry = VOTER_GROUPS.filter(({ key }) => (g[key] ?? 50) < 35).map(({ label }) => label);
  if (angry.length >= 2) {
    baraj -= 1;
    notes.push(`Birden fazla blok tepkili (${angry.join(', ')}): -1 Baraj`);
  }
  return { baraj: Math.max(-3, Math.min(2, baraj)), avg: Math.round(avg * 10) / 10, notes, angry };
}

function applyVoterGroupDelta(state, deltaMap, reason) {
  ensureVoterGroups(state);
  const applied = {};
  for (const [key, delta] of Object.entries(deltaMap || {})) {
    if (!(key in state.voterGroups) || !delta) continue;
    const before = state.voterGroups[key];
    const after = clampGroup(before + delta);
    state.voterGroups[key] = after;
    if (after !== before) applied[key] = Math.round((after - before) * 10) / 10;
  }
  if (Object.keys(applied).length > 0) {
    state.lastVoterDelta = { reason, groups: applied, year: state.year };
  }
  return applied;
}

function formatEffectsInline(effects = {}) {
  return Object.entries(effects)
    .filter(([, v]) => Math.abs(v) > 0.0001)
    .map(([key, v]) => {
      const meta = INDICATORS.find((m) => m.key === key);
      const label = meta ? meta.short : key;
      const sign = v > 0 ? '+' : '';
      return `${label} ${sign}${v}`;
    })
    .join(', ');
}

function describePendingEffect(item) {
  const parts = [];
  const eff = formatEffectsInline(item.effects || {});
  if (eff) parts.push(eff);
  if (item.baraj) parts.push(`Baraj ${item.baraj > 0 ? '+' : ''}${item.baraj}`);
  return parts.join(', ') || 'etki';
}

function applyDuePendingEffects(state) {
  ensurePendingEffects(state);
  ensureVoterGroups(state);
  ensureSeatLoyalty(state);
  const due = state.pendingEffects.filter((item) => Number(item.triggerYear) === state.year);
  if (due.length === 0) return [];
  state.pendingEffects = state.pendingEffects.filter((item) => Number(item.triggerYear) !== state.year);
  const applied = [];
  for (const item of due) {
    applyOutcome(state, { effects: item.effects || {}, baraj: item.baraj ?? 0 });
    const vDelta = computeVoterGroupDelta({ effects: item.effects || {}, baraj: item.baraj ?? 0, aligned: false, tags: item.tags || [] });
    applyVoterGroupDelta(state, vDelta, `Gecikmeli etki: ${item.label}`);
    pushLog(
      state,
      `Gecikmeli etki geldi (${item.sourceCardTitle}): ${item.label}. ${describePendingEffect(item)}.`,
      (item.baraj ?? 0) < 0 || Object.values(item.effects || {}).some((v) => v < 0) ? 'warn' : 'info',
      { playerId: item.playerId, seatId: item.seatId },
    );
    applied.push(item);
  }
  state.lastPendingApplied = applied.map((item) => ({
    label: item.label,
    sourceCardTitle: item.sourceCardTitle,
    seatId: item.seatId ?? null,
    playerId: item.playerId ?? null,
    year: state.year,
    baraj: item.baraj ?? 0,
    effects: item.effects || {},
  }));
  return applied;
}

/** Yumuşak bir sonuç uygular: göstergeler + baraj + opsiyonel sermaye. */
function applyOutcome(state, { effects = {}, baraj = 0, capitalTo = null, capital = 0 }) {
  for (const meta of INDICATORS) {
    const delta = effects[meta.key];
    if (delta) {
      state.indicators[meta.key] = clampIndicator(meta.key, roundIndicator(meta.key, state.indicators[meta.key] + delta));
    }
  }
  state.powerThreshold = Math.min(100, Math.round((state.powerThreshold + baraj) * 10) / 10);
  if (capitalTo && capital) {
    const player = getPlayer(state, capitalTo);
    if (player) player.politicalCapital = Math.max(0, player.politicalCapital + capital);
  }
}

function checkCollapse(state, reason) {
  if (state.powerThreshold > 0) return false;
  state.powerThreshold = 0;
  state.phase = 'collapsed';
  state.collapse = {
    year: state.year,
    reason,
    title: 'HÜKÜMET DÜŞTÜ',
    subtitle: 'Ortak İktidar Barajı sıfırlandı. Koalisyon çöktü; bu masada herkes kaybetti.',
  };
  pushLog(state, `İktidar Barajı çöktü: ${reason}`, 'danger');
  return true;
}

function startYear(next, year) {
  next.year = year;
  next.phase = 'parliament_budget';
  next.directive = null;
  next.decisions = [];
  next.decisionIndex = 0;
  next.vote = null;
  next.parliamentResult = null;
  next.interview = null;
  next.newspaper = null;
  next.yearStart = { ...next.indicators };
  next.powerYearStart = next.powerThreshold;
  next.vetoAvailable = true;
  next.vetoUsedThisYear = false;
  next.yearDrift = null;
  next.presidentDecisionPending = false;
  next.lastEffectChain = null;
  next.lastVoterDelta = null;
  next.lastPendingApplied = [];
  ensureUsedCardIds(next);
  ensurePendingEffects(next);
  ensureSeatLoyalty(next);
  ensureVoterGroups(next);
  ensurePolicySettings(next);
  ensureMicroPolicies(next);
  ensurePromises(next);
  next.budget = defaultBudgetPlan(year);
  next.fogOfWar = defaultFogOfWar(year);
  next.yearEndReveal = null;
  next.personalGoals = createPersonalGoals(next);
  next.quarterSession = defaultQuarterSession(year, next, 1);
  next.legacy = null;
  // Darbe/muhtıra baskısı yıllar arasında birikip sınırsız büyümesin; yeni yıl temiz sayfayla başlar.
  next.coupPressure = defaultCoupPressure();
  ensureMinisterMetrics(next);
  ensurePromises(next);
  applyDuePendingEffects(next);
  refreshMinisterMetrics(next);
}

export function createGame({ countryId = 'tr', playerNames = [], playerCount = 6, termYears, mode = null, guided = null, policyTextSlots = null } = {}) {
  const country = COUNTRY_MAP[countryId] ?? COUNTRIES[0];
  const count = PLAYER_PACKAGES[playerCount] ? playerCount : 6;
  const seatPackage = seatsForPlayerCount(count);
  const names = Array.from({ length: count }, (_, index) => (playerNames[index] || `Oyuncu ${index + 1}`).trim() || `Oyuncu ${index + 1}`);
  const start = getCountryStart(country.id);
  const players = names.map((name, index) => ({
    id: `p${index + 1}`,
    name,
    seatIds: [...seatPackage[index]],
    primarySeatId: seatPackage[index][0],
    politicalCapital: STARTING_CAPITAL,
    stats: {
      decisions: 0,
      directives: 0,
      alignmentHits: 0,
      vetoUses: 0,
      interview: { loyalty: 0, fakeOpposition: 0, populist: 0 },
      interviewCount: 0,
    },
  }));
  const seats = {};
  players.forEach((player) => player.seatIds.forEach((seatId) => (seats[seatId] = player.id)));
  for (const p of players) ensureCareer(p);
  const rules = resolveGameRules({ mode, termYears, policyTextSlots, guided, countryTermYears: termYears ?? TERM_YEARS });

  const shuffleSeed = (typeof crypto !== 'undefined' && crypto.getRandomValues)
    ? Array.from(crypto.getRandomValues(new Uint32Array(2))).map((n) => n.toString(16)).join('')
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const state = {
    version: 1,
    id: `game-${Date.now()}`,
    countryId: country.id,
    termYears: rules.termYears,
    rules,
    year: 1,
    players,
    seats,
    indicators: { ...start.indicators },
    powerThreshold: start.powerThreshold,
    startIndicators: { ...start.indicators },
    yearStart: { ...start.indicators },
    powerYearStart: start.powerThreshold,
    phase: 'parliament_budget',
    directive: null,
    decisionIndex: 0,
    decisions: [],
    vote: null,
    parliamentResult: null,
    vetoAvailable: true,
    vetoUsedThisYear: false,
    interview: null,
    interviewCardId: null,
    newspaper: null,
    election: null,
    presidentDecisionPending: false,
    yearDrift: null,
    collapse: null,
    history: [],
    eventHistory: [],
    personalGoals: {},
    legacy: null,
    log: [],
    usedCardIds: { president: [], treasury: [], trade: [], interior: [], foreign: [], education: [] },
    cardDecks: createCardDeckOrder({ countryId: country.id, seed: shuffleSeed }),
    interviewOrder: createInterviewOrder(shuffleSeed),
    shuffleSeed,
    pendingEffects: [],
    lastEffectChain: null,
    lastVoterDelta: null,
    lastPendingApplied: [],
    seatLoyalty: defaultSeatLoyalty(),
    voterGroups: defaultVoterGroups(),
    budget: defaultBudgetPlan(1),
    policySettings: defaultPolicySettings(),
    microPolicies: defaultMicroPolicies(),
    promises: [],
    ministerMetrics: defaultMinisterMetrics(),
    fogOfWar: defaultFogOfWar(1),
    quarterSession: null,
    coup: null,
    coupHistory: [],
    coupPressure: defaultCoupPressure(),
    yearEndReveal: null,
  };
  state.personalGoals = createPersonalGoals(state);
  state.quarterSession = defaultQuarterSession(1, state, 1);

  pushLog(
    state,
    `${country.name} — ${count} oyuncu, ${state.termYears} yıllık dönem. Ulusal özellik: ${country.trait.name} (${country.trait.bonusText}).`,
    'info',
  );
  return state;
}

function getBudgetMultiplier(state, seatId) {
  const level = state?.budget?.allocations?.[seatId]?.level ?? 'normal';
  return BUDGET_LEVELS[level]?.mult ?? 1;
}

function applyBudgetOutcome(state, allocations = {}, promises = []) {
  ensureBudgetState(state);
  ensureSeatLoyalty(state);
  ensureVoterGroups(state);
  ensurePromises(state);
  const budget = state.budget;
  for (const seatId of MINISTRY_SEATS) {
    const req = budget.requests?.[seatId] ?? 'normal';
    const chosen = allocations[seatId]?.level ?? allocations[seatId] ?? budget.allocations?.[seatId]?.level ?? 'normal';
    const level = BUDGET_LEVEL_IDS.includes(chosen) ? chosen : 'normal';
    const condition = (allocations[seatId] && typeof allocations[seatId] === 'object') ? (allocations[seatId].condition ?? null) : null;
    const note = (allocations[seatId] && typeof allocations[seatId] === 'object') ? (allocations[seatId].note ?? '') : '';
    budget.allocations[seatId] = { level, note, condition };
    const def = BUDGET_LEVELS[level];
    adjustLoyalty(state, seatId, def.loyalty, `Bütçe: ${def.label}`);
    if (level === 'cut') {
      applyVoterGroupDelta(state, { workers: -0.5, youth: -0.5, bureaucracy: -0.5 }, `Bütçe kesintisi: ${SEAT_MAP[seatId].short}`);
    } else if (level === 'boost') {
      applyVoterGroupDelta(state, { workers: 0.3, youth: 0.3, bureaucracy: 0.5 }, `Bütçe artışı: ${SEAT_MAP[seatId].short}`);
      // boosted budgets create small delayed fiscal pressure
      ensurePendingEffects(state);
      state.pendingEffects.push({
        id: `budget:${seatId}:y${state.year}`,
        sourceYear: state.year,
        triggerYear: state.year + 1,
        seatId,
        sourceCardTitle: `${SEAT_MAP[seatId].title} Bütçesi`,
        sourceOptionLabel: 'Yüksek Bütçe',
        label: 'Bütçe Açığı Faturası',
        effects: { domesticDebt: 0.6, inflation: 0.2 },
        baraj: -1,
        tags: ['budget'],
        inYears: 1,
      });
    }
    const negotiation = {
      year: state.year,
      seatId,
      requested: req,
      allocated: level,
      condition: condition ?? null,
      kept: null,
    };
    budget.negotiations.push(negotiation);
    // Kulis/pazarlık notu: kesinti veya şartlı anlaşma söz kaydı oluşturur
    if (level === 'cut' && req === 'boost') {
      state.promises.push({
        id: `promise:${state.year}:${seatId}:cut`,
        year: state.year,
        fromSeatId: 'treasury',
        toSeatId: seatId,
        text: `${SEAT_MAP[seatId].title} bütçe kesintisi için telafi sözü`,
        condition: 'vote_support',
        kept: null,
      });
    }
    if (condition) {
      state.promises.push({
        id: `promise:${state.year}:${seatId}:cond`,
        year: state.year,
        fromSeatId: 'treasury',
        toSeatId: seatId,
        text: `${SEAT_MAP[seatId].title}: ${condition}`,
        condition: 'custom',
        kept: null,
      });
    }
  }
  for (const p of (Array.isArray(promises) ? promises : [])) {
    if (!p || typeof p !== 'object') continue;
    state.promises.push({
      id: `promise:${state.year}:${state.promises.length + 1}`,
      year: state.year,
      fromSeatId: p.fromSeatId ?? 'treasury',
      toSeatId: p.toSeatId ?? null,
      text: p.text ?? 'Pazarlık sözü',
      condition: p.condition ?? null,
      kept: null,
    });
  }
  budget.resolved = true;
}

export function resolveBudget(state, { allocations = {}, promises = [] } = {}, actorId = null) {
  if (state.phase !== 'parliament_budget') fail('Şu anda bütçe pazarlığı beklenmiyor.');
  if (actorId) requireSeatActor(state, 'treasury', actorId, 'Bütçeyi sadece Hazine Bakanı onaylayabilir.');
  const next = clone(state);
  ensureBudgetState(next);
  applyBudgetOutcome(next, allocations, promises);
  ensureMinisterMetrics(next);
  ensureFogOfWar(next);
  const treasuryPlayerId = next.seats.treasury ?? null;
  for (const seatId of MINISTRY_SEATS) {
    const level = next.budget.allocations[seatId]?.level ?? 'normal';
    if (level === 'boost') {
      next.ministerMetrics[seatId].publicSupport = clampPercent(next.ministerMetrics[seatId].publicSupport + 1);
    } else if (level === 'cut') {
      next.ministerMetrics[seatId].publicSupport = clampPercent(next.ministerMetrics[seatId].publicSupport - 1);
    }
    recordHiddenChoice(next, {
      source: 'budget',
      seatId,
      playerId: treasuryPlayerId,
      actorSeatId: 'treasury',
      choiceId: level,
      label: `${SEAT_MAP[seatId]?.short ?? seatId} bütçesi: ${BUDGET_LEVELS[level]?.label ?? level}`,
    });
  }
  refreshMinisterMetrics(next);
  next.phase = 'parliament_directive';
  pushLog(next, 'Bütçe pazarlığı tamamlandı. Hazine tahsisleri kilitlendi.', 'info');
  return next;
}

export function setPolicySetting(state, seatId, optionId, actorId = null) {
  const allowedSeats = ['treasury','trade','interior','foreign','education'];
  if (!allowedSeats.includes(seatId)) fail('Geçersiz bakanlık politikası.');
  if (actorId) requireSeatActor(state, seatId, actorId, 'Politika ayarını sadece ilgili bakan değiştirebilir.');
  if (state.phase !== 'parliament_budget') fail('Politika ayarı sadece yıl başı bütçe aşamasında değiştirilebilir.');
  const def = POLICY_DEFS[seatId];
  if (!def.options.some((o) => o.id === optionId)) fail('Geçersiz politika kademesi.');
  const next = clone(state);
  ensurePolicySettings(next);
  next.policySettings[seatId] = optionId;
  pushLog(next, `${SEAT_MAP[seatId].title} politikası: ${def.options.find((o)=>o.id===optionId).label}.`, 'info');
  return next;
}

function microPolicyPhaseAllowed(state) {
  if (!state || state.phase === 'collapsed' || state.phase === 'coup_crisis') return false;
  if (String(state.phase || '').startsWith('election')) return false;
  if (state.phase === 'parliament_budget') return true;
  // Çeyrek akışında (çeyrek çözümlenmemişken) ayar değişebilir.
  const q = state.quarterSession;
  if (q && !q.resolved) return true;
  return false;
}

export function setMicroPolicy(state, actorId, seatId, policyId, optionId) {
  if (!state || state.phase === 'collapsed') fail('Hükümet düştüğü için politika ayarlanamaz.');
  if (!actorId) fail('Politika ayarı için oyuncu kimliği gerekli.');
  const def = MICRO_POLICY_DEFS[seatId];
  if (!def) fail('Geçersiz bakanlık.');
  const policy = def.policies.find((p) => p.id === policyId);
  if (!policy) fail('Geçersiz mikro politika.');
  const option = policy.options.find((o) => o.id === optionId);
  if (!option) fail('Geçersiz politika seçeneği.');
  if (actorId) requireSeatActor(state, seatId, actorId, 'Bu ayarı sadece ilgili bakan değiştirebilir.');
  if (!microPolicyPhaseAllowed(state)) fail('Bu aşamada mikro politika değiştirilemez.');

  const next = clone(state);
  ensureMicroPolicies(next);
  ensureMinisterMetrics(next);
  ensureCoupPressure(next);
  ensureFogOfWar(next);

  const before = next.microPolicies?.[seatId]?.[policyId] ?? null;
  if (before === optionId) return next;
  const beforeOption = policy.options.find((o) => o.id === before) ?? null;

  next.microPolicies[seatId][policyId] = optionId;

  // Çapraz etki: küçük makro delta (önceki seçeneğin tersi + yeni seçenek).
  const deltaEffects = {};
  for (const [k, v] of Object.entries(beforeOption?.effects || {})) deltaEffects[k] = (deltaEffects[k] ?? 0) - Number(v || 0);
  for (const [k, v] of Object.entries(option.effects || {})) deltaEffects[k] = (deltaEffects[k] ?? 0) + Number(v || 0);
  const cleaned = Object.fromEntries(Object.entries(deltaEffects).map(([k,v]) => [k, Math.round(v * 10) / 10]).filter(([, v]) => Math.abs(v) > 0.0001));
  if (Object.keys(cleaned).length > 0) {
    applyOutcome(next, { effects: cleaned, baraj: 0 });
    applyVoterGroupDelta(next, computeVoterGroupDelta({ effects: cleaned, baraj: 0, aligned: false, tags: ['micro_policy'] }), `Mikro politika: ${policy.title}`);
  }

  const diligenceDelta = (Number(option.diligenceDelta || 0) - Number(beforeOption?.diligenceDelta || 0));
  if (diligenceDelta !== 0 && next.ministerMetrics?.[seatId]) {
    const metrics = next.ministerMetrics[seatId];
    metrics.diligenceBoost = Math.max(-20, Math.min(40, Math.round(((Number(metrics.diligenceBoost) || 0) + diligenceDelta) * 10) / 10));
    metrics.diligence = clampPercent(metrics.diligence + diligenceDelta);
  }
  const coupDelta = (Number(option.coupPressureDelta || 0) - Number(beforeOption?.coupPressureDelta || 0));
  if (coupDelta !== 0) {
    next.coupPressure[seatId] = Math.max(0, (Number(next.coupPressure?.[seatId]) || 0) + coupDelta);
  }

  recordHiddenChoice(next, {
    source: 'micro_policy',
    seatId,
    playerId: actorId,
    actorSeatId: seatId,
    choiceId: `${policyId}:${optionId}`,
    label: `${policy.title}: ${option.label}`,
    detail: `${SEAT_MAP[seatId]?.short ?? seatId} mikro politika ayarı`,
  });

  refreshMinisterMetrics(next);
  pushLog(next, `Bir bakanlık mikro politika ayarını güncelledi (detay yıl sonunda açıklanacak).`, 'info', { playerId: actorId, seatId });
  if (checkCollapse(next, "Mikro politika ayarı İktidar Barajı'nı tüketti")) return next;
  return next;
}

export function summarizeMicroPolicies(state, seatId = null) {
  ensureMicroPolicies(state);
  const seatIds = seatId ? [seatId] : Object.keys(MICRO_POLICY_DEFS);
  const parts = [];
  for (const sid of seatIds) {
    const def = MICRO_POLICY_DEFS[sid];
    if (!def) continue;
    const items = (def.policies || []).map((policy) => {
      const selected = state.microPolicies?.[sid]?.[policy.id] ?? policy.defaultOptionId;
      const opt = policy.options.find((o) => o.id === selected);
      return opt ? `${policy.title}: ${opt.label}` : null;
    }).filter(Boolean);
    if (items.length) parts.push(`${def.title}: ${items.join(', ')}`);
  }
  return parts.join(' | ').slice(0, 500);
}

export function getMicroPoliciesView(state, viewerId = null) {
  ensureMicroPolicies(state);
  const out = {};
  for (const [seatId, def] of Object.entries(MICRO_POLICY_DEFS)) {
    const visible = !viewerId || canPlayerActForSeat(state, seatId, viewerId);
    out[seatId] = {
      seatId,
      title: def.title,
      visible,
      policies: (def.policies || []).map((policy) => ({
        id: policy.id,
        title: policy.title,
        selectedOptionId: visible ? (state.microPolicies?.[seatId]?.[policy.id] ?? policy.defaultOptionId) : null,
        options: policy.options.map((o) => ({ id: o.id, label: o.label })),
      })),
    };
  }
  return out;
}

export function chooseDirective(state, directiveId, actorId = null) {
  if (actorId) requireSeatActor(state, 'president', actorId, 'Direktifi sadece Cumhurbaşkanı yayımlayabilir.');
  let base = state;
  if (state.phase === 'parliament_budget') {
    // Backward-compat / quick flow: auto-resolve budget with defaults
    base = resolveBudget(state, { allocations: {} });
  }
  if (base.phase !== 'parliament_directive') fail('Şu anda direktif seçilemez.');
  const directive = getDirectiveChoices(base.year, { shuffleSeed: base.shuffleSeed }).find((item) => item.id === directiveId);
  if (!directive) fail('Bu yıl için geçersiz direktif.');
  const next = clone(base);
  ensureUsedCardIds(next);
  ensureBudgetState(next);
  ensurePolicySettings(next);
  ensurePromises(next);
  next.directive = directive;
  const president = getPresident(next);
  applyOutcome(next, { effects: directive.effects, baraj: directive.baraj });
  if (president) {
    president.stats.directives += 1;
    pushLog(next, `${president.name} — “${directive.title}” direktifini yayımladı.`, 'info');
  }
  if (checkCollapse(next, 'Cumhurbaşkanı direktifi bütçeyi sıfırladı')) return next;
  next.decisionIndex = 0;
  const presidentCard = getCardForSeat('president', next.year, { countryId: next.countryId, usedCardIds: next.usedCardIds.president ?? [], deckOrder: next.cardDecks, shuffleSeed: next.shuffleSeed });
  next.presidentDecisionPending = Boolean(presidentCard);
  next.phase = 'parliament_decision';
  return next;
}

function recordDecision(state, { active, option, logTone }) {
  ensureUsedCardIds(state);
  ensureSeatLoyalty(state);
  ensureVoterGroups(state);
  ensurePendingEffects(state);
  ensureBudgetState(state);
  const aligned = isAligned(option, state.directive);
  const extraCapital = aligned ? ALIGN_BONUS.capital : 0;
  const extraBaraj = aligned ? ALIGN_BONUS.baraj : 0;
  const budgetMult = getBudgetMultiplier(state, active.seatId);
  const scaledEffects = {};
  for (const [k, v] of Object.entries(option.effects || {})) {
    scaledEffects[k] = Math.round((v * budgetMult) * 10) / 10;
  }
  const scaledBaraj = Math.round(((option.baraj ?? 0) * budgetMult + extraBaraj) * 10) / 10;

  applyOutcome(state, {
    effects: scaledEffects,
    baraj: scaledBaraj,
    capitalTo: active.player.id,
    capital: (option.capital ?? 0) + extraCapital,
  });

  const player = getPlayer(state, active.player.id);
  player.stats.decisions += 1;
  if (aligned) player.stats.alignmentHits += 1;

  // Deterministik bakan sadakati: direktif uyumu/uyumsuzluk + karar baskısı
  let loyaltyDelta = aligned ? 4 : -2;
  if ((option.baraj ?? 0) < 0) loyaltyDelta -= 1;
  if ((option.capital ?? 0) >= 2 && !aligned) loyaltyDelta -= 1;
  if (option.tags?.includes('discipline')) loyaltyDelta += 1;
  adjustLoyalty(state, active.seatId, loyaltyDelta, `${active.card.title}: ${option.label}`);

  // 5 seçmen grubu tepkisi (deterministik)
  const voterDelta = computeVoterGroupDelta({
    effects: scaledEffects,
    baraj: scaledBaraj,
    aligned,
    tags: option.tags ?? [],
    capital: (option.capital ?? 0) + extraCapital,
  });
  applyVoterGroupDelta(state, voterDelta, `${active.card.title}: ${option.label}`);
  if (state.lastVoterDelta) {
    state.lastVoterDelta.seatId = active.seatId;
    state.lastVoterDelta.playerId = active.player.id;
  }

  // Gecikmeli etki / borç faturası (1-2 tur/yıl sonra)
  let pendingAdded = null;
  if (option.delayed && typeof option.delayed === 'object') {
    const inYears = Math.max(1, Math.min(2, Number(option.delayed.inYears ?? option.delayed.years ?? 1)));
    pendingAdded = {
      id: `${active.card.id}:${option.id}:y${state.year}`,
      sourceYear: state.year,
      triggerYear: state.year + inYears,
      seatId: active.seatId,
      playerId: active.player.id,
      sourceCardTitle: active.card.title,
      sourceOptionLabel: option.label,
      label: option.delayed.label ?? 'Gecikmeli Etki',
      effects: option.delayed.effects ?? {},
      baraj: option.delayed.baraj ?? 0,
      tags: option.tags ?? [],
      inYears,
    };
    state.pendingEffects.push(pendingAdded);
  }

  const immediateSummary = describePendingEffect({ effects: scaledEffects, baraj: scaledBaraj });
  state.lastEffectChain = pendingAdded
    ? {
        year: state.year,
        seatId: active.seatId,
        source: `${active.card.title} -> ${option.label}`,
        immediate: immediateSummary || 'Anlık etki',
        delayed: `${pendingAdded.inYears} yıl sonra: ${pendingAdded.label} (${describePendingEffect(pendingAdded)})`,
        delayedItem: pendingAdded,
      }
    : {
        year: state.year,
        seatId: active.seatId,
        source: `${active.card.title} -> ${option.label}`,
        immediate: immediateSummary || 'Anlık etki',
        delayed: null,
        delayedItem: null,
      };

  state.decisions.push({
    year: state.year,
    seatId: active.seatId,
    playerId: player.id,
    cardId: active.card.id,
    cardTitle: active.card.title,
    optionId: option.id,
    optionLabel: option.label,
    aligned,
    effects: scaledEffects,
    rawEffects: option.effects,
    baraj: scaledBaraj,
    capital: (option.capital ?? 0) + extraCapital,
    loyaltyDelta,
    voterDelta,
    delayed: pendingAdded,
    budgetLevel: state.budget?.allocations?.[active.seatId]?.level ?? 'normal',
  });
  const usedForSeat = state.usedCardIds[active.seatId] ?? [];
  state.usedCardIds[active.seatId] = usedForSeat.includes(active.card.id) ? usedForSeat : [...usedForSeat, active.card.id];
  const decisionLogMeta = { playerId: player.id, seatId: active.seatId };
  pushLog(
    state,
    `${player.name} (${active.seat.short}): “${option.label}” kararını imzaladı.${aligned ? ' Direktife uyum primi kazandı.' : ''}`,
    logTone ?? (aligned ? 'good' : 'neutral'),
    decisionLogMeta,
  );
  if (pendingAdded) {
    pushLog(state, `Etki zinciri: ${state.lastEffectChain.source} -> ${state.lastEffectChain.delayed}.`, 'info', decisionLogMeta);
  }
  // Sadakat kritik eşiğin altına düştüyse deterministik uyarı
  const loyalty = state.seatLoyalty?.[active.seatId] ?? 65;
  if (loyalty <= COUP_RISK_RULES.maxLoyalty) {
    pushLog(
      state,
      `Kulis uyarısı: ${active.seat.title} sadakati ${loyalty}/100. Son karar: ${active.card.title} -> ${option.label}.`,
      'warn',
      decisionLogMeta,
    );
  }
  ensureMinisterMetrics(state);
  const metrics = state.ministerMetrics[active.seatId];
  if (metrics) {
    const supportSwing = (scaledEffects.support ?? 0) * 1.5 + (scaledEffects.social ?? 0) * 0.4 + (aligned ? 0.5 : -0.2);
    metrics.publicSupport = clampPercent(metrics.publicSupport + supportSwing);
  }
  refreshMinisterMetrics(state);
  ensureFogOfWar(state);
  recordHiddenChoice(state, {
    source: 'annual_decision',
    seatId: active.seatId,
    playerId: active.player.id,
    actorSeatId: active.seatId,
    choiceId: active.card.id + ':' + option.id,
    label: `${active.seat.short}: ${option.label}`,
  });
  if (checkCollapse(state, `${active.seat.title} kararı İktidar Barajı'nı tüketti`)) return { collapsed: true };
  return { collapsed: false, player, aligned, extraBaraj, extraCapital };
}

export function choosePresidentDecision(state, optionId, actorId = null) {
  const pending = state.phase === 'parliament_president' || (state.phase === 'parliament_decision' && state.presidentDecisionPending);
  if (!pending) fail('?u anda cumhurba?kan? karar? beklenmiyor.');
  if (actorId) requireSeatActor(state, 'president', actorId, 'Cumhurbaşkanı kararını sadece Cumhurbaşkanı verebilir.');
const active = getPresidentDecision(state);
  if (!active || !active.card) fail('Aktif cumhurbaşkanı kartı bulunamadı.');
  const option = active.card.options.find((item) => item.id === optionId);
  if (!option) fail('Geçersiz karar seçeneği.');

  const next = clone(state);
  const result = recordDecision(next, { active, option });
  if (result.collapsed) return next;

  next.presidentDecisionPending = false;
  next.phase = 'parliament_decision';
  next.decisionIndex = 0;
  return next;
}

export function chooseDecision(state, optionId, actorId = null) {
  if (state.phase === 'parliament_president' || (state.phase === 'parliament_decision' && state.presidentDecisionPending)) return choosePresidentDecision(state, optionId, actorId);
  if (state.phase !== 'parliament_decision') fail('Şu anda bakanlık kararı beklenmiyor.');
  const active = getActiveDecision(state);
  if (!active || !active.card) fail('Aktif karar kartı bulunamadı.');
  if (actorId) requirePlayerActor(state, active.player?.id, actorId, 'Bu kararı sadece sıradaki bakan verebilir.');
  const option = active.card.options.find((item) => item.id === optionId);
  if (!option) fail('Geçersiz karar seçeneği.');

  const next = clone(state);
  const result = recordDecision(next, { active, option });
  if (result.collapsed) return next;

  next.decisionIndex += 1;
  if (next.decisionIndex >= MINISTRY_SEATS.length) {
    next.phase = 'parliament_vote';
    next.vote = { index: 0, ballots: [], order: [...VOTE_ORDER] };
  }
  return next;
}

export function submitAnnualDecision(state, actorId, seatId, optionId) {
  if (!state || state.phase === 'collapsed') fail('Hükümet düştüğü için karar alınamaz.');
  if (!actorId) fail('Karar için oyuncu kimliği gerekli.');
  if (!ANNUAL_DECISION_SEATS.includes(seatId)) fail('Geçersiz bakanlık kararı.');
  if (state.phase !== 'parliament_decision' && state.phase !== 'parliament_president') {
    fail('Şu anda bakanlık kararı beklenmiyor.');
  }
  requireSeatActor(state, seatId, actorId, 'Bu kararı sadece ilgili bakan verebilir.');
  const decided = getCurrentYearAnnualDecisionMap(state);
  if (decided[seatId]) fail('Bu yılki kararı zaten verildi.');
  const card = getCardForSeat(seatId, state.year, {
    countryId: state.countryId,
    usedCardIds: state.usedCardIds?.[seatId] ?? [],
    deckOrder: state.cardDecks,
    shuffleSeed: state.shuffleSeed,
  });
  if (!card) fail('Aktif karar kartı bulunamadı.');
  const option = card.options.find((item) => item.id === optionId);
  if (!option) fail('Geçersiz karar seçeneği.');
  const player = getPlayerBySeat(state, seatId) ?? getPlayer(state, actorId);
  if (!player) fail('Aktif karar kartı bulunamadı.');
  const active = { seatId, seat: SEAT_MAP[seatId], player, card };

  const next = clone(state);
  const result = recordDecision(next, { active, option });
  if (result.collapsed) return next;

  if (seatId === 'president') next.presidentDecisionPending = false;
  const nowDecided = getCurrentYearAnnualDecisionMap(next);
  const allDone = ANNUAL_DECISION_SEATS.every((id) => Boolean(nowDecided[id]));
  if (allDone) {
    next.presidentDecisionPending = false;
    next.decisionIndex = MINISTRY_SEATS.length;
    next.phase = 'parliament_vote';
    next.vote = { index: 0, ballots: [], order: [...VOTE_ORDER] };
  } else {
    next.phase = 'parliament_decision';
    let nextIndex = 0;
    while (nextIndex < MINISTRY_SEATS.length && nowDecided[MINISTRY_SEATS[nextIndex]]) nextIndex += 1;
    next.decisionIndex = nextIndex;
  }
  return next;
}

export function castVote(state, ballot, actorId = null) {
  if (state.phase !== 'parliament_vote') fail('Şu anda oylama yapılmıyor.');
  if (!['confidence', 'censure'].includes(ballot)) fail('Geçersiz oy.');
  const voter = getActiveVoter(state);
  if (!voter) fail('Sıradaki seçmen bulunamadı.');
  if (actorId) requirePlayerActor(state, voter.player?.id, actorId, 'Sadece kendi oyunuzu kullanabilirsin.');

  const next = clone(state);
  ensureSeatLoyalty(next);
  ensureVoterGroups(next);
  next.vote.ballots.push({
    seatId: voter.seatId,
    playerId: voter.player.id,
    ballot,
    weight: voter.weight,
  });
  // Kulis/pazarlık söz takibi
  ensurePromises(next);
  for (const p of next.promises) {
    if (p.year === next.year && p.toSeatId === voter.seatId && p.condition === 'vote_support' && p.kept === null) {
      p.kept = ballot === 'confidence';
      p.resolvedAt = 'vote';
      pushLog(next, p.kept ? `Söz tutuldu: ${SEAT_MAP[voter.seatId]?.short ?? voter.seatId} güvenoyu verdi.` : `Söz kırıldı: ${SEAT_MAP[voter.seatId]?.short ?? voter.seatId} kesintiye rağmen gensoru verdi.`, p.kept ? 'info' : 'warn');
    }
  }
  pushLog(
    next,
    `${voter.player.name} (${voter.seat.short}, ${voter.weight} oy): ${ballot === 'confidence' ? 'Güven' : 'Gensoru'} oyu kullandı.`,
    ballot === 'confidence' ? 'good' : 'warn',
  );
  next.vote.index += 1;

  if (next.vote.index < next.vote.order.length) return next;

  const confidenceWeight = next.vote.ballots.filter((b) => b.ballot === 'confidence').reduce((sum, b) => sum + b.weight, 0);
  const censureWeight = next.vote.ballots.filter((b) => b.ballot === 'censure').reduce((sum, b) => sum + b.weight, 0);
  const censurePassed = censureWeight > confidenceWeight;

  next.parliamentResult = {
    confidenceWeight,
    censureWeight,
    censurePassed,
    outcome: null,
    vetoUsed: false,
    finalBarajDelta: 0,
    finalEffects: {},
  };

  if (!censurePassed) {
    applyOutcome(next, { effects: CONFIDENCE_BONUS.effects, baraj: CONFIDENCE_BONUS.baraj });
    for (const seatId of ['president','treasury','trade','interior','foreign','education']) adjustLoyalty(next, seatId, 1, 'Güven oyu kabul edildi');
    applyVoterGroupDelta(next, { workers: 0.5, business: 0.5, retirees: 0.5, youth: 0.5, bureaucracy: 1 }, 'Güven oyu');
    next.parliamentResult.outcome = 'confidence';
    next.parliamentResult.finalBarajDelta = CONFIDENCE_BONUS.baraj;
    next.parliamentResult.finalEffects = CONFIDENCE_BONUS.effects;
    next.phase = 'parliament_result';
    pushLog(next, 'Meclis güven oylamasını hükümet lehine sonuçlandırdı (+4 Baraj, +1 Halk Desteği).', 'good');
    return next;
  }

  if (next.vetoAvailable) {
    next.phase = 'parliament_veto';
    pushLog(next, 'Gensoru kabul edildi! Cumhurbaşkanı’nın yıllık veto hakkı devrede.', 'warn');
    return next;
  }

  applyOutcome(next, { effects: CENSURE_PENALTY.effects, baraj: CENSURE_PENALTY.baraj });
  for (const seatId of ['president','treasury','trade','interior','foreign','education']) adjustLoyalty(next, seatId, -3, 'Gensoru kabul edildi (veto yok)');
  applyVoterGroupDelta(next, { workers: -2, business: -1.5, retirees: -1, youth: -1, bureaucracy: -2 }, 'Gensoru h?k?meti sarst?');
  next.parliamentResult.outcome = 'censure';
  next.parliamentResult.finalBarajDelta = CENSURE_PENALTY.baraj;
  next.parliamentResult.finalEffects = CENSURE_PENALTY.effects;
  next.phase = 'parliament_result';
  pushLog(next, 'Gensoru kabul edildi; veto hakkı kalmadığı için hükümet ağır yara aldı.', 'danger');
  if (checkCollapse(next, 'Meclis’teki gensoru hükümeti düşürdü')) return next;
  return next;
}

export function resolveVeto(state, useVeto, actorId = null) {
  if (state.phase !== 'parliament_veto') fail('Şu anda veto kararı beklenmiyor.');
  if (actorId) requireSeatActor(state, 'president', actorId, 'Vetoyu sadece Cumhurbaşkanı kullanabilir.');
  const next = clone(state);
  ensureSeatLoyalty(next);
  ensureVoterGroups(next);
  const president = getPresident(next);

  if (useVeto) {
    if (!next.vetoAvailable) fail('Bu y?l?n veto hakk? zaten kullan?ld?.');
    next.vetoAvailable = false;
    next.vetoUsedThisYear = true;
    if (president) president.stats.vetoUses += 1;
    applyOutcome(next, { effects: VETO_COST.effects, baraj: VETO_COST.baraj });
    adjustLoyalty(next, 'president', -1, 'Veto kullan?ld?');
    for (const seatId of ['treasury','trade','interior','foreign','education']) adjustLoyalty(next, seatId, -1, 'Cumhurba?kan? vetosu koalisyonu gerdi');
    applyVoterGroupDelta(next, { bureaucracy: -1, business: -0.5, workers: 0.5 }, 'Veto ile gensoru d???r?ld?');
    next.parliamentResult.outcome = 'veto';
    next.parliamentResult.vetoUsed = true;
    next.parliamentResult.finalBarajDelta = VETO_COST.baraj;
    next.parliamentResult.finalEffects = VETO_COST.effects;
    next.phase = 'parliament_result';
    pushLog(next, `${president?.name ?? 'Cumhurba?kan?'} y?ll?k veto hakk?n? kulland?; gensoru d??t? (maliyet: ?2 Baraj).`, 'warn');
    if (checkCollapse(next, 'Vetonun siyasi maliyeti ?ktidar Baraj?\'n? t?ketti')) return next;
    return next;
  }

  applyOutcome(next, { effects: CENSURE_PENALTY.effects, baraj: CENSURE_PENALTY.baraj });
  for (const seatId of ['president','treasury','trade','interior','foreign','education']) adjustLoyalty(next, seatId, -3, 'Gensoru kabul edildi');
  applyVoterGroupDelta(next, { workers: -2, business: -1.5, retirees: -1, youth: -1, bureaucracy: -2 }, 'Gensoru h?k?meti sarst?');
  next.parliamentResult.outcome = 'censure';
  next.parliamentResult.finalBarajDelta = CENSURE_PENALTY.baraj;
  next.parliamentResult.finalEffects = CENSURE_PENALTY.effects;
  next.phase = 'parliament_result';
  pushLog(next, 'Cumhurba?kan? vetoyu kullanmad?; h?k?met gensoruyla sars?ld?.', 'danger');
  if (checkCollapse(next, 'Meclis\'teki gensoru h?k?meti d???rd?')) return next;
  return next;
}

export function proceedToInterview(state, options = {}) {
  assertHostAction(options);
  if (state.phase !== 'parliament_result') fail('Önce meclis oylaması sonuçlanmalı.');
  const next = clone(state);
  const card = getInterviewForYear(next.year, { order: next.interviewOrder, shuffleSeed: next.shuffleSeed });
  const preferredPlayer = getPlayerBySeat(next, card.preferredSeat);
  const guest = preferredPlayer ?? next.players.find((player) => !player.seatIds.includes('president')) ?? next.players[0];
  const participants = next.players
    .filter((player) => Array.isArray(player.seatIds) && player.seatIds.length > 0)
    .map((player) => ({
      playerId: player.id,
      name: player.name,
      seatId: player.primarySeatId ?? player.seatIds[0],
      seatIds: [...player.seatIds],
    }));
  next.interview = {
    cardId: card.id,
    guestPlayerId: guest.id,
    step: 0,
    answers: [],
    totals: { effects: {}, capital: 0, baraj: 0 },
    complete: false,
    mode: 'confidential',
    participants,
    responses: {},
    completed: {},
    anonymousReport: null,
  };
  const brokenPromises = (next.promises || []).filter((p) => p.year === next.year && p.kept === false);
  next.interview.brokenPromises = brokenPromises.map((p) => ({ ...p }));
  next.phase = 'interview_dialogue';
  pushLog(next, `Röportaj stüdyosu: ${guest.name} canlı yayında “${card.title}” dosyasıyla karşı karşıya.`, 'info');
  if (brokenPromises.length > 0) {
    pushLog(next, `Kulis notu: ${brokenPromises.length} pazarlık sözü tutulmadı; röportajda baskı artacak.`, 'warn');
  }
  return next;
}

export function answerInterview(state, type, actorId = null) {
  if (state.phase !== 'interview_dialogue') fail('Şu anda röportaj cevabı beklenmiyor.');
  if (actorId && state.interview?.guestPlayerId) requirePlayerActor(state, state.interview.guestPlayerId, actorId, 'Bu röportaj sorusunu sadece konuk yanıtlayabilir.');
  const card = getInterviewForYear(state.year, { order: state.interviewOrder, shuffleSeed: state.shuffleSeed });
  const stepData = card.steps[state.interview.step];
  const response = stepData?.responses?.[type];
  const bubble = BUBBLE_TYPES[type];
  if (!response || !bubble) fail('Geçersiz röportaj balonu.');

  const next = clone(state);
  ensureSeatLoyalty(next);
  ensureVoterGroups(next);
  ensurePendingEffects(next);
  const guest = getPlayer(next, next.interview.guestPlayerId);
  applyOutcome(next, {
    effects: response.effects,
    baraj: response.baraj,
    capitalTo: guest.id,
    capital: response.capital,
  });
  guest.stats.interview[type] += 1;
  guest.stats.interviewCount += 1;

  // Deterministik bakan sadakati: r?portaj se?imi
  const guestSeatId = guest.primarySeatId || guest.seatIds?.[0] || 'president';
  const loyaltyDelta = type === 'loyalty' ? 3 : type === 'fakeOpposition' ? -6 : -2;
  adjustLoyalty(next, guestSeatId, loyaltyDelta, `R?portaj: ${bubble.label}`);

  // Seçmen gruplar? r?portaj tepkisi
  const interviewVoterDelta = computeVoterGroupDelta({
    effects: response.effects,
    baraj: response.baraj,
    aligned: type === 'loyalty',
    tags: type === 'populist' ? ['populist'] : type === 'fakeOpposition' ? ['reform'] : ['discipline'],
  });
  applyVoterGroupDelta(next, interviewVoterDelta, `R?portaj: ${bubble.label}`);

  const answer = {
    step: next.interview.step,
    stepNumber: next.interview.step + 1,
    type,
    typeLabel: bubble.label,
    quote: response.quote,
    effects: response.effects,
    capital: response.capital,
    baraj: response.baraj,
  };
  next.interview.answers.push(answer);
  for (const [key, value] of Object.entries(response.effects)) {
    next.interview.totals.effects[key] = roundIndicator(key, (next.interview.totals.effects[key] ?? 0) + value);
  }
  next.interview.totals.capital += response.capital;
  next.interview.totals.baraj += response.baraj;

  pushLog(
    next,
    `R?portaj ${answer.stepNumber}/3 ? ${guest.name} ${bubble.label} balonunu se?ti.`,
    type === 'loyalty' ? 'good' : type === 'fakeOpposition' ? 'warn' : 'info',
  );

  const loyaltyAfter = next.seatLoyalty?.[guestSeatId] ?? 65;
  if (loyaltyAfter <= COUP_RISK_RULES.maxLoyalty) {
    pushLog(
      next,
      `Kulis sızıntısı: ${SEAT_MAP[guestSeatId]?.title ?? guestSeatId} sadakati ${loyaltyAfter}/100. Neden: Röportajda "${bubble.label}" seçimi.`,
      'warn',
    );
  }

  if (checkCollapse(next, 'Röportajdaki a??klamalar ?ktidar Baraj?\'n? eritti')) return next;

  if (next.interview.step + 1 >= card.steps.length) {
    next.interview.complete = true;
    next.phase = 'interview_done';
  } else {
    next.interview.step += 1;
  }
  return next;
}

export function computeEconomicDrift(indicators) {
  let baraj = 0;
  const notes = [];
  if (indicators.inflation >= 20) {
    const loss = Math.min(4, Math.ceil((indicators.inflation - 15) / 10));
    baraj -= loss;
    notes.push(`Yüksek enflasyon: −${loss} Baraj`);
  }
  if (indicators.gdp < 0) {
    baraj -= 2;
    notes.push('Daralma: −2 Baraj');
  }
  if (indicators.trade < -30) {
    baraj -= 2;
    notes.push('Derin ticaret açığı: −2 Baraj');
  }
  if (indicators.social < 40) {
    baraj -= 3;
    notes.push('Sosyal huzursuzluk: −3 Baraj');
  }
  if (indicators.support < 35) {
    baraj -= 3;
    notes.push('Halk desteği erimesi: −3 Baraj');
  }
  if (indicators.inflation <= 8 && indicators.gdp >= 2) {
    baraj += 2;
    notes.push('Fiyat istikrarı + büyüme: +2 Baraj');
  }
  if (indicators.social >= 68) {
    baraj += 1;
    notes.push('Sokakta sükûnet: +1 Baraj');
  }
  if (indicators.education >= 78) {
    baraj += 1;
    notes.push('Nitelikli işgücü: +1 Baraj');
  }
  if (indicators.support >= 62) {
    baraj += 1;
    notes.push('Güçlü halk desteği: +1 Baraj');
  }
  baraj = Math.max(-8, Math.min(4, baraj));
  return { baraj, notes };
}

export function publishNewspaper(state, options = {}) {
  assertHostAction(options);
  if (state.phase !== 'interview_done') fail('Önce röportaj tamamlanmalı.');
  const next = clone(state);
  ensureVoterGroups(next);
  ensureSeatLoyalty(next);
  ensurePendingEffects(next);
  ensurePolicySettings(next);
  ensureBudgetState(next);
  ensurePromises(next);
  const country = COUNTRY_MAP[next.countryId];
  // Yıl sonu politika simülasyonu (slider/kademe etkileri)
  const policyYear = computePolicyYearEffects(next.policySettings);
  if (Object.keys(policyYear.effects).length > 0) {
    applyOutcome(next, { effects: policyYear.effects, baraj: 0 });
    applyVoterGroupDelta(next, computeVoterGroupDelta({ effects: policyYear.effects, baraj: 0, aligned: false, tags: ['policy'] }), 'Yıl sonu politika etkisi');
    for (const note of policyYear.notes) pushLog(next, `Politika etkisi: ${note}`, 'info');
  }
  ensureMinisterMetrics(next);
  refreshMinisterMetrics(next);
  ensureFogOfWar(next);
  const yearEndReveal = buildYearEndReveal(next);
  next.yearEndReveal = yearEndReveal;
  next.fogOfWar.sealed = false;
  const beforePower = next.powerThreshold;
  const drift = computeEconomicDrift(next.indicators);
  const mandateDrift = computeVoterMandateDrift(next.voterGroups);
  next.yearDrift = drift;
  next.yearMandateDrift = mandateDrift;
  next.powerThreshold = Math.min(100, Math.round((beforePower + drift.baraj + mandateDrift.baraj) * 10) / 10);

  const goalResults = evaluatePersonalGoals(next);
  for (const resultGoal of goalResults) {
    const player = getPlayer(next, resultGoal.playerId);
    if (!player) continue;
    const career = ensureCareer(player);
    const goal = next.personalGoals?.[player.id];
    if (resultGoal.completed) {
      player.politicalCapital = Math.max(0, Number(player.politicalCapital || 0) + (goal?.reward?.capital ?? 1));
      career.points += goal?.reward?.careerPoints ?? 10;
      career.records.push({ year: next.year, type: 'goal', title: resultGoal.title, outcome: 'Hedef tutuldu', points: goal?.reward?.careerPoints ?? 10 });
    } else {
      career.points += Math.max(1, Math.round((resultGoal.progress || 0) / 20));
    }
    career.title = getCareerTitle(career.points);
  }
  next.legacy = buildLegacySummary(next);

  const card = getInterviewForYear(next.year, { order: next.interviewOrder, shuffleSeed: next.shuffleSeed });
  const guest = getPlayer(next, next.interview.guestPlayerId);
  const lastAnswer = next.interview.answers[next.interview.answers.length - 1] ?? null;
  const yearPowerDelta = Math.round((next.powerThreshold - next.powerYearStart) * 10) / 10;
  const driftDelta = Math.round((next.powerThreshold - beforePower) * 10) / 10;

  const story = buildNewspaperStory({
    country,
    year: next.year,
    indicators: { ...next.indicators, powerThreshold: next.powerThreshold },
    before: next.yearStart,
    directive: next.directive,
    decisions: next.decisions,
    guestName: guest?.name ?? 'Konuk',
    lastAnswer,
    powerDelta: yearPowerDelta,
    drift: { ...drift, baraj: driftDelta, mandateBaraj: mandateDrift.baraj, mandateNotes: mandateDrift.notes },
    parliamentResult: next.parliamentResult,
  });

  next.newspaper = {
    ...story,
    year: next.year,
    powerThreshold: next.powerThreshold,
    powerStart: next.powerYearStart,
    powerDelta: yearPowerDelta,
    powerBeforeDrift: beforePower,
    drift: { ...drift, baraj: driftDelta },
    mandateDrift,
    policyYear,
    budget: next.budget ? structuredClone(next.budget) : null,
    promises: (next.promises || []).filter((p) => p.year === next.year).map((p) => ({ ...p })),
    brokenPromises: (next.promises || []).filter((p) => p.year === next.year && p.kept === false).map((p) => ({ ...p })),
    voterGroups: { ...next.voterGroups },
    voterDelta: next.lastVoterDelta ?? null,
    indicators: { ...next.indicators },
    before: { ...next.yearStart },
    interview: { guestId: guest?.id ?? null, guestName: guest?.name ?? 'Konuk', cardTitle: card.title, answers: next.interview.answers },
    directiveTitle: next.directive?.title ?? null,
    yearEndReveal,
    ministerMetrics: structuredClone(next.ministerMetrics),
    sealedChoices: yearEndReveal.choices,
    legacy: next.legacy,
    personalGoals: goalResults,
    quarterResolutions: structuredClone(next.quarterSession?.resolvedQuarters ?? []),
    eventHistory: (next.eventHistory || []).filter((item) => item.year === next.year).map((item) => ({ ...item })),
    editorial: { mood: yearPowerDelta > 2 ? 'iyimser' : yearPowerDelta < -2 ? 'k?t?mser' : 'temkinli', line: yearPowerDelta > 2 ? 'Ba?kentte r?zg?r h?k?metin arkas?nda esiyor; muhalefet savunmada.' : yearPowerDelta < -2 ? 'Koridorlarda erken se?im dedikodular? dola??yor; koalisyon sars?nt?da.' : 'Ba?kentte dengeler yerinde; g?zler gelecek y?la ?evrildi.', topCareer: next.legacy?.topCareer ?? null },
  };

  next.history.push({
    year: next.year,
    headline: story.headline,
    indicators: { ...next.indicators },
    deltas: { ...story.deltas },
    powerThreshold: next.powerThreshold,
    powerDelta: yearPowerDelta,
    driftBaraj: driftDelta,
    mandateBaraj: mandateDrift.baraj,
    voterGroups: { ...next.voterGroups },
  });

  next.phase = 'newspaper';
  pushLog(next, `${country.name} ${next.year}. yıl gazetesi çıktı: “${story.headline}”`, 'info');
  if (checkCollapse(next, 'Yıl sonu bilançosu ve ekonomik rüzgâr İktidar Barajı\'nı sıfırladı')) return next;
  return next;
}

export function advanceFromNewspaper(state, options = {}) {
  assertHostAction(options);
  if (state.phase !== 'newspaper') fail('Önce yıl sonu gazetesi kapatılmalı.');
  if (state.year >= state.termYears) return beginElection(state);
  const next = clone(state);
  startYear(next, next.year + 1);
  pushLog(next, `${next.year}. yasama yılı açıldı. Cumhurbaşkanı direktifi bekleniyor.`, 'info');
  return next;
}

// ---------------------------------------------------------------------------
// SEÇİM GECESİ
// ---------------------------------------------------------------------------

const ROLE_TITLES = {
  president: 'Kürsünün Sahibi',
  treasury: 'Bütçe Sihirbazı',
  trade: 'Pazar Avcısı',
  interior: 'Düzenin Bekçisi',
  foreign: 'Kadim Diplomat',
  education: 'Fikir İşçisi',
};

const TYPE_TITLES = {
  loyalty: 'Sadakatin Sesi',
  fakeOpposition: 'Kurnaz Muhalif',
  populist: 'Halkın Popülisti',
};

const ORDER = ['loyalty', 'fakeOpposition', 'populist'];

function capitalScore(state, player) {
  const isPresident = player.seatIds.includes('president');
  const rows = [
    { label: 'Temel Puan', value: 12 },
    { label: 'Siyasi Sermaye', value: Math.round(player.politicalCapital * 1.25 * 10) / 10 },
    { label: 'Halk Desteği', value: Math.round(state.indicators.support * 0.35 * 10) / 10 },
    { label: 'Sosyal Huzur', value: Math.round(state.indicators.social * 0.08 * 10) / 10 },
    { label: 'Eğitim & Verimlilik', value: Math.round(state.indicators.education * 0.05 * 10) / 10 },
    { label: 'İktidar Barajı', value: Math.round((state.powerThreshold - 50) * 0.15 * 10) / 10 },
    { label: 'Koltuk Ağırlığı', value: isPresident ? 3 : 0 },
    { label: 'Direktif Uyumu', value: Math.round(player.stats.alignmentHits * 0.4 * 10) / 10 },
  ].filter((row) => row.value !== 0);
  const score = Math.round(rows.reduce((sum, row) => sum + row.value, 0) * 10) / 10;
  return { score, rows };
}

function assignTitles(players) {
  const titles = {};
  for (const player of players) {
    const counts = player.stats.interview;
    const total = ORDER.reduce((sum, key) => sum + (counts[key] ?? 0), 0);
    if (total === 0) {
      titles[player.id] = ROLE_TITLES[player.primarySeatId] ?? 'Kürsü Yolcusu';
      continue;
    }
    const max = Math.max(...ORDER.map((key) => counts[key] ?? 0));
    const winners = ORDER.filter((key) => (counts[key] ?? 0) === max);
    titles[player.id] = winners.length === 1 ? TYPE_TITLES[winners[0]] : 'Kamuoyu Sanatçısı';
  }
  return titles;
}

function buildElection(state) {
  const scored = state.players.map((player, orderIndex) => {
    const { score, rows } = capitalScore(state, player);
    return {
      playerId: player.id,
      name: player.name,
      seatLabel: describeSeatList(player.seatIds),
      primarySeatId: player.primarySeatId,
      politicalCapital: player.politicalCapital,
      score,
      weight: score ** 2,
      rows,
      orderIndex,
    };
  });
  const totalWeight = scored.reduce((sum, item) => sum + item.weight, 0) || 1;
  scored.forEach((item) => {
    item.share = Math.round((item.weight / totalWeight) * 1000) / 10;
  });
  scored.sort((a, b) => b.score - a.score || b.politicalCapital - a.politicalCapital || a.orderIndex - b.orderIndex);
  scored.forEach((item, index) => {
    item.rank = index + 1;
  });
  const topTwo = scored.slice(0, 2).map((item) => item.playerId);
  const top = scored[0];
  const outrightWinnerId = scored.length > 1 && top.share > 50 ? top.playerId : scored.length === 1 ? top.playerId : null;
  const kingmakers = state.players.map((player) => player.id).filter((id) => !topTwo.includes(id));
  return {
    scores: scored,
    topTwo,
    outrightWinnerId,
    kingmakers,
    kingmakerIndex: 0,
    kingmakerVotes: [],
    transfers: Object.fromEntries(topTwo.map((id) => [id, 0])),
    finalTotals: null,
    winnerId: null,
    runnerUpId: null,
    method: null,
    titles: assignTitles(state.players),
    kingmakerStars: [],
  };
}

export function beginElection(state) {
  if (state.phase !== 'newspaper' || state.year < state.termYears) fail('Seçim gecesi için dönem tamamlanmalı.');
  const next = clone(state);
  next.election = buildElection(next);
  next.phase = 'election_ballot';
  pushLog(next, 'Seçim gecesi başladı: sandıklar kapandı, açılış için hazır.', 'info');
  return next;
}

export function openBallot(state, options = {}) {
  assertHostAction(options);
  if (state.phase !== 'election_ballot') fail('Sandık şu anda açılamaz.');
  const next = clone(state);
  next.phase = 'election_capital';
  pushLog(next, 'Sandıklar açıldı; Siyasi Sermaye skorları hesaplandı.', 'info');
  return next;
}

function finalizeElection(next, method) {
  const election = next.election;
  const [firstId, secondId] = election.topTwo;
  const finalTotals = {};
  if (method === 'outright') {
    for (const id of election.topTwo) {
      finalTotals[id] = election.scores.find((item) => item.playerId === id).score;
    }
  } else {
    for (const id of election.topTwo) {
      const base = election.scores.find((item) => item.playerId === id).score;
      finalTotals[id] = Math.round((base + (election.transfers[id] ?? 0)) * 10) / 10;
    }
  }
  let winnerId;
  let runnerUpId;
  if (election.outrightWinnerId && method === 'outright') {
    winnerId = election.outrightWinnerId;
    runnerUpId = election.topTwo.find((id) => id !== winnerId);
  } else {
    if (finalTotals[firstId] > finalTotals[secondId]) {
      winnerId = firstId;
      runnerUpId = secondId;
    } else if (finalTotals[secondId] > finalTotals[firstId]) {
      winnerId = secondId;
      runnerUpId = firstId;
    } else {
      // Beraberlikte ikinci turda daha fazla siyasi sermaye kazanır.
      const aPlayer = getPlayer(next, firstId);
      const bPlayer = getPlayer(next, secondId);
      winnerId = aPlayer.politicalCapital >= bPlayer.politicalCapital ? firstId : secondId;
      runnerUpId = winnerId === firstId ? secondId : firstId;
    }
  }
  election.finalTotals = finalTotals;
  election.winnerId = winnerId;
  election.runnerUpId = runnerUpId;
  election.method = method;
  election.kingmakerStars = election.kingmakerVotes.filter((vote) => vote.finalistId === winnerId).map((vote) => vote.playerId);
  next.phase = 'election_headline';
  const winner = getPlayer(next, winnerId);
  pushLog(next, `Seçim gecesi: ${winner.name} sandıktan ${election.titles[winnerId]} unvanıyla çıktı.`, 'good');
}

export function advanceFromCapital(state, options = {}) {
  assertHostAction(options);
  if (state.phase !== 'election_capital') fail('Siyasi Sermaye ekranında değilsiniz.');
  const next = clone(state);
  if (next.election.outrightWinnerId) {
    finalizeElection(next, 'outright');
    return next;
  }
  next.phase = 'election_kingmaker';
  next.election.kingmakerIndex = 0;
  pushLog(next, 'İlk turda salt çoğunluk yok; kral yapıcı turu başlıyor.', 'info');
  return next;
}

export function getActiveKingmaker(state) {
  if (state.phase !== 'election_kingmaker' || !state.election) return null;
  const playerId = state.election.kingmakers[state.election.kingmakerIndex];
  if (!playerId) return null;
  return getPlayer(state, playerId);
}

export function castKingmakerVote(state, finalistId, actorId = null) {
  if (state.phase !== 'election_kingmaker') fail('Kral yapıcı turu aktif değil.');
  const election = state.election;
  if (!election.topTwo.includes(finalistId)) fail('Geçersiz finalist.');
  const voter = getActiveKingmaker(state);
  if (!voter) fail('Sıradaki kral yapıcı bulunamadı.');
  if (actorId) requirePlayerActor(state, voter.id, actorId, 'Sadece sıradaki kral yapıcı oy verebilir.');
  const next = clone(state);
  const el = next.election;
  const scoreItem = el.scores.find((item) => item.playerId === voter.id);
  const weight = scoreItem?.score ?? 0;
  el.kingmakerVotes.push({ playerId: voter.id, name: voter.name, finalistId, weight });
  el.transfers[finalistId] = Math.round(((el.transfers[finalistId] ?? 0) + weight) * 10) / 10;
  el.kingmakerIndex += 1;
  pushLog(
    next,
    `Kral yapıcı ${voter.name}, ${getPlayer(next, finalistId).name} lehine ${weight} puanlık destek açıkladı.`,
    'info',
  );

  if (el.kingmakerIndex >= el.kingmakers.length) {
    finalizeElection(next, 'kingmaker');
  }
  return next;
}

export function getWinner(state) {
  if (!state?.election?.winnerId) return null;
  return getPlayer(state, state.election.winnerId);
}

// Yardımcı: test ve UI için seçim başlığı.
export function buildElectionHeadline(state) {
  const winner = getWinner(state);
  if (!winner) return null;
  const election = state.election;
  return `SANDIĞIN GALİBİ: ${election.titles[winner.id].toLocaleUpperCase('tr-TR')} ${winner.name.toLocaleUpperCase('tr-TR')}`;
}

export { MINISTRY_SEATS, SEATS, SEAT_MAP, INDICATOR_KEYS, INDICATORS };

// ---------------------------------------------------------------------------
// LOBİ / CUMHURBAŞKANI SEÇİMİ / KABİNE ATAMA
// ---------------------------------------------------------------------------

export const AVATAR_PRESETS = ['president', 'treasury', 'trade', 'interior', 'foreign', 'education', 'anchor_jale', 'anchor_tarik'];

function makeLobbySlot(index, { name = '', avatar = AVATAR_PRESETS[index % AVATAR_PRESETS.length], isHost = false, connected = false } = {}) {
  return {
    id: `slot${index + 1}`,
    name: name || '',
    avatar: AVATAR_PRESETS.includes(avatar) ? avatar : AVATAR_PRESETS[index % AVATAR_PRESETS.length],
    isHost,
    connected,
  };
}

function normalizeLobby(state) {
  if (!state.lobby || typeof state.lobby !== 'object') {
    state.lobby = { capacity: state.players?.length ?? 6, code: null, hostSlotId: 'slot1', slots: [], started: false };
  }
  const capacity = Math.max(3, Math.min(6, Number(state.lobby.capacity ?? state.players?.length ?? 6)));
  state.lobby.capacity = capacity;
  const slots = Array.isArray(state.lobby.slots) ? state.lobby.slots : [];
  state.lobby.slots = Array.from({ length: capacity }, (_, i) => {
    const existing = slots[i] || slots.find((x) => x?.id === `slot${i + 1}`) || {};
    const name = typeof existing.name === 'string' ? existing.name : (i === 0 ? (state.players?.[i]?.name ?? '') : '');
    const connected = Boolean(existing.connected) || (typeof existing.name === 'string' && existing.name.trim().length > 0);
    return makeLobbySlot(i, {
      name,
      avatar: existing.avatar ?? state.players?.[i]?.avatar ?? AVATAR_PRESETS[i % AVATAR_PRESETS.length],
      isHost: i === 0,
      connected: i === 0 ? true : connected,
    });
  });
  if (!state.lobby.hostSlotId) state.lobby.hostSlotId = 'slot1';
  return state.lobby;
}

function normalizeCabinetDraft(state) {
  if (!state.cabinetDraft || typeof state.cabinetDraft !== 'object') state.cabinetDraft = { assignments: {}, confirmed: false };
  const assignments = state.cabinetDraft.assignments && typeof state.cabinetDraft.assignments === 'object' ? state.cabinetDraft.assignments : {};
  state.cabinetDraft.assignments = { treasury: null, trade: null, interior: null, foreign: null, education: null, ...assignments };
  if (typeof state.cabinetDraft.confirmed !== 'boolean') state.cabinetDraft.confirmed = false;
  return state.cabinetDraft;
}

function normalizePresidentElection(state) {
  if (!state.presidentElection || typeof state.presidentElection !== 'object') return state.presidentElection ?? null;
  const pe = state.presidentElection;
  pe.round = pe.round === 2 ? 2 : 1;
  if (!Array.isArray(pe.candidates)) pe.candidates = [];
  if (!pe.votes || typeof pe.votes !== 'object') pe.votes = {};
  if (!Array.isArray(pe.tieCandidates)) pe.tieCandidates = [];
  if (!Array.isArray(pe.history)) pe.history = [];
  return pe;
}

export function createLobbyGame({ countryId = 'tr', playerCount = 6, hostName = 'Oyuncu 1', hostAvatar = 'president', roomCode = null, mode = null, guided = null, policyTextSlots = null } = {}) {
  const count = Math.max(3, Math.min(6, Number(playerCount) || 6));
  const names = Array.from({ length: count }, (_, i) => (i === 0 ? (hostName?.trim() || 'Oyuncu 1') : ''));
  const state = createGame({ countryId, playerCount: count, playerNames: names.map((n, i) => n || `Oyuncu ${i + 1}`), mode, guided, policyTextSlots });
  state.phase = 'lobby';
  state.lobby = {
    capacity: count,
    code: roomCode ?? null,
    hostSlotId: 'slot1',
    started: false,
    slots: Array.from({ length: count }, (_, i) => makeLobbySlot(i, {
      name: i === 0 ? (hostName?.trim() || 'Oyuncu 1') : '',
      avatar: i === 0 ? hostAvatar : AVATAR_PRESETS[i % AVATAR_PRESETS.length],
      isHost: i === 0,
      connected: i === 0,
    })),
  };
  // store avatar on player for UI
  state.players.forEach((p, i) => { p.avatar = state.lobby.slots[i]?.avatar ?? AVATAR_PRESETS[i % AVATAR_PRESETS.length]; });
  state.presidentElection = null;
  state.cabinetDraft = { assignments: { treasury: null, trade: null, interior: null, foreign: null, education: null }, confirmed: false };
  pushLog(state, `Lobi açıldı. ${count} kişilik kabine için oyuncular bekleniyor.`, 'info');
  return state;
}

export function updateLobbySlot(state, slotId, patch = {}) {
  if (state.phase !== 'lobby') fail('Lobi şu anda düzenlenemez.');
  const next = clone(state);
  normalizeLobby(next);
  const slot = next.lobby.slots.find((s) => s.id === slotId);
  if (!slot) fail('Geçersiz slot.');
  if (typeof patch.name === 'string') slot.name = patch.name.slice(0, 24);
  if (typeof patch.avatar === 'string' && AVATAR_PRESETS.includes(patch.avatar)) slot.avatar = patch.avatar;
  if (typeof patch.connected === 'boolean') slot.connected = patch.connected;
  // sync into players
  const idx = next.lobby.slots.findIndex((s) => s.id === slotId);
  if (idx >= 0 && next.players[idx]) {
    next.players[idx].name = slot.name.trim() || `Oyuncu ${idx + 1}`;
    next.players[idx].avatar = slot.avatar;
  }
  return next;
}

export function joinLobby(state, { name, avatar } = {}) {
  if (state.phase !== 'lobby') fail('Lobiye şu anda katılım kapalı.');
  const next = clone(state);
  normalizeLobby(next);
  const slot = next.lobby.slots.find((s) => !s.connected && !s.name);
  if (!slot) fail('Lobide boş slot yok.');
  slot.name = (name || '').trim().slice(0, 24) || `Oyuncu ${next.lobby.slots.indexOf(slot) + 1}`;
  slot.avatar = AVATAR_PRESETS.includes(avatar) ? avatar : slot.avatar;
  slot.connected = true;
  const idx = next.lobby.slots.findIndex((s) => s.id === slot.id);
  if (idx >= 0 && next.players[idx]) {
    next.players[idx].name = slot.name;
    next.players[idx].avatar = slot.avatar;
  }
  pushLog(next, `${slot.name} lobiye katıldı.`, 'info');
  return next;
}

export function createHostedLobby({ countryId = 'tr', playerCount = 6, hostName = 'Oyuncu 1', hostAvatar = 'president', roomCode = null, mode = null, guided = null, policyTextSlots = null } = {}) {
  const state = createLobbyGame({ countryId, playerCount, hostName, hostAvatar, roomCode, mode, guided, policyTextSlots });
  const safeHostName = (hostName || '').trim() || 'Oyuncu 1';
  const safeHostAvatar = AVATAR_PRESETS.includes(hostAvatar) ? hostAvatar : 'president';
  state.lobby.slots.forEach((slot, idx) => {
    if (idx === 0) {
      slot.name = safeHostName;
      slot.avatar = safeHostAvatar;
      slot.connected = true;
      slot.isHost = true;
    } else {
      slot.name = '';
      slot.connected = false;
      slot.isHost = false;
    }
    if (state.players[idx]) {
      state.players[idx].name = slot.name || `Oyuncu ${idx + 1}`;
      state.players[idx].avatar = slot.avatar;
    }
  });
  return state;
}

export function applyLobbyJoinRequest(state, { name, avatar, clientId = null } = {}) {
  const before = Array.isArray(state?.lobby?.slots) ? state.lobby.slots : [];
  const prevEmpty = before.find((s) => !s.connected && !(s.name || '').trim());
  const next = joinLobby(state, { name, avatar });
  const after = next.lobby.slots;
  const assigned = (prevEmpty && after.find((s) => s.id === prevEmpty.id)) || after.find((s) => s.name === (name || '').trim()) || after[after.length - 1];
  const idx = after.findIndex((s) => s.id === assigned?.id);
  return {
    state: next,
    ack: {
      type: 'join_ack',
      clientId: clientId ?? null,
      slotId: assigned?.id ?? null,
      playerId: idx >= 0 ? (next.players[idx]?.id ?? null) : null,
    },
  };
}

export function canHostStartGame(room) {
  return !room?.code || room?.role === 'host';
}

/**
 * Host-only akış adımlarında ikinci savunma hattı. `options` ya doğrudan oda
 * meta nesnesi (`{ code, role }`) ya da `{ room, isHost }` olabilir; hiç
 * verilmezse yerel/pass-and-play kabul edilir.
 */
function assertHostAction(options) {
  if (!options || typeof options !== 'object') return;
  if (options.isHost === false) fail('Bu adımı yalnızca oda sahibi (host) yürütebilir.');
  const room = options.room ?? (options.code && options.role ? options : null);
  if (room && !canHostStartGame(room)) fail('Bu adımı yalnızca oda sahibi (host) yürütebilir.');
}

export function canStartLobby(state) {
  normalizeLobby(state);
  return state.lobby.slots.every((s) => (s.name || '').trim().length > 0);
}

export function startPresidentElection(state) {
  if (state.phase !== 'lobby') fail('Cumhurbaşkanı seçimi şu anda başlatılamaz.');
  const next = clone(state);
  normalizeLobby(next);
  // ensure all names
  next.lobby.slots.forEach((slot, idx) => {
    slot.name = slot.name?.trim() || `Oyuncu ${idx + 1}`;
    slot.connected = true;
    if (next.players[idx]) {
      next.players[idx].name = slot.name;
      next.players[idx].avatar = slot.avatar;
    }
  });
  next.phase = 'president_vote';
  next.presidentElection = {
    round: 1,
    candidates: next.players.map((p) => p.id),
    votes: {},
    tieCandidates: [],
    winnerId: null,
    history: [],
    resolved: false,
  };
  next.cabinetDraft = { assignments: { treasury: null, trade: null, interior: null, foreign: null, education: null }, confirmed: false };
  pushLog(next, 'Lobi tamamlandı. Cumhurbaşkanı seçimi başladı (1. tur).', 'info');
  return next;
}

function tallyPresidentVotes(state) {
  const pe = state.presidentElection;
  const counts = {};
  for (const pid of pe.candidates) counts[pid] = 0;
  for (const voterId of Object.keys(pe.votes || {})) {
    const target = pe.votes[voterId];
    if (counts[target] !== undefined) counts[target] += 1;
  }
  return counts;
}

export function castPresidentVote(state, voterId, candidateId) {
  if (state.phase !== 'president_vote') fail('Cumhurbaşkanı oylaması aktif değil.');
  const next = clone(state);
  normalizePresidentElection(next);
  const pe = next.presidentElection;
  if (!pe || pe.resolved) fail('Oylama kapalı.');
  if (!next.players.some((p) => p.id === voterId)) fail('Geçersiz seçmen.');
  if (!pe.candidates.includes(candidateId)) fail('Geçersiz aday.');
  if (voterId === candidateId) fail('Kendine oy veremezsin.');
  pe.votes[voterId] = candidateId;

  const allVoted = next.players.every((p) => pe.votes[p.id]);
  if (!allVoted) {
    pushLog(next, `${getPlayer(next, voterId)?.name ?? voterId} oyunu verdi.`, 'info');
    return next;
  }

  const counts = tallyPresidentVotes(next);
  const max = Math.max(...Object.values(counts));
  const top = pe.candidates.filter((id) => counts[id] === max);
  pe.history.push({ round: pe.round, counts: { ...counts }, top: [...top] });

  if (top.length === 1) {
    pe.winnerId = top[0];
    pe.resolved = true;
    pe.tieCandidates = [];
    const winner = getPlayer(next, pe.winnerId);
    // move winner to president seat by swapping seat assignments
    applyPresidentWinner(next, pe.winnerId);
    next.phase = 'cabinet_assign';
    pushLog(next, `${winner?.name ?? 'Aday'} Cumhurbaşkanı seçildi (${pe.round}. tur).`, 'good');
    return next;
  }

  if (pe.round === 1) {
    pe.round = 2;
    pe.candidates = top;
    pe.tieCandidates = [...top];
    pe.votes = {};
    pushLog(next, `1. turda eşitlik çıktı. 2. tur oylama başladı.`, 'warn');
    return next;
  }

  // round 2 tie -> random among tied
  const pick = top[Math.floor(Math.random() * top.length)];
  pe.winnerId = pick;
  pe.resolved = true;
  pe.tieCandidates = [...top];
  pe.randomTiebreak = true;
  const winner = getPlayer(next, pick);
  applyPresidentWinner(next, pick);
  next.phase = 'cabinet_assign';
  pushLog(next, `2. turda eşitlik bozulmadı; kura ile ${winner?.name ?? 'aday'} Cumhurbaşkanı seçildi.`, 'warn');
  return next;
}

function applyPresidentWinner(state, winnerPlayerId) {
  // make winner own president seat; keep other seats distributed sensibly
  const winner = getPlayer(state, winnerPlayerId);
  if (!winner) return;
  const oldPresidentId = state.seats.president;
  if (oldPresidentId === winnerPlayerId) return;
  // swap: give winner president, give old president winner's primary non-president seat if any
  const winnerSeats = [...(winner.seatIds || [])];
  const presidentSeatOwner = getPlayer(state, oldPresidentId);
  // remove president from old owner, remove winner's first seat from winner
  if (presidentSeatOwner) presidentSeatOwner.seatIds = presidentSeatOwner.seatIds.filter((s) => s !== 'president');
  winner.seatIds = winner.seatIds.filter((s) => s !== 'president');
  // take one seat from winner to give to old president (prefer primarySeatId)
  const swapSeat = winnerSeats.find((s) => s !== 'president') ?? 'treasury';
  winner.seatIds = winner.seatIds.filter((s) => s !== swapSeat);
  winner.seatIds.unshift('president');
  winner.primarySeatId = 'president';
  if (presidentSeatOwner) {
    presidentSeatOwner.seatIds.push(swapSeat);
    if (presidentSeatOwner.primarySeatId === 'president') presidentSeatOwner.primarySeatId = swapSeat;
  }
  // rebuild seats map
  for (const seatId of Object.keys(state.seats)) {
    const owner = state.players.find((p) => p.seatIds.includes(seatId));
    if (owner) state.seats[seatId] = owner.id;
  }
}

export function assignCabinetSeat(state, seatId, playerId, actorId = null) {
  if (state.phase !== 'cabinet_assign') fail('Kabine ataması şu anda yapılamaz.');
  if (actorId) requireSeatActor(state, 'president', actorId, 'Kabineyi sadece Cumhurbaşkanı atayabilir.');
  const allowed = ['treasury', 'trade', 'interior', 'foreign', 'education'];
  if (!allowed.includes(seatId)) fail('Geçersiz bakanlık.');
  if (!state.players.some((p) => p.id === playerId)) fail('Geçersiz oyuncu.');
  const next = clone(state);
  normalizeCabinetDraft(next);
  next.cabinetDraft.assignments[seatId] = playerId;
  return next;
}

export function confirmCabinet(state, actorId = null) {
  if (state.phase !== 'cabinet_assign') fail('Kabine onayı şu anda yapılamaz.');
  if (actorId) requireSeatActor(state, 'president', actorId, 'Kabineyi sadece Cumhurbaşkanı onaylayabilir.');
  const next = clone(state);
  normalizeCabinetDraft(next);
  const assignments = next.cabinetDraft.assignments;
  const missing = ['treasury','trade','interior','foreign','education'].filter((s) => !assignments[s]);
  if (missing.length > 0) fail('Tüm bakanlıklar atanmalı.');
  // Apply assignments (multi-ministry allowed)
  const presidentId = next.seats.president;
  next.players.forEach((p) => {
    if (p.id === presidentId) {
      p.seatIds = ['president'];
      p.primarySeatId = 'president';
    } else {
      p.seatIds = [];
      p.primarySeatId = p.primarySeatId || 'treasury';
    }
  });
  for (const seatId of ['treasury','trade','interior','foreign','education']) {
    const pid = assignments[seatId];
    const p = getPlayer(next, pid);
    if (p) {
      if (!p.seatIds.includes(seatId)) p.seatIds.push(seatId);
      if (p.primarySeatId === 'president' && p.id !== presidentId) p.primarySeatId = seatId;
      if (p.id !== presidentId && (!p.primarySeatId || p.primarySeatId === 'president')) p.primarySeatId = seatId;
    }
    next.seats[seatId] = pid;
  }
  // ensure president
  next.seats.president = presidentId;
  const pres = getPlayer(next, presidentId);
  if (pres) { pres.primarySeatId = 'president'; if (!pres.seatIds.includes('president')) pres.seatIds.unshift('president'); }
  // players with no seat get no primary? keep them but assign nothing (they can still be in list); better give them a placeholder: none
  next.players.forEach((p) => { if (p.seatIds.length === 0) p.primarySeatId = null; });

  next.cabinetDraft.confirmed = true;
  next.phase = 'parliament_budget';
  pushLog(next, 'Kabine ataması onaylandı. Yıl başı bütçe pazarlığı başlayabilir.', 'good');
  return next;
}

export function getLobbySlots(state) {
  normalizeLobby(state);
  return state.lobby.slots;
}

export function canLocalPlayerVote({ roomMode, localPlayerId, voterId }) {
  // Pass-and-play (no room): anyone can vote on the shared device.
  if (!roomMode) return true;
  // Online/room mode: only the bound local player may vote, and only for themselves.
  if (!localPlayerId) return false;
  return voterId === localPlayerId;
}


// ---------------------------------------------------------------------------
// ÇOK OYUNCULU SİYASİ ENTRİKA: AKTÖR YETKİSİ, BAKAN METRİKLERİ, DARBE,
// GİZLİ RÖPORTAJ, FOG OF WAR, ÇEYREK KARARLARI VE POLİTİKA METİNLERİ
// ---------------------------------------------------------------------------

const STAT_SEATS = ['president', 'treasury', 'trade', 'interior', 'foreign', 'education'];

function clampPercent(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n * 10) / 10));
}

export function canPlayerActForSeat(state, seatId, playerId) {
  if (!playerId) return true;
  const player = getPlayer(state, playerId);
  if (!player) return false;
  return state.seats?.[seatId] === playerId || (Array.isArray(player.seatIds) && player.seatIds.includes(seatId));
}

function requireSeatActor(state, seatId, actorId, message) {
  if (!actorId) return null;
  const player = getPlayer(state, actorId);
  if (!player) fail('Geçersiz oyuncu kimliği.');
  const ownsSeat = state.seats?.[seatId] === actorId || (Array.isArray(player.seatIds) && player.seatIds.includes(seatId));
  if (!ownsSeat) fail(message || 'Bu işlemi sadece ilgili koltuk sahibi yapabilir.');
  return player;
}

function requirePlayerActor(state, expectedPlayerId, actorId, message) {
  if (!actorId) return null;
  if (!expectedPlayerId || actorId !== expectedPlayerId) fail(message || 'Sadece kendi aksiyonunu yönetebilirsin.');
  return getPlayer(state, actorId);
}

// --- Bakan metrikleri -------------------------------------------------------

function defaultMinisterMetrics() {
  const loyalty = defaultSeatLoyalty();
  const base = {};
  for (const seatId of STAT_SEATS) {
    base[seatId] = { loyalty: loyalty[seatId], publicSupport: 50, diligence: 50 };
  }
  return base;
}

function defaultCoupPressure() {
  return { president: 0, treasury: 0, trade: 0, interior: 0, foreign: 0, education: 0 };
}

export function ensureCoupPressure(state) {
  const base = defaultCoupPressure();
  const existing = state?.coupPressure && typeof state.coupPressure === 'object' ? state.coupPressure : {};
  state.coupPressure = { ...base };
  for (const key of Object.keys(base)) {
    const value = Number(existing[key]);
    state.coupPressure[key] = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  }
  return state.coupPressure;
}

export function ensureMinisterMetrics(state, { syncLoyalty = true } = {}) {
  if (!state || typeof state !== 'object') return {};
  ensureSeatLoyalty(state);
  const existing = state.ministerMetrics && typeof state.ministerMetrics === 'object' ? state.ministerMetrics : {};
  const next = {};
  for (const seatId of STAT_SEATS) {
    const cur = existing[seatId] && typeof existing[seatId] === 'object' ? existing[seatId] : {};
    const loyaltySource = syncLoyalty ? (state.seatLoyalty?.[seatId] ?? cur.loyalty) : (cur.loyalty ?? state.seatLoyalty?.[seatId]);
    const boostRaw = Number(cur.diligenceBoost);
    next[seatId] = {
      loyalty: Math.max(0, Math.min(100, Math.round(Number(loyaltySource) || 0))),
      publicSupport: clampPercent(cur.publicSupport ?? 50),
      diligence: clampPercent(cur.diligence ?? 50),
      diligenceBoost: Number.isFinite(boostRaw) ? boostRaw : 0,
    };
    if (syncLoyalty) state.seatLoyalty[seatId] = next[seatId].loyalty;
  }
  state.ministerMetrics = next;
  return state.ministerMetrics;
}

function computeDiligenceForSeat(state, seatId) {
  const ind = state.indicators ?? {};
  const power = Number(state.powerThreshold ?? 50);
  let raw = 50;
  if (seatId === 'treasury') {
    raw = 50 + (Number(ind.gdp ?? 0) - 2) * 2 - (Number(ind.inflation ?? 10) - 10) * 1.2 - (Number(ind.domesticDebt ?? 40) - 40) * 0.3;
  } else if (seatId === 'trade') {
    raw = 50 + (Number(ind.trade ?? 0) + 10) * 0.6 + (Number(ind.gdp ?? 0) - 2) * 1.5 - (Number(ind.externalDebt ?? 40) - 40) * 0.3;
  } else if (seatId === 'interior') {
    raw = 50 + (Number(ind.social ?? 50) - 50) * 0.8 + (Number(ind.support ?? 50) - 50) * 0.2;
  } else if (seatId === 'foreign') {
    const debt = Number(ind.externalDebt ?? 40);
    raw = 50 + (debt <= 40 ? (40 - debt) * 0.5 : -(debt - 40) * 0.4) + (Number(ind.trade ?? 0) + 10) * 0.3;
  } else if (seatId === 'education') {
    raw = 50 + (Number(ind.education ?? 50) - 50) * 0.9 + (Number(ind.social ?? 50) - 50) * 0.2;
  } else if (seatId === 'president') {
    raw = 50 + (Number(ind.support ?? 50) - 50) * 0.5 + (Number(ind.social ?? 50) - 40) * 0.2 + (power - 50) * 0.3;
  }
  return clampPercent(raw);
}

export function refreshMinisterMetrics(state) {
  ensureMinisterMetrics(state);
  for (const seatId of STAT_SEATS) {
    const rawBoost = Number(state.ministerMetrics[seatId].diligenceBoost) || 0;
    // Boost (politika metni çabası) zamanla sönümlenir; kalıcı/şişirilmiş puan üretmez.
    const boost = rawBoost > 0 ? Math.max(0, Math.round((rawBoost * 0.85) * 10) / 10) : Math.min(0, Math.round((rawBoost * 0.85) * 10) / 10);
    state.ministerMetrics[seatId].diligenceBoost = boost;
    state.ministerMetrics[seatId].diligence = clampPercent(computeDiligenceForSeat(state, seatId) + boost);
    state.ministerMetrics[seatId].loyalty = Math.max(0, Math.min(100, Math.round(state.seatLoyalty?.[seatId] ?? state.ministerMetrics[seatId].loyalty)));
  }
  return state.ministerMetrics;
}

export function updateMinisterMetrics(state, seatId, patch = {}) {
  if (!STAT_SEATS.includes(seatId)) fail('Geçersiz bakanlık.');
  const next = clone(state);
  ensureMinisterMetrics(next);
  const current = next.ministerMetrics[seatId];
  if (patch.loyalty !== undefined) {
    current.loyalty = Math.max(0, Math.min(100, Math.round(Number(patch.loyalty) || 0)));
    next.seatLoyalty[seatId] = current.loyalty;
  }
  if (patch.publicSupport !== undefined) current.publicSupport = clampPercent(patch.publicSupport);
  if (patch.diligence !== undefined) {
    current.diligence = clampPercent(patch.diligence);
    current.diligenceBoost = Math.round((current.diligence - computeDiligenceForSeat(next, seatId)) * 10) / 10;
  }
  return next;
}

export function computeDiligenceScore(state, seatId) {
  return computeDiligenceForSeat(state, seatId);
}

// --- Darbe / muhtıra riski ve karşı hamle ----------------------------------

export const COUP_RISK_RULES = {
  // Darbe/muhtıra yalnızca gerçekten düşük sadakat + yüksek halk desteği/çalışkanlık
  // ve biriken kriz puanı ile tetiklenir.
  maxLoyalty: 28,
  minPublicSupport: 72,
  minDiligence: 72,
  pressureThreshold: 4,
  pressureGain: 2,
  pressureDecay: 1,
  counterCostCapital: 2,
  reconcileCostCapital: 1,
};

export const COUP_COUNTERMOVES = [
  { id: 'reconcile', label: 'Uzlaşma / Kucaklama', desc: 'Sadakati yükseltir, bireysel halk desteğini törpüler; 1 siyasi sermaye harcar.' },
  { id: 'dismiss', label: 'Görevden Al', desc: 'Bakanı kabineden çıkarır; koltuk en az bakanlığı olan oyuncuya devredilir.' },
  { id: 'counter_coup', label: 'Karşı Darbe / Tasfiye', desc: '2 siyasi sermaye ile riski kırar; sosyal huzur ve baraj maliyeti vardır.' },
];

export function evaluateCoupRisk(state) {
  ensureMinisterMetrics(state);
  ensureCoupPressure(state);
  const rows = STAT_SEATS.map((seatId) => {
    const m = state.ministerMetrics[seatId];
    const loyalty = m.loyalty;
    const publicSupport = m.publicSupport;
    const diligence = m.diligence;
    const lowLoyalty = loyalty <= COUP_RISK_RULES.maxLoyalty;
    const popularOrDiligent = publicSupport >= COUP_RISK_RULES.minPublicSupport || diligence >= COUP_RISK_RULES.minDiligence;
    const conflict = lowLoyalty && popularOrDiligent;
    const pressure = state.coupPressure?.[seatId] ?? 0;
    const risk = conflict && pressure >= COUP_RISK_RULES.pressureThreshold;
    const riskScore = clampPercent(
      Math.max(0, 40 - loyalty) * 1.2 +
        Math.max(0, publicSupport - 65) * 1.0 +
        Math.max(0, diligence - 65) * 0.8 +
        pressure * 8,
    );
    const playerId = state.seats?.[seatId] ?? null;
    return {
      seatId,
      seatLabel: SEAT_MAP[seatId]?.short ?? seatId,
      playerId,
      playerName: getPlayer(state, playerId)?.name ?? null,
      loyalty,
      publicSupport,
      diligence,
      conflict,
      pressure,
      risk,
      riskScore,
    };
  });
  return rows.sort((a, b) => Number(b.risk) - Number(a.risk) || b.riskScore - a.riskScore || b.pressure - a.pressure);
}

function applyCoupTrigger(state, riskRow) {
  const next = clone(state);
  ensureMinisterMetrics(next);
  next.coup = {
    active: true,
    seatId: riskRow.seatId,
    playerId: riskRow.playerId,
    year: next.year,
    riskScore: riskRow.riskScore,
    loyalty: riskRow.loyalty,
    publicSupport: riskRow.publicSupport,
    diligence: riskRow.diligence,
    returnPhase: state.phase === 'coup_crisis' ? 'parliament_budget' : state.phase,
    countermoves: COUP_COUNTERMOVES.map((m) => ({ ...m })),
    startedAt: Date.now(),
  };
  next.phase = 'coup_crisis';
  pushLog(
    next,
    `MUHTIRA: ${riskRow.seatLabel} ${riskRow.playerName ?? ''} sadakati ${riskRow.loyalty} ama halk desteği ${riskRow.publicSupport} / çalışkanlık ${riskRow.diligence}. Darbe riski ${Math.round(riskRow.riskScore)}.`,
    'danger',
  );
  return next;
}

export function checkCoupRisk(state) {
  if (!state || state.phase === 'collapsed') return state;
  const next = clone(state);
  if (next.coup?.active) return next;
  ensureCoupPressure(next);
  const preview = evaluateCoupRisk(next);
  // Biriken kriz puanı: yalnızca gerçek çatışma sürdükçe artar.
  for (const row of preview) {
    const before = next.coupPressure[row.seatId] ?? 0;
    const delta = row.conflict ? COUP_RISK_RULES.pressureGain : -COUP_RISK_RULES.pressureDecay;
    next.coupPressure[row.seatId] = Math.max(0, before + delta);
  }
  const risks = evaluateCoupRisk(next);
  const candidate = risks.find((row) => row.risk);
  if (!candidate) return next;
  return applyCoupTrigger(next, candidate);
}

export function triggerCoupAttempt(state, seatId) {
  if (!STAT_SEATS.includes(seatId)) fail('Geçersiz bakanlık.');
  const risks = evaluateCoupRisk(state);
  const row = risks.find((item) => item.seatId === seatId);
  if (!row?.risk) fail('Bu koltuk için darbe/muhtıra riski yok.');
  return applyCoupTrigger(state, row);
}

export function resolveCoupCountermove(state, { actorId = null, moveId } = {}) {
  if (state.phase !== 'coup_crisis' || !state.coup?.active) fail('Aktif bir darbe/muhtıra krizi yok.');
  if (actorId) requireSeatActor(state, 'president', actorId, 'Karşı hamleyi sadece Cumhurbaşkanı yapabilir.');
  const move = COUP_COUNTERMOVES.find((item) => item.id === moveId);
  if (!move) fail('Geçersiz karşı hamle.');
  const next = clone(state);
  ensureMinisterMetrics(next);
  ensureVoterGroups(next);
  ensureSeatLoyalty(next);
  const coup = { ...next.coup };
  const targetSeatId = coup.seatId;
  const targetPlayerId = coup.playerId;
  const target = getPlayer(next, targetPlayerId);
  const presidentId = next.seats.president;
  const president = getPlayer(next, presidentId);
  let outcome = 'countered';
  let summary = '';

  if (moveId === 'reconcile') {
    const cost = Math.min(COUP_RISK_RULES.reconcileCostCapital, president?.politicalCapital ?? 0);
    if (president) president.politicalCapital = Math.max(0, president.politicalCapital - cost);
    adjustLoyalty(next, targetSeatId, 20, 'Darbe karşı hamlesi: uzlaşma');
    next.ministerMetrics[targetSeatId].publicSupport = clampPercent(next.ministerMetrics[targetSeatId].publicSupport - 8);
    applyOutcome(next, { effects: {}, baraj: 1 });
    summary = `${SEAT_MAP[targetSeatId]?.title ?? targetSeatId} ile uzlaşma sağlandı; sadakat yükseldi, halk desteği törpülendi.`;
  } else if (moveId === 'dismiss') {
    if (target) {
      target.seatIds = (target.seatIds || []).filter((s) => s !== targetSeatId);
      target.primarySeatId = target.seatIds[0] ?? null;
      const candidates = next.players
        .filter((p) => p.id !== target.id)
        .sort((a, b) => (a.seatIds?.length ?? 0) - (b.seatIds?.length ?? 0) || (a.id === presidentId ? -1 : 0));
      const successor = candidates[0];
      if (successor) {
        if (!successor.seatIds.includes(targetSeatId)) successor.seatIds.push(targetSeatId);
        if (!successor.primarySeatId) successor.primarySeatId = targetSeatId;
        next.seats[targetSeatId] = successor.id;
      } else {
        next.seats[targetSeatId] = target.id;
        target.seatIds = [targetSeatId];
        target.primarySeatId = targetSeatId;
      }
      target.seatIds = target.seatIds.filter((s) => next.seats[s] === target.id);
    }
    next.ministerMetrics[targetSeatId].loyalty = 55;
    next.seatLoyalty[targetSeatId] = 55;
    next.ministerMetrics[targetSeatId].publicSupport = 35;
    applyOutcome(next, { effects: { support: -0.3 }, baraj: -1 });
    applyVoterGroupDelta(next, { bureaucracy: -0.5, business: 0.4 }, 'Bakan görevden alındı');
    summary = `${target?.name ?? 'Bakan'} görevden alındı; koltuk yeniden tahsis edildi.`;
  } else if (moveId === 'counter_coup') {
    const cost = COUP_RISK_RULES.counterCostCapital;
    if ((president?.politicalCapital ?? 0) >= cost) {
      if (president) president.politicalCapital -= cost;
      adjustLoyalty(next, targetSeatId, 10, 'Karşı darbe tasfiyesi');
      applyOutcome(next, { effects: { social: -3, support: -2 }, baraj: -2 });
      applyVoterGroupDelta(next, { bureaucracy: -1, workers: -0.5, business: 0.5 }, 'Karşı darbe tasfiyesi');
      summary = `${SEAT_MAP[targetSeatId]?.title ?? targetSeatId} tasfiye edildi; risk kırıldı ama sosyal huzur ve baraj yara aldı.`;
    } else {
      outcome = 'succeeded';
      applyOutcome(next, { effects: { social: -4, support: -3 }, baraj: -8 });
      applyVoterGroupDelta(next, { workers: -2, business: -2, retirees: -1, youth: -1, bureaucracy: -2 }, 'Darbe girişimi başarılı');
      summary = 'Siyasi sermaye yetmedi: karşı darbe başarısız oldu, hükümet ağır yara aldı.';
    }
  }

  next.coup = { ...coup, active: false, resolved: true, outcome, moveId, resolvedAt: Date.now(), summary };
  if (!Array.isArray(next.coupHistory)) next.coupHistory = [];
  next.coupHistory.push({
    year: next.year,
    seatId: targetSeatId,
    playerId: targetPlayerId,
    moveId,
    outcome,
    riskScore: coup.riskScore,
    summary,
  });
  next.lastCoupResult = { year: next.year, seatId: targetSeatId, playerId: targetPlayerId, moveId, outcome, summary };
  pushLog(next, `Darbe karşı hamlesi (${move.label}): ${summary}`, outcome === 'countered' ? 'warn' : 'danger');
  refreshMinisterMetrics(next);
  if (outcome === 'succeeded' && checkCollapse(next, "Darbe girişimi İktidar Barajı'nı sıfırladı")) return next;
  next.phase = next.phase === 'coup_crisis' ? (coup.returnPhase && coup.returnPhase !== 'coup_crisis' ? coup.returnPhase : 'parliament_budget') : next.phase;
  return next;
}

// --- Gizli röportaj & anonim etki raporu -----------------------------------

export const CONFIDENTIAL_INTERVIEW_INSTRUCTIONS = 'Cumhurbaşkanı ve tüm bakanlar aynı/benzer soruları kendi ekranlarında ayrı ayrı yanıtlar; yanıtlar yıl sonuna kadar diğer oyunculardan gizlidir.';

function ensureConfidentialInterview(state) {
  if (!state?.interview || typeof state.interview !== 'object') return null;
  const iv = state.interview;
  if (!iv.mode) iv.mode = 'confidential';
  if (!iv.participants || !Array.isArray(iv.participants) || iv.participants.length === 0) {
    iv.participants = (state.players || [])
      .filter((p) => Array.isArray(p.seatIds) && p.seatIds.length > 0)
      .map((p) => ({ playerId: p.id, name: p.name, seatId: p.primarySeatId ?? p.seatIds[0], seatIds: [...p.seatIds] }));
  }
  if (!iv.responses || typeof iv.responses !== 'object') iv.responses = {};
  if (!iv.completed || typeof iv.completed !== 'object') iv.completed = {};
  if (!iv.totals || typeof iv.totals !== 'object') iv.totals = { effects: {}, capital: 0, baraj: 0 };
  if (!iv.totals.effects || typeof iv.totals.effects !== 'object') iv.totals.effects = {};
  if (iv.anonymousReport === undefined) iv.anonymousReport = null;
  return iv;
}

function buildAnonymousInterviewReport(state, card, responses, totalEffects, totalBaraj, totalCapital) {
  const perQuestion = card.steps.map((_, stepIndex) => {
    const stepEffects = {};
    let stepBaraj = 0;
    let stepAnswers = 0;
    for (const playerResponses of Object.values(responses)) {
      const answer = playerResponses.find((item) => item.step === stepIndex);
      if (!answer) continue;
      stepAnswers += 1;
      stepBaraj += answer.baraj ?? 0;
      for (const [key, value] of Object.entries(answer.effects || {})) {
        stepEffects[key] = Math.round(((stepEffects[key] ?? 0) + value) * 10) / 10;
      }
    }
    return { step: stepIndex + 1, answerCount: stepAnswers, effects: stepEffects, baraj: Math.round(stepBaraj * 10) / 10 };
  });
  return {
    cardId: card.id,
    cardTitle: card.title,
    year: state.year,
    answerCount: Object.values(responses).reduce((sum, arr) => sum + arr.length, 0),
    participantCount: Object.keys(responses).length,
    totalEffects,
    baraj: Math.round(totalBaraj * 10) / 10,
    capital: totalCapital,
    perQuestion,
    anonymous: true,
    note: 'Anonim etki raporu: yalnızca toplam makro ve anket etkileri gösterilir; hangi bakanın hangi cevabı hangi etkiyi yarattığı açıklanmaz.',
  };
}

export function submitConfidentialAnswer(state, actorId, type) {
  if (state.phase !== 'interview_dialogue') fail('Şu anda röportaj cevabı beklenmiyor.');
  if (!actorId) fail('Röportaj cevabı için oyuncu kimliği gerekli.');
  const card = getInterviewForYear(state.year, { order: state.interviewOrder, shuffleSeed: state.shuffleSeed });
  const stepDataLength = card.steps.length;
  const bubble = BUBBLE_TYPES[type];
  if (!bubble) fail('Geçersiz röportaj balonu.');
  const next = clone(state);
  const iv = ensureConfidentialInterview(next);
  if (!iv) fail('Röportaj oturumu bulunamadı.');
  const participant = iv.participants.find((p) => p.playerId === actorId);
  if (!participant) fail('Bu röportaja katılamazsın.');
  if (iv.complete || next.phase !== 'interview_dialogue') fail('Röportaj tamamlandı.');
  const existing = Array.isArray(iv.responses[actorId]) ? iv.responses[actorId] : [];
  if (existing.length >= stepDataLength) fail('Bu oyuncu röportajı zaten tamamladı.');
  const stepIndex = existing.length;
  const stepData = card.steps[stepIndex];
  const response = stepData?.responses?.[type];
  if (!response) fail('Geçersiz röportaj balonu.');
  const author = getPlayer(next, actorId);
  const answer = {
    step: stepIndex,
    stepNumber: stepIndex + 1,
    type,
    typeLabel: bubble.label,
    quote: response.quote,
    effects: { ...(response.effects || {}) },
    capital: response.capital ?? 0,
    baraj: response.baraj ?? 0,
    answeredAt: Date.now(),
  };
  iv.responses[actorId] = [...existing, answer];
  if (author) {
    if (!author.stats) author.stats = {};
    if (!author.stats.interview) author.stats.interview = { loyalty: 0, fakeOpposition: 0, populist: 0 };
    author.stats.interview[type] = (author.stats.interview[type] ?? 0) + 1;
    author.stats.interviewCount = (author.stats.interviewCount ?? 0) + 1;
  }
  for (const [key, value] of Object.entries(answer.effects)) {
    iv.totals.effects[key] = roundIndicator(key, (iv.totals.effects[key] ?? 0) + value);
  }
  iv.totals.capital += answer.capital;
  iv.totals.baraj = Math.round((iv.totals.baraj + answer.baraj) * 10) / 10;
  iv.completed[actorId] = iv.responses[actorId].length >= stepDataLength;

  const allComplete = iv.participants.every((p) => (iv.responses[p.playerId]?.length ?? 0) >= stepDataLength);
  if (!allComplete) {
    pushLog(next, `Gizli röportaj: ${author?.name ?? 'Oyuncu'} kendi cevabını kaydetti (${iv.responses[actorId].length}/${stepDataLength}). Diğer yanıtlar gizli.`, 'info');
    return next;
  }

  const totalEffects = { ...iv.totals.effects };
  const totalBaraj = iv.totals.baraj;
  const totalCapital = iv.totals.capital;
  applyOutcome(next, { effects: totalEffects, baraj: totalBaraj });
  applyVoterGroupDelta(
    next,
    computeVoterGroupDelta({ effects: totalEffects, baraj: totalBaraj, aligned: false, tags: ['confidential-interview'] }),
    'Gizli röportaj toplam etkisi',
  );
  ensureMinisterMetrics(next);
  ensurePendingEffects(next);
  for (const participantRow of iv.participants) {
    const player = getPlayer(next, participantRow.playerId);
    const answers = iv.responses[participantRow.playerId] ?? [];
    if (!player) continue;
    const capitalGain = answers.reduce((sum, item) => sum + (item.capital ?? 0), 0);
    if (capitalGain) player.politicalCapital = Math.max(0, player.politicalCapital + capitalGain);
    const seatId = player.primarySeatId ?? player.seatIds?.[0] ?? participantRow.seatId;
    const counts = { loyalty: 0, fakeOpposition: 0, populist: 0 };
    let supportDelta = 0;
    for (const item of answers) {
      counts[item.type] = (counts[item.type] ?? 0) + 1;
      supportDelta += (item.effects?.support ?? 0) * 1.5 + (item.effects?.social ?? 0) * 0.4;
    }
    if (seatId) {
      adjustLoyalty(next, seatId, counts.loyalty * 3 - counts.fakeOpposition * 2 - counts.populist, 'Gizli röportaj cevabı');
      if (next.ministerMetrics[seatId]) next.ministerMetrics[seatId].publicSupport = clampPercent(next.ministerMetrics[seatId].publicSupport + supportDelta);
    }
    for (const item of answers) {
      if (item.type === 'populist' && item.effects && Object.keys(item.effects).length > 0) {
        next.pendingEffects.push({
          id: `interview:${participantRow.playerId}:${item.step}:y${next.year}`,
          sourceYear: next.year,
          triggerYear: next.year + 1,
          seatId,
          sourceCardTitle: `Gizli Röportaj: ${card.title}`,
          sourceOptionLabel: 'Anonim cevap',
          label: 'Popülist Söylem Faturası',
          effects: { support: -0.5, social: -0.2 },
          baraj: -1,
          tags: ['populist'],
          inYears: 1,
        });
      }
    }
  }
  refreshMinisterMetrics(next);
  iv.complete = true;
  iv.step = stepDataLength;
  iv.anonymousReport = buildAnonymousInterviewReport(next, card, iv.responses, totalEffects, totalBaraj, totalCapital);
  next.phase = 'interview_done';
  pushLog(next, `Gizli röportaj tamamlandı. Anonim etki raporu yayımlandı: ${formatEffectsInline(totalEffects) || 'etkisiz'}, Baraj ${totalBaraj >= 0 ? '+' : ''}${totalBaraj}.`, 'info');
  if (checkCollapse(next, "Gizli röportajdaki toplam açıklamalar İktidar Barajı'nı eritti")) return next;
  return next;
}

export function getInterviewViewForPlayer(state, viewerId = null) {
  const iv = state?.interview;
  if (!iv) return null;
  const card = getInterviewForYear(state.year, { order: state.interviewOrder, shuffleSeed: state.shuffleSeed });
  const totalSteps = card.steps.length;
  const responses = iv.responses && typeof iv.responses === 'object' ? iv.responses : {};
  const participants = (iv.participants || []).map((p) => ({
    playerId: p.playerId,
    name: p.name,
    seatId: p.seatId,
    answeredCount: Number.isFinite(p.answeredCount) ? p.answeredCount : (responses[p.playerId] || []).length,
    completed: typeof p.completed === 'boolean' ? p.completed : (responses[p.playerId] || []).length >= totalSteps,
  }));
  const isParticipant = Boolean(viewerId && participants.some((p) => p.playerId === viewerId));
  const myResponses = viewerId && responses[viewerId] ? responses[viewerId].map((r) => ({ ...r })) : [];
  const complete = Boolean(iv.complete || state.phase === 'interview_done');
  return {
    mode: iv.mode ?? 'confidential',
    cardId: card.id,
    cardTitle: card.title,
    totalSteps,
    participants,
    viewerId: viewerId ?? null,
    myResponses,
    myStep: myResponses.length,
    canAnswer: isParticipant && !complete && myResponses.length < totalSteps && state.phase === 'interview_dialogue',
    complete,
    totals: complete ? structuredClone(iv.totals ?? { effects: {}, capital: 0, baraj: 0 }) : null,
    anonymousReport: complete ? structuredClone(iv.anonymousReport ?? null) : null,
    instructions: CONFIDENTIAL_INTERVIEW_INSTRUCTIONS,
  };
}

// --- Fog of war: yıl sonuna kadar gizli seçimler ---------------------------

function defaultFogOfWar(year) {
  return { year, sealed: true, entries: [] };
}

export function ensureFogOfWar(state) {
  if (!state || typeof state !== 'object') return null;
  const existing = state.fogOfWar && typeof state.fogOfWar === 'object' ? state.fogOfWar : {};
  const year = state.year ?? existing.year ?? 1;
  const sameYear = existing.year === year;
  state.fogOfWar = {
    year,
    sealed: sameYear && existing.sealed === false ? false : true,
    entries: sameYear && Array.isArray(existing.entries) ? existing.entries.filter((e) => e && typeof e === 'object') : [],
  };
  return state.fogOfWar;
}

export function recordHiddenChoice(state, entry = {}) {
  const fog = ensureFogOfWar(state);
  if (!fog) return null;
  const record = {
    id: `${fog.entries.length + 1}:${entry.source ?? 'choice'}:${entry.seatId ?? 'none'}:${entry.choiceId ?? ''}`,
    year: state.year,
    source: entry.source ?? 'choice',
    seatId: entry.seatId ?? null,
    actorSeatId: entry.actorSeatId ?? entry.seatId ?? null,
    playerId: entry.playerId ?? null,
    playerName: getPlayer(state, entry.playerId)?.name ?? null,
    choiceId: entry.choiceId ?? null,
    label: entry.label ?? 'Seçim',
    detail: entry.detail ?? null,
    at: Date.now(),
    sealed: true,
  };
  fog.entries.push(record);
  return record;
}

export function buildYearEndReveal(state) {
  const fog = state.fogOfWar && state.fogOfWar.year === state.year ? state.fogOfWar : { entries: [] };
  const choices = (fog.entries || []).map((entry) => ({
    ...entry,
    sealed: false,
    playerName: entry.playerName ?? getPlayer(state, entry.playerId)?.name ?? null,
  }));
  const bySeat = {};
  for (const entry of choices) {
    const key = entry.seatId ?? 'other';
    if (!bySeat[key]) bySeat[key] = [];
    bySeat[key].push(entry);
  }
  return {
    year: state.year,
    revealed: true,
    choiceCount: choices.length,
    choices,
    bySeat,
  };
}

export function getPlayerVisibleState(state, viewerId = null) {
  if (!state || typeof state !== 'object') return state;
  const view = clone(state);
  const sealed = view.fogOfWar?.sealed !== false && view.yearEndReveal == null;
  if (!sealed || !viewerId) return view;

  view.maskedFor = viewerId;
  const viewer = getPlayer(view, viewerId);
  const viewerSeats = new Set(viewer?.seatIds ?? []);
  view.fogOfWar = {
    year: view.year,
    sealed: true,
    entries: (view.fogOfWar?.entries || []).filter((entry) => entry.playerId === viewerId),
    hiddenCount: (view.fogOfWar?.entries || []).filter((entry) => entry.playerId !== viewerId).length,
  };
  if (view.usedCardIds && typeof view.usedCardIds === 'object') {
    view.usedCardIds = Object.fromEntries(
      Object.entries(view.usedCardIds).map(([seatId, cardIds]) => [
        seatId,
        viewerSeats.has(seatId) && Array.isArray(cardIds) ? [...cardIds] : [],
      ]),
    );
  }
  if (view.presidentDecisionPending) {
    // Global boolean: whether the president has decided is already exposed by cabinet status.
    view.presidentDecisionPending = false;
  }
  if (Array.isArray(view.decisions)) {
    view.decisions = view.decisions.map((decision) => {
      if (decision.playerId === viewerId) return decision;
      return {
        ...decision,
        cardId: null,
        cardTitle: 'Gizli karar',
        optionId: null,
        optionLabel: 'Gizli — yıl sonunda açıklanacak',
        aligned: null,
        effects: {},
        rawEffects: {},
        baraj: 0,
        capital: 0,
        loyaltyDelta: null,
        voterDelta: {},
        budgetLevel: null,
        delayed: decision.delayed ? { label: 'Gizli gecikmeli etki', inYears: decision.delayed.inYears } : null,
        hidden: true,
      };
    });
  }
  if (Array.isArray(view.pendingEffects)) {
    view.pendingEffects = view.pendingEffects.map((item) => {
      if (!item || typeof item !== 'object') return item;
      if (!item.seatId || viewerSeats.has(item.seatId)) return item;
      return {
        ...item,
        sourceCardTitle: 'Gizli karar',
        sourceOptionLabel: null,
        label: 'Gizli gecikmeli etki',
        effects: {},
        baraj: 0,
        tags: [],
        hidden: true,
      };
    });
  }
  if (Array.isArray(view.lastPendingApplied)) {
    view.lastPendingApplied = view.lastPendingApplied.map((item) => {
      if (!item || typeof item !== 'object') return item;
      const owned =
        (item.seatId && viewerSeats.has(item.seatId)) ||
        (item.playerId && item.playerId === viewerId);
      if (owned) return item;
      return {
        ...item,
        sourceCardTitle: 'Gizli karar',
        label: 'Gizli gecikmeli etki',
        effects: {},
        baraj: 0,
        hidden: true,
      };
    });
  }
  if (view.lastVoterDelta && view.lastVoterDelta.seatId && !viewerSeats.has(view.lastVoterDelta.seatId)) {
    view.lastVoterDelta = {
      ...view.lastVoterDelta,
      reason: 'Gizli karar etkisi (yıl sonunda açıklanacak)',
      groups: {},
      hidden: true,
    };
  }
  if (view.lastEffectChain && !viewerSeats.has(view.lastEffectChain.seatId)) {
    view.lastEffectChain = {
      ...view.lastEffectChain,
      source: 'Gizli karar — yıl sonunda açıklanacak',
      immediate: 'Gizli etki',
      delayed: view.lastEffectChain.delayed ? 'Gizli gecikmeli etki' : null,
      delayedItem: view.lastEffectChain.delayedItem
        ? { label: 'Gizli gecikmeli etki', inYears: view.lastEffectChain.delayedItem.inYears }
        : null,
      hidden: true,
    };
  }
  if (Array.isArray(view.log)) {
    const viewerName = viewer?.name ?? '';
    const ownsLogEntry = (entry) => {
      if (entry?.playerId && entry.playerId === viewerId) return true;
      if (entry?.seatId && viewerSeats.has(entry.seatId)) return true;
      return false;
    };
    view.log = view.log.map((entry) => {
      const text = typeof entry?.text === 'string' ? entry.text : '';
      const hasOwnerMeta = Boolean(entry?.playerId || entry?.seatId);
      const ownByMeta = ownsLogEntry(entry);
      const ownDecisionLogByName = Boolean(viewerName) && text.startsWith(`${viewerName} (`);
      const ownPolicyLogByName = Boolean(viewerName) && text.startsWith('Politika yazısı ') && text.includes(`(${viewerName})`);
      const ownDecisionLog = hasOwnerMeta ? ownByMeta : ownDecisionLogByName;
      if ((text.includes('kararını imzaladı') || text.startsWith('Etki zinciri:') || text.startsWith('Kulis uyarısı:') || text.startsWith('Gecikmeli etki geldi')) && !ownDecisionLog) {
        return { ...entry, text: 'Bir bakan gizli kararını imzaladı (yıl sonunda açıklanacak).', hidden: true };
      }
      const ownPolicyLog = hasOwnerMeta ? ownByMeta : ownPolicyLogByName;
      if (text.startsWith('Politika yazısı ') && !ownPolicyLog) {
        return { ...entry, text: 'Bir bakan gizli politika metni kaydetti (yıl sonunda açıklanacak).', hidden: true };
      }
      if (text.includes('mikro politika ayarını güncelledi') && !ownByMeta) {
        return { ...entry, text: 'Bir bakanlık gizli mikro politika ayarı değiştirdi (yıl sonunda açıklanacak).', hidden: true };
      }
      return entry;
    });
  }
  if (view.budget) {
    const allNegotiations = Array.isArray(view.budget.negotiations) ? view.budget.negotiations : [];
    const isTreasuryViewer = viewerSeats.has('treasury');
    const allocations = view.budget.allocations && typeof view.budget.allocations === 'object' ? view.budget.allocations : {};
    view.budget = {
      ...view.budget,
      negotiations: allNegotiations.map((n) => (viewerSeats.has(n.seatId) ? n : { ...n, allocated: null, condition: null, hidden: true })),
      allocations: isTreasuryViewer
        ? allocations
        : Object.fromEntries(Object.keys(allocations).map((seatId) => [seatId, { ...allocations[seatId], level: 'normal', note: '', hidden: true }])),
    };
  }

  if (view.policySettings && typeof view.policySettings === 'object') {
    view.policySettings = Object.fromEntries(
      Object.entries(view.policySettings).map(([seatId, val]) => [seatId, viewerSeats.has(seatId) ? val : null])
    );
  }
  if (view.microPolicies && typeof view.microPolicies === 'object') {
    view.microPolicies = Object.fromEntries(
      Object.entries(view.microPolicies).map(([seatId, policies]) => [
        seatId,
        viewerSeats.has(seatId) ? structuredClone(policies) : Object.fromEntries(Object.keys(policies || {}).map((k) => [k, null])),
      ])
    );
  }
  if (view.quarterSession) {
    const fullCabinetStatus = getQuarterCabinetStatus(view);
    const allDecisions = view.quarterSession.decisions || {};
    const allPolicyTexts = view.quarterSession.policyTexts || {};
    const decisions = {};
    for (const [stepId, choice] of Object.entries(allDecisions)) {
      if (choice.playerId === viewerId) decisions[stepId] = choice;
    }
    const policyTexts = {};
    if (allPolicyTexts[viewerId]) policyTexts[viewerId] = allPolicyTexts[viewerId];
    const filterResolutionNotes = (resolution) => {
      if (!resolution || typeof resolution !== 'object') return resolution;
      return {
        ...resolution,
        policyNotes: (resolution.policyNotes || []).filter((note) => note.playerId === viewerId),
      };
    };
    const sanitizedQuarter = {
      ...view.quarterSession,
      masked: true,
      decisions,
      policyTexts,
      policyDrafts: (view.quarterSession.policyDrafts && typeof view.quarterSession.policyDrafts === 'object' && view.quarterSession.policyDrafts[viewerId]) ? { [viewerId]: view.quarterSession.policyDrafts[viewerId] } : {},
      decisionCountTotal: Object.keys(allDecisions).length,
      policyCountByPlayer: Object.fromEntries(Object.entries(allPolicyTexts).map(([id, entries]) => [id, Array.isArray(entries) ? entries.length : 0])),
      hiddenChoiceCount: Object.keys(allDecisions).length - Object.keys(decisions).length,
      hiddenPolicyWriterCount: Object.keys(allPolicyTexts).filter((id) => id !== viewerId).length,
      decisionStatusBySeat: Object.fromEntries(fullCabinetStatus.map((row) => [row.seatId, row])),
    };
    if (sanitizedQuarter.lastResolution) {
      sanitizedQuarter.lastResolution = filterResolutionNotes(sanitizedQuarter.lastResolution);
      if (Array.isArray(sanitizedQuarter.lastResolution.decisionBreakdown)) {
        const owner = (state?.players || []).find((pl) => pl.id === viewerId);
        const viewerSeatsArr = owner?.seatIds || (owner?.primarySeatId ? [owner.primarySeatId] : []);
        const viewerSeatsSet = new Set(viewerSeatsArr);
        if (viewerSeatsSet.size > 0) {
          sanitizedQuarter.lastResolution.decisionBreakdown = sanitizedQuarter.lastResolution.decisionBreakdown.filter((row) => viewerSeatsSet.has(row.seatId));
        }
      }
    }
    if (Array.isArray(sanitizedQuarter.resolvedQuarters)) {
      sanitizedQuarter.resolvedQuarters = sanitizedQuarter.resolvedQuarters.map(filterResolutionNotes);
    }
    view.quarterSession = sanitizedQuarter;
  }
  if (view.interview && view.interview.mode === 'confidential') {
    const iv = view.interview;
    const totalSteps = getInterviewForYear(view.year, { order: view.interviewOrder, shuffleSeed: view.shuffleSeed }).steps.length;
    view.interview = {
      ...iv,
      responses: viewerId && iv.responses?.[viewerId] ? { [viewerId]: iv.responses[viewerId] } : {},
      participants: (iv.participants || []).map((p) => {
        const count = (iv.responses?.[p.playerId] || []).length;
        return { ...p, answeredCount: count, completed: count >= totalSteps };
      }),
      totals: iv.complete ? iv.totals : { effects: {}, capital: 0, baraj: 0 },
      anonymousReport: iv.complete ? iv.anonymousReport : null,
    };
  }
  return view;
}

// --- Çeyrekte 10 karar + her bakan/başkan için 3 politika metni -----------

export const QUARTERS_PER_YEAR = 4;
export const QUARTER_DECISION_COUNT = 10;
export const POLICY_TEXT_SLOTS = 3;
export const POLICY_EVALUATED_SLOTS = 1;

export const GAME_MODES = {
  quick:    { id:'quick',    label:'Hızlı',   description:'2 yıl • 1 politika metni • rehberli', termYears:2, policyTextSlots:1, guided:true },
  standard: { id:'standard', label:'Standart', description:'4 yıl • 3 politika metni • 10 karar/çeyrek', termYears:4, policyTextSlots:3, guided:false },
  epic:     { id:'epic',     label:'Uzun',    description:'6 yıl • 3 politika metni • 10 karar/çeyrek', termYears:6, policyTextSlots:3, guided:false },
};
export const GAME_MODE_IDS = ['quick','standard','epic'];


export const QUARTER_THEMES = [
  { id:'budget',   label:'Bütçe Sıkışıklığı', desc:'Hazine kasası daralıyor; bütçe ve faiz kararları öne çıkıyor.', focusSeats:['treasury'] },
  { id:'crisis',   label:'Kriz Masası',       desc:'Sokak ve piyasa gerilimi yüksek; güvenlik ve ekonomi aynı anda masada.', focusSeats:['interior','treasury'] },
  { id:'election', label:'Seçim Öncesi',      desc:'Kameralar açık, vaatler büyük; halk desteği her kararı etkiler.', focusSeats:['president','education'] },
  { id:'diplomacy',label:'Diplomasi Turu',    desc:'Dış temaslar yoğun; dış borç ve ticaret dengesi öne çıkıyor.', focusSeats:['foreign','trade'] },
  { id:'reform',   label:'Reform Gündemi',    desc:'Değişim talebi yükseliyor; eğitim ve sanayi yatırımları konuşuluyor.', focusSeats:['education','trade'] },
];
export const QUARTER_EVENT_CARDS = [
  { id:'ev_civil',   title:'Memur Zamları', desc:'Kamu çalışanları zam talep ediyor.', options:[{id:'give',label:'Zam ver',effects:{budget:-1.5,support:2,social:1},baraj:1},{id:'limit',label:'Sınırlı tut',effects:{budget:0.5,support:-1},baraj:-1},{id:'freeze',label:'Dondur',effects:{budget:1.2,support:-3,social:-1},baraj:-2}]},
  { id:'ev_energy',  title:'Enerji Şoku', desc:'İthal enerji fiyatı sıçradı.', options:[{id:'subsidy',label:'Sübvanse et',effects:{budget:-1.8,inflation:-0.4,support:2},baraj:1},{id:'pass',label:'Fiyatlara yansıt',effects:{inflation:1.2,support:-2,budget:0.4},baraj:-2},{id:'save',label:'Tasarruf paketi',effects:{gdp:-0.3,budget:0.6,support:-1},baraj:0}]},
  { id:'ev_protest', title:'Sokak Gösterileri', desc:'Büyük şehirlerde protestolar büyüyor.', options:[{id:'dialogue',label:'Diyalog kur',effects:{support:1,social:1.5},baraj:1},{id:'firm',label:'Sert dur',effects:{support:-1,social:-1.5,loyalty:1},baraj:-1},{id:'mix',label:'Karma yaklaşım',effects:{support:0.5,social:0.2},baraj:0}]},
  { id:'ev_export',  title:'İhracat Fırsatı', desc:'Komşu pazar kapısı açıldı.', options:[{id:'push',label:'Hızla destekle',effects:{gdp:0.8,budget:0.4,support:1},baraj:2},{id:'slow',label:'Temkinli git',effects:{gdp:0.3,budget:0.2},baraj:0},{id:'protect',label:'İç piyasayı koru',effects:{inflation:-0.2,support:0.5,gdp:-0.2},baraj:-1}]},
  { id:'ev_scandal', title:'Yolsuzluk İddiası', desc:'Basın bir bakanlığa yakın dosya ortaya attı.', options:[{id:'probe',label:'Soruşturma aç',effects:{support:1,social:0.5,loyalty:-1},baraj:1},{id:'defend',label:'Savun',effects:{loyalty:1,support:-2,social:-1},baraj:-2},{id:'silent',label:'Sessiz kal',effects:{support:-0.5},baraj:-1}]},
  { id:'ev_drought', title:'Kuraklık', desc:'Gıda fiyatlarını vuracak kuraklık riski arttı.', options:[{id:'aid',label:'Çiftçiye destek',effects:{budget:-1.2,support:1.5,inflation:-0.2},baraj:1},{id:'import',label:'İthalat aç',effects:{budget:-0.6,inflation:-0.4,gdp:-0.1},baraj:0},{id:'wait',label:'Bekle-gör',effects:{inflation:0.8,support:-1.5},baraj:-2}]},
];
function hashSeed(input) { let h = 2166136261; const str = String(input ?? ''); for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function resolveGameRules({ mode = null, termYears = null, policyTextSlots = null, guided = null, countryTermYears = null } = {}) {
  const modeId = GAME_MODES[mode] ? mode : 'standard';
  const preset = GAME_MODES[modeId];
  const explicitYears = Number(termYears);
  const years = Number.isFinite(explicitYears) && explicitYears >= 1 ? Math.round(explicitYears) : (mode ? preset.termYears : (countryTermYears ?? TERM_YEARS));
  const explicitSlots = Number(policyTextSlots);
  const slots = (policyTextSlots !== null && policyTextSlots !== undefined && policyTextSlots !== '' && Number.isFinite(explicitSlots)) ? Math.max(1, Math.min(3, Math.round(explicitSlots))) : preset.policyTextSlots;
  return { mode: modeId, label: preset.label, termYears: years, policyTextSlots: slots, guided: typeof guided === 'boolean' ? guided : preset.guided, eventCards: true, leakTeasers: true, riskPreview: true, quickPass: true };
}
export function ensureGameRules(state) {
  if (!state || typeof state !== 'object') return null;
  const existing = state.rules && typeof state.rules === 'object' ? state.rules : {};
  const modeId = GAME_MODES[existing.mode] ? existing.mode : 'standard';
  const preset = GAME_MODES[modeId];
  const slotsRaw = Number(existing.policyTextSlots);
  const slots = Number.isFinite(slotsRaw) ? Math.max(1, Math.min(3, Math.round(slotsRaw))) : preset.policyTextSlots;
  const yearsRaw = Number(state.termYears ?? existing.termYears);
  state.rules = { mode: modeId, label: preset.label, termYears: Number.isFinite(yearsRaw) && yearsRaw >= 1 ? Math.round(yearsRaw) : preset.termYears, policyTextSlots: slots, guided: typeof existing.guided === 'boolean' ? existing.guided : preset.guided, eventCards: existing.eventCards !== false, leakTeasers: existing.leakTeasers !== false, riskPreview: existing.riskPreview !== false, quickPass: existing.quickPass !== false };
  return state.rules;
}
export function getPolicyTextSlots(state) { const raw = Number(state?.rules?.policyTextSlots); if (Number.isFinite(raw)) return Math.max(1, Math.min(3, Math.round(raw))); return 3; }
export function isGuidedMode(state) { return typeof state?.rules?.guided === 'boolean' ? state.rules.guided : Boolean(GAME_MODES[state?.rules?.mode]?.guided); }
export function getQuarterTheme(state, year = state?.year ?? 1, quarter = state?.quarterSession?.quarter ?? 1) { const rules = ensureGameRules(state || {}); const y = Math.max(1, Number(year) || 1); const q = Math.max(1, Math.min(QUARTERS_PER_YEAR, Number(quarter) || 1)); const idx = Math.abs((y - 1) * QUARTERS_PER_YEAR + (q - 1) + (rules.mode === 'epic' ? 1 : 0)) % QUARTER_THEMES.length; return QUARTER_THEMES[idx]; }
function pickQuarterEventCard(state, year, quarter) { const seed = hashSeed(`${state?.id || state?.shuffleSeed || 'game'}:${year}:${quarter}`); const card = QUARTER_EVENT_CARDS[seed % QUARTER_EVENT_CARDS.length]; return { id: card.id, title: card.title, desc: card.desc, options: card.options.map((o) => ({ ...o, effects: { ...(o.effects || {}) } })) }; }
const SEAT_GOAL_META = { treasury: { key: 'inflation', direction: 'down', label: 'Enflasyonu düşür', delta: -3 }, trade: { key: 'gdp', direction: 'up', label: 'GSYH büyümesini artır', delta: 1.2 }, interior: { key: 'social', direction: 'up', label: 'Sosyal huzuru yükselt', delta: 5 }, foreign: { key: 'budget', direction: 'up', label: 'Bütçe dengesini iyileştir', delta: 2 }, education: { key: 'support', direction: 'up', label: 'Halk desteğini artır', delta: 5 }, president: { key: 'support', direction: 'up', label: 'Halk desteğini koru', delta: 4 } };
function round1(n) { return Math.round((Number(n) || 0) * 10) / 10; }
function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
export function getCareerTitle(points = 0) { if (points >= 45) return 'Devlet Adamı'; if (points >= 28) return 'Kriz Çözücü'; if (points >= 14) return 'Güvenilir Bakan'; return 'Çaylak'; }
function ensureCareer(player) { if (!player || typeof player !== 'object') return { points: 0, title: 'Çaylak', records: [] }; if (!player.career || typeof player.career !== 'object') { player.career = { points: 0, title: 'Çaylak', records: [] }; } if (!Number.isFinite(Number(player.career.points))) player.career.points = 0; if (typeof player.career.title !== 'string' || !player.career.title) player.career.title = getCareerTitle(player.career.points); if (!Array.isArray(player.career.records)) player.career.records = []; return player.career; }
export function createPersonalGoals(state) { const goals = {}; for (const player of state?.players || []) { if (!player?.id) continue; const seatId = player.primarySeatId || (player.seatIds || [])[0] || 'president'; const meta = SEAT_GOAL_META[seatId] || SEAT_GOAL_META.president; const start = Number(state?.yearStartIndicators?.[meta.key] ?? state?.indicators?.[meta.key] ?? 0); const target = round1(start + meta.delta); goals[player.id] = { playerId: player.id, seatId, key: meta.key, direction: meta.direction, target, title: meta.label, desc: `${meta.label}: ${meta.direction == 'down' ? 'hedef ≤' : 'hedef ≥'} ${target}`, reward: { capital: 1, careerPoints: 10 }, startValue: round1(start), status: 'active' }; } return goals; }
export function evaluatePersonalGoals(state) { const goals = state?.personalGoals && typeof state.personalGoals === 'object' ? state.personalGoals : {}; const results = []; for (const [playerId, goal] of Object.entries(goals)) { const current = Number(state?.indicators?.[goal.key]); const start = Number(goal.startValue ?? current); const target = Number(goal.target ?? current); let progress = 0; if (goal.direction === 'down') { const span = Math.max(0.1, start - target); progress = clamp((start - current) / span, 0, 1); } else { const span = Math.max(0.1, target - start); progress = clamp((current - start) / span, 0, 1); } const completed = goal.direction === 'down' ? current <= target : current >= target; results.push({ playerId, seatId: goal.seatId, key: goal.key, title: goal.title, target, current: round1(current), progress: Math.round(progress * 100), completed, reward: goal.reward || { capital: 1, careerPoints: 10 } }); } return results; }
export function buildLegacySummary(state) { const players = (state?.players || []).map((player) => { const career = ensureCareer(player); return { playerId: player.id, name: player.name, seatId: player.primarySeatId || null, title: career.title, points: career.points, records: career.records.slice(-4) }; }); const top = [...players].sort((a, b) => b.points - a.points || a.playerId.localeCompare(b.playerId))[0] || null; return { topCareer: top, players }; }
const QUARTER_TIPS = ['Her çeyrekte önce olay kartına bak, sonra kararlarını ver.','Seçenek üzerindeki etki özeti riskleri tahmin etmene yardım eder.','Politika metnini kısa ama somut yaz; AI yoksa yerel motor yine değerlendirebilir.','Gizli kararlar yıl sonu gazetesinde açılır; ittifak kurarken buna göre plan yap.'];
export function getGuidanceTips(state) { const q = state?.quarterSession; if (!q) return QUARTER_TIPS.slice(0, 2); const tips = []; if (!q.event?.chosenOptionId) tips.push(QUARTER_TIPS[0]); const progress = getQuarterProgress(state); if ((progress?.decisionCount ?? 0) < (progress?.decisionTotal ?? 0)) tips.push('Kalan karar kartlarını tamamla; çözümlenecekler listesi yukarıda görünüyor.'); if ((progress?.policyCount ?? 0) < (progress?.policyTotalNeeded ?? 0)) tips.push(QUARTER_TIPS[2]); tips.push(QUARTER_TIPS[3]); return tips.slice(0, 3); }
export function getPolicySuggestions(seatId) { const common = ['Halkın gündelik yükünü hafifletecek somut ve ölçülebilir bir adım atacağız.','Bu çeyrekte şeffaf raporlama ve denetim mekanizmasını güçlendireceğiz.']; const bySeat = { treasury: ['Enflasyonu düşürmek için hedefli harcama kısıntısı ve fiyat takibi uygulayacağız.','Gelir adaletini koruyarak vergi kaçağını azaltacağız.'], trade: ['İhracatı destekleyen ama iç piyasayı boş bırakmayan dengeli teşvik vereceğiz.','KOBİ finansmanına erişimi hızlandıracağız.'], interior: ['Sosyal huzuru koruyan ölçülü güvenlik ve yerel diyalog mekanizması kuracağız.','Afet ve kriz koordinasyonunu güçlendireceğiz.'], foreign: ['Dış finansman maliyetini düşürecek diplomatik temasları hızlandıracağız.','Bölgesel işbirliğiyle ticaret koridorlarını genişleteceğiz.'], education: ['Okul erişimini ve öğretmen desteğini artıran paket uygulayacağız.','Sosyal yardımda hedeflemeyi iyileştirip israfı azaltacağız.'], president: ['Koalisyon içi güveni artıran şeffaf bir yol haritası paylaşacağız.','Kriz iletişimini sadeleştirip vatandaşın gündelik sorunlarına odaklanacağız.'] }; return [...(bySeat[seatId] || []), ...common].slice(0, 3); }
const OPTION_RISK_LABELS = { low: 'Düşük risk', medium: 'Orta risk', high: 'Yüksek risk' };
export function getOptionRisk(option = {}) { const effects = option.effects || {}; let score = 0; for (const [k, v] of Object.entries(effects)) { const n = Number(v) || 0; if (k === 'inflation') score += Math.max(0, n) * 1.2 + Math.max(0, -n) * 0.1; else if (k === 'support' || k === 'social' || k === 'gdp' || k === 'budget') score += Math.max(0, -n) * 1.1; else score += Math.abs(n) * 0.2; } if (Math.abs(Number(option.baraj) || 0) >= 4) score += 1.5; const level = score >= 3.5 ? 'high' : score >= 1.5 ? 'medium' : 'low'; return { level, label: OPTION_RISK_LABELS[level], score: round1(score) }; }
export function getQuarterLeakTeaser(state, viewerId = null) { const q = state?.quarterSession; if (!q || q.resolved) return null; const hidden = (q.hiddenChoiceCount || 0) + (q.hiddenPolicyWriterCount || 0); if (hidden > 0) return `Kulis: ${hidden} hamle kapalı zarfta. Yıl sonunda açılacak.`; const total = QUARTER_DECISION_DEFS.length; const done = Object.keys(q.decisions || {}).length; if (done > 0 && done < total) return `Kulis: Kabine kararlarının ${done}/${total}'ü verildi; bazı bakanlar hâlâ tereddütlü.`; return null; }
export const QUARTER_DECISION_DEFS = [
  {
    id: 'q01_budget_line',
    seatId: 'treasury',
    title: 'Bütçe Çizgisi',
    prompt: 'Bu çeyrek bütçe duruşu ne olsun?',
    options: [
      { id: 'cut', label: 'Sıkılaştır', effects: { inflation: -0.5, domesticDebt: -1, support: -0.4, gdp: -0.2 }, baraj: 0 },
      { id: 'invest', label: 'Yatırıma Yönlendir', effects: { gdp: 0.4, inflation: 0.3, domesticDebt: 0.5, support: 0.2 }, baraj: 1 },
      { id: 'hold', label: 'Dengeyi Koru', effects: { gdp: 0.1, inflation: 0.1 }, baraj: 0 },
    ],
  },
  {
    id: 'q02_interest',
    seatId: 'treasury',
    title: 'Faiz Kararı',
    prompt: 'Politika faizinde nasıl bir adım atıyorsun?',
    options: [
      { id: 'hike', label: 'Artır', effects: { inflation: -0.7, gdp: -0.3, domesticDebt: -0.4 }, baraj: 1 },
      { id: 'cut', label: 'İndir', effects: { inflation: 0.6, gdp: 0.4, domesticDebt: 0.7 }, baraj: -1 },
      { id: 'wait', label: 'Bekle', effects: { inflation: 0.1 }, baraj: 0 },
    ],
  },
  {
    id: 'q03_exports',
    seatId: 'trade',
    title: 'İhracat Atağı',
    prompt: 'İhracatı canlandırmak için hangi yolu seçiyorsun?',
    options: [
      { id: 'subsidy', label: 'İhracat Teşviki', effects: { trade: 0.7, externalDebt: 0.3, domesticDebt: 0.3 }, baraj: 0 },
      { id: 'open', label: 'Yeni Pazarlar', effects: { trade: 0.5, gdp: 0.3, inflation: -0.1 }, baraj: 1 },
      { id: 'tariff', label: 'Gümrük Duvarı', effects: { trade: -0.3, inflation: 0.3, support: 0.2 }, baraj: 0 },
    ],
  },
  {
    id: 'q04_industry',
    seatId: 'trade',
    title: 'Sanayi Yatırımı',
    prompt: 'Sanayi için öncelik ne?',
    options: [
      { id: 'modernize', label: 'Modernizasyon', effects: { gdp: 0.5, education: 0.2, domesticDebt: 0.4 }, baraj: 1 },
      { id: 'jobs', label: 'İstihdam Paketi', effects: { support: 0.4, gdp: 0.2, inflation: 0.2 }, baraj: 0 },
      { id: 'save', label: 'Tasarruf', effects: { domesticDebt: -0.5, gdp: -0.2 }, baraj: 0 },
    ],
  },
  {
    id: 'q05_security',
    seatId: 'interior',
    title: 'Asayiş Operasyonu',
    prompt: 'Sokak güvenliğinde hangi çizgi?',
    options: [
      { id: 'hardline', label: 'Sert Güvenlik', effects: { social: -0.5, support: 0.4 }, baraj: 1 },
      { id: 'community', label: 'Toplum Polisi', effects: { social: 0.6, support: 0.1, domesticDebt: 0.2 }, baraj: 0 },
      { id: 'balanced', label: 'Dengeli Denetim', effects: { social: 0.2, support: 0.1 }, baraj: 0 },
    ],
  },
  {
    id: 'q06_migration',
    seatId: 'interior',
    title: 'Göç Yönetimi',
    prompt: 'Göç ve uyum politikasında kararın ne?',
    options: [
      { id: 'integration', label: 'Uyum Programı', effects: { social: 0.6, support: 0.1, domesticDebt: 0.4 }, baraj: 0 },
      { id: 'border', label: 'Sıkı Sınır', effects: { social: -0.2, support: 0.3 }, baraj: 1 },
      { id: 'quota', label: 'Kota Düzenlemesi', effects: { social: 0.2, support: -0.2 }, baraj: 0 },
    ],
  },
  {
    id: 'q07_diplomacy',
    seatId: 'foreign',
    title: 'Diplomatik Hat',
    prompt: 'Dış politikada bu çeyrek hangi adım?',
    options: [
      { id: 'alliance', label: 'İttifak Arayışı', effects: { externalDebt: -0.5, trade: 0.3 }, baraj: 1 },
      { id: 'standalone', label: 'Bağımsız Duruş', effects: { support: 0.3, trade: -0.2 }, baraj: 0 },
      { id: 'aid', label: 'Dış Finansman', effects: { externalDebt: 0.5, social: 0.3, trade: 0.2 }, baraj: 0 },
    ],
  },
  {
    id: 'q08_schools',
    seatId: 'education',
    title: 'Eğitim Reformu',
    prompt: 'Okullarda öncelikli adım?',
    options: [
      { id: 'curriculum', label: 'Müfredat Yenile', effects: { education: 0.7, social: 0.1 }, baraj: 1 },
      { id: 'teachers', label: 'Öğretmen Maaşı', effects: { education: 0.4, support: 0.3, domesticDebt: 0.4 }, baraj: 0 },
      { id: 'budget', label: 'Bütçe Rasyonalizasyonu', effects: { education: -0.2, domesticDebt: -0.4, support: -0.1 }, baraj: 0 },
    ],
  },
  {
    id: 'q09_social',
    seatId: 'education',
    title: 'Sosyal Program',
    prompt: 'Sosyal destek paketi nasıl şekillenecek?',
    options: [
      { id: 'clinics', label: 'Sağlık Ocakları', effects: { social: 0.6, support: 0.3, domesticDebt: 0.4 }, baraj: 0 },
      { id: 'campaign', label: 'Farkındalık Kampanyası', effects: { support: 0.2, social: 0.1 }, baraj: 0 },
      { id: 'none', label: 'Mevcut Düzen', effects: {}, baraj: 0 },
    ],
  },
  {
    id: 'q10_national',
    seatId: 'president',
    title: 'Ulusa Sesleniş',
    prompt: 'Cumhurbaşkanı olarak çeyreği nasıl kapatıyorsun?',
    options: [
      { id: 'unity', label: 'Birlik Mesajı', effects: { support: 0.5, social: 0.3 }, baraj: 1 },
      { id: 'reform', label: 'Reform Çağrısı', effects: { support: -0.1, education: 0.3, gdp: 0.2 }, baraj: 1 },
      { id: 'order', label: 'Düzen Vurgusu', effects: { social: -0.2, support: 0.4 }, baraj: 1 },
    ],
  },
];

function defaultQuarterSession(year, state = null, quarter = 1) {
  const qNum = Math.max(1, Math.min(QUARTERS_PER_YEAR, Number(quarter) || 1));
  const theme = getQuarterTheme(state || { year, rules: { mode: 'standard' } }, year, qNum);
  const event = (state?.rules?.eventCards === false) ? null : { card: pickQuarterEventCard(state, year, qNum), chosenOptionId: null, chosenBy: null, chosenLabel: null, resolved: false };
  return { year, quarter: qNum, decisions: {}, policyTexts: {}, policyDrafts: {}, event, theme, resolved: false, resolvedQuarters: [], lastResolution: null };
}

export function ensureQuarterSession(state) {
  if (!state || typeof state !== 'object') return null;
  const existing = state.quarterSession && typeof state.quarterSession === 'object' ? state.quarterSession : {};
  const year = state.year ?? existing.year ?? 1;
  if (existing.year !== year) {
    state.quarterSession = defaultQuarterSession(year, state, 1);
    return state.quarterSession;
  }
  const next = {
    year,
    quarter: Math.max(1, Math.min(QUARTERS_PER_YEAR, Number(existing.quarter) || 1)),
    decisions: existing.decisions && typeof existing.decisions === 'object' ? existing.decisions : {},
    policyTexts: existing.policyTexts && typeof existing.policyTexts === 'object' ? existing.policyTexts : {},
    policyDrafts: existing.policyDrafts && typeof existing.policyDrafts === 'object' ? existing.policyDrafts : {},
    resolved: Boolean(existing.resolved),
    resolvedQuarters: Array.isArray(existing.resolvedQuarters) ? existing.resolvedQuarters : [],
  };
  next.theme = (existing.theme && typeof existing.theme === 'object') ? existing.theme : getQuarterTheme(state, year, next.quarter);
  if (state?.rules?.eventCards === false) {
    next.event = null;
  } else if (existing.event && typeof existing.event === 'object' && existing.event.card) {
    next.event = { ...existing.event };
  } else {
    next.event = { card: pickQuarterEventCard(state, year, next.quarter), chosenOptionId: null, chosenBy: null, chosenLabel: null, resolved: false };
  }
  if (Number.isFinite(existing.decisionCountTotal)) next.decisionCountTotal = existing.decisionCountTotal;
  if (existing.policyCountByPlayer && typeof existing.policyCountByPlayer === 'object') {
    next.policyCountByPlayer = { ...existing.policyCountByPlayer };
  }
  if (Number.isFinite(existing.hiddenChoiceCount)) next.hiddenChoiceCount = existing.hiddenChoiceCount;
  if (Number.isFinite(existing.hiddenPolicyWriterCount)) next.hiddenPolicyWriterCount = existing.hiddenPolicyWriterCount;
  if (existing.masked === true) next.masked = true;
  if (existing.decisionStatusBySeat && typeof existing.decisionStatusBySeat === 'object') {
    next.decisionStatusBySeat = { ...existing.decisionStatusBySeat };
  }
  if (existing.lastResolution) next.lastResolution = existing.lastResolution;
  state.quarterSession = next;
  return state.quarterSession;
}

export function getQuarterCabinetStatus(state) {
  const q = ensureQuarterSession(state);
  if (q.masked === true && q.decisionStatusBySeat && typeof q.decisionStatusBySeat === 'object') {
    return SEATS.map((seat) => {
      const stored = q.decisionStatusBySeat[seat.id];
      if (stored && typeof stored === 'object') {
        const status = stored.status === 'done' ? 'done' : 'deciding';
        return {
          ...stored,
          seatId: seat.id,
          seat,
          seatTitle: stored.seatTitle ?? seat.title,
          seatShort: stored.seatShort ?? seat.short,
          status,
          statusLabel: status === 'done' ? 'Karar verdi' : 'Karar veriyor...',
          label: status === 'done' ? 'Karar verdi' : 'Karar veriyor...',
        };
      }
      const playerId = state?.seats?.[seat.id] ?? null;
      const player = playerId ? getPlayer(state, playerId) : null;
      return {
        seatId: seat.id,
        seat,
        seatTitle: seat.title,
        seatShort: seat.short,
        playerId,
        playerName: player?.name ?? '—',
        done: 0,
        total: QUARTER_DECISION_DEFS.filter((def) => def.seatId === seat.id).length,
        pending: QUARTER_DECISION_DEFS.filter((def) => def.seatId === seat.id).length,
        status: 'deciding',
        statusLabel: 'Karar veriyor...',
        label: 'Karar veriyor...',
      };
    });
  }
  const decisions = q.decisions && typeof q.decisions === 'object' ? q.decisions : {};
  return SEATS.map((seat) => {
    const seatDefs = QUARTER_DECISION_DEFS.filter((def) => def.seatId === seat.id);
    const total = seatDefs.length;
    const done = seatDefs.filter((def) => Boolean(decisions[def.id])).length;
    const playerId = state?.seats?.[seat.id] ?? null;
    const player = playerId ? getPlayer(state, playerId) : null;
    const status = total > 0 && done >= total ? 'done' : 'deciding';
    return {
      seatId: seat.id,
      seat,
      seatTitle: seat.title,
      seatShort: seat.short,
      playerId,
      playerName: player?.name ?? '—',
      done,
      total,
      pending: Math.max(0, total - done),
      status,
      statusLabel: status === 'done' ? 'Karar verdi' : 'Karar veriyor...',
      label: status === 'done' ? 'Karar verdi' : 'Karar veriyor...',
    };
  });
}

export function getQuarterEligibleWriters(state) {
  return (state.players || []).filter((player) => Array.isArray(player.seatIds) && player.seatIds.length > 0);
}

export function getQuarterProgress(state) {
  const q = ensureQuarterSession(state);
  const slots = getPolicyTextSlots(state);
  const decisionCount = Number.isFinite(q.decisionCountTotal) ? q.decisionCountTotal : Object.keys(q.decisions).length;
  const writers = getQuarterEligibleWriters(state);
  const policyCounts = Object.fromEntries(
    writers.map((p) => [
      p.id,
      Number.isFinite(q.policyCountByPlayer?.[p.id]) ? q.policyCountByPlayer[p.id] : (q.policyTexts[p.id] || []).length,
    ]),
  );
  const allPoliciesDone = writers.every((p) => (policyCounts[p.id] ?? 0) >= getPolicyTextSlots(state));
  const allDecisionsDone = decisionCount >= QUARTER_DECISION_COUNT && QUARTER_DECISION_DEFS.every((def) => Number.isFinite(q.decisionCountTotal) ? true : Boolean(q.decisions[def.id]));
  return {
    year: q.year,
    quarter: q.quarter,
    decisionCount,
    decisionTotal: QUARTER_DECISION_COUNT,
    policySlots: slots,
    policyCounts,
    policyTotalNeeded: writers.length * getPolicyTextSlots(state),
    policyCount: Object.values(policyCounts).reduce((sum, n) => sum + n, 0),
    allDecisionsDone,
    allPoliciesDone,
    ready: allDecisionsDone && allPoliciesDone,
    resolved: q.resolved,
  };
}

export function submitQuarterDecision(state, actorId, stepId, optionId) {
  if (!state || state.phase === 'collapsed') fail('Hükümet düştüğü için karar alınamaz.');
  if (!actorId) fail('Karar için oyuncu kimliği gerekli.');
  const def = QUARTER_DECISION_DEFS.find((item) => item.id === stepId);
  if (!def) fail('Geçersiz çeyrek kararı.');
  const option = def.options.find((item) => item.id === optionId);
  if (!option) fail('Geçersiz çeyrek karar seçeneği.');
  if (['newspaper', 'election_ballot', 'election_capital', 'election_kingmaker', 'election_headline'].includes(state.phase)) {
    fail('Seçim/yıl sonu aşamasında çeyrek kararı alınamaz.');
  }
  requireSeatActor(state, def.seatId, actorId, 'Bu çeyrek kararını sadece ilgili koltuğun sahibi verebilir.');
  const next = clone(state);
  const q = ensureQuarterSession(next);
  if (q.resolved) fail('Bu çeyrek zaten çözümlendi; sonraki çeyreğe geç.');
  if (q.decisions[stepId]) fail('Bu çeyrek kararı zaten verildi.');
  const player = getPlayer(next, actorId);
  q.decisions[stepId] = {
    stepId,
    seatId: def.seatId,
    playerId: actorId,
    optionId,
    label: option.label,
    title: def.title,
  };
  ensureFogOfWar(next);
  recordHiddenChoice(next, {
    source: 'quarter_decision',
    seatId: def.seatId,
    actorSeatId: def.seatId,
    playerId: actorId,
    choiceId: `${stepId}:${optionId}`,
    label: `${def.title}: ${option.label}`,
  });
  pushLog(next, `Çeyrek kararı kaydedildi (${player?.name ?? 'Oyuncu'}). Seçim yıl sonuna kadar gizli.`, 'info');
  return next;
}

const POLICY_KEYWORDS = [
  { re: /(enflasyon|fiyat|faiz|para politikası)/i, seat: 'treasury', effects: { inflation: -0.5, gdp: -0.1 }, baraj: 1 },
  { re: /(vergi|bütçe|tasarruf|kemeri)/i, seat: 'treasury', effects: { domesticDebt: -0.5, support: -0.2 }, baraj: 0 },
  { re: /(ihracat|sanayi|üretim|ticaret|pazar)/i, seat: 'trade', effects: { trade: 0.5, gdp: 0.3 }, baraj: 1 },
  { re: /(göç|uyum|sınır|güvenlik|asayiş|suç)/i, seat: 'interior', effects: { social: 0.3, support: 0.2 }, baraj: 1 },
  { re: /(diplomasi|ittifak|dış|avrupa|borç)/i, seat: 'foreign', effects: { externalDebt: -0.4, trade: 0.2 }, baraj: 1 },
  { re: /(eğitim|okul|öğretmen|üniversite|gençlik)/i, seat: 'education', effects: { education: 0.5, support: 0.2 }, baraj: 1 },
  { re: /(sağlık|sosyal|yoksulluk|emekli|ücret|istihdam)/i, seat: 'education', effects: { social: 0.4, support: 0.3 }, baraj: 0 },
  { re: /(reform|şeffaflık|adalet|özgürlük)/i, seat: 'president', effects: { social: 0.3, support: 0.2 }, baraj: 1 },
];

// AI (Supabase Edge Function) sonuçlarının güvenli sınırları. Edge Function
// mantıklı aralıklar döndürse bile oyun state'ine yazılmadan önce burada clamp'lenir.
export const POLICY_AI_LIMITS = {
  effect: 3,
  baraj: 3,
  capitalMin: -2,
  capitalMax: 3,
  diligenceDelta: 10,
  publicSupportDelta: 10,
  loyaltyDelta: 10,
};

function validatePolicyText(text) {
  const clean = String(text ?? '').trim();
  if (clean.length < 10) fail('Politika metni en az 10 karakter olmalı.');
  if (clean.length > 600) fail('Politika metni en fazla 600 karakter olabilir.');
  return clean;
}

function clampAiNumber(value, min, max, digits = 1) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  const factor = 10 ** digits;
  const rounded = Math.round(num * factor) / factor;
  return Math.max(min, Math.min(max, rounded));
}

function hasOwnKey(obj, key) {
  return Boolean(obj && Object.prototype.hasOwnProperty.call(obj, key));
}

function pickAiField(raw, source, keys) {
  for (const key of keys) {
    if (source && hasOwnKey(source, key) && source[key] !== undefined && source[key] !== null && source[key] !== '') return source[key];
    if (raw && hasOwnKey(raw, key) && raw[key] !== undefined && raw[key] !== null && raw[key] !== '') return raw[key];
  }
  return undefined;
}

/**
 * AI hook sonucunu iki biçimde kabul eder:
 * 1) Eski/legacy hook: { effects: { inflation: -0.4, support: 1 }, baraj: 1, capital, diligenceDelta, publicSupportDelta, loyaltyDelta, note }
 * 2) Supabase Edge Function (ai-policy) çıktısı: { inflation, gdp, budget, publicSupport, loyalty, diligence, sentence }
 * Tüm sayısal değerler güvenli aralıklara clamp'lenir.
 */
export function normalizePolicyAiResult(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const source = raw.effects && typeof raw.effects === 'object' && !Array.isArray(raw.effects) ? raw.effects : null;
  const semanticKeys = ['inflation', 'gdp', 'budget', 'publicSupport', 'loyalty', 'diligence'];
  const legacyKeys = ['effects', 'baraj', 'capital', 'diligenceDelta', 'publicSupportDelta', 'loyaltyDelta', 'note', 'sentence', 'summary'];
  const recognized = Boolean(source) || semanticKeys.some((key) => hasOwnKey(raw, key)) || legacyKeys.some((key) => hasOwnKey(raw, key));
  if (!recognized) return null;

  const readNumber = (...keys) => {
    const value = pickAiField(raw, source, keys);
    if (value === undefined) return undefined;
    const num = Number(value);
    return Number.isFinite(num) ? num : undefined;
  };

  let hasSignal = false;
  const effects = {};
  for (const meta of INDICATORS) {
    const value = readNumber(meta.key);
    if (value !== undefined) hasSignal = true;
    if (value !== undefined && value !== 0) {
      effects[meta.key] = clampAiNumber(value, -POLICY_AI_LIMITS.effect, POLICY_AI_LIMITS.effect);
    }
  }

  // Edge Function'ın semantik alanları -> oyunun gerçek göstergelerine eşleme.
  const inflation = readNumber('inflation');
  if (inflation !== undefined) {
    hasSignal = true;
    effects.inflation = clampAiNumber(inflation, -POLICY_AI_LIMITS.effect, POLICY_AI_LIMITS.effect);
  }
  const gdp = readNumber('gdp');
  if (gdp !== undefined) {
    hasSignal = true;
    effects.gdp = clampAiNumber(gdp, -POLICY_AI_LIMITS.effect, POLICY_AI_LIMITS.effect);
  }
  const budgetRaw = readNumber('budget');
  const budget = budgetRaw === undefined ? undefined : clampAiNumber(budgetRaw, -POLICY_AI_LIMITS.effect, POLICY_AI_LIMITS.effect);
  if (budget !== undefined) {
    hasSignal = true;
    if (budget !== 0) {
      // Pozitif bütçe dengesi iç borç baskısını azaltır.
      effects.domesticDebt = clampAiNumber((effects.domesticDebt ?? 0) - budget, -POLICY_AI_LIMITS.effect, POLICY_AI_LIMITS.effect);
    }
  }
  const publicSupport = readNumber('publicSupport');
  if (publicSupport !== undefined) {
    hasSignal = true;
    effects.support = clampAiNumber((effects.support ?? 0) + publicSupport, -POLICY_AI_LIMITS.effect, POLICY_AI_LIMITS.effect);
  }

  const barajRaw = readNumber('baraj');
  if (barajRaw !== undefined) hasSignal = true;
  const derivedBaraj =
    (effects.support ?? 0) * 1.2 +
    (effects.gdp ?? 0) * 0.5 -
    (effects.inflation ?? 0) * 0.5 +
    (budget ?? 0) * 0.2;
  const baraj = barajRaw !== undefined
    ? clampAiNumber(barajRaw, -POLICY_AI_LIMITS.baraj, POLICY_AI_LIMITS.baraj)
    : clampAiNumber(derivedBaraj, -2, 2);

  const capitalRaw = readNumber('capital');
  if (capitalRaw !== undefined) hasSignal = true;
  const capital = capitalRaw !== undefined
    ? Math.max(POLICY_AI_LIMITS.capitalMin, Math.min(POLICY_AI_LIMITS.capitalMax, Math.round(capitalRaw)))
    : 0;
  const diligenceRaw = readNumber('diligenceDelta', 'diligence');
  if (diligenceRaw !== undefined) hasSignal = true;
  const diligenceDelta = diligenceRaw !== undefined
    ? clampAiNumber(diligenceRaw, -POLICY_AI_LIMITS.diligenceDelta, POLICY_AI_LIMITS.diligenceDelta)
    : 0;
  const publicSupportDeltaRaw = readNumber('publicSupportDelta', 'publicSupport');
  if (publicSupportDeltaRaw !== undefined) hasSignal = true;
  const publicSupportDelta = publicSupportDeltaRaw !== undefined
    ? clampAiNumber(publicSupportDeltaRaw, -POLICY_AI_LIMITS.publicSupportDelta, POLICY_AI_LIMITS.publicSupportDelta)
    : 0;
  const loyaltyDeltaRaw = readNumber('loyaltyDelta', 'loyalty');
  if (loyaltyDeltaRaw !== undefined) hasSignal = true;
  const loyaltyDelta = loyaltyDeltaRaw !== undefined
    ? clampAiNumber(loyaltyDeltaRaw, -POLICY_AI_LIMITS.loyaltyDelta, POLICY_AI_LIMITS.loyaltyDelta)
    : 0;
  if (!hasSignal) return null;
  const noteRaw = pickAiField(raw, source, ['note', 'sentence', 'summary', 'headline', 'news']);
  const note = String(noteRaw ?? 'AI değerlendirmesi').trim().slice(0, 280) || 'AI değerlendirmesi';

  return {
    engine: 'ai-hook',
    effects,
    baraj,
    capital,
    diligenceDelta,
    publicSupportDelta,
    loyaltyDelta,
    note,
  };
}

function evaluatePolicyTextRuleBased(clean, seatId) {
  const effects = {};
  let baraj = 0;
  let relevance = 0;
  let matched = 0;
  for (const rule of POLICY_KEYWORDS) {
    if (!rule.re.test(clean)) continue;
    matched += 1;
    const relevant = rule.seat === seatId || (seatId === 'president' && rule.seat !== 'interior');
    if (relevant) relevance += 1;
    for (const [key, value] of Object.entries(rule.effects)) {
      const scale = relevant ? 1 : 0.4;
      effects[key] = Math.round(((effects[key] ?? 0) + value * scale) * 10) / 10;
    }
    baraj += relevant ? rule.baraj : 0;
  }
  const lengthScore = Math.min(3, Math.floor(clean.split(/\s+/).filter(Boolean).length / 20));
  const diligenceDelta = Math.max(1, Math.min(8, 1 + matched * 2 + (relevance > 0 ? 2 : 0) + lengthScore));
  const publicSupportDelta = Math.max(-3, Math.min(4, relevance > 0 ? 1 + relevance : 0));
  for (const key of Object.keys(effects)) effects[key] = Math.max(-1.5, Math.min(1.5, effects[key]));
  return {
    engine: 'rule-based',
    effects,
    baraj: Math.max(-2, Math.min(2, Math.round(baraj * 0.5))),
    capital: relevance > 0 ? 1 : 0,
    diligenceDelta,
    publicSupportDelta,
    loyaltyDelta: 0,
    note: matched > 0 ? `${matched} politika anahtarı eşleşti (${relevance} ilgili).` : 'Genel politika metni; sınırlı etki.',
  };
}

export const AI_POLICY_FALLBACK_REASON =
  'AI değerlendirmesi alınamadı (zaman aşımı veya bağlantı hatası); kural tabanlı motor kullanıldı.';

function shouldFlagAiFallback(aiHook) {
  if (!aiHook) return false;
  return aiHook.configured !== false && aiHook.isConfigured !== false;
}

function evaluatePolicyTextRuleBasedWithFallback(clean, seatId, aiHook, fallback) {
  const evaluated = evaluatePolicyTextRuleBased(clean, seatId);
  if (!fallback) return evaluated;
  return {
    ...evaluated,
    aiFallback: true,
    fallbackReason: AI_POLICY_FALLBACK_REASON,
  };
}

export function evaluatePolicyText(text, seatId, aiHook = null) {
  const clean = validatePolicyText(text);
  if (aiHook !== null && aiHook !== undefined) {
    if (typeof aiHook !== 'function') fail('AI hook bir fonksiyon olmalı.');
    let result;
    try {
      result = aiHook({ text: clean, seatId, texts: [clean] });
    } catch (err) {
      fail(`AI hook hatası: ${err?.message || err}`);
    }
    if (result && typeof result.then !== 'function') {
      const normalized = normalizePolicyAiResult(result);
      if (normalized) return normalized;
      return evaluatePolicyTextRuleBasedWithFallback(clean, seatId, aiHook, shouldFlagAiFallback(aiHook));
    }
  }
  return evaluatePolicyTextRuleBased(clean, seatId);
}

/**
 * Async AI hook: Edge Function çağrısı başarısız olur, zaman aşımına uğrar veya
 * geçersiz JSON dönerse deterministik kural motoruna düşer ve sonuca açık bir
 * `aiFallback` işareti ekler; kullanıcı arayüzü bu işareti uyarı/rozet olarak
 * gösterir.
 */
export async function evaluatePolicyTextAsync(text, seatId, aiHook = null, context = {}) {
  const clean = validatePolicyText(text);
  if (aiHook !== null && aiHook !== undefined) {
    if (typeof aiHook !== 'function') fail('AI hook bir fonksiyon olmalı.');
    try {
      const result = await aiHook({ text: clean, seatId, texts: [clean], ...context });
      const normalized = normalizePolicyAiResult(result);
      if (normalized) return normalized;
    } catch {
      // Aşağıda kural motoruna düşerken fallback işareti eklenir.
    }
    return evaluatePolicyTextRuleBasedWithFallback(clean, seatId, aiHook, shouldFlagAiFallback(aiHook));
  }
  return evaluatePolicyTextRuleBased(clean, seatId);
}

/**
 * Oyuncunun çeyrekte yazdığı 3 politika metnini tek paket olarak AI hook'a
 * gönderir; Edge Function paket için tek bir toplam etki döndürür. Paket
 * sonucu ilk kayda uygulanır, kalan kayıtlar nötr AI kayıtlarıdır; böylece
 * toplam etki üç kez çarpılmaz. Hook yoksa/başarısızsa her metin kural
 * tabanlı motorla ayrı ayrı değerlendirilir.
 */
export async function evaluatePolicyPackageAsync(texts, seatId, aiHook = null, context = {}) {
  const cleaned = (Array.isArray(texts) ? texts : [texts]).map((item) => String(item ?? '').trim()).filter(Boolean);
  if (!cleaned.length) fail('Politika metni en az 10 karakter olmalı.');
  for (const item of cleaned) validatePolicyText(item);
  if (aiHook !== null && aiHook !== undefined) {
    if (typeof aiHook !== 'function') fail('AI hook bir fonksiyon olmalı.');
    try {
      const result = await aiHook({
        text: cleaned[0],
        texts: cleaned,
        seatId,
        package: true,
        ...context,
      });
      const normalized = normalizePolicyAiResult(result);
      if (normalized) {
        const neutral = {
          ...normalized,
          effects: {},
          baraj: 0,
          capital: 0,
          diligenceDelta: 0,
          publicSupportDelta: 0,
          loyaltyDelta: 0,
          note: normalized.note,
          packageAggregate: true,
          neutral: true,
        };
        return cleaned.map((_, index) => (index === 0 ? normalized : { ...neutral }));
      }
    } catch {
      // Aşağıda kural motoruna düşerken fallback işareti eklenir.
    }
    const shouldFlag = shouldFlagAiFallback(aiHook);
    return cleaned.map((item) => evaluatePolicyTextRuleBasedWithFallback(item, seatId, aiHook, shouldFlag));
  }
  return cleaned.map((item) => evaluatePolicyTextRuleBased(item, seatId));
}

function storedPolicyEvaluation(entry) {
  return {
    engine: entry.engine,
    effects: entry.effects ?? {},
    baraj: entry.baraj ?? 0,
    capital: entry.capital ?? 0,
    diligenceDelta: entry.diligenceDelta ?? 0,
    publicSupportDelta: entry.publicSupportDelta ?? 0,
    loyaltyDelta: entry.loyaltyDelta ?? 0,
    note: entry.note,
    ...(entry.aiFallback ? { aiFallback: true, fallbackReason: entry.fallbackReason ?? AI_POLICY_FALLBACK_REASON } : {}),
    ...(entry.packageAggregate ? { packageAggregate: true, neutral: true } : {}),
  };
}

function applyPolicyTextEvaluationToEntry(entry, evaluated) {
  return {
    ...entry,
    engine: evaluated.engine,
    effects: evaluated.effects ?? {},
    baraj: evaluated.baraj ?? 0,
    capital: evaluated.capital ?? 0,
    diligenceDelta: evaluated.diligenceDelta ?? 0,
    publicSupportDelta: evaluated.publicSupportDelta ?? 0,
    loyaltyDelta: evaluated.loyaltyDelta ?? 0,
    note: evaluated.note,
    evaluationLocked: true,
    ...(evaluated.aiFallback ? { aiFallback: true, fallbackReason: evaluated.fallbackReason ?? AI_POLICY_FALLBACK_REASON } : {}),
    ...(evaluated.packageAggregate ? { packageAggregate: true, neutral: Boolean(evaluated.neutral ?? true) } : {}),
  };
}

function applyPolicyTextSubmission(state, actorId, clean, evaluated, { evaluationLocked = false } = {}) {
  const next = clone(state);
  const q = ensureQuarterSession(next);
  if (q.resolved) fail('Bu çeyrek zaten çözümlendi; sonraki çeyreğe geç.');
  if (!Array.isArray(q.policyTexts[actorId])) q.policyTexts[actorId] = [];
  if (q.policyTexts[actorId].length >= getPolicyTextSlots(state)) fail(`Her oyuncu çeyrek başına en fazla ${getPolicyTextSlots(state)} politika metni yazabilir.`);
  const player = getPlayer(next, actorId);
  const seatId = player.primarySeatId ?? player.seatIds[0];
  const slot = q.policyTexts[actorId].length + 1;
  q.policyTexts[actorId].push({
    slot,
    text: clean,
    seatId,
    submittedAt: Date.now(),
    engine: evaluated.engine,
    effects: evaluated.effects,
    baraj: evaluated.baraj,
    capital: evaluated.capital,
    diligenceDelta: evaluated.diligenceDelta,
    publicSupportDelta: evaluated.publicSupportDelta,
    loyaltyDelta: evaluated.loyaltyDelta ?? 0,
    note: evaluated.note,
    evaluationLocked: Boolean(evaluationLocked),
    ...(evaluated.aiFallback ? { aiFallback: true, fallbackReason: evaluated.fallbackReason ?? AI_POLICY_FALLBACK_REASON } : {}),
    ...(evaluated.packageAggregate ? { packageAggregate: true, neutral: Boolean(evaluated.neutral ?? true) } : {}),
  });
  if (q.policyDrafts && q.policyDrafts[actorId] !== undefined) q.policyDrafts[actorId] = '';
  ensureFogOfWar(next);
  recordHiddenChoice(next, {
    source: 'policy_text',
    seatId,
    actorSeatId: seatId,
    playerId: actorId,
    choiceId: `policy-${slot}`,
    label: `Politika Yazısı ${slot}`,
    detail: clean,
  });
  pushLog(
    next,
    `Politika yazısı ${slot}/${getPolicyTextSlots(state)} kaydedildi (${player.name}). İçerik yıl sonuna kadar gizli.`,
    'info',
    { playerId: actorId, seatId },
  );
  return next;
}

function preparePolicySubmission(state, actorId, text) {
  if (!state || state.phase === 'collapsed') fail('Hükümet düştüğü için politika yazılamaz.');
  if (!actorId) fail('Politika metni için oyuncu kimliği gerekli.');
  const player = getPlayer(state, actorId);
  if (!player) fail('Geçersiz oyuncu kimliği.');
  if (!Array.isArray(player.seatIds) || player.seatIds.length === 0) fail('Sadece bakanlar ve Cumhurbaşkanı politika metni yazabilir.');
  const clean = String(text ?? '').trim();
  return { player, clean, seatId: player.primarySeatId ?? player.seatIds[0] };
}

export function chooseQuarterEvent(state, actorId, optionId) {
  ensureParliamentPhase(state);
  const next = clone(state);
  const q = ensureQuarterSession(next);
  if (q.resolved) throw new Error('[K?RS? \'96] Bu ?eyrek zaten ??z?mlendi.');
  const player = getPlayer(next, actorId);
  if (!player) throw new Error('[K?RS? \'96] Oyuncu bulunamad?.');
  if (!q.event?.card) q.event = { card: pickQuarterEventCard(next, q.year, q.quarter), chosenOptionId: null, chosenBy: null, chosenLabel: null, resolved: false };
  if (q.event.chosenOptionId) return next;
  const option = (q.event.card.options || []).find((o) => o.id === optionId);
  if (!option) throw new Error('[K?RS? \'96] Ge?ersiz olay se?ene?i.');
  q.event.chosenOptionId = option.id;
  q.event.chosenBy = actorId;
  q.event.chosenLabel = option.label;
  pushLog(next, `${player.name} olay kart?na yan?t verdi: ${option.label}.`, 'info');
  return next;
}

export function savePolicyDraft(state, playerId, text) {
  ensureParliamentPhase(state);
  const next = clone(state);
  const q = ensureQuarterSession(next);
  const player = getPlayer(next, playerId);
  if (!player) throw new Error('[K?RS? \'96] Oyuncu bulunamad?.');
  const clean = String(text ?? '').slice(0, 600);
  if (!q.policyDrafts || typeof q.policyDrafts !== 'object') q.policyDrafts = {};
  q.policyDrafts[playerId] = clean;
  return next;
}

export function submitPolicyText(state, actorId, text, { aiHook = null } = {}) {
  if (!state || state.phase === 'collapsed') fail('Hükümet düştüğü için politika yazılamaz.');
  if (!actorId) fail('Politika metni için oyuncu kimliği gerekli.');
  const player = getPlayer(state, actorId);
  if (!player) fail('Geçersiz oyuncu kimliği.');
  if (!Array.isArray(player.seatIds) || player.seatIds.length === 0) fail('Sadece bakanlar ve Cumhurbaşkanı politika metni yazabilir.');
  const clean = validatePolicyText(text);
  const seatId = player.primarySeatId ?? player.seatIds[0];
  const evaluated = evaluatePolicyText(clean, seatId, aiHook);
  return applyPolicyTextSubmission(state, actorId, clean, evaluated, { evaluationLocked: Boolean(aiHook) });
}

export async function submitPolicyTextAsync(state, actorId, text, { aiHook = null } = {}) {
  const { player, clean, seatId } = preparePolicySubmission(state, actorId, text);
  validatePolicyText(clean);
  const preview = clone(state);
  const q = ensureQuarterSession(preview);
  if (q.resolved) fail('Bu çeyrek zaten çözümlendi; sonraki çeyreğe geç.');
  const existingEntries = Array.isArray(q.policyTexts[actorId]) ? q.policyTexts[actorId] : [];
  if (existingEntries.length >= getPolicyTextSlots(state)) fail(`Her oyuncu çeyrek başına en fazla ${getPolicyTextSlots(state)} politika metni yazabilir.`);
  const texts = [...existingEntries.map((entry) => entry.text), clean];
  const evaluated = await evaluatePolicyTextAsync(clean, seatId, aiHook, {
    texts,
    playerId: actorId,
    playerName: player.name,
    seatTitle: SEAT_MAP[seatId]?.title ?? seatId,
    microPolicySummary: summarizeMicroPolicies(state, seatId),
    kind: 'policy_submit',
  });
  return applyPolicyTextSubmission(state, actorId, clean, evaluated, { evaluationLocked: Boolean(aiHook) });
}

function runQuarterResolution(state, { aiHook = null, precomputed = null } = {}) {
  if (!state || state.phase === 'collapsed') fail('Hükümet düştüğü için çeyrek çözümlenemez.');
  const progress = getQuarterProgress(state);
  if (!progress.ready) fail(`Çeyrek tamamlanmadı: ${progress.decisionCount}/${progress.decisionTotal} karar, ${progress.policyCount}/${progress.policyTotalNeeded} politika metni.`);
  const next = clone(state);
  const q = ensureQuarterSession(next);
  if (q.resolved) fail('Bu çeyrek zaten çözümlendi.');
  ensureFogOfWar(next);
  ensureMinisterMetrics(next);
  const totalEffects = {};
  let totalBaraj = 0;
  const addEffect = (effects, scale = 1) => {
    for (const [key, value] of Object.entries(effects || {})) {
      totalEffects[key] = Math.round(((totalEffects[key] ?? 0) + value * scale) * 10) / 10;
    }
  };
  const decisionBreakdown = [];
  for (const def of QUARTER_DECISION_DEFS) {
    const choice = q.decisions[def.id];
    const option = def.options.find((o) => o.id === choice?.optionId);
    if (!option) continue;
    addEffect(option.effects, 1);
    totalBaraj += option.baraj ?? 0;
    decisionBreakdown.push({ stepId: def.id, seatId: def.seatId, title: def.title, optionId: option.id, label: option.label, effects: { ...(option.effects || {}) }, baraj: option.baraj ?? 0 });
    const seatMetrics = next.ministerMetrics[def.seatId];
    if (seatMetrics) {
      seatMetrics.publicSupport = clampPercent(seatMetrics.publicSupport + (option.effects?.support ?? 0) * 1.2 + (option.effects?.social ?? 0) * 0.3);
    }
  }
  let eventSummary = null;
  if (q.event?.chosenOptionId) {
    const chosen = (q.event.card?.options || []).find((option) => option.id === q.event.chosenOptionId);
    if (chosen) {
      addEffect(chosen.effects, 1);
      totalBaraj += chosen.baraj ?? 0;
      eventSummary = { id: q.event.card.id, title: q.event.card.title, optionId: chosen.id, label: chosen.label, effects: { ...(chosen.effects || {}) }, baraj: chosen.baraj ?? 0 };
      if (!Array.isArray(next.eventHistory)) next.eventHistory = [];
      next.eventHistory.push({ year: q.year, quarter: q.quarter, ...eventSummary, chosenBy: q.event.chosenBy ?? null });
    }
  }
  const policyDetails = [];
  for (const [playerId, entries] of Object.entries(q.policyTexts || {})) {
    const player = getPlayer(next, playerId);
    if (!player) continue;
    const list = Array.isArray(entries) ? entries : [];
    for (const [index, entry] of list.entries()) {
      const seatId = entry.seatId ?? player.primarySeatId ?? player.seatIds?.[0];
      const evaluated = precomputed?.get(`${playerId}:${index}`) ?? evaluatePolicyText(entry.text, seatId, aiHook);
      // Kayıt notu ile gerçek çeyrek sonucu aynı değerlendirmeden gelsin.
      list[index] = applyPolicyTextEvaluationToEntry(entry, evaluated);
      addEffect(evaluated.effects, 1);
      totalBaraj += evaluated.baraj ?? 0;
      if (evaluated.capital) player.politicalCapital = Math.max(0, player.politicalCapital + evaluated.capital);
      if (seatId && next.ministerMetrics[seatId]) {
        const metrics = next.ministerMetrics[seatId];
        metrics.publicSupport = clampPercent(metrics.publicSupport + evaluated.publicSupportDelta);
        const boost = Math.max(0, Math.min(40, (Number(metrics.diligenceBoost) || 0) + evaluated.diligenceDelta));
        metrics.diligenceBoost = Math.round(boost * 10) / 10;
        metrics.diligence = clampPercent(metrics.diligence + evaluated.diligenceDelta);
      }
      if (evaluated.loyaltyDelta) adjustLoyalty(next, seatId, evaluated.loyaltyDelta, 'Politika yazısı etkisi');
      const neutral = Boolean(evaluated.packageAggregate || evaluated.neutral);
      policyDetails.push({
        playerId,
        seatId,
        engine: evaluated.engine,
        effects: evaluated.effects,
        baraj: evaluated.baraj,
        note: evaluated.packageAggregate ? null : evaluated.note,
        neutral,
        aiFallback: Boolean(evaluated.aiFallback),
        fallbackReason: evaluated.aiFallback ? (evaluated.fallbackReason ?? AI_POLICY_FALLBACK_REASON) : null,
      });
    }
  }
  const roundedBaraj = Math.round(totalBaraj * 10) / 10;
  applyOutcome(next, { effects: totalEffects, baraj: roundedBaraj });
  applyVoterGroupDelta(next, computeVoterGroupDelta({ effects: totalEffects, baraj: roundedBaraj, aligned: false, tags: ['quarter'] }), `${q.quarter}. çeyrek kararları`);
  refreshMinisterMetrics(next);
  q.resolved = true;
  const neutralPolicyCount = policyDetails.filter((item) => item.neutral).length;
  const evaluatedPolicyTextCount = policyDetails.length - neutralPolicyCount;
  const aiEvaluationCount = policyDetails.filter((item) => item.engine === 'ai-hook' && !item.neutral).length;
  const fallbackCount = policyDetails.filter((item) => item.aiFallback).length;
  const result = {
    year: q.year,
    quarter: q.quarter,
    decisionCount: QUARTER_DECISION_COUNT,
    decisionBreakdown,
    event: eventSummary,
    theme: q.theme?.id ?? null,
    themeLabel: q.theme?.label ?? null,
    policyTextCount: policyDetails.length,
    evaluatedPolicyTextCount,
    aiEvaluationCount,
    packageNeutralCount: neutralPolicyCount,
    aiFallback: fallbackCount > 0,
    fallbackCount,
    totalEffects: Object.fromEntries(Object.entries(totalEffects).map(([k, v]) => [k, roundIndicator(k, v)])),
    baraj: roundedBaraj,
    engines: [...new Set(policyDetails.map((p) => p.engine))],
    policyNotes: policyDetails
      .filter((item) => item.engine === 'ai-hook' && item.note)
      .map((item) => ({ playerId: item.playerId, seatId: item.seatId, note: item.note })),
  };
  q.resolvedQuarters.push(result);
  q.lastResolution = result;
  pushLog(next, `${q.quarter}. çeyrek çözümlendi: 10 karar + ${policyDetails.length} politika metni uygulandı. Seçimler yıl sonunda açıklanacak.`, 'info');
  if (checkCollapse(next, `${q.quarter}. çeyrek kararları İktidar Barajı'nı tüketti`)) return next;
  return checkCoupRisk(next);
}

export function resolveQuarter(state, { aiHook = null } = {}) {
  return runQuarterResolution(state, { aiHook });
}

/**
 * Host/çözümleme tarafında opsiyonel async AI hook kullanır. `aiHook.packageMode`
 * işaretliyse her oyuncunun 3 politika metni tek paket olarak Edge Function'a
 * gider; değilse her metin ayrı ayrı değerlendirilir. AI hatası/zaman aşımı
 * durumunda kural tabanlı motor devreye girer.
 */
export async function resolveQuarterAsync(state, { aiHook = null } = {}) {
  if (!state || state.phase === 'collapsed') fail('Hükümet düştüğü için çeyrek çözümlenemez.');
  if (aiHook !== null && aiHook !== undefined && typeof aiHook !== 'function') fail('AI hook bir fonksiyon olmalı.');
  const progress = getQuarterProgress(state);
  if (!progress.ready) fail(`Çeyrek tamamlanmadı: ${progress.decisionCount}/${progress.decisionTotal} karar, ${progress.policyCount}/${progress.policyTotalNeeded} politika metni.`);
  const preview = clone(state);
  const q = ensureQuarterSession(preview);
  if (q.resolved) fail('Bu çeyrek zaten çözümlendi.');
  if (!aiHook) return runQuarterResolution(state, {});
  const precomputed = new Map();
  await Promise.all(
    Object.entries(q.policyTexts || {}).map(async ([playerId, entries]) => {
      const player = getPlayer(state, playerId);
      if (!player) return;
      const list = Array.isArray(entries) ? entries : [];
      if (!list.length) return;

      // Submit sırasında değerlendirilmiş kayıtlar tek kaynaktır: çözümlemede
      // ikinci kez AI çağrısı yapılmaz, kayıttaki sonuç aynen uygulanır.
      const lockedIndices = [];
      const unlockedIndices = [];
      list.forEach((entry, index) => {
        if (entry?.evaluationLocked === true) lockedIndices.push(index);
        else unlockedIndices.push(index);
      });
      for (const index of lockedIndices) {
        precomputed.set(`${playerId}:${index}`, storedPolicyEvaluation(list[index]));
      }
      if (!unlockedIndices.length) return;

      const firstUnlocked = list[unlockedIndices[0]];
      const baseSeatId = firstUnlocked.seatId ?? player.primarySeatId ?? player.seatIds?.[0];
      const texts = list.map((entry) => String(entry.text ?? ''));
      if (aiHook.packageMode) {
        const unlockedTexts = unlockedIndices.map((index) => String(list[index].text ?? ''));
        const evaluatedList = await evaluatePolicyPackageAsync(unlockedTexts, baseSeatId, aiHook, {
          playerId,
          playerName: player.name,
          seatTitle: SEAT_MAP[baseSeatId]?.title ?? baseSeatId,
          microPolicySummary: summarizeMicroPolicies(state, baseSeatId),
          kind: 'quarter_package',
        });
        unlockedIndices.forEach((entryIndex, evalIndex) => {
          precomputed.set(`${playerId}:${entryIndex}`, evaluatedList[evalIndex]);
        });
      } else {
        await Promise.all(
          unlockedIndices.map(async (entryIndex) => {
            const entry = list[entryIndex];
            const seatId = entry.seatId ?? player.primarySeatId ?? player.seatIds?.[0];
            const evaluated = await evaluatePolicyTextAsync(entry.text, seatId, aiHook, {
              texts,
              playerId,
              playerName: player.name,
              seatTitle: SEAT_MAP[seatId]?.title ?? seatId,
              microPolicySummary: summarizeMicroPolicies(state, seatId),
              kind: 'quarter_policy',
            });
            precomputed.set(`${playerId}:${entryIndex}`, evaluated);
          }),
        );
      }
    }),
  );
  return runQuarterResolution(state, { precomputed });
}

export function advanceQuarter(state) {
  const next = clone(state);
  const q = ensureQuarterSession(next);
  if (!q.resolved) fail('Önce mevcut çeyreği çözümle.');
  if (q.quarter >= QUARTERS_PER_YEAR) fail('Yılın son çeyreği tamamlandı.');
  const nextSession = defaultQuarterSession(next.year, next, q.quarter + 1);
  nextSession.resolvedQuarters = [...q.resolvedQuarters];
  next.quarterSession = nextSession;
  pushLog(next, `${nextSession.quarter}. çeyrek açıldı. Gündem: ${nextSession.theme?.label || 'Genel'}.`, 'info');
  return next;
}

export function getQuarterView(state, viewerId = null) {
  const progress = getQuarterProgress(state);
  const q = ensureQuarterSession(state);
  const maskedMismatch = Boolean(state?.maskedFor && viewerId !== state.maskedFor);
  const myDecisions = {};
  const myPolicyTexts = {};
  if (!maskedMismatch) {
    for (const [stepId, choice] of Object.entries(q.decisions || {})) {
      if (!viewerId || choice.playerId === viewerId) myDecisions[stepId] = { ...choice };
    }
    for (const [playerId, entries] of Object.entries(q.policyTexts || {})) {
      if (!viewerId || playerId === viewerId) myPolicyTexts[playerId] = structuredClone(entries);
    }
  }
  const viewer = viewerId ? getPlayer(state, viewerId) : null;
  const ownedSeatIds = maskedMismatch
    ? []
    : viewerId
      ? (viewer
          ? (Array.isArray(viewer.seatIds) && viewer.seatIds.length > 0
              ? viewer.seatIds
              : [...new Set(QUARTER_DECISION_DEFS.filter((def) => state.seats?.[def.seatId] === viewerId).map((def) => def.seatId))])
          : [])
      : null;
  const myCards = QUARTER_DECISION_DEFS
    .filter((def) => !viewerId || (ownedSeatIds || []).includes(def.seatId))
    .map((def) => {
      const choice = myDecisions[def.id] ?? null;
      return {
        id: def.id,
        seatId: def.seatId,
        seat: SEAT_MAP[def.seatId],
        title: def.title,
        prompt: def.prompt,
        options: def.options.map((option) => ({ ...option, effects: { ...(option.effects || {}) }, risk: getOptionRisk(option) })),
        chosen: choice ? { optionId: choice.optionId, label: choice.label } : null,
        decided: Boolean(choice),
      };
    });
  const cabinetStatus = getQuarterCabinetStatus(state);
  const resolutionSource = q.lastResolution ?? q.resolvedQuarters[q.resolvedQuarters.length - 1] ?? null;
  const resolution = q.resolved && resolutionSource
    ? {
        ...resolutionSource,
        policyNotes: maskedMismatch
          ? []
          : viewerId
            ? (resolutionSource.policyNotes || []).filter((note) => note.playerId === viewerId)
            : [...(resolutionSource.policyNotes || [])],
      }
    : null;
  return {
    progress,
    quarter: q.quarter,
    year: q.year,
    myDecisions,
    myPolicyTexts,
    myCards,
    cabinetStatus,
    mySeats: ownedSeatIds ? [...ownedSeatIds] : QUARTER_DECISION_DEFS.map((def) => def.seatId).filter((seatId, index, arr) => arr.indexOf(seatId) === index),
    resolved: q.resolved,
    resolution,
    sealedUntilYearEnd: state.fogOfWar?.sealed !== false,
    theme: q.theme ?? null,
    event: q.event ?? null,
    policySlots: progress.policySlots,
    policyDraft: typeof q.policyDrafts?.[viewerId] === 'string' ? q.policyDrafts[viewerId] : '',
    leakTeaser: state?.rules?.leakTeasers !== false ? getQuarterLeakTeaser(state, viewerId) : null,
    myGoal: viewerId ? (state.personalGoals?.[viewerId] ?? null) : null,
    guided: isGuidedMode(state),
  };
}

// ---------------------------------------------------------------------------
// RASTGELE CUMHURBAŞKANI BAŞLANGICI (2 TURLU SEÇİM EKRANI ATLANIR)
// ---------------------------------------------------------------------------

export function startGameWithRandomPresident(state, rng = Math.random) {
  if (state.phase !== 'lobby' && state.phase !== 'president_vote') {
    fail('Rastgele Cumhurbaşkanı başlangıcı sadece lobi veya seçim aşamasında yapılabilir.');
  }
  if (!Array.isArray(state.players) || state.players.length === 0) fail('Cumhurbaşkanı seçilecek oyuncu yok.');
  const next = clone(state);
  if (next.lobby) {
    normalizeLobby(next);
    next.lobby.slots.forEach((slot, idx) => {
      slot.name = slot.name?.trim() || `Oyuncu ${idx + 1}`;
      slot.connected = true;
      if (next.players[idx]) {
        next.players[idx].name = slot.name;
        next.players[idx].avatar = slot.avatar;
      }
    });
  }
  const candidates = next.players.map((p) => p.id);
  const rawRoll = Number(typeof rng === 'function' ? rng() : rng);
  const roll = Number.isFinite(rawRoll) ? ((rawRoll % 1) + 1) % 1 : 0;
  const winnerId = candidates[Math.min(candidates.length - 1, Math.floor(roll * candidates.length))];
  next.phase = 'president_vote';
  next.presidentElection = {
    round: 1,
    skipped: true,
    randomStart: true,
    candidates,
    votes: {},
    tieCandidates: [],
    history: [],
    winnerId,
    resolved: true,
  };
  applyPresidentWinner(next, winnerId);
  next.cabinetDraft = { assignments: { treasury: null, trade: null, interior: null, foreign: null, education: null }, confirmed: false };
  next.phase = 'cabinet_assign';
  ensureMinisterMetrics(next);
  const winner = getPlayer(next, winnerId);
  pushLog(next, `Lobi tamamlandı. 2 turlu seçim atlandı; kura ile ${winner?.name ?? 'oyuncu'} Cumhurbaşkanı olarak kabineyi kurmaya başladı.`, 'good');
  return next;
}

export function getMinisterMetricRows(state) {
  ensureMinisterMetrics(state);
  const risks = evaluateCoupRisk(state);
  return STAT_SEATS.map((seatId) => {
    const metrics = state.ministerMetrics[seatId];
    const playerId = state.seats?.[seatId] ?? null;
    const risk = risks.find((row) => row.seatId === seatId);
    return {
      seatId,
      seatLabel: SEAT_MAP[seatId]?.short ?? seatId,
      seatTitle: SEAT_MAP[seatId]?.title ?? seatId,
      playerId,
      playerName: getPlayer(state, playerId)?.name ?? null,
      loyalty: metrics.loyalty,
      publicSupport: metrics.publicSupport,
      diligence: metrics.diligence,
      coupRisk: Boolean(risk?.risk),
      riskScore: risk?.riskScore ?? 0,
    };
  });
}
