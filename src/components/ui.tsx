import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FONT, useTheme } from '@/theme';
import { Space } from './Space';

/** Yazı, çuhanın üstünde mi yoksa fildişi bir taşın üstünde mi? Renk buna göre seçilir. */
const OnCard = createContext(false);
export const Surface = ({ children }: { children: ReactNode }) => <OnCard.Provider value>{children}</OnCard.Provider>;

export function T({ children, size = 16, bold, muted, color, style, center }: {
  children: ReactNode; size?: number; bold?: boolean; muted?: boolean; color?: string; center?: boolean; style?: StyleProp<TextStyle>;
}) {
  const t = useTheme();
  const onCard = useContext(OnCard);
  const ink = onCard ? (muted ? t.muted : t.ink) : muted ? t.onBgMuted : t.onBg;
  const display = bold && size >= 20;
  const font = display ? FONT.display : bold ? FONT.strong : FONT.body;
  if (display) size = Math.round(size * 0.86);
  return (
    <Text style={[{ color: color ?? ink, fontSize: size, lineHeight: size * (display ? 1.35 : 1.45), fontFamily: font, textAlign: center ? 'center' : undefined }, style]}>
      {children}
    </Text>
  );
}

export function Screen({ children, scroll = true, top, overlay }: { children: ReactNode; scroll?: boolean; top?: boolean; overlay?: ReactNode }) {
  const t = useTheme();
  const edges = top ? (['top', 'left', 'right'] as const) : (['left', 'right', 'bottom'] as const);
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: t.bg }}>
      <Space />
      <View style={{ flex: 1 }}>
        {scroll ? (
          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        ) : (
          <View style={[styles.body, { flex: 1 }]}>{children}</View>
        )}
        {overlay}
      </View>
    </SafeAreaView>
  );
}

/** Basınca masaya oturan taş: hafifçe aşağı iner. */
export function Bouncy({ children, onPress, disabled, style, label, selected }: {
  children: ReactNode; onPress?: () => void; disabled?: boolean; style?: StyleProp<ViewStyle>; label?: string; selected?: boolean;
}) {
  const down = useSharedValue(0);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateY: down.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected }}
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => down.set(withTiming(3, { duration: 60 }))}
        onPressOut={() => down.set(withSpring(0, { damping: 12, stiffness: 320 }))}
        style={style}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

export function Card({ children, onPress, style, label }: { children: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; label?: string }) {
  const t = useTheme();
  const base = [styles.card, { backgroundColor: t.card, borderBottomColor: t.edge }, style];
  const inner = <Surface>{children}</Surface>;
  if (!onPress) return <View style={base}>{inner}</View>;
  return <Bouncy label={label} onPress={onPress} style={base}>{inner}</Bouncy>;
}

export function Button({ title, onPress, kind = 'primary', disabled }: { title: string; onPress: () => void; kind?: 'primary' | 'ghost'; disabled?: boolean }) {
  const t = useTheme();
  const primary = kind === 'primary';
  return (
    <Bouncy disabled={disabled} onPress={onPress}
      style={[styles.button, { backgroundColor: primary ? t.accent : t.card, borderBottomColor: primary ? '#B87410' : t.edge, opacity: disabled ? 0.45 : 1 }]}>
      <T bold color={primary ? t.accentInk : t.ink}>{title}</T>
    </Bouncy>
  );
}

export function Chip({ label, onPress, selected, tone, disabled }: { label: string; onPress?: () => void; selected?: boolean; tone?: 'good' | 'bad' | 'warn'; disabled?: boolean }) {
  const t = useTheme();
  const bg = tone === 'good' ? t.goodSoft : tone === 'bad' ? t.badSoft : tone === 'warn' ? t.warnSoft : selected ? t.amber : t.card;
  const fg = tone === 'good' ? t.good : tone === 'bad' ? t.bad : tone === 'warn' ? t.warn : selected ? t.accentInk : t.ink;
  return (
    <Bouncy label={label} selected={selected} disabled={!onPress || disabled} onPress={onPress}
      style={[styles.chip, { backgroundColor: bg, borderBottomColor: tone ? fg : selected ? '#B87410' : t.edge }]}>
      <T size={16} color={fg} bold={selected || !!tone}>{label}</T>
    </Bouncy>
  );
}

export function Bar({ value, colors }: { value: number; colors?: readonly [string, ...string[]] }) {
  const t = useTheme();
  const target = Math.round(Math.min(1, Math.max(0, value)) * 100);
  const width = useSharedValue(0);
  useEffect(() => {
    width.set(withTiming(target, { duration: 500 }));
  }, [target, width]);
  const animated = useAnimatedStyle(() => ({ width: `${width.value}%` }));
  return (
    <View style={{ height: 10, borderRadius: 3, backgroundColor: t.line, overflow: 'hidden' }}>
      <Animated.View style={[{ height: 10, backgroundColor: colors?.[0] ?? t.amber }, animated]} />
    </View>
  );
}

export const Row = ({ children, wrap, style }: { children: ReactNode; wrap?: boolean; style?: StyleProp<ViewStyle> }) => (
  <View style={[styles.row, wrap && { flexWrap: 'wrap' }, style]}>{children}</View>
);

const styles = StyleSheet.create({
  body: { padding: 16, gap: 14, width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { borderRadius: 18, borderBottomWidth: 4, padding: 16, gap: 6 },
  button: { borderRadius: 26, borderBottomWidth: 4, paddingVertical: 13, paddingHorizontal: 18, alignItems: 'center' },
  chip: { borderRadius: 14, borderBottomWidth: 3, paddingVertical: 10, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
