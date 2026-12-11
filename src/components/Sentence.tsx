import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { meaningAt } from '@/lib/okunus';
import { get } from '@/services/api';
import { speak } from '@/services/speech';
import type { Tutor } from '@/data/content';
import { useStore } from '@/store';
import { FONT, ink, rainbow, useTheme } from '@/theme';
import { Button, Surface, T } from './ui';

type Meaning = { word: string; meanings: string[] };
export type Gloss = { tr: string; noun: string; say: string };

/** Kitap sayfasındaki bir cümle: her kelimenin altında okunuşu ve anlamı. Kelimeye dokununca okunur. */
export function Sentence({ text, glosses, help, tutor, first }: {
  text: string; glosses: Record<string, Gloss>; help: boolean; tutor: Tutor; first: number;
}) {
  const t = useTheme();
  const addWords = useStore((s) => s.addWords);
  const cards = useStore((s) => s.cards);
  const [active, setActive] = useState(-1);
  const [meaning, setMeaning] = useState<Meaning | null>(null);
  const [error, setError] = useState('');

  async function look(token: string, i: number) {
    if (i === active) {
      setActive(-1);
      setMeaning(null);
      return;
    }
    setActive(i);
    setMeaning(null);
    setError('');
    void speak(token.replace(/[^A-Za-z’' -]/g, ''), tutor, { slow: true });
    try {
      setMeaning(await get<Meaning>(`/api/word?w=${encodeURIComponent(token)}`));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sözlüğe ulaşılamadı');
    }
  }

  const tokens = text.split(/\s+/).filter(Boolean);
  const saved = meaning && cards.some((c) => c.en.toLowerCase() === meaning.word);

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: help ? 10 : 6, rowGap: help ? 12 : 2, alignItems: 'flex-start' }}>
        {tokens.map((token, i) => {
          const gloss = glosses[token];
          const tr = gloss ? meaningAt(tokens, i, gloss) : '';
          return (
            <Pressable key={i} accessibilityRole="button" accessibilityLabel={token} disabled={!/[A-Za-z]/.test(token)} onPress={() => void look(token, i)}
              style={{ alignItems: help ? 'center' : 'flex-start', borderRadius: 6, paddingHorizontal: 2, backgroundColor: i === active ? '#FFE08A' : 'transparent' }}>
              <T color={ink(first + i)} style={{ fontFamily: FONT.book, fontSize: help ? 22 : 21, lineHeight: 30 }}>{token}</T>
              {help && !!gloss?.say && <T color="#8A6D3B" style={{ fontFamily: FONT.bookItalic, fontSize: 12, lineHeight: 16 }}>{gloss.say}</T>}
              {help && !!tr && <T color="#2B2118" style={{ fontSize: 12, lineHeight: 16, maxWidth: 110, textAlign: 'center' }}>{tr.length > 22 ? `${tr.slice(0, 21)}…` : tr}</T>}
            </Pressable>
          );
        })}
      </View>
      {!!error && <T color="#A3260F" size={14}>{error}</T>}
      {meaning && (
        <Animated.View key={meaning.word} entering={ZoomIn.duration(200)} style={{ backgroundColor: t.card, borderRadius: 14, padding: 14, gap: 8 }}>
          <Surface>
            <T bold size={22} color={rainbow(active)}>{meaning.word}</T>
            {meaning.meanings.length ? (
              <>
                {meaning.meanings.slice(0, 4).map((m, k) => <T key={m} size={16} color={rainbow(k + 1)}>• {m}</T>)}
                <Button title={saved ? '✓ Kartlarında' : '+ Kartlarıma ekle'} disabled={!!saved}
                  onPress={() => addWords([{ en: meaning.word, tr: meaning.meanings.slice(0, 2).join(', ') }])} />
              </>
            ) : (
              <T muted size={14}>Sözlükte yok (özel isim ya da nadir bir kelime olabilir).</T>
            )}
          </Surface>
        </Animated.View>
      )}
    </View>
  );
}
