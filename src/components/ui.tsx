import { LinearGradient } from 'expo-linear-gradient';
import { Children, createContext, useContext, useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { interpolate, useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BRAND, FONT, useTheme } from '@/theme';
import { Aurora } from './Aurora';

export function T({ children, size = 16, bold, muted, color, style, center }: {
  children: ReactNode; size?: number; bold?: boolean; muted?: boolean; color?: string; center?: boolean; style?: StyleProp<TextStyle>;
}) {
  const t = useTheme();
  const font = bold ? (size >= 20 ? FONT.display : FONT.strong) : FONT.body;
  return (
    <Text style={[{ color: color ?? (muted ? t.muted : t.ink), fontSize: size, lineHeight: size * 1.4, fontFamily: font, textAlign: center ? 'center' : undefined }, style]}>
      {children}
    </Text>
  );
}

const ScrollContext = createContext<SharedValue<number> | null>(null);

/** `bar`: kaydırınca üstte beliren çubuk. `overlay`: ekranın üstüne binen süs (konfeti). */
export function Screen({ children, scroll = true, top, bar, overlay }: { children: ReactNode; scroll?: boolean; top?: boolean; bar?: ReactNode; overlay?: ReactNode }) {
  const t = useTheme();
  const edges = top ? (['top', 'left', 'right'] as const) : (['left', 'right', 'bottom'] as const);
  const scrollY = useSharedValue(0);
  const viewport = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });
  const barStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [120, 190], [0, 1], 'clamp'),
    transform: [{ translateY: interpolate(scrollY.value, [120, 190], [-16, 0], 'clamp') }],
  }));
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: t.bg }}>
      <Aurora />
      <View style={{ flex: 1 }}>
        {scroll ? (
          <ScrollContext.Provider value={scrollY}>
            <Animated.ScrollView
              onScroll={onScroll}
              scrollEventThrottle={16}
              onLayout={(e) => viewport.set(e.nativeEvent.layout.height)}
              contentContainerStyle={styles.body}
              keyboardShouldPersistTaps="handled">
              {Children.toArray(children).map((child, i) => (
                <Reveal key={(child as { key?: string }).key ?? i} index={i} scrollY={scrollY} viewport={viewport}>
                  {child}
                </Reveal>
              ))}
            </Animated.ScrollView>
          </ScrollContext.Provider>
        ) : (
          <View style={[styles.body, { flex: 1 }]}>{children}</View>
        )}
        {bar && (
          <Animated.View pointerEvents="none" style={[styles.bar, { backgroundColor: t.card, borderColor: t.line }, barStyle]}>
            {bar}
          </Animated.View>
        )}
        {overlay}
      </View>
    </SafeAreaView>
  );
}

/** Web sitelerindeki gibi: bölüm, ekrana girdiği anda süzülerek belirir. */
function Reveal({ children, index, scrollY, viewport }: { children: ReactNode; index: number; scrollY: SharedValue<number>; viewport: SharedValue<number> }) {
  const y = useSharedValue(-1);
  const shown = useSharedValue(0);
  useAnimatedReaction(
    () => y.value >= 0 && viewport.value > 0 && y.value < scrollY.value + viewport.value - 24,
    (visible) => {
      if (visible && shown.value === 0) shown.set(withDelay(index < 8 ? index * 60 : 0, withTiming(1, { duration: 420 })));
    },
  );
  const style = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: (1 - shown.value) * 34 }, { scale: 0.96 + shown.value * 0.04 }],
  }));
  return (
    <Animated.View style={[{ gap: 14 }, style]} onLayout={(e) => y.set(e.nativeEvent.layout.y)}>
      {children}
    </Animated.View>
  );
}

