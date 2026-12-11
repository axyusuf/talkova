import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Level } from '@/data/units';
import { dayKey, review, type Card } from '@/lib/leitner';

export type Skill = 'speaking' | 'grammar' | 'vocab' | 'pronunciation' | 'reading';
export type Correction = { wrong: string; right: string; why: string; day: string };

export type Translation = { text: string; score?: number; correct?: string; why?: string };

type State = {
  onboarded: boolean;
  level: Level;
  purpose: string;
  minutes: number;
  tutorId: string;
  xp: Record<Skill, number>;
  daily: Record<string, { xp: number; seconds: number }>;
  done: Record<string, number>; // ünite → en iyi puan
  cards: Card[];
  corrections: Correction[];
  mistakes: string[]; // yanlış telaffuz edilen kelimeler
  bookPages: Record<string, number>; // kitap → kalınan sayfa
  translations: Record<string, Translation>; // "kitap:cümle" → çevirin
  setBookPage: (id: string, page: number) => void;
  speedBest: number;
  wordGame: { day: string; guesses: string[] };
  setWordGame: (value: { day: string; guesses: string[] }) => void;
  setSpeedBest: (score: number) => void;
  saveTranslation: (key: string, value: Translation) => void;
  finishOnboarding: (v: { level: Level; purpose: string; minutes: number; tutorId: string }) => void;
  set: (v: Partial<Pick<State, 'level' | 'minutes' | 'tutorId'>>) => void;
  earn: (skill: Skill, xp: number, seconds: number) => void;
  finishUnit: (id: string, score: number, words: { en: string; tr: string }[]) => void;
  addWords: (words: { en: string; tr: string }[]) => void;
  reviewCard: (en: string, knew: boolean) => void;
  addCorrections: (list: Omit<Correction, 'day'>[]) => void;
  setMistakes: (wrong: string[], right: string[]) => void;
  reset: () => void;
};

const initial = {
  onboarded: false,
  level: 'A1' as Level,
  purpose: '',
  minutes: 10,
  tutorId: 'maya',
  xp: { speaking: 0, grammar: 0, vocab: 0, pronunciation: 0, reading: 0 },
  daily: {} as State['daily'],
  done: {} as State['done'],
  cards: [] as Card[],
  corrections: [] as Correction[],
  mistakes: [] as string[],
  bookPages: {} as State['bookPages'],
  translations: {} as State['translations'],
  speedBest: 0,
  wordGame: { day: '', guesses: [] as string[] },
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      finishOnboarding: (v) => set({ ...v, onboarded: true }),
      set: (v) => set(v),
      earn: (skill, xp, seconds) =>
        set((s) => {
          const day = dayKey();
          const prev = s.daily[day] ?? { xp: 0, seconds: 0 };
          return {
            xp: { ...s.xp, [skill]: s.xp[skill] + xp },
            daily: { ...s.daily, [day]: { xp: prev.xp + xp, seconds: prev.seconds + Math.round(seconds) } },
          };
        }),
      finishUnit: (id, score, words) => {
        get().addWords(words);
        set((s) => ({ done: { ...s.done, [id]: Math.max(score, s.done[id] ?? 0) } }));
      },
      addWords: (words) =>
        set((s) => {
          const have = new Set(s.cards.map((c) => c.en.toLowerCase()));
          const fresh = words
            .filter((w) => !have.has(w.en.toLowerCase()))
            .map((w) => ({ en: w.en, tr: w.tr, box: 0, due: dayKey() }));
          return fresh.length ? { cards: [...s.cards, ...fresh] } : s;
        }),
      reviewCard: (en, knew) => set((s) => ({ cards: s.cards.map((c) => (c.en === en ? review(c, knew) : c)) })),
      addCorrections: (list) =>
        set((s) => ({ corrections: [...list.map((c) => ({ ...c, day: dayKey() })), ...s.corrections].slice(0, 100) })),
      setMistakes: (wrong, right) =>
        set((s) => ({
          mistakes: [...new Set([...wrong, ...s.mistakes.filter((m) => !right.includes(m))])].slice(0, 40),
        })),
      setBookPage: (id, page) => set((s) => ({ bookPages: { ...s.bookPages, [id]: page } })),
      saveTranslation: (key, value) =>
        set((s) => {
          const rest = Object.entries(s.translations).filter(([k]) => k !== key);
          // Telefon deposu şişmesin: en son 600 cümle tutulur.
          return { translations: Object.fromEntries([...rest.slice(-599), [key, value]]) };
        }),
      setSpeedBest: (score) => set((s) => ({ speedBest: Math.max(s.speedBest, score) })),
      setWordGame: (wordGame) => set({ wordGame }),
      reset: () => set(initial),
    }),
    { name: 'konuskan-store', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
