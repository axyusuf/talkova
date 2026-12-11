import { router } from 'expo-router';
import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Tile, TileWord } from '@/components/Tile';
import { Bar, Bouncy, Button, Card, Row, Screen, Surface, T } from '@/components/ui';
import { tutorById } from '@/data/content';
import { UNITS, unitsFor } from '@/data/units';
import { dayKey, dueCards, streak } from '@/lib/leitner';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

const PUZZLES = [
  { title: 'Çengel bulmaca', letter: 'Ç', color: 0, href: '/crossword' },
  { title: 'Kelime avı', letter: 'A', color: 1, href: '/wordsearch' },
  { title: 'Günün kelimesi', letter: '?', color: 3, href: '/daily' },
] as const;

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

  const work = [
    { title: 'Kitap çevir', note: '40 klasik', href: '/books' },
    { title: 'Karışık oyun', note: 'her turda farklı', href: '/practice' },
    { title: 'Hız turu', note: '60 saniye', href: '/practice?mode=speed' },
    { title: 'Kelime kartları', note: due ? `${due} kart bekliyor` : 'tekrar yok', href: '/cards' },
    { title: 'Telaffuz', note: 'sesli puan', href: '/pronunciation' },
    { title: 'Okuma', note: 'kısa metin', href: '/reading' },
    { title: 'Kelime paketleri', note: '360 kelime', href: '/packs' },
  ] as const;

  return (
    <Screen top>
      <View style={{ gap: 12, paddingTop: 6 }}>
        <TileWord word="konuşkan" size={36} />
        <Row style={{ gap: 12 }}>
          <Avatar tutor={tutor} size={56} />
          <T style={{ flex: 1 }}>{tutor.name} seni bekliyor. İki çift laf edelim mi?</T>
        </Row>
      </View>

      <View style={{ gap: 6 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T size={14} muted>Bugün {Math.floor(today / 60)}/{minutes} dakika</T>
          <T size={14} muted>{days} günlük seri</T>
        </Row>
        <Bar value={today / (minutes * 60)} />
      </View>

      <Button title="Konuşmaya başla" onPress={() => router.push('/chat/free')} />

      <T size={22} bold>Bulmacalar</T>
      {/* Istaka: taşların dizildiği ahşap raf */}
      <View style={{ backgroundColor: '#A9743F', borderRadius: 10, borderBottomWidth: 10, borderBottomColor: '#6F4720', padding: 12, flexDirection: 'row', gap: 8 }}>
        {PUZZLES.map((p) => (
          <View key={p.title} style={{ flex: 1 }}>
            <Bouncy label={p.title} onPress={() => router.push(p.href)} style={{ alignItems: 'center', gap: 6 }}>
              <Tile letter={p.letter} color={p.color} size={58} />
              <T size={13} bold center color="#FFF8E8">{p.title}</T>
            </Bouncy>
          </View>
        ))}
      </View>

      <T size={22} bold>Çalış</T>
      <Card style={{ paddingVertical: 4, gap: 0 }}>
        {work.map((w, i) => (
          <Bouncy key={w.title} label={w.title} onPress={() => router.push(w.href)}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 13, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
            <Surface>
              <T bold>{w.title}</T>
              <T size={13} muted>{w.note}  ›</T>
            </Surface>
          </Bouncy>
        ))}
      </Card>

      {word && (
        <Card>
          <T size={13} muted>Bir kelime daha</T>
          <T size={30} bold color={t.accent}>{word.en}</T>
          <T>{word.tr}</T>
        </Card>
      )}

      <T size={22} bold>Ders yolu · {level}</T>
      {units.map((u, i) => {
        const finished = u.id in done;
        const locked = i > 0 && !(units[i - 1].id in done) && !finished;
        return (
          <Card key={u.id} label={u.title} onPress={locked ? undefined : () => router.push({ pathname: '/unit/[id]', params: { id: u.id } })}
            style={[locked && { opacity: 0.55 }, u.id === nextUnit?.id && { borderBottomColor: t.amber, borderBottomWidth: 7 }]}>
            <Row style={{ gap: 14 }}>
              <Tile letter={finished ? '✓' : String(i + 1)} color={finished ? 1 : locked ? 2 : 0} size={34} />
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
