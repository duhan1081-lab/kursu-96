import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import ParliamentScene from './ParliamentScene';
import { createGame, getPlayerVisibleState, setMicroPolicy } from '../../game/engine';

function makeState() {
  let state = createGame({ countryId: 'tr', playerCount: 6, playerNames: ['A','B','C','D','E','F'] });
  state.phase = 'parliament_budget';
  return state;
}

describe('ParliamentScene mikro politika paneli', () => {
  it('kendi bakanlığı düzenlenebilir, diğer bakanlıklar gizli/kitli görünür', () => {
    let state = makeState();
    const treasuryId = state.seats.treasury;
    const tradeId = state.seats.trade;
    state = setMicroPolicy(state, treasuryId, 'treasury', 'tax_rate', 'high');
    const view = getPlayerVisibleState(state, tradeId);

    const html = renderToStaticMarkup(
      <ParliamentScene
        game={view}
        localPlayerId={tradeId}
        onBudget={() => {}}
        onPolicy={() => {}}
        onMicroPolicy={vi.fn()}
        onDirective={() => {}}
        onPresidentDecision={() => {}}
        onDecision={() => {}}
        onVote={() => {}}
        onVeto={() => {}}
        onProceedInterview={() => {}}
        onQuarterDecision={() => {}}
        onPolicyText={vi.fn()}
        onResolveQuarter={() => {}}
        onAdvanceQuarter={() => {}}
        onOpenAi={() => {}}
        keyboardEnabled={false}
        isHost={false}
        online={true}
      />
    );

    expect(html).toContain('Kurum &amp; Mikro Politikalar');
    expect(html).toContain('Bakanlık kurum ayarları');
    expect(html).toContain('Kilitli / Fog of War');
    expect(html).toContain('Gizli (yıl sonunda açılır)');
    // Trade oyuncusu kendi panelini görür (Ticaret başlığı var) ama Hazine değeri gizli
    expect(html).toContain('Ticaret &amp; Sanayi');
  });
});
