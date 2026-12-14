import { useState } from 'react';
import { Text } from 'react-native';

import { Header } from '@/components/Header';
import { Button, Card, Chip, Screen, T } from '@/components/ui';
import { READINGS, READING_TOPICS, tutorById, type Reading } from '@/data/content';
import { post } from '@/services/api';
import { speak, stopSpeaking } from '@/services/speech';
import { useStore } from '@/store';
import { FONT, useTheme } from '@/theme';

const secondsSince = (from: number) => (Date.now() - from) / 1000;

export default function ReadingScreen() {
  const t = useTheme();
  const { level, tutorId, addWords, earn, recordSession } = useStore();
  const tutor = tutorById(tutorId);
  const [reading, setReading] = useState<Reading>(READINGS[level]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [meaning, setMeaning] = useState<{ en: string; tr: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [since, setSince] = useState(() => Date.now());

  const lookup = (token: string) => {
    const word = token.toLowerCase().replace(/[^a-z'-]/g, '');
    return reading.glossary.find((g) => g.en.toLowerCase() === word || g.en.toLowerCase().split(' ').includes(word));
  };

  async function generate() {
    setBusy(true);
    setNote('');
    try {
      const topic = READING_TOPICS[Math.floor(Math.random() * READING_TOPICS.length)];
      setReading(await post<Reading>('/api/reading', { level, topic }));
      setAnswers({});
      setMeaning(null);
      setSince(Date.now());
    } catch (e) {
      setNote(e instanceof Error && e.message !== 'no_key' ? e.message : 'Yeni metin için AI anahtarı gerekiyor.');
    }
    setBusy(false);
  }

  function choose(q: number, option: number) {
    const next = { ...answers, [q]: option };
    setAnswers(next);
    if (Object.keys(next).length === reading.questions.length) {
      const right = reading.questions.filter((x, i) => next[i] === x.answer).length;
      earn('reading', right * 4, Math.min(600, secondsSince(since)));
      recordSession('reading', right, reading.questions.length);
    }
  }

  return (
    <Screen>
      <Header title={reading.title} subtitle={`Okuma · ${level}`} />
      <Card>
        <Text style={{ color: t.ink, fontSize: 18, lineHeight: 30, fontFamily: FONT.body }}>
          {reading.text.split(' ').map((token, i) => {
            const hit = lookup(token);
            return (
              <Text key={i} style={hit ? { textDecorationLine: 'underline', textDecorationColor: t.accent } : undefined}
                onPress={hit ? () => { setMeaning(hit); addWords([hit]); void speak(hit.en, tutor); } : undefined}>
                {token}{' '}
              </Text>
            );
          })}
        </Text>
      </Card>
      {meaning ? <T bold>{meaning.en}: {meaning.tr} <T muted size={13}>(kartlarına eklendi)</T></T> : <T muted size={14}>Altı çizili kelimeye dokun.</T>}
      <Button kind="ghost" title="Metni dinle" onPress={() => void speak(reading.text, tutor)} />
      <Button kind="ghost" title="Durdur" onPress={stopSpeaking} />
      {reading.questions.map((q, i) => (
        <Card key={`${reading.title}-${i}`}>
          <T bold>{q.q}</T>
          {q.options.map((o, k) => (
            <Chip key={o} label={o} disabled={i in answers} onPress={() => choose(i, k)}
              tone={i in answers ? (k === q.answer ? 'good' : answers[i] === k ? 'bad' : undefined) : undefined} />
          ))}
          {i in answers && !!q.why && (
            <T size={14} color={answers[i] === q.answer ? t.good : t.bad}>{answers[i] === q.answer ? 'Doğru. ' : 'Yanlış. '}{q.why}</T>
          )}
        </Card>
      ))}
      <Button title={busy ? 'Hazırlanıyor…' : 'Yeni metin üret (AI)'} disabled={busy} onPress={() => void generate()} />
      {!!note && <T muted>{note}</T>}
    </Screen>
  );
}
