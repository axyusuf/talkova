import { router } from 'expo-router';
import { BookOpen, Ear, Grid3x3, Layers, Mic, Newspaper, Package, Search, Shuffle, SpellCheck, Target, Zap } from 'lucide-react-native';
import { View } from 'react-native';

import { COLORS } from '@/data/launch';
import { PROFILES } from '@/lib/cefr';
import { dueCards } from '@/lib/leitner';
import { useStore } from '@/store';
import { LaunchGrid, type LaunchItem } from './Launch';
import { T } from './ui';

/** Bütün oyun ve alıştırmalar, üç başlık altında. Ana sayfa ve Pratik sekmesi ortak kullanır. */
export function PracticeSections() {
  const { cards, mistakes, level } = useStore();
  const due = dueCards(cards).length;
  const sections: { name: string; items: LaunchItem[] }[] = [
    {
      name: 'Bulmacalar',
      items: [
        { title: 'Çengel bulmaca', note: 'Harfleri diz', Icon: Grid3x3, colors: COLORS.cross, go: () => router.push('/crossword') },
        { title: 'Kelime avı', note: 'Harflerde ara', Icon: Search, colors: COLORS.hunt, go: () => router.push('/wordsearch') },
        { title: 'Günün kelimesi', note: '6 denemede bul', Icon: SpellCheck, colors: COLORS.daily, go: () => router.push('/daily'), wide: true },
      ],
    },
    {
      name: 'Oyunlar',
      items: [
        { title: 'Karışık oyun', note: 'Her turda farklı', Icon: Shuffle, colors: COLORS.mixed, go: () => router.push('/practice') },
        { title: 'Hız turu', note: `${PROFILES[level].speedSeconds} saniye`, Icon: Zap, colors: COLORS.speed, go: () => router.push({ pathname: '/practice', params: { mode: 'speed' } }) },
      ],
    },
    {
      name: 'Çalışma',
      items: [
        { title: 'Kitap çevir', note: '40 klasik, okunuşlu', Icon: BookOpen, colors: COLORS.book, go: () => router.push('/books'), wide: true },
        { title: 'Kelime kartları', note: `${due} tekrar · ${cards.length} kelime`, Icon: Layers, colors: COLORS.cards, go: () => router.push('/cards') },
        { title: 'Telaffuz', note: 'Söyle, puanını gör', Icon: Mic, colors: COLORS.speak, go: () => router.push('/pronunciation') },
        { title: 'Okuma', note: 'Metin ve sorular', Icon: Newspaper, colors: COLORS.read, go: () => router.push('/reading') },
        { title: 'Kelime paketleri', note: 'Konu seç, ekle', Icon: Package, colors: COLORS.packs, go: () => router.push('/packs') },
        { title: 'Duyduğunu yaz', note: 'Heceleme', Icon: Ear, colors: COLORS.spell, go: () => router.push({ pathname: '/cards', params: { mode: 'spell' } }) },
        { title: 'Hatalı kelimelerim', note: `${mistakes.length} kelime`, Icon: Target, colors: COLORS.mistakes, go: () => router.push({ pathname: '/pronunciation', params: { mode: 'mistakes' } }) },
      ],
    },
  ];
  return (
    <>
      {sections.map((section) => (
        <View key={section.name} style={{ gap: 12 }}>
          <T size={22} bold>{section.name}</T>
          <LaunchGrid items={section.items} />
        </View>
      ))}
    </>
  );
}
