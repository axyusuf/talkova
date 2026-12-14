import { View } from 'react-native';

import { LEVEL_INFO, type Level } from '@/lib/cefr';
import { useTheme } from '@/theme';
import { Header } from './Header';
import { Button, Card, T } from './ui';

/** Test sonucu: seviye, Türkçe açıklama ve devam düğmesi. */
export function LevelResult({ level, cta, onPress, note }: { level: Level; cta: string; onPress: () => void; note?: string }) {
  const t = useTheme();
  const info = LEVEL_INFO[level];
  return (
    <View style={{ gap: 14 }}>
      <Header title={`Seviyen: ${level}`} subtitle={`${info.en} · ${info.tr}`} />
      <Card style={{ gap: 10 }}>
        <T size={56} bold center color={t.accent}>{level}</T>
        <T>{info.text}</T>
        {!!note && <T muted size={14}>{note}</T>}
      </Card>
      <Card style={{ gap: 6 }}>
        <T bold>Bu seviyede şunları yapabilirsin</T>
        {info.can.map((x) => <T key={x} size={15}>• {x}</T>)}
      </Card>
      <T muted size={13} center>Seviyeni istediğin zaman Ayarlar’dan değiştirebilir ya da testi yeniden çözebilirsin.</T>
      <Button title={cta} onPress={onPress} />
    </View>
  );
}
