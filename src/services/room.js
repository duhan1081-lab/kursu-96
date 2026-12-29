import { createClient } from '@supabase/supabase-js';

const ROOM_KEY = 'kursu96:room:v1';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

let client = null;
let channel = null;
let localChannel = null;
let activeCode = null;

export function isRoomConfigured() {
  return Boolean(url && anonKey);
}

function getClient() {
  if (!isRoomConfigured()) return null;
  if (!client) client = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

export function generateRoomCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function normalizeRoomCode(value) {
  const digits = String(value ?? '').replace(/\D/g, '').slice(0, 6);
  return digits.length === 6 ? digits : '';
}

function roomStorageKey(code) {
  return `kursu96:room-state:${code}`;
}

export function loadRoomMeta() {
  try {
    const raw = window.localStorage.getItem(ROOM_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveRoomMeta(meta) {
  try {
    if (meta) window.localStorage.setItem(ROOM_KEY, JSON.stringify(meta));
    else window.localStorage.removeItem(ROOM_KEY);
  } catch {
    // ignore
  }
}

export async function createRoom() {
  const code = generateRoomCode();
  const meta = { code, role: 'host', configured: isRoomConfigured(), createdAt: Date.now(), slotId: 'slot1', playerId: 'p1' };
  saveRoomMeta(meta);
  return meta;
}

export async function joinRoom(codeInput) {
  const code = normalizeRoomCode(codeInput);
  if (!code) throw new Error('Oda kodu 6 haneli olmalı.');
  const meta = { code, role: 'guest', configured: isRoomConfigured(), joinedAt: Date.now(), slotId: null, playerId: null };
  saveRoomMeta(meta);
  return meta;
}

export function updateRoomMeta(patch) {
  const current = loadRoomMeta() || {};
  const next = { ...current, ...patch };
  saveRoomMeta(next);
  return next;
}

export function leaveRoom() {
  unsubscribeRoom();
  saveRoomMeta(null);
}

export function unsubscribeRoom() {
  if (channel) {
    try { channel.unsubscribe(); } catch {}
    channel = null;
  }
  if (localChannel) {
    try { localChannel.close(); } catch {}
    localChannel = null;
  }
  activeCode = null;
}

export async function subscribeRoom(code, onStateOrOpts = {}, maybeGetState) {
  let onState;
  let getState;
  if (typeof onStateOrOpts === 'function') {
    onState = onStateOrOpts;
    getState = typeof maybeGetState === 'function' ? maybeGetState : undefined;
  } else {
    onState = onStateOrOpts?.onState;
    getState = onStateOrOpts?.getState;
  }
  const normalized = normalizeRoomCode(code);
  if (!normalized) return { mode: 'none' };
  unsubscribeRoom();
  activeCode = normalized;

  const emitState = (state, source) => {
    if (state && typeof onState === 'function') onState(state, { source });
  };

  // Same-browser-tab fallback (works even without Supabase)
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      localChannel = new BroadcastChannel(`kursu96-room-${normalized}`);
      localChannel.onmessage = (event) => {
        const payload = event?.data;
        if (payload?.type === 'state' && payload.state) emitState(payload.state, 'local-broadcast');
        if (payload?.type === 'request_state') {
          const current = typeof getState === 'function' ? getState() : null;
          if (current) {
            try { localChannel?.postMessage({ type: 'state', state: current, at: Date.now() }); } catch {}
          }
        }
      };
    } catch {
      localChannel = null;
    }
  }

  const supabase = getClient();
  if (!supabase) {
    // Ask other tabs for latest snapshot
    try { localChannel?.postMessage({ type: 'request_state', at: Date.now() }); } catch {}
    return { mode: 'local-fallback', code: normalized };
  }

  channel = supabase.channel(`kursu96-room-${normalized}`, { config: { broadcast: { self: false } } });
  channel.on('broadcast', { event: 'state' }, ({ payload }) => {
    if (payload?.state) emitState(payload.state, 'supabase');
  });
  channel.on('broadcast', { event: 'request_state' }, () => {
    const current = typeof getState === 'function' ? getState() : null;
    if (current && channel) {
      channel.send({ type: 'broadcast', event: 'state', payload: { type: 'state', state: current, at: Date.now() } }).catch(() => {});
    }
  });
  await channel.subscribe();
  // Ask existing peers/host for current snapshot
  try { await channel.send({ type: 'broadcast', event: 'request_state', payload: { at: Date.now() } }); } catch {}
  // Also listen/respond on local channel in case of mixed same-browser tabs
  try { localChannel?.postMessage({ type: 'request_state', at: Date.now() }); } catch {}
  return { mode: 'supabase', code: normalized };
}

export async function pushRoomState(code, state) {
  const normalized = normalizeRoomCode(code);
  if (!normalized || !state) return;
  const payload = { type: 'state', state, at: Date.now() };

  // Local fallback / same-browser tabs
  try {
    const bc = localChannel && activeCode === normalized ? localChannel : (typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(`kursu96-room-${normalized}`) : null);
    bc?.postMessage(payload);
    if (bc && bc !== localChannel) bc.close();
  } catch {
    // ignore
  }

  try { window.localStorage.setItem(roomStorageKey(normalized), JSON.stringify({ at: payload.at, state })); } catch {}

  const supabase = getClient();
  if (!supabase || !channel || activeCode !== normalized) return;
  try {
    await channel.send({ type: 'broadcast', event: 'state', payload });
  } catch {
    // ignore; local mode still works
  }
}

export async function pullRoomState(code) {
  const normalized = normalizeRoomCode(code);
  if (!normalized) return null;
  try {
    const raw = window.localStorage.getItem(roomStorageKey(normalized));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.state ?? null;
  } catch {
    return null;
  }
}
