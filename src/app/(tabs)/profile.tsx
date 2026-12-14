import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, TextInput, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Header } from '@/components/Header';

import { Button, Card, Chip, Row, Screen, T } from '@/components/ui';
import { TUTORS, tutorById } from '@/data/content';
import { LEVELS, LEVEL_INFO, levelTitle } from '@/lib/cefr';
import { SITE } from '@/services/site';
import { speak } from '@/services/speech';
import { useStore } from '@/store';
import { FONT, useTheme } from '@/theme';

export default function ProfileScreen() {
  const { name, level, levelSource, minutes, tutorId, aiConsent, set, setLevel, reset } = useStore();
  const t = useTheme();
  const tutor = tutorById(tutorId);
  const [confirm, setConfirm] = useState(false);
  const [health, setHealth] = useState('Kontrol ediliyor…');
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((h: { ai: boolean; stt: boolean }) => setHealth(`Sunucu ✓ · Konuşma tanıma ${h.stt ? '✓' : '✗'} · AI ${h.ai ? '✓' : 'Demo (anahtar yok)'}`))
      .catch(() => setHealth('Sunucuya ulaşılamıyor'));
  }, []);

  return (
    <Screen top>
      <Header title="Ayarlar" subtitle={`${levelTitle(level)} · günde ${minutes} dk`} right={<Avatar tutor={tutor} size={68} />} />
      <Card style={{ gap: 10 }}>
        <T bold>Adın</T>
        <TextInput accessibilityLabel="Adın" value={name} onChangeText={(v) => set({ name: v.slice(0, 30) })} placeholder="İsteğe bağlı" placeholderTextColor={t.muted}
          autoCapitalize="words" style={{ borderWidth: 2, borderColor: t.line, borderRadius: 14, padding: 12, color: t.ink, backgroundColor: t.soft, fontFamily: FONT.body }} />
        <T muted size={13}>Yalnızca bu telefonda kalır.</T>
      </Card>
      <Card style={{ gap: 10 }}>
        <T bold>Dil Seviyesi (CEFR)</T>
        <Row wrap>{LEVELS.map((l) => <Chip key={l} label={l} selected={level === l} onPress={() => setLevel(l, 'manual')} />)}</Row>
        <T size={14}>{LEVEL_INFO[level].text}</T>
        <T muted size={13}>{levelSource === 'test' ? 'Seviye testiyle belirlendi.' : 'Elle seçildi.'} Oyunlar, okuma, kitaplar ve AI sohbeti bu seviyeye göre ayarlanır.</T>
        <Button kind="ghost" title="Seviye testini yeniden çöz" onPress={() => router.push('/placement')} />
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
      <Card style={{ gap: 10 }}>
        <T bold>Gizlilik</T>
        <T muted size={13}>{aiConsent ? 'Yapay zeka servislerine veri gönderimine onay verdin.' : 'Onay vermeden yapay zeka servislerine veri gönderilmez.'}</T>
        {aiConsent && <Button kind="ghost" title="Onayı geri çek" onPress={() => useStore.setState({ aiConsent: false })} />}
        <Button kind="ghost" title="Gizlilik politikası" onPress={() => void Linking.openURL(`${SITE}/privacy`)} />
      </Card>
      {__DEV__ && <Card><T muted size={14}>{health}</T></Card>}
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
