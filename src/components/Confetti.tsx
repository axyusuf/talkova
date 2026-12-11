import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { Tile } from './Tile';

const LETTERS = 'KONUŞKANAFERİN';

const makePieces = () =>
  Array.from({ length: 18 }, (_, i) => ({
    left: Math.random() * 0.92, delay: Math.random() * 600, duration: 1700 + Math.random() * 1100,
    spin: (Math.random() - 0.5) * 540, letter: LETTERS[i % LETTERS.length], color: i,
  }));

/** Başarıda masaya bir kez harf taşı yağar. */
export function Confetti() {
  const still = useReducedMotion();
  const [pieces] = useState(makePieces);
  if (still) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => <Piece key={i} {...p} />)}
    </View>
  );
}

function Piece({ left, delay, duration, spin, letter, color }: ReturnType<typeof makePieces>[number]) {
  const { width, height } = useWindowDimensions();
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay(delay, withTiming(1, { duration, easing: Easing.in(Easing.quad) })));
  }, [delay, duration, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value > 0 && t.value < 1 ? 1 : 0,
    transform: [{ translateY: t.value * height }, { rotate: `${t.value * spin}deg` }],
  }));
  return (
    <Animated.View style={[{ position: 'absolute', top: -40, left: left * width }, style]}>
      <Tile letter={letter} color={color} size={24} />
    </Animated.View>
  );
}
