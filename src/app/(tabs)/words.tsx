import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { BookOpen, ChevronRight, Ear, Languages, Layers, Mic, Package, Shuffle, Target, Zap } from 'lucide-react-native';
import { View } from 'react-native';

import { Header } from '@/components/Header';
import { Card, Row, Screen, T } from '@/components/ui';
import { dueCards } from '@/lib/leitner';
import { useStore } from '@/store';
import { pop, useTheme } from '@/theme';

export default function PracticeScreen() {
  const t = useTheme();
  const { cards, mistakes } = useStore();
  const due = dueCards(cards).length;
  const items = [
    { title: 'Karışık oyun', sub: 'Her turda farklı sorular', Icon: Shuffle, go: () => router.push('/practice') },
    { title: 'Hız turu', sub: '60 saniye, kaç puan?', Icon: Zap, go: () => router.push({ pathname: '/practice', params: { mode: 'speed' } }) },
    { title: 'Kelime paketleri', sub: 'Konu seç, kartlarına ekle', Icon: Package, go: () => router.push('/packs') },
    { title: 'Telaffuz', sub: 'Dinle, söyle, puanını gör', Icon: Mic, go: () => router.push('/pronunciation') },
    { title: 'Kitap çevir', sub: '40 klasik, cümle cümle', Icon: Languages, go: () => router.push('/books') },
    { title: 'Kelime kartları', sub: `${due} tekrar bekliyor · toplam ${cards.length}`, Icon: Layers, go: () => router.push('/cards') },
    { title: 'Duyduğunu yaz', sub: 'Heceleme pratiği', Icon: Ear, go: () => router.push({ pathname: '/cards', params: { mode: 'spell' } }) },
    { title: 'Okuma', sub: 'Seviyene göre metin ve sorular', Icon: BookOpen, go: () => router.push('/reading') },
    { title: 'Hatalı kelimelerim', sub: `${mistakes.length} kelime`, Icon: Target, go: () => router.push({ pathname: '/pronunciation', params: { mode: 'mistakes' } }) },
  ];
  return (
    <Screen top>
      <Header title="Pratik" subtitle="Bugün hangi kasını çalıştırıyoruz?" />
      {items.map(({ title, sub, Icon, go }, i) => (
        <Card key={title} label={title} onPress={go}>
          <Row style={{ gap: 14 }}>
            <LinearGradient colors={pop(i)} style={{ width: 56, height: 56, borderRadius: 20, borderBottomLeftRadius: 6, alignItems: 'center', justifyContent: 'center' }}>
              <Icon color="#FFFFFF" size={26} />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <T size={18} bold>{title}</T>
              <T muted size={14}>{sub}</T>
            </View>
            <ChevronRight color={t.muted} size={20} />
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
