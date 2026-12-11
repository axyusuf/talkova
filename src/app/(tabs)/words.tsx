import { router } from 'expo-router';

import { Card, Screen, T } from '@/components/ui';
import { dueCards } from '@/lib/leitner';
import { useStore } from '@/store';

export default function PracticeScreen() {
  const { cards, mistakes } = useStore();
  const due = dueCards(cards).length;
  const items = [
    { title: '🗣️ Telaffuz', sub: 'Dinle, söyle, puanını gör', go: () => router.push('/pronunciation') },
    { title: '🎯 Hatalı kelimelerim', sub: `${mistakes.length} kelime`, go: () => router.push({ pathname: '/pronunciation', params: { mode: 'mistakes' } }) },
    { title: '🃏 Kelime kartları', sub: `${due} tekrar bekliyor · toplam ${cards.length}`, go: () => router.push('/cards') },
    { title: '✍️ Duyduğunu yaz', sub: 'Heceleme pratiği', go: () => router.push({ pathname: '/cards', params: { mode: 'spell' } }) },
    { title: '📖 Okuma', sub: 'Seviyene göre metin ve sorular', go: () => router.push('/reading') },
  ];
  return (
    <Screen top>
      <T size={26} bold>Pratik</T>
      {items.map((it) => (
        <Card key={it.title} label={it.title} onPress={it.go}>
          <T size={18} bold>{it.title}</T>
          <T muted size={14}>{it.sub}</T>
        </Card>
      ))}
    </Screen>
  );
}
