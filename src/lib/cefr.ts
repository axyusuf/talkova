// CEFR seviye mantığı: açıklamalar, zorluk profilleri, AI yönlendirmesi, seviye atlama kuralı.
// Saf TypeScript (React / veri dosyası yok): sunucu route'ları da kullanır.
import { addDays } from './leitner';

export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const levelIndex = (level: Level) => LEVELS.indexOf(level);
export const levelAt = (i: number): Level => LEVELS[Math.max(0, Math.min(LEVELS.length - 1, Math.round(i)))];
export const nextLevel = (level: Level): Level | null => LEVELS[levelIndex(level) + 1] ?? null;

export const LEVEL_INFO: Record<Level, { en: string; tr: string; text: string; can: string[] }> = {
  A1: {
    en: 'Beginner', tr: 'Başlangıç',
    text: 'Tanıdık günlük ifadeleri ve çok basit cümleleri anlıyorsun. Kendini tanıtabilir, basit sorular sorup yanıtlayabilirsin.',
    can: ['Selamlaşma ve tanışma', 'Çok temel kelimeler ve sayılar', 'Yavaş ve net konuşulunca anlama'],
  },
  A2: {
    en: 'Elementary', tr: 'Temel',
    text: 'Alışveriş, aile, iş gibi sık geçen konularda kısa ve basit konuşmaları anlıyorsun. Basit cümlelerle kendini ifade edebilirsin.',
    can: ['Günlük işleri ve geçmiş olayları kısaca anlatma', 'Kafe, alışveriş, yol sorma', 'Kısa mesaj ve notlar yazma'],
  },
  B1: {
    en: 'Intermediate', tr: 'Orta',
    text: 'Gündelik konularda ana fikri anlıyor, seyahatte karşılaştığın durumların çoğunu idare ediyorsun. Deneyimlerini ve planlarını anlatabilirsin.',
    can: ['Bildiğin konularda bağlantılı metin yazma', 'Görüş ve nedenleri kısaca açıklama', 'Standart hızdaki konuşmanın ana fikrini anlama'],
  },
  B2: {
    en: 'Upper-Intermediate', tr: 'Orta ileri',
    text: 'Karmaşık metinlerin ana fikrini anlıyor, anadili İngilizce olanlarla oldukça akıcı ve rahat konuşabiliyorsun. Görüşlerini gerekçeleriyle savunabilirsin.',
    can: ['Geniş konularda ayrıntılı anlatım', 'Akıcı ve kendiliğinden konuşma', 'İş ve akademik metinleri takip etme'],
  },
  C1: {
    en: 'Advanced', tr: 'İleri',
    text: 'Uzun ve zor metinleri anlıyor, kelime aramadan akıcı konuşuyorsun. Dili sosyal, akademik ve mesleki amaçlarla esnek kullanabilirsin.',
    can: ['İma ve örtük anlamları yakalama', 'Düzenli, ayrıntılı ve tutarlı yazma', 'Deyimler ve zor kelimeleri yerinde kullanma'],
  },
  C2: {
    en: 'Proficient', tr: 'Uzman',
    text: 'Duyduğun ya da okuduğun hemen her şeyi zorlanmadan anlıyorsun. İnce anlam farklarını ayırt ederek çok akıcı ve doğal ifade edebilirsin.',
    can: ['İnce üslup ve anlam farklarını ayırt etme', 'Karmaşık konuları kendi cümlelerinle özetleme', 'Anadile yakın doğallık'],
  },
};

export const levelTitle = (level: Level) => `${level} · ${LEVEL_INFO[level].tr}`;

/** Bulmaca, kelime avı ve hız turu zorluğu. */
export type Profile = {
  crossword: { size: number; count: number; min: number; max: number };
  search: { size: number; count: number; min: number; max: number };
  speedSeconds: number;
  /** Hız turunda yanlış cevabın götürdüğü saniye. */
  speedPenalty: number;
  practiceCount: number;
};

export const PROFILES: Record<Level, Profile> = {
  A1: { crossword: { size: 8, count: 5, min: 3, max: 5 }, search: { size: 7, count: 5, min: 3, max: 5 }, speedSeconds: 75, speedPenalty: 0, practiceCount: 10 },
  A2: { crossword: { size: 9, count: 6, min: 3, max: 6 }, search: { size: 8, count: 5, min: 3, max: 6 }, speedSeconds: 65, speedPenalty: 0, practiceCount: 10 },
  B1: { crossword: { size: 10, count: 7, min: 4, max: 8 }, search: { size: 9, count: 6, min: 4, max: 8 }, speedSeconds: 60, speedPenalty: 0, practiceCount: 12 },
  B2: { crossword: { size: 11, count: 8, min: 5, max: 9 }, search: { size: 10, count: 7, min: 5, max: 9 }, speedSeconds: 50, speedPenalty: 2, practiceCount: 12 },
  C1: { crossword: { size: 12, count: 9, min: 6, max: 10 }, search: { size: 11, count: 8, min: 6, max: 10 }, speedSeconds: 45, speedPenalty: 3, practiceCount: 14 },
  C2: { crossword: { size: 12, count: 10, min: 6, max: 11 }, search: { size: 12, count: 9, min: 6, max: 11 }, speedSeconds: 40, speedPenalty: 4, practiceCount: 14 },
};

