import { type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

export function T({ children, size = 16, bold, muted, color, style, center }: {
  children: ReactNode; size?: number; bold?: boolean; muted?: boolean; color?: string; center?: boolean; style?: StyleProp<TextStyle>;
}) {
  const t = useTheme();
  return (
    <Text style={[{ color: color ?? (muted ? t.muted : t.ink), fontSize: size, lineHeight: size * 1.4, fontWeight: bold ? '700' : '400', textAlign: center ? 'center' : undefined }, style]}>
      {children}
    </Text>
  );
}

export function Screen({ children, scroll = true, top }: { children: ReactNode; scroll?: boolean; top?: boolean }) {
  const t = useTheme();
  const edges = top ? (['top', 'left', 'right'] as const) : (['left', 'right', 'bottom'] as const);
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: t.bg }}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      ) : (
        <View style={[styles.body, { flex: 1 }]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Card({ children, onPress, style, label }: { children: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; label?: string }) {
  const t = useTheme();
  const base = [styles.card, { backgroundColor: t.card, borderColor: t.line }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [base, pressed && { opacity: 0.7 }]}>
      {children}
    </Pressable>
  );
}

export function Button({ title, onPress, kind = 'primary', disabled }: { title: string; onPress: () => void; kind?: 'primary' | 'ghost'; disabled?: boolean }) {
  const t = useTheme();
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: primary ? t.accent : 'transparent', borderColor: primary ? t.accent : t.line, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 }]}>
      <T bold color={primary ? t.accentInk : t.ink}>{title}</T>
    </Pressable>
  );
}

export function Chip({ label, onPress, selected, tone, disabled }: { label: string; onPress?: () => void; selected?: boolean; tone?: 'good' | 'bad' | 'warn'; disabled?: boolean }) {
  const t = useTheme();
  const bg = tone === 'good' ? t.goodSoft : tone === 'bad' ? t.badSoft : tone === 'warn' ? t.warnSoft : selected ? t.soft : t.card;
  const fg = tone === 'good' ? t.good : tone === 'bad' ? t.bad : tone === 'warn' ? t.warn : t.ink;
  const border = selected ? t.accent : tone ? bg : t.line;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} disabled={!onPress || disabled} onPress={onPress} style={[styles.chip, { backgroundColor: bg, borderColor: border }]}>
      <T size={15} color={fg} bold={selected}>{label}</T>
    </Pressable>
  );
}

export function Bar({ value }: { value: number }) {
  const t = useTheme();
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: t.line, overflow: 'hidden' }}>
      <View style={{ height: 8, width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, backgroundColor: t.accent }} />
    </View>
  );
}

export const Row = ({ children, wrap, style }: { children: ReactNode; wrap?: boolean; style?: StyleProp<ViewStyle> }) => (
  <View style={[styles.row, wrap && { flexWrap: 'wrap' }, style]}>{children}</View>
);

const styles = StyleSheet.create({
  body: { padding: 16, gap: 12, width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 6 },
  button: { borderWidth: 1, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 18, alignItems: 'center' },
  chip: { borderWidth: 1.5, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
