import { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

/** Arka planda yavaşça süzülen renk bulutları. */
export function Aurora() {
  const { width, height } = useWindowDimensions();
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Blob color="#8B5CF6" size={width * 1.1} x={-width * 0.45} y={-80} dx={70} dy={60} seconds={11} />
      <Blob color="#FF5D8F" size={width * 0.9} x={width * 0.45} y={height * 0.28} dx={-60} dy={80} seconds={14} />
      <Blob color="#22B8F0" size={width} x={-width * 0.3} y={height * 0.6} dx={90} dy={-50} seconds={17} />
    </View>
  );
}

function Blob({ color, size, x, y, dx, dy, seconds }: { color: string; size: number; x: number; y: number; dx: number; dy: number; seconds: number }) {
  const still = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (!still) t.set(withRepeat(withTiming(1, { duration: seconds * 1000 }), -1, true));
  }, [seconds, still, t]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: t.value * dx }, { translateY: t.value * dy }, { scale: 1 + t.value * 0.15 }] }));
  const id = `blob${color.slice(1)}`;
  return (
    <Animated.View style={[{ position: 'absolute', left: x, top: y, width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={0.28} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}
