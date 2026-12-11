import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Header } from '@/components/Header';
import { MicButton } from '@/components/MicButton';
import { Ring } from '@/components/Ring';
import { Button, Card, Chip, Row, Screen, T } from '@/components/ui';
import { tutorById } from '@/data/content';
import { SPEAKING_BANK } from '@/data/packs';
import { unitById, unitsFor } from '@/data/units';
import { shuffle } from '@/lib/exercises';
import { align, score, type WordResult } from '@/lib/pronunciation';
import { useVoice } from '@/services/recorder';
import { speak } from '@/services/speech';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

export default function PronunciationScreen() {
  const { unit, mode } = useLocalSearchParams<{ unit?: string; mode?: string }>();
  const { level, tutorId, mistakes, setMistakes, earn } = useStore();
  const tutor = tutorById(tutorId);
  const [items] = useState(() => {
    if (mode === 'mistakes') return mistakes.slice(0, 10);
    const chosen = unit ? unitById(unit) : undefined;
    const pool = (chosen ? [chosen] : unitsFor(level)).flatMap((u) => u.sentences.map((s) => s.en));
    // Ders dışından açılınca her turda farklı karışım gelir.
    return shuffle(chosen ? pool : [...pool, ...SPEAKING_BANK]).slice(0, 5);
  });
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<{ words: WordResult[]; heard: string } | null>(null);
  const [since, setSince] = useState(() => Date.now());
  const target = items[index];
  const t = useTheme();

  const voice = useVoice((h) => {
    const words = align(target, h.text, h.words);
    setResult({ words, heard: h.text });
    setMistakes(words.filter((w) => w.status === 'wrong').map((w) => w.word), words.filter((w) => w.status === 'good').map((w) => w.word));
    earn('pronunciation', Math.round(score(words) / 20), Math.min(60, (Date.now() - since) / 1000));
    setSince(Date.now());
  });

  if (!target) {
    return (
      <Screen>
        <T size={22} bold center>{items.length ? 'Bu tur bitti 🎉' : 'Henüz hatalı kelimen yok.'}</T>
      </Screen>
    );
  }

  const points = result ? score(result.words) : 0;
  return (
    <Screen>
      <Header title={target} subtitle={`${index + 1}/${items.length} · Dinle, sonra sen söyle`} />
      <Row>
        <Button kind="ghost" title="🔊 Dinle" onPress={() => void speak(target, tutor)} />
        <Button kind="ghost" title="🐢 Yavaş" onPress={() => void speak(target, tutor, { slow: true })} />
      </Row>
      <MicButton state={voice.state} error={voice.error} onPress={() => void voice.toggle()} />
      {result && (
        <Card>
          <Ring value={points} color={points >= 85 ? t.good : points >= 60 ? t.warn : t.bad} />
          <T center muted>{points >= 85 ? 'Çok iyi!' : points >= 60 ? 'Geliştirilebilir' : 'Bunu düzeltelim'}</T>
          <Row wrap style={{ justifyContent: 'center' }}>
            {result.words.map((w, i) => (
              <Chip key={i} label={w.word} tone={w.status === 'good' ? 'good' : w.status === 'unclear' ? 'warn' : 'bad'}
                onPress={() => void speak(w.word, tutor, { slow: true })} />
            ))}
          </Row>
          <T muted size={14} center>Duyduğum: “{result.heard}”</T>
          {points < 85 && <T muted size={14} center>Kırmızı kelimeye dokunup yavaşça dinle, sonra tekrar dene.</T>}
        </Card>
      )}
      <Button title={result ? 'Sonraki' : 'Atla'} onPress={() => { setResult(null); setIndex(index + 1); }} />
    </Screen>
  );
}
