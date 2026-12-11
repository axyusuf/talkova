import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { LessonNotes, TeacherExplains, type Mistake } from '@/components/Explain';
import { Confetti } from '@/components/Confetti';
import { Header } from '@/components/Header';
import { Planet } from '@/components/Planet';
import { Bar, Bouncy, Button, Card, Chip, Row, Screen, T } from '@/components/ui';
import { tutorById } from '@/data/content';
import { GRAMMAR } from '@/data/grammar';
import { unitById, type Unit } from '@/data/units';
import { buildExercises, firstDifference, shuffle, tokens, type Exercise } from '@/lib/exercises';
import { sameSentence } from '@/lib/pronunciation';
import { post } from '@/services/api';
import { speak } from '@/services/speech';
import { useStore } from '@/store';
import { pop, useTheme } from '@/theme';

export default function UnitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const unit = unitById(id);
  if (!unit) return <Screen><T>Ders bulunamadı.</T></Screen>;
  return <Lesson unit={unit} />;
}

function Lesson({ unit }: { unit: Unit }) {
  const tutor = tutorById(useStore((s) => s.tutorId));
  const { finishUnit, earn } = useStore();
  const t = useTheme();
  // Yanlış yapılan alıştırma sıranın sonuna eklenir.
  const [queue, setQueue] = useState<Exercise[] | null>(null);
  const [index, setIndex] = useState(0);
  const [firstTry, setFirstTry] = useState({ total: 0, correct: 0 });
  const [started, setStarted] = useState(0);

  function start() {
    const list = buildExercises(unit);
    setQueue(list);
    setIndex(0);
    setFirstTry({ total: list.length, correct: 0 });
    setStarted(Date.now());
  }

  if (!queue) {
    return (
      <Screen>
        <Header title={unit.title} subtitle={`${unit.level} · ${unit.grammar}`} right={<Planet letter={unit.level} color={1} size={52} ring />} />
        <Card style={{ backgroundColor: t.warnSoft, borderColor: t.warnSoft }}>
          <T bold color={t.warn}>Kural</T>
          <T>{unit.note}</T>
        </Card>
        <T size={18} bold>Kelimeler</T>
        <Row wrap style={{ gap: 10, alignItems: 'stretch' }}>
          {unit.words.map((w, i) => (
            <View key={w.en} style={{ flexGrow: 1, flexBasis: '45%' }}>
              <Bouncy label={w.en} onPress={() => void speak(w.en, tutor)}>
                <LinearGradient colors={pop(i)} style={{ borderRadius: 10, padding: 14, minHeight: 96, justifyContent: 'center' }}>
                  <T size={20} bold color="#FFFFFF">{w.en}</T>
                  <T size={14} color="#FFFFFF">{w.tr}</T>
                </LinearGradient>
              </Bouncy>
            </View>
          ))}
        </Row>
        {GRAMMAR[unit.id] && <LessonNotes lesson={GRAMMAR[unit.id]} title={unit.grammar} />}
        <Button title="Alıştırmalara başla" onPress={start} />
      </Screen>
    );
  }

  const score = Math.round((firstTry.correct / firstTry.total) * 100);
  if (index >= queue.length) {
    return (
      <Screen overlay={<Confetti />}>
        <T size={30} bold center>Ders tamam!</T>
        <T center muted>İlk denemede %{score} doğru</T>
        <Button title="Telaffuz pratiği yap" onPress={() => router.replace({ pathname: '/pronunciation', params: { unit: unit.id } })} />
        <Button kind="ghost" title="Ana sayfaya dön" onPress={() => router.back()} />
      </Screen>
    );
  }

  const exercise = queue[index];
  function done(correct: boolean) {
    const isRetry = index >= firstTry.total;
    const total = correct && !isRetry ? firstTry.correct + 1 : firstTry.correct;
    setFirstTry((f) => ({ ...f, correct: total }));
    const nextQueue = correct ? queue! : [...queue!, exercise];
    setQueue(nextQueue);
    setIndex(index + 1);
    if (index + 1 >= nextQueue.length) {
      const finalScore = Math.round((total / firstTry.total) * 100);
      finishUnit(unit.id, finalScore, unit.words);
      earn('grammar', 10 + Math.round(finalScore / 10), (Date.now() - started) / 1000);
    }
  }

  return (
    <Screen>
      <Bar value={index / queue.length} />
      <ExerciseView key={index} unit={unit} exercise={exercise} tutor={tutor} onDone={done} />
    </Screen>
  );
}

