import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View, type ScrollViewInstance } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';


import { Avatar } from '@/components/Avatar';
import { Space } from '@/components/Space';
import { MicButton } from '@/components/MicButton';
import { Wave } from '@/components/Wave';
import { Button, Chip, Row, Surface, T } from '@/components/ui';
import { SCENARIOS, tutorById } from '@/data/content';
import { ApiError, post } from '@/services/api';
import { useVoice } from '@/services/recorder';
import { speak, stopSpeaking } from '@/services/speech';
import { useStore } from '@/store';
import { FONT, useTheme, pop } from '@/theme';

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
    id: 'custom', title: 'Kendi senaryon', emoji: '',
    prompt: `Role play this situation described by the learner: ${topic ?? 'free talk'}`,
    opener: 'Great, let us practise your scenario. You can start whenever you are ready.',
  };
  const { level, tutorId, earn, addWords, addCorrections, recordSession } = useStore();
  const tutor = tutorById(tutorId);
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'assistant', content: scenario.opener }]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState('');
  const [shownTr, setShownTr] = useState<number[]>([]);
  const [reported, setReported] = useState<number[]>([]);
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

  function report(i: number) {
    if (reported.includes(i)) return;
    setReported((r) => [...r, i]);
    void post('/api/report', { reply: msgs[i].content.slice(0, 1000), scenario: scenario.title }).catch(() =>
      setReported((r) => r.filter((x) => x !== i)),
    );
  }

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
      // Hatasız tur = doğru; turlar aynı gün 5'erli oturumda birleşir.
      recordSession('speaking', reply.corrections.length ? 0 : 1, 1);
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
      <Space />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <LinearGradient colors={pop(1)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ marginHorizontal: 12, borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar tutor={tutor} size={72} speaking={speaking} />
          <View style={{ flex: 1 }}>
            <T size={20} bold color="#FFFFFF">{tutor.name}</T>
            <T size={14} color="#FFFFFF">{scenario.title}</T>
            {speaking && <View style={{ transform: [{ scale: 0.7 }], transformOrigin: 'left' }}><Wave /></View>}
          </View>
        </LinearGradient>
        {demo && <View style={{ alignSelf: 'center', marginTop: 8 }}><Chip tone="warn" label="Demo AI: anahtar girilmedi" /></View>}
        <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 12 }} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}>
          {msgs.map((m, i) => {
            const mine = m.role === 'user';
            return (
              <Animated.View key={i} entering={FadeInDown.duration(280)} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '86%', gap: 6 }}>
                {mine ? (
                  <LinearGradient colors={['#2559C7', '#2559C7']} style={{ borderRadius: 22, borderBottomRightRadius: 4, paddingVertical: 12, paddingHorizontal: 16 }}>
                    <T color="#FFFFFF">{m.content}</T>
                  </LinearGradient>
                ) : (
                  <View style={{ backgroundColor: t.card, borderRadius: 22, borderBottomLeftRadius: 4, paddingVertical: 12, paddingHorizontal: 16, boxShadow: '0px 6px 16px rgba(63, 38, 160, 0.12)' }}>
                    <Surface>
                      <T>{m.content}</T>
                      {shownTr.includes(i) && !!m.tr && <T muted size={14}>{m.tr}</T>}
                    </Surface>
                  </View>
                )}
                {!mine && (
                  <Row>
                    <Action label="Dinle" onPress={() => say(m.content)} />
                    <Action label="Yavaş" onPress={() => say(m.content, true)} />
                    {!!m.tr && <Action label="Türkçe" onPress={() => setShownTr((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))} />}
                    {i > 0 && <Action label={reported.includes(i) ? 'Bildirildi' : 'Bildir'} onPress={() => report(i)} />}
                  </Row>
                )}
                {m.fixes?.map((f, k) => (
                  <Animated.View key={k} entering={ZoomIn.duration(240)} style={{ backgroundColor: t.warnSoft, borderRadius: 16, padding: 12 }}>
                    <T size={14} color={t.warn}>{f.wrong} → <T size={14} bold color={t.warn}>{f.right}</T></T>
                    {!!f.why && <T size={13} color={t.warn}>{f.why}</T>}
                  </Animated.View>
                ))}
              </Animated.View>
            );
          })}
          {busy && <T muted>{tutor.name} yazıyor…</T>}
          {!!error && <T color={t.alert}>{error}</T>}
        </ScrollView>
        <View style={{ padding: 12, gap: 8, backgroundColor: t.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, boxShadow: '0px -6px 20px rgba(63, 38, 160, 0.12)' }}>
          <Surface><MicButton state={voice.state} error={voice.error} onPress={() => void voice.toggle()} /></Surface>
          <Row>
            <TextInput
              accessibilityLabel="Mesaj"
              value={text}
              onChangeText={setText}
              onSubmitEditing={() => void send(text)}
              placeholder="ya da İngilizce yaz…"
              placeholderTextColor={t.muted}
              style={{ flex: 1, borderWidth: 2, borderColor: t.line, borderRadius: 18, padding: 12, color: t.ink, backgroundColor: t.soft, fontFamily: FONT.body }}
            />
            <Button title="Gönder" disabled={busy || !text.trim()} onPress={() => void send(text)} />
          </Row>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Action({ label, onPress }: { label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8} style={{ backgroundColor: t.soft, borderRadius: 8, paddingVertical: 5, paddingHorizontal: 10 }}>
      <Surface><T size={13}>{label}</T></Surface>
    </Pressable>
  );
}
