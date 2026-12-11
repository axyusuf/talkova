import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Header } from '@/components/Header';

import { Button, Card, Chip, Row, Screen, T } from '@/components/ui';
import { TUTORS, tutorById } from '@/data/content';
import { LEVELS } from '@/data/units';
import { speak } from '@/services/speech';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

export default function ProfileScreen() {
  const { level, minutes, tutorId, set, reset } = useStore();
  const t = useTheme();
  const tutor = tutorById(tutorId);
  const [confirm, setConfirm] = useState(false);
  const [health, setHealth] = useState('Kontrol ediliyor…');
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((h: { ai: boolean; stt: boolean }) => setHealth(`Sunucu ✓ · Konuşma tanıma ${h.stt ? '✓' : '✗'} · AI ${h.ai ? '✓' : 'Demo (anahtar yok)'}`))
      .catch(() => setHealth('Laptop sunucusuna ulaşılamıyor'));
  }, []);

  return (
    <Screen top>
      <Header title="Ayarlar" subtitle={`Seviye ${level} · günde ${minutes} dk`} right={<Avatar tutor={tutor} size={68} />} />
      <Card>
        <T bold>Seviye</T>
        <Row wrap>{LEVELS.map((l) => <Chip key={l} label={l} selected={level === l} onPress={() => set({ level: l })} />)}</Row>
      </Card>
      <Card>
        <T bold>Günlük hedef (dk)</T>
        <Row wrap>{[5, 10, 15, 30].map((m) => <Chip key={m} label={String(m)} selected={minutes === m} onPress={() => set({ minutes: m })} />)}</Row>
      </Card>
      <T size={20} bold>Öğretmen</T>
      {TUTORS.map((x) => (
        <Card key={x.id} label={x.name} style={tutorId === x.id ? { borderBottomWidth: 7, borderBottomColor: t.amber } : undefined}
          onPress={() => { set({ tutorId: x.id }); void speak(`Hi, I am ${x.name}.`, x); }}>
          <Row style={{ gap: 14 }}>
            <Avatar tutor={x} size={60} />
            <View style={{ flex: 1 }}>
              <T bold>{x.name}</T>
              <T muted size={14}>{x.accent} aksanı · {x.about}</T>
            </View>
            {tutorId === x.id && <T size={20} color={t.accent} bold>✓</T>}
          </Row>
        </Card>
      ))}
      <Card><T muted size={14}>{health}</T></Card>
      {confirm ? (
        <Row>
          <Button kind="ghost" title="Vazgeç" onPress={() => setConfirm(false)} />
          <Button title="Evet, her şeyi sil" onPress={reset} />
        </Row>
      ) : (
        <Button kind="ghost" title="İlerlemeyi sıfırla" onPress={() => setConfirm(true)} />
      )}
    </Screen>
  );
}
