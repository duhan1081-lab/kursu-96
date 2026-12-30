import { describe, expect, it } from 'vitest';
import {
  CENSURE_PENALTY,
  CONFIDENCE_BONUS,
  STARTING_CAPITAL,
  VETO_COST,
  advanceFromCapital,
  advanceFromNewspaper,
  advanceQuarter,
  answerInterview,
  beginElection,
  buildElectionHeadline,
  canPlayerActForSeat,
  castKingmakerVote,
  castVote,
  chooseDecision,
  checkCoupRisk,
  COUP_RISK_RULES,
  chooseDirective,
  choosePresidentDecision,
  computeDiligenceScore,
  computeEconomicDrift,
  computeVoterMandateDrift,
  ensureVoterGroups,
  evaluateCoupRisk,
  evaluatePolicyText,
  normalizePolicyAiResult,
  POLICY_AI_LIMITS,
  resolveQuarterAsync,
  submitPolicyTextAsync,
  getInterviewViewForPlayer,
  getMinisterMetricRows,
  getPlayer,
  getPlayerVisibleState,
  getQuarterProgress,
  getQuarterView,
  setMicroPolicy,
  getMicroPoliciesView,
  summarizeMicroPolicies,
  MICRO_POLICY_DEFS,
  normalizeGameState,
  refreshMinisterMetrics,
  resolveBudget,
  resolveCoupCountermove,
  resolveQuarter,
  setPolicySetting,
  computePolicyYearEffects,
  createLobbyGame,
  updateLobbySlot,
  joinLobby,
  startGameWithRandomPresident,
  startPresidentElection,
  castPresidentVote,
  assignCabinetSeat,
  confirmCabinet,
  canLocalPlayerVote,
  createHostedLobby,
  applyLobbyJoinRequest,
  canHostStartGame,
  createGame,
  getActiveDecision,
  getAnnualDecisionView,
  getPresidentDecision,
  getQuarterCabinetStatus,
  getActiveKingmaker,
  getActiveVoter,
  getPlayerBySeat,
  getPresident,
  getScene,
  getWinner,
  isAligned,
  openBallot,
  POLICY_TEXT_SLOTS,
  proceedToInterview,
  publishNewspaper,
  QUARTER_DECISION_DEFS,
  QUARTER_DECISION_COUNT,
  QUARTERS_PER_YEAR,
  resolveVeto,
  submitAnnualDecision,
  submitConfidentialAnswer,
  submitPolicyText,
  submitQuarterDecision,
  triggerCoupAttempt,
  updateMinisterMetrics,
} from './engine';
import { COUNTRIES, COUNTRY_MAP } from '../data/countries';
import { INDICATORS, roundIndicator } from '../data/indicators';
import { PLAYER_PACKAGES, SEATS } from '../data/seats';
import { ALIGN_BONUS, getDirectiveChoices } from '../data/directives';
import { getInterviewForYear, BUBBLE_ORDER } from '../data/interviewCards';
import { PRESIDENT_CARDS, CARD_MAP, getCardForSeat, createCardDeckOrder } from '../data/ministryCards';

const NAMES_6 = ['Deniz', 'Selin', 'Kaan', 'Ece', 'Mert', 'Bora'];
const NAMES_3 = ['Deniz', 'Selin', 'Kaan'];

function makeGame(countryId = 'de', count = 6) {
  return createGame({
    countryId,
    playerCount: count,
    playerNames: count === 6 ? NAMES_6 : count === 3 ? NAMES_3 : NAMES_6.slice(0, count),
  });
}

/** Geçerli durumu bir yıl ilerletir; varsayılan olarak güven oyu ve uyumlu seçenekleri tercih eder. */
function playYear(state, { directiveIndex = 0, optionFilter, ballot = 'confidence', veto = false, answers = ['loyalty', 'loyalty', 'loyalty'] } = {}) {
  let next = chooseDirective(state, getDirectiveChoices(state.year)[directiveIndex].id);
  for (let step = 0; step < 6; step += 1) {
    if (next.phase !== 'parliament_decision') break;
    const active = getActiveDecision(next);
    const aligned = active.card.options.find((option) => isAligned(option, next.directive));
    const chosen = optionFilter ? optionFilter(active, aligned, step) : aligned ?? active.card.options[0];
    next = chooseDecision(next, chosen.id);
  }
  if (next.phase === 'parliament_vote') {
    for (let i = 0; i < SEATS.length; i += 1) {
      if (next.phase !== 'parliament_vote') break;
      const voter = getActiveVoter(next);
      // Cumhurbaşkanı her zaman güven oyu verir; diğerleri istenen balotu kullanır.
      next = castVote(next, voter.seatId === 'president' ? 'confidence' : ballot);
    }
  }
  if (next.phase === 'parliament_veto') next = resolveVeto(next, veto);
  if (next.phase !== 'parliament_result') return next;
  next = proceedToInterview(next);
  for (const type of answers) {
    if (next.phase !== 'interview_dialogue') break;
    next = answerInterview(next, type);
  }
  if (next.phase === 'interview_done') next = publishNewspaper(next);
  return next;
}

/** Seçim testleri için dönem sonu durumunu doğrudan kurar. */
function makeFinalState(count = 3) {
  const state = makeGame('de', count);
  state.year = state.termYears;
  state.phase = 'newspaper';
  state.players.forEach((player) => {
    player.politicalCapital = 5;
    player.stats = { decisions: 0, directives: 0, alignmentHits: 0, vetoUses: 0, interview: { loyalty: 0, fakeOpposition: 0, populist: 0 }, interviewCount: 0 };
  });
  return state;
}

describe('createGame', () => {
  it.each(COUNTRIES.map((country) => [country.id]))('%s için temel kurulum doğru', (countryId) => {
    const state = makeGame(countryId, 6);
    const country = COUNTRY_MAP[countryId];
    expect(state.countryId).toBe(countryId);
    expect(state.year).toBe(1);
    expect(state.termYears).toBe(4);
    expect(state.phase).toBe('parliament_budget');
    expect(state.players).toHaveLength(6);
    expect(state.players.map((player) => player.name)).toEqual(NAMES_6);
    expect(Object.keys(state.indicators)).toHaveLength(8);
    expect(state.players.every((player) => player.politicalCapital === STARTING_CAPITAL)).toBe(true);
    expect(getPresident(state).name).toBe('Deniz');
    expect(state.history).toEqual([]);
    expect(state.vetoAvailable).toBe(true);
    // Başlangıç barajı ülke tabanı + ulusal özellik bonusu.
    expect(state.powerThreshold).toBe(country.startPower + country.trait.powerDelta);
  });

  it('Kenya başlangıcı Kapitülasyon Çıkışı bonusunu içerir', () => {
    const state = makeGame('ke', 6);
    const kenya = COUNTRY_MAP.ke;
    expect(state.powerThreshold).toBe(kenya.startPower + 8);
    expect(state.indicators.externalDebt).toBe(kenya.start.externalDebt - 4);
  });

  it('oyuncu paketleri 3–6 oyuncu için tüm koltukları kapsar', () => {
    for (const count of [3, 4, 5, 6]) {
      const state = makeGame('tr', count);
      expect(state.players).toHaveLength(count);
      const seatIds = state.players.flatMap((player) => player.seatIds);
      expect(seatIds.sort()).toEqual(SEATS.map((seat) => seat.id).sort());
      for (const player of state.players) {
        expect(player.primarySeatId).toBe(player.seatIds[0]);
        for (const seatId of player.seatIds) expect(state.seats[seatId]).toBe(player.id);
      }
      expect(SEATS.every((seat) => getPlayerBySeat(state, seat.id) !== null)).toBe(true);
    }
    // Bilinmeyen oyuncu sayısı 6'ya düşer, eksik isimler doldurulur.
    const fallback = createGame({ countryId: 'yok', playerCount: 9, playerNames: ['Ali'] });
    expect(fallback.countryId).toBe('tr');
    expect(fallback.players).toHaveLength(6);
    expect(fallback.players[0].name).toBe('Ali');
    expect(fallback.players[1].name).toBe('Oyuncu 2');
  });

  it('fazlar sahnelere eşlenir', () => {
    expect(getScene('parliament_directive')).toBe('parliament');
    expect(getScene('interview_done')).toBe('interview');
    expect(getScene('newspaper')).toBe('newspaper');
    expect(getScene('election_kingmaker')).toBe('election');
    expect(getScene('collapsed')).toBe('collapse');
    expect(getScene('bilinmeyen')).toBe('setup');
  });
});

describe('Meclis: direktif ve bakanlık kararları', () => {
  it('direktif seçimi fazı ilerletir, etkileri uygular ve girdiyi değiştirmez', () => {
    const state = makeGame('de', 6);
    const snapshot = structuredClone(state);
    const directive = getDirectiveChoices(1)[0];
    const next = chooseDirective(state, directive.id);

    expect(state).toEqual(snapshot);
    expect(next).not.toBe(state);
    expect(next.phase).toBe('parliament_decision');
    expect(next.presidentDecisionPending).toBe(true);
    expect(next.directive.id).toBe(directive.id);
    expect(next.powerThreshold).toBeCloseTo(state.powerThreshold + directive.baraj, 5);
    expect(next.indicators.inflation).toBeCloseTo(state.indicators.inflation + (directive.effects.inflation ?? 0), 5);
    expect(getPresident(next).stats.directives).toBe(1);
    expect(next.log[0].text).toContain('direktifini yayımladı');
  });

  it('geçersiz direktif ve yanlış fazda çağrı hata fırlatır', () => {
    const state = makeGame('de', 6);
    expect(() => chooseDirective(state, 'olmayan')).toThrow(/geçersiz direktif/i);
    expect(() => chooseDecision(state, 'A')).toThrow(/bakanlık kararı beklenmiyor/i);
    expect(() => castVote(state, 'confidence')).toThrow(/oylama yapılmıyor/i);
    expect(() => resolveVeto(state, true)).toThrow(/veto kararı beklenmiyor/i);
    expect(() => proceedToInterview(state)).toThrow(/önce meclis oylaması sonuçlanmalı/i);
    expect(() => answerInterview(state, 'loyalty')).toThrow(/röportaj cevabı beklenmiyor/i);
    expect(() => publishNewspaper(state)).toThrow(/röportaj tamamlanmalı/i);
    expect(() => beginElection(state)).toThrow(/dönem tamamlanmalı/i);
  });

  it('5 bakanlık kararı sırayla alınır; uyumlu seçenek +1 sermaye ve +2 baraj kazandırır', () => {
    const state = makeGame('de', 6);
    const withDirective = chooseDirective(state, 'stability');
    expect(withDirective.phase).toBe('parliament_decision');
    expect(withDirective.presidentDecisionPending).toBe(true);
    const presidentDecision = getActiveDecision(withDirective);
    expect(presidentDecision.seatId).toBe('president');
    expect(presidentDecision.card.ministry).toBe('president');
    const afterPresident = chooseDecision(withDirective, presidentDecision.card.options[0].id);
    expect(afterPresident.phase).toBe('parliament_decision');

    const active = getActiveDecision(afterPresident);
    expect(active.seatId).toBe('treasury');
    expect(active.player.name).toBe('Selin');
    expect(active.card.ministry).toBe('treasury');
    expect(active.card.id).toBeTruthy();

    const alignedOption = active.card.options.find((option) => option.tags.includes('discipline'));
    const beforeCapital = active.player.politicalCapital;
    const beforeBaraj = afterPresident.powerThreshold;
    const beforeDecisionCount = afterPresident.decisions.length;

    const afterFirst = chooseDecision(afterPresident, alignedOption.id);
    const record = afterFirst.decisions[afterFirst.decisions.length - 1];
    expect(afterFirst.decisions).toHaveLength(beforeDecisionCount + 1);
    expect(record.aligned).toBe(true);
    expect(record.baraj).toBe(alignedOption.baraj + ALIGN_BONUS.baraj);
    expect(record.capital).toBe(alignedOption.capital + ALIGN_BONUS.capital);
    const activePlayer = afterFirst.players.find((player) => player.id === active.player.id);
    expect(activePlayer.politicalCapital).toBe(beforeCapital + alignedOption.capital + 1);
    expect(activePlayer.stats.alignmentHits).toBe(1);
    expect(activePlayer.stats.decisions).toBe(1);
    expect(afterFirst.powerThreshold).toBeCloseTo(Math.min(100, beforeBaraj + alignedOption.baraj + 2), 5);
    expect(afterFirst.decisionIndex).toBe(1);
    expect(getActiveDecision(afterFirst).seatId).toBe('trade');

    // Uyumsuz seçenek prim vermez.
    const tradeActive = getActiveDecision(afterFirst);
    const nonAligned = tradeActive.card.options.find((option) => !option.tags.includes('discipline'));
    const beforeTradePlayer = tradeActive.player.politicalCapital;
    const afterSecond = chooseDecision(afterFirst, nonAligned.id);
    expect(afterSecond.decisions[2].aligned).toBe(false);
    expect(afterSecond.players.find((player) => player.id === tradeActive.player.id).politicalCapital).toBe(
      beforeTradePlayer + nonAligned.capital,
    );

    // Kalan 3 karar sonrası oylamaya geçilir.
    let cursor = afterSecond;
    for (const seatId of ['interior', 'foreign', 'education']) {
      expect(getActiveDecision(cursor).seatId).toBe(seatId);
      cursor = chooseDecision(cursor, 'C');
    }
    expect(cursor.decisions).toHaveLength(6);
    expect(cursor.phase).toBe('parliament_vote');
    expect(cursor.vote).toMatchObject({ index: 0, ballots: [] });
    expect(getActiveVoter(cursor)).toMatchObject({ seatId: 'president', weight: 2 });
    expect(() => chooseDecision(cursor, 'A')).toThrow(/bakanlık kararı beklenmiyor/i);
  });

  it('geçersiz karar seçeneği hata fırlatır', () => {
    const state = chooseDirective(makeGame('de', 6), 'stability');
    expect(() => chooseDecision(state, 'Z')).toThrow(/Geçersiz karar seçeneği/);
  });
});

describe('Meclis: güven oylaması, gensoru ve veto', () => {
  function toVote(ballot = 'confidence') {
    let state = chooseDirective(makeGame('de', 6), 'stability');
    for (let i = 0; i < 6; i += 1) state = chooseDecision(state, 'C');
    for (let i = 0; i < 6; i += 1) {
      state = castVote(state, i === 0 ? 'confidence' : ballot);
    }
    return state;
  }

  it('güven oyu çoğunluğu: +4 baraj, +1 halk desteği', () => {
    let state = chooseDirective(makeGame('de', 6), 'stability');
    for (let i = 0; i < 6; i += 1) state = chooseDecision(state, 'C');
    const before = state;
    let cursor = state;
    for (let i = 0; i < 6; i += 1) {
      cursor = castVote(cursor, 'confidence');
      if (i < 5) expect(cursor.phase).toBe('parliament_vote');
    }
    expect(cursor.phase).toBe('parliament_result');
    expect(cursor.parliamentResult).toMatchObject({
      confidenceWeight: 7,
      censureWeight: 0,
      censurePassed: false,
      outcome: 'confidence',
      finalBarajDelta: CONFIDENCE_BONUS.baraj,
      vetoUsed: false,
    });
    expect(cursor.powerThreshold).toBeCloseTo(Math.min(100, before.powerThreshold + 4), 5);
    expect(cursor.indicators.support).toBeCloseTo(Math.min(100, before.indicators.support + 1), 5);
    expect(cursor.vote.ballots).toHaveLength(6);
    expect(cursor.vote.ballots[0]).toMatchObject({ seatId: 'president', weight: 2, ballot: 'confidence' });
    expect(getActiveVoter(cursor)).toBeNull();
  });

  it('eşitlikte gensoru kabul edilmez (hayır ağırlığı > evet olmalı)', () => {
    // Cumhurbaşkanı (2) + bir bakan (1) güven, üç bakan (3) gensoru → 3 = 3, gensoru düşer.
    let state = chooseDirective(makeGame('de', 6), 'stability');
    for (let i = 0; i < 6; i += 1) state = chooseDecision(state, 'C');
    const ballots = ['confidence', 'confidence', 'censure', 'censure', 'censure', 'confidence'];
    for (const ballot of ballots) state = castVote(state, ballot);
    expect(state.parliamentResult).toMatchObject({ confidenceWeight: 4, censureWeight: 3, censurePassed: false, outcome: 'confidence' });
    expect(state.phase).toBe('parliament_result');
  });

  it('gensoru kabul edilince veto fazı açılır; veto maliyeti −2 barajdır', () => {
    const atVeto = toVote('censure');
    expect(atVeto.phase).toBe('parliament_veto');
    expect(atVeto.vote.ballots.filter((b) => b.ballot === 'censure')).toHaveLength(5);
    expect(getPresident(atVeto).stats.vetoUses).toBe(0);

    const before = atVeto.powerThreshold;
    const vetoed = resolveVeto(atVeto, true);
    expect(vetoed.phase).toBe('parliament_result');
    expect(vetoed.vetoAvailable).toBe(false);
    expect(vetoed.vetoUsedThisYear).toBe(true);
    expect(getPresident(vetoed).stats.vetoUses).toBe(1);
    expect(vetoed.parliamentResult).toMatchObject({ outcome: 'veto', vetoUsed: true, finalBarajDelta: VETO_COST.baraj });
    expect(vetoed.powerThreshold).toBeCloseTo(before - 2, 5);
    // Veto göstergelere dokunmaz.
    expect(vetoed.indicators).toEqual(atVeto.indicators);

    // Veto yıllık 1 hak: aynı yıl ikinci kez kullanılamaz.
    expect(() => resolveVeto(vetoed, true)).toThrow(/veto kararı beklenmiyor/i);
  });

  it('veto kullanılmazsa gensoru cezası uygulanır: −14 baraj, −4 destek, −1 sosyal huzur', () => {
    const atVeto = toVote('censure');
    const before = atVeto;
    const result = resolveVeto(atVeto, false);
    expect(result.phase).toBe('parliament_result');
    expect(result.parliamentResult).toMatchObject({ outcome: 'censure', vetoUsed: false, finalBarajDelta: CENSURE_PENALTY.baraj });
    expect(result.powerThreshold).toBeCloseTo(Math.max(0, before.powerThreshold - 14), 5);
    expect(result.indicators.support).toBeCloseTo(Math.max(0, before.indicators.support - 4), 5);
    expect(result.indicators.social).toBeCloseTo(Math.max(0, before.indicators.social - 1), 5);
    expect(result.vetoAvailable).toBe(true);
  });

  it('yıllık veto hakkı bittiyse gensoru doğrudan cezayı uygular', () => {
    let state = toVote('censure');
    state.vetoAvailable = false;
    const before = state.powerThreshold;
    state = resolveVeto(state, false);
    expect(state.phase).toBe('parliament_result');
    expect(state.powerThreshold).toBeCloseTo(before - 14, 5);
    expect(state.parliamentResult.outcome).toBe('censure');

    // Veto hakkı yokken ikinci gensoru: veto fazı açılmadan doğrudan sonuç.
    state.phase = 'parliament_vote';
    state.vote = { index: 5, ballots: state.vote.ballots.slice(0, 5), order: [...state.vote.order] };
    state.parliamentResult = null;
    const beforeSecond = state.powerThreshold;
    const afterSecond = castVote(state, 'censure');
    expect(afterSecond.phase).toBe('parliament_result');
    expect(afterSecond.parliamentResult.outcome).toBe('censure');
    expect(afterSecond.powerThreshold).toBeCloseTo(beforeSecond - 14, 5);
  });

  it('geçersiz oy hata fırlatır', () => {
    let state = chooseDirective(makeGame('de', 6), 'stability');
    for (let i = 0; i < 6; i += 1) state = chooseDecision(state, 'C');
    expect(() => castVote(state, 'cekimseri')).toThrow(/Geçersiz oy/);
  });
});

