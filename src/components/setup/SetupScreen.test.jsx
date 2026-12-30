import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import SetupScreen from './SetupScreen';

function renderSetup(initialSetup = {}) {
  return renderToStaticMarkup(
    <SetupScreen
      onStart={vi.fn()}
      onStartLobby={vi.fn()}
      initialSetup={initialSetup}
      onOpenHelp={vi.fn()}
      room={null}
      onHostRoom={vi.fn()}
      onJoinRoom={vi.fn()}
      onLeaveRoom={vi.fn()}
    />,
  );
}

describe('SetupScreen kurulum düzeni', () => {
  it('oyun modu kartlarını doğru Türkçe etiketlerle ve seçili durumla render eder', () => {
    const html = renderSetup({ playerCount: 6, mode: 'standard' });

    expect(html).toContain('Oyun Modu');
    expect(html).toContain('Hızlı');
    expect(html).toContain('Standart');
    expect(html).toContain('Uzun');
    expect(html).toContain('2 yıl • 1 metin');
    expect(html).toContain('4 yıl • 3 metin');
    expect(html).toContain('6 yıl • 3 metin');
    expect(html).not.toContain('H?zl?');
    expect(html).not.toContain('y?l');

    expect(html).toMatch(/aria-pressed="true"[^>]*>\s*<p[^>]*class="[^"]*"[^>]*>Standart/);
    expect(html).toMatch(/aria-pressed="false"[^>]*>\s*<p[^>]*class="[^"]*"[^>]*>Hızlı/);

    expect(html).toContain('Rehberli mod');
  });

  it('oyuncu sayısı butonları tek grupta 3-4-5-6 olarak render edilir', () => {
    const html = renderSetup({ playerCount: 6 });

    const groupMatch = html.match(/role="group" aria-label="Oyuncu sayısı"[\s\S]*?<\/div>/);
    expect(groupMatch).not.toBeNull();
    const group = groupMatch[0];
    expect(group).toContain('>3<');
    expect(group).toContain('>4<');
    expect(group).toContain('>5<');
    expect(group).toContain('>6<');
    expect(group).not.toContain('Oyun Modu');
    expect(group).not.toContain('Hızlı');

    expect(group).toMatch(/aria-pressed="true"[^>]*>\s*6\s*</);
  });

  it('avatar seçimi birincil koltukla senkron başlar (3 oyuncu birleşik görev)', () => {
    const html = renderSetup({ playerCount: 3, mode: 'standard' });

    expect(html).toContain('Hazine + Ticaret + Eğitim &amp; Sosyal');
    expect(html).toContain('İçişleri + Dışişleri');

    expect(html).toMatch(/Oyuncu 2 avatarı[\s\S]*?<select[^>]*>[\s\S]*?<option[^>]*value="treasury"[^>]*(selected|value="treasury")/);
    expect(html).toMatch(/Oyuncu 3 avatarı[\s\S]*?<select[^>]*>[\s\S]*?<option[^>]*value="interior"[^>]*(selected|value="interior")/);
  });
});
