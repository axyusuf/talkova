import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

const HEIGHTS = [10, 20, 32, 18, 40, 26, 14, 34, 22, 44, 28, 16, 36, 20, 12];

/** Konuşan ses dalgası: uygulamanın imzası. */
export function Wave({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 48 }}>
      {HEIGHTS.map((h, i) => <Stick key={i} height={h} delay={i * 70} color={color} />)}
    </View>
  );
}

function Stick({ height, delay, color }: { height: number; delay: number; color: string }) {
  const still = useReducedMotion();
  const scale = useSharedValue(still ? 1 : 0.35);
  useEffect(() => {
    if (still) return;
    scale.set(withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 420 }), withTiming(0.35, { duration: 520 })), -1)));
  }, [delay, scale, still]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: scale.value }] }));
  return <Animated.View style={[{ width: 5, height, borderRadius: 3, backgroundColor: color }, style]} />;
}
