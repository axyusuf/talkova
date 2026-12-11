import { router } from 'expo-router';
import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Bar, Button, Card, Row, Screen, T } from '@/components/ui';
import { tutorById } from '@/data/content';
import { UNITS, unitsFor } from '@/data/units';
import { dayKey, dueCards, streak } from '@/lib/leitner';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

export default function HomeScreen() {
  const t = useTheme();
  const { level, minutes, tutorId, daily, done, cards } = useStore();
  const tutor = tutorById(tutorId);
  const units = unitsFor(level);
  const nextUnit = units.find((u) => !(u.id in done));
  const today = daily[dayKey()]?.seconds ?? 0;
  const days = streak(Object.keys(daily));
  const word = UNITS.flatMap((u) => (u.level === units[0].level ? u.words : []))[new Date().getDate() % 18];
  const due = dueCards(cards).length;

  return (
    <Screen top>
      <Row>
        <Avatar tutor={tutor} size={64} />
        <View style={{ flex: 1 }}>
          <T size={22} bold>Merhaba!</T>
          <T muted>{tutor.name} seni bekliyor</T>
        </View>
        <T size={20} bold>🔥 {days}</T>
      </Row>

      <Card>
        <T bold>Bugünkü hedef: {Math.floor(today / 60)}/{minutes} dk</T>
        <Bar value={today / (minutes * 60)} />
      </Card>

      <Button title="Konuşmaya başla" onPress={() => router.push('/chat/free')} />

      {word && (
        <Card>
          <T muted size={13}>Günün kelimesi</T>
          <T size={22} bold>{word.en}</T>
          <T muted>{word.tr}</T>
        </Card>
      )}

      {due > 0 && (
        <Card onPress={() => router.push('/cards')}>
          <T bold>{due} kart tekrar bekliyor</T>
        </Card>
      )}

      <T size={20} bold>Ders yolu · {level}</T>
      {units.map((u, i) => {
        const locked = i > 0 && !(units[i - 1].id in done) && !(u.id in done);
        return (
          <Card key={u.id} label={u.title} onPress={locked ? undefined : () => router.push({ pathname: '/unit/[id]', params: { id: u.id } })}
            style={[locked && { opacity: 0.5 }, u.id === nextUnit?.id && { borderColor: t.accent, borderWidth: 2 }]}>
            <Row>
              <T size={20}>{u.id in done ? '✅' : locked ? '🔒' : '▶️'}</T>
              <View style={{ flex: 1 }}>
                <T bold>{u.title}</T>
                <T muted size={14}>{u.grammar}</T>
              </View>
              {u.id in done && <T muted>%{done[u.id]}</T>}
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
