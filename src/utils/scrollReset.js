/**
 * Sayfanın en üste alınması gereken anı belirleyen saf anahtar.
 *
 * Yalnızca oyun kimliği ve gerçek faz değişimi anahtara girer; karar seçimi,
 * oy sırası, röportaj adımı, seçim alt adımları, mikro politika değişikliği
 * veya Realtime `state_sync` ile gelen içerik güncellemeleri anahtarı
 * değiştirmez. Böylece oyuncu bu işlemlerden sonra kaldığı yerden devam eder.
 */
export function getScrollResetKey(game) {
  if (!game) return 'setup';
  return `${game.id ?? 'game'}|${game.phase ?? 'unknown'}`;
}
