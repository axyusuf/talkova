import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { Confetti } from '@/components/Confetti';
import { Sentence, type Gloss } from '@/components/Sentence';
import { Bar, Button, Chip, Row, Screen, Surface, T } from '@/components/ui';
import { bookById, type Book } from '@/data/books';
import { tutorById } from '@/data/content';
import { get, post } from '@/services/api';
import { speak, stopSpeaking } from '@/services/speech';
import { useStore } from '@/store';
import { FONT, ink, rainbow, useTheme } from '@/theme';

type Page = { page: number; pages: number; first: number; sentences: string[]; chapters: { title: string; page: number }[] };
type Check = { score: number; translation: string; explanation: string; words: { en: string; tr: string }[] };

const message = (e: unknown) => (e instanceof Error && e.message !== 'no_key' ? e.message : 'AI anahtarı gerekiyor');

export default function BookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const book = bookById(Number(id));
  if (!book) return <Screen><T>Kitap bulunamadı.</T></Screen>;
  return <Reader book={book} />;
}

function Reader({ book }: { book: Book }) {
  const [wanted, setWanted] = useState(() => useStore.getState().bookPages[book.id] ?? 0);
  const [data, setData] = useState<Page | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [chapters, setChapters] = useState(false);
  const setBookPage = useStore((s) => s.setBookPage);

  useEffect(() => {
    let alive = true;
    get<Page>(`/api/book?id=${book.id}&page=${wanted}`)
      .then((p) => {
        if (!alive) return;
        setError('');
        setData(p);
        setBookPage(String(book.id), p.page);
      })
      .catch((e) => alive && setError(message(e)));
    return () => {
      alive = false;
    };
  }, [book.id, wanted, attempt, setBookPage]);

  const go = (page: number) => {
    stopSpeaking();
    setChapters(false);
    setWanted(page);
  };

  if (error) {
    return (
      <Screen>
        <T>{error}</T>
        <Button title="Tekrar dene" onPress={() => { setError(''); setAttempt((a) => a + 1); }} />
      </Screen>
    );
  }
  if (!data || data.page !== Math.min(wanted, data.pages - 1)) return <Screen><T muted>{book.title} açılıyor…</T></Screen>;

  return (
    <Screen key={data.page}>
      <T size={24} bold>
        {book.title.split(' ').map((word, i) => <Text key={i} style={{ color: rainbow(i) }}>{word} </Text>)}
      </T>
      <T size={14} color={rainbow(1)}>{book.author} · Sayfa {data.page + 1}/{data.pages}</T>
      <Bar value={(data.page + 1) / data.pages} />
      {data.chapters.length > 1 && <Button kind="ghost" title={chapters ? 'Bölümleri kapat' : 'Bölümler'} onPress={() => setChapters(!chapters)} />}
      {chapters && data.chapters.map((c, i) => <Chip key={i} label={c.title} selected={c.page === data.page} onPress={() => go(c.page)} />)}
      <Sentences book={book} data={data} />
      <Row>
        <View style={{ flex: 1 }}><Button kind="ghost" title="‹ Önceki" disabled={data.page === 0} onPress={() => go(data.page - 1)} /></View>
        <View style={{ flex: 1 }}><Button title="Sonraki ›" disabled={data.page >= data.pages - 1} onPress={() => go(data.page + 1)} /></View>
      </Row>
    </Screen>
  );
}

