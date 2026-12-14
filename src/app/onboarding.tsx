import { useState } from 'react';
import { TextInput } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Header } from '@/components/Header';
import { PlacementFlow } from '@/components/PlacementFlow';
import { Planet, PlanetWord } from '@/components/Planet';
import { Bar, Button, Card, Row, Screen, T } from '@/components/ui';
import { TUTORS } from '@/data/content';
import { speak } from '@/services/speech';
import { useStore } from '@/store';
import { FONT, useTheme } from '@/theme';

const PURPOSES = ['İş', 'Okul', 'Seyahat', 'Sosyal hayat', 'Dizi ve oyun'];
const TITLES = ['Sana nasıl seslenelim?', 'İngilizceyi neden öğreniyorsun?', 'Günde kaç dakika?', 'Öğretmenini seç', 'Seviye tespiti'];

export default function Onboarding() {
  const t = useTheme();
  const finish = useStore((s) => s.finishOnboarding);
  const setStore = useStore((s) => s.set);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [minutes, setMinutes] = useState(10);
  const [tutorId, setTutorId] = useState('maya');

  const next = () => setStep((s) => s + 1);

  return (
    <Screen top>
      <Bar value={(step + 1) / 5} />
      {step < 4 && (
        <Header title={TITLES[step]} subtitle={`Adım ${step + 1}/5`}>
          {step === 0 && <PlanetWord word="merhaba" size={38} />}
        </Header>
      )}
      {step === 0 && (
        <>
          <TextInput
            accessibilityLabel="Adın"
            value={name}
            onChangeText={setName}
            onSubmitEditing={next}
            placeholder="Adın (isteğe bağlı)"
            placeholderTextColor={t.muted}
            maxLength={30}
            autoCapitalize="words"
            autoComplete="given-name"
            returnKeyType="next"
            style={{ borderWidth: 2, borderColor: t.line, borderRadius: 18, padding: 14, fontSize: 18, color: t.ink, backgroundColor: t.soft, fontFamily: FONT.body }}
          />
          <T muted size={13}>Adın yalnızca bu telefonda kalır, hiçbir yere gönderilmez.</T>
          <Button title={name.trim() ? 'Devam' : 'Geç'} onPress={next} />
        </>
      )}
      {step === 1 &&
        PURPOSES.map((p, i) => (
          <Card key={p} label={p} onPress={() => { setPurpose(p); next(); }}>
            <Row style={{ gap: 14 }}><Planet letter={p.charAt(0)} color={i} size={40} /><T size={18} bold>{p}</T></Row>
          </Card>
        ))}
      {step === 2 &&
        [5, 10, 15, 30].map((m, i) => (
          <Card key={m} label={`${m} dakika`} onPress={() => { setMinutes(m); next(); }}>
            <Row style={{ gap: 14 }}><Planet letter={String(m)} color={i} size={44} /><T size={18} bold>{m} dakika</T></Row>
          </Card>
        ))}
      {step === 3 && (
        <>
          {TUTORS.map((tutor) => (
            <Card key={tutor.id} label={tutor.name} style={tutorId === tutor.id ? { borderBottomWidth: 7, borderBottomColor: t.amber } : undefined}
              onPress={() => { setTutorId(tutor.id); void speak(`Hi, I am ${tutor.name}. Let us practise together!`, tutor); }}>
              <Row>
                <Avatar tutor={tutor} size={64} />
                <T bold>{tutor.name}{tutorId === tutor.id ? ' ✓' : ''}{'\n'}<T muted size={14}>{tutor.accent} aksanı · {tutor.about}</T></T>
              </Row>
            </Card>
          ))}
          <Button title="Devam" onPress={() => { setStore({ tutorId }); next(); }} />
        </>
      )}
      {step === 4 && (
        // Dikte soruları seçilen öğretmenin sesiyle okunur (tutorId önceki adımda store'a yazıldı).
        <PlacementFlow allowManual cta="Kişisel ana sayfama git"
          onDone={(level, source) => finish({ name: name.trim(), level, purpose, minutes, tutorId, source })} />
      )}
      {step > 0 && <Button kind="ghost" title="Geri" onPress={() => setStep((s) => s - 1)} />}
    </Screen>
  );
}
