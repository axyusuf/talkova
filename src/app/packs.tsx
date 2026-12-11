import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Header } from '@/components/Header';
import { Button, Card, Row, Screen, T } from '@/components/ui';
import { PACKS } from '@/data/packs';
import { useStore } from '@/store';
import { pop, useTheme } from '@/theme';

export default function PacksScreen() {
  const t = useTheme();
  const { cards, addWords } = useStore();
  const have = new Set(cards.map((c) => c.en.toLowerCase()));
  const total = PACKS.reduce((n, p) => n + p.words.length, 0);

  return (
    <Screen>
      <Header title="Kelime paketleri" subtitle={`${PACKS.length} konu, ${total} kelime · kartlarında ${cards.length} kelime`} />
      <Button title="Kartlara çalış" disabled={!cards.length} onPress={() => router.push('/cards')} />
      {PACKS.map((p, i) => {
        const added = p.words.filter((w) => have.has(w.en.toLowerCase())).length;
        const full = added === p.words.length;
        return (
          <Card key={p.id} label={p.title} onPress={full ? undefined : () => addWords(p.words)}>
            <Row style={{ gap: 14 }}>
              <LinearGradient colors={pop(i)} style={{ width: 54, height: 54, borderRadius: 18, borderBottomLeftRadius: 6, alignItems: 'center', justifyContent: 'center' }}>
                <T size={26}>{p.icon}</T>
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <T bold>{p.title}</T>
                <T muted size={13}>{p.words.slice(0, 3).map((w) => w.en).join(', ')}…</T>
              </View>
              <T bold color={full ? t.good : t.accent}>{full ? '✓ Eklendi' : `+${p.words.length - added}`}</T>
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
