import { router } from 'expo-router';
import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Orbit, Planet } from '@/components/Planet';
import { LevelUpCard } from '@/components/LevelUpCard';
import { PracticeSections } from '@/components/PracticeSections';
import { Bar, Button, Card, Row, Screen, T } from '@/components/ui';
import { tutorById } from '@/data/content';
import { UNITS, unitsFor } from '@/data/units';
import { dayKey, streak } from '@/lib/leitner';
import { speak } from '@/services/speech';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

export default function HomeScreen() {
  const t = useTheme();
  const { name, level, minutes, tutorId, daily, done } = useStore();
  const tutor = tutorById(tutorId);
  const units = unitsFor(level);
  const nextUnit = units.find((u) => !(u.id in done));
  const today = daily[dayKey()]?.seconds ?? 0;
  const days = streak(Object.keys(daily));
  const word = UNITS.flatMap((u) => (u.level === units[0].level ? u.words : []))[new Date().getDate() % 18];
  const openUnit = (id: string) => router.push({ pathname: '/unit/[id]', params: { id } });

  return (
    <Screen top>
      <View style={{ alignItems: 'center', gap: 6, paddingTop: 6 }}>
        <Orbit size={128}>
          <Avatar tutor={tutor} size={92} />
        </Orbit>
        <T size={36} bold center>talkova</T>
        <T muted center>{name ? `${name}, ` : ''}{tutor.name} yörüngede seni bekliyor · {level}</T>
      </View>

      <Card style={{ gap: 10 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T bold>Bugünkü hedef</T>
          <T size={14} muted>{days} günlük seri</T>
        </Row>
        <T size={28} bold color={t.accent}>{Math.floor(today / 60)}/{minutes} dk</T>
        <Bar value={today / (minutes * 60)} />
        <Button title="Konuşmaya başla" onPress={() => router.push('/chat/free')} />
      </Card>

      <LevelUpCard />

      <PracticeSections />

      {nextUnit && (
        <Card style={{ gap: 10 }}>
          <T size={13} muted>Kaldığın ders</T>
          <T size={22} bold>{nextUnit.title}</T>
          <T muted size={14}>{nextUnit.grammar}</T>
          <Button title="Derse devam et" onPress={() => openUnit(nextUnit.id)} />
        </Card>
      )}

      {word && (
        <Card>
          <T size={13} muted>Bugünün yeni kelimesi</T>
          <T size={30} bold color={t.accent}>{word.en}</T>
          <T>{word.tr}</T>
          <Button kind="ghost" title="Dinle" onPress={() => void speak(word.en, tutor, { slow: true })} />
        </Card>
      )}

      <T size={22} bold>Ders yolu · {level}</T>
      {units.map((u, i) => {
        const finished = u.id in done;
        const locked = i > 0 && !(units[i - 1].id in done) && !finished;
        return (
          <Card key={u.id} label={u.title} onPress={locked ? undefined : () => openUnit(u.id)}
            style={[locked && { opacity: 0.55 }, u.id === nextUnit?.id && { borderBottomColor: t.amber, borderBottomWidth: 7 }]}>
            <Row style={{ gap: 14 }}>
              <Planet letter={finished ? '✓' : String(i + 1)} color={finished ? 2 : locked ? 1 : 0} size={40} />
              <View style={{ flex: 1 }}>
                <T bold>{u.title}</T>
                <T muted size={14}>{u.grammar}</T>
              </View>
              {finished && <T bold color={t.good}>%{done[u.id]}</T>}
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