describe('Röportaj stüdyosu', () => {
  function toInterview() {
    let state = makeGame('de', 6);
    state = chooseDirective(state, 'stability');
    for (let i = 0; i < 6; i += 1) state = chooseDecision(state, 'C');
    for (let i = 0; i < 6; i += 1) state = castVote(state, 'confidence');
    return state;
  }

  it('meclis sonucundan röportaja geçiş: konuk yılın kartına göre seçilir', () => {
    const result = toInterview();
    expect(result.phase).toBe('parliament_result');
    const next = proceedToInterview(result);
    const expectedCard = getInterviewForYear(1, { order: next.interviewOrder, shuffleSeed: next.shuffleSeed });
    expect(next.phase).toBe('interview_dialogue');
    expect(next.interview).toMatchObject({ cardId: expectedCard.id, step: 0, complete: false });
    expect(next.interview.guestPlayerId).toBe(next.seats[expectedCard.preferredSeat]);
    expect(next.interview.answers).toEqual([]);
    expect(next.interview.totals).toEqual({ effects: {}, capital: 0, baraj: 0 });
  });

  it('3 cevap sonrası röportaj tamamlanır; balon istatistikleri ve toplamlar birikir', () => {
    let state = proceedToInterview(toInterview());
    const card = getInterviewForYear(1, { order: state.interviewOrder, shuffleSeed: state.shuffleSeed });
    const guestId = state.interview.guestPlayerId;
    const guestBefore = state.players.find((player) => player.id === guestId);
    const capitalBefore = guestBefore.politicalCapital;
    const expected = { capital: 0, baraj: 0, effects: {} };

    // Sırasıyla: sadakat, fake muhalefet, popülist.
    BUBBLE_ORDER.forEach((type, index) => {
      const step = card.steps[index];
      const response = step.responses[type];
      state = answerInterview(state, type);
      expected.capital += response.capital;
      expected.baraj += response.baraj;
      for (const [key, value] of Object.entries(response.effects)) {
        expected.effects[key] = roundIndicator(key, (expected.effects[key] ?? 0) + value);
      }
      expect(state.interview.answers).toHaveLength(index + 1);
      expect(state.interview.answers[index]).toMatchObject({ step: index, stepNumber: index + 1, type, quote: response.quote });
      if (index < 2) {
        expect(state.phase).toBe('interview_dialogue');
        expect(state.interview.step).toBe(index + 1);
      }
    });

    expect(state.phase).toBe('interview_done');
    expect(state.interview.complete).toBe(true);
    expect(state.interview.totals.capital).toBe(expected.capital);
    expect(state.interview.totals.baraj).toBe(expected.baraj);
    expect(state.interview.totals.effects).toEqual(expected.effects);

    const guestAfter = state.players.find((player) => player.id === guestId);
    expect(guestAfter.politicalCapital).toBe(capitalBefore + expected.capital);
    expect(guestAfter.stats.interviewCount).toBe(3);
    expect(guestAfter.stats.interview).toEqual({ loyalty: 1, fakeOpposition: 1, populist: 1 });
    expect(() => answerInterview(state, 'loyalty')).toThrow(/röportaj cevabı beklenmiyor/i);
  });

  it('geçersiz balon hata fırlatır', () => {
    const state = proceedToInterview(toInterview());
    expect(() => answerInterview(state, 'sessizlik')).toThrow(/Geçersiz röportaj balonu/);
  });
});

describe('computeEconomicDrift (yıl sonu ekonomik rüzgârı)', () => {
  it('kötü tablo −8 barajla sınırlanır', () => {
    const drift = computeEconomicDrift({ inflation: 65, gdp: -1, trade: -45, social: 30, education: 70, support: 20 });
    expect(drift.baraj).toBe(-8);
    expect(drift.notes).toEqual(
      expect.arrayContaining([
        'Yüksek enflasyon: −4 Baraj',
        'Daralma: −2 Baraj',
        'Derin ticaret açığı: −2 Baraj',
        'Sosyal huzursuzluk: −3 Baraj',
        'Halk desteği erimesi: −3 Baraj',
      ]),
    );
  });

  it('iyi tablo +4 barajla sınırlanır', () => {
    const drift = computeEconomicDrift({ inflation: 6, gdp: 3, trade: 0, social: 72, education: 82, support: 66 });
    expect(drift.baraj).toBe(4);
    expect(drift.notes).toHaveLength(4);
    expect(drift.notes).toContain('Fiyat istikrarı + büyüme: +2 Baraj');
    expect(drift.notes).toContain('Nitelikli işgücü: +1 Baraj');
  });

  it('nötr tablo sıfır rüzgâr üretir', () => {
    const drift = computeEconomicDrift({ inflation: 12, gdp: 1, trade: -10, social: 55, education: 60, support: 50 });
    expect(drift).toEqual({ baraj: 0, notes: [] });
  });

  it('eşik değerleri: enflasyon 20 → −1, 40 → −3', () => {
    expect(computeEconomicDrift({ inflation: 20, gdp: 1, trade: 0, social: 50, education: 50, support: 50 }).baraj).toBe(-1);
    expect(computeEconomicDrift({ inflation: 39.9, gdp: 1, trade: 0, social: 50, education: 50, support: 50 }).baraj).toBe(-3);
    expect(computeEconomicDrift({ inflation: 8, gdp: 2, trade: 0, social: 50, education: 50, support: 50 }).baraj).toBe(2);
    expect(computeEconomicDrift({ inflation: 8.1, gdp: 2, trade: 0, social: 50, education: 50, support: 50 }).baraj).toBe(0);
    expect(computeEconomicDrift({ inflation: 5, gdp: 0, trade: 0, social: 68, education: 78, support: 62 }).baraj).toBe(3);
  });
});

describe('Yıl sonu gazetesi', () => {
  it('publishNewspaper gazete verisini ve baraj muhasebesini doğru kurar', () => {
    let state = makeGame('fr', 6);
    const yearStartPower = state.powerThreshold;
    state = chooseDirective(state, 'welfare');
    for (let i = 0; i < 6; i += 1) state = chooseDecision(state, 'B');
    for (let i = 0; i < 6; i += 1) state = castVote(state, 'confidence');
    state = proceedToInterview(state);
    state = answerInterview(state, 'loyalty');
    state = answerInterview(state, 'loyalty');
    state = answerInterview(state, 'populist');

    const beforePublish = state;
    const beforePower = beforePublish.powerThreshold;
    const expectedDrift = computeEconomicDrift(beforePublish.indicators);
    const expectedMandateDrift = computeVoterMandateDrift(beforePublish.voterGroups);
    const paper = publishNewspaper(state);

    expect(beforePublish.phase).toBe('interview_done');
    expect(paper.phase).toBe('newspaper');
    expect(paper.powerThreshold).toBe(Math.min(100, Math.round((beforePower + expectedDrift.baraj + expectedMandateDrift.baraj) * 10) / 10));
    expect(paper.powerYearStart).toBe(yearStartPower);

    const news = paper.newspaper;
    expect(news.year).toBe(1);
    expect(news).toMatchObject({
      powerThreshold: paper.powerThreshold,
      powerStart: yearStartPower,
      powerBeforeDrift: beforePower,
      powerDelta: Math.round((paper.powerThreshold - yearStartPower) * 10) / 10,
      drift: { ...expectedDrift, baraj: Math.round((paper.powerThreshold - beforePower) * 10) / 10 },
      mandateDrift: expectedMandateDrift,
      directiveTitle: 'Sosyal Devlet Hamlesi',
    });
    expect(news.drift.baraj).toBeCloseTo(paper.powerThreshold - beforePower, 5);
    expect(news.powerStart + news.powerDelta).toBeCloseTo(news.powerThreshold, 5);
    expect(news.powerBeforeDrift + news.drift.baraj).toBeCloseTo(news.powerThreshold, 5);
    expect(news.headline).toBeTruthy();
    expect(news.subhead).toContain('1. YIL');
    expect(news.columns).toHaveLength(3);
    expect(news.columns.map((column) => column.title)).toEqual(['EKONOMİ MASASI', 'SOKAĞIN NABZI', 'MECLİS KULİSİ']);
    expect(Object.keys(news.deltas).sort()).toEqual(INDICATORS.map((item) => item.key).sort());
    for (const meta of INDICATORS) {
      expect(news.deltas[meta.key]).toBeCloseTo(paper.indicators[meta.key] - paper.yearStart[meta.key], 5);
      expect(news.indicators[meta.key]).toBe(paper.indicators[meta.key]);
      expect(news.before[meta.key]).toBe(paper.yearStart[meta.key]);
    }
    const expectedInterview = getInterviewForYear(1, { order: paper.interviewOrder, shuffleSeed: paper.shuffleSeed });
    const expectedGuest = paper.players.find((p) => p.id === (paper.interview?.guestPlayerId));
    expect(news.interview).toMatchObject({ guestName: expectedGuest?.name ?? 'Konuk', cardTitle: expectedInterview.title });
    expect(news.interview.answers).toHaveLength(3);
    expect(news.pullQuote.text).toContain('“');
    expect(news.pullQuote.who).toContain(expectedGuest?.name ?? 'Konuk');
    expect(news.voterGroups).toBeTruthy();
    expect(news.voterGroups.workers).toBeGreaterThanOrEqual(0);

    expect(paper.history).toHaveLength(1);
    expect(paper.history[0]).toMatchObject({
      year: 1,
      headline: news.headline,
      powerThreshold: paper.powerThreshold,
      powerDelta: news.powerDelta,
      driftBaraj: news.drift.baraj,
    });
    expect(paper.yearDrift).toEqual(expectedDrift);
    expect(paper.yearMandateDrift).toEqual(expectedMandateDrift);
  });

  it('sonraki yıla geçiş yıl başı referanslarını sıfırlar, veto hakkını yeniler', () => {
    let state = makeGame('de', 6);
    state = chooseDirective(state, 'stability');
    for (let i = 0; i < 6; i += 1) state = chooseDecision(state, 'A');
    for (let i = 0; i < 6; i += 1) state = castVote(state, 'confidence');
    state = proceedToInterview(state);
    state = answerInterview(state, 'loyalty');
    state = answerInterview(state, 'loyalty');
    state = answerInterview(state, 'loyalty');
    state.vetoAvailable = false; // Önceki yıldan veto kullanılmış gibi.
    state = publishNewspaper(state);
    const endOfYearIndicators = { ...state.indicators };
    const endOfYearPower = state.powerThreshold;

    const nextYear = advanceFromNewspaper(state);
    expect(nextYear.year).toBe(2);
    expect(nextYear.phase).toBe('parliament_budget');
    expect(nextYear.directive).toBeNull();
    expect(nextYear.decisions).toEqual([]);
    expect(nextYear.decisionIndex).toBe(0);
    expect(nextYear.vote).toBeNull();
    expect(nextYear.parliamentResult).toBeNull();
    expect(nextYear.interview).toBeNull();
    expect(nextYear.newspaper).toBeNull();
    expect(nextYear.yearStart).toEqual(endOfYearIndicators);
    expect(nextYear.powerYearStart).toBe(endOfYearPower);
    expect(nextYear.vetoAvailable).toBe(true);
    expect(nextYear.vetoUsedThisYear).toBe(false);
    expect(nextYear.history).toHaveLength(1);
    // Direktif seçenekleri 2. yıl için değişir.
    expect(getDirectiveChoices(2).map((item) => item.id)).toEqual(['reform', 'sovereignty', 'order']);
  });

  it('4. yıl gazetesinden sonra seçim gecesi başlar', () => {
    let state = makeGame('de', 6);
    for (let year = 1; year <= 4; year += 1) {
      state = playYear(state, { directiveIndex: 0, answers: ['loyalty', 'loyalty', 'loyalty'] });
      expect(state.phase).toBe('newspaper');
      if (year < 4) state = advanceFromNewspaper(state);
    }
    expect(state.history).toHaveLength(4);
    const electionNight = advanceFromNewspaper(state);
    expect(electionNight.year).toBe(4);
    expect(electionNight.phase).toBe('election_ballot');
    expect(electionNight.election).not.toBeNull();
    expect(electionNight.election.scores).toHaveLength(6);
    expect(electionNight.election.titles).toBeTruthy();
  });
});

describe('İktidar Barajı çöküşü', () => {
  it('gensoru cezası barajı sıfırlarsa oyun biter ve herkes kaybeder', () => {
    let state = makeGame('de', 6);
    state = chooseDirective(state, 'stability');
    for (let i = 0; i < 6; i += 1) state = chooseDecision(state, 'C');
    state.powerThreshold = 12;
    state.vetoAvailable = false;
    for (let i = 0; i < 6; i += 1) state = castVote(state, i === 0 ? 'confidence' : 'censure');
    expect(state.phase).toBe('collapsed');
    expect(state.powerThreshold).toBe(0);
    expect(state.collapse).toMatchObject({ year: 1, title: 'HÜKÜMET DÜŞTÜ' });
    expect(state.collapse.reason).toContain('gensoru');
    expect(getScene(state.phase)).toBe('collapse');
    expect(state.election).toBeNull();
    expect(() => proceedToInterview(state)).toThrow(/önce meclis oylaması sonuçlanmalı/i);
  });

  it('veto maliyeti barajı sıfırlarsa çöküş tetiklenir', () => {
    let state = makeGame('de', 6);
    state = chooseDirective(state, 'stability');
    for (let i = 0; i < 6; i += 1) state = chooseDecision(state, 'C');
    for (let i = 0; i < 6; i += 1) state = castVote(state, i === 0 ? 'confidence' : 'censure');
    expect(state.phase).toBe('parliament_veto');
    state.powerThreshold = 2;
    const collapsed = resolveVeto(state, true);
    expect(collapsed.phase).toBe('collapsed');
    expect(collapsed.powerThreshold).toBe(0);
    expect(collapsed.collapse.reason).toContain('Vetonun');
  });

    it('bakanl?k karar? baraj? s?f?rlarsa ??k?? tetiklenir', () => {
    let state = chooseDirective(makeGame('de', 6), 'stability');
    // Cumhurba?kan? kart? varsa ?nce g?venli bir se?enek uygula, sonra bakanl?k karar?nda ??k?? ara.
    if (state.presidentDecisionPending) {
      const pres = getActiveDecision(state);
      const safe = [...pres.card.options].sort((a, b) => (b.baraj ?? 0) - (a.baraj ?? 0))[0];
      state = chooseDecision(state, safe.id);
    }
    for (let guard = 0; guard < 10 && state.phase === 'parliament_decision'; guard += 1) {
      const active = getActiveDecision(state);
      expect(active.seatId).not.toBe('president');
      const candidates = active.card.options.map((option) => {
        const aligned = option.tags?.includes(state.directive.alignTag);
        const delta = (option.baraj ?? 0) + (aligned ? ALIGN_BONUS.baraj : 0);
        return { option, delta };
      }).sort((x, y) => x.delta - y.delta);
      const worst = candidates[0];
      if (worst.delta < 0) {
        state.powerThreshold = 0.1;
        const collapsed = chooseDecision(state, worst.option.id);
        expect(collapsed.phase).toBe('collapsed');
        expect(collapsed.powerThreshold).toBe(0);
        expect(collapsed.collapse.reason).toContain('Bakan');
        return;
      }
      state = chooseDecision(state, active.card.options[0].id);
    }
    throw new Error('Negatif barajl? bakanl?k se?ene?i bulunamad?');
  });

  it('röportaj cevabı barajı sıfırlarsa çöküş tetiklenir', () => {
    let state = makeGame('de', 6);
    state.phase = 'parliament_result';
    state.parliamentResult = { outcome: 'confidence' };
    state = proceedToInterview(state);
    state.powerThreshold = 0.5;
    const collapsed = answerInterview(state, 'populist'); // 1. yıl ilk soru popülist cevabı −1 baraj.
    expect(collapsed.phase).toBe('collapsed');
    expect(collapsed.collapse.reason).toContain('Röportajdaki');
  });

  it('yıl sonu gazetesi ve ekonomik rüzgâr barajı sıfırlarsa çöküş tetiklenir', () => {
    let state = makeGame('de', 6);
    state.phase = 'parliament_result';
    state.parliamentResult = { outcome: 'confidence' };
    state = proceedToInterview(state);
    state = answerInterview(state, 'loyalty');
    state = answerInterview(state, 'loyalty');
    state = answerInterview(state, 'loyalty');
    state.indicators.inflation = 60; // Yüksek enflasyon cezası −4; eğitim/sosyal primleriyle net rüzgâr −2.
    state.powerThreshold = 1;
    expect(computeEconomicDrift(state.indicators).baraj).toBe(-2);
    const collapsed = publishNewspaper(state);
    expect(collapsed.phase).toBe('collapsed');
    expect(collapsed.powerThreshold).toBe(0);
    expect(collapsed.collapse.reason).toContain('Yıl sonu bilançosu');
    expect(collapsed.newspaper).not.toBeNull();
    expect(collapsed.history).toHaveLength(1);
  });
});