function Sentences({ book, data }: { book: Book; data: Page }) {
  const t = useTheme();
  const { tutorId, translations, saveTranslation, addWords, earn } = useStore();
  const tutor = tutorById(tutorId);
  const [open, setOpen] = useState(-1);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [words, setWords] = useState<Record<number, Check['words']>>({});
  const [reference, setReference] = useState<string[] | null>(null);
  const [shown, setShown] = useState<Record<number, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [glosses, setGlosses] = useState<Record<string, Gloss>>({});
  const [help, setHelp] = useState(true);

  useEffect(() => {
    let alive = true;
    const words = [...new Set(data.sentences.flatMap((s) => s.split(/\s+/)).filter(Boolean))];
    post<{ glosses: Record<string, Gloss> }>('/api/gloss', { words })
      .then((r) => alive && setGlosses(r.glosses))
      .catch(() => alive && setNote('Okunuş ve anlamlar yüklenemedi'));
    return () => {
      alive = false;
    };
  }, [data]);

  async function check(i: number, text: string) {
    setBusy(true);
    setNote('');
    const key = `${book.id}:${data.first + i}`;
    try {
      const r = await post<Check>('/api/translate', { mode: 'check', en: data.sentences[i].slice(0, 900), tr: text.slice(0, 900), before: (data.sentences[i - 1] ?? '').slice(0, 900) });
      if (!translations[key]?.correct) earn('reading', Math.max(1, Math.round(r.score / 20)), 45);
      saveTranslation(key, { text, score: Math.round(r.score), correct: r.translation, why: r.explanation });
      setWords((w) => ({ ...w, [i]: r.words }));
    } catch (e) {
      saveTranslation(key, { text });
      setNote(`${message(e)}. Çevirin kaydedildi.`);
    }
    setBusy(false);
  }

  async function show(i: number) {
    setNote('');
    if (!reference) {
      setBusy(true);
      try {
        // Tek istekte sayfanın tamamı çevrilir; günlük AI hakkı az harcanır.
        const r = await post<{ translations: string[] }>('/api/translate', { mode: 'page', sentences: data.sentences.map((s) => s.slice(0, 900)) });
        setReference(r.translations);
      } catch (e) {
        setNote(message(e));
        setBusy(false);
        return;
      }
      setBusy(false);
    }
    setShown((s) => ({ ...s, [i]: true }));
  }

  return (
    <View style={{ gap: 12 }}>
      <Row>
        <Chip label="Okunuş ve anlam" selected={help} onPress={() => setHelp(true)} />
        <Chip label="Sade kitap" selected={!help} onPress={() => setHelp(false)} />
      </Row>
      <T muted size={13}>Kelimeye dokun: sesli okusun ve tüm anlamlarını göstersin.</T>

      {/* Gerçek kitap sayfası: krem kâğıt, solda cilt gölgesi, altta sayfa numarası */}
      <View style={{ backgroundColor: '#FBF3DF', borderTopRightRadius: 14, borderBottomRightRadius: 14, borderTopLeftRadius: 3, borderBottomLeftRadius: 3, borderLeftWidth: 10, borderLeftColor: '#D9C49A', paddingVertical: 20, paddingHorizontal: 14, gap: 18 }}>
        <T center color="#8A6D3B" style={{ fontFamily: FONT.bookItalic, fontSize: 13 }}>{book.title}</T>
        {data.sentences.map((en, i) => {
          const saved = translations[`${book.id}:${data.first + i}`];
          const score = saved?.score;
          const tone = score === undefined ? t.muted : score >= 80 ? t.good : score >= 50 ? t.warn : t.bad;
          const soft = score === undefined ? t.soft : score >= 80 ? t.goodSoft : score >= 50 ? t.warnSoft : t.badSoft;
          const text = drafts[i] ?? saved?.text ?? '';
          return (
            <View key={i} style={{ gap: 8, borderBottomWidth: i < data.sentences.length - 1 ? 1 : 0, borderBottomColor: '#E4D3AC', paddingBottom: 14 }}>
              <Sentence text={en} glosses={glosses} help={help} tutor={tutor} first={data.first + i} />
              <Row>
                <PageAction label="Dinle" onPress={() => void speak(en, tutor)} />
                <PageAction label={open === i ? 'Kapat' : score !== undefined ? `Çevirin %${score}` : 'Bu cümleyi çevir'} onPress={() => { setOpen(open === i ? -1 : i); setNote(''); }} />
              </Row>
              {open === i && (
                <View style={{ backgroundColor: t.card, borderRadius: 14, padding: 12, gap: 10 }}>
                  <Surface>
                    <TextInput accessibilityLabel="Türkçe çevirin" value={text} onChangeText={(v) => setDrafts((d) => ({ ...d, [i]: v }))} multiline
                      placeholder="Türkçesini yaz…" placeholderTextColor={t.muted}
                      style={{ borderWidth: 2, borderColor: t.line, borderRadius: 16, padding: 12, color: t.ink, backgroundColor: t.soft, minHeight: 88, textAlignVertical: 'top', fontFamily: FONT.body, fontSize: 16 }} />
                    <Button title={busy ? 'Bakıyorum…' : 'Kontrol et'} disabled={busy || !text.trim()} onPress={() => void check(i, text.trim())} />
                    <Button kind="ghost" title="Bilmiyorum, çeviriyi göster" disabled={busy} onPress={() => void show(i)} />
                    {shown[i] && reference && <T size={17} color={rainbow(1)}>Çevirisi: {reference[i]}</T>}
                    {score !== undefined && (
                      <Animated.View entering={ZoomIn.duration(240)} style={{ gap: 8, backgroundColor: soft, borderRadius: 10, padding: 14 }}>
                        <Surface>
                        <T size={26} bold color={tone}>%{score}</T>
                        <T bold color={rainbow(1)}>Önerilen çeviri</T>
                        <T size={17} color={rainbow(2)}>{saved?.correct}</T>
                        <T bold color={rainbow(0)}>Neden?</T>
                        <T>{saved?.why}</T>
                        {!!words[i]?.length && (
                          <>
                            <T muted size={13}>Kelimeye dokun, kartlarına eklensin:</T>
                            <Row wrap>
                              {words[i].map((w) => <Chip key={w.en} label={`${w.en} = ${w.tr}`} onPress={() => { addWords([w]); setNote(`"${w.en}" kartlarına eklendi`); }} />)}
                            </Row>
                          </>
                        )}
                        {!!words[i] && score >= 90 && <Confetti />}
                        </Surface>
                      </Animated.View>
                    )}
                    {!!note && <T muted size={14}>{note}</T>}
                  </Surface>
                </View>
              )}
            </View>
          );
        })}
        <T center color="#8A6D3B" style={{ fontFamily: FONT.bookItalic, fontSize: 13 }}>— {data.page + 1} —</T>
      </View>
      <T muted size={12}>Anlamlar sözlükteki ilk karşılıktır, cümledeki anlamı farklı olabilir. Doğru çeviri için cümleyi çevir.</T>
    </View>
  );
}

function PageAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={6} style={{ borderRadius: 14, borderWidth: 1.5, borderColor: '#B89A63', paddingVertical: 6, paddingHorizontal: 12 }}>
      <T size={13} bold color={ink(5)}>{label}</T>
    </Pressable>
  );
}
