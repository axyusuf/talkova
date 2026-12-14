import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput } from 'react-native';

import { TeacherExplains } from '@/components/Explain';
import { Flip } from '@/components/Flip';
import { Button, Row, Screen, T } from '@/components/ui';
import { tutorById } from '@/data/content';
import { dueCards } from '@/lib/leitner';
import { cardsByLevel } from '@/lib/levelPool';
import { sameSentence } from '@/lib/pronunciation';
import { speak } from '@/services/speech';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

export default function CardsScreen() {
  const t = useTheme();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const spelling = mode === 'spell';
  const { cards, tutorId, reviewCard, earn, level } = useStore();
  const tutor = tutorById(tutorId);
  const [queue] = useState(() => cardsByLevel(dueCards(cards), level).slice(0, 15));
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [since, setSince] = useState(() => Date.now());
  const card = queue[index];

  if (!card) {
    return (
      <Screen>
        <T size={22} bold center>{queue.length ? 'Tekrar bitti ' : 'Şu an tekrar edilecek kart yok. Ders bitirdikçe kartlar eklenir.'}</T>
      </Screen>
    );
  }

  function answer(knew: boolean) {
    reviewCard(card.en, knew);
    earn('vocab', knew ? 2 : 1, Math.min(60, (Date.now() - since) / 1000));
    setSince(Date.now());
    setOpen(false);
    setText('');
    setIndex(index + 1);
  }

  const correct = sameSentence(text, card.en);
  return (
    <Screen>
      <T muted>{index + 1}/{queue.length}</T>
      {spelling ? (
        <>
          <T size={22} bold>Duyduğunu yaz</T>
          <T muted>{card.tr}</T>
          <Button kind="ghost" title="Dinle" onPress={() => void speak(card.en, tutor, { slow: true })} />
          <TextInput accessibilityLabel="Kelime" value={text} onChangeText={setText} editable={!open} autoCorrect={false} autoCapitalize="none"
            style={{ borderWidth: 1, borderColor: t.line, borderRadius: 12, padding: 12, color: t.ink, backgroundColor: t.card, fontSize: 20 }} />
          {open ? (
            <>
              <T size={20} bold color={correct ? t.amber : t.alert}>{correct ? 'Doğru!' : `Doğrusu: ${card.en}`}</T>
              {!correct && <TeacherExplains key={card.en} mistake={{ question: `Duyduğunu yaz: ${card.tr}`, given: text, correct: card.en, topic: 'İngilizce yazım ve okunuş' }} />}
              <Button title="Devam" onPress={() => answer(correct)} />
            </>
          ) : (
            <Button title="Kontrol et" disabled={!text.trim()} onPress={() => setOpen(true)} />
          )}
        </>
      ) : (
        <>
          <Flip key={card.en} front={card.en} back={card.tr} flipped={open} color={index} onPress={() => setOpen(true)} />
          <Button kind="ghost" title="Dinle" onPress={() => void speak(card.en, tutor)} />
          {open && (
            <Row style={{ justifyContent: 'center' }}>
              <Button kind="ghost" title="Bilemedim" onPress={() => answer(false)} />
              <Button title="Biliyorum" onPress={() => answer(true)} />
            </Row>
          )}
        </>
      )}
    </Screen>
  );
}
