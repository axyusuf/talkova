import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { FONT, pop } from '@/theme';
import { T } from './ui';

/** Uygulamanın imzası: üzerinde harf olan küçük gezegen. */
export function Planet({ letter, color = 0, size = 44, ring }: { letter: string; color?: number; size?: number; ring?: boolean }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: pop(color)[0], alignItems: 'center', justifyContent: 'center' }}>
      {/* ışık alan yüz */}
      <View style={{ position: 'absolute', top: size * 0.08, left: size * 0.16, width: size * 0.32, height: size * 0.22, borderRadius: size, backgroundColor: 'rgba(255,255,255,0.22)' }} />
      <T size={size * 0.42} color="#FFFFFF" style={{ fontFamily: FONT.display }}>{letter}</T>
      {ring && <View style={{ position: 'absolute', width: size * 1.4, height: size * 0.38, borderRadius: size, borderWidth: 2, borderColor: 'rgba(255,214,150,0.85)', transform: [{ rotate: '-18deg' }] }} />}
    </View>
  );
}

/** İçindekini yerçekimsiz gibi süzdürür. */
export function Float({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const still = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    if (!still) y.set(withDelay(delay, withRepeat(withSequence(withTiming(-7, { duration: 1800, easing: ease }), withTiming(0, { duration: 1800, easing: ease })), -1)));
    return () => cancelAnimation(y);
  }, [still, delay, y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** Ortadakinin çevresinde dönen uydu. */
export function Orbit({ children, size }: { children: ReactNode; size: number }) {
  const still = useReducedMotion();
  const turn = useSharedValue(0);
  useEffect(() => {
    if (!still) turn.set(withRepeat(withTiming(360, { duration: 9000, easing: Easing.linear }), -1));
    return () => cancelAnimation(turn);
  }, [still, turn]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', width: size - 10, height: size - 10, borderRadius: size, borderWidth: 1, borderColor: 'rgba(157,170,212,0.45)' }} />
      <Animated.View style={[{ position: 'absolute', width: size, height: size, alignItems: 'center' }, style]}>
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#FFB23E' }} />
      </Animated.View>
      {children}
    </View>
  );
}

/** Bir kelimeyi gezegen dizisi olarak yazar; harfler sırayla süzülür. */
export function PlanetWord({ word, size = 36 }: { word: string; size?: number }) {
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={word} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, paddingTop: 8 }}>
      {word.toLocaleUpperCase('tr').split('').map((letter, i) => (
        <Float key={i} delay={i * 180}><Planet letter={letter} color={i} size={size} /></Float>
      ))}
    </View>
  );
}
