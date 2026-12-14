import { COMPLETE_BANK, DICTATION_BANK, MC_BANK } from '@/data/placement';
import { PACKS } from '@/data/packs';
import { READINGS } from '@/data/content';
import { AI_GUIDE, AI_READING, LEVELS, PROFILES, addPerf, levelUpReady, levelUpVisible, nextLevel, type Perf } from '@/lib/cefr';
import { byLevelDistance, packsFor, poolFor, singleWord, wordLevel } from '@/lib/levelPool';
import { completePoints, dictationPoints, estimateWriting, finalLevel, pickItem, record, startState } from '@/lib/placement';
import { buildCrossword, buildSearch, dailyWord, huntable } from '@/lib/puzzles';

describe('placement', () => {
  it('has items for every level and kind', () => {
    for (const level of LEVELS) {
      expect(MC_BANK.filter((x) => x.level === level).length).toBeGreaterThanOrEqual(3);
      expect(DICTATION_BANK.filter((x) => x.level === level).length).toBeGreaterThanOrEqual(2);
      expect(COMPLETE_BANK.filter((x) => x.level === level).length).toBeGreaterThanOrEqual(2);
    }
    for (const x of MC_BANK) expect(new Set(x.options).size).toBe(4);
  });

  it('goes up for correct answers and down for wrong ones', () => {
    let up = startState();
    let down = startState();
    for (let i = 0; i < 4; i++) {
      up = record(up, `u${i}`, 'B1', 1);
      down = record(down, `d${i}`, 'B1', 0);
    }
    expect(up.ability).toBeGreaterThan(3);
    expect(down.ability).toBe(0);
    expect(finalLevel(down)).toBe('A1');
  });

  it('picks harder items after correct answers and never repeats', () => {
    const lo = pickItem('mc', startState(), () => 0);
    const hi = pickItem('mc', record(record(startState(), 'x', 'A2', 1), 'y', 'B1', 1), () => 0);
    expect(MC_BANK.findIndex((m) => m.id === hi.id)).toBeGreaterThan(MC_BANK.findIndex((m) => m.id === lo.id));
    const used = MC_BANK.slice(0, 17).map((m) => m.id);
    expect(pickItem('mc', { ...startState(), used }).id).toBe(MC_BANK[17].id);
  });

  it('caps the final level at what the learner actually passed', () => {
    let s = startState();
    s = record(s, 'a', 'A2', 1);
    s = record(s, 'b', 'B1', 1);
    expect(['A2', 'B1', 'B2']).toContain(finalLevel(s));
    expect(finalLevel(s)).not.toBe('C2');
  });

  it('scores dictation and completion', () => {
    expect(dictationPoints('I like my red bag.', 'i like my red bag')).toBe(1);
    expect(dictationPoints('I like my red bag.', 'banana')).toBe(0);
    expect(completePoints(['was built'], ' Was  built. ')).toBe(1);
    expect(completePoints(['went'], 'go')).toBe(0);
  });

  it('estimates writing level from the text', () => {
    expect(estimateWriting('I like cat')).toBe('A1');
    const advanced = 'Although the initiative encountered considerable opposition, the committee nevertheless approved the comprehensive proposal, which fundamentally transformed regional infrastructure.';
    expect(LEVELS.indexOf(estimateWriting(advanced))).toBeGreaterThanOrEqual(3);
  });
});

