/**
 * Politika metni alanında Enter'ın gönderim tetikleyip tetiklemeyeceğini belirler.
 * Shift+Enter yeni satır açar; IME kompozisyonu sırasındaki Enter gönderim yapmaz.
 */
export function isPolicySubmitKey(event) {
  if (!event || event.key !== 'Enter' || event.shiftKey) return false;
  if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return false;
  return true;
}