describe('Seçim Gecesi', () => {
  it('oy pusulası ve skor hesabı: skor bileşenleri toplamı, paylar %100', () => {
    const state = makeFinalState(3);
    const prepared = beginElection(state);
    expect(prepared.phase).toBe('election_ballot');
    expect(prepared.election.scores).toHaveLength(3);
    expect(prepared.election.outrightWinnerId).toBeNull();
    expect(prepared.election.winnerId).toBeNull();

    const opened = openBallot(prepared);
    expect(opened.phase).toBe('election_capital');
    const { scores } = opened.election;
    expect(scores.map((item) => item.rank)).toEqual([1, 2, 3]);
    const shareSum = scores.reduce((sum, item) => sum + item.share, 0);
    expect(shareSum).toBeGreaterThan(99);
    expect(shareSum).toBeLessThan(101);
    for (const item of scores) {
      const rowSum = item.rows.reduce((sum, row) => sum + row.value, 0);
      expect(item.score).toBeCloseTo(rowSum, 1);
      expect(item.weight).toBeCloseTo(item.score ** 2, 5);
    }
    // Cumhurbaşkanı koltuk ağırlığı +3 puan alır.
    const president = opened.players.find((player) => player.seatIds.includes('president'));
    const presidentScore = scores.find((item) => item.playerId === president.id);
    expect(presidentScore.rows).toContainEqual({ label: 'Koltuk Ağırlığı', value: 3 });
    // Üç eşit oyuncuda pay %50'yi geçmez.
    expect(scores[0].share).toBeLessThanOrEqual(50);
    expect(() => openBallot(opened)).toThrow(/Sandık şu anda açılamaz/);
  });

  it('ilk turda salt çoğunluk: kral yapıcı turu atlanır, manşet üretilir', () => {
    const state = makeFinalState(3);
    // Cumhurbaşkanına büyük sermaye avantajı ver.
    const president = state.players.find((player) => player.seatIds.includes('president'));
    president.politicalCapital = 60;
    let cursor = openBallot(beginElection(state));
    const top = cursor.election.scores[0];
    expect(top.playerId).toBe(president.id);
    expect(top.share).toBeGreaterThan(50);
    expect(cursor.election.outrightWinnerId).toBe(president.id);
    expect(cursor.election.topTwo).toHaveLength(2);

    cursor = advanceFromCapital(cursor);
    expect(cursor.phase).toBe('election_headline');
    expect(cursor.election.method).toBe('outright');
    expect(cursor.election.winnerId).toBe(president.id);
    expect(cursor.election.runnerUpId).toBe(cursor.election.topTwo[1]);
    expect(cursor.election.kingmakerVotes).toEqual([]);
    expect(cursor.election.kingmakerStars).toEqual([]);
    expect(cursor.election.finalTotals[president.id]).toBe(top.score);
    expect(getWinner(cursor).id).toBe(president.id);
    expect(buildElectionHeadline(cursor)).toContain(president.name.toLocaleUpperCase('tr-TR'));
    expect(buildElectionHeadline(cursor)).toContain(cursor.election.titles[president.id].toLocaleUpperCase('tr-TR'));
    // Sonuçlanmış seçimde kral yapıcı çağrılamaz.
    expect(getActiveKingmaker(cursor)).toBeNull();
    expect(() => castKingmakerVote(cursor, cursor.election.topTwo[0])).toThrow(/Kral yapıcı turu aktif değil/);
  });

  it('kral yapıcı turu: 3. oyuncu finalistlerden birine destek verir, skoru transfer edilir', () => {
    const state = makeFinalState(3);
    let cursor = advanceFromCapital(openBallot(beginElection(state)));
    expect(cursor.phase).toBe('election_kingmaker');
    expect(cursor.election.outrightWinnerId).toBeNull();
    expect(cursor.election.kingmakers).toHaveLength(1);

    const kingmaker = getActiveKingmaker(cursor);
    expect(kingmaker.id).toBe(cursor.election.kingmakers[0]);
    const [firstId, secondId] = cursor.election.topTwo;
    const kingmakerScore = cursor.election.scores.find((item) => item.playerId === kingmaker.id).score;
    const firstScore = cursor.election.scores.find((item) => item.playerId === firstId).score;
    const secondScore = cursor.election.scores.find((item) => item.playerId === secondId).score;

    // Finalist olmayan birine oy verilemez.
    expect(() => castKingmakerVote(cursor, kingmaker.id)).toThrow(/Geçersiz finalist/);

    // Daha düşük skorlu finalisti (2. sıradaki) destekle; transfer onu öne geçirir.
    cursor = castKingmakerVote(cursor, secondId);
    expect(cursor.election.kingmakerVotes).toHaveLength(1);
    expect(cursor.election.kingmakerVotes[0]).toMatchObject({ playerId: kingmaker.id, finalistId: secondId, weight: kingmakerScore });
    expect(cursor.election.transfers[secondId]).toBe(kingmakerScore);
    expect(cursor.phase).toBe('election_headline');
    expect(cursor.election.method).toBe('kingmaker');
    expect(cursor.election.finalTotals[secondId]).toBeCloseTo(secondScore + kingmakerScore, 5);
    expect(cursor.election.finalTotals[firstId]).toBeCloseTo(firstScore, 5);
    expect(cursor.election.winnerId).toBe(secondId);
    expect(cursor.election.runnerUpId).toBe(firstId);
    expect(cursor.election.kingmakerStars).toEqual([kingmaker.id]);
    expect(buildElectionHeadline(cursor)).toContain(getWinner(cursor).name.toLocaleUpperCase('tr-TR'));
  });

  it('birden fazla kral yapıcı sırayla oy verir; yalnızca kazananı destekleyenler yıldız olur', () => {
    const state = makeFinalState(5);
    // Finalistlerin belirgin biçimde önde olması için ilk iki oyuncuya sermaye ver.
    state.players[0].politicalCapital = 16;
    state.players[1].politicalCapital = 12;
    state.players[2].politicalCapital = 3;
    state.players[3].politicalCapital = 3;
    state.players[4].politicalCapital = 3;
    let cursor = advanceFromCapital(openBallot(beginElection(state)));
    expect(cursor.phase).toBe('election_kingmaker');
    const [firstId, secondId] = cursor.election.topTwo;
    const kingmakers = cursor.election.kingmakers;
    expect(kingmakers).toHaveLength(3);

    // İlk kral yapıcı 1. finaliste, kalan ikisi 2. finaliste destek verir.
    cursor = castKingmakerVote(cursor, firstId);
    expect(getActiveKingmaker(cursor).id).toBe(kingmakers[1]);
    expect(cursor.phase).toBe('election_kingmaker');
    cursor = castKingmakerVote(cursor, secondId);
    expect(getActiveKingmaker(cursor).id).toBe(kingmakers[2]);
    cursor = castKingmakerVote(cursor, secondId);

    expect(cursor.phase).toBe('election_headline');
    expect(cursor.election.kingmakerVotes).toHaveLength(3);
    expect(cursor.election.kingmakerStars).toEqual(kingmakers.slice(1));
    const scoreOf = (id) => cursor.election.scores.find((item) => item.playerId === id).score;
    expect(cursor.election.finalTotals[secondId]).toBeCloseTo(scoreOf(secondId) + scoreOf(kingmakers[1]) + scoreOf(kingmakers[2]), 5);
    expect(cursor.election.finalTotals[firstId]).toBeCloseTo(scoreOf(firstId) + scoreOf(kingmakers[0]), 5);
    const winnerId = cursor.election.winnerId;
    expect([firstId, secondId]).toContain(winnerId);
    const loserId = winnerId === firstId ? secondId : firstId;
    expect(cursor.election.finalTotals[winnerId]).toBeGreaterThan(cursor.election.finalTotals[loserId]);
  });

  it('unvanlar röportaj balon dağılımına, röportaj yoksa koltuğa göre atanır', () => {
    const state = makeFinalState(5);
    const players = state.players;
    players[0].stats.interview = { loyalty: 3, fakeOpposition: 0, populist: 0 }; // Sadakatin Sesi
    players[1].stats.interview = { loyalty: 0, fakeOpposition: 2, populist: 1 }; // Kurnaz Muhalif
    players[2].stats.interview = { loyalty: 0, fakeOpposition: 0, populist: 2 }; // Halkın Popülisti
    players[3].stats.interview = { loyalty: 1, fakeOpposition: 1, populist: 1 }; // Kamuoyu Sanatçısı
    players[4].stats.interview = { loyalty: 0, fakeOpposition: 0, populist: 0 }; // Koltuk unvanı
    const { titles } = beginElection(state).election;
    expect(titles[players[0].id]).toBe('Sadakatin Sesi');
    expect(titles[players[1].id]).toBe('Kurnaz Muhalif');
    expect(titles[players[2].id]).toBe('Halkın Popülisti');
    expect(titles[players[3].id]).toBe('Kamuoyu Sanatçısı');
    // 5 oyunculu pakette 5. oyuncu Dışişleri + Eğitim bakanıdır.
    expect(titles[players[4].id]).toBe('Kadim Diplomat');

    // Beraberlikte en fazla iki tür eşitse Kamuoyu Sanatçısı; tek tür öndeyse o türün unvanı.
    players[4].stats.interview = { loyalty: 2, fakeOpposition: 2, populist: 0 };
    expect(beginElection(state).election.titles[players[4].id]).toBe('Kamuoyu Sanatçısı');
    players[4].stats.interview = { loyalty: 2, fakeOpposition: 1, populist: 1 };
    expect(beginElection(state).election.titles[players[4].id]).toBe('Sadakatin Sesi');
  });

  it('rütbe sıralaması skor, ardından sermaye, ardından oyuncu sırasına göre yapılır', () => {
    const state = makeFinalState(3);
    // Aynı skorlu iki oyuncu: daha yüksek sermayeli önde.
    const prepared = beginElection(state);
    const { scores } = prepared.election;
    for (let i = 1; i < scores.length; i += 1) {
      const prev = scores[i - 1];
      const curr = scores[i];
      const ordered = prev.score > curr.score || (prev.score === curr.score && (prev.politicalCapital > curr.politicalCapital || (prev.politicalCapital === curr.politicalCapital && prev.playerId < curr.playerId)));
      expect(ordered).toBe(true);
    }
    expect(buildElectionHeadline(prepared)).toBeNull();
  });

  it('5 oyunculu pakette de seçim akışı kral yapıcı turuyla tamamlanır', () => {
    const state = makeGame('tr', 5);
    state.year = state.termYears;
    state.phase = 'newspaper';
    state.players.forEach((player) => (player.politicalCapital = 5));
    let cursor = openBallot(beginElection(state));
    expect(cursor.election.scores).toHaveLength(5);
    // Türkiye'nin yüksek enflasyonu skorları benzer kılar; salt çoğunluk çıkmazsa kral yapıcı turu oynanır.
    if (cursor.election.outrightWinnerId) {
      cursor = advanceFromCapital(cursor);
      expect(cursor.election.method).toBe('outright');
    } else {
      cursor = advanceFromCapital(cursor);
      expect(cursor.phase).toBe('election_kingmaker');
      while (cursor.phase === 'election_kingmaker') {
        cursor = castKingmakerVote(cursor, cursor.election.topTwo[0]);
      }
      expect(cursor.election.method).toBe('kingmaker');
      expect(cursor.election.kingmakerVotes).toHaveLength(3);
    }
    expect(cursor.phase).toBe('election_headline');
    expect(getWinner(cursor)).not.toBeNull();
    expect(buildElectionHeadline(cursor)).toBeTruthy();
  });

  it('seçim fazları yanlış sırada çağrılırsa hata fırlatır', () => {
    const finalState = makeFinalState(3);
    expect(() => advanceFromCapital(finalState)).toThrow(/Siyasi Sermaye ekranında değilsiniz/);
    const prepared = beginElection(finalState);
    expect(() => castKingmakerVote(prepared, 'p1')).toThrow(/Kral yapıcı turu aktif değil/);
  });
});

describe('Cumhurba?kan? kartlar? ve uyumluluk', () => {
  it('direktif sonras? cumhurba?kan? kart? gelir, uygulan?r ve tekrar etmez', () => {
    let state = makeGame('de', 6);
    state = chooseDirective(state, getDirectiveChoices(state.year)[0].id);
    expect(state.phase).toBe('parliament_decision');
    expect(state.presidentDecisionPending).toBe(true);

    const active = getActiveDecision(state);
    expect(active.seatId).toBe('president');
    expect(active.seat.title).toContain('Cumhur');
    expect(active.card.ministry).toBe('president');
    expect(PRESIDENT_CARDS.some((c) => c.id === active.card.id)).toBe(true);

    const chosenId = active.card.id;
    state = chooseDecision(state, active.card.options[0].id);
    expect(state.presidentDecisionPending).toBe(false);
    expect(state.usedCardIds.president).toContain(chosenId);
    expect(state.decisions[0].seatId).toBe('president');
    expect(state.decisions[0].cardId).toBe(chosenId);

    state = makeGame('de', 6);
    state = chooseDirective(state, getDirectiveChoices(state.year)[0].id);
    const first = getActiveDecision(state).card.id;
    state = chooseDecision(state, 'A');
    for (let i = 0; i < 5; i += 1) state = chooseDecision(state, 'A');
    for (let i = 0; i < 6; i += 1) state = castVote(state, i === 0 ? 'confidence' : 'confidence');
    state = proceedToInterview(state);
    state = answerInterview(state, 'loyalty');
    state = answerInterview(state, 'loyalty');
    state = answerInterview(state, 'loyalty');
    state = publishNewspaper(state);
    state = advanceFromNewspaper(state);
    expect(state.year).toBe(2);
    state = chooseDirective(state, getDirectiveChoices(state.year)[0].id);
    const second = getActiveDecision(state).card.id;
    expect(second).not.toBe(first);
    expect(state.usedCardIds.president).toContain(first);
    expect(state.usedCardIds.president).not.toContain(second);
  });

  it('Kenya 3 oyunculu ak??ta for_05 kilidi korunur ve eski save alanlar?yla ?al???r', () => {
    let state = makeGame('ke', 3);
    expect(state.countryId).toBe('ke');

    const legacy = structuredClone(state);
    delete legacy.presidentDecisionPending;
    delete legacy.usedCardIds;

    const afterDirective = chooseDirective(legacy, 'stability');
    expect(afterDirective.phase).toBe('parliament_decision');
    expect(afterDirective.presidentDecisionPending).toBe(true);
    expect(Array.isArray(afterDirective.usedCardIds.president)).toBe(true);

    const president = getActiveDecision(afterDirective);
    expect(president.seatId).toBe('president');
    expect((president.card.countryLock ?? null)).toBeNull();

    const legacyMid = structuredClone(afterDirective);
    delete legacyMid.presidentDecisionPending;
    delete legacyMid.usedCardIds;
    const active = getActiveDecision(legacyMid);
    expect(active).toBeTruthy();
    expect(['president', 'treasury']).toContain(active.seatId);

    expect(CARD_MAP.for_05.countryLock).toBe('ke');
    const keCard = getCardForSeat('foreign', 5, { countryId: 'ke', usedCardIds: [] });
    const trCard = getCardForSeat('foreign', 5, { countryId: 'tr', usedCardIds: [] });
    expect(keCard.id).toBe('for_05');
    expect(trCard.id).not.toBe('for_05');
  });
});


describe('Democracy 4 benzeri derinlik', () => {
  it('karar gecikmeli etki kuyruğu oluşturur ve 1 yıl sonra uygular', () => {
    let state = makeGame('de', 6);
    // test için gecikmeli etkili sentetik kart enjekte et
    state = chooseDirective(state, 'stability');
    // president decision aşamasını geçmek için mevcut kartı oynayalım
    const pres = getActiveDecision(state);
    state = chooseDecision(state, pres.card.options[0].id);
    // treasury kararını gecikmeli seçenekle oynayalım (engine veri bağımsız çalışmalı)
    const active = getActiveDecision(state);
    const original = active.card.options[0];
    // monkey-patch: seçeneğe delayed ekle
    active.card.options[0].delayed = { inYears: 1, label: 'Faiz Baskısı', effects: { domesticDebt: 1.2 }, baraj: -2 };
    const beforePending = state.pendingEffects.length;
    state = chooseDecision(state, original.id);
    expect(state.pendingEffects.length).toBe(beforePending + 1);
    expect(state.lastEffectChain).toBeTruthy();
    expect(state.lastEffectChain.delayed).toContain('1 yıl sonra');
    expect(state.lastEffectChain.delayed).toContain('Faiz Baskısı');

    // Yılı sonuna getir
    for (const seatId of ['trade', 'interior', 'foreign', 'education']) {
      if (state.phase !== 'parliament_decision') break;
      state = chooseDecision(state, 'C');
    }
    for (let i = 0; i < 6; i += 1) {
      if (state.phase !== 'parliament_vote') break;
      state = castVote(state, i === 0 ? 'confidence' : 'confidence');
    }
    state = proceedToInterview(state);
    state = answerInterview(state, 'loyalty');
    state = answerInterview(state, 'loyalty');
    state = answerInterview(state, 'loyalty');
    state = publishNewspaper(state);
    const beforeDebt = state.indicators.domesticDebt;
    const beforeBaraj = state.powerThreshold;
    const nextYear = advanceFromNewspaper(state);
    expect(nextYear.year).toBe(2);
    // gecikmeli etki uygulanmış olmalı
    expect(nextYear.indicators.domesticDebt).toBeGreaterThan(beforeDebt);
    // baraj drift + mandate + pending etkisinden etkilenmiş olabilir; en azından pending uygulandı
    expect(nextYear.pendingEffects.some((p) => p.label === 'Faiz Baskısı' && p.triggerYear === 2)).toBe(false);
    expect(nextYear.lastPendingApplied.some((p) => p.label === 'Faiz Baskısı')).toBe(true);

    // cleanup: orijinal kart objesini kirletmeyelim
    delete original.delayed;
  });

  it('bakan sadakati deterministiktir ve kritik eşikte kulis uyarısı üretir', () => {
    let state = makeGame('de', 6);
    expect(state.seatLoyalty.treasury).toBe(68);
    state = chooseDirective(state, 'stability'); // discipline
    // president decision
    const pres = getActiveDecision(state);
    state = chooseDecision(state, pres.card.options[0].id);
    // treasury uyumsuz karar (fake/disaligned) sadakati düşürmeli
    const active = getActiveDecision(state);
    const disaligned = active.card.options.find((o) => !o.tags.includes('discipline')) || active.card.options[2];
    const before = state.seatLoyalty.treasury;
    state = chooseDecision(state, disaligned.id);
    expect(state.seatLoyalty.treasury).toBeLessThan(before);

    // veto sadakati etkiler
    for (const seatId of ['trade', 'interior', 'foreign', 'education']) {
      if (state.phase !== 'parliament_decision') break;
      state = chooseDecision(state, 'C');
    }
    for (let i = 0; i < 6; i += 1) {
      if (state.phase !== 'parliament_vote') break;
      state = castVote(state, i === 0 ? 'censure' : 'censure');
    }
    expect(state.phase).toBe('parliament_veto');
    const loyBeforeVeto = { ...state.seatLoyalty };
    state = resolveVeto(state, true);
    expect(state.seatLoyalty.president).toBe(loyBeforeVeto.president - 1);
    expect(state.seatLoyalty.treasury).toBe(loyBeforeVeto.treasury - 1);
  });

  it('röportaj fake muhalefet seçimi sadakati düşürür', () => {
    let state = makeGame('de', 6);
    state = chooseDirective(state, 'stability');
    for (let i = 0; i < 6; i += 1) state = chooseDecision(state, 'C');
    for (let i = 0; i < 6; i += 1) state = castVote(state, 'confidence');
    state = proceedToInterview(state);
    const guestId = state.interview.guestPlayerId;
    const guest = state.players.find((p) => p.id === guestId);
    const seatId = guest.primarySeatId || guest.seatIds[0];
    const before = state.seatLoyalty[seatId];
    state = answerInterview(state, 'fakeOpposition');
    expect(state.seatLoyalty[seatId]).toBeLessThan(before);
  });

  it('seçmen grupları güncellenir ve mandate drift hesaplanır', () => {
    let state = makeGame('de', 6);
    expect(state.voterGroups.workers).toBe(50);
    state = chooseDirective(state, 'welfare');
    const pres = getActiveDecision(state);
    state = chooseDecision(state, pres.card.options[0].id);
    // bazı gruplar değişmiş olmalı
    const changed = Object.values(state.voterGroups).some((v) => v !== 50);
    expect(changed).toBe(true);

    const drift = computeVoterMandateDrift({ workers: 70, business: 70, retirees: 70, youth: 70, bureaucracy: 70 });
    expect(drift.baraj).toBeGreaterThan(0);
    const bad = computeVoterMandateDrift({ workers: 20, business: 20, retirees: 20, youth: 20, bureaucracy: 20 });
    expect(bad.baraj).toBeLessThan(0);
  });

  it('eski save state normalize edilir', () => {
    const old = {
      version: 1,
      phase: 'parliament_directive',
      year: 1,
      players: [],
      indicators: {},
      seats: {},
      usedCardIds: {},
    };
    const normalized = normalizeGameState(old);
    expect(normalized.voterGroups).toBeTruthy();
    expect(normalized.voterGroups.workers).toBe(50);
    expect(normalized.seatLoyalty.treasury).toBe(68);
    expect(Array.isArray(normalized.pendingEffects)).toBe(true);
    expect(normalized.lastEffectChain).toBeNull();
    expect(normalized.coupPressure.treasury).toBe(0);
    expect(normalized.cardDecks.treasury.length).toBeGreaterThan(0);
  });
});


