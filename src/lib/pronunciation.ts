// Hedef cümle ile tanınan metni kelime kelime hizalar.
export type WordResult = { word: string; status: 'good' | 'unclear' | 'wrong' };

const CONTRACTIONS: Record<string, string> = {
  "i'm": 'i am', "you're": 'you are', "it's": 'it is', "he's": 'he is', "she's": 'she is',
  "we're": 'we are', "they're": 'they are', "don't": 'do not', "doesn't": 'does not', "can't": 'cannot',
  "i've": 'i have', "i'll": 'i will', "i'd": 'i would', "isn't": 'is not', "didn't": 'did not',
};
const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

export function normalize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((w) => (CONTRACTIONS[w] ?? w).split(' '))
    .map((w) => (/^\d+$/.test(w) && NUMBERS[Number(w)]) || w);
}

/** En uzun ortak altdizi ile hedefteki her kelimenin duyulup duyulmadığını bulur. */
export function align(target: string, heard: string, confidence: { w: string; p: number }[] = []): WordResult[] {
  const a = normalize(target);
  const b = normalize(heard);
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const low = new Set(confidence.filter((c) => c.p < 0.5).flatMap((c) => normalize(c.w)));
  const out: WordResult[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length) {
    if (j < b.length && a[i] === b[j]) {
      out.push({ word: a[i], status: low.has(a[i]) ? 'unclear' : 'good' });
      i++;
      j++;
    } else if (j >= b.length || dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ word: a[i], status: 'wrong' });
      i++;
    } else j++;
  }
  return out;
}

export function score(results: WordResult[]): number {
  if (!results.length) return 0;
  const pts = results.reduce((s, r) => s + (r.status === 'good' ? 1 : r.status === 'unclear' ? 0.6 : 0), 0);
  return Math.round((pts / results.length) * 100);
}

export const sameSentence = (x: string, y: string) => normalize(x).join(' ') === normalize(y).join(' ');
