import { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';

import { Confetti } from '@/components/Confetti';
import { Header } from '@/components/Header';
import { Planet } from '@/components/Planet';
import { Bouncy, Button, Card, Chip, Row, Screen, Surface, T } from '@/components/ui';
import { PROFILES } from '@/lib/cefr';
import { poolFor, singleWord } from '@/lib/levelPool';
import { shuffle } from '@/lib/exercises';
import { buildCrossword, cellsOf, key, type Entry } from '@/lib/puzzles';
import { speak } from '@/services/speech';
import { tutorById } from '@/data/content';
import { useStore } from '@/store';
import { FONT, useTheme } from '@/theme';

export default function CrosswordRoute() {
  const [round, setRound] = useState(0);
  return <Puzzle key={round} again={() => setRound((r) => r + 1)} />;
}

const id = (e: Entry) => `${e.number}${e.across ? 'y' : 'a'}`;

function Puzzle({ again }: { again: () => void }) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const [puzzle] = useState(() => {
    const level = useStore.getState().level;
    const c = PROFILES[level].crossword;
    const words = poolFor(level, { min: 60, usable: singleWord(c.min, c.max) });
    return buildCrossword(words, Math.random, c.count, c.size, { min: c.min, max: c.max });
  });
  const [solved, setSolved] = useState<string[]>([]);
  const [revealed, setRevealed] = useState<string[]>([]);
  const [active, setActive] = useState(() => (puzzle.entries[0] ? id(puzzle.entries[0]) : ''));
  const [typed, setTyped] = useState<{ letter: string; from: number }[]>([]);
  const [wrong, setWrong] = useState(false);
  const { addWords, earn, tutorId } = useStore();

  const entry = puzzle.entries.find((e) => id(e) === active)!;
  const filled = new Set([...revealed, ...puzzle.entries.filter((e) => solved.includes(id(e))).flatMap((e) => cellsOf(e).map((c) => key(c.row, c.col)))]);
  const done = solved.length === puzzle.entries.length;
  const slots = cellsOf(entry);
  const blanks = slots.filter((c) => !filled.has(key(c.row, c.col)));
  const size = Math.min(40, Math.floor((Math.min(width, 640) - 32) / puzzle.cols));

  // Raf: eksik harfler + üç şaşırtmaca. Soru değişince yeniden karılır.
  const [racks] = useState(() =>
    Object.fromEntries(puzzle.entries.map((e) => [id(e), shuffle([...e.word.split(''), ...shuffle('aeiorstnlm'.split('')).slice(0, 3)])])));
  const rack: string[] = racks[active];

  function select(next: string) {
    setActive(next);
    setTyped([]);
    setWrong(false);
  }

  function tapCell(k: string) {
    const here = puzzle.entries.filter((e) => cellsOf(e).some((c) => key(c.row, c.col) === k));
    if (!here.length) return;
    // Kesişimde ikinci dokunuş diğer yöne geçer.
    const next = here.find((e) => id(e) !== active) ?? here[0];
    select(id(here.length > 1 && here.some((e) => id(e) === active) ? next : here[0]));
  }

  function finishWord(solvedNow: Entry[]) {
    const all = [...solved, ...solvedNow.map(id)];
    setSolved(all);
    addWords(solvedNow.map((e) => ({ en: e.word, tr: e.clue })));
    earn('vocab', solvedNow.length * 4, 30);
    const next = puzzle.entries.find((e) => !all.includes(id(e)));
    if (next) select(id(next));
    else setTyped([]);
  }

  function press(letter: string, from: number) {
    if (solved.includes(active) || typed.length >= blanks.length) return;
    const next = [...typed, { letter, from }];
    setTyped(next);
    setWrong(false);
    if (next.length < blanks.length) return;
    if (blanks.every((c, i) => c.letter === next[i].letter)) {
      void speak(entry.word, tutorById(tutorId));
      finishWord([entry]);
    } else {
      setWrong(true);
    }
  }

  function hint() {
    const cell = blanks[0];
    if (!cell) return;
    const k = key(cell.row, cell.col);
    const now = new Set([...filled, k]);
    setRevealed((r) => [...r, k]);
    setTyped([]);
    const complete = puzzle.entries.filter((e) => !solved.includes(id(e)) && cellsOf(e).every((c) => now.has(key(c.row, c.col))));
    if (complete.length) finishWord(complete);
  }

  const preview = slots.map((c) => {
    if (filled.has(key(c.row, c.col))) return c.letter;
    const at = blanks.findIndex((b) => b.row === c.row && b.col === c.col);
    return typed[at]?.letter ?? '_';
  });
  const activeCells = new Set(slots.map((c) => key(c.row, c.col)));

  return (
    <Screen overlay={done ? <Confetti /> : undefined}>
      <Header title="Çengel bulmaca" subtitle={`${solved.length}/${puzzle.entries.length} kelime çözüldü`} />
      <View style={{ alignSelf: 'center' }}>
        {Array.from({ length: puzzle.rows }, (_, row) => (
          <View key={row} style={{ flexDirection: 'row' }}>
            {Array.from({ length: puzzle.cols }, (_, col) => {
              const k = key(row, col);
              const owner = puzzle.entries.find((e) => cellsOf(e).some((c) => c.row === row && c.col === col));
              if (!owner) return <View key={col} style={{ width: size, height: size }} />;
              const letter = cellsOf(owner).find((c) => c.row === row && c.col === col)!.letter;
              const number = puzzle.entries.find((e) => e.row === row && e.col === col)?.number;
              return (
                <Pressable key={col} accessibilityRole="button" accessibilityLabel={`Hücre ${row + 1}-${col + 1}`} onPress={() => tapCell(k)}
                  style={{ width: size - 2, height: size - 2, margin: 1, borderRadius: 5, borderBottomWidth: 3, borderBottomColor: '#1A2250', backgroundColor: activeCells.has(k) && !done ? '#6B4E14' : t.edge, alignItems: 'center', justifyContent: 'center' }}>
                  <Surface>
                    {!!number && <T size={9} muted style={{ position: 'absolute', top: 0, left: 2 }}>{number}</T>}
                    {filled.has(k) && <T size={size * 0.46} color={t.ink} style={{ fontFamily: FONT.display }}>{letter.toUpperCase()}</T>}
                  </Surface>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {done ? (
        <>
          <T size={24} bold center>Bulmaca tamam!</T>
          <Button title="Yeni bulmaca" onPress={again} />
        </>
      ) : (
        <Card style={{ gap: 10 }}>
          <T muted size={13}>{entry.number} · {entry.across ? 'Soldan sağa' : 'Yukarıdan aşağı'} · {entry.word.length} harf</T>
          <T size={22} bold>{entry.clue}</T>
          <T size={26} center color={wrong ? t.bad : t.ink} style={{ fontFamily: FONT.display, letterSpacing: 4 }}>{preview.join('').toUpperCase()}</T>
          {wrong && <T size={14} center color={t.bad}>Olmadı, sil ve tekrar dene.</T>}
          {/* Kullanılan gezegen söner. */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, backgroundColor: t.soft, borderRadius: 18, padding: 10 }}>
            {rack.map((letter, i) => {
              const used = typed.some((x) => x.from === i);
              return (
                <Bouncy key={`${active}-${i}`} label={`Harf ${letter.toUpperCase()}`} disabled={used || solved.includes(active)} onPress={() => press(letter, i)}>
                  <View style={used && { opacity: 0.2 }}><Planet letter={letter.toUpperCase()} color={i} size={40} /></View>
                </Bouncy>
              );
            })}
          </View>
          <Row style={{ justifyContent: 'center' }}>
            <Button kind="ghost" title="Sil" disabled={!typed.length} onPress={() => { setTyped(typed.slice(0, -1)); setWrong(false); }} />
            <Button kind="ghost" title="Harf aç" disabled={!blanks.length || solved.includes(active)} onPress={hint} />
          </Row>
        </Card>
      )}

      {!done && (
        <>
          <T bold>Sorular</T>
          {puzzle.entries.map((e) => (
            <Chip key={id(e)} label={`${e.number}${e.across ? ' →' : ' ↓'}  ${e.clue}`} selected={id(e) === active} tone={solved.includes(id(e)) ? 'good' : undefined} onPress={() => select(id(e))} />
          ))}
          <Button kind="ghost" title="Başka bulmaca" onPress={again} />
        </>
      )}
    </Screen>
  );
}
