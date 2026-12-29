import { createClient } from '@supabase/supabase-js';

const ROOM_KEY = 'kursu96:room:v1';
const ROOM_STATE_PREFIX = 'kursu96:room-state:';
const ROOM_CHANNEL_PREFIX = 'kursu96-room-';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

let client = null;
let clientError = null;
let channel = null;
let localChannel = null;
let activeCode = null;
let activeMode = 'none';
let activeSubId = 0;
let activeHandlers = {};
let channelReadyPromise = null;
let requestTimer = null;

export function isRoomConfigured() {
  return Boolean(supabaseUrl && supabaseKey);
}

export function getRoomConfigError() {
  return clientError;
}

function getClient() {
  if (!isRoomConfigured()) return null;
  if (client) return client;
  try {
    // Both legacy anon keys and new sb_publishable_... keys are accepted here.
    client = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    clientError = null;
    return client;
  } catch (error) {
    clientError = error?.message || 'Supabase istemcisi oluşturulamadı.';
    return null;
  }
}

function makeClientId() {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  } catch {
    // ignore
  }
  return `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function generateRoomCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function normalizeRoomCode(value) {
  const digits = String(value ?? '').replace(/\D/g, '').slice(0, 6);
  return digits.length === 6 ? digits : '';
}

function roomStorageKey(code) {
  return `${ROOM_STATE_PREFIX}${code}`;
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
  const meta = {
    code,
    role: 'host',
    configured: isRoomConfigured(),
    createdAt: Date.now(),
    slotId: 'slot1',
    playerId: 'p1',
    clientId: makeClientId(),
  };
  saveRoomMeta(meta);
  return meta;
}

export async function joinRoom(codeInput) {
  const code = normalizeRoomCode(codeInput);
  if (!code) throw new Error('Oda kodu 6 haneli olmalı.');
  const meta = {
    code,
    role: 'guest',
    configured: isRoomConfigured(),
    joinedAt: Date.now(),
    slotId: null,
    playerId: null,
    clientId: makeClientId(),
    pendingName: '',
    pendingAvatar: null,
  };
  saveRoomMeta(meta);
  return meta;
}

export function updateRoomMeta(patch) {
  const current = loadRoomMeta() || {};
  const next = { ...current, ...patch };
  saveRoomMeta(next);
  return next;
}

export function describeRoomConnection(room) {
  if (!room?.code) {
    return isRoomConfigured()
      ? { label: 'Canlı Bağlantı Hazır (Supabase)', tone: 'ok', connected: true }
      : { label: 'Yerel Yedek (Sadece Aynı Cihaz)', tone: 'warn', connected: false };
  }
  if (room.mode === 'supabase') {
    return { label: 'Canlı Bağlantı (Supabase)', tone: 'ok', connected: true };
  }
  if (room.mode === 'local-fallback') {
    if (room.configured) {
      return {
        label: 'Bağlantı Kurulamadı (Yerel Yedek)',
        tone: 'error',
        connected: false,
        warning: 'Supabase Realtime bağlantısı kurulamadı. Oda şu anda yalnızca aynı cihaz/sekmede çalışıyor.',
      };
    }
    return {
      label: 'Yerel Yedek (Sadece Aynı Cihaz)',
      tone: 'warn',
      connected: false,
      warning: 'Supabase env yok (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). Bu lobi yalnızca aynı cihaz/sekmede senkron olur; farklı cihazlar birbirini göremez.',
    };
  }
  if (room.configured) {
    return { label: 'Bağlanıyor...', tone: 'wait', connected: false };
  }
  return {
    label: 'Yerel Yedek (Sadece Aynı Cihaz)',
    tone: 'warn',
    connected: false,
    warning: 'Supabase env yok (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). Bu lobi yalnızca aynı cihaz/sekmede senkron olur; farklı cihazlar birbirini göremez.',
  };
}

export function leaveRoom() {
  unsubscribeRoom();
  saveRoomMeta(null);
}

export function unsubscribeRoom() {
  activeSubId += 1;
  activeHandlers = {};
  activeMode = 'none';
  if (requestTimer) {
    clearTimeout(requestTimer);
    requestTimer = null;
  }
  if (channel) {
    try {
      channel.unsubscribe();
    } catch {
      // ignore
    }
    channel = null;
  }
  if (localChannel) {
    try {
      localChannel.close();
    } catch {
      // ignore
    }
    localChannel = null;
  }
  channelReadyPromise = null;
  activeCode = null;
}

function handleIncoming(type, payload, source) {
  if (!payload) return;
  if (type === 'state_sync' || type === 'state') {
    const state = payload.state ?? null;
    if (state && typeof activeHandlers.onState === 'function') {
      activeHandlers.onState(state, { source, event: type });
    }
    return;
  }
  if (type === 'state_request') {
    if (activeHandlers.role === 'host' && typeof activeHandlers.getState === 'function') {
      const state = activeHandlers.getState();
      if (state) {
        sendEvent('state_sync', { type: 'state_sync', state, at: Date.now(), from: 'host' });
      }
    }
    return;
  }
  if (type === 'join_ack') {
    if (typeof activeHandlers.onAck === 'function') activeHandlers.onAck(payload);
    return;
  }
  if (type === 'action') {
    if (activeHandlers.role === 'host' && typeof activeHandlers.onAction === 'function') {
      activeHandlers.onAction(payload);
    }
  }
}

function sendLocal(type, payload) {
  if (!localChannel) return;
  try {
    localChannel.postMessage({ type, payload });
  } catch {
    // ignore
  }
}

async function sendEvent(type, payload) {
  if (activeMode === 'local-fallback') {
    sendLocal(type, payload);
    return;
  }
  if (activeMode !== 'supabase' || !channel || !channelReadyPromise) return;
  let ready = false;
  try {
    ready = await channelReadyPromise;
  } catch {
    ready = false;
  }
  if (!ready || !channel) return;
  try {
    await channel.send({ type: 'broadcast', event: type, payload });
  } catch {
    // Realtime bağlantısı kopmuş olabilir; yerel yedek zaten dinleniyor.
  }
}

function startRequestLoop(subId, role, hasState) {
  if (requestTimer) {
    clearTimeout(requestTimer);
    requestTimer = null;
  }
  let attempts = 0;
  const fire = () => {
    if (subId !== activeSubId || hasState()) return;
    attempts += 1;
    if (attempts > 30) return;
    sendEvent('state_request', { type: 'state_request', at: Date.now(), from: role });
    requestTimer = setTimeout(fire, 1000);
  };
  fire();
}

export async function subscribeRoom(code, onStateOrOpts = {}, maybeGetState) {
  let opts;
  if (typeof onStateOrOpts === 'function') {
    opts = { role: 'host', onState: onStateOrOpts, getState: typeof maybeGetState === 'function' ? maybeGetState : undefined };
  } else {
    opts = { ...(onStateOrOpts || {}) };
  }

  const normalized = normalizeRoomCode(code);
  if (!normalized) return { mode: 'none', status: 'none', code: null, configured: false };

  unsubscribeRoom();
  const subId = activeSubId;
  activeCode = normalized;
  activeMode = 'none';

  let gotState = false;
  activeHandlers = {
    role: opts.role || 'host',
    getState: opts.getState,
    onAction: opts.onAction,
    onAck: opts.onAck,
    onState: (state, meta) => {
      if (subId !== activeSubId) return;
      gotState = true;
      if (typeof opts.onState === 'function') opts.onState(state, meta);
    },
  };

  const emitStatus = (status) => {
    if (subId !== activeSubId) return;
    if (typeof opts.onStatus === 'function') opts.onStatus(status);
  };

  // Same-browser-tab fallback / parallel transport for local devices.
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      localChannel = new BroadcastChannel(`${ROOM_CHANNEL_PREFIX}${normalized}`);
      localChannel.onmessage = (event) => {
        if (subId !== activeSubId) return;
        const data = event?.data;
        if (data?.type) handleIncoming(data.type, data.payload, 'local-broadcast');
      };
    } catch {
      localChannel = null;
    }
  }

  const supabase = getClient();
  if (!supabase) {
    activeMode = 'local-fallback';
    const configured = isRoomConfigured();
    emitStatus({
      mode: 'local-fallback',
      status: configured ? 'error' : 'local-fallback',
      configured,
      error: clientError,
    });
    if (activeHandlers.role !== 'host') startRequestLoop(subId, activeHandlers.role, () => gotState);
    return {
      mode: 'local-fallback',
      status: configured ? 'error' : 'local-fallback',
      configured,
      code: normalized,
      error: clientError,
    };
  }

  let resolveReady;
  let settled = false;
  channelReadyPromise = new Promise((resolve) => {
    resolveReady = resolve;
  });
  const ch = supabase.channel(`${ROOM_CHANNEL_PREFIX}${normalized}`, {
    config: { broadcast: { self: false } },
  });
  channel = ch;

  const bind = (event) => {
    ch.on('broadcast', { event }, ({ payload }) => {
      if (subId !== activeSubId || ch !== channel) return;
      handleIncoming(event, payload, 'supabase');
    });
  };
  ['state_sync', 'state', 'state_request', 'action', 'join_ack'].forEach(bind);

  const readyTimer = setTimeout(() => {
    if (settled) return;
    settled = true;
    resolveReady(false);
  }, 8000);

  ch.subscribe((status, err) => {
    if (subId !== activeSubId || ch !== channel) return;
    if (status === 'SUBSCRIBED') {
      if (!settled) {
        settled = true;
        clearTimeout(readyTimer);
        resolveReady(true);
      }
      emitStatus({ mode: 'supabase', status: 'connected', configured: true });
    } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
      if (!settled) {
        settled = true;
        clearTimeout(readyTimer);
        resolveReady(false);
      }
      emitStatus({
        mode: 'local-fallback',
        status: 'error',
        configured: true,
        error: err?.message || 'Supabase Realtime bağlantısı kurulamadı.',
      });
    }
  });

  const ready = await channelReadyPromise;
  if (subId !== activeSubId || ch !== channel) {
    return { mode: 'supabase', status: 'stale', configured: true, code: normalized };
  }

  if (!ready) {
    activeMode = 'local-fallback';
    const error = 'Supabase Realtime bağlantısı kurulamadı (kanal abone olamadı).';
    emitStatus({ mode: 'local-fallback', status: 'error', configured: true, error });
    if (activeHandlers.role !== 'host') startRequestLoop(subId, activeHandlers.role, () => gotState);
    return { mode: 'local-fallback', status: 'error', configured: true, code: normalized, error };
  }

  activeMode = 'supabase';
  emitStatus({ mode: 'supabase', status: 'connected', configured: true });

  if (activeHandlers.role === 'host') {
    const state = typeof activeHandlers.getState === 'function' ? activeHandlers.getState() : null;
    if (state) {
      sendEvent('state_sync', { type: 'state_sync', state, at: Date.now(), from: 'host' });
    }
  } else {
    startRequestLoop(subId, activeHandlers.role, () => gotState);
  }

  return {
    mode: 'supabase',
    status: 'connected',
    configured: true,
    code: normalized,
  };
}

export async function pushRoomState(code, state) {
  const normalized = normalizeRoomCode(code);
  if (!normalized || !state) return;
  if (normalized !== activeCode) return;
  const payload = { type: 'state_sync', state, at: Date.now() };
  try {
    window.localStorage.setItem(roomStorageKey(normalized), JSON.stringify({ at: payload.at, state }));
  } catch {
    // ignore
  }
  await sendEvent('state_sync', payload);
}

export async function requestRoomSnapshot(code) {
  const normalized = normalizeRoomCode(code);
  if (!normalized || normalized !== activeCode) return;
  await sendEvent('state_request', { type: 'state_request', at: Date.now(), from: 'guest' });
}

export async function sendRoomAction(code, action) {
  const normalized = normalizeRoomCode(code);
  if (!normalized || normalized !== activeCode || !action) return;
  await sendEvent('action', { ...action, at: Date.now() });
}

export async function sendRoomAck(code, ack) {
  const normalized = normalizeRoomCode(code);
  if (!normalized || normalized !== activeCode || !ack) return;
  await sendEvent('join_ack', { ...ack, at: Date.now() });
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
