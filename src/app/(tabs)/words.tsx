import { router } from 'expo-router';
import { BookOpen, Ear, Grid3x3, Layers, Mic, Newspaper, Package, Search, Shuffle, SpellCheck, Target, Zap } from 'lucide-react-native';
import { View } from 'react-native';

import { Header } from '@/components/Header';
import { LaunchGrid, type LaunchItem } from '@/components/Launch';
import { Screen, T } from '@/components/ui';
import { COLORS } from '@/data/launch';
import { dueCards } from '@/lib/leitner';
import { useStore } from '@/store';

export default function PracticeScreen() {
  const { cards, mistakes } = useStore();
  const due = dueCards(cards).length;
  const items: LaunchItem[] = [
    { title: 'Çengel bulmaca', note: 'Harfleri diz', Icon: Grid3x3, colors: COLORS.cross, go: () => router.push('/crossword') },
    { title: 'Kelime avı', note: 'Harflerde ara', Icon: Search, colors: COLORS.hunt, go: () => router.push('/wordsearch') },
    { title: 'Günün kelimesi', note: '6 denemede bul', Icon: SpellCheck, colors: COLORS.daily, go: () => router.push('/daily'), wide: true },
    { title: 'Karışık oyun', note: 'Her turda farklı', Icon: Shuffle, colors: COLORS.mixed, go: () => router.push('/practice') },
    { title: 'Kitap çevir', note: '40 klasik, okunuşlu', Icon: BookOpen, colors: COLORS.book, go: () => router.push('/books'), wide: true },
    { title: 'Hız turu', note: '60 saniye', Icon: Zap, colors: COLORS.speed, go: () => router.push({ pathname: '/practice', params: { mode: 'speed' } }) },
    { title: 'Kelime paketleri', note: 'Konu seç, ekle', Icon: Package, colors: COLORS.packs, go: () => router.push('/packs') },
    { title: 'Telaffuz', note: 'Söyle, puanını gör', Icon: Mic, colors: COLORS.speak, go: () => router.push('/pronunciation') },
    { title: 'Kelime kartları', note: `${due} tekrar · ${cards.length} kelime`, Icon: Layers, colors: COLORS.cards, go: () => router.push('/cards') },
    { title: 'Duyduğunu yaz', note: 'Heceleme', Icon: Ear, colors: COLORS.spell, go: () => router.push({ pathname: '/cards', params: { mode: 'spell' } }) },
    { title: 'Okuma', note: 'Metin ve sorular', Icon: Newspaper, colors: COLORS.read, go: () => router.push('/reading') },
    { title: 'Hatalı kelimelerim', note: `${mistakes.length} kelime`, Icon: Target, colors: COLORS.mistakes, go: () => router.push({ pathname: '/pronunciation', params: { mode: 'mistakes' } }), wide: true },
  ];
  const group = (...titles: string[]) => titles.map((title) => items.find((x) => x.title === title)!);
  const sections = [
    { name: 'Bulmacalar', list: group('Çengel bulmaca', 'Kelime avı', 'Günün kelimesi') },
    { name: 'Oyunlar', list: group('Karışık oyun', 'Hız turu') },
    { name: 'Çalışma', list: group('Kitap çevir', 'Kelime kartları', 'Telaffuz', 'Okuma', 'Kelime paketleri', 'Duyduğunu yaz', 'Hatalı kelimelerim') },
  ];

  return (
    <Screen top>
      <Header title="Pratik" subtitle="Bugün hangi kasını çalıştırıyoruz?" />
      {sections.map((section) => (
        <View key={section.name} style={{ gap: 12 }}>
          <T size={22} bold>{section.name}</T>
          <LaunchGrid items={section.list} />
        </View>
      ))}
    </Screen>
  );
}
