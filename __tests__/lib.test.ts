import { PACKS } from '@/data/packs';
import { candidates } from '@/lib/lemma';
import { buildPractice } from '@/lib/practice';
import { WHY } from '@/data/why';
import { parseBook } from '@/lib/bookText';
import { firstDifference } from '@/lib/exercises';
import { UNITS } from '@/data/units';
import { buildExercises, tokens } from '@/lib/exercises';
import { addDays, review, streak } from '@/lib/leitner';
import { levelFromTest } from '@/lib/level';
import { align, sameSentence, score } from '@/lib/pronunciation';
import { parseWhisper } from '@/server/stt';
import { extractJson } from '@/server/ai';

describe('pronunciation', () => {
  it('scores a perfect reading 100 despite punctuation and contractions', () => {
    expect(score(align("I'm from Turkey.", 'I am from turkey'))).toBe(100);
  });
  it('marks missing and wrong words', () => {
    const r = align('We visited a museum', 'we visit a museum');
    expect(r.map((x) => x.status)).toEqual(['good', 'wrong', 'good', 'good']);
    expect(score(r)).toBe(75);
  });
  it('marks low-confidence words as unclear', () => {
    expect(align('good day', 'good day', [{ w: 'day.', p: 0.2 }])[1].status).toBe('unclear');
  });
  it('compares sentences loosely and treats digits as words', () => {
    expect(sameSentence('I wake up at seven.', 'i wake up at 7')).toBe(true);
    expect(sameSentence('a cat', 'a dog')).toBe(false);
  });
});

describe('leitner and streak', () => {
  const card = { en: 'a', tr: 'b', box: 1, due: '2026-12-11' };
  it('moves up on success and resets on failure', () => {
    expect(review(card, true, '2026-12-11')).toMatchObject({ box: 2, due: '2026-12-13' });
    expect(review({ ...card, box: 4 }, false, '2026-12-11')).toMatchObject({ box: 1, due: '2026-12-11' });
  });
  it('crosses month boundaries', () => expect(addDays('2026-12-31', 1)).toBe('2027-01-01'));
  it('counts consecutive days ending today or yesterday', () => {
    expect(streak(['2026-12-09', '2026-12-10'], '2026-12-11')).toBe(2);
    expect(streak(['2026-12-08'], '2026-12-11')).toBe(0);
  });
});

describe('server parsing', () => {
  it('joins whisper tokens into words with the lowest confidence', () => {
    const r = parseWhisper({
      transcription: [{ text: ' Hello Deniz.', tokens: [{ text: '[_BEG_]', p: 1 }, { text: ' Hello', p: 0.9 }, { text: ' Den', p: 0.4 }, { text: 'iz', p: 0.8 }, { text: '.', p: 0.1 }] }],
    });
    expect(r.text).toBe('Hello Deniz.');
    expect(r.words).toEqual([{ w: 'Hello', p: 0.9 }, { w: 'Deniz.', p: 0.4 }]);
  });
  it('extracts JSON from fenced model output', () => {
    expect(extractJson('```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(extractJson('nope')).toBeNull();
  });
});

describe('content', () => {
  it.each(UNITS.map((u) => [u.id, u] as const))('%s builds a solvable exercise set', (_id, unit) => {
    expect(unit.words).toHaveLength(6);
    expect(unit.sentences).toHaveLength(3);
    expect(unit.spot.wrongIndex).toBeLessThan(unit.spot.words.length);
    for (const e of buildExercises(unit)) {
      if (e.kind === 'choice' || e.kind === 'listen_choice') expect(e.options).toContain(e.answer);
      if (e.kind === 'build') expect([...e.words].sort()).toEqual(tokens(e.answer).sort());
    }
  });
  it('suggests a level from the word test', () => {
    expect(levelFromTest([2, 0, 0])).toBe('A1');
    expect(levelFromTest([8, 6, 1])).toBe('B1');
    expect(levelFromTest([8, 8, 7])).toBe('B2');
  });
});

describe('kitap metni', () => {
  const raw = [
    'The Project Gutenberg eBook', '*** START OF THE PROJECT GUTENBERG EBOOK X ***', '',
    'CONTENTS', '', 'CHAPTER I. The Start', '', 'CHAPTER I. The Start', '',
    'Mr. Brown walked into the garden early in the morning. He looked at the old tree and', 'smiled quietly to himself. “Oh! It is still here,” he said.', '',
    '*** END OF THE PROJECT GUTENBERG EBOOK X ***', 'License text that must not appear.',
  ].join('\n');

  it('cümlelere ayırır, kısaltmayı bölmez, lisansı atar', () => {
    const { sentences, chapters } = parseBook(raw);
    expect(sentences[0]).toBe('Mr. Brown walked into the garden early in the morning.');
    expect(sentences.join(' ')).not.toContain('License');
    expect(sentences.join(' ')).not.toContain('CONTENTS');
    expect(chapters[0]).toEqual({ title: 'CHAPTER I. The Start', index: 0 });
  });

  it('ilk yanlış kelimeyi söyler', () => {
    expect(firstDifference(['I', 'am', 'from'], ['I', 'am', 'from'])).toBe('');
    expect(firstDifference(['am', 'I'], ['I', 'am'])).toContain('1. sırada "I"');
  });

  it('her ünitenin açıklaması var', () => {
    for (const unit of UNITS) {
      expect(WHY[unit.id]?.gaps).toHaveLength(unit.gaps.length);
      expect(WHY[unit.id]?.spot).toBeTruthy();
    }
  });
});

describe('kelime pratiği', () => {
  it('çekimli kelimenin kökünü bulur', () => {
    expect(candidates('went,')[0]).toBe('go');
    expect(candidates('stopped')).toContain('stop');
    expect(candidates('stories.')).toContain('story');
    expect(candidates('“Alice’s')).toContain('alice');
  });

  it('paketler eksiksiz', () => {
    for (const pack of PACKS) {
      expect(pack.words).toHaveLength(30);
      expect(pack.words.every((w) => w.en && w.tr)).toBe(true);
    }
  });

  it('doğru cevap seçeneklerde olur ve tür arka arkaya tekrarlamaz', () => {
    const pool = PACKS.flatMap((p) => p.words);
    for (let run = 0; run < 20; run++) {
      const list = buildPractice(pool.slice(0, 3), pool);
      expect(list).toHaveLength(12);
      list.forEach((q, i) => {
        if (i) expect(q.kind).not.toBe(list[i - 1].kind);
        if (q.kind === 'meaning' || q.kind === 'listen') expect(q.options).toContain(q.word.tr);
        if (q.kind === 'reverse') expect(q.options).toContain(q.word.en);
        if (q.kind === 'letters') expect([...q.letters].sort()).toEqual([...q.word.en].sort());
      });
    }
  });
});
