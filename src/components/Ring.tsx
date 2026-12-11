import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '@/theme';
import { T } from './ui';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const R = 58;
const LENGTH = 2 * Math.PI * R;

/** 0-100 puanı dolan halka olarak gösterir. */
export function Ring({ value, color }: { value: number; color: string }) {
  const t = useTheme();
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withTiming(value / 100, { duration: 900 }));
  }, [value, progress]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: LENGTH * (1 - progress.value) }));
  return (
    <View accessible accessibilityLabel={`Puan ${value}`} style={{ width: 140, height: 140, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={140} height={140} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={70} cy={70} r={R} stroke={t.line} strokeWidth={14} fill="none" />
        <AnimatedCircle cx={70} cy={70} r={R} stroke={color} strokeWidth={14} strokeLinecap="round" fill="none" strokeDasharray={`${LENGTH} ${LENGTH}`} animatedProps={animatedProps} />
      </Svg>
      <T size={38} bold color={color}>{value}</T>
    </View>
  );
}
