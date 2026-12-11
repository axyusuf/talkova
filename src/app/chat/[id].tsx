import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { MicButton } from '@/components/MicButton';
import { Button, Chip, Row, T } from '@/components/ui';
import { SCENARIOS, tutorById } from '@/data/content';
import { ApiError, post } from '@/services/api';
import { useVoice } from '@/services/recorder';
import { speak, stopSpeaking } from '@/services/speech';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

type Fix = { wrong: string; right: string; why: string };
type Msg = { role: 'user' | 'assistant'; content: string; tr?: string; fixes?: Fix[] };

const DEMO = [
  'That sounds nice! Can you tell me a bit more?',
  'I see. Why do you think so?',
  'Great! What would you like to do next?',
];

export default function ChatScreen() {
  const t = useTheme();
  const { id, topic } = useLocalSearchParams<{ id: string; topic?: string }>();
  const scenario = SCENARIOS.find((s) => s.id === id) ?? {
    id: 'custom', title: 'Kendi senaryon', emoji: '✨',
    prompt: `Role play this situation described by the learner: ${topic ?? 'free talk'}`,
    opener: 'Great, let us practise your scenario. You can start whenever you are ready.',
  };
  const { level, tutorId, earn, addWords, addCorrections } = useStore();
  const tutor = tutorById(tutorId);
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'assistant', content: scenario.opener }]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState('');
  const [shownTr, setShownTr] = useState<number[]>([]);
  const scroll = useRef<ScrollViewInstance>(null);
  const lastTurn = useRef(0);

  const say = (line: string, slow = false) =>
    void speak(line, tutor, { slow, onStart: () => setSpeaking(true), onEnd: () => setSpeaking(false) });

  useEffect(() => {
    lastTurn.current = Date.now();
    void speak(scenario.opener, tutor);
    return stopSpeaking;
    // Yalnız ekran açılışında selamla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function send(content: string) {
    const clean = content.trim().slice(0, 1000);
    if (!clean || busy) return;
    setText('');
    setError('');
    const history: Msg[] = [...msgs, { role: 'user', content: clean }];
    setMsgs(history);
    setBusy(true);
    // Süre: turlar arası en fazla 90 sn sayılır.
    const seconds = Math.min(90, (Date.now() - lastTurn.current) / 1000);
    lastTurn.current = Date.now();
    try {
      let reply: { reply: string; tr: string; corrections: Fix[]; newWords: { en: string; tr: string }[] };
      try {
        reply = await post('/api/chat', {
          level,
          tutor: { name: tutor.name, style: tutor.style },
          scenario: scenario.prompt,
          history: history.slice(-12).map((m) => ({ role: m.role, content: m.content })),
        });
        setDemo(false);
      } catch (e) {
        if (!(e instanceof ApiError) || e.code !== 'no_key') throw e;
        setDemo(true);
        reply = { reply: DEMO[history.length % DEMO.length], tr: '', corrections: [], newWords: [] };
      }
      const withFix = history.map((m, i) => (i === history.length - 1 ? { ...m, fixes: reply.corrections } : m));
      setMsgs([...withFix, { role: 'assistant', content: reply.reply, tr: reply.tr }]);
      addCorrections(reply.corrections);
      addWords(reply.newWords);
      earn('speaking', 5, seconds);
      say(reply.reply);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Bir hata oluştu');
      setMsgs(msgs);
      setText(clean);
    } finally {
      setBusy(false);
    }
  }

  const voice = useVoice((h) => void send(h.text));

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: t.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <View style={{ alignItems: 'center' }}>
          <Avatar tutor={tutor} size={92} speaking={speaking} />
          <T bold>{tutor.name} · {scenario.title}</T>
          {demo && <Chip tone="warn" label="Demo AI: anahtar girilmedi" />}
        </View>
        <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 10 }} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}>
          {msgs.map((m, i) => {
            const mine = m.role === 'user';
            return (
              <View key={i} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '86%', gap: 4 }}>
                <View style={{ backgroundColor: mine ? t.soft : t.card, borderColor: t.line, borderWidth: 1, borderRadius: 16, padding: 12 }}>
                  <T>{m.content}</T>
                  {shownTr.includes(i) && !!m.tr && <T muted size={14}>{m.tr}</T>}
                </View>
                {!mine && (
                  <Row>
                    <Pressable accessibilityRole="button" onPress={() => say(m.content)}><T size={13} muted>🔊 Dinle</T></Pressable>
                    <Pressable accessibilityRole="button" onPress={() => say(m.content, true)}><T size={13} muted>🐢 Yavaş</T></Pressable>
                    {!!m.tr && (
                      <Pressable accessibilityRole="button" onPress={() => setShownTr((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))}><T size={13} muted>TR</T></Pressable>
                    )}
                  </Row>
                )}
                {m.fixes?.map((f, k) => (
                  <View key={k} style={{ backgroundColor: t.warnSoft, borderRadius: 12, padding: 10 }}>
                    <T size={14} color={t.warn}>{f.wrong} → <T size={14} bold color={t.warn}>{f.right}</T></T>
                    {!!f.why && <T size={13} color={t.warn}>{f.why}</T>}
                  </View>
                ))}
              </View>
            );
          })}
          {busy && <T muted>{tutor.name} yazıyor…</T>}
          {!!error && <T color={t.bad}>{error}</T>}
        </ScrollView>
        <View style={{ padding: 12, gap: 8 }}>
          <MicButton state={voice.state} error={voice.error} onPress={() => void voice.toggle()} />
          <Row>
            <TextInput
              accessibilityLabel="Mesaj"
              value={text}
              onChangeText={setText}
              onSubmitEditing={() => void send(text)}
              placeholder="ya da İngilizce yaz…"
              placeholderTextColor={t.muted}
              style={{ flex: 1, borderWidth: 1, borderColor: t.line, borderRadius: 12, padding: 12, color: t.ink, backgroundColor: t.card }}
            />
            <Button title="Gönder" disabled={busy || !text.trim()} onPress={() => void send(text)} />
          </Row>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