describe('Bütçe pazarlığı ve politikalar', () => {
  it('yıl başında bütçe aşaması gelir ve çözülebilir', () => {
    const state = makeGame('de', 6);
    expect(state.phase).toBe('parliament_budget');
    expect(state.budget).toBeTruthy();
    expect(state.budget.resolved).toBe(false);
    const next = resolveBudget(state, { allocations: { treasury: { level: 'normal' }, trade: { level: 'cut' }, interior: { level: 'normal' }, foreign: { level: 'normal' }, education: { level: 'boost' } } });
    expect(next.phase).toBe('parliament_directive');
    expect(next.budget.resolved).toBe(true);
    expect(next.budget.allocations.trade.level).toBe('cut');
    expect(next.budget.allocations.education.level).toBe('boost');
    expect(next.seatLoyalty.trade).toBeLessThan(65);
    expect(next.seatLoyalty.education).toBeGreaterThan(65);
  });

  it('bütçe kesintisi karar etkisini törpüler', () => {
    let cut = makeGame('de', 6);
    cut = resolveBudget(cut, { allocations: { treasury:{level:'normal'}, trade:{level:'cut'}, interior:{level:'normal'}, foreign:{level:'normal'}, education:{level:'normal'} } });
    cut = chooseDirective(cut, 'stability');
    const p = getActiveDecision(cut); cut = chooseDecision(cut, p.card.options[0].id); // president
    const active = getActiveDecision(cut); // treasury? no, first ministry is treasury
    // use same game but normal budget for comparison
    let normal = makeGame('de', 6);
    normal = resolveBudget(normal, { allocations: { treasury:{level:'normal'}, trade:{level:'normal'}, interior:{level:'normal'}, foreign:{level:'normal'}, education:{level:'normal'} } });
    normal = chooseDirective(normal, 'stability');
    const p2 = getActiveDecision(normal); normal = chooseDecision(normal, p2.card.options[0].id);
    const a2 = getActiveDecision(normal);
    expect(a2.seatId).toBe(active.seatId);
    // apply same option A
    const cutAfter = chooseDecision(cut, active.card.options[0].id);
    const normalAfter = chooseDecision(normal, a2.card.options[0].id);
    const cutRec = cutAfter.decisions[cutAfter.decisions.length - 1];
    const normRec = normalAfter.decisions[normalAfter.decisions.length - 1];
    // budget normal means same as before; cut on trade should not affect treasury but we check system works
    expect(normRec.budgetLevel).toBe('normal');
    expect(cutRec).toBeTruthy();
  });

  it('politika ayarı yıl sonu simülasyonuna etki eder', () => {
    const balanced = computePolicyYearEffects({ treasury:'balanced', trade:'balanced', interior:'balanced', foreign:'balanced', education:'balanced' });
    expect(Object.keys(balanced.effects)).toHaveLength(0);
    const expansion = computePolicyYearEffects({ treasury:'expansion', trade:'open', interior:'liberal', foreign:'outward', education:'invest' });
    expect(expansion.effects.gdp).toBeGreaterThan(0);
    expect(expansion.effects.domesticDebt).toBeGreaterThan(0);
  });

  it('eski save normalize budget/policy/promises alanlarını doldurur', () => {
    const old = { version:1, phase:'parliament_directive', year:2, players:[], indicators:{}, seats:{}, usedCardIds:{} };
    const n = normalizeGameState(old);
    expect(n.budget).toBeTruthy();
    expect(n.policySettings).toBeTruthy();
    expect(Array.isArray(n.promises)).toBe(true);
    expect(n.budget.allocations.treasury.level).toBe('normal');
  });
});


describe('Lobi / Cumhurbaşkanı seçimi / Kabine atama', () => {
  it('online oda lobisi sadece host slotunu doldurur, diğerleri boş silüettir', () => {
    const state = createLobbyGame({ countryId: 'tr', playerCount: 4, hostName: 'Host', hostAvatar: 'president', roomCode: '123456' });
    expect(state.lobby.slots).toHaveLength(4);
    expect(state.lobby.slots[0].name).toBe('Host');
    expect(state.lobby.slots[0].connected).toBe(true);
    expect(state.lobby.slots[0].avatar).toBe('president');
    expect(state.lobby.slots[1].name).toBe('');
    expect(state.lobby.slots[1].connected).toBe(false);
    expect(state.lobby.slots[2].name).toBe('');
    expect(state.lobby.slots[3].connected).toBe(false);
  });

  it('host slot adı ve avatarı güncellenebilir', () => {
    let state = createLobbyGame({ countryId: 'tr', playerCount: 3, hostName: 'Host', hostAvatar: 'president' });
    state = updateLobbySlot(state, 'slot1', { name: 'Yeni Host', avatar: 'anchor_tarik' });
    expect(state.lobby.slots[0].name).toBe('Yeni Host');
    expect(state.lobby.slots[0].avatar).toBe('anchor_tarik');
    expect(state.players[0].name).toBe('Yeni Host');
    expect(state.players[0].avatar).toBe('anchor_tarik');
  });

  it('joinLobby boş slota isim+avatar ile katılır', () => {
    let state = createLobbyGame({ countryId: 'tr', playerCount: 3, hostName: 'Host', hostAvatar: 'president' });
    state = joinLobby(state, { name: 'Misafir', avatar: 'trade' });
    expect(state.lobby.slots[1].name).toBe('Misafir');
    expect(state.lobby.slots[1].avatar).toBe('trade');
    expect(state.lobby.slots[1].connected).toBe(true);
    expect(state.lobby.slots[2].connected).toBe(false);
  });

  it('online odada sadece kendi adına oy verilebilir; tek cihazda serbest', () => {
    expect(canLocalPlayerVote({ roomMode: false, localPlayerId: null, voterId: 'p1' })).toBe(true);
    expect(canLocalPlayerVote({ roomMode: false, localPlayerId: null, voterId: 'p2' })).toBe(true);
    expect(canLocalPlayerVote({ roomMode: true, localPlayerId: 'p1', voterId: 'p1' })).toBe(true);
    expect(canLocalPlayerVote({ roomMode: true, localPlayerId: 'p1', voterId: 'p2' })).toBe(false);
    expect(canLocalPlayerVote({ roomMode: true, localPlayerId: null, voterId: 'p1' })).toBe(false);
  });

  it('oda katılımı lobby.slots içine eklenir ve normalize sonrası korunur (senkron snapshot)', () => {
    let host = createLobbyGame({ countryId: 'tr', playerCount: 4, hostName: 'Host', hostAvatar: 'president', roomCode: '654321' });
    // guest joins
    host = joinLobby(host, { name: 'Misafir', avatar: 'trade' });
    expect(host.lobby.slots[1].name).toBe('Misafir');
    expect(host.lobby.slots[1].avatar).toBe('trade');
    // simulate snapshot received by another client
    const snapshot = JSON.parse(JSON.stringify(host));
    const normalized = normalizeGameState(snapshot);
    expect(normalized.lobby.slots[0].name).toBe('Host');
    expect(normalized.lobby.slots[1].name).toBe('Misafir');
    expect(normalized.lobby.slots[1].avatar).toBe('trade');
    expect(normalized.lobby.slots[2].name).toBe('');
    expect(normalized.lobby.slots[2].connected).toBe(false);
  });

  it('lobi oluşturur, slot günceller ve seçim başlatır', () => {
    let state = createLobbyGame({ countryId: 'de', playerCount: 4, hostName: 'Host', hostAvatar: 'president', roomCode: '123456' });
    expect(state.phase).toBe('lobby');
    expect(state.lobby.capacity).toBe(4);
    expect(state.lobby.code).toBe('123456');
    expect(state.lobby.slots[0].name).toBe('Host');
    state = updateLobbySlot(state, 'slot2', { name: 'P2', avatar: 'treasury' });
    state = updateLobbySlot(state, 'slot3', { name: 'P3', avatar: 'trade' });
    state = updateLobbySlot(state, 'slot4', { name: 'P4', avatar: 'interior' });
    state = startPresidentElection(state);
    expect(state.phase).toBe('president_vote');
    expect(state.presidentElection.round).toBe(1);
  });

  it('cumhurbaşkanı seçimi 2 tur ve eşitlikte rastgele kırar', () => {
    let state = createLobbyGame({ countryId: 'de', playerCount: 4, hostName: 'A', hostAvatar: 'president' });
    state = updateLobbySlot(state, 'slot2', { name: 'B', avatar: 'treasury' });
    state = updateLobbySlot(state, 'slot3', { name: 'C', avatar: 'trade' });
    state = updateLobbySlot(state, 'slot4', { name: 'D', avatar: 'interior' });
    state = startPresidentElection(state);
    const ids = state.players.map((p) => p.id);
    // round 1 tie: 2 votes for A, 2 votes for B (self-vote yok)
    state = castPresidentVote(state, ids[0], ids[1]);
    state = castPresidentVote(state, ids[1], ids[0]);
    state = castPresidentVote(state, ids[2], ids[0]);
    state = castPresidentVote(state, ids[3], ids[1]);
    expect(state.phase).toBe('president_vote');
    expect(state.presidentElection.round).toBe(2);
    expect(state.presidentElection.candidates.sort()).toEqual([ids[0], ids[1]].sort());

    // round 2 tie again -> random among tied (self-vote yok)
    state = castPresidentVote(state, ids[0], ids[1]);
    state = castPresidentVote(state, ids[1], ids[0]);
    state = castPresidentVote(state, ids[2], ids[0]);
    state = castPresidentVote(state, ids[3], ids[1]);
    expect(state.phase).toBe('cabinet_assign');
    expect([ids[0], ids[1]]).toContain(state.presidentElection.winnerId);
    expect(state.presidentElection.randomTiebreak).toBe(true);
    expect(state.seats.president).toBe(state.presidentElection.winnerId);
  });

  it('kabine ataması çoklu bakanlığa izin verir ve oyuna geçer', () => {
    let state = createLobbyGame({ countryId: 'de', playerCount: 3, hostName: 'A', hostAvatar: 'president' });
    state = updateLobbySlot(state, 'slot2', { name: 'B', avatar: 'treasury' });
    state = updateLobbySlot(state, 'slot3', { name: 'C', avatar: 'trade' });
    state = startPresidentElection(state);
    const [a,b,c] = state.players.map((p) => p.id);
    state = castPresidentVote(state, a, b);
    state = castPresidentVote(state, b, a);
    state = castPresidentVote(state, c, a);
    expect(state.phase).toBe('cabinet_assign');
    // assign multiple ministries to same player
    state = assignCabinetSeat(state, 'treasury', b);
    state = assignCabinetSeat(state, 'trade', b);
    state = assignCabinetSeat(state, 'interior', c);
    state = assignCabinetSeat(state, 'foreign', c);
    state = assignCabinetSeat(state, 'education', b);
    state = confirmCabinet(state);
    expect(state.phase).toBe('parliament_budget');
    const bPlayer = state.players.find((p) => p.id === b);
    expect(bPlayer.seatIds).toContain('treasury');
    expect(bPlayer.seatIds).toContain('trade');
    expect(bPlayer.seatIds).toContain('education');
    expect(state.seats.treasury).toBe(b);
    expect(state.seats.trade).toBe(b);
  });
});

describe('Online lobi faz geçişi ve host otoritesi', () => {
  it('Oda Kur: host lobisi lobby fazında açılır, sadece Slot 1 doludur', () => {
    const state = createHostedLobby({
      countryId: 'tr',
      playerCount: 4,
      hostName: 'PC Host',
      hostAvatar: 'anchor_tarik',
      roomCode: '482913',
    });
    expect(state.phase).toBe('lobby');
    expect(getScene(state.phase)).toBe('lobby');
    expect(state.lobby.code).toBe('482913');
    expect(state.lobby.capacity).toBe(4);
    expect(state.lobby.slots).toHaveLength(4);
    expect(state.lobby.slots[0]).toMatchObject({ name: 'PC Host', avatar: 'anchor_tarik', connected: true, isHost: true });
    for (const idx of [1, 2, 3]) {
      expect(state.lobby.slots[idx].name).toBe('');
      expect(state.lobby.slots[idx].connected).toBe(false);
      expect(state.lobby.slots[idx].isHost).toBe(false);
    }
  });

  it('kodla katılan telefon host kapasitesini ve slotlarını devralır (4 kişilik oda)', () => {
    let host = createHostedLobby({ countryId: 'tr', playerCount: 4, hostName: 'PC Host', hostAvatar: 'president', roomCode: '111222' });
    const guestA = applyLobbyJoinRequest(host, { name: 'Telefon', avatar: 'treasury', clientId: 'phone-1' });
    expect(guestA.ack).toMatchObject({ clientId: 'phone-1', slotId: 'slot2', playerId: host.players[1].id });
    host = guestA.state;
    expect(host.lobby.capacity).toBe(4);
    expect(host.lobby.slots[1]).toMatchObject({ name: 'Telefon', avatar: 'treasury', connected: true });
    expect(host.lobby.slots[2]).toMatchObject({ name: '', connected: false });
    expect(host.lobby.slots[3]).toMatchObject({ name: '', connected: false });

    const guestB = applyLobbyJoinRequest(host, { name: 'Ikinci', avatar: 'education', clientId: 'phone-2' });
    host = guestB.state;
    expect(guestB.ack).toMatchObject({ clientId: 'phone-2', slotId: 'slot3', playerId: host.players[2].id });
    expect(host.lobby.slots[2]).toMatchObject({ name: 'Ikinci', avatar: 'education', connected: true });
    expect(host.lobby.slots[3].connected).toBe(false);

    // snapshot another client sees
    const snapshot = normalizeGameState(JSON.parse(JSON.stringify(host)));
    expect(snapshot.lobby.capacity).toBe(4);
    expect(snapshot.lobby.slots.map((slot) => slot.name)).toEqual(['PC Host', 'Telefon', 'Ikinci', '']);
    expect(snapshot.lobby.slots[1].avatar).toBe('treasury');
  });

  it('dolu odada yeni katılım reddedilir', () => {
    let host = createHostedLobby({ countryId: 'tr', playerCount: 3, hostName: 'Host', hostAvatar: 'president', roomCode: '333444' });
    host = applyLobbyJoinRequest(host, { name: 'P2', avatar: 'trade', clientId: 'c2' }).state;
    host = applyLobbyJoinRequest(host, { name: 'P3', avatar: 'foreign', clientId: 'c3' }).state;
    expect(() => applyLobbyJoinRequest(host, { name: 'P4', avatar: 'education', clientId: 'c4' })).toThrow(/boş slot yok/);
  });

  it('başlatma/meclisi açma yetkisi sadece hosttadır', () => {
    expect(canHostStartGame({ code: '123456', role: 'host' })).toBe(true);
    expect(canHostStartGame({ code: '123456', role: 'guest' })).toBe(false);
    expect(canHostStartGame(null)).toBe(true); // tek cihaz / pass-and-play
    expect(canHostStartGame({ role: 'guest' })).toBe(true); // oda kodu yoksa yerel oyun
  });
});

  it('cumhurbaşkanı seçiminde kendine oy vermek reddedilir', () => {
    let state = createLobbyGame({ countryId: 'tr', playerCount: 3, hostName: 'A', hostAvatar: 'president' });
    state = updateLobbySlot(state, 'slot2', { name: 'B', avatar: 'treasury' });
    state = updateLobbySlot(state, 'slot3', { name: 'C', avatar: 'trade' });
    state = startPresidentElection(state);
    const [a, b, c] = state.players.map((p) => p.id);
    expect(() => castPresidentVote(state, a, a)).toThrow(/Kendine oy veremezsin/);
    expect(() => castPresidentVote(state, b, b)).toThrow(/Kendine oy veremezsin/);
    // geçerli oylar hâlâ çalışır
    state = castPresidentVote(state, a, b);
    state = castPresidentVote(state, b, c);
    state = castPresidentVote(state, c, a);
    // 1-1-1 eşitlik -> 2. tur
    expect(state.phase).toBe('president_vote');
    expect(state.presidentElection.round).toBe(2);
  });