/** Sohbet sistem istemine eklenen seviye yönergesi (konuşma hızı, kelime, hata düzeltme derinliği). */
export const AI_GUIDE: Record<Level, string> = {
  A1: 'Speak slowly and very simply: sentences of at most 8 words, only the most common everyday words, present simple, no idioms or phrasal verbs. Correct at most ONE mistake per turn (the most important). Explain it in very simple Turkish in one sentence.',
  A2: 'Speak slowly and simply: short sentences (up to 10 words), common vocabulary, basic past and future, no idioms. Correct at most ONE or TWO clear mistakes per turn. Explain in simple Turkish, naming the rule in one short sentence.',
  B1: 'Speak at a natural but clear, moderate pace: everyday vocabulary with a few new useful words, common phrasal verbs allowed, simple idioms rarely. Correct real grammar and word-choice mistakes (up to 2). Explain in clear Turkish and give the right form.',
  B2: 'Speak naturally at a normal pace with varied vocabulary, phrasal verbs, collocations and some idioms. Correct grammar, word choice and unnatural phrasing (up to 3). Explain in Turkish, including why the corrected form is more natural.',
  C1: 'Speak at a native-like pace with rich vocabulary, idioms and nuanced structures. Be demanding: also correct collocations, register, article/preposition subtleties and stylistic weaknesses (up to 3). Explain concisely in Turkish and offer a more idiomatic alternative.',
  C2: 'Speak like an educated native speaker: sophisticated vocabulary, idioms, irony and abstract topics. Correct even subtle errors of nuance, register, collocation and style, and suggest more elegant phrasing (up to 3). Keep the Turkish explanations short and precise.',
};

/** Okuma metni üretimi için seviye yönergesi. */
export const AI_READING: Record<Level, string> = {
  A1: 'Use about 50-70 words, very short sentences, only the 500 most common words, present simple.',
  A2: 'Use about 70-100 words, short sentences, everyday vocabulary, simple past and future allowed.',
  B1: 'Use about 90-130 words, mostly clear sentences with some linking words, everyday and general topics.',
  B2: 'Use about 110-150 words with varied structures, linking devices and some less common vocabulary.',
  C1: 'Use about 120-160 words with complex sentences, abstract ideas, idioms and advanced vocabulary.',
  C2: 'Use about 120-170 words with dense, sophisticated prose, nuance, irony or implied meaning and rare vocabulary.',
};

// --- Seviye atlama önerisi ---------------------------------------------------

export type PerfKind = 'game' | 'lesson' | 'speaking' | 'reading';
export type Perf = { day: string; kind: PerfKind; correct: number; total: number };

const KEEP = 30;
const SPEAKING_BATCH = 5;

/** Oturum kaydı ekler. Konuşma turları aynı gün içinde 5'erli tek oturumda birleşir. */
export function addPerf(list: Perf[], entry: Perf): Perf[] {
  if (entry.total <= 0) return list;
  const last = list[list.length - 1];
  if (entry.kind === 'speaking' && last && last.kind === 'speaking' && last.day === entry.day && last.total < SPEAKING_BATCH) {
    return [...list.slice(0, -1), { ...last, correct: last.correct + entry.correct, total: last.total + entry.total }].slice(-KEEP);
  }
  return [...list, entry].slice(-KEEP);
}

const ratio = (p: Perf) => p.correct / p.total;

/**
 * Son oturumlarda tutarlı yüksek başarı: en az 5 oturum, 2 ayrı gün, 20+ soru,
 * genel doğruluk > %85 ve son üç oturumun her biri >= %80 (seri).
 */
export function levelUpReady(perf: Perf[], level: Level): boolean {
  if (!nextLevel(level)) return false;
  const recent = perf.slice(-8);
  if (recent.length < 5) return false;
  if (new Set(recent.map((p) => p.day)).size < 2) return false;
  const total = recent.reduce((n, p) => n + p.total, 0);
  if (total < 20) return false;
  const correct = recent.reduce((n, p) => n + p.correct, 0);
  if (correct / total <= 0.85) return false;
  return recent.slice(-3).every((p) => ratio(p) >= 0.8);
}

export type Snooze = { level: Level; day: string } | null;

/** Öneri kartı görünsün mü? Ertelenen öneri aynı seviyede 7 gün gösterilmez. */
export function levelUpVisible(perf: Perf[], level: Level, snooze: Snooze, today: string): boolean {
  if (!levelUpReady(perf, level)) return false;
  return !(snooze && snooze.level === level && addDays(snooze.day, 7) > today);
}
