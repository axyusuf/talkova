import { Mic, Square } from 'lucide-react-native';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { useTheme } from '@/theme';
import { T } from './ui';

export function MicButton({ state, error, onPress }: { state: 'idle' | 'recording' | 'busy'; error?: string; onPress: () => void }) {
  const t = useTheme();
  const label = state === 'recording' ? 'Bitirmek için dokun' : state === 'busy' ? 'Dinliyorum…' : 'Konuşmak için dokun';
  return (
    <View style={{ alignItems: 'center', gap: 4 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={state === 'busy'}
        onPress={onPress}
        style={{ width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', backgroundColor: state === 'recording' ? t.bad : t.accent, boxShadow: `0px 0px 0px 10px ${t.soft}`, margin: 10 }}>
        {state === 'busy' ? <ActivityIndicator color={t.accentInk} /> : state === 'recording' ? <Square color={t.accentInk} size={24} /> : <Mic color={t.accentInk} size={30} />}
      </Pressable>
      <T size={13} muted={!error} color={error ? t.bad : undefined}>{error || label}</T>
    </View>
  );
}
