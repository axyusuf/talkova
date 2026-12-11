import { useState } from 'react';

import { Avatar } from '@/components/Avatar';
import { Bar, Button, Card, Chip, Row, Screen, T } from '@/components/ui';
import { TUTORS, WORD_TEST } from '@/data/content';
import { LEVELS, type Level } from '@/data/units';
import { levelFromTest } from '@/lib/level';
import { speak } from '@/services/speech';
import { useStore } from '@/store';

const PURPOSES = ['İş', 'Okul', 'Seyahat', 'Sosyal hayat', 'Dizi ve oyun'];
const LEVEL_HINT: Record<Level, string> = { A1: 'Yeni başlıyorum', A2: 'Basit cümleler kuruyorum', B1: 'Derdimi anlatıyorum', B2: 'Rahat konuşuyorum', C1: 'İleri seviye' };

export default function Onboarding() {
  const finish = useStore((s) => s.finishOnboarding);
  const [step, setStep] = useState(0);
  const [purpose, setPurpose] = useState('');
  const [level, setLevel] = useState<Level>('A1');
  const [minutes, setMinutes] = useState(10);
  const [tutorId, setTutorId] = useState('maya');
  const [test, setTest] = useState<{ group: number; picked: string[]; known: number[] } | null>(null);

  const next = () => setStep((s) => s + 1);

  function nextGroup() {
    if (!test) return;
    const known = [...test.known, test.picked.length];
    if (test.group + 1 < WORD_TEST.length) setTest({ group: test.group + 1, picked: [], known });
    else {
      setLevel(levelFromTest(known));
      setTest(null);
    }
  }

  return (
    <Screen top>
      <Bar value={(step + 1) / 4} />
      {step === 0 && (
        <>
          <T size={28} bold>İngilizceyi neden öğreniyorsun?</T>
          {PURPOSES.map((p) => (
            <Card key={p} onPress={() => { setPurpose(p); next(); }}><T bold>{p}</T></Card>
          ))}
        </>
      )}
      {step === 1 && !test && (
        <>
          <T size={28} bold>Seviyen ne?</T>
          {LEVELS.map((l) => (
            <Chip key={l} label={`${l} · ${LEVEL_HINT[l]}`} selected={level === l} onPress={() => setLevel(l)} />
          ))}
          <Button kind="ghost" title="Emin değilim, kısa test yap" onPress={() => setTest({ group: 0, picked: [], known: [] })} />
          <Button title="Devam" onPress={next} />
        </>
      )}
      {step === 1 && test && (
        <>
          <T size={22} bold>Anlamını bildiğin kelimeleri seç ({test.group + 1}/{WORD_TEST.length})</T>
          <Row wrap>
            {WORD_TEST[test.group].words.map((word) => (
              <Chip key={word} label={word} selected={test.picked.includes(word)}
                onPress={() => setTest({ ...test, picked: test.picked.includes(word) ? test.picked.filter((x) => x !== word) : [...test.picked, word] })} />
            ))}
          </Row>
          <Button title="Devam" onPress={nextGroup} />
        </>
      )}
      {step === 2 && (
        <>
          <T size={28} bold>Günde kaç dakika?</T>
          {[5, 10, 15, 30].map((m) => (
            <Card key={m} onPress={() => { setMinutes(m); next(); }}><T bold>{m} dakika</T></Card>
          ))}
        </>
      )}
      {step === 3 && (
        <>
          <T size={28} bold>Öğretmenini seç</T>
          {TUTORS.map((tutor) => (
            <Card key={tutor.id} label={tutor.name} style={tutorId === tutor.id ? { borderWidth: 2 } : undefined}
              onPress={() => { setTutorId(tutor.id); void speak(`Hi, I am ${tutor.name}. Let us practise together!`, tutor); }}>
              <Row>
                <Avatar tutor={tutor} size={64} />
                <T bold>{tutor.name}{tutorId === tutor.id ? ' ✓' : ''}{'\n'}<T muted size={14}>{tutor.accent} aksanı · {tutor.about}</T></T>
              </Row>
            </Card>
          ))}
          <Button title="Başla" onPress={() => finish({ level, purpose, minutes, tutorId })} />
        </>
      )}
      {step > 0 && !test && <Button kind="ghost" title="Geri" onPress={() => setStep((s) => s - 1)} />}
    </Screen>
  );
}
