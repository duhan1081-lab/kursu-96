import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import ParliamentScene from './ParliamentScene';
import { createGame, getPlayerVisibleState, setMicroPolicy, submitPolicyText, submitPolicyTextAsync } from '../../game/engine';

function makeState() {
  let state = createGame({ countryId: 'tr', playerCount: 6, playerNames: ['A','B','C','D','E','F'] });
  state.phase = 'parliament_budget';
  return state;
}

function renderScene(game, localPlayerId, overrides = {}) {
  return renderToStaticMarkup(
    <ParliamentScene
      game={game}
      localPlayerId={localPlayerId}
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
      {...overrides}
    />
  );
}

describe('ParliamentScene mikro politika paneli', () => {
  it('kendi bakanlığı düzenlenebilir, diğer bakanlıklar gizli/kitli görünür', () => {
    let state = makeState();
    const treasuryId = state.seats.treasury;
    const tradeId = state.seats.trade;
    state = setMicroPolicy(state, treasuryId, 'treasury', 'tax_rate', 'high');
    const view = getPlayerVisibleState(state, tradeId);

    const html = renderScene(view, tradeId);

    expect(html).toContain('Kurum &amp; Mikro Politikalar');
    expect(html).toContain('Bakanlık kurum ayarları');
    expect(html).toContain('Kilitli / Fog of War');
    expect(html).toContain('Gizli (yıl sonunda açılır)');
    // Trade oyuncusu kendi panelini görür (Ticaret başlığı var) ama Hazine değeri gizli
    expect(html).toContain('Ticaret &amp; Sanayi');
  });
});

describe('ParliamentScene politika yazımı', () => {
  it('kaydedilen politika metni listede "Kaydedildi" rozetiyle ve sayaçla görünür', () => {
    const base = makeState();
    const treasuryId = base.seats.treasury;
    const text = 'Enflasyonu düşürmek için sıkı para politikası uygulayacağız.';
    const state = submitPolicyText(base, treasuryId, text);
    const view = getPlayerVisibleState(state, treasuryId);

    const html = renderScene(view, treasuryId);

    expect(html).toContain('Politika Yazımı');
    expect(html).toContain('(1/3)');
    expect(html).toContain('Kaydedildi');
    expect(html).toContain('1. politika');
    expect(html).toContain('Enflasyonu düşürmek için sıkı para politikası');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('Enter: gönder');
    expect(html).toContain('Shift+Enter: yeni satır');
    expect(html).toContain('Politika Metnini Gönder');
  });

  it('başka oyuncunun politika metni ve rozeti kendi görünümüne sızmaz', () => {
    const base = makeState();
    const treasuryId = base.seats.treasury;
    const tradeId = base.seats.trade;
    const text = 'Enflasyonu düşürmek için sıkı para politikası uygulayacağız.';
    const state = submitPolicyText(base, treasuryId, text);
    const tradeView = getPlayerVisibleState(state, tradeId);

    const html = renderScene(tradeView, tradeId);

    expect(html).not.toContain('Enflasyonu düşürmek için sıkı para politikası');
    expect(html).not.toContain('1. politika');
    expect(html).toContain('(0/3)');
  });

  it('AI fallback olduğunda politika kaydında açık uyarı rozeti gösterilir', async () => {
    const base = makeState();
    const treasuryId = base.seats.treasury;
    const failingHook = async () => {
      throw new Error('timeout');
    };
    failingHook.configured = true;
    const state = await submitPolicyTextAsync(
      base,
      treasuryId,
      'Enflasyonu düşürmek için sıkı para politikası uygulayacağız.',
      { aiHook: failingHook },
    );
    const view = getPlayerVisibleState(state, treasuryId);
    const html = renderScene(view, treasuryId);
    expect(html).toContain('AI uyarısı');
    expect(html).toContain('kural tabanlı motor kullanıldı');
  });
});