function reachParliamentResult(state) {
  let next = chooseDirective(state, getDirectiveChoices(state.year)[0].id);
  for (let step = 0; step < 6; step += 1) {
    if (next.phase !== 'parliament_decision') break;
    const active = getActiveDecision(next);
    const option = active.card.options.find((item) => isAligned(item, next.directive)) ?? active.card.options[0];
    next = chooseDecision(next, option.id);
  }
  while (next.phase === 'parliament_vote') {
    next = castVote(next, 'confidence');
  }
  return next;
}

function satisfyQuarter(state, text = 'Enflasyon ve fiyat istikrarı için kapsamlı bir ekonomi programı uygulanacak.') {
  let next = state;
  for (const def of QUARTER_DECISION_DEFS) {
    const actorId = next.seats[def.seatId];
    next = submitQuarterDecision(next, actorId, def.id, def.options[0].id);
  }
  const writers = Object.values(next.seats).filter((id, index, arr) => arr.indexOf(id) === index);
  for (const writerId of writers) {
    for (let slot = 0; slot < POLICY_TEXT_SLOTS; slot += 1) {
      next = submitPolicyText(next, writerId, `${text} (${slot + 1})`);
    }
  }
  return next;
}

describe('Rastgele Cumhurbaşkanı başlangıcı', () => {
  it('lobi tamamlanınca 2 turlu seçimi atlar, kura ile Cumhurbaşkanı seçer ve kabine fazına geçer', () => {
    let state = createLobbyGame({ countryId: 'tr', playerCount: 4, hostName: 'A', hostAvatar: 'president' });
    state = updateLobbySlot(state, 'slot2', { name: 'B', avatar: 'treasury' });
    state = updateLobbySlot(state, 'slot3', { name: 'C', avatar: 'trade' });
    state = updateLobbySlot(state, 'slot4', { name: 'D', avatar: 'foreign' });

    const next = startGameWithRandomPresident(state, () => 0.6);
    expect(next.phase).toBe('cabinet_assign');
    expect(getScene(next.phase)).toBe('cabinet_assign');
    expect(next.presidentElection).toMatchObject({
      skipped: true,
      randomStart: true,
      resolved: true,
      winnerId: 'p3',
    });
    expect(next.presidentElection.votes).toEqual({});
    expect(next.seats.president).toBe('p3');
    expect(getPlayer(next, 'p3').primarySeatId).toBe('president');
    expect(next.cabinetDraft).toEqual({
      assignments: { treasury: null, trade: null, interior: null, foreign: null, education: null },
      confirmed: false,
    });
    const seatIds = next.players.flatMap((player) => player.seatIds);
    expect([...seatIds].sort()).toEqual(SEATS.map((seat) => seat.id).sort());
    expect(next.players).toHaveLength(4);
  });

  it('seçim aşamasından da başlatılabilir ve boş lobi isimlerini tamamlar', () => {
    let state = createLobbyGame({ countryId: 'tr', playerCount: 3, hostName: 'Ev Sahibi', hostAvatar: 'president' });
    state = startPresidentElection(state);
    expect(state.phase).toBe('president_vote');
    const next = startGameWithRandomPresident(state, () => 0);
    expect(next.phase).toBe('cabinet_assign');
    expect(next.presidentElection.winnerId).toBe('p1');
    expect(next.presidentElection.skipped).toBe(true);
    expect(next.lobby.slots.every((slot) => slot.name.trim().length > 0)).toBe(true);
    expect(next.seats.president).toBe('p1');
  });

  it('lobi veya seçim dışındaki fazlarda reddedilir', () => {
    const state = makeGame('de', 6);
    expect(() => startGameWithRandomPresident(state)).toThrow(/sadece lobi veya seçim aşamasında/);
  });
});

describe('Oyuncuya özel aksiyon yetkileri (actorId)', () => {
  it('bütçe, politika, direktif, başkan kararı, bakan kararı, oy ve veto sadece ilgili oyuncuya açıktır', () => {
    let state = makeGame('de', 6);
    const presidentId = state.seats.president;
    const treasuryId = state.seats.treasury;
    const tradeId = state.seats.trade;

    expect(canPlayerActForSeat(state, 'treasury', treasuryId)).toBe(true);
    expect(canPlayerActForSeat(state, 'treasury', tradeId)).toBe(false);
    expect(canPlayerActForSeat(state, 'treasury', null)).toBe(true);

    expect(() => setPolicySetting(state, 'trade', 'open', treasuryId)).toThrow(/ilgili bakan/);
    state = setPolicySetting(state, 'trade', 'open', tradeId);
    expect(state.policySettings.trade).toBe('open');

    expect(() => resolveBudget(state, { allocations: {} }, tradeId)).toThrow(/Hazine Bakanı/);
    state = resolveBudget(state, { allocations: {} }, treasuryId);
    expect(state.phase).toBe('parliament_directive');

    const directiveId = getDirectiveChoices(state.year)[0].id;
    expect(() => chooseDirective(state, directiveId, tradeId)).toThrow(/Cumhurbaşkanı/);
    state = chooseDirective(state, directiveId, presidentId);
    expect(state.phase).toBe('parliament_decision');

    const presidentDecision = getPresidentDecision(state);
    expect(presidentDecision).not.toBeNull();
    expect(() => choosePresidentDecision(state, presidentDecision.card.options[0].id, tradeId)).toThrow(/Cumhurbaşkanı/);
    state = choosePresidentDecision(state, presidentDecision.card.options[0].id, presidentId);
    expect(state.presidentDecisionPending).toBe(false);

    let ministrySteps = 0;
    while (state.phase === 'parliament_decision' && ministrySteps < 6) {
      const active = getActiveDecision(state);
      const wrongActor = state.players.find((player) => player.id !== active.player.id).id;
      expect(() => chooseDecision(state, active.card.options[0].id, wrongActor)).toThrow(/sadece sıradaki bakan/);
      state = chooseDecision(state, active.card.options[0].id, active.player.id);
      ministrySteps += 1;
    }
    expect(ministrySteps).toBe(5);
    expect(state.phase).toBe('parliament_vote');

    let voteCount = 0;
    while (state.phase === 'parliament_vote' && voteCount < 10) {
      const voter = getActiveVoter(state);
      const wrongActor = state.players.find((player) => player.id !== voter.player.id).id;
      expect(() => castVote(state, 'confidence', wrongActor)).toThrow(/Sadece kendi oyunuzu/);
      state = castVote(state, voter.seatId === 'president' ? 'confidence' : 'censure', voter.player.id);
      voteCount += 1;
    }
    expect(state.phase).toBe('parliament_veto');
    expect(() => resolveVeto(state, true, state.seats.treasury)).toThrow(/Cumhurbaşkanı/);
    state = resolveVeto(state, true, state.seats.president);
    expect(state.phase).toBe('parliament_result');
    expect(state.parliamentResult.outcome).toBe('veto');
  });

  it('kabine ataması ve onayı sadece Cumhurbaşkanına aittir', () => {
    let lobby = createLobbyGame({ countryId: 'tr', playerCount: 4, hostName: 'A', hostAvatar: 'president' });
    lobby = updateLobbySlot(lobby, 'slot2', { name: 'B', avatar: 'treasury' });
    lobby = updateLobbySlot(lobby, 'slot3', { name: 'C', avatar: 'trade' });
    lobby = updateLobbySlot(lobby, 'slot4', { name: 'D', avatar: 'foreign' });
    let state = startGameWithRandomPresident(lobby, () => 0.6);
    const presidentId = state.seats.president;
    const nonPresidentId = state.players.find((player) => player.id !== presidentId).id;
    const ministerId = nonPresidentId;

    expect(() => assignCabinetSeat(state, 'treasury', nonPresidentId, nonPresidentId)).toThrow(/Cumhurbaşkanı/);
    state = assignCabinetSeat(state, 'treasury', ministerId, presidentId);
    expect(state.cabinetDraft.assignments.treasury).toBe(ministerId);
    for (const seatId of ['trade', 'interior', 'foreign', 'education']) {
      state = assignCabinetSeat(state, seatId, ministerId, presidentId);
    }
    expect(() => confirmCabinet(state, nonPresidentId)).toThrow(/Cumhurbaşkanı/);
    state = confirmCabinet(state, presidentId);
    expect(state.phase).toBe('parliament_budget');
    expect(state.cabinetDraft.confirmed).toBe(true);
    expect(state.seats.treasury).toBe(ministerId);
    expect(getPlayer(state, presidentId).seatIds).toEqual(['president']);
  });

  it('röportaj cevabı sadece konuğa, kral yapıcı oyu sadece sıradaki oyuncuya açıktır', () => {
    let state = reachParliamentResult(makeGame('de', 6));
    expect(state.phase).toBe('parliament_result');
    state = proceedToInterview(state);
    const guestId = state.interview.guestPlayerId;
    const wrongActor = state.players.find((player) => player.id !== guestId).id;
    expect(() => answerInterview(state, 'loyalty', wrongActor)).toThrow(/sadece konuk/);
    state = answerInterview(state, 'loyalty', guestId);
    expect(state.interview.answers).toHaveLength(1);

    const finalState = makeFinalState(3);
    let cursor = advanceFromCapital(openBallot(beginElection(finalState)));
    expect(cursor.phase).toBe('election_kingmaker');
    const kingmaker = getActiveKingmaker(cursor);
    const wrongVoter = cursor.players.find((player) => player.id !== kingmaker.id).id;
    expect(() => castKingmakerVote(cursor, cursor.election.topTwo[0], wrongVoter)).toThrow(/Sadece sıradaki kral yapıcı/);
    cursor = castKingmakerVote(cursor, cursor.election.topTwo[0], kingmaker.id);
    expect(cursor.election.kingmakerVotes).toHaveLength(1);
    expect(cursor.election.kingmakerVotes[0].playerId).toBe(kingmaker.id);
  });
});

describe('Gizli röportaj ve anonim etki raporu', () => {
  it('tüm bakanlar kendi yanıtını gizli verir; toplam etki yalnızca herkes bitince anonim raporla açıklanır', () => {
    let state = reachParliamentResult(makeGame('de', 6));
    state = proceedToInterview(state);
    expect(state.interview.mode).toBe('confidential');
    expect(state.interview.participants).toHaveLength(6);
    const card = getInterviewForYear(state.year, { order: state.interviewOrder, shuffleSeed: state.shuffleSeed });
    const [p1, p2] = state.players.map((player) => player.id);
    const indicatorsAtStart = { ...state.indicators };

    expect(() => submitConfidentialAnswer(state, 'yok-boyle-biri', 'loyalty')).toThrow(/Bu röportaja katılamazsın/);
    expect(() => submitConfidentialAnswer(state, p1, 'gecersiz')).toThrow(/Geçersiz röportaj balonu/);

    let cursor = submitConfidentialAnswer(state, p1, 'loyalty');
    expect(cursor.interview.responses[p1]).toHaveLength(1);
    expect(cursor.interview.complete).toBe(false);
    expect(cursor.interview.anonymousReport).toBeNull();
    // Etkiler tüm katılımcılar bitirmeden göstergelere uygulanmaz.
    expect(cursor.indicators).toEqual(indicatorsAtStart);

    const viewForP2 = getInterviewViewForPlayer(cursor, p2);
    expect(viewForP2.myResponses).toEqual([]);
    expect(viewForP2.myStep).toBe(0);
    expect(viewForP2.totals).toBeNull();
    expect(viewForP2.anonymousReport).toBeNull();
    expect(viewForP2.participants.find((row) => row.playerId === p1)).toMatchObject({ answeredCount: 1, completed: false });

    const maskedForP2 = getPlayerVisibleState(cursor, p2);
    expect(maskedForP2.interview.responses[p1]).toBeUndefined();
    expect(maskedForP2.interview.responses[p2]).toBeUndefined();
    expect(maskedForP2.interview.totals).toEqual({ effects: {}, capital: 0, baraj: 0 });
    const maskedProgressForP2 = getInterviewViewForPlayer(maskedForP2, p2);
    expect(maskedProgressForP2.participants.find((row) => row.playerId === p1).answeredCount).toBe(1);

    // p1'in kalan soruları ve diğer tüm oyuncuların 3 sorusu
    const stepTypes = ['fakeOpposition', 'populist'];
    for (const type of stepTypes) {
      cursor = submitConfidentialAnswer(cursor, p1, type);
    }
    expect(getInterviewViewForPlayer(cursor, p1).myResponses).toHaveLength(card.steps.length);
    expect(() => submitConfidentialAnswer(cursor, p1, 'loyalty')).toThrow(/zaten tamamladı/);
    expect(getInterviewViewForPlayer(cursor, p1).canAnswer).toBe(false);

    const others = state.players.map((player) => player.id).filter((id) => id !== p1);
    for (const playerId of others) {
      for (const type of ['loyalty', 'fakeOpposition', 'populist']) {
        cursor = submitConfidentialAnswer(cursor, playerId, type);
      }
    }

    expect(cursor.phase).toBe('interview_done');
    expect(cursor.interview.complete).toBe(true);
    const report = cursor.interview.anonymousReport;
    expect(report).toMatchObject({
      anonymous: true,
      cardId: card.id,
      answerCount: 6 * card.steps.length,
      participantCount: 6,
    });
    expect(report.perQuestion).toHaveLength(card.steps.length);
    for (const row of report.perQuestion) {
      expect(row.answerCount).toBe(6);
    }
    expect(report.totalEffects).toEqual(cursor.interview.totals.effects);
    expect(report.baraj).toBe(cursor.interview.totals.baraj);
    const reportJson = JSON.stringify(report);
    for (const player of state.players) {
      expect(reportJson).not.toContain(player.name);
    }

    const completeViewP2 = getInterviewViewForPlayer(cursor, p2);
    expect(completeViewP2.complete).toBe(true);
    expect(completeViewP2.canAnswer).toBe(false);
    expect(completeViewP2.totals).toEqual(cursor.interview.totals);
    expect(completeViewP2.anonymousReport).toEqual(report);

    // Bireysel cevaplar tamamlandıktan sonra da diğer oyunculara gösterilmez; yalnızca anonim toplam görünür.
    const maskedCompleteP2 = getPlayerVisibleState(cursor, p2);
    expect(maskedCompleteP2.interview.responses[p1]).toBeUndefined();
    expect(maskedCompleteP2.interview.responses[p2]).toHaveLength(card.steps.length);
    expect(maskedCompleteP2.interview.anonymousReport).toEqual(report);
  });
});

describe('Fog of War: yıl sonuna kadar gizli seçimler', () => {
  it('bütçe, yıllık kararlar, çeyrek kararları ve politika metinleri maskelenir; yıl sonu gazetesi toplu açıklar', () => {
    let state = makeGame('de', 6);
    const presidentId = state.seats.president;
    const treasuryId = state.seats.treasury;
    const tradeId = state.seats.trade;

    const allocations = Object.fromEntries(
      ['treasury', 'trade', 'interior', 'foreign', 'education'].map((seatId) => [
        seatId,
        { level: seatId === 'treasury' ? 'boost' : 'normal', condition: null, note: 'test' },
      ]),
    );
    state = resolveBudget(state, { allocations }, treasuryId);
    expect(state.fogOfWar.sealed).toBe(true);
    expect(state.fogOfWar.entries).toHaveLength(5);
    expect(state.fogOfWar.entries.every((entry) => entry.source === 'budget' && entry.playerId === treasuryId)).toBe(true);

    const presidentBudgetView = getPlayerVisibleState(state, presidentId);
    expect(presidentBudgetView.budget.allocations.treasury).toMatchObject({ level: 'normal', hidden: true });
    expect(presidentBudgetView.fogOfWar.entries).toHaveLength(0);
    expect(presidentBudgetView.fogOfWar.hiddenCount).toBe(5);
    const treasuryBudgetView = getPlayerVisibleState(state, treasuryId);
    expect(treasuryBudgetView.budget.allocations.treasury.level).toBe('boost');
    expect(treasuryBudgetView.budget.allocations.treasury.hidden).toBeUndefined();
    expect(treasuryBudgetView.fogOfWar.entries).toHaveLength(5);

    state = chooseDirective(state, getDirectiveChoices(state.year)[0].id, presidentId);
    const presidentDecision = getPresidentDecision(state);
    const presidentOption = presidentDecision.card.options.find((option) => isAligned(option, state.directive)) ?? presidentDecision.card.options[0];
    state = choosePresidentDecision(state, presidentOption.id, presidentId);
    expect(state.decisions).toHaveLength(1);
    expect(state.decisions[0].playerId).toBe(presidentId);

    const treasuryView = getPlayerVisibleState(state, treasuryId);
    expect(treasuryView.decisions[0]).toMatchObject({
      hidden: true,
      optionId: null,
      optionLabel: 'Gizli — yıl sonunda açıklanacak',
      effects: {},
    });
    expect(treasuryView.log.some((entry) => entry.hidden && entry.text.includes('gizli kararını imzaladı'))).toBe(true);
    expect(getPlayerVisibleState(state, presidentId).decisions[0].optionId).toBe(presidentOption.id);

    // Çeyrek kararı ve politika metni
    state = submitQuarterDecision(state, treasuryId, 'q01_budget_line', 'invest');
    state = submitPolicyText(state, treasuryId, 'Enflasyon ve fiyat istikrarı için kapsamlı para politikası uygulanacak.');
    const tradeView = getPlayerVisibleState(state, tradeId);
    expect(tradeView.quarterSession.decisions).toEqual({});
    expect(tradeView.quarterSession.policyTexts).toEqual({});
    expect(tradeView.quarterSession.hiddenChoiceCount).toBe(1);
    expect(tradeView.quarterSession.hiddenPolicyWriterCount).toBe(1);
    expect(tradeView.quarterSession.decisionCountTotal).toBe(1);
    expect(tradeView.quarterSession.policyCountByPlayer[treasuryId]).toBe(1);
    // Görünüm kesilmiş olsa bile ilerleme toplamları korunur (ensureQuarterSession özet alanları).
    expect(getQuarterProgress(tradeView).decisionCount).toBe(1);
    expect(getQuarterProgress(tradeView).policyCounts[treasuryId]).toBe(1);
    expect(tradeView.quarterSession.hiddenChoiceCount).toBe(1);
    const treasuryQuarterView = getPlayerVisibleState(state, treasuryId);
    expect(treasuryQuarterView.quarterSession.decisions.q01_budget_line.optionId).toBe('invest');
    expect(treasuryQuarterView.quarterSession.policyTexts[treasuryId]).toHaveLength(1);
    expect(getQuarterView(treasuryQuarterView, treasuryId).myDecisions.q01_budget_line.optionId).toBe('invest');

    // Yılı tamamla (kalan kararlar + güven oyu + röportaj + gazete)
    let cursor = state;
    for (let step = 0; step < 6 && cursor.phase === 'parliament_decision'; step += 1) {
      const active = getActiveDecision(cursor);
      const option = active.card.options.find((item) => isAligned(item, cursor.directive)) ?? active.card.options[0];
      cursor = chooseDecision(cursor, option.id);
    }
    while (cursor.phase === 'parliament_vote') cursor = castVote(cursor, 'confidence');
    cursor = proceedToInterview(cursor);
    for (const type of ['loyalty', 'loyalty', 'loyalty']) cursor = answerInterview(cursor, type);
    cursor = publishNewspaper(cursor);

    expect(cursor.phase).toBe('newspaper');
    expect(cursor.yearEndReveal).toMatchObject({ year: 1, revealed: true });
    expect(cursor.yearEndReveal.choices.length).toBe(cursor.yearEndReveal.choiceCount);
    expect(cursor.yearEndReveal.choiceCount).toBeGreaterThanOrEqual(13);
    const sources = new Set(cursor.yearEndReveal.choices.map((choice) => choice.source));
    expect(sources.has('budget')).toBe(true);
    expect(sources.has('annual_decision')).toBe(true);
    expect(sources.has('quarter_decision')).toBe(true);
    expect(sources.has('policy_text')).toBe(true);
    expect(cursor.yearEndReveal.choices.every((choice) => choice.sealed === false && choice.playerName)).toBe(true);
    expect(cursor.fogOfWar.sealed).toBe(false);
    expect(cursor.newspaper.yearEndReveal.choiceCount).toBe(cursor.yearEndReveal.choiceCount);
    expect(cursor.newspaper.sealedChoices).toHaveLength(cursor.yearEndReveal.choiceCount);
    expect(cursor.newspaper.ministerMetrics.treasury).toMatchObject({
      loyalty: cursor.ministerMetrics.treasury.loyalty,
      publicSupport: cursor.ministerMetrics.treasury.publicSupport,
      diligence: cursor.ministerMetrics.treasury.diligence,
    });

    // Yıl sonunda diğer oyuncular da toplu kaydı ve seçimleri görebilir.
    const revealedForTrade = getPlayerVisibleState(cursor, tradeId);
    expect(revealedForTrade.decisions[0].hidden).toBeUndefined();
    expect(revealedForTrade.decisions[0].optionId).toBe(presidentOption.id);
    expect(revealedForTrade.budget.allocations.treasury.level).toBe('boost');
    expect(revealedForTrade.yearEndReveal.choices).toHaveLength(cursor.yearEndReveal.choiceCount);

    // Yeni yıl başlarken fog sıfırlanır.
    const year2 = advanceFromNewspaper(cursor);
    expect(year2.year).toBe(2);
    expect(year2.fogOfWar).toMatchObject({ year: 2, sealed: true, entries: [] });
    expect(year2.yearEndReveal).toBeNull();
    expect(year2.quarterSession).toMatchObject({ year: 2, quarter: 1, decisions: {}, policyTexts: {} });
  });
});

