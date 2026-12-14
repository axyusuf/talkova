import { useEffect, useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';

import { WRITING_PROMPTS, type CompleteItem, type DictationItem, type McItem } from '@/data/placement';
import { tutorById } from '@/data/content';
import { LEVELS, LEVEL_INFO, type Level } from '@/lib/cefr';
import {
  SEQUENCE, completePoints, dictationPoints, estimateWriting, finalLevel, optionsOf, pickItem, record, startState,
  type PlacementState,
} from '@/lib/placement';
import { post } from '@/services/api';
import { speak, stopSpeaking } from '@/services/speech';
import { useStore } from '@/store';
import { FONT, useTheme } from '@/theme';
import { Header } from './Header';
import { LevelResult } from './LevelResult';
import { Bar, Button, Card, Chip, Row, T } from './ui';

type Phase = 'intro' | 'manual' | 'test' | 'grading' | 'result';
type Current = McItem | DictationItem | CompleteItem | { kind: 'free'; id: string; prompt: string };

/**
 * Seviye tespit testi (yaklaşık 1 dk): çoktan seçmeli, dikte, cümle tamamlama, kısa yazı.
 * `onDone` sonuç ekranındaki düğmeyle çağrılır.
 */
export function PlacementFlow({ cta, onDone, allowManual }: { cta: string; onDone: (level: Level, source: 'test' | 'manual') => void; allowManual?: boolean }) {
  const t = useTheme();
  const tutor = tutorById(useStore((s) => s.tutorId));
  const [phase, setPhase] = useState<Phase>('intro');
  const [state, setState] = useState<PlacementState>(startState);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState('');
  const [manual, setManual] = useState<Level>('A2');
  const [result, setResult] = useState<{ level: Level; note?: string } | null>(null);
  const [writingPrompt] = useState(() => WRITING_PROMPTS[Math.floor(Math.random() * WRITING_PROMPTS.length)]);

  const kind = SEQUENCE[index];
  const current = useMemo<Current | null>(() => {
    if (phase !== 'test' || !kind) return null;
    if (kind === 'free') return { kind, id: 'free', prompt: writingPrompt };
    return pickItem(kind, state);
    // Soru yalnız adım değişince seçilir; cevap sonrası state güncellemesi seçimi bozmasın.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, index]);
  const options = useMemo(() => (current?.kind === 'mc' ? optionsOf(current) : []), [current]);

  useEffect(() => {
    if (current?.kind === 'dictation') void speak(current.say, tutor);
    return stopSpeaking;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  function advance(next: PlacementState) {
    setState(next);
    setText('');
    setIndex(index + 1);
  }

  function answer(points: number) {
    if (!current || current.kind === 'free') return;
    advance(record(state, current.id, current.level, points));
  }

  async function finishWriting(skip: boolean) {
    const clean = skip ? '' : text.trim();
    setPhase('grading');
    let writing: Level | undefined;
    let note: string | undefined;
    if (clean) {
      try {
        const r = await post<{ level: Level; note: string }>('/api/placement', { prompt: writingPrompt, text: clean });
        writing = r.level;
        note = r.note;
      } catch {
        writing = estimateWriting(clean);
      }
    }
    setResult({ level: finalLevel(state, writing), note });
    setPhase('result');
  }

  if (phase === 'intro') {
    return (
      <View style={{ gap: 14 }}>
        <Header title="Seviyeni belirleyelim" subtitle="7 kısa soru · yaklaşık 1 dakika" />
        <Card style={{ gap: 8 }}>
          <T>Sorular cevaplarına göre kolaylaşır ya da zorlaşır. Bilmediğini geçebilirsin; tahmin yürütmek zorunda değilsin.</T>
          <T muted size={14}>Kelime ve gramer soruları, dinleyip yazma ve kısa bir yazı içerir. Sesin açık olsun.</T>
        </Card>
        <Button title="Testi başlat" onPress={() => setPhase('test')} />
        {allowManual && <Button kind="ghost" title="Seviyemi kendim seçeceğim" onPress={() => setPhase('manual')} />}
      </View>
    );
  }

  if (phase === 'manual') {
    return (
      <View style={{ gap: 12 }}>
        <Header title="Seviyeni seç" subtitle={`${manual} · ${LEVEL_INFO[manual].tr}`} />
        <Row wrap>{LEVELS.map((l) => <Chip key={l} label={l} selected={manual === l} onPress={() => setManual(l)} />)}</Row>
        <Card><T size={15}>{LEVEL_INFO[manual].text}</T></Card>
        <Button title={`${manual} ile devam`} onPress={() => onDone(manual, 'manual')} />
        <Button kind="ghost" title="Geri" onPress={() => setPhase('intro')} />
      </View>
    );
  }

  if (phase === 'grading') {
    return <Header title="Yazın inceleniyor…" subtitle="Sonucun birkaç saniye içinde hazır." />;
  }

  if (phase === 'result' && result) {
    return <LevelResult level={result.level} note={result.note} cta={cta} onPress={() => onDone(result.level, 'test')} />;
  }

  if (!current) return null;
  const input = {
    value: text, onChangeText: setText, autoCorrect: false, autoCapitalize: 'none' as const, placeholderTextColor: t.muted,
    style: { borderWidth: 1, borderColor: t.line, borderRadius: 12, padding: 12, color: t.ink, backgroundColor: t.card, fontSize: 18, fontFamily: FONT.body },
  };

  return (
    <View style={{ gap: 12 }}>
      <Bar value={index / SEQUENCE.length} />
      <T muted size={13}>Soru {index + 1}/{SEQUENCE.length}</T>
      {current.kind === 'mc' && (
        <>
          <Header title={current.q} subtitle={current.topic} />
          {options.map((o) => <Chip key={o} label={o} onPress={() => answer(o === current.options[0] ? 1 : 0)} />)}
          <Button kind="ghost" title="Bilmiyorum" onPress={() => answer(0)} />
        </>
      )}
      {current.kind === 'dictation' && (
        <>
          <Header title="Duyduğunu yaz" subtitle="Cümleyi dinle ve olduğu gibi yaz" />
          <Row>
            <Button kind="ghost" title="Tekrar dinle" onPress={() => void speak(current.say, tutor)} />
            <Button kind="ghost" title="Yavaş" onPress={() => void speak(current.say, tutor, { slow: true })} />
          </Row>
          <TextInput accessibilityLabel="Duyduğun cümle" {...input} autoCapitalize="sentences" />
          <Button title="Devam" disabled={!text.trim()} onPress={() => answer(dictationPoints(current.say, text))} />
          <Button kind="ghost" title="Duyamadım, geç" onPress={() => answer(0)} />
        </>
      )}
      {current.kind === 'complete' && (
        <>
          <Header title="Boşluğu doldur" subtitle={`İpucu: ${current.hint}`} />
          <Card><T size={22} bold>{current.q}</T></Card>
          <TextInput accessibilityLabel="Eksik kelime" {...input} />
          <Button title="Devam" disabled={!text.trim()} onPress={() => answer(completePoints(current.answers, text))} />
          <Button kind="ghost" title="Bilmiyorum" onPress={() => answer(0)} />
        </>
      )}
      {current.kind === 'free' && (
        <>
          <Header title="Kısa bir yazı" subtitle="İngilizce 2-3 cümle yaz" />
          <Card><T bold>{current.prompt}</T></Card>
          <TextInput accessibilityLabel="Yazın" {...input} autoCapitalize="sentences" multiline numberOfLines={4} maxLength={600}
            style={[input.style, { minHeight: 110, textAlignVertical: 'top' }]} />
          <Button title="Testi bitir" disabled={!text.trim()} onPress={() => void finishWriting(false)} />
          <Button kind="ghost" title="Yazmadan bitir" onPress={() => void finishWriting(true)} />
        </>
      )}
    </View>
  );
}
