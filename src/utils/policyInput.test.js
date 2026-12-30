import { describe, it, expect } from 'vitest';
import { isPolicySubmitKey } from './policyInput';

describe('isPolicySubmitKey', () => {
  it('Enter gönderim tetikler, Shift+Enter tetiklemez', () => {
    expect(isPolicySubmitKey({ key: 'Enter' })).toBe(true);
    expect(isPolicySubmitKey({ key: 'Enter', shiftKey: true })).toBe(false);
  });

  it('IME kompozisyonu sırasında veya farklı tuşlarda gönderim yapmaz', () => {
    expect(isPolicySubmitKey({ key: 'Enter', isComposing: true })).toBe(false);
    expect(isPolicySubmitKey({ key: 'Enter', nativeEvent: { isComposing: true } })).toBe(false);
    expect(isPolicySubmitKey({ key: 'Enter', keyCode: 229 })).toBe(false);
    expect(isPolicySubmitKey({ key: 'a' })).toBe(false);
    expect(isPolicySubmitKey(null)).toBe(false);
  });
});