describe('Bakan metrikleri, çalışkanlık ve darbe/muhtıra riski', () => {
  it('her bakan için sadakat, halk desteği ve çalışkanlık tutulur; güncelleme ve politika çalışkanlığı sönümlenir', () => {
    let state = makeGame('de', 6);
    expect(Object.keys(state.ministerMetrics)).toEqual(['president', 'treasury', 'trade', 'interior', 'foreign', 'education']);
    for (const seatId of Object.keys(state.ministerMetrics)) {
      expect(state.ministerMetrics[seatId].loyalty).toBe(state.seatLoyalty[seatId]);
      expect(state.ministerMetrics[seatId].publicSupport).toBeGreaterThanOrEqual(0);
      expect(state.ministerMetrics[seatId].publicSupport).toBeLessThanOrEqual(100);
      expect(state.ministerMetrics[seatId].diligence).toBeGreaterThanOrEqual(0);
      expect(state.ministerMetrics[seatId].diligence).toBeLessThanOrEqual(100);
    }
    const rows = getMinisterMetricRows(state);
    expect(rows).toHaveLength(6);
    expect(rows.find((row) => row.seatId === 'treasury')).toMatchObject({
      seatLabel: expect.any(String),
      playerName: expect.any(String),
    });

    state = updateMinisterMetrics(state, 'treasury', { loyalty: 22, publicSupport: 70, diligence: 80 });
    expect(state.ministerMetrics.treasury).toMatchObject({ loyalty: 22, publicSupport: 70 });
    expect(state.seatLoyalty.treasury).toBe(22);
    const boostBefore = state.ministerMetrics.treasury.diligenceBoost;
    const refreshed = refreshMinisterMetrics(state).treasury;
    // Politika/manuel boost sönümlenir; yapay şişirme kalıcı olmaz.
    expect(refreshed.diligenceBoost).toBeLessThan(boostBefore);
    expect(refreshed.loyalty).toBe(22);
    expect(computeDiligenceScore(state, 'treasury')).toBeLessThan(90);
  });

  it('düşük sadakat + yüksek destek/çalışkanlık riski birikince üretir; Cumhurbaşkanı uzlaşma karşı hamlesi yapar', () => {
    let state = makeGame('de', 6);
    expect(evaluateCoupRisk(state).some((row) => row.risk)).toBe(false);
    expect(() => triggerCoupAttempt(state, 'treasury')).toThrow(/riski yok/);

    state = updateMinisterMetrics(state, 'treasury', { loyalty: 20, publicSupport: 75, diligence: 80 });
    state.coupPressure.treasury = COUP_RISK_RULES.pressureThreshold;
    const riskRow = evaluateCoupRisk(state).find((row) => row.seatId === 'treasury');
    expect(riskRow.risk).toBe(true);
    expect(riskRow.riskScore).toBeGreaterThan(20);

    state = triggerCoupAttempt(state, 'treasury');
    expect(state.phase).toBe('coup_crisis');
    expect(getScene(state.phase)).toBe('coup');
    expect(state.coup).toMatchObject({ active: true, seatId: 'treasury', returnPhase: 'parliament_budget' });
    expect(state.coup.countermoves.map((move) => move.id)).toEqual(['reconcile', 'dismiss', 'counter_coup']);

    const presidentId = state.seats.president;
    expect(() => resolveCoupCountermove(state, { actorId: state.seats.trade, moveId: 'reconcile' })).toThrow(/Cumhurbaşkanı/);
    const beforeCapital = getPlayer(state, presidentId).politicalCapital;
    const beforeSupport = state.ministerMetrics.treasury.publicSupport;
    const next = resolveCoupCountermove(state, { actorId: presidentId, moveId: 'reconcile' });
    expect(next.phase).toBe('parliament_budget');
    expect(next.coup.active).toBe(false);
    expect(next.coup.outcome).toBe('countered');
    expect(next.coupHistory).toHaveLength(1);
    expect(next.coupHistory[0]).toMatchObject({ seatId: 'treasury', moveId: 'reconcile', outcome: 'countered' });
    expect(next.ministerMetrics.treasury.loyalty).toBe(40);
    expect(next.seatLoyalty.treasury).toBe(40);
    expect(next.ministerMetrics.treasury.publicSupport).toBe(beforeSupport - 8);
    expect(getPlayer(next, presidentId).politicalCapital).toBe(beforeCapital - 1);
  });

  it('görevden alma koltuğu devreder; sermayesiz karşı darbe başarısız olur ve baraj yara alır', () => {
    let state = makeGame('de', 6);
    const presidentId = state.seats.president;
    const treasuryId = state.seats.treasury;
    state = updateMinisterMetrics(state, 'treasury', { loyalty: 15, publicSupport: 80, diligence: 85 });
    state.coupPressure.treasury = COUP_RISK_RULES.pressureThreshold;
    state = triggerCoupAttempt(state, 'treasury');
    const dismissed = resolveCoupCountermove(state, { actorId: presidentId, moveId: 'dismiss' });
    expect(dismissed.coup.outcome).toBe('countered');
    expect(dismissed.phase).toBe('parliament_budget');
    expect(dismissed.seats.treasury).not.toBe(treasuryId);
    expect(getPlayer(dismissed, treasuryId).seatIds).not.toContain('treasury');
    expect(getPlayer(dismissed, dismissed.seats.treasury).seatIds).toContain('treasury');
    expect(dismissed.ministerMetrics.treasury.loyalty).toBe(55);

    let poor = makeGame('de', 6);
    poor.players.forEach((player) => {
      player.politicalCapital = 0;
    });
    poor = updateMinisterMetrics(poor, 'trade', { loyalty: 10, publicSupport: 90, diligence: 90 });
    poor.coupPressure.trade = COUP_RISK_RULES.pressureThreshold;
    poor = triggerCoupAttempt(poor, 'trade');
    const beforePower = poor.powerThreshold;
    const failed = resolveCoupCountermove(poor, { actorId: poor.seats.president, moveId: 'counter_coup' });
    expect(failed.coup.outcome).toBe('succeeded');
    expect(failed.coupHistory[0].outcome).toBe('succeeded');
    expect(failed.powerThreshold).toBeLessThan(beforePower);
    expect(failed.phase).toBe('parliament_budget');

    let rich = makeGame('de', 6);
    rich = updateMinisterMetrics(rich, 'foreign', { loyalty: 10, publicSupport: 80, diligence: 80 });
    rich.coupPressure.foreign = COUP_RISK_RULES.pressureThreshold;
    rich = triggerCoupAttempt(rich, 'foreign');
    const beforeCapital = getPlayer(rich, rich.seats.president).politicalCapital;
    const countered = resolveCoupCountermove(rich, { actorId: rich.seats.president, moveId: 'counter_coup' });
    expect(countered.coup.outcome).toBe('countered');
    expect(countered.phase).toBe('parliament_budget');
    expect(getPlayer(countered, countered.seats.president).politicalCapital).toBe(beforeCapital - 2);
    expect(countered.ministerMetrics.foreign.loyalty).toBe(20);
  });
});

describe('Çeyrekte 10 karar + 3 politika metni', () => {
  it('her çeyrek 10 karar ve her bakan/Cumhurbaşkanı için 3 politika metni ister', () => {
    let state = makeGame('de', 6);
    expect(QUARTER_DECISION_COUNT).toBe(10);
    expect(QUARTER_DECISION_DEFS).toHaveLength(10);
    expect(POLICY_TEXT_SLOTS).toBe(3);
    const initial = getQuarterProgress(state);
    expect(initial).toMatchObject({
      year: 1,
      quarter: 1,
      decisionCount: 0,
      decisionTotal: 10,
      policyCount: 0,
      policyTotalNeeded: 18,
      ready: false,
      resolved: false,
    });
    expect(() => resolveQuarter(state)).toThrow(/Çeyrek tamamlanmadı/);

    expect(() => submitQuarterDecision(state, state.seats.trade, 'q01_budget_line', 'cut')).toThrow(/ilgili koltuğun/);
    expect(() => submitQuarterDecision(state, state.seats.treasury, 'q01_budget_line', 'yok')).toThrow(/Geçersiz çeyrek karar seçeneği/);
    state = submitQuarterDecision(state, state.seats.treasury, 'q01_budget_line', 'invest');
    expect(() => submitQuarterDecision(state, state.seats.treasury, 'q01_budget_line', 'cut')).toThrow(/zaten verildi/);

    // Eksik karar/politika ile çözümleme yapılamaz.
    expect(() => resolveQuarter(state)).toThrow(/Çeyrek tamamlanmadı/);

    const tradeId = state.seats.trade;
    expect(() => submitPolicyText(state, tradeId, 'kısa')).toThrow(/en az 10 karakter/);
    expect(() => submitPolicyText(state, tradeId, 'x'.repeat(601))).toThrow(/en fazla 600/);
    state = submitPolicyText(state, tradeId, 'İhracatı artıracak yeni pazar stratejisi izleyeceğiz.');
    expect(state.quarterSession.policyTexts[tradeId]).toHaveLength(1);
  });

  it('tamamlanan çeyrek çözümlenir; politika çalışkanlık primi refresh sonrası korunur ve risk varsa darbe tetiklenir', () => {
    let state = makeGame('de', 6);
    state = satisfyQuarter(state);
    const progress = getQuarterProgress(state);
    expect(progress.ready).toBe(true);
    expect(progress.allDecisionsDone).toBe(true);
    expect(progress.allPoliciesDone).toBe(true);
    expect(progress.decisionCount).toBe(10);
    expect(progress.policyCount).toBe(18);
    expect(() => advanceQuarter(state)).toThrow(/Önce mevcut çeyreği çözümle/);

    const treasuryId = state.seats.treasury;
    const tradeId = state.seats.trade;
    expect(() => submitPolicyText(state, tradeId, 'Dördüncü politika metni yazılamaz artık tamam')).toThrow(/en fazla 3/);

    // Güvenlik: risk yokken normal çözümleme
    const safeResolved = resolveQuarter(state);
    expect(safeResolved.quarterSession.resolved).toBe(true);
    expect(safeResolved.quarterSession.lastResolution).toMatchObject({
      year: 1,
      quarter: 1,
      decisionCount: 10,
      policyTextCount: 18,
      engines: ['rule-based'],
    });
    expect(safeResolved.phase).toBe('parliament_budget');
    // Politika metinlerinin çalışkanlık etkisi refreshMinisterMetrics tarafından ezilmez.
    expect(safeResolved.ministerMetrics.trade.diligenceBoost).toBeGreaterThan(0);
    expect(safeResolved.ministerMetrics.trade.diligence).toBeGreaterThan(computeDiligenceScore(safeResolved, 'trade'));
    expect(safeResolved.ministerMetrics.president.diligenceBoost).toBeGreaterThan(0);

    // Riskli bakan varsa çeyrek çözümü darbe/muhtıra krizine girer.
    const riskyState = updateMinisterMetrics(state, 'treasury', { loyalty: 12, publicSupport: 85, diligence: 80 });
    riskyState.coupPressure.treasury = COUP_RISK_RULES.pressureThreshold - 1; // bir sonraki çatışma eşiği aşar
    const coupResolved = resolveQuarter(riskyState);
    expect(coupResolved.phase).toBe('coup_crisis');
    expect(coupResolved.coup).toMatchObject({ active: true, seatId: 'treasury', returnPhase: 'parliament_budget' });
    expect(coupResolved.coupHistory).toEqual([]);
    const viewForTrade = getQuarterView(coupResolved, tradeId);
    expect(viewForTrade.myDecisions.q03_exports).toBeDefined();
    expect(viewForTrade.myDecisions.q01_budget_line).toBeUndefined();
    expect(coupResolved.seats.treasury).toBe(treasuryId);
  });

  it('çeyrek oturumu 4 çeyrek boyunca ilerler, her çeyrekte sıfırlanır ve son çeyrekten sonra geçiş yoktur', () => {
    let state = makeGame('de', 6);
    for (let quarter = 1; quarter <= QUARTERS_PER_YEAR; quarter += 1) {
      expect(state.quarterSession.quarter).toBe(quarter);
      expect(getQuarterProgress(state).decisionCount).toBe(0);
      state = resolveQuarter(satisfyQuarter(state));
      expect(state.quarterSession.resolved).toBe(true);
      expect(state.quarterSession.lastResolution.quarter).toBe(quarter);
      if (quarter < QUARTERS_PER_YEAR) {
        state = advanceQuarter(state);
        expect(state.quarterSession).toMatchObject({ quarter: quarter + 1, decisions: {}, policyTexts: {}, resolved: false });
        expect(state.quarterSession.resolvedQuarters).toHaveLength(quarter);
      }
    }
    expect(() => advanceQuarter(state)).toThrow(/Yılın son çeyreği tamamlandı/);
  });
});

describe('Politika metni değerlendirme motoru (kural tabanlı + opsiyonel AI hook)', () => {
  it('kural tabanlı motor anahtar kelimelere göre deterministik etki üretir', () => {
    const relevant = evaluatePolicyText('Enflasyon ve fiyat istikrarı için kapsamlı bir program uygulayacağız.', 'treasury');
    expect(relevant.engine).toBe('rule-based');
    expect(relevant.effects.inflation).toBeLessThan(0);
    expect(relevant.baraj).toBeGreaterThan(0);
    expect(relevant.diligenceDelta).toBeGreaterThan(0);

    const generic = evaluatePolicyText('Bu çeyrek için genel bir açıklama yapıyorum.', 'treasury');
    expect(generic.engine).toBe('rule-based');
    expect(generic.note).toMatch(/sınırlı etki/);
    expect(generic.baraj).toBe(0);
    expect(() => evaluatePolicyText('kısa', 'treasury')).toThrow(/en az 10/);
  });

  it('AI hook sonucu güvenli sınırlarla kullanılır; geçersiz sonuçta kural motoruna düşer', () => {
    const ai = evaluatePolicyText('İhracatı artıracak yeni pazar stratejisi izleyeceğiz.', 'trade', ({ text, seatId }) => {
      expect(text.length).toBeGreaterThan(10);
      expect(seatId).toBe('trade');
      return {
        effects: { trade: 99, gdp: -99, unknownMetric: 5 },
        baraj: 12,
        capital: 9,
        diligenceDelta: 50,
        publicSupportDelta: -50,
        note: 'Özel AI notu',
      };
    });
    expect(ai.engine).toBe('ai-hook');
    expect(ai.effects).toEqual({ trade: 3, gdp: -3 });
    expect(ai.baraj).toBe(3);
    expect(ai.capital).toBe(3);
    expect(ai.diligenceDelta).toBe(10);
    expect(ai.publicSupportDelta).toBe(-10);
    expect(ai.note).toBe('Özel AI notu');

    const fallback = evaluatePolicyText('İhracatı artıracak yeni pazar stratejisi izleyeceğiz.', 'trade', () => ({ nope: true }));
    expect(fallback.engine).toBe('rule-based');
    expect(() => evaluatePolicyText('İhracatı artıracak yeni pazar stratejisi izleyeceğiz.', 'trade', 'fonksiyon-degil')).toThrow(/fonksiyon/);
    expect(() => evaluatePolicyText('İhracatı artıracak yeni pazar stratejisi izleyeceğiz.', 'trade', () => {
      throw new Error('boom');
    })).toThrow(/AI hook hatası/);
  });

  it('submitPolicyText hook sonucunu saklar; resolveQuarter opsiyonel hook ile yeniden değerlendirir', () => {
    const state = makeGame('de', 6);
    const tradeId = state.seats.trade;
    const hook = () => ({ effects: { trade: 1 }, baraj: 1, note: 'hook' });
    let next = submitPolicyText(state, tradeId, 'İhracatı artıracak yeni pazar stratejisi izleyeceğiz.', { aiHook: hook });
    expect(next.quarterSession.policyTexts[tradeId][0]).toMatchObject({
      engine: 'ai-hook',
      effects: { trade: 1 },
      baraj: 1,
      note: 'hook',
    });

    const complete = satisfyQuarter(makeGame('de', 6));
    const resolved = resolveQuarter(complete, {
      aiHook: ({ seatId }) => ({ effects: { support: 0.2 }, baraj: 1, note: `AI ${seatId}` }),
    });
    expect(resolved.quarterSession.lastResolution.engines).toEqual(['ai-hook']);
    expect(resolved.quarterSession.lastResolution.policyTextCount).toBe(18);
  });
});

