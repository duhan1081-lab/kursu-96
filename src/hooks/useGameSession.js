import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  applyLobbyJoinRequest,
  createGame,
  createHostedLobby,
  getScene,
  joinLobby,
  normalizeGameState,
} from '../game/engine';
import {
  createRoom as createRoomMeta,
  joinRoom as joinRoomMeta,
  leaveRoom as leaveRoomMeta,
  loadRoomMeta,
  pullRoomState,
  pushRoomState,
  requestRoomSnapshot,
  saveRoomMeta as saveRoomMetaLocal,
  sendRoomAck,
  sendRoomAction,
  subscribeRoom,
  updateRoomMeta,
} from '../services/room';

const GAME_KEY = 'kursu96:game:v1';
const SETUP_KEY = 'kursu96:setup:v1';
export const STALE_ASYNC_STATE_MESSAGE = 'Oyun durumu bu sırada güncellendi; işlem yeniden denenmeli.';

/** Async işlem başladıktan sonra state başka bir commit/state_sync ile değişti mi? */
export function isAsyncResultStale(baseState, latestState) {
  return Boolean(baseState && latestState && baseState !== latestState);
}

function readJson(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadGame() {
  const room = loadRoomMeta();
  // Guests must never restore their own stale local lobby; wait for host snapshot.
  if (room?.code && room.role === 'guest') return null;
  const saved = readJson(GAME_KEY);
  if (!saved || saved.version !== 1 || !saved.phase || !Array.isArray(saved.players) || !saved.indicators) return null;
  if (!getScene(saved.phase) || getScene(saved.phase) === 'setup') return null;
  return normalizeGameState(saved);
}

function loadSetup() {
  const saved = readJson(SETUP_KEY);
  if (!saved || !saved.countryId) return null;
  return saved;
}

function cleanErrorMessage(error) {
  return String(error?.message || error || 'Bilinmeyen bir hata oluştu.').replace(/^\[KÜRSÜ '96\]\s*/, '');
}

function isValidGameState(value) {
  return Boolean(value && value.version === 1 && value.phase && Array.isArray(value.players) && value.indicators);
}

export default function useGameSession() {
  const [game, setGame] = useState(loadGame);
  const [savedSetup, setSavedSetup] = useState(loadSetup);
  const [error, setError] = useState('');
  const [room, setRoom] = useState(loadRoomMeta);
  const gameRef = useRef(game);
  const roomRef = useRef(room);
  const lastPushedRef = useRef('');
  const joinedClientsRef = useRef(new Map());

  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  useEffect(() => {
    roomRef.current = room;
  }, [room]);

  useEffect(() => {
    try {
      if (game) window.localStorage.setItem(GAME_KEY, JSON.stringify(game));
      else window.localStorage.removeItem(GAME_KEY);
    } catch {
      // Depolama kapalıysa oyun bellekte devam eder.
    }
  }, [game]);

  const commit = useCallback((next) => {
    gameRef.current = next;
    setGame(next);
  }, []);

  const applyRoom = useCallback((next) => {
    roomRef.current = next;
    setRoom(next);
    return next;
  }, []);

  useEffect(() => {
    joinedClientsRef.current = new Map();
    lastPushedRef.current = '';
  }, [room?.code]);

  // Room subscription: host answers state requests, guest keeps requesting until snapshot arrives.
  useEffect(() => {
    if (!room?.code) return undefined;
    const code = room.code;
    const role = room.role;
    const clientId = room.clientId;
    let cancelled = false;

    const applyIncomingState = (incoming) => {
      if (cancelled || !isValidGameState(incoming)) return;
      const normalized = normalizeGameState(incoming);
      const serialized = JSON.stringify(normalized);
      if (serialized === lastPushedRef.current) return;
      lastPushedRef.current = serialized;
      gameRef.current = normalized;
      setGame(normalized);
    };

    const handleAction = (action) => {
      const currentRoom = roomRef.current;
      const currentGame = gameRef.current;
      if (cancelled || !currentRoom || currentRoom.role !== 'host' || !currentGame) return;
      if (!action || typeof action !== 'object') return;
      if (action.type !== 'join_lobby') return;
      if (currentGame.phase !== 'lobby') return;

      const key = action.clientId || null;
      if (key && joinedClientsRef.current.has(key)) {
        const existing = joinedClientsRef.current.get(key);
        sendRoomAck(currentRoom.code, { type: 'join_ack', clientId: key, ...existing }).catch(() => {});
        return;
      }

      try {
        const { state: next, ack } = applyLobbyJoinRequest(currentGame, {
          name: action.name,
          avatar: action.avatar,
          clientId: action.clientId,
        });
        if (key) joinedClientsRef.current.set(key, { slotId: ack.slotId, playerId: ack.playerId });
        commit(next);
        sendRoomAck(currentRoom.code, ack).catch(() => {});
      } catch (err) {
        sendRoomAck(currentRoom.code, {
          type: 'join_ack',
          clientId: action.clientId ?? null,
          error: cleanErrorMessage(err),
        }).catch(() => {});
      }
    };

    const handleAck = (ack) => {
      if (cancelled || !ack) return;
      const currentRoom = roomRef.current;
      if (!currentRoom || currentRoom.role !== 'guest') return;
      if (ack.clientId && currentRoom.clientId && ack.clientId !== currentRoom.clientId) return;
      if (ack.error) {
        const meta = updateRoomMeta({ pendingName: '', pendingAvatar: null });
        applyRoom({ ...currentRoom, ...meta, connectionError: ack.error });
        setError(ack.error);
        return;
      }
      if (!ack.playerId || !ack.slotId) return;
      const meta = updateRoomMeta({
        playerId: ack.playerId,
        slotId: ack.slotId,
        pendingName: '',
        pendingAvatar: null,
      });
      applyRoom({ ...currentRoom, ...meta });
    };

    subscribeRoom(code, {
      role,
      clientId,
      // Only host is authoritative and responds to state requests.
      getState: () => (roomRef.current?.role === 'host' ? gameRef.current : null),
      onState: applyIncomingState,
      onAction: handleAction,
      onAck: handleAck,
      onStatus: (status) => {
        if (cancelled) return;
        const prev = roomRef.current;
        if (!prev || prev.code !== code) return;
        applyRoom({
          ...prev,
          mode: status.mode,
          connection: status.status,
          connectionError: status.error || null,
        });
      },
    }).catch((err) => {
      if (!cancelled) setError(cleanErrorMessage(err));
    });

    return () => {
      cancelled = true;
    };
  }, [room?.code, applyRoom, commit]);

  // Push local state to room. Host is authoritative during lobby; guests send join requests instead.
  useEffect(() => {
    if (!room?.code || !game) return;
    if (room.role === 'guest' && game.phase === 'lobby') return;
    const serialized = JSON.stringify(game);
    if (serialized === lastPushedRef.current) return;
    lastPushedRef.current = serialized;
    pushRoomState(room.code, game).catch(() => {});
  }, [room?.code, room?.role, game]);

  const lobbyReady = game?.phase === 'lobby';

  // Guest auto-join: wait for host snapshot, then send a join request until host acks a slot.
  useEffect(() => {
    if (!room?.code || room.role !== 'guest' || room.playerId) return undefined;
    if (!lobbyReady) return undefined;
    const name = (room.pendingName || '').trim();
    if (!name) return undefined;
    const avatar = room.pendingAvatar || 'treasury';
    const send = () =>
      sendRoomAction(room.code, {
        type: 'join_lobby',
        name,
        avatar,
        clientId: room.clientId,
      }).catch(() => {});
    send();
    const timer = window.setInterval(send, 1500);
    return () => window.clearInterval(timer);
  }, [
    room?.code,
    room?.role,
    room?.playerId,
    room?.pendingName,
    room?.pendingAvatar,
    room?.clientId,
    lobbyReady,
  ]);

  const apply = useCallback(
    (fn) => {
      const current = gameRef.current;
      if (!current) return null;
      try {
        const next = fn(current);
        if (!next) return null;
        commit(next);
        setError('');
        return next;
      } catch (err) {
        setError(cleanErrorMessage(err));
        return null;
      }
    },
    [commit],
  );

  const applyAsync = useCallback(
    async (fn) => {
      const current = gameRef.current;
      if (!current) return null;
      try {
        const next = await fn(current);
        if (!next) return null;
        if (isAsyncResultStale(current, gameRef.current)) {
          // Await sırasında gelen state_sync veya başka bir aksiyon daha yeni state üretti;
          // eski taban üzerinden hesaplanan sonucu ezmeden iptal et.
          setError(STALE_ASYNC_STATE_MESSAGE);
          return null;
        }
        commit(next);
        setError('');
        return next;
      } catch (err) {
        setError(cleanErrorMessage(err));
        return null;
      }
    },
    [commit],
  );

  const startGame = useCallback(
    (setup) => {
      const cleanSetup = {
        countryId: setup.countryId,
        playerCount: Number(setup.playerCount),
        playerNames: [...setup.playerNames],
        mode: setup.mode || 'standard',
        guided: Boolean(setup.guided),
        policyTextSlots: setup.policyTextSlots ?? null,
      };
      try {
        window.localStorage.setItem(SETUP_KEY, JSON.stringify(cleanSetup));
      } catch {
        // yoksay
      }
      setSavedSetup(cleanSetup);
      commit(createGame(cleanSetup));
      setError('');
    },
    [commit],
  );

  const quitToSetup = useCallback(() => {
    commit(null);
    setError('');
  }, [commit]);

  const restartSameSetup = useCallback(() => {
    if (!savedSetup) return;
    commit(createGame(savedSetup));
    setError('');
  }, [commit, savedSetup]);

  const startLobbyGame = useCallback(
    (setup = {}, explicitRoomCode = null) => {
      const code = explicitRoomCode ?? roomRef.current?.code ?? null;
      const names = Array.isArray(setup.playerNames) ? [...setup.playerNames] : [];
      const hostName = (setup.hostName || names[0] || 'Oyuncu 1').trim() || 'Oyuncu 1';
      const hostAvatar = setup.hostAvatar || setup.playerAvatars?.[0] || 'president';
      const cleanSetup = {
        countryId: setup.countryId || 'tr',
        playerCount: Number(setup.playerCount || 6),
        hostName,
        hostAvatar,
        roomCode: code,
        playerNames: names,
        mode: setup.mode || 'standard',
        guided: Boolean(setup.guided),
        policyTextSlots: setup.policyTextSlots ?? null,
      };
      try {
        window.localStorage.setItem(
          SETUP_KEY,
          JSON.stringify({ countryId: cleanSetup.countryId, playerCount: cleanSetup.playerCount, playerNames: cleanSetup.playerNames, mode: cleanSetup.mode, guided: cleanSetup.guided, policyTextSlots: cleanSetup.policyTextSlots }),
        );
      } catch {
        // ignore
      }
      setSavedSetup({ countryId: cleanSetup.countryId, playerCount: cleanSetup.playerCount, playerNames: cleanSetup.playerNames, mode: cleanSetup.mode, guided: cleanSetup.guided, policyTextSlots: cleanSetup.policyTextSlots });

      const next = createHostedLobby({
        countryId: cleanSetup.countryId,
        playerCount: cleanSetup.playerCount,
        hostName: cleanSetup.hostName,
        hostAvatar: cleanSetup.hostAvatar,
        roomCode: code,
        mode: cleanSetup.mode,
        guided: cleanSetup.guided,
        policyTextSlots: cleanSetup.policyTextSlots,
      });

      // Online room: only Slot 1 (host) is filled; others stay empty silhouettes.
      // Pass-and-play (no room): prefill all slots from setup for convenience.
      if (!code && names.length > 0) {
        next.lobby.slots.forEach((slot, i) => {
          if (i === 0) return;
          const name = (names[i] || '').trim();
          const avatar = setup.playerAvatars?.[i];
          slot.name = name;
          slot.connected = Boolean(name);
          if (avatar) slot.avatar = avatar;
          if (next.players[i]) {
            next.players[i].name = name || `Oyuncu ${i + 1}`;
            next.players[i].avatar = slot.avatar;
          }
        });
      }

      if (code) {
        const currentRoom = roomRef.current;
        const meta = updateRoomMeta({
          code,
          role: currentRoom?.role || 'host',
          slotId: 'slot1',
          playerId: next.players[0]?.id || 'p1',
        });
        applyRoom({ ...(currentRoom || {}), ...meta });
      }
      commit(next);
      setError('');
    },
    [commit, applyRoom],
  );

  const clearError = useCallback(() => setError(''), []);

  const hostRoom = useCallback(
    async (setup = {}) => {
      const meta = await createRoomMeta();
      applyRoom(meta);
      const fallback = savedSetup || {};
      const names = Array.isArray(setup.playerNames) && setup.playerNames.length > 0 ? setup.playerNames : fallback.playerNames || [];
      const payload = {
        countryId: setup.countryId || fallback.countryId || 'tr',
        playerCount: Number(setup.playerCount || fallback.playerCount || 6),
        hostName: setup.hostName || names[0] || 'Oyuncu 1',
        hostAvatar: setup.hostAvatar || setup.playerAvatars?.[0] || 'president',
        playerNames: names,
        playerAvatars: setup.playerAvatars || [],
      };
      // "Oda Kur" immediately creates the authoritative lobby and opens LobbyScene.
      startLobbyGame(payload, meta.code);
      return meta;
    },
    [applyRoom, savedSetup, startLobbyGame],
  );

  const joinRoom = useCallback(
    async (code, identity = {}) => {
      const meta = await joinRoomMeta(code);
      const withIdentity = {
        ...meta,
        pendingName: (identity.name || '').trim().slice(0, 24),
        pendingAvatar: identity.avatar || null,
        connection: 'connecting',
        connectionError: null,
      };
      saveRoomMetaLocal(withIdentity);
      applyRoom(withIdentity);
      // Never create/restore a local lobby for guests; host snapshot defines room capacity/slots.
      let remote = null;
      if (!withIdentity.configured) remote = await pullRoomState(withIdentity.code);
      if (remote && isValidGameState(remote)) {
        const normalized = normalizeGameState(remote);
        lastPushedRef.current = JSON.stringify(normalized);
        commit(normalized);
      } else {
        commit(null);
      }
      return withIdentity;
    },
    [commit, applyRoom],
  );

  const requestJoinLobby = useCallback(
    (payload = {}) => {
      const currentRoom = roomRef.current;
      if (!currentRoom?.code) return null;
      if (currentRoom.role !== 'guest') return null;
      const name = String(payload.name || '').trim().slice(0, 24);
      if (!name) {
        setError('Lütfen adını yaz.');
        return null;
      }
      const meta = updateRoomMeta({
        pendingName: name,
        pendingAvatar: payload.avatar || currentRoom.pendingAvatar || 'treasury',
      });
      const next = { ...currentRoom, ...meta };
      applyRoom(next);
      return next;
    },
    [applyRoom],
  );

  const bindRoomPlayer = useCallback(
    (slotId, playerId) => {
      const meta = updateRoomMeta({ slotId, playerId });
      applyRoom(meta);
      return meta;
    },
    [applyRoom],
  );

  const refreshRoomSnapshot = useCallback(() => {
    const currentRoom = roomRef.current;
    if (!currentRoom?.code) return;
    requestRoomSnapshot(currentRoom.code).catch(() => {});
  }, []);

  const leaveRoom = useCallback(() => {
    leaveRoomMeta();
    joinedClientsRef.current = new Map();
    applyRoom(null);
    commit(null);
    setError('');
  }, [applyRoom, commit]);

  return useMemo(
    () => ({
      game,
      apply,
      applyAsync,
      startGame,
      startLobbyGame,
      quitToSetup,
      restartSameSetup,
      savedSetup,
      error,
      clearError,
      room,
      hostRoom,
      joinRoom,
      leaveRoom,
      bindRoomPlayer,
      requestJoinLobby,
      refreshRoomSnapshot,
      joinLobby,
    }),
    [
      game,
      apply,
      applyAsync,
      startGame,
      startLobbyGame,
      quitToSetup,
      restartSameSetup,
      savedSetup,
      error,
      clearError,
      room,
      hostRoom,
      joinRoom,
      leaveRoom,
      bindRoomPlayer,
      requestJoinLobby,
      refreshRoomSnapshot,
    ],
  );
}
