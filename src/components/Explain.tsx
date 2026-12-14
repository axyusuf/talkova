import { useEffect, useState } from 'react';
import { View } from 'react-native';

import type { Lesson } from '@/data/grammar';
import { post } from '@/services/api';
import { useStore } from '@/store';
import { useTheme } from '@/theme';
import { Card, T } from './ui';

type Reply = { explanation: string; examples: { en: string; tr: string }[]; tip: string };
export type Mistake = { question: string; given: string; correct: string; topic: string };

/** Konu anlatımı: ne zaman, nasıl kurulur, örnekler, sık hata. */
export function LessonNotes({ lesson, title }: { lesson: Lesson; title: string }) {
  const t = useTheme();
  return (
    <Card style={{ gap: 10 }}>
      <T size={20} bold>Konu: {title}</T>
      <T bold color={t.amber}>Ne zaman kullanılır?</T>
      <T>{lesson.when}</T>
      <T bold color={t.amber}>Nasıl kurulur?</T>
      <T>{lesson.form}</T>
      <T bold color={t.amber}>Örnekler</T>
      {lesson.examples.map(([en, tr]) => (
        <View key={en}>
          <T bold color="#5EE6FF">{en}</T>
          <T size={14} muted>{tr}</T>
        </View>
      ))}
      <T bold color={t.bad}>Sık yapılan hata</T>
      <T>{lesson.mistake}</T>
    </Card>
  );
}

/** Yanlış cevaba özel AI anlatımı; kendiliğinden yüklenir. */
export function TeacherExplains({ mistake }: { mistake: Mistake }) {
  const t = useTheme();
  const level = useStore((s) => s.level);
  const [reply, setReply] = useState<Reply | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    post<Reply>('/api/explain', { ...mistake, level })
      .then((r) => alive && setReply(r))
      .catch((e) => alive && setError(e instanceof Error && e.message !== 'no_key' ? e.message : 'AI anahtarı gerekiyor'));
    return () => {
      alive = false;
    };
    // Bu yanlış için bir kez sorulur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card style={{ gap: 10 }}>
      <T bold color="#7CF29A">Öğretmen anlatıyor (AI)</T>
      {!reply && <T muted>{error || 'Cevabını inceliyorum…'}</T>}
      {reply && (
        <>
          <T>{reply.explanation}</T>
          {reply.examples.map((x) => (
            <View key={x.en}>
              <T bold color="#5EE6FF">{x.en}</T>
              <T size={14} muted>{x.tr}</T>
            </View>
          ))}
          {!!reply.tip && <T color={t.amber}>Aklında tut: {reply.tip}</T>}
        </>
      )}
    </Card>
  );
}
