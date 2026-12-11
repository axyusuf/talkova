import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput } from 'react-native';

import { Header } from '@/components/Header';
import { Button, Card, Row, Screen, T } from '@/components/ui';
import { Wave } from '@/components/Wave';
import { SCENARIOS } from '@/data/content';
import { pop, useTheme } from '@/theme';

export default function TalkScreen() {
  const t = useTheme();
  const [custom, setCustom] = useState('');
  return (
    <Screen top>
      <Header title="Konuş" subtitle="Bir sahne seç, gerisi sohbet.">
        <Wave />
      </Header>
      {SCENARIOS.map((s, i) => (
        <Card key={s.id} label={s.title} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: s.id } })}>
          <Row style={{ gap: 14 }}>
            <LinearGradient colors={pop(i)} style={{ width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }}>
              <T size={24}>{s.emoji}</T>
            </LinearGradient>
            <T bold>{s.title}</T>
          </Row>
        </Card>
      ))}
      <T size={20} bold>Kendi senaryon</T>
      <TextInput
        accessibilityLabel="Kendi senaryon"
        value={custom}
        onChangeText={setCustom}
        placeholder="Örn: Ev sahibiyle kira konuşmak"
        placeholderTextColor={t.muted}
        maxLength={200}
        style={{ borderWidth: 1, borderColor: t.line, borderRadius: 12, padding: 12, color: t.ink, backgroundColor: t.card }}
      />
      <Button title="Bu senaryoyla başla" disabled={!custom.trim()} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: 'custom', topic: custom.trim() } })} />
    </Screen>
  );
}
