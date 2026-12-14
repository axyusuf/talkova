// Seviye tespit testi: merdiven (staircase) algoritması. Saf mantık, React yok.
import { COMPLETE_BANK, DICTATION_BANK, MC_BANK, type Item } from '@/data/placement';
import { levelAt, levelIndex, type Level } from './cefr';
import { shuffle, type Rng } from './exercises';
import { align, score } from './pronunciation';

/** Test akışı: 3 çoktan seçmeli, 2 dikte, 1 cümle tamamlama, 1 serbest yazı. */
export const SEQUENCE = ['mc', 'mc', 'dictation', 'mc', 'dictation', 'complete', 'free'] as const;
export type StepKind = (typeof SEQUENCE)[number];

export type PlacementState = {
  ability: number; // 0 (A1) … 5 (C2)
  step: number;
  used: string[];
  /** Sorunun seviyesi ve aldığı puan (0–1). */
  log: { level: number; score: number }[];
};

export const startState = (): PlacementState => ({ ability: 1, step: 1.4, used: [], log: [] });

/** Cevap: doğru → yetenek yukarı, yanlış → aşağı; adım her seferinde küçülür. */
export function record(state: PlacementState, itemId: string, itemLevel: Level, points: number): PlacementState {
  const ability = Math.max(0, Math.min(5, state.ability + (points - 0.5) * 2 * state.step));
  return {
    ability,
    step: Math.max(0.5, state.step * 0.8),
    used: [...state.used, itemId],
    log: [...state.log, { level: levelIndex(itemLevel), score: points }],
  };
}

const bank = { mc: MC_BANK, dictation: DICTATION_BANK, complete: COMPLETE_BANK } as const;

/** Mevcut yetenek seviyesine en yakın, daha önce sorulmamış soru. */
export function pickItem(kind: 'mc' | 'dictation' | 'complete', state: PlacementState, rng: Rng = Math.random): Item {
  const target = Math.round(state.ability);
  const fresh = bank[kind].filter((x) => !state.used.includes(x.id));
  const best = Math.min(...fresh.map((x) => Math.abs(levelIndex(x.level) - target)));
  const near = fresh.filter((x) => Math.abs(levelIndex(x.level) - target) === best);
  return near[Math.floor(rng() * near.length)];
}

export const optionsOf = (item: Item & { kind: 'mc' }, rng: Rng = Math.random) => shuffle([...item.options], rng);

/** Dikte puanı: kelime doğruluğuna göre 0 / 0.5 / 1. */
export function dictationPoints(say: string, typed: string): number {
  const pct = score(align(say, typed));
  return pct >= 85 ? 1 : pct >= 50 ? 0.5 : 0;
}

export const completePoints = (answers: string[], typed: string) =>
  answers.includes(typed.trim().toLowerCase().replace(/[.!?]+$/, '').replace(/\s+/g, ' ')) ? 1 : 0;

const CONNECTORS = ['although', 'however', 'whereas', 'despite', 'nevertheless', 'moreover', 'furthermore', 'therefore', 'which', 'whose', 'unless', 'while', 'since', 'whether'];

/** AI yokken serbest yazının kaba tahmini (uzunluk, kelime çeşitliliği, bağlaçlar). */
export function estimateWriting(text: string): Level {
  const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
  if (words.length < 4) return 'A1';
  const long = words.filter((w) => w.length >= 8).length / words.length;
  const variety = new Set(words).size / words.length;
  const links = words.filter((w) => CONNECTORS.includes(w)).length;
  const points = Math.min(words.length / 12, 3) + long * 8 + variety + links * 0.7;
  return levelAt(points - 1.2);
}

/** Merdiven sonucu + yazı seviyesi. Gösterilen seviye, doğru cevaplanan en yüksek seviyeyi geçmez. */
export function finalLevel(state: PlacementState, writing?: Level): Level {
  let ability = state.ability;
  if (writing) ability = ability * 0.7 + levelIndex(writing) * 0.3;
  const passed = state.log.filter((x) => x.score >= 0.7).map((x) => x.level);
  const ceiling = (passed.length ? Math.max(...passed) : 0) + (writing && levelIndex(writing) > Math.max(...passed, 0) ? 1 : 0);
  return levelAt(Math.min(ability, Math.max(ceiling, 0)));
}
