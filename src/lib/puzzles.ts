// Bulmaca üreticileri: çengel bulmaca, kelime avı, günün kelimesi (React'tan bağımsız).
import { shuffle, type Rng } from './exercises';
import type { Word } from './practice';

export type Entry = { word: string; clue: string; row: number; col: number; across: boolean; number: number };
export type Crossword = { rows: number; cols: number; entries: Entry[] };

export const key = (row: number, col: number) => `${row},${col}`;
export const cellsOf = (e: Entry) => e.word.split('').map((letter, i) => ({ letter, row: e.row + (e.across ? 0 : i), col: e.col + (e.across ? i : 0) }));

const usable = (words: Word[], min: number, max: number) => words.filter((w) => new RegExp(`^[a-z]{${min},${max}}$`).test(w.en));

type Placed = { word: Word; row: number; col: number; across: boolean };

function fits(grid: Map<string, string>, word: string, row: number, col: number, across: boolean, size: number) {
  const dr = across ? 0 : 1;
  const dc = across ? 1 : 0;
  const end = { row: row + dr * (word.length - 1), col: col + dc * (word.length - 1) };
  if (row < 0 || col < 0 || end.row >= size || end.col >= size) return false;
  // Kelimenin önü ve arkası boş olmalı.
  if (grid.has(key(row - dr, col - dc)) || grid.has(key(end.row + dr, end.col + dc))) return false;
  let crossings = 0;
  for (let i = 0; i < word.length; i++) {
    const r = row + dr * i;
    const c = col + dc * i;
    const have = grid.get(key(r, c));
    if (have) {
      if (have !== word[i]) return false;
      crossings++;
    } else if (grid.has(key(r + dc, c + dr)) || grid.has(key(r - dc, c - dr))) {
      return false; // yan yana ikinci bir kelime oluşmasın
    }
  }
  return crossings > 0 && crossings < word.length;
}

function attempt(words: Word[], count: number, size: number, rng: Rng): Placed[] {
  const grid = new Map<string, string>();
  const placed: Placed[] = [];
  const put = (p: Placed) => {
    placed.push(p);
    p.word.en.split('').forEach((letter, i) => grid.set(key(p.row + (p.across ? 0 : i), p.col + (p.across ? i : 0)), letter));
  };
  const queue = shuffle(words, rng);
  const first = queue.shift();
  if (!first) return placed;
  put({ word: first, row: Math.floor(size / 2), col: Math.floor((size - first.en.length) / 2), across: true });
  for (const word of queue) {
    if (placed.length >= count) break;
    const spots: Placed[] = [];
    for (const base of placed) {
      base.word.en.split('').forEach((letter, i) => {
        word.en.split('').forEach((mine, j) => {
          if (letter !== mine) return;
          const across = !base.across;
          const row = base.row + (base.across ? -j : i);
          const col = base.col + (base.across ? i : -j);
          if (fits(grid, word.en, row, col, across, size)) spots.push({ word, row, col, across });
        });
      });
    }
    if (spots.length) put(spots[Math.floor(rng() * spots.length)]);
  }
  return placed;
}

/** Bulmacaya konabilecek (tek sözcük, 3–8 harf) kelimesi yeterli olan paketler. */
export const huntable = <T extends { words: Word[] }>(packs: T[], min = 3, max = 8, need = 8) => packs.filter((p) => usable(p.words, min, max).length >= need);

