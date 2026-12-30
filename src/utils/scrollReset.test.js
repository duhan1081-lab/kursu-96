import { describe, it, expect } from 'vitest';
import { getScrollResetKey } from './scrollReset';
import { createGame, getPlayerVisibleState, setMicroPolicy, submitQuarterDecision } from '../game/engine';

function makeState() {
  const state = createGame({ countryId: 'tr', playerCount: 6, playerNames: ['A', 'B', 'C', 'D', 'E', 'F'] });
  state.phase = 'parliament_budget';
  return state;
}

describe('getScrollResetKey', () => {
  it('oyun yokken setup, oyun varken kimlik ve faz anahtarı döner', () => {
    expect(getScrollResetKey(null)).toBe('setup');
    expect(getScrollResetKey(undefined)).toBe('setup');
    const state = makeState();
    expect(getScrollResetKey(state)).toBe(`${state.id}|parliament_budget`);
  });

  it('karar, mikro politika ve state_sync güncellemelerinde değişmez', () => {
    const base = makeState();
    const key = getScrollResetKey(base);

    const withDecision = submitQuarterDecision(base, base.seats.treasury, 'q01_budget_line', 'cut');
    expect(getScrollResetKey(withDecision)).toBe(key);

    const withMicro = setMicroPolicy(base, base.seats.treasury, 'treasury', 'tax_rate', 'high');
    expect(getScrollResetKey(withMicro)).toBe(key);

    // Online state_sync farklı oyuncu için maskelenmiş yeni bir nesne üretse bile anahtar aynı kalır.
    const synced = getPlayerVisibleState(withDecision, base.seats.trade);
    expect(synced).not.toBe(withDecision);
    expect(getScrollResetKey(synced)).toBe(key);

    const altSteps = {
      ...base,
      decisionIndex: 4,
      vote: { index: 3, ballots: [{}, {}, {}] },
      interview: { step: 2, answers: ['a', 'b'] },
      election: { kingmakerIndex: 1, kingmakerVotes: ['x'] },
    };
    expect(getScrollResetKey(altSteps)).toBe(key);
  });

  it('gerçek faz değişiminde ve yeni oyunda değişir', () => {
    const base = makeState();
    const key = getScrollResetKey(base);
    expect(getScrollResetKey({ ...base, phase: 'parliament_vote' })).not.toBe(key);
    expect(getScrollResetKey({ ...base, id: 'game-yeni' })).not.toBe(key);
  });
});
