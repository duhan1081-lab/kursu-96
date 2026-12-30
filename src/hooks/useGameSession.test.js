import { describe, expect, it } from 'vitest';
import { isAsyncResultStale, STALE_ASYNC_STATE_MESSAGE } from './useGameSession';

describe('applyAsync stale state koruması', () => {
  it('await sırasında state değişmediyse sonuç güncel sayılır', () => {
    const base = { version: 1, phase: 'parliament_budget' };
    expect(isAsyncResultStale(base, base)).toBe(false);
  });

  it('await sırasında gelen yeni state/aksiyon sonucu bayatlatır', () => {
    const base = { version: 1, phase: 'parliament_budget' };
    const synced = { ...base, powerThreshold: 42 };
    expect(isAsyncResultStale(base, synced)).toBe(true);
    expect(STALE_ASYNC_STATE_MESSAGE).toContain('yeniden denenmeli');
  });

  it('state yoksa stale kabul edilmez', () => {
    expect(isAsyncResultStale(null, {})).toBe(false);
    expect(isAsyncResultStale({}, null)).toBe(false);
  });
});
