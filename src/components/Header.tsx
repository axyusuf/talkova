import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { BRAND } from '@/theme';
import { T } from './ui';

/** Sayfa başlığı bir konuşma balonudur: sol alt köşesi "kuyruk". */
export function Header({ title, subtitle, right, children, colors = BRAND }: {
  title: string; subtitle?: string; right?: ReactNode; children?: ReactNode; colors?: readonly [string, string, ...string[]];
}) {
  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 30, borderBottomLeftRadius: 6, padding: 20, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <T size={28} bold color="#FFFFFF">{title}</T>
          {!!subtitle && <T size={15} color="#FFFFFF">{subtitle}</T>}
        </View>
        {right}
      </View>
      {children}
    </LinearGradient>
  );
}