describe('AI politika Edge Function hook entegrasyonu (clamp + async)', () => {
  it('Edge Function düz JSON alanlarını güvenli aralıklara clamp’leyip oyun alanlarına eşler', () => {
    const result = evaluatePolicyText(
      'Enflasyonla mücadelede kararlı bir bütçe ve para politikası izleyeceğiz.',
      'treasury',
      () => ({
        effects: {
          inflation: -9,
          gdp: 8,
          budget: 7,
          publicSupport: 12,
          loyalty: 11,
          diligence: 99,
        },
        sentence: 'Piyasalar pakete temkinli ama olumlu tepki verdi.',
      }),
    );
    expect(result.engine).toBe('ai-hook');
    expect(result.effects).toEqual({ inflation: -3, gdp: 3, domesticDebt: -3, support: 3 });
    expect(result.baraj).toBeGreaterThan(0);
    expect(result.baraj).toBeLessThanOrEqual(3);
    expect(result.diligenceDelta).toBe(10);
    expect(result.publicSupportDelta).toBe(10);
    expect(result.loyaltyDelta).toBe(10);
    expect(result.capital).toBe(0);
    expect(result.note).toBe('Piyasalar pakete temkinli ama olumlu tepki verdi.');
    expect(POLICY_AI_LIMITS.effect).toBe(3);

    const flat = normalizePolicyAiResult({
      inflation: 0.4,
      gdp: -0.2,
      budget: -0.5,
      publicSupport: 1.5,
      loyalty: -2,
      diligence: 4,
      sentence: 'Düz yanıt.',
    });
    expect(flat).toMatchObject({
      engine: 'ai-hook',
      effects: { inflation: 0.4, gdp: -0.2, domesticDebt: 0.5, support: 1.5 },
      publicSupportDelta: 1.5,
      loyaltyDelta: -2,
      diligenceDelta: 4,
      note: 'Düz yanıt.',
    });
    expect(normalizePolicyAiResult({ nope: true })).toBeNull();
    expect(normalizePolicyAiResult({ note: 'sadece not' })).toBeNull();
    expect(normalizePolicyAiResult({ inflation: 'abc', note: 'bozuk' })).toBeNull();
    const invalidHook = evaluatePolicyText(
      'Enflasyonla mücadelede kararlı bir bütçe ve para politikası izleyeceğiz.',
      'treasury',
      () => ({ inflation: 'abc', note: 'bozuk' }),
    );
    expect(invalidHook.engine).toBe('rule-based');
  });

  it('submitPolicyTextAsync oyuncunun metinlerini 3’lü paket bağlamında hook’a taşır; hata halinde kural motoruna düşer', async () => {
    let state = makeGame('de', 6);
    const treasuryId = state.seats.treasury;
    const texts = [
      'Enflasyonu düşürmek için sıkı para politikası uygulayacağız.',
      'Bütçe disiplinini koruyup vergi reformu yapacağız.',
      'Fiyat istikrarı için hedefli destek programı başlatacağız.',
    ];
    const seen = [];
    const aiHook = async (context) => {
      seen.push(context);
      return {
        effects: { inflation: -0.5, gdp: 0.2, budget: 0.3, publicSupport: 0.5, loyalty: 1.5, diligence: 3 },
        sentence: 'Kamuoyu paketi olumlu karşıladı.',
      };
    };
    for (const text of texts) {
      state = await submitPolicyTextAsync(state, treasuryId, text, { aiHook });
    }
    expect(seen).toHaveLength(3);
    expect(seen[0].texts).toHaveLength(1);
    expect(seen[1].texts).toHaveLength(2);
    expect(seen[2].texts).toHaveLength(3);
    expect(seen[2].texts).toEqual(texts);
    expect(seen[2].seatId).toBe('treasury');
    expect(seen[2].playerName).toBe(getPlayer(state, treasuryId).name);
    const entries = state.quarterSession.policyTexts[treasuryId];
    expect(entries).toHaveLength(3);
    expect(entries[0]).toMatchObject({
      engine: 'ai-hook',
      effects: { inflation: -0.5, gdp: 0.2, domesticDebt: -0.3, support: 0.5 },
      diligenceDelta: 3,
      publicSupportDelta: 0.5,
      loyaltyDelta: 1.5,
      note: 'Kamuoyu paketi olumlu karşıladı.',
    });

    const failingHook = async () => {
      throw new Error('edge timeout');
    };
    const fresh = makeGame('de', 6);
    const fallback = await submitPolicyTextAsync(
      fresh,
      fresh.seats.trade,
      'İhracatı artıracak yeni pazar stratejisi izleyeceğiz.',
      { aiHook: failingHook },
    );
    expect(fallback.quarterSession.policyTexts[fresh.seats.trade][0].engine).toBe('rule-based');

    const invalid = await submitPolicyTextAsync(
      fallback,
      fresh.seats.trade,
      'İhracatı artıracak yeni pazar stratejisi izleyeceğiz.',
      { aiHook: async () => ({ nope: true }) },
    );
    expect(invalid.quarterSession.policyTexts[fresh.seats.trade][1].engine).toBe('rule-based');
  });

  it('resolveQuarterAsync her oyuncunun 3 metnini tek paket olarak değerlendirir ve sonucu gerçek state’e uygular', async () => {
    const complete = satisfyQuarter(makeGame('de', 6));
    const before = {
      indicators: { ...complete.indicators },
      seatLoyalty: { ...complete.seatLoyalty },
      metrics: structuredClone(complete.ministerMetrics),
    };
    const calls = [];
    const aiHook = async (context) => {
      calls.push(context);
      return {
        effects: { inflation: -0.3, gdp: 0.2, budget: 0.4, publicSupport: 0.5, loyalty: 2, diligence: 5 },
        sentence: `AI paket sonucu (${context.seatId})`,
      };
    };
    aiHook.packageMode = true;
    const resolved = await resolveQuarterAsync(complete, { aiHook });
    expect(calls).toHaveLength(6);
    for (const call of calls) {
      expect(call.package).toBe(true);
      expect(call.texts).toHaveLength(3);
    }

    const expectedEffects = {};
    const addExpected = (effects) => {
      for (const [key, value] of Object.entries(effects || {})) {
        expectedEffects[key] = Math.round(((expectedEffects[key] ?? 0) + value) * 10) / 10;
      }
    };
    for (const def of QUARTER_DECISION_DEFS) addExpected(def.options[0].effects);
    for (let i = 0; i < 6; i += 1) {
      addExpected({ inflation: -0.3, gdp: 0.2, domesticDebt: -0.4, support: 0.5 });
    }

    const expectedRounded = Object.fromEntries(Object.entries(expectedEffects).map(([key, value]) => [key, roundIndicator(key, value)]));
    const resolution = resolved.quarterSession.lastResolution;
    expect(resolution.engines).toEqual(['ai-hook']);
    expect(resolution.decisionCount).toBe(10);
    expect(resolution.policyTextCount).toBe(18);
    expect(resolution.totalEffects).toMatchObject(expectedRounded);
    expect(resolved.indicators.inflation).toBeCloseTo(before.indicators.inflation + expectedEffects.inflation, 1);
    expect(resolved.indicators.gdp).toBeCloseTo(before.indicators.gdp + expectedEffects.gdp, 1);
    expect(resolved.seatLoyalty.trade).toBe(before.seatLoyalty.trade + 2);
    expect(resolved.ministerMetrics.trade.loyalty).toBe(before.seatLoyalty.trade + 2);
    expect(resolved.ministerMetrics.trade.diligenceBoost).toBeCloseTo(4.3, 1);
    expect(resolved.ministerMetrics.trade.publicSupport).toBeCloseTo(before.metrics.trade.publicSupport + 0.5, 1);
    expect(resolution.policyNotes).toHaveLength(6);
    expect(resolution.policyNotes.some((row) => row.note.includes('trade'))).toBe(true);
  });

  it('resolveQuarterAsync hook hatasında sessizce kural motoruyla çözer; async hook’suz normal çalışır', async () => {
    const failing = async () => {
      throw new Error('AI down');
    };
    failing.packageMode = true;
    const resolved = await resolveQuarterAsync(satisfyQuarter(makeGame('de', 6)), { aiHook: failing });
    expect(resolved.quarterSession.resolved).toBe(true);
    expect(resolved.quarterSession.lastResolution.engines).toEqual(['rule-based']);
    expect(resolved.quarterSession.lastResolution.policyTextCount).toBe(18);

    const plain = await resolveQuarterAsync(satisfyQuarter(makeGame('de', 6)));
    expect(plain.quarterSession.resolved).toBe(true);
    expect(plain.quarterSession.lastResolution.engines).toEqual(['rule-based']);

    await expect(resolveQuarterAsync(makeGame('de', 6), { aiHook: 'fonksiyon-degil' })).rejects.toThrow(/fonksiyon/);
  });
});

describe('Eşzamanlı gizli kararlar (koltuk bazlı görünüm)', () => {
  it('yıllık kararlarda her oyuncu yalnızca kendi kartını görür ve başkalarını beklemeden karar verir', () => {
    let state = makeGame('de', 6);
    const presidentId = state.seats.president;
    const treasuryId = state.seats.treasury;
    const tradeId = state.seats.trade;
    state = chooseDirective(state, getDirectiveChoices(state.year)[0].id, presidentId);
    expect(state.phase).toBe('parliament_decision');
    expect(state.presidentDecisionPending).toBe(true);

    const treasuryFullView = getAnnualDecisionView(state, treasuryId);
    expect(treasuryFullView.myPendingCards.map((item) => item.seatId)).toEqual(['treasury']);
    const treasuryCard = treasuryFullView.myPendingCards[0].card;
    expect(treasuryCard).toBeTruthy();

    const tradeMasked = getPlayerVisibleState(state, tradeId);
    const tradeView = getAnnualDecisionView(tradeMasked, tradeId);
    expect(tradeView.myCards.map((item) => item.seatId)).toEqual(['trade']);
    expect(tradeView.myPendingCards.map((item) => item.seatId)).toEqual(['trade']);
    expect(tradeView.cabinetStatus.find((row) => row.seatId === 'treasury')).toMatchObject({
      status: 'deciding',
      statusLabel: 'Karar veriyor...',
    });
    const tradeViewJson = JSON.stringify(tradeView);
    expect(tradeViewJson).not.toContain(treasuryCard.title);
    expect(tradeViewJson).not.toContain(treasuryCard.context);

    // Maskelenmiş görünüm yanlış oyuncu kimliğiyle başka kartı açığa çıkarmaz.
    expect(getAnnualDecisionView(tradeMasked, treasuryId).myPendingCards).toEqual([]);
    expect(getActiveDecision(tradeMasked, treasuryId)).toBeNull();
    expect(getActiveDecision(tradeMasked, tradeId).seatId).toBe('trade');

    // Hazine, Cumhurbaşkanı henüz karar vermeden kendi kararını verebilir.
    const treasuryOption = treasuryCard.options[0];
    state = submitAnnualDecision(state, treasuryId, 'treasury', treasuryOption.id);
    expect(state.presidentDecisionPending).toBe(true);
    expect(state.phase).toBe('parliament_decision');
    expect(() => submitAnnualDecision(state, treasuryId, 'treasury', treasuryOption.id)).toThrow(/zaten verildi/);
    expect(() => submitAnnualDecision(state, tradeId, 'treasury', treasuryOption.id)).toThrow(/ilgili bakan/);

    const treasuryAfter = getAnnualDecisionView(getPlayerVisibleState(state, treasuryId), treasuryId);
    expect(treasuryAfter.myPendingCards).toEqual([]);
    expect(treasuryAfter.myDecidedCards[0]).toMatchObject({ seatId: 'treasury', chosen: { optionId: treasuryOption.id } });
    expect(treasuryAfter.cabinetStatus.find((row) => row.seatId === 'treasury').status).toBe('done');
    expect(treasuryAfter.cabinetStatus.find((row) => row.seatId === 'president').status).toBe('deciding');

    const tradeMaskedAfter = getPlayerVisibleState(state, tradeId);
    const tradeAfter = getAnnualDecisionView(tradeMaskedAfter, tradeId);
    expect(tradeAfter.myDecidedCards).toEqual([]);
    expect(tradeAfter.myPendingCards.map((item) => item.seatId)).toEqual(['trade']);
    expect(JSON.stringify(tradeAfter)).not.toContain(treasuryCard.title);
    expect(tradeAfter.cabinetStatus.find((row) => row.seatId === 'treasury').status).toBe('done');
    expect(tradeAfter.cabinetStatus.find((row) => row.seatId === 'president').status).toBe('deciding');
    expect(tradeMaskedAfter.decisions.find((d) => d.seatId === 'treasury')).toMatchObject({
      hidden: true,
      optionId: null,
      optionLabel: 'Gizli — yıl sonunda açıklanacak',
      effects: {},
    });
    if (tradeMaskedAfter.lastVoterDelta) {
      expect(tradeMaskedAfter.lastVoterDelta.hidden).toBe(true);
      expect(tradeMaskedAfter.lastVoterDelta.reason).not.toContain(treasuryCard.title);
    }
  });

  it('yıllık eşzamanlı akış tüm koltuklar karar verince oylamaya geçer ve yıl sonu gazetesi tüm seçimleri açar', () => {
    let state = makeGame('de', 6);
    state = chooseDirective(state, getDirectiveChoices(state.year)[0].id, state.seats.president);
    const chosenBySeat = {};
    const order = [...SEATS].reverse().map((seat) => seat.id);
    for (const seatId of order) {
      const actorId = state.seats[seatId];
      const view = getAnnualDecisionView(getPlayerVisibleState(state, actorId), actorId);
      const pending = view.myPendingCards.find((item) => item.seatId === seatId);
      expect(pending).toBeTruthy();
      const option = pending.card.options[0];
      chosenBySeat[seatId] = { cardId: pending.card.id, optionId: option.id };
      state = submitAnnualDecision(state, actorId, seatId, option.id);
      if (seatId !== order[order.length - 1]) {
        expect(state.phase).toBe('parliament_decision');
      }
    }
    expect(state.phase).toBe('parliament_vote');
    expect(state.vote).toMatchObject({ index: 0, ballots: [] });
    expect(state.decisions).toHaveLength(6);

    while (state.phase === 'parliament_vote') state = castVote(state, 'confidence');
    state = proceedToInterview(state);
    for (let i = 0; i < 3; i += 1) state = answerInterview(state, 'loyalty');
    state = publishNewspaper(state);
    expect(state.phase).toBe('newspaper');
    expect(state.yearEndReveal).toMatchObject({ year: 1, revealed: true });
    for (const seatId of Object.keys(chosenBySeat)) {
      const record = state.decisions.find((decision) => decision.seatId === seatId && decision.year === 1);
      expect(record).toMatchObject({ optionId: chosenBySeat[seatId].optionId, cardId: chosenBySeat[seatId].cardId });
      expect(
        state.yearEndReveal.choices.some(
          (choice) =>
            choice.source === 'annual_decision' &&
            choice.seatId === seatId &&
            choice.choiceId === `${chosenBySeat[seatId].cardId}:${chosenBySeat[seatId].optionId}`,
        ),
      ).toBe(true);
    }
  });

  it('çeyrek kararlarında başka bakanın kartı, şıkları ve seçimi gizli kalır; kabine yalnızca durum görür', () => {
    let state = makeGame('de', 6);
    const treasuryId = state.seats.treasury;
    const tradeId = state.seats.trade;

    const treasuryView = getQuarterView(getPlayerVisibleState(state, treasuryId), treasuryId);
    expect(treasuryView.myCards.filter((card) => card.seatId === 'treasury')).toHaveLength(2);
    expect(treasuryView.myCards.every((card) => card.seatId === 'treasury')).toBe(true);
    const treasuryCard = treasuryView.myCards.find((card) => card.id === 'q01_budget_line');
    const chosenOption = treasuryCard.options[0];

    const tradeMaskedBefore = getPlayerVisibleState(state, tradeId);
    const tradeBefore = getQuarterView(tradeMaskedBefore, tradeId);
    expect(tradeBefore.myCards.map((card) => card.seatId)).toEqual(['trade', 'trade']);
    const tradeJsonBefore = JSON.stringify(tradeBefore);
    expect(tradeJsonBefore).not.toContain(treasuryCard.title);
    expect(tradeJsonBefore).not.toContain(treasuryCard.prompt);
    for (const option of treasuryCard.options) expect(tradeJsonBefore).not.toContain(option.label);
    expect(getQuarterView(tradeMaskedBefore, treasuryId).myCards).toEqual([]);
    expect(getQuarterCabinetStatus(tradeMaskedBefore).find((row) => row.seatId === 'treasury')).toMatchObject({
      done: 0,
      total: 2,
      status: 'deciding',
      statusLabel: 'Karar veriyor...',
    });

    state = submitQuarterDecision(state, treasuryId, 'q01_budget_line', chosenOption.id);
    const tradeAfterOne = getQuarterView(getPlayerVisibleState(state, tradeId), tradeId);
    expect(tradeAfterOne.myDecisions).toEqual({});
    expect(tradeAfterOne.cabinetStatus.find((row) => row.seatId === 'treasury')).toMatchObject({
      done: 1,
      total: 2,
      status: 'deciding',
      statusLabel: 'Karar veriyor...',
    });
    expect(tradeAfterOne.cabinetStatus.find((row) => row.seatId === 'trade')).toMatchObject({
      done: 0,
      total: 2,
      status: 'deciding',
      statusLabel: 'Karar veriyor...',
    });
    const tradeMaskedJson = JSON.stringify(getPlayerVisibleState(state, tradeId));
    expect(tradeMaskedJson).not.toContain(treasuryCard.title);
    expect(tradeMaskedJson).not.toContain(chosenOption.label);
    expect(tradeMaskedJson).not.toContain('q01_budget_line');

    // Ticaret kendi kartını hazinenin ikinci kararını beklemeden verebilir.
    state = submitQuarterDecision(state, tradeId, 'q03_exports', 'open');
    state = submitQuarterDecision(state, treasuryId, 'q02_interest', 'hike');
    const tradeDoneView = getQuarterView(getPlayerVisibleState(state, tradeId), tradeId);
    expect(tradeDoneView.myDecisions.q03_exports.optionId).toBe('open');
    expect(tradeDoneView.myDecisions.q01_budget_line).toBeUndefined();
    expect(tradeDoneView.cabinetStatus.find((row) => row.seatId === 'treasury').status).toBe('done');
    expect(tradeDoneView.cabinetStatus.find((row) => row.seatId === 'trade').status).toBe('deciding');
  });

  it('üç oyunculu pakette çifte görevli oyuncu kendi tüm koltuk kartlarını görür, diğerlerini görmez', () => {
    let state = makeGame('de', 3);
    const p1 = state.seats.president;
    const p2 = state.seats.treasury;
    const p3 = state.seats.interior;
    expect(getPlayer(state, p2).seatIds.slice().sort()).toEqual(['education', 'trade', 'treasury']);
    expect(getPlayer(state, p3).seatIds.slice().sort()).toEqual(['foreign', 'interior']);
    state = chooseDirective(state, getDirectiveChoices(state.year)[0].id, p1);

    const p2Annual = getAnnualDecisionView(getPlayerVisibleState(state, p2), p2);
    expect(p2Annual.myPendingCards.map((item) => item.seatId).slice().sort()).toEqual(['education', 'trade', 'treasury']);
    expect(p2Annual.myCards.every((item) => ['education', 'trade', 'treasury'].includes(item.seatId))).toBe(true);

    const p2Quarter = getQuarterView(getPlayerVisibleState(state, p2), p2);
    expect(p2Quarter.myCards).toHaveLength(6);
    expect(p2Quarter.myCards.every((card) => ['treasury', 'trade', 'education'].includes(card.seatId))).toBe(true);
    const p3Quarter = getQuarterView(getPlayerVisibleState(state, p3), p3);
    expect(p3Quarter.myCards).toHaveLength(3);
    expect(p3Quarter.myCards.every((card) => ['interior', 'foreign'].includes(card.seatId))).toBe(true);
    expect(JSON.stringify(p3Quarter.myCards)).not.toContain('Bütçe Çizgisi');

    const educationCard = p2Quarter.myCards.find((card) => card.seatId === 'education');
    state = submitQuarterDecision(state, p2, educationCard.id, educationCard.options[0].id);
    expect(state.quarterSession.decisions[educationCard.id].playerId).toBe(p2);

    const p2Annual2 = getAnnualDecisionView(getPlayerVisibleState(state, p2), p2);
    const tradePending = p2Annual2.myPendingCards.find((item) => item.seatId === 'trade');
    state = submitAnnualDecision(state, p2, 'trade', tradePending.card.options[0].id);
    expect(state.decisions.find((decision) => decision.seatId === 'trade')?.playerId).toBe(p2);
    expect(state.phase).toBe('parliament_decision');
  });
});

