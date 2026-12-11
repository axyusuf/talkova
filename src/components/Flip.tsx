import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { pop } from '@/theme';
import { T } from './ui';

/** Dokununca 3 boyutlu dönen kelime kartı. */
export function Flip({ front, back, flipped, onPress, color }: { front: string; back: string; flipped: boolean; onPress: () => void; color: number }) {
  const turn = useSharedValue(0);
  useEffect(() => {
    turn.set(withSpring(flipped ? 1 : 0, { damping: 16, stiffness: 120 }));
  }, [flipped, turn]);
  const frontStyle = useAnimatedStyle(() => ({ opacity: turn.value < 0.5 ? 1 : 0, transform: [{ perspective: 900 }, { rotateY: `${turn.value * 180}deg` }] }));
  const backStyle = useAnimatedStyle(() => ({ opacity: turn.value >= 0.5 ? 1 : 0, transform: [{ perspective: 900 }, { rotateY: `${turn.value * 180 - 180}deg` }] }));

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Kartı çevir" onPress={onPress} style={{ height: 240 }}>
      <Animated.View style={[StyleSheet.absoluteFill, frontStyle]}>
        <Face colors={pop(color)} big={front} small="Anlamı için dokun" />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, backStyle]}>
        <Face colors={pop(color + 2)} big={back} small={front} />
      </Animated.View>
    </Pressable>
  );
}

function Face({ colors, big, small }: { colors: readonly [string, string]; big: string; small: string }) {
  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, borderRadius: 28, padding: 20, justifyContent: 'center' }}>
      <View style={{ gap: 8 }}>
        <T size={34} bold center color="#FFFFFF">{big}</T>
        <T center color="#FFFFFF">{small}</T>
      </View>
    </LinearGradient>
  );
}
