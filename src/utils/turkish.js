// Küçük Türkçe çekim yardımcıları: özel adlara kesme işaretiyle ek getirir.
// Kurallar yaklaşıktır; oyundaki kurgusal ülke, şehir ve oyuncu adları için tasarlanmıştır.

function lastVowelOf(text) {
  const vowels = [...text].filter((ch) => 'aeıioöuü'.includes(ch));
  return vowels[vowels.length - 1];
}

function vowelGroup(text, fallback = 'e') {
  const last = lastVowelOf(text) ?? fallback;
  if ('aı'.includes(last)) return 'ı';
  if ('ei'.includes(last)) return 'i';
  if ('ou'.includes(last)) return 'u';
  return 'ü';
}

/**
 * Bulunma hâli eki: Türkiye’de, Almanya’da, Kenya’da, ABD’de, Ankara’da, Paris’te, Zonguldak’ta.
 * Kısaltmalar harf harf okunur ("ABD" → "a-be-de"); sert ünsüzle biten adlarda d → t olur.
 */
export function locative(name) {
  const text = String(name ?? '').trim();
  if (!text) return text;
  const lower = text.toLocaleLowerCase('tr-TR');
  const spoken = lower === 'abd' ? 'abede' : lower;
  const last = lastVowelOf(spoken) ?? 'e';
  const unvoiced = 'fstkçşhp'.includes(lower.slice(-1));
  const suffix = 'aıou'.includes(last) ? (unvoiced ? 'ta' : 'da') : unvoiced ? 'te' : 'de';
  return `${text}’${suffix}`;
}

/**
 * Belirtme ve iyelik ekleri (ünlü uyumu + kaynaştırma harfi):
 * Bora’yı / Bora’nın, Selin’i / Selin’in, Deniz’i / Deniz’in, Kaan’ı / Kaan’ın.
 */
export function decline(name, suffix) {
  const text = String(name ?? '').trim();
  if (!text) return text;
  const lower = text.toLocaleLowerCase('tr-TR');
  const last = lower.slice(-1);
  const endsWithVowel = 'aeıioöuü'.includes(last);
  const group = vowelGroup(lower);
  if (suffix === 'acc') return `${text}’${endsWithVowel ? 'y' : ''}${group}`;
  if (suffix === 'gen') return `${text}’${endsWithVowel ? 'n' : ''}${group}n`;
  return text;
}
