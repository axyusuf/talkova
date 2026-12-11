import { useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { get } from '@/services/api';
import { useStore } from '@/store';
import { FONT, rainbow, useTheme } from '@/theme';
import { Button, Surface, T } from './ui';

type Meaning = { word: string; meanings: string[] };

/** Kelimelerine tek tek dokunulabilen İngilizce cümle. */
export function Sentence({ text }: { text: string }) {
  const t = useTheme();
  const addWords = useStore((s) => s.addWords);
  const cards = useStore((s) => s.cards);
  const [active, setActive] = useState(-1);
  const [meaning, setMeaning] = useState<Meaning | null>(null);
  const [error, setError] = useState('');

  async function look(token: string, i: number) {
    setActive(i);
    setMeaning(null);
    setError('');
    try {
      setMeaning(await get<Meaning>(`/api/word?w=${encodeURIComponent(token)}`));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sözlüğe ulaşılamadı');
    }
  }

  const saved = meaning && cards.some((c) => c.en.toLowerCase() === meaning.word);

  return (
    <View style={{ gap: 10 }}>
      <Text style={{ color: t.ink, fontSize: 20, lineHeight: 32, fontFamily: FONT.strong }}>
        {text.split(' ').map((token, i) => (
          <Text key={i} onPress={/[A-Za-z]/.test(token) ? () => void look(token, i) : undefined}
            style={i === active ? { backgroundColor: rainbow(i), color: t.bg } : { color: rainbow(i) }}>
            {token}{' '}
          </Text>
        ))}
      </Text>
      {active < 0 && <T muted size={13}>Anlamını görmek istediğin kelimeye dokun.</T>}
      {!!error && <T muted size={14}>{error}</T>}
      {meaning && (
        <Animated.View key={meaning.word} entering={ZoomIn.duration(200)} style={{ backgroundColor: t.soft, borderRadius: 10, padding: 14, gap: 8 }}>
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
