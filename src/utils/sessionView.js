import { getPlayerVisibleState } from '../game/engine';

/**
 * Odanın çevrimiçi/çevrimdışı durumuna göre ekrana verilecek güvenli oyun
 * görünümünü hesaplar. Çevrimiçi odada oyuncu kimliği (room.playerId) henüz
 * bağlanmadıysa ham state ekrana verilmez.
 */
export function getSessionView(game, room) {
  const online = Boolean(room?.code);
  const actorId = online ? (room?.playerId ?? null) : null;
  if (!game) {
    return { online, actorId, displayGame: null, waitingForPlayer: false };
  }
  if (!online) {
    return { online, actorId: null, displayGame: game, waitingForPlayer: false };
  }
  if (!actorId) {
    return { online, actorId: null, displayGame: null, waitingForPlayer: true };
  }
  return {
    online,
    actorId,
    displayGame: getPlayerVisibleState(game, actorId),
    waitingForPlayer: false,
  };
}

/**
 * Mikro politika değişikliğini kimin adına kaydedeceğimizi seçer.
 * Çevrimiçi modda yalnızca odadaki kendi oyuncu kimliği kullanılır.
 * Pass-and-play'de ekranda seçili aktif oyuncu (ya da ilgili koltuğun oyuncusu)
 * kullanılır; motorun koltuk yetki kontrolüne takılmayı önler.
 */
export function resolveMicroPolicyActor({ online, actorId = null, localActorId = null, seatId = null, state = null }) {
  if (online) return actorId || null;
  return localActorId || state?.seats?.[seatId] || null;
}
