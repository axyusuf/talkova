import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { TeacherExplains } from '@/components/Explain';
import { Confetti } from '@/components/Confetti';
import { Header } from '@/components/Header';
import { Bar, Button, Card, Chip, Row, Screen, T } from '@/components/ui';
import { tutorById } from '@/data/content';
import { PROFILES } from '@/lib/cefr';
import { cardsByLevel, poolFor } from '@/lib/levelPool';
import { shuffle } from '@/lib/exercises';
import { dueCards } from '@/lib/leitner';
import { buildPractice, truefalse, unique, type Question, type Word } from '@/lib/practice';
import { speak } from '@/services/speech';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

function wordPool(): Word[] {
  const { cards, level } = useStore.getState();
  // Önce seviyene yakın kartlar, sonra seviye bandındaki ders ve paket kelimeleri.
  return unique([...cardsByLevel(cards, level).slice(0, 60), ...poolFor(level, { min: 60 })]);
}

export default function PracticeRoute() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  // Tur numarası değişince yeni sorular üretilir.
  const [round, setRound] = useState(0);
  const again = () => setRound((r) => r + 1);
  return mode === 'speed' ? <Speed key={round} again={again} /> : <Mixed key={round} again={again} />;
}

function Mixed({ again }: { again: () => void }) {
  const [questions] = useState(() => {
    const { cards, level } = useStore.getState();
    return buildPractice(cardsByLevel(dueCards(cards), level), wordPool(), PROFILES[level].practiceCount);
  });
  const [index, setIndex] = useState(0);
  const [right, setRight] = useState(0);
  const [since] = useState(() => Date.now());
  const { addWords, reviewCard, earn, recordSession } = useStore();
  const question = questions[index];

  function done(ok: boolean) {
    const word = questions[index].word;
    // Bilemediğin kelime kartlarına eklenir, tekrar karşına çıkar.
    if (!ok) addWords([word]);
    reviewCard(word.en, ok);
    const total = right + (ok ? 1 : 0);
    setRight(total);
    setIndex(index + 1);
    if (index + 1 === questions.length) {
      earn('vocab', total * 2, Math.min(600, (Date.now() - since) / 1000));
      recordSession('game', total, questions.length);
    }
  }

  if (!question) {
    return (
      <Screen overlay={<Confetti />}>
        <Header title="Tur bitti!" subtitle={`${right}/${questions.length} doğru`} />
        <Button title="Yeni tur (farklı sorular)" onPress={again} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Bar value={index / questions.length} />
      <QuestionView key={index} question={question} onDone={done} />
    </Screen>
  );
}

const TITLES: Record<Question['kind'], string> = {
  meaning: 'Türkçesi hangisi?', reverse: 'İngilizcesi hangisi?', listen: 'Ne duydun?', letters: 'Harfleri sıraya diz', truefalse: 'Doğru mu, yanlış mı?',
};

function QuestionView({ question: q, onDone }: { question: Question; onDone: (ok: boolean) => void }) {
  const t = useTheme();
  const tutor = tutorById(useStore((s) => s.tutorId));
  const [ok, setOk] = useState<boolean | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const answered = ok !== null;
  const [given, setGiven] = useState('');

  useEffect(() => {
    if (q.kind === 'listen') void speak(q.word.en, tutor);
    // Yalnız soru açılırken seslendir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function tapLetter(i: number) {
    if (q.kind !== 'letters' || picked.includes(i)) return;
    const next = [...picked, i];
    setPicked(next);
    if (next.length === q.letters.length) {
      const spelled = next.map((k) => q.letters[k]).join('');
      setGiven(spelled);
      setOk(spelled === q.word.en);
    }
  }

  const prompt = q.kind === 'reverse' || q.kind === 'letters' ? q.word.tr : q.kind === 'listen' ? 'Dinle' : q.word.en;
  const answer = q.kind === 'reverse' ? q.word.en : q.word.tr;

  return (
    <View style={{ gap: 12 }}>
      <Header title={prompt} subtitle={TITLES[q.kind]} />
      {q.kind === 'listen' && <Button kind="ghost" title="Tekrar dinle" onPress={() => void speak(q.word.en, tutor, { slow: true })} />}

      {(q.kind === 'meaning' || q.kind === 'reverse' || q.kind === 'listen') &&
        q.options.map((o) => (
          <Chip key={o} label={o} disabled={answered} tone={answered && o === answer ? 'good' : undefined} onPress={() => { setGiven(o); setOk(o === answer); }} />
        ))}

      {q.kind === 'letters' && (
        <>
          <Card><T size={30} bold center>{picked.map((i) => q.letters[i]).join('') || '…'}</T></Card>
          <Row wrap style={{ justifyContent: 'center' }}>
            {q.letters.map((letter, i) => (picked.includes(i) ? null : <Chip key={i} label={letter} disabled={answered} onPress={() => tapLetter(i)} />))}
          </Row>
          {!answered && <Button kind="ghost" title="Sil" disabled={!picked.length} onPress={() => setPicked(picked.slice(0, -1))} />}
        </>
      )}

      {q.kind === 'truefalse' && (
        <>
          <Card><T size={26} bold center>{q.shown}</T></Card>
          <Row>
            <View style={{ flex: 1 }}><Chip label="✓ Doğru" disabled={answered} onPress={() => { setGiven(`"${q.shown}" doğru dedi`); setOk(q.truth); }} /></View>
            <View style={{ flex: 1 }}><Chip label="✗ Yanlış" disabled={answered} onPress={() => { setGiven(`"${q.shown}" yanlış dedi`); setOk(!q.truth); }} /></View>
          </Row>
        </>
      )}

      {answered && (
        <Animated.View entering={ZoomIn.duration(220)} style={{ backgroundColor: ok ? t.goodSoft : t.badSoft, borderRadius: 18, padding: 14, gap: 8 }}>
          <T bold color={ok ? t.good : t.bad}>{ok ? 'Harika!' : 'Tam değil'}</T>
          <T color={ok ? t.good : t.bad}>{q.word.en} = {q.word.tr}</T>
          {!ok && (
            <>
              <T>Senin cevabın: {given}</T>
              <Button kind="ghost" title="Kelimeyi dinle" onPress={() => void speak(q.word.en, tutor, { slow: true })} />
              <TeacherExplains mistake={{ question: `${TITLES[q.kind]} ${prompt}`, given, correct: `${q.word.en} = ${q.word.tr}`, topic: 'kelime bilgisi' }} />
            </>
          )}
          <Button title="Devam" onPress={() => onDone(ok)} />
        </Animated.View>
      )}
    </View>
  );
}

function Speed({ again }: { again: () => void }) {
  const t = useTheme();
  const level = useStore((s) => s.level);
  const { speedSeconds: SPEED_SECONDS, speedPenalty } = PROFILES[level];
  const [pool] = useState(wordPool);
  const [queue] = useState(() => shuffle(pool));
  const [questions] = useState(() => queue.map((w) => truefalse(w, pool)));
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [left, setLeft] = useState(SPEED_SECONDS);
  const [last, setLast] = useState('');
  const { earn, addWords, speedBest, setSpeedBest, recordSession } = useStore();
  const [tally, setTally] = useState({ right: 0, total: 0 });
  const over = left <= 0;

  useEffect(() => {
    if (over) return;
    const timer = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [left, over]);

  useEffect(() => {
    if (!over) return;
    earn('vocab', Math.min(60, score), SPEED_SECONDS);
    setSpeedBest(score);
    if (tally.total >= 8) recordSession('game', tally.right, tally.total);
    // Tur bir kez biter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  const q = questions[index % questions.length];

  function answer(saysTrue: boolean) {
    if (q.kind !== 'truefalse') return;
    const ok = saysTrue === q.truth;
    if (ok) setScore((s) => s + 1 + Math.floor(combo / 5));
    else {
      addWords([q.word]);
      // Seviye yükseldikçe yanlış cevap süreden götürür.
      setLeft((s) => s - speedPenalty);
    }
    setTally((x) => ({ right: x.right + (ok ? 1 : 0), total: x.total + 1 }));
    setCombo(ok ? combo + 1 : 0);
    setLast(ok ? '' : `${q.word.en} = ${q.word.tr}`);
    setIndex(index + 1);
  }

  if (over) {
    return (
      <Screen overlay={<Confetti />}>
        <Header title={`${score} puan`} subtitle={`En iyi: ${Math.max(speedBest, score)} · ${index} soru`} />
        <Button title="Bir daha" onPress={again} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Bar value={Math.max(0, left) / SPEED_SECONDS} colors={['#FFB627', '#FF5D8F']} />
      <Row style={{ justifyContent: 'space-between' }}>
        <T bold>⏱ {Math.max(0, left)} sn</T>
        <T bold color={t.amber}>{score} puan {combo >= 5 ? `· x${1 + Math.floor(combo / 5)}` : ''}</T>
      </Row>
      {q.kind === 'truefalse' && <Header title={q.word.en} subtitle={q.shown} />}
      <Button title="✓ Doğru" onPress={() => answer(true)} />
      <Button kind="ghost" title="✗ Yanlış" onPress={() => answer(false)} />
      {!!last && <T color={t.alert} center>Az önceki: {last}</T>}
    </Screen>
  );
}
