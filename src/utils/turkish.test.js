import { describe, expect, it } from 'vitest';
import { COUNTRIES } from '../data/countries';
import { decline, locative } from './turkish';

describe('locative: ülke ve şehir adlarında bulunma hâli', () => {
  it('ülke adlarına doğru eki getirir', () => {
    expect(locative('Türkiye')).toBe('Türkiye’de');
    expect(locative('Almanya')).toBe('Almanya’da');
    expect(locative('Fransa')).toBe('Fransa’da');
    expect(locative('Kenya')).toBe('Kenya’da');
    expect(locative('ABD')).toBe('ABD’de');
  });

  it('tüm ülke kayıtları için anlamlı sonuç üretir', () => {
    for (const country of COUNTRIES) {
      const result = locative(country.name);
      expect(result.startsWith(`${country.name}’`), result).toBe(true);
      expect(/[’'](da|de|ta|te)$/.test(result), result).toBe(true);
    }
  });

  it('şehir adlarında ünlü uyumuna ve ünsüz benzeşmesine uyar', () => {
    expect(locative('Ankara')).toBe('Ankara’da');
    expect(locative('Berlin')).toBe('Berlin’de');
    expect(locative('Nairobi')).toBe('Nairobi’de');
    expect(locative('Paris')).toBe('Paris’te');
    expect(locative('Zonguldak')).toBe('Zonguldak’ta');
  });

  it('boş veya tanımsız adları boş metne çevirir', () => {
    expect(locative('')).toBe('');
    expect(locative(null)).toBe('');
    expect(locative(undefined)).toBe('');
  });
});

describe('decline: belirtme ve iyelik ekleri', () => {
  it('ünlüyle biten adlara kaynaştırma harfi ekler', () => {
    expect(decline('Bora', 'acc')).toBe('Bora’yı');
    expect(decline('Bora', 'gen')).toBe('Bora’nın');
  });

  it('ünsüzle biten adlarda ünlü uyumuna uyar', () => {
    expect(decline('Selin', 'acc')).toBe('Selin’i');
    expect(decline('Selin', 'gen')).toBe('Selin’in');
    expect(decline('Deniz', 'acc')).toBe('Deniz’i');
    expect(decline('Kaan', 'acc')).toBe('Kaan’ı');
    expect(decline('Kaan', 'gen')).toBe('Kaan’ın');
    expect(decline('Mert', 'acc')).toBe('Mert’i');
    expect(decline('Ece', 'acc')).toBe('Ece’yi');
    expect(decline('Ece', 'gen')).toBe('Ece’nin');
  });

  it('bilinmeyen türde adı değiştirmez', () => {
    expect(decline('Deniz', 'dat')).toBe('Deniz');
    expect(decline('', 'acc')).toBe('');
  });
});
