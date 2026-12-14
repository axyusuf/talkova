import { levelTitle, levelUpVisible, nextLevel } from '@/lib/cefr';
import { dayKey } from '@/lib/leitner';
import { useStore } from '@/store';
import { Button, Card, Row, T } from './ui';

/** Tutarlı yüksek başarıda çıkan, kapatılabilir seviye atlama önerisi. */
export function LevelUpCard() {
  const { level, perf, levelUpSnooze, setLevel, snoozeLevelUp } = useStore();
  const next = nextLevel(level);
  if (!next || !levelUpVisible(perf, level, levelUpSnooze, dayKey())) return null;
  return (
    <Card style={{ gap: 10 }}>
      <T bold>Harika gidiyorsun!</T>
      <T size={15}>Son oturumlarında doğruluğun %85’in üzerinde. {levelTitle(next)} seviyesini denemeye hazır olabilirsin.</T>
      <Row>
        <Button kind="ghost" title="Şimdilik değil" onPress={snoozeLevelUp} />
        <Button title={`${next}’e geç`} onPress={() => setLevel(next, 'manual')} />
      </Row>
    </Card>
  );
}
