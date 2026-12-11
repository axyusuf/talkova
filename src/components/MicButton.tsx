import { LinearGradient } from 'expo-linear-gradient';
import { Mic, Square } from 'lucide-react-native';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { BRAND, useTheme } from '@/theme';
import { Bouncy, T } from './ui';

export function MicButton({ state, error, onPress }: { state: 'idle' | 'recording' | 'busy'; error?: string; onPress: () => void }) {
  const t = useTheme();
  const label = state === 'recording' ? 'Bitirmek için dokun' : state === 'busy' ? 'Dinliyorum…' : 'Konuşmak için dokun';
  const recording = state === 'recording';
  return (
    <View style={{ alignItems: 'center', gap: 4 }}>
      <View style={{ width: 112, height: 112, alignItems: 'center', justifyContent: 'center' }}>
        {/* Kayıtta hızlı, beklerken yavaş yayılan nabız halkaları */}
        <Pulse color={recording ? t.bad : t.accent} seconds={recording ? 0.9 : 2.4} delay={0} />
        <Pulse color={recording ? t.bad : t.accent} seconds={recording ? 0.9 : 2.4} delay={0.5} />
        <Bouncy label={label} disabled={state === 'busy'} onPress={onPress}>
          <LinearGradient colors={recording ? ['#C2255C', '#FF5D8F'] : BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={{ width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' }}>
            {state === 'busy' ? <ActivityIndicator color="#FFFFFF" /> : recording ? <Square color="#FFFFFF" size={26} /> : <Mic color="#FFFFFF" size={34} />}
          </LinearGradient>
        </Bouncy>
      </View>
      <T size={13} muted={!error} color={error ? t.accent : undefined}>{error || label}</T>
    </View>
  );
}

function Pulse({ color, seconds, delay }: { color: string; seconds: number; delay: number }) {
  const still = useReducedMotion();
  const p = useSharedValue(delay);
  useEffect(() => {
    if (still) return;
    p.set(delay);
    p.set(withRepeat(withTiming(delay + 1, { duration: seconds * 1000 }), -1));
    return () => cancelAnimation(p);
  }, [delay, p, seconds, still]);
  const style = useAnimatedStyle(() => {
    const k = p.value % 1;
    return { opacity: still ? 0 : 0.35 * (1 - k), transform: [{ scale: 1 + k * 0.5 }] };
  });
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: 76, height: 76, borderRadius: 38, backgroundColor: color }, style]} />;
}
