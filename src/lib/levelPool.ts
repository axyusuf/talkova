// Seviyeye göre kelime havuzu ve içerik süzme (ders + paket verisini kullanır).
import { PACKS } from '@/data/packs';
import { UNITS } from '@/data/units';
import { levelIndex, type Level } from './cefr';
import type { Card } from './leitner';
import type { Word } from './practice';

let cache: Map<string, { word: Word; level: number }> | null = null;

function table() {
  if (cache) return cache;
  const map = new Map<string, { word: Word; level: number }>();
  const put = (word: Word, level: number) => {
    const k = word.en.toLowerCase();
    const have = map.get(k);
    if (!have || level < have.level) map.set(k, { word, level });
  };
  // Paket kelimesi: paketin seviyesi; uzun kelime (9+ harf) bir kademe zor sayılır.
  for (const p of PACKS) for (const w of p.words) put(w, Math.min(5, levelIndex(p.level) + (w.en.length >= 9 ? 1 : 0)));
  // Ders kelimeleri kendi ünitesinin seviyesindedir (paket tahminini ezer).
  for (const u of UNITS) for (const w of u.words) map.set(w.en.toLowerCase(), { word: w, level: levelIndex(u.level) });
  cache = map;
  return map;
}

/** Kelimenin tahmini seviye indeksi (0=A1 … 5=C2). Bilinmeyen kelime uzunluktan tahmin edilir. */
export function wordLevel(en: string): number {
  const known = table().get(en.toLowerCase());
  if (known) return known.level;
  const n = en.replace(/\s/g, '').length;
  return n <= 4 ? 0 : n <= 6 ? 1 : n <= 8 ? 2 : n <= 10 ? 3 : 4;
}

/**
 * Seviyene uygun kelime havuzu: kendi seviyen ±1 bandı. `usable` süzgecini geçen kelime sayısı
 * `min` altında kalırsa bant genişler.
 */
export function poolFor(level: Level, opts: { min?: number; usable?: (w: Word) => boolean } = {}): Word[] {
  const i = levelIndex(level);
  const all = [...table().values()];
  const min = opts.min ?? 40;
  for (let spread = 1; spread <= 5; spread++) {
    const words = all.filter((x) => Math.abs(x.level - i) <= spread).map((x) => x.word);
    const ok = opts.usable ? words.filter(opts.usable) : words;
    if (ok.length >= min || spread === 5) return words;
  }
  return all.map((x) => x.word);
}

/** Seviyeye en yakın kelimeler öne gelir (sıra kararlı). */
export function byLevelDistance<T extends { en: string }>(items: T[], level: Level): T[] {
  const i = levelIndex(level);
  return items
    .map((item, k) => ({ item, k, d: Math.abs(wordLevel(item.en) - i) }))
    .sort((a, b) => a.d - b.d || a.k - b.k)
    .map((x) => x.item);
}

export const cardsByLevel = (cards: Card[], level: Level) => byLevelDistance(cards, level);

/** Kelime avı için seviye bandındaki konu paketleri (bant yetmezse genişler). */
export function packsFor(level: Level, ok: (words: Word[]) => boolean) {
  const i = levelIndex(level);
  for (let spread = 1; spread <= 5; spread++) {
    const list = PACKS.filter((p) => Math.abs(levelIndex(p.level) - i) <= spread && ok(p.words));
    if (list.length) return list;
  }
  return PACKS.filter((p) => ok(p.words));
}

/** Tek sözcükten oluşan, uzunluğu aralıkta olan kelime (bulmaca için). */
export const singleWord = (min: number, max: number) => (w: Word) => new RegExp(`^[a-z]{${min},${max}}$`).test(w.en);
