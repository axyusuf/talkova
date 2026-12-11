import { Star } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';


const COLORS = ['#FFB23E', '#5FE3A1', '#6FB6FF', '#FF8A75', '#FFFFFF'];

const makePieces = () =>
  Array.from({ length: 18 }, (_, i) => ({
    left: Math.random() * 0.92, delay: Math.random() * 600, duration: 1700 + Math.random() * 1100,
    spin: (Math.random() - 0.5) * 540, size: 12 + Math.random() * 14, color: COLORS[i % COLORS.length],
  }));

/** Başarıda bir kez yıldız yağmuru. */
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

function Piece({ left, delay, duration, spin, size, color }: ReturnType<typeof makePieces>[number]) {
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
      <Star size={size} color={color} fill={color} />
    </Animated.View>
  );
}
