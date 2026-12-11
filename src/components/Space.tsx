import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

type Star = { x: number; y: number; r: number; o: number };

const stars = (count: number, r: number, o: number): Star[] =>
  Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), r: r * (0.7 + Math.random() * 0.6), o: o * (0.6 + Math.random() * 0.4) }));

// Uzaktakiler küçük ve yavaş, yakındakiler büyük ve hızlı: derinlik hissi.
const LAYERS = [
  { seconds: 140, list: stars(45, 1.4, 0.55) },
  { seconds: 80, list: stars(22, 2.2, 0.8) },
  { seconds: 45, list: stars(9, 3.2, 1) },
];

/** Her ekranın arkasındaki hareketli gökyüzü. */
export function Space() {
  const [twinkles] = useState(() => stars(7, 4, 1));
  const still = useReducedMotion();
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      {LAYERS.map((layer, i) => <Drift key={i} {...layer} />)}
      {twinkles.map((s, i) => <Twinkle key={i} star={s} delay={i * 430} />)}
      {!still && <Comet />}
    </View>
  );
}

function Drift({ list, seconds }: { list: Star[]; seconds: number }) {
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (!still) t.set(withRepeat(withTiming(1, { duration: seconds * 1000, easing: Easing.linear }), -1));
    return () => cancelAnimation(t);
  }, [still, seconds, t]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: t.value * height }] }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      {/* İki kopya: biri ekrandan çıkarken diğeri yukarıdan gelir. */}
      {[0, -1].flatMap((copy) => list.map((s, i) => (
        <View key={`${copy}-${i}`} style={{ position: 'absolute', left: s.x * width, top: (s.y + copy) * height, width: s.r, height: s.r, borderRadius: s.r, opacity: s.o, backgroundColor: '#DCE6FF' }} />
      )))}
    </Animated.View>
  );
}

function Twinkle({ star, delay }: { star: Star; delay: number }) {
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const o = useSharedValue(0.25);
  useEffect(() => {
    if (!still) o.set(withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0.15, { duration: 1400 })), -1)));
    return () => cancelAnimation(o);
  }, [still, delay, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value, transform: [{ scale: 0.6 + o.value * 0.7 }, { rotate: '45deg' }] }));
  return <Animated.View style={[{ position: 'absolute', left: star.x * width, top: star.y * height, width: star.r, height: star.r, backgroundColor: '#FFF3D1', borderRadius: 1 }, style]} />;
}

/** Arada bir geçen kayan yıldız. */
function Comet() {
  const { width, height } = useWindowDimensions();
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withRepeat(withSequence(withDelay(5200, withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) })), withTiming(0, { duration: 0 })), -1));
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