describe('level content', () => {
  it('has profiles, guides and readings for all six levels', () => {
    for (const level of LEVELS) {
      expect(PROFILES[level]).toBeDefined();
      expect(AI_GUIDE[level].length).toBeGreaterThan(40);
      expect(AI_READING[level].length).toBeGreaterThan(20);
      expect(READINGS[level].questions.length).toBeGreaterThan(0);
    }
  });

  it('gets harder: bigger grids, tighter timers', () => {
    for (let i = 1; i < LEVELS.length; i++) {
      const a = PROFILES[LEVELS[i - 1]];
      const b = PROFILES[LEVELS[i]];
      expect(b.crossword.size).toBeGreaterThanOrEqual(a.crossword.size);
      expect(b.speedSeconds).toBeLessThan(a.speedSeconds);
      expect(b.speedPenalty).toBeGreaterThanOrEqual(a.speedPenalty);
    }
  });

  it('tags every pack with a level', () => {
    for (const p of PACKS) expect(LEVELS).toContain(p.level);
  });

  it('builds playable puzzles from the level pool at every level', () => {
    for (const level of LEVELS) {
      const c = PROFILES[level].crossword;
      const cw = buildCrossword(poolFor(level, { min: 60, usable: singleWord(c.min, c.max) }), Math.random, c.count, c.size, { min: c.min, max: c.max });
      expect(cw.entries.length).toBeGreaterThanOrEqual(Math.min(c.count, 4));
      const s = PROFILES[level].search;
      const packs = packsFor(level, (words) => huntable([{ words }], s.min, Math.min(s.max, s.size - 1), s.count + 2).length > 0);
      expect(packs.length).toBeGreaterThan(0);
      const hunt = buildSearch(packs[0].words, Math.random, s.count, s.size, { min: s.min, max: s.max });
      expect(hunt.words.length).toBeGreaterThanOrEqual(4);
      expect(dailyWord(poolFor(level, { min: 25, usable: singleWord(5, 5) }), '2026-12-11').en).toHaveLength(5);
    }
  });

  it('puts level-matching words first', () => {
    expect(wordLevel('apple')).toBeLessThanOrEqual(1);
    expect(wordLevel('ubiquitous')).toBeGreaterThanOrEqual(4);
    const sorted = byLevelDistance([{ en: 'ubiquitous' }, { en: 'apple' }], 'A1');
    expect(sorted[0].en).toBe('apple');
  });

  it('A1 pool avoids advanced words and C2 pool avoids basics', () => {
    expect(poolFor('A1').some((w) => w.en === 'ubiquitous')).toBe(false);
    expect(poolFor('C2').some((w) => w.en === 'apple')).toBe(false);
  });
});

describe('level-up suggestion', () => {
  const p = (day: string, correct: number, total = 10): Perf => ({ day, kind: 'game', correct, total });
  const good = [p('2026-12-01', 10), p('2026-12-01', 9), p('2026-12-02', 9), p('2026-12-02', 10), p('2026-12-03', 9)];

  it('needs consistent high accuracy', () => {
    expect(levelUpReady(good, 'B1')).toBe(true);
    expect(levelUpReady(good.slice(-4), 'B1')).toBe(false); // az oturum
    expect(levelUpReady([...good.slice(0, 4), p('2026-12-03', 5)], 'B1')).toBe(false); // son oturum düşük
    expect(levelUpReady(good.map((x) => ({ ...x, day: '2026-12-01' })), 'B1')).toBe(false); // tek gün
    expect(levelUpReady(good.map((x) => ({ ...x, correct: 8 })), 'B1')).toBe(false); // %80
  });

  it('never suggests beyond C2', () => {
    expect(nextLevel('C2')).toBeNull();
    expect(levelUpReady(good, 'C2')).toBe(false);
  });

  it('hides the card for a week after dismissal, at the same level only', () => {
    const snooze = { level: 'B1' as const, day: '2026-12-03' };
    expect(levelUpVisible(good, 'B1', snooze, '2026-12-05')).toBe(false);
    expect(levelUpVisible(good, 'B1', snooze, '2026-12-11')).toBe(true);
    expect(levelUpVisible(good, 'B1', { ...snooze, level: 'A2' }, '2026-12-05')).toBe(true);
  });

  it('merges speaking turns into sessions of five', () => {
    let list: Perf[] = [];
    for (let i = 0; i < 7; i++) list = addPerf(list, { day: 'd', kind: 'speaking', correct: 1, total: 1 });
    expect(list.map((x) => x.total)).toEqual([5, 2]);
    expect(addPerf([], { day: 'd', kind: 'game', correct: 0, total: 0 })).toEqual([]);
  });
});
