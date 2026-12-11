import { GRAMMAR } from '@/data/grammar';
import { COMMON } from '@/lib/common';
import { meaningAt, okunus } from '@/lib/okunus';
import { buildCrossword, buildSearch, cellsOf, dailyWord, evaluate, huntable, key, lineBetween } from '@/lib/puzzles';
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

describe('bulmacalar', () => {
  const words = PACKS.flatMap((p) => p.words);

  it('çengel bulmacada kesişen harfler çelişmez ve yan yana yeni kelime oluşmaz', () => {
    for (let run = 0; run < 25; run++) {
      const puzzle = buildCrossword(words);
      expect(puzzle.entries.length).toBeGreaterThanOrEqual(4);
      expect(puzzle.cols).toBeLessThanOrEqual(10);
      const grid = new Map<string, string>();
      for (const entry of puzzle.entries) {
        for (const cell of cellsOf(entry)) {
          const k = key(cell.row, cell.col);
          expect(grid.get(k) ?? cell.letter).toBe(cell.letter);
          grid.set(k, cell.letter);
        }
      }
      // Izgaradaki her yatay ve dikey harf dizisi sorulan bir kelime olmalı.
      for (const across of [true, false]) {
        for (let a = 0; a < (across ? puzzle.rows : puzzle.cols); a++) {
          let line = '';
          for (let b = 0; b < (across ? puzzle.cols : puzzle.rows); b++) line += grid.get(across ? key(a, b) : key(b, a)) ?? ' ';
          for (const run2 of line.split(' ').filter((x) => x.length > 1)) {
            expect(puzzle.entries.some((e) => e.across === across && e.word === run2)).toBe(true);
          }
        }
      }
    }
  });

  it('kelime avında kelimeler ızgarada durur', () => {
    const puzzle = buildSearch(PACKS[0].words);
    expect(puzzle.words.length).toBeGreaterThanOrEqual(4);
    for (const w of puzzle.words) {
      expect(w.cells.map((c) => puzzle.grid[Number(c.split(',')[0])][Number(c.split(',')[1])]).join('')).toBe(w.word);
    }
    expect(lineBetween({ row: 0, col: 0 }, { row: 2, col: 2 })).toEqual(['0,0', '1,1', '2,2']);
    expect(lineBetween({ row: 0, col: 0 }, { row: 1, col: 2 })).toEqual([]);
  });

  it('kelime avı için seçilen her paket boş olmayan bir av çıkarır', () => {
    const packs = huntable(PACKS);
    expect(packs.length).toBeGreaterThanOrEqual(8);
    for (const p of packs) expect(buildSearch(p.words).words.length).toBeGreaterThanOrEqual(5);
  });

  it('günün kelimesi tahmini doğru boyanır', () => {
    expect(evaluate('apple', 'apple')).toEqual(['hit', 'hit', 'hit', 'hit', 'hit']);
    expect(evaluate('lllll', 'hello')).toEqual(['miss', 'miss', 'hit', 'hit', 'miss']);
    expect(evaluate('olleh', 'hello')).toEqual(['near', 'near', 'hit', 'near', 'near']);
    expect(dailyWord(words, '2026-12-11').en).toHaveLength(5);
    expect(dailyWord(words, '2026-12-11')).toBe(dailyWord(words, '2026-12-11'));
  });
});

describe('kitap okunuşu', () => {
  it('ARPAbet Türk harfleriyle yazılır', () => {
    expect(okunus('DH AH0')).toBe('dı');
    expect(okunus('S W AA1 N')).toBe('swan');
    expect(okunus('AH0 B AW1 T')).toBe('ıbaut');
  });

  it('sık kelimelerin anlamı elle yazılıdır', () => {
    expect(COMMON.the).toBe('(belirli)');
    expect(COMMON.or).toBe('ya da');
    expect(COMMON.she).toBe('o (kadın)');
  });
});

describe('kelime altı anlam', () => {
  const gloss = { tr: 'fiil', noun: 'isim' };
  it('özel isim, belirteçten sonra isim, diğerinde ilk anlam', () => {
    const tokens = 'Then Christopher saw the water. I ran'.split(' ');
    expect(meaningAt(tokens, 0, gloss)).toBe('fiil');
    expect(meaningAt(tokens, 1, gloss)).toBe('özel isim');
    expect(meaningAt(tokens, 4, gloss)).toBe('isim');
    expect(meaningAt(tokens, 5, gloss)).toBe('fiil');
  });
});

it('her ünitenin ayrıntılı konu anlatımı var', () => {
  for (const unit of UNITS) {
    expect(GRAMMAR[unit.id]?.examples).toHaveLength(3);
    expect(GRAMMAR[unit.id].mistake.length).toBeGreaterThan(20);
  }
});
