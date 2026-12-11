import { useEffect, useState } from 'react';

import { Button, Card, Chip, Row, Screen, T } from '@/components/ui';
import { TUTORS } from '@/data/content';
import { LEVELS } from '@/data/units';
import { speak } from '@/services/speech';
import { useStore } from '@/store';

export default function ProfileScreen() {
  const { level, minutes, tutorId, set, reset } = useStore();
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
      <T size={26} bold>Ayarlar</T>
      <Card>
        <T bold>Seviye</T>
        <Row wrap>{LEVELS.map((l) => <Chip key={l} label={l} selected={level === l} onPress={() => set({ level: l })} />)}</Row>
      </Card>
      <Card>
        <T bold>Günlük hedef (dk)</T>
        <Row wrap>{[5, 10, 15, 30].map((m) => <Chip key={m} label={String(m)} selected={minutes === m} onPress={() => set({ minutes: m })} />)}</Row>
      </Card>
      <Card>
        <T bold>Öğretmen</T>
        <Row wrap>
          {TUTORS.map((x) => (
            <Chip key={x.id} label={`${x.name} (${x.accent})`} selected={tutorId === x.id}
              onPress={() => { set({ tutorId: x.id }); void speak(`Hi, I am ${x.name}.`, x); }} />
          ))}
        </Row>
      </Card>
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
