import { describe, expect, it } from 'vitest';
import { createGame, setMicroPolicy } from '../game/engine';
import { getSessionView, resolveMicroPolicyActor } from './sessionView';

function makeGame() {
  let state = createGame({ countryId: 'tr', playerCount: 6, playerNames: ['A', 'B', 'C', 'D', 'E', 'F'] });
  state.phase = 'parliament_budget';
  state = setMicroPolicy(state, state.seats.treasury, 'treasury', 'tax_rate', 'high');
  return state;
}

describe('getSessionView online/offline görünüm güvenliği', () => {
  it('çevrimdışı oyunda ham oyunu döner', () => {
    const game = makeGame();
    const view = getSessionView(game, null);
    expect(view.online).toBe(false);
    expect(view.waitingForPlayer).toBe(false);
    expect(view.displayGame).toBe(game);
  });

  it('çevrimiçi odada playerId bağlanmadan ham state ekrana verilmez', () => {
    const game = makeGame();
    const view = getSessionView(game, { code: '123456', role: 'guest' });
    expect(view.online).toBe(true);
    expect(view.actorId).toBeNull();
    expect(view.waitingForPlayer).toBe(true);
    expect(view.displayGame).toBeNull();
  });

  it('çevrimiçi odada playerId bağlanınca oyuncuya maskelenmiş görünüm verilir', () => {
    const game = makeGame();
    const tradeId = game.seats.trade;
    const view = getSessionView(game, { code: '123456', role: 'guest', playerId: tradeId });
    expect(view.waitingForPlayer).toBe(false);
    expect(view.actorId).toBe(tradeId);
    expect(view.displayGame).not.toBe(game);
    expect(view.displayGame.maskedFor).toBe(tradeId);
    expect(view.displayGame.microPolicies.treasury.tax_rate).toBeNull();
    expect(view.displayGame.microPolicies.trade.tariffs).not.toBeNull();
  });
});

describe('resolveMicroPolicyActor pass-and-play / online yetki', () => {
  const state = makeGame();

  it('pass-and-play ekrandaki aktif oyuncuyu kullanır', () => {
    const activeId = state.seats.trade;
    expect(resolveMicroPolicyActor({ online: false, localActorId: activeId, seatId: 'trade', state })).toBe(activeId);
  });

  it('pass-and-play aktif oyuncu yoksa ilgili koltuğun oyuncusuna düşer', () => {
    expect(resolveMicroPolicyActor({ online: false, localActorId: null, seatId: 'treasury', state })).toBe(
      state.seats.treasury,
    );
  });

  it('çevrimiçi modda yalnızca odadaki kendi kimliğini kabul eder', () => {
    expect(
      resolveMicroPolicyActor({
        online: true,
        actorId: state.seats.trade,
        localActorId: state.seats.treasury,
        seatId: 'treasury',
        state,
      }),
    ).toBe(state.seats.trade);
    expect(
      resolveMicroPolicyActor({
        online: true,
        actorId: null,
        localActorId: state.seats.treasury,
        seatId: 'treasury',
        state,
      }),
    ).toBeNull();
  });
});