function ExerciseView({ unit, exercise: e, tutor, onDone }: { unit: Unit; exercise: Exercise; tutor: ReturnType<typeof tutorById>; onDone: (ok: boolean) => void }) {
  const t = useTheme();
  const [result, setResult] = useState<{ ok: boolean; note: string; mistake?: Mistake } | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [text, setText] = useState('');
  const [checking, setChecking] = useState(false);
  const [match, setMatch] = useState<{ en: string | null; solved: string[]; misses: number }>({ en: null, solved: [], misses: 0 });
  const [right] = useState(() => (e.kind === 'match' ? shuffle(e.pairs) : []));

  const wrong = (question: string, given: string, correct: string): Mistake => ({ question: question.slice(0, 500), given: given.slice(0, 500), correct: correct.slice(0, 500), topic: unit.grammar });

  const judge = (ok: boolean, question: string, given: string, answer: string, why = '') =>
    setResult(ok ? { ok, note: '' } : {
      ok,
      note: [`Senin cevabın: ${given}`, `Doğrusu: ${answer}`, why && `Neden: ${why}`].filter(Boolean).join('\n\n'),
      mistake: wrong(question, given, answer),
    });

  // Kelime sorularında seçilen yanlış seçeneğin ne olduğunu da söyler.
  function meaning(chosen: string) {
    const word = unit.words.find((w) => w.en === chosen || w.tr === chosen);
    return word ? `Senin seçtiğin "${word.en}" = ${word.tr}.` : '';
  }
  // "Doğrusunu dinle" her zaman İngilizce metni okur (anlam sorusunda cevap Türkçedir).
  const english =
    e.kind === 'build' || e.kind === 'translate' || e.kind === 'listen_choice' ? e.answer
      : e.kind === 'choice' ? (unit.words.find((w) => w.tr === e.answer)?.en ?? e.answer)
        : e.kind === 'spot' ? e.words.map((w, i) => (i === e.wrongIndex ? e.fix : w)).join(' ')
          : e.kind === 'order' ? e.answer.join(' ')
            : unit.words.map((w) => w.en).join(', ');
  const toggle = (i: number) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  async function translate(tr: string, answer: string, rule: string) {
    if (sameSentence(text, answer)) return judge(true, tr, text, answer);
    setChecking(true);
    try {
      const r = await post<{ correct: boolean; note: string }>('/api/check', { tr, expected: answer, answer: text.slice(0, 300) });
      setResult({ ok: r.correct, note: r.correct ? r.note : `Senin cevabın: ${text}\n\nDoğrusu: ${answer}\n\nNeden: ${r.note}`, mistake: r.correct ? undefined : wrong(tr, text, answer) });
    } catch {
      // AI yoksa farkı yerelde göster.
      judge(false, tr, text, answer, `${firstDifference(tokens(text.trim()), tokens(answer))}\n${rule}`.trim());
    }
    setChecking(false);
  }

  function pickPair(tr: string) {
    if (e.kind !== 'match' || !match.en) return;
    const pair = e.pairs.find((p) => p.en === match.en)!;
    if (pair.tr !== tr) return setMatch({ ...match, en: null, misses: match.misses + 1 });
    const solved = [...match.solved, pair.en];
    setMatch({ ...match, en: null, solved });
    if (solved.length === e.pairs.length) setResult({ ok: match.misses < 2, note: match.misses < 2 ? '' : `Doğru eşleşmeler:\n${e.pairs.map((p) => `${p.en} = ${p.tr}`).join('\n')}\n\nKarıştırdığın kelimeleri Dinle ile birkaç kez tekrar et.` });
  }

  return (
    <View style={{ gap: 12 }}>
      {(e.kind === 'choice' || e.kind === 'listen_choice') && (
        <>
          <T size={22} bold>{e.kind === 'choice' ? e.prompt : 'Hangisini duydun?'}</T>
          {e.kind === 'listen_choice' && <Button kind="ghost" title="Dinle" onPress={() => void speak(e.say, tutor)} />}
          {e.options.map((o) => (
            <Chip key={o} label={o} disabled={!!result} onPress={() => judge(o === e.answer, e.kind === 'choice' ? e.prompt : `Duyulan kelime: ${e.say}`, o, e.answer, (e.kind === 'choice' && e.why) || meaning(o))}
              tone={result && o === e.answer ? 'good' : undefined} />
          ))}
        </>
      )}

      {e.kind === 'build' && (
        <>
          <T size={20} bold>{e.prompt}</T>
          {e.say ? <Button kind="ghost" title="Dinle" onPress={() => void speak(e.say!, tutor)} /> : <T muted>İngilizce cümleyi kur</T>}
          <Row wrap style={{ minHeight: 52, borderBottomWidth: 1, borderColor: t.line, paddingBottom: 8 }}>
            {picked.map((i) => <Chip key={i} label={e.words[i]} selected disabled={!!result} onPress={() => toggle(i)} />)}
          </Row>
          <Row wrap>
            {e.words.map((w, i) => (picked.includes(i) ? null : <Chip key={i} label={w} disabled={!!result} onPress={() => toggle(i)} />))}
          </Row>
          {!result && <Button title="Kontrol et" disabled={picked.length !== e.words.length} onPress={() => {
            const given = picked.map((i) => e.words[i]);
            judge(sameSentence(given.join(' '), e.answer), e.prompt, given.join(' '), e.answer, `${firstDifference(given, tokens(e.answer))}\n${e.why}`);
          }} />}
        </>
      )}

      {e.kind === 'translate' && (
        <>
          <T size={20} bold>İngilizceye çevir</T>
          <T size={18}>{e.tr}</T>
          <TextInput accessibilityLabel="Çeviri" value={text} onChangeText={setText} editable={!result} autoCorrect={false} placeholder="İngilizce yaz…" placeholderTextColor={t.muted}
            style={{ borderWidth: 1, borderColor: t.line, borderRadius: 12, padding: 12, color: t.ink, backgroundColor: t.card }} />
          {!result && <Button title={checking ? 'Kontrol ediliyor…' : 'Kontrol et'} disabled={!text.trim() || checking} onPress={() => void translate(e.tr, e.answer, e.why)} />}
        </>
      )}

      {e.kind === 'spot' && (
        <>
          <T size={20} bold>Yanlış kelimeye dokun</T>
          <Row wrap>
            {e.words.map((w, i) => (
              <Chip key={i} label={w} disabled={!!result} tone={result && i === e.wrongIndex ? 'bad' : undefined}
                onPress={() => setResult({ ok: i === e.wrongIndex, note: `Yanlış kelime: "${e.words[e.wrongIndex]}" → ${e.fix}\n\nNeden: ${e.why}`, mistake: i === e.wrongIndex ? undefined : wrong(`Cümledeki hatayı bul: ${e.words.join(' ')}`, `"${w}" kelimesini seçti`, `"${e.words[e.wrongIndex]}" yerine "${e.fix}"`) })} />
            ))}
          </Row>
        </>
      )}

      {e.kind === 'match' && (
        <>
          <T size={20} bold>Eşleştir</T>
          <Row style={{ alignItems: 'flex-start', gap: 16 }}>
            <View style={{ flex: 1, gap: 8 }}>
              {e.pairs.map((p) => (
                <Chip key={p.en} label={p.en} selected={match.en === p.en} tone={match.solved.includes(p.en) ? 'good' : undefined}
                  disabled={match.solved.includes(p.en)} onPress={() => setMatch({ ...match, en: p.en })} />
              ))}
            </View>
            <View style={{ flex: 1, gap: 8 }}>
              {right.map((p) => (
                <Chip key={p.tr} label={p.tr} tone={match.solved.includes(p.en) ? 'good' : undefined}
                  disabled={match.solved.includes(p.en)} onPress={() => pickPair(p.tr)} />
              ))}
            </View>
          </Row>
        </>
      )}

      {e.kind === 'order' && (
        <>
          <T size={20} bold>Diyaloğu sıraya koy</T>
          {picked.map((i, n) => <Chip key={i} label={`${n + 1}. ${e.lines[i]}`} selected disabled={!!result} onPress={() => toggle(i)} />)}
          <View style={{ height: 8 }} />
          {e.lines.map((line, i) => (picked.includes(i) ? null : <Chip key={i} label={line} disabled={!!result} onPress={() => toggle(i)} />))}
          {!result && <Button title="Kontrol et" disabled={picked.length !== e.lines.length} onPress={() => judge(picked.every((i, n) => e.lines[i] === e.answer[n]), 'Diyaloğu sıraya koy', `\n${picked.map((i) => e.lines[i]).join('\n')}`, `\n${e.answer.join('\n')}`, 'Konuşmada her cevap, ait olduğu sorunun ya da sözün hemen ardından gelir.')} />}
        </>
      )}

      {result && (
        <Animated.View entering={ZoomIn.duration(240)} style={{ backgroundColor: result.ok ? t.goodSoft : t.badSoft, borderRadius: 14, padding: 14, gap: 8 }}>
          <T bold color={result.ok ? t.good : t.bad}>{result.ok ? 'Harika!' : 'Tam değil'}</T>
          {!!result.note && <T color={result.ok ? t.good : t.bad}>{result.note}</T>}
          {!result.ok && <Button kind="ghost" title="Doğrusunu dinle" onPress={() => void speak(english, tutor, { slow: true })} />}
          {result.mistake && <TeacherExplains mistake={result.mistake} />}
          {result.mistake && GRAMMAR[unit.id] && <LessonNotes lesson={GRAMMAR[unit.id]} title={unit.grammar} />}
          <Button title="Devam" onPress={() => onDone(result.ok)} />
        </Animated.View>
      )}
    </View>
  );
}
