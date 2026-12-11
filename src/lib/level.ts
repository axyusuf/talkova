import type { Level } from '@/data/units';

/** Üç grupta bilinen kelime sayısından seviye önerir. */
export function levelFromTest(known: number[]): Level {
  const [a2, b1, b2] = known;
  if (b2 >= 5 && b1 >= 5) return 'B2';
  if (b1 >= 5) return 'B1';
  if (a2 >= 5) return 'A2';
  return 'A1';
}
