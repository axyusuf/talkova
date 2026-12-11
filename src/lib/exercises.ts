// Ünite verisinden alıştırma seti üretir (React'tan bağımsız).
import type { Unit } from '@/data/units';
import { WHY } from '@/data/why';

export type Exercise =
  | { kind: 'choice'; prompt: string; options: string[]; answer: string; why?: string }
  | { kind: 'listen_choice'; say: string; options: string[]; answer: string }
  | { kind: 'build'; prompt: string; say?: string; words: string[]; answer: string; why: string }
  | { kind: 'translate'; tr: string; answer: string; why: string }
  | { kind: 'spot'; words: string[]; wrongIndex: number; fix: string; why: string }
  | { kind: 'match'; pairs: { en: string; tr: string }[] }
  | { kind: 'order'; lines: string[]; answer: string[] };

export type Rng = () => number;

export function shuffle<T>(list: T[], rng: Rng = Math.random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const tokens = (s: string) => s.replace(/[.?!,]/g, '').split(' ').filter(Boolean);

/** Kurulan cümlede ilk yanlış yeri Türkçe anlatır. */
export function firstDifference(given: string[], answer: string[]): string {
  const i = answer.findIndex((word, k) => (given[k] ?? '').toLowerCase() !== word.toLowerCase());
  if (i < 0) return '';
  return given[i] ? `${i + 1}. sırada "${answer[i]}" olmalıydı, sen "${given[i]}" koydun.` : `Eksik kalan kelime: "${answer[i]}".`;
}

export function buildExercises(unit: Unit, rng: Rng = Math.random): Exercise[] {
  const [s1, s2, s3] = unit.sentences;
  const words = shuffle(unit.words, rng);
  const opts = (answer: string, key: 'en' | 'tr') =>
    shuffle([answer, ...shuffle(unit.words.filter((w) => w[key] !== answer), rng).slice(0, 2).map((w) => w[key])], rng);
  const why = WHY[unit.id];
  const rule = `${unit.grammar}: ${unit.note}`;
  return [
    { kind: 'choice', prompt: `"${words[0].en}" ne demek?`, options: opts(words[0].tr, 'tr'), answer: words[0].tr },
    { kind: 'listen_choice', say: words[1].en, options: opts(words[1].en, 'en'), answer: words[1].en },
    ...unit.gaps.map((g, i): Exercise => ({ kind: 'choice', prompt: g.q, options: shuffle(g.options, rng), answer: g.options[0], why: why?.gaps[i] ?? rule })),
    { kind: 'match', pairs: words.slice(0, 4) },
    { kind: 'build', prompt: s1.tr, words: shuffle(tokens(s1.en), rng), answer: s1.en, why: rule },
    { kind: 'build', prompt: 'Duyduğun cümleyi kur', say: s2.en, words: shuffle(tokens(s2.en), rng), answer: s2.en, why: `Cümlenin anlamı: ${s2.tr}\n${rule}` },
    { kind: 'spot', words: unit.spot.words, wrongIndex: unit.spot.wrongIndex, fix: unit.spot.fix, why: why?.spot ?? rule },
    { kind: 'order', lines: shuffle(unit.dialogue, rng), answer: unit.dialogue },
    { kind: 'translate', tr: s3.tr, answer: s3.en, why: rule },
  ];
}
