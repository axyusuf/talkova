// Karışık pratik üretici: her turda farklı kelimeler ve soru türleri (React'tan bağımsız).
import { shuffle, type Rng } from './exercises';

export type Word = { en: string; tr: string };
export type Question =
  | { kind: 'meaning'; word: Word; options: string[] }
  | { kind: 'reverse'; word: Word; options: string[] }
  | { kind: 'listen'; word: Word; options: string[] }
  | { kind: 'letters'; word: Word; letters: string[] }
  | { kind: 'truefalse'; word: Word; shown: string; truth: boolean };

const KINDS: Question['kind'][] = ['meaning', 'reverse', 'listen', 'letters', 'truefalse'];

export function unique(words: Word[]): Word[] {
  const seen = new Map<string, Word>();
  for (const w of words) if (!seen.has(w.en.toLowerCase())) seen.set(w.en.toLowerCase(), w);
  return [...seen.values()];
}

function options(word: Word, pool: Word[], key: 'en' | 'tr', rng: Rng) {
  const others = shuffle(pool.filter((w) => w[key] !== word[key]), rng).slice(0, 3).map((w) => w[key]);
  return shuffle([word[key], ...others], rng);
}

export function truefalse(word: Word, pool: Word[], rng: Rng = Math.random): Question {
  const other = shuffle(pool.filter((w) => w.tr !== word.tr), rng)[0];
  const truth = !other || rng() < 0.5;
  return { kind: 'truefalse', word, shown: truth ? word.tr : other.tr, truth };
}

/** `first`: öncelikli kelimeler (tekrar günü gelenler); kalan yer havuzdan rastgele dolar. */
export function buildPractice(first: Word[], pool: Word[], count = 12, rng: Rng = Math.random): Question[] {
  const priority = shuffle(unique(first), rng).slice(0, Math.ceil(count / 2));
  const words = unique([...priority, ...shuffle(pool, rng)]).slice(0, count);
  let last: Question['kind'] | null = null;
  return shuffle(words, rng).map((word) => {
    const allowed: Question['kind'][] = KINDS.filter((k) => k !== last && (k !== 'letters' || /^[a-z]{3,10}$/i.test(word.en)));
    const kind: Question['kind'] = allowed[Math.floor(rng() * allowed.length)];
    last = kind;
    if (kind === 'letters') {
      const letters = word.en.split('');
      let mixed = shuffle(letters, rng);
      if (mixed.join('') === word.en) mixed = [...letters].reverse();
      return { kind, word, letters: mixed };
    }
    if (kind === 'truefalse') return truefalse(word, pool, rng);
    return { kind, word, options: options(word, pool, kind === 'reverse' ? 'en' : 'tr', rng) };
  });
}