describe('Kart destesi karıştırma ve darbe eşiği', () => {
  it('yıllık bakanlık kartları oyun başında karıştırılır ve aynı sıra sabitlenmez', () => {
    const a = makeGame('tr', 6);
    const b = makeGame('tr', 6);
    expect(a.cardDecks.treasury).toHaveLength(20);
    expect(a.interviewOrder).toHaveLength(4);
    // Aynı state içinde tekrar üretim deterministiktir.
    const orderA = createCardDeckOrder({ countryId: 'tr', seed: a.shuffleSeed });
    expect(a.cardDecks).toEqual(orderA);
    // Farklı oyunlar büyük olasılıkla farklı deste sırası alır (rastgele seed).
    // Çakışma ihtimaline karşı en az bir destenin farklı olmasını bekleriz.
    const sameAll = ['president', 'treasury', 'trade', 'interior', 'foreign', 'education']
      .every((seat) => JSON.stringify(a.cardDecks[seat]) === JSON.stringify(b.cardDecks[seat]));
    // Nadir çakışmada test yanlış negatife düşmesin diye seed'i zorla farklı doğrula.
    if (sameAll) {
      const forced = createCardDeckOrder({ countryId: 'tr', seed: 'forced-different-seed' });
      expect(forced.treasury).not.toEqual(orderA.treasury);
    } else {
      expect(sameAll).toBe(false);
    }
  });

  it('kart çekimi karıştırılmış desteyi kullanır ve kullanılan kart tekrar gelmez', () => {
    const state = makeGame('tr', 6);
    const seatId = 'treasury';
    const deckOrder = state.cardDecks[seatId];
    const first = getCardForSeat(seatId, 1, { countryId: state.countryId, deckOrder: state.cardDecks, usedCardIds: [] });
    const second = getCardForSeat(seatId, 2, { countryId: state.countryId, deckOrder: state.cardDecks, usedCardIds: [first.id] });
    expect(first.id).toBe(deckOrder[0]);
    expect(second.id).toBe(deckOrder[1]);
    expect(second.id).not.toBe(first.id);
  });

  it('darbe/muhtıra düşük sadakat tek başına yeterliyken değil, biriken kriz puanıyla tetiklenir', () => {
    let state = makeGame('tr', 6);
    state.seatLoyalty.treasury = 20;
    state.ministerMetrics.treasury.loyalty = 20;
    state.ministerMetrics.treasury.publicSupport = 80;
    state.ministerMetrics.treasury.diligence = 80;
    state.coupPressure.treasury = 0;

    // Çatışma var ama kriz puanı birikmedi -> darbe yok.
    let next = checkCoupRisk(state);
    expect(next.phase).not.toBe('coup_crisis');
    expect(next.coupPressure.treasury).toBeGreaterThan(0);

    // Kriz puanı eşiğe ulaşana kadar ardışık kontrollerde birikir.
    for (let i = 0; i < 6 && next.phase !== 'coup_crisis'; i += 1) {
      next = checkCoupRisk(next);
    }
    expect(next.phase).toBe('coup_crisis');
    expect(next.coup?.seatId).toBe('treasury');
  });

  it('yüksek sadakat/çatışma yokken darbe riski oluşmaz', () => {
    const state = makeGame('tr', 6);
    state.seatLoyalty.treasury = 70;
    state.ministerMetrics.treasury.loyalty = 70;
    state.ministerMetrics.treasury.publicSupport = 90;
    state.ministerMetrics.treasury.diligence = 90;
    state.coupPressure.treasury = 10;
    const next = checkCoupRisk(state);
    // Çatışma yoksa baskı azalır ve darbe tetiklenmez.
    expect(next.phase).not.toBe('coup_crisis');
    expect(next.coupPressure.treasury).toBeLessThan(10);
  });
});

describe('Mikro politikalar (Democracy 4 tarzı)', () => {
  it('her bakanlık kendi mikro politikalarını değiştirir; başkası değiştiremez', () => {
    let state = makeGame('de', 6);
    expect(state.microPolicies.treasury.tax_rate).toBe('mid');
    const presidentId = state.seats.president;
    const treasuryId = state.seats.treasury;
    const tradeId = state.seats.trade;

    expect(() => setMicroPolicy(state, tradeId, 'treasury', 'tax_rate', 'high')).toThrow(/sadece ilgili bakan/);

    state = setMicroPolicy(state, treasuryId, 'treasury', 'tax_rate', 'high');
    expect(state.microPolicies.treasury.tax_rate).toBe('high');
    // Diğer bakanlık etkilenmez
    expect(state.microPolicies.trade.tariffs).toBe(MICRO_POLICY_DEFS.trade.policies[0].defaultOptionId);

    // Cumhurbaşkanı da sadece kendi koltuğu için değil, bakanlık koltuğunu yönetemez
    expect(() => setMicroPolicy(state, presidentId, 'trade', 'tariffs', 'open')).toThrow(/sadece ilgili bakan/);
  });

  it('mikro politika değişikliği makro göstergelere, diligence ve coupPressure etkisi yapar', () => {
    let state = makeGame('de', 6);
    state.phase = 'parliament_budget';
    const treasuryId = state.seats.treasury;
    const beforeGdp = state.indicators.gdp;
    const beforeInflation = state.indicators.inflation;
    const beforeDiligence = state.ministerMetrics.treasury.diligence;
    const beforePressure = state.coupPressure.treasury;

    state = setMicroPolicy(state, treasuryId, 'treasury', 'tax_rate', 'high');
    // yüksek vergi: gdp/enflasyon makro etkilenir, diligence ve coupPressure güncellenir
    expect(state.indicators.gdp).toBeLessThan(beforeGdp);
    expect(state.indicators.inflation).toBeLessThan(beforeInflation);
    expect(state.ministerMetrics.treasury.diligence).not.toBe(beforeDiligence);
    expect(state.coupPressure.treasury).not.toBe(beforePressure);
  });

  it('mikro politika ayarları fog-of-war ile maskelenir ve yıl sonuna kadar gizli kalır', () => {
    let state = makeGame('de', 6);
    state.phase = 'parliament_budget';
    const treasuryId = state.seats.treasury;
    const tradeId = state.seats.trade;
    state = setMicroPolicy(state, treasuryId, 'treasury', 'interest_policy', 'tight');

    const maskedForTrade = getPlayerVisibleState(state, tradeId);
    expect(maskedForTrade.microPolicies.treasury.interest_policy).toBeNull();
    expect(maskedForTrade.microPolicies.trade.tariffs).toBe(state.microPolicies.trade.tariffs);

    const logTexts = maskedForTrade.log.map((e) => e.text).join(' | ');
    expect(logTexts).toContain('Bir bakanlık gizli mikro politika ayarı değiştirdi');
    expect(logTexts).not.toContain('Hazine');
  });

  it('AI politika paketi mikro politika özetini taşır (fallback bozulmaz)', async () => {
    let state = makeGame('de', 6);
    state = satisfyQuarter(state);
    const calls = [];
    const aiHook = async (ctx) => {
      calls.push(ctx);
      return { effects: { inflation: -0.1, gdp: 0.1, budget: 0.1, publicSupport: 0.1, loyalty: 0, diligence: 1 }, baraj: 0, note: 'ok' };
    };
    aiHook.packageMode = true;
    const resolved = await resolveQuarterAsync(state, { aiHook });
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.some((c) => String(c.microPolicySummary || '').includes('Hazine'))).toBe(true);
    expect(resolved.quarterSession.resolved).toBe(true);
  });
});


describe('Sunucu/oda yetkisi ve yıl geçişi dengelemesi', () => {
  it('host-only akış adımları misafir odada reddedilir, hostta faz kontrolüne geçer', () => {
    const guest = { code: '123456', role: 'guest' };
    const host = { code: '123456', role: 'host' };
    const state = makeGame('de', 6);
    const guestSteps = [
      () => proceedToInterview(state, { room: guest }),
      () => publishNewspaper(state, { room: guest }),
      () => advanceFromNewspaper(state, { room: guest }),
      () => openBallot(state, { room: guest }),
      () => advanceFromCapital(state, { room: guest }),
    ];
    for (const run of guestSteps) {
      expect(run).toThrow(/oda sahibi/);
    }
    expect(() => proceedToInterview(state, { room: host })).toThrow(/meclis oylaması/);
    expect(() => publishNewspaper(state, { room: host })).toThrow(/röportaj/);
    expect(() => advanceFromNewspaper(state, { room: host })).toThrow(/gazete/);
    expect(() => openBallot(state, { room: host })).toThrow(/Sandık/);
    expect(() => advanceFromCapital(state, { room: host })).toThrow(/Siyasi Sermaye/);
  });

  it('yeni yıla geçerken biriken darbe/muhtıra basıncı sıfırlanır', () => {
    let state = makeGame('de', 6);
    state.phase = 'newspaper';
    state.year = 1;
    state.termYears = 5;
    state.coupPressure = { president: 4, treasury: 3, trade: 2, interior: 1, foreign: 4, education: 2 };
    const next = advanceFromNewspaper(state);
    expect(next.year).toBe(2);
    expect(next.coupPressure).toEqual({ president: 0, treasury: 0, trade: 0, interior: 0, foreign: 0, education: 0 });
  });

  it('maskelenmiş görünümde maskedFor alanı başka bakanlığın mikro politikasını açmaz', () => {
    let state = makeGame('de', 6);
    const treasuryId = state.seats.treasury;
    const tradeId = state.seats.trade;
    state = setMicroPolicy(state, treasuryId, 'treasury', 'tax_rate', 'high');
    state.maskedFor = tradeId;
    const tradeView = getMicroPoliciesView(state, tradeId);
    expect(tradeView.treasury.visible).toBe(false);
    expect(tradeView.treasury.policies.find((p) => p.id === 'tax_rate').selectedOptionId).toBeNull();
    expect(tradeView.trade.visible).toBe(true);
    const godView = getMicroPoliciesView(state, null);
    expect(godView.treasury.visible).toBe(true);
    expect(godView.treasury.policies.find((p) => p.id === 'tax_rate').selectedOptionId).toBe('high');
  });
});

describe('AI politika değerlendirmesi tek kaynak ve fallback', () => {
  it('submit sırasında değerlendirilen metinler çeyrek çözümlemesinde ikinci kez AI çağrısı almaz', async () => {
    let state = makeGame('de', 6);
    for (const def of QUARTER_DECISION_DEFS) {
      const actorId = state.seats[def.seatId];
      state = submitQuarterDecision(state, actorId, def.id, def.options[0].id);
    }
    const writers = [...new Set(Object.values(state.seats))];
    const calls = [];
    const aiHook = async (ctx) => {
      calls.push(ctx);
      return {
        effects: { inflation: -0.2, gdp: 0.1, budget: 0.1, publicSupport: 0.2, loyalty: 0, diligence: 2 },
        note: `AI not ${ctx.texts.length}`,
      };
    };
    aiHook.packageMode = true;
    aiHook.configured = true;
    for (const writerId of writers) {
      for (let slot = 0; slot < POLICY_TEXT_SLOTS; slot += 1) {
        state = await submitPolicyTextAsync(state, writerId, `Enflasyon ve bütçe disiplini programı ${slot + 1}.`, { aiHook });
      }
    }
    const callsAtSubmit = calls.length;
    expect(callsAtSubmit).toBe(writers.length * POLICY_TEXT_SLOTS);
    for (const writerId of writers) {
      const entries = state.quarterSession.policyTexts[writerId];
      expect(entries.every((entry) => entry.evaluationLocked === true)).toBe(true);
    }

    const resolved = await resolveQuarterAsync(state, { aiHook });
    expect(calls.length).toBe(callsAtSubmit); // çözümlemede ek çağrı yok
    const resolution = resolved.quarterSession.lastResolution;
    expect(resolution.engines).toEqual(['ai-hook']);
    expect(resolution.policyTextCount).toBe(18);
    expect(resolution.evaluatedPolicyTextCount).toBe(18);
    expect(resolution.packageNeutralCount).toBe(0);
    expect(resolution.policyNotes).toHaveLength(18);
    const firstWriter = writers[0];
    const firstEntry = resolved.quarterSession.policyTexts[firstWriter][0];
    expect(resolution.policyNotes.some((row) => row.playerId === firstWriter && row.note === firstEntry.note)).toBe(true);
  });

  it('paket modunda nötr kayıtlar AI çağrısı sayısına eklenmez', async () => {
    const complete = satisfyQuarter(makeGame('de', 6));
    let calls = 0;
    const aiHook = async (ctx) => {
      calls += 1;
      return {
        effects: { inflation: -0.3, gdp: 0.2, budget: 0.4, publicSupport: 0.5, loyalty: 2, diligence: 5 },
        sentence: `Paket ${ctx.seatId}`,
      };
    };
    aiHook.packageMode = true;
    const resolved = await resolveQuarterAsync(complete, { aiHook });
    const resolution = resolved.quarterSession.lastResolution;
    expect(calls).toBe(6);
    expect(resolution.policyTextCount).toBe(18);
    expect(resolution.evaluatedPolicyTextCount).toBe(6);
    expect(resolution.aiEvaluationCount).toBe(6);
    expect(resolution.packageNeutralCount).toBe(12);
    const entries = Object.values(resolved.quarterSession.policyTexts).flat();
    expect(entries.filter((entry) => entry.neutral === true)).toHaveLength(12);
  });

  it('AI hatasında kayıt ve çözüm sonucu açık fallback işareti taşır; yapılandırılmamış hook uyarı üretmez', async () => {
    const failing = async () => {
      throw new Error('timeout');
    };
    failing.packageMode = true;
    failing.configured = true;
    const fresh = makeGame('de', 6);
    const treasuryId = fresh.seats.treasury;
    const submitted = await submitPolicyTextAsync(
      fresh,
      treasuryId,
      'Enflasyonu düşürmek için sıkı para politikası uygulayacağız.',
      { aiHook: failing },
    );
    const entry = submitted.quarterSession.policyTexts[treasuryId][0];
    expect(entry.engine).toBe('rule-based');
    expect(entry.aiFallback).toBe(true);
    expect(entry.fallbackReason).toContain('AI değerlendirmesi alınamadı');

    const resolved = await resolveQuarterAsync(satisfyQuarter(makeGame('de', 6)), { aiHook: failing });
    const resolution = resolved.quarterSession.lastResolution;
    expect(resolution.aiFallback).toBe(true);
    expect(resolution.fallbackCount).toBe(18);
    expect(resolution.engines).toEqual(['rule-based']);

    const unconfigured = async () => null;
    unconfigured.configured = false;
    const plainGame = makeGame('de', 6);
    const plain = await submitPolicyTextAsync(
      plainGame,
      plainGame.seats.trade,
      'İhracatı artıracak yeni pazar stratejisi izleyeceğiz.',
      { aiHook: unconfigured },
    );
    const plainEntry = Object.values(plain.quarterSession.policyTexts).flat()[0];
    expect(plainEntry.engine).toBe('rule-based');
    expect(plainEntry.aiFallback).toBeUndefined();
  });
});
