import type { ReactNode } from 'react';
import { View } from 'react-native';

import { useTheme } from '@/theme';
import { T } from './ui';

/** Kutusuz başlık: doğrudan çuhaya yazılır, altında taş renginde kısa bir çizgi. */
export function Header({ title, subtitle, right, children }: { title: string; subtitle?: string; right?: ReactNode; children?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: 8, paddingTop: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
        <View style={{ flex: 1, gap: 4 }}>
          <T size={title.length > 24 ? 24 : 32} bold>{title}</T>
          {!!subtitle && <T size={15} muted>{subtitle}</T>}
        </View>
        {right}
      </View>
      <View style={{ width: 56, height: 5, backgroundColor: t.amber, borderRadius: 2 }} />
      {children}
    </View>
  );
}
