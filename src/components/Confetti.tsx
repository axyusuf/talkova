import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

const COLORS = ['#5B3DF5', '#FF5D8F', '#FFB627', '#12C99B', '#22B8F0'];

const makePieces = () =>
  Array.from({ length: 42 }, (_, i) => ({
    left: Math.random(), delay: Math.random() * 500, duration: 1800 + Math.random() * 1200,
    spin: 360 + Math.random() * 720, drift: (Math.random() - 0.5) * 120, color: COLORS[i % COLORS.length],
  }));

/** Ders bitince bir kez yağan konfeti. */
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

function Piece({ left, delay, duration, spin, drift, color }: ReturnType<typeof makePieces>[number]) {
  const { width, height } = useWindowDimensions();
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay(delay, withTiming(1, { duration, easing: Easing.in(Easing.quad) })));
  }, [delay, duration, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value > 0 && t.value < 1 ? 1 : 0,
    transform: [{ translateY: t.value * height }, { translateX: t.value * drift }, { rotate: `${t.value * spin}deg` }],
  }));
  return <Animated.View style={[{ position: 'absolute', top: -20, left: left * width, width: 9, height: 14, borderRadius: 2, backgroundColor: color }, style]} />;
}
