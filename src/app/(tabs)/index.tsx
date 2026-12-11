import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { BookOpen, Check, Languages, Layers, Lock, MessageCircle, Mic, Package, Play, Shuffle, Zap } from 'lucide-react-native';
import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Bar, Bouncy, Button, Card, Parallax, Row, Screen, T } from '@/components/ui';
import { Wave } from '@/components/Wave';
import { tutorById } from '@/data/content';
import { UNITS, unitsFor } from '@/data/units';
import { dayKey, dueCards, streak } from '@/lib/leitner';
import { useStore } from '@/store';
import { BRAND, pop, useTheme } from '@/theme';

const TILES = [
  { title: 'Karışık oyun', hint: 'hep farklı', Icon: Shuffle, href: '/practice', color: 0 },
  { title: 'Hız turu', hint: '60 saniye', Icon: Zap, href: '/practice?mode=speed', color: 4 },
  { title: 'Kitap çevir', hint: '40 klasik', Icon: Languages, href: '/books', color: 1 },
  { title: 'Telaffuz', hint: 'sesli puan', Icon: Mic, href: '/pronunciation', color: 3 },
  { title: 'Kartlar', hint: 'kelime tekrarı', Icon: Layers, href: '/cards', color: 2 },
  { title: 'Okuma', hint: 'kısa metin', Icon: BookOpen, href: '/reading', color: 4 },
  { title: 'Paketler', hint: '360 kelime', Icon: Package, href: '/packs', color: 3 },
  { title: 'Sohbet', hint: 'sahne seç', Icon: MessageCircle, href: '/talk', color: 1 },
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

  return (
    <Screen top bar={<Row style={{ justifyContent: 'space-between' }}><T bold>Konuşkan</T><T bold color={t.accent}>{Math.floor(today / 60)}/{minutes} dk · 🔥 {days}</T></Row>}>
      <Parallax>
      <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 30, padding: 20, gap: 14 }}>
        <Row>
          <Avatar tutor={tutor} size={72} />
          {/* Öğretmenin konuşma balonu */}
          <View style={{ flex: 1, backgroundColor: '#FFFFFF', borderRadius: 20, borderBottomLeftRadius: 4, padding: 12 }}>
            <T size={22} bold color="#1A1447">Hi there!</T>
            <T size={14} color="#625C8A">{tutor.name} seni bekliyor</T>
          </View>
        </Row>
        <Wave />
        <Row style={{ justifyContent: 'space-between' }}>
          <T bold color="#FFFFFF">Bugün {Math.floor(today / 60)}/{minutes} dk</T>
          <T bold color="#FFFFFF">🔥 {days} gün</T>
        </Row>
        <Bar value={today / (minutes * 60)} colors={['#FFB627', '#FFE27A']} />
      </LinearGradient>
      </Parallax>

      <Button title="Konuşmaya başla" onPress={() => router.push('/chat/free')} />

      <Row wrap style={{ gap: 12 }}>
        {TILES.map(({ title, hint, Icon, href, color }) => (
          <View key={title} style={{ flexGrow: 1, flexBasis: '45%' }}>
            <Bouncy label={title} onPress={() => router.push(href)}>
              <LinearGradient colors={pop(color)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 22, padding: 16, gap: 8, minHeight: 112 }}>
                <Icon color="#FFFFFF" size={28} />
                <View>
                  <T bold color="#FFFFFF">{title}</T>
                  <T size={13} color="#FFFFFF">{title === 'Kartlar' && due > 0 ? `${due} kart bekliyor` : hint}</T>
                </View>
              </LinearGradient>
            </Bouncy>
          </View>
        ))}
      </Row>

      {word && (
        <Card style={{ backgroundColor: t.warnSoft, borderColor: t.warnSoft }}>
          <T size={13} color={t.warn}>Günün kelimesi</T>
          <T size={28} bold>{word.en}</T>
          <T color={t.warn}>{word.tr}</T>
        </Card>
      )}

      <T size={22} bold>Ders yolu · {level}</T>
      {units.map((u, i) => {
        const finished = u.id in done;
        const locked = i > 0 && !(units[i - 1].id in done) && !finished;
        const Icon = finished ? Check : locked ? Lock : Play;
        return (
          <Card key={u.id} label={u.title} onPress={locked ? undefined : () => router.push({ pathname: '/unit/[id]', params: { id: u.id } })}
            style={[locked && { opacity: 0.55 }, u.id === nextUnit?.id && { borderColor: t.accent, borderWidth: 2 }]}>
            <Row style={{ gap: 14 }}>
              <LinearGradient colors={locked ? [t.muted, t.muted] : pop(i)} style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' }}>
                <Icon color="#FFFFFF" size={22} />
              </LinearGradient>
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
