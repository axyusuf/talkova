import { Header } from '@/components/Header';
import { PracticeSections } from '@/components/PracticeSections';
import { Screen } from '@/components/ui';

export default function PracticeScreen() {
  return (
    <Screen top>
      <Header title="Pratik" subtitle="Bugün hangi kasını çalıştırıyoruz?" />
      <PracticeSections />
    </Screen>
  );
}
