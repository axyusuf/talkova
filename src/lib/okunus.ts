// İngilizce telaffuzu (CMUdict / ARPAbet) Türk harfleriyle yaklaşık okunuşa çevirir.
const SOUNDS: Record<string, string> = {
  AA: 'a', AE: 'e', AH: 'a', AO: 'o', AW: 'au', AY: 'ay', B: 'b', CH: 'ç', D: 'd', DH: 'd', EH: 'e', ER: 'ör', EY: 'ey',
  F: 'f', G: 'g', HH: 'h', IH: 'i', IY: 'i', JH: 'c', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ng', OW: 'ou', OY: 'oy', P: 'p',
  R: 'r', S: 's', SH: 'ş', T: 't', TH: 't', UH: 'u', UW: 'u', V: 'v', W: 'w', Y: 'y', Z: 'z', ZH: 'j',
};

export function okunus(arpabet: string): string {
  return arpabet
    .split(' ')
    .map((p) => {
      // Vurgusuz "AH" ve "ER" Türkçede "ı"ya yakın duyulur.
      if (p === 'AH0') return 'ı';
      if (p === 'ER0') return 'ır';
      return SOUNDS[p.replace(/\d/, '')] ?? '';
    })
    .join('');
}

const BEFORE_NOUN = new Set(['the', 'a', 'an', 'this', 'that', 'these', 'those', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'another', 'some', 'any', 'no']);

/** Cümlede kelimenin altında hangi anlam gösterilecek? Özel isimlerde hiçbiri. */
export function meaningAt(tokens: string[], i: number, gloss: { tr: string; noun: string }): string {
  const token = tokens[i];
  const sentenceStart = i === 0 || /[.!?:"“”]$/.test(tokens[i - 1]);
  if (!sentenceStart && /^["“(]*[A-Z]/.test(token) && !/^["“(]*I('|’|$|[,.!?])/.test(token)) return 'özel isim';
  const before = i > 0 ? tokens[i - 1].toLowerCase().replace(/[^a-z]/g, '') : '';
  return BEFORE_NOUN.has(before) ? gloss.noun : gloss.tr;
}
