import { router } from 'expo-router';

import { PlacementFlow } from '@/components/PlacementFlow';
import { Screen } from '@/components/ui';
import { useStore } from '@/store';

/** Ayarlar’dan seviye testini yeniden çözme. */
export default function PlacementScreen() {
  const setLevel = useStore((s) => s.setLevel);
  return (
    <Screen>
      <PlacementFlow cta="Seviyemi kaydet" onDone={(level, source) => { setLevel(level, source); router.back(); }} />
    </Screen>
  );
}