export function buildCrossword(words: Word[], rng: Rng = Math.random, count = 7, size = 10, range = { min: 3, max: 8 }): Crossword {
  const pool = shuffle(usable(words, range.min, range.max), rng).slice(0, 60);
  let best: Placed[] = [];
  for (let i = 0; i < 12 && best.length < count; i++) {
    const next = attempt(pool, count, size, rng);
    if (next.length > best.length) best = next;
  }
  if (!best.length) return { rows: 0, cols: 0, entries: [] };
  const minRow = Math.min(...best.map((p) => p.row));
  const minCol = Math.min(...best.map((p) => p.col));
  // Soru numaraları yukarıdan aşağı, soldan sağa verilir; aynı hücreden başlayanlar numarayı paylaşır.
  const sorted = [...best].sort((a, b) => a.row - b.row || a.col - b.col);
  const numbers = new Map<string, number>();
  const entries = sorted.map((p): Entry => {
    const start = key(p.row, p.col);
    if (!numbers.has(start)) numbers.set(start, numbers.size + 1);
    return { word: p.word.en, clue: p.word.tr, row: p.row - minRow, col: p.col - minCol, across: p.across, number: numbers.get(start)! };
  });
  const cells = entries.flatMap(cellsOf);
  return { rows: Math.max(...cells.map((c) => c.row)) + 1, cols: Math.max(...cells.map((c) => c.col)) + 1, entries };
}

export type Search = { grid: string[][]; words: { word: string; clue: string; cells: string[] }[] };

/** Kelime avı: sağa, aşağı ve çapraz yerleştirilmiş kelimeler. */
export function buildSearch(words: Word[], rng: Rng = Math.random, count = 6, size = 9, range = { min: 3, max: size - 1 }): Search {
  const grid: string[][] = Array.from({ length: size }, () => Array<string>(size).fill(''));
  const out: Search['words'] = [];
  const dirs = [[0, 1], [1, 0], [1, 1]];
  for (const w of shuffle(usable(words, range.min, Math.min(range.max, size - 1)), rng)) {
    if (out.length >= count) break;
    if (out.some((o) => o.word.includes(w.en) || w.en.includes(o.word))) continue;
    for (let tries = 0; tries < 80; tries++) {
      const [dr, dc] = dirs[Math.floor(rng() * dirs.length)];
      const row = Math.floor(rng() * (size - dr * (w.en.length - 1)));
      const col = Math.floor(rng() * (size - dc * (w.en.length - 1)));
      const spots = w.en.split('').map((letter, i) => ({ letter, r: row + dr * i, c: col + dc * i }));
      if (spots.some((s) => grid[s.r][s.c] && grid[s.r][s.c] !== s.letter)) continue;
      spots.forEach((s) => (grid[s.r][s.c] = s.letter));
      out.push({ word: w.en, clue: w.tr, cells: spots.map((s) => key(s.r, s.c)) });
      break;
    }
  }
  const letters = 'abcdefghijklmnoprstuvwy';
  for (const line of grid) line.forEach((v, i) => (line[i] = v || letters[Math.floor(rng() * letters.length)]));
  return { grid, words: out };
}

/** İki hücre arasındaki düz çizginin hücreleri (düz değilse boş). */
export function lineBetween(a: { row: number; col: number }, b: { row: number; col: number }): string[] {
  const dr = b.row - a.row;
  const dc = b.col - a.col;
  const length = Math.max(Math.abs(dr), Math.abs(dc));
  if (dr && dc && Math.abs(dr) !== Math.abs(dc)) return [];
  return Array.from({ length: length + 1 }, (_, i) => key(a.row + Math.sign(dr) * i, a.col + Math.sign(dc) * i));
}

export type Mark = 'hit' | 'near' | 'miss';

export function evaluate(guess: string, answer: string): Mark[] {
  const marks: Mark[] = guess.split('').map((c, i) => (answer[i] === c ? 'hit' : 'miss'));
  const left = answer.split('').filter((_, i) => marks[i] !== 'hit');
  guess.split('').forEach((c, i) => {
    const at = left.indexOf(c);
    if (marks[i] === 'miss' && at >= 0) {
      marks[i] = 'near';
      left.splice(at, 1);
    }
  });
  return marks;
}

/** Aynı gün herkese aynı kelime. */
export function dailyWord(words: Word[], day: string): Word {
  const five = usable(words, 5, 5);
  let hash = 7;
  for (const c of day) hash = (hash * 31 + c.charCodeAt(0)) % 1_000_003;
  return five[hash % five.length];
}
