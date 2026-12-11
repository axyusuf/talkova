export type Card = { en: string; tr: string; box: number; due: string };
const GAPS = [0, 1, 2, 4, 8, 16];

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + n));
}

export function review(card: Card, knew: boolean, today = dayKey()): Card {
  const box = knew ? Math.min(card.box + 1, GAPS.length - 1) : 1;
  return { ...card, box, due: addDays(today, knew ? GAPS[box] : 0) };
}

export const dueCards = (cards: Card[], today = dayKey()) => cards.filter((c) => c.due <= today);

/** Bugün ya da dün biten ardışık gün sayısı. */
export function streak(days: string[], today = dayKey()): number {
  const set = new Set(days);
  let cur = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(cur)) {
    n++;
    cur = addDays(cur, -1);
  }
  return n;
}
