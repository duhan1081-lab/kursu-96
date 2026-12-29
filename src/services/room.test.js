import { describe, expect, it } from 'vitest';
import { describeRoomConnection, normalizeRoomCode } from './room';

describe('Oda bağlantı durumu yardımcıları', () => {
  it('6 haneli oda kodunu normalize eder', () => {
    expect(normalizeRoomCode(' 12a-34 56 ')).toBe('123456');
    expect(normalizeRoomCode('12345')).toBe('');
    expect(normalizeRoomCode('1234567')).toBe('123456');
  });

  it('Supabase bağlıyken canlı bağlantı rozeti döner', () => {
    const info = describeRoomConnection({ code: '123456', role: 'host', configured: true, mode: 'supabase' });
    expect(info.connected).toBe(true);
    expect(info.label).toContain('Canlı Bağlantı');
    expect(info.warning).toBeUndefined();
  });

  it('Supabase env yokken yerel yedek uyarısı döner', () => {
    const info = describeRoomConnection({ code: '123456', role: 'host', configured: false, mode: 'local-fallback' });
    expect(info.connected).toBe(false);
    expect(info.label).toContain('Yerel Yedek');
    expect(info.warning.toLowerCase()).toContain('aynı cihaz');
  });

  it('Supabase yapılandırılmış ama kanal bağlanamadıysa hata uyarısı döner', () => {
    const info = describeRoomConnection({ code: '123456', role: 'guest', configured: true, mode: 'local-fallback' });
    expect(info.connected).toBe(false);
    expect(info.tone).toBe('error');
    expect(info.warning).toContain('Realtime');
  });
});
