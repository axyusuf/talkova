import { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';

import { Confetti } from '@/components/Confetti';
import { Header } from '@/components/Header';
import { Button, Card, Row, Screen, Surface, T } from '@/components/ui';
import { tutorById } from '@/data/content';
import { PROFILES } from '@/lib/cefr';
import { packsFor } from '@/lib/levelPool';
import { buildSearch, huntable, key, lineBetween } from '@/lib/puzzles';
import { speak } from '@/services/speech';
import { useStore } from '@/store';
import { FONT, pop, useTheme } from '@/theme';

export default function WordSearchRoute() {
  const [round, setRound] = useState(0);
  return <Hunt key={round} again={() => setRound((r) => r + 1)} />;
}

function Hunt({ again }: { again: () => void }) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  // Her turda tek bir konu paketi: aranan kelimeler birbiriyle ilgili olur.
  const [{ pack, puzzle }] = useState(() => {
    const level = useStore.getState().level;
    const s = PROFILES[level].search;
    const packs = packsFor(level, (words) => huntable([{ words }], s.min, Math.min(s.max, s.size - 1), s.count + 2).length > 0);
    const chosen = packs[Math.floor(Math.random() * packs.length)];
    return { pack: chosen, puzzle: buildSearch(chosen.words, Math.random, s.count, s.size, { min: s.min, max: s.max }) };
  });
  const [start, setStart] = useState<{ row: number; col: number } | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const { addWords, earn, tutorId } = useStore();
  const size = Math.min(42, Math.floor((Math.min(width, 640) - 32) / puzzle.grid.length));
  const done = found.length === puzzle.words.length;
  const colorOf = (k: string) => {
    const i = puzzle.words.findIndex((w) => found.includes(w.word) && w.cells.includes(k));
    return i < 0 ? null : pop(i)[0];
  };

  function tap(row: number, col: number) {
    if (!start) return setStart({ row, col });
    const line = lineBetween(start, { row, col });
    const hit = puzzle.words.find((w) => !found.includes(w.word) && w.cells.length === line.length && (w.cells.join() === line.join() || w.cells.join() === [...line].reverse().join()));
    setStart(null);
    if (!hit) return;
    setFound([...found, hit.word]);
    addWords([{ en: hit.word, tr: hit.clue }]);
    earn('vocab', 4, 20);
    void speak(hit.word, tutorById(tutorId));
  }

  return (
    <Screen overlay={done ? <Confetti /> : undefined}>
      <Header title="Kelime avı" subtitle={`${pack.title} · ${found.length}/${puzzle.words.length} bulundu`} />
      <T size={14} muted>Kelimenin ilk harfine, sonra son harfine dokun.</T>
      <View style={{ alignSelf: 'center' }}>
        {puzzle.grid.map((line, row) => (
          <View key={row} style={{ flexDirection: 'row' }}>
            {line.map((letter, col) => {
              const color = colorOf(key(row, col));
              const picked = start?.row === row && start.col === col;
              return (
                <Pressable key={col} accessibilityRole="button" accessibilityLabel={`${letter}, satır ${row + 1} sütun ${col + 1}`} onPress={() => tap(row, col)}
                  style={{ width: size - 2, height: size - 2, margin: 1, borderRadius: 5, borderBottomWidth: 3, borderBottomColor: color ?? t.edge, backgroundColor: color ?? (picked ? t.amber : t.card), alignItems: 'center', justifyContent: 'center' }}>
                  <Surface>
                    <T size={size * 0.44} color={color ? '#FFFFFF' : picked ? t.accentInk : t.ink} style={{ fontFamily: FONT.display }}>{letter.toUpperCase()}</T>
                  </Surface>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <Card>
        <T bold>Bunları bul</T>
        <Row wrap style={{ gap: 12 }}>
          {puzzle.words.map((w) => {
            const ok = found.includes(w.word);
            return <T key={w.word} color={ok ? t.good : t.ink} bold={ok}>{ok ? `✓ ${w.clue} = ${w.word}` : w.clue}</T>;
          })}
        </Row>
      </Card>
      {done && <T size={24} bold center>Hepsini buldun!</T>}
      <Button kind={done ? 'primary' : 'ghost'} title="Yeni av" onPress={again} />
    </Screen>
  );
}
