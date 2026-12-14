import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Confetti } from '@/components/Confetti';
import { Header } from '@/components/Header';
import { Button, Card, Screen, Surface, T } from '@/components/ui';
import { tutorById } from '@/data/content';
import { poolFor, singleWord } from '@/lib/levelPool';
import { dayKey } from '@/lib/leitner';
import { dailyWord, evaluate, type Mark } from '@/lib/puzzles';
import { speak } from '@/services/speech';
import { useStore } from '@/store';
import { FONT, useTheme } from '@/theme';

const TRIES = 6;
const KEYS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

export default function DailyScreen() {
  const t = useTheme();
  const day = dayKey();
  const { wordGame, setWordGame, addWords, earn, tutorId, level } = useStore();
  // Her seviyenin kendi günün kelimesi var; kayıt anahtarı seviyeyi de içerir.
  const answer = dailyWord(poolFor(level, { min: 25, usable: singleWord(5, 5) }), day);
  const slot = `${day}:${level}`;
  const guesses = wordGame.day === slot ? wordGame.guesses : [];
  const [current, setCurrent] = useState('');
  const won = guesses.includes(answer.en);
  const over = won || guesses.length >= TRIES;

  const color: Record<Mark, string> = { hit: '#168A5B', near: '#B7791F', miss: '#3A4266' };
  const known: Record<string, Mark> = {};
  for (const guess of guesses) {
    evaluate(guess, answer.en).forEach((mark, i) => {
      const c = guess[i];
      if (known[c] !== 'hit') known[c] = mark === 'miss' && known[c] ? known[c] : mark;
    });
  }

  function type(c: string) {
    if (!over && current.length < 5) setCurrent(current + c);
  }

  function submit() {
    if (current.length !== 5 || over) return;
    const next = [...guesses, current];
    setWordGame({ day: slot, guesses: next });
    setCurrent('');
    if (current === answer.en || next.length >= TRIES) {
      addWords([answer]);
      void speak(answer.en, tutorById(tutorId));
      if (current === answer.en) earn('vocab', 10 + (TRIES - next.length) * 3, 60);
    }
  }

  return (
    <Screen overlay={won ? <Confetti /> : undefined}>
      <Header title="Günün kelimesi" subtitle={`İpucu: ${over ? answer.tr : guesses.length >= 3 ? answer.tr : '3. denemeden sonra açılır'}`} />
      <View style={{ gap: 6, alignSelf: 'center' }}>
        {Array.from({ length: TRIES }, (_, row) => {
          const guess = guesses[row];
          const text = guess ?? (row === guesses.length ? current : '');
          const marks = guess ? evaluate(guess, answer.en) : null;
          return (
            <View key={row} accessible accessibilityLabel={`${row + 1}. deneme: ${text || 'boş'}`} style={{ flexDirection: 'row', gap: 6 }}>
              {Array.from({ length: 5 }, (_, i) => (
                <View key={i} style={{ width: 48, height: 52, borderRadius: 8, borderBottomWidth: 4, borderBottomColor: marks ? 'rgba(0,0,0,0.3)' : t.edge, backgroundColor: marks ? color[marks[i]] : t.card, alignItems: 'center', justifyContent: 'center' }}>
                  <Surface>
                    <T size={24} color={marks ? '#FFFFFF' : t.ink} style={{ fontFamily: FONT.display }}>{(text[i] ?? '').toUpperCase()}</T>
                  </Surface>
                </View>
              ))}
            </View>
          );
        })}
      </View>

      {over ? (
        <Card>
          <T size={22} bold>{won ? `${guesses.length}. denemede buldun!` : 'Bu sefer olmadı'}</T>
          <T>{answer.en} = {answer.tr}</T>
          <T muted size={14}>Kartlarına eklendi. Yeni kelime yarın.</T>
        </Card>
      ) : (
        <View style={{ gap: 6 }}>
          {KEYS.map((line) => (
            <View key={line} style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
              {line.split('').map((c) => (
                <Pressable key={c} accessibilityRole="button" accessibilityLabel={c} onPress={() => type(c)}
                  style={{ flex: 1, maxWidth: 40, height: 46, borderRadius: 6, borderBottomWidth: 3, borderBottomColor: t.edge, backgroundColor: known[c] ? color[known[c]] : t.card, alignItems: 'center', justifyContent: 'center' }}>
                  <Surface>
                    <T bold color={known[c] ? '#FFFFFF' : t.ink}>{c.toUpperCase()}</T>
                  </Surface>
                </Pressable>
              ))}
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}><Button kind="ghost" title="Sil" disabled={!current} onPress={() => setCurrent(current.slice(0, -1))} /></View>
            <View style={{ flex: 2 }}><Button title="Tahmin et" disabled={current.length !== 5} onPress={submit} /></View>
          </View>
          <T size={13} muted center>Yeşil: doğru yerde · Sarı: kelimede var · Gri: yok</T>
        </View>
      )}
    </Screen>
  );
}