/** Kaydırırken arkadan daha yavaş gelen derinlik etkisi. */
export function Parallax({ children }: { children: ReactNode }) {
  const scrollY = useContext(ScrollContext);
  const style = useAnimatedStyle(() => {
    const v = Math.max(0, scrollY?.value ?? 0);
    return { opacity: interpolate(v, [0, 320], [1, 0.25], 'clamp'), transform: [{ translateY: v * 0.35 }, { scale: interpolate(v, [0, 320], [1, 0.9], 'clamp') }] };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** Basınca hafifçe küçülüp yaylanan dokunma alanı. */
export function Bouncy({ children, onPress, disabled, style, label, selected }: {
  children: ReactNode; onPress?: () => void; disabled?: boolean; style?: StyleProp<ViewStyle>; label?: string; selected?: boolean;
}) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected }}
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => scale.set(withSpring(0.96, { damping: 14, stiffness: 400 }))}
        onPressOut={() => scale.set(withSpring(1, { damping: 9, stiffness: 260 }))}
        style={style}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

export function Card({ children, onPress, style, label }: { children: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; label?: string }) {
  const t = useTheme();
  const base = [styles.card, { backgroundColor: t.card, borderColor: t.line }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return <Bouncy label={label} onPress={onPress} style={base}>{children}</Bouncy>;
}

export function Button({ title, onPress, kind = 'primary', disabled }: { title: string; onPress: () => void; kind?: 'primary' | 'ghost'; disabled?: boolean }) {
  const t = useTheme();
  if (kind === 'ghost') {
    return (
      <Bouncy disabled={disabled} onPress={onPress} style={[styles.button, { backgroundColor: t.soft, opacity: disabled ? 0.4 : 1 }]}>
        <T bold color={t.ink}>{title}</T>
      </Bouncy>
    );
  }
  return (
    <Bouncy disabled={disabled} onPress={onPress} style={{ opacity: disabled ? 0.4 : 1 }}>
      <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.button}>
        <T bold color="#FFFFFF">{title}</T>
      </LinearGradient>
    </Bouncy>
  );
}

export function Chip({ label, onPress, selected, tone, disabled }: { label: string; onPress?: () => void; selected?: boolean; tone?: 'good' | 'bad' | 'warn'; disabled?: boolean }) {
  const t = useTheme();
  const bg = tone === 'good' ? t.goodSoft : tone === 'bad' ? t.badSoft : tone === 'warn' ? t.warnSoft : selected ? t.soft : t.card;
  const fg = tone === 'good' ? t.good : tone === 'bad' ? t.bad : tone === 'warn' ? t.warn : t.ink;
  const border = selected ? t.accent : tone ? fg : t.line;
  return (
    <Bouncy label={label} selected={selected} disabled={!onPress || disabled} onPress={onPress} style={[styles.chip, { backgroundColor: bg, borderColor: border }]}>
      <T size={15} color={fg} bold={selected || !!tone}>{label}</T>
    </Bouncy>
  );
}

export function Bar({ value, colors = BRAND }: { value: number; colors?: readonly [string, string, ...string[]] }) {
  const t = useTheme();
  const target = Math.round(Math.min(1, Math.max(0, value)) * 100);
  const width = useSharedValue(0);
  useEffect(() => {
    width.set(withTiming(target, { duration: 600 }));
  }, [target, width]);
  const animated = useAnimatedStyle(() => ({ width: `${width.value}%` }));
  return (
    <View style={{ height: 12, borderRadius: 6, backgroundColor: t.line, overflow: 'hidden' }}>
      <Animated.View style={[{ height: 12 }, animated]}>
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1, borderRadius: 6 }} />
      </Animated.View>
    </View>
  );
}

export const Row = ({ children, wrap, style }: { children: ReactNode; wrap?: boolean; style?: StyleProp<ViewStyle> }) => (
  <View style={[styles.row, wrap && { flexWrap: 'wrap' }, style]}>{children}</View>
);

const styles = StyleSheet.create({
  bar: { position: 'absolute', top: 6, left: 16, right: 16, borderWidth: 1, borderRadius: 18, paddingVertical: 10, paddingHorizontal: 16, boxShadow: '0px 8px 20px rgba(63, 38, 160, 0.18)' },
  body: { padding: 16, gap: 14, width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { borderWidth: 1, borderRadius: 22, padding: 16, gap: 6, boxShadow: '0px 6px 18px rgba(63, 38, 160, 0.10)' },
  button: { borderRadius: 18, paddingVertical: 15, paddingHorizontal: 18, alignItems: 'center' },
  chip: { borderWidth: 2, borderRadius: 14, paddingVertical: 9, paddingHorizontal: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
