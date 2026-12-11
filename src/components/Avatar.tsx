import { useEffect } from 'react';
import Animated, { cancelAnimation, useAnimatedProps, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import type { Tutor } from '@/data/content';

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

/** Özgün, basit vektör öğretmen yüzü; konuşurken ağzı hareket eder. */
export function Avatar({ tutor, size = 96, speaking = false }: { tutor: Tutor; size?: number; speaking?: boolean }) {
  const mouth = useSharedValue(2);
  useEffect(() => {
    cancelAnimation(mouth);
    mouth.set(speaking ? withRepeat(withSequence(withTiming(8, { duration: 140 }), withTiming(2, { duration: 160 })), -1) : withTiming(2));
  }, [speaking, mouth]);
  const props = useAnimatedProps(() => ({ ry: mouth.get() }));
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx="50" cy="50" r="50" fill={tutor.shirt} opacity={0.18} />
      <Path d="M18 100 Q22 76 50 76 Q78 76 82 100 Z" fill={tutor.shirt} />
      <Path d="M22 46 Q20 12 50 12 Q80 12 78 46 L78 62 L68 62 L68 40 L32 40 L32 62 L22 62 Z" fill={tutor.hair} />
      <Ellipse cx="50" cy="48" rx="23" ry="27" fill={tutor.skin} />
      <Path d="M27 42 Q30 20 52 21 Q72 22 73 40 Q58 36 50 28 Q42 40 27 42 Z" fill={tutor.hair} />
      <Circle cx="41" cy="47" r="3" fill="#23202B" />
      <Circle cx="59" cy="47" r="3" fill="#23202B" />
      <AnimatedEllipse cx="50" cy="62" rx="8" fill="#7A2E2A" animatedProps={props} />
    </Svg>
  );
}
