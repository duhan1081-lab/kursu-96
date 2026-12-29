import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createGame, createLobbyGame, getScene, joinLobby, normalizeGameState } from '../game/engine';
import { createRoom as createRoomMeta, joinRoom as joinRoomMeta, leaveRoom as leaveRoomMeta, loadRoomMeta, pullRoomState, pushRoomState, subscribeRoom, updateRoomMeta, saveRoomMeta as saveRoomMetaLocal } from '../services/room';

const GAME_KEY = 'kursu96:game:v1';
const SETUP_KEY = 'kursu96:setup:v1';

function readJson(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadGame() {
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
  const lastPushedRef = useRef('');

  useEffect(() => {
    gameRef.current = game;
  }, [game]);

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

  // Room subscription
  useEffect(() => {
    if (!room?.code) return undefined;
    let cancelled = false;
    subscribeRoom(
      room.code,
      (incoming) => {
        if (cancelled || !isValidGameState(incoming)) return;
        const normalized = normalizeGameState(incoming);
        const serialized = JSON.stringify(normalized);
        if (serialized === lastPushedRef.current) return;
        gameRef.current = normalized;
        setGame(normalized);
      },
      () => gameRef.current,
    ).then((info) => {
      if (!cancelled && info?.mode) {
        setRoom((prev) => (prev && prev.code === room.code && prev.mode !== info.mode ? { ...prev, mode: info.mode } : prev));
      }
    }).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [room?.code]);

  // Push local state to room
  useEffect(() => {
    if (!room?.code || !game) return;
    const serialized = JSON.stringify(game);
    if (serialized === lastPushedRef.current) return;
    lastPushedRef.current = serialized;
    pushRoomState(room.code, game).catch(() => {});
  }, [room?.code, game]);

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

  const startGame = useCallback(
    (setup) => {
      const cleanSetup = {
        countryId: setup.countryId,
        playerCount: Number(setup.playerCount),
        playerNames: [...setup.playerNames],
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

  const startLobbyGame = useCallback((setup) => {
    const cleanSetup = {
      countryId: setup.countryId,
      playerCount: Number(setup.playerCount),
      hostName: setup.hostName || (setup.playerNames?.[0] ?? 'Oyuncu 1'),
      hostAvatar: setup.hostAvatar || 'president',
      roomCode: setup.roomCode ?? room?.code ?? null,
      playerNames: [...(setup.playerNames || [])],
    };
    try { window.localStorage.setItem(SETUP_KEY, JSON.stringify({ countryId: cleanSetup.countryId, playerCount: cleanSetup.playerCount, playerNames: cleanSetup.playerNames })); } catch {}
    setSavedSetup({ countryId: cleanSetup.countryId, playerCount: cleanSetup.playerCount, playerNames: cleanSetup.playerNames });
    const next = createLobbyGame(cleanSetup);
    // Prefill ONLY host slot. Other slots stay empty silhouettes so players can join by code.
    const hostAvatar = setup.hostAvatar || setup.playerAvatars?.[0] || 'president';
    const hostName = (setup.hostName || setup.playerNames?.[0] || 'Oyuncu 1').trim() || 'Oyuncu 1';
    next.lobby.slots.forEach((slot, i) => {
      if (i === 0) {
        slot.name = hostName;
        slot.avatar = hostAvatar;
        slot.connected = true;
        slot.isHost = true;
      } else {
        slot.name = '';
        slot.connected = false;
        slot.isHost = false;
        // keep avatar preset as visual hint but slot is empty
        slot.avatar = setup.playerAvatars?.[i] || slot.avatar;
      }
      if (next.players[i]) {
        next.players[i].name = slot.name || `Oyuncu ${i + 1}`;
        next.players[i].avatar = slot.avatar;
      }
    });
    // Ensure room host identity is bound
    if (room?.code) {
      const meta = updateRoomMeta({ slotId: 'slot1', playerId: next.players[0]?.id || 'p1' });
      setRoom(meta);
    }
    commit(next);
    setError('');
  }, [commit, room?.code]);

  const clearError = useCallback(() => setError(''), []);

  const hostRoom = useCallback(async () => {
    const meta = await createRoomMeta();
    setRoom(meta);
    return meta;
  }, []);

  const joinRoom = useCallback(async (code, identity = {}) => {
    const meta = await joinRoomMeta(code);
    const withIdentity = {
      ...meta,
      pendingName: (identity.name || '').trim().slice(0, 24),
      pendingAvatar: identity.avatar || null,
    };
    saveRoomMetaLocal(withIdentity);
    setRoom(withIdentity);
    const remote = await pullRoomState(withIdentity.code);
    if (remote && isValidGameState(remote)) {
      commit(normalizeGameState(remote));
    }
    return withIdentity;
  }, [commit]);

  const bindRoomPlayer = useCallback((slotId, playerId) => {
    const meta = updateRoomMeta({ slotId, playerId });
    setRoom(meta);
    return meta;
  }, []);

  const leaveRoom = useCallback(() => {
    leaveRoomMeta();
    setRoom(null);
  }, []);

  return useMemo(
    () => ({ game, apply, startGame, startLobbyGame, quitToSetup, restartSameSetup, savedSetup, error, clearError, room, hostRoom, joinRoom, leaveRoom, bindRoomPlayer }),
    [game, apply, startGame, startLobbyGame, quitToSetup, restartSameSetup, savedSetup, error, clearError, room, hostRoom, joinRoom, leaveRoom, bindRoomPlayer],
  );
}
