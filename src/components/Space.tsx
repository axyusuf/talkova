import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

type Star = { x: number; y: number; r: number; o: number };

const stars = (count: number, r: number, o: number): Star[] =>
  Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), r: r * (0.7 + Math.random() * 0.6), o: o * (0.6 + Math.random() * 0.4) }));

// Sabit yıldızlar: uzaktakiler küçük ve soluk, yakındakiler büyük ve parlak (derinlik hissi).
// Akış kaldırıldı (2026-12-14): okuma ekranlarında dikkat dağıtıyordu.
const FIELD = [...stars(45, 1.4, 0.55), ...stars(22, 2.2, 0.8), ...stars(9, 3.2, 1)];

/** Her ekranın arkasındaki sakin gökyüzü. */
export function Space() {
  const [twinkles] = useState(() => stars(5, 4, 1));
  const still = useReducedMotion();
  const { width, height } = useWindowDimensions();
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      {FIELD.map((s, i) => (
        <View key={i} style={{ position: 'absolute', left: s.x * width, top: s.y * height, width: s.r, height: s.r, borderRadius: s.r, opacity: s.o, backgroundColor: '#DCE6FF' }} />
      ))}
      {twinkles.map((s, i) => <Twinkle key={i} star={s} delay={i * 900} />)}
      {!still && <Comet />}
    </View>
  );
}

function Twinkle({ star, delay }: { star: Star; delay: number }) {
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const o = useSharedValue(0.25);
  useEffect(() => {
    if (!still) o.set(withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 1600 }), withTiming(0.2, { duration: 2600 })), -1)));
    return () => cancelAnimation(o);
  }, [still, delay, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value, transform: [{ scale: 0.6 + o.value * 0.7 }, { rotate: '45deg' }] }));
  return <Animated.View style={[{ position: 'absolute', left: star.x * width, top: star.y * height, width: star.r, height: star.r, backgroundColor: '#FFF3D1', borderRadius: 1 }, style]} />;
}

/** Seyrek geçen kayan yıldız (yaklaşık 25 saniyede bir). */
function Comet() {
  const { width, height } = useWindowDimensions();
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withRepeat(withSequence(withDelay(25000, withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) })), withTiming(0, { duration: 0 })), -1));
    return () => cancelAnimation(t);
  }, [t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value > 0 && t.value < 1 ? 1 - t.value : 0,
    transform: [{ translateX: width * 0.95 - t.value * width * 0.8 }, { translateY: height * 0.08 + t.value * height * 0.32 }, { rotate: '-28deg' }],
  }));
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, flexDirection: 'row', alignItems: 'center' }, style]}>
      <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: '#FFFFFF' }} />
      <View style={{ width: 70, height: 1.5, backgroundColor: 'rgba(220,230,255,0.55)' }} />
    </Animated.View>
  );
}
