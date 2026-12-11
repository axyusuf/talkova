import { View, type StyleProp, type ViewStyle } from 'react-native';

import { FONT, pop, useTheme } from '@/theme';
import { Surface, T } from './ui';

/** Uygulamanın imzası: üzerinde harf olan fildişi taş. */
export function Tile({ letter, color = 0, size = 44, style }: { letter: string; color?: number; size?: number; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <View style={[{ width: size, height: size * 1.22, borderRadius: size * 0.16, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderBottomWidth: Math.max(3, size * 0.09), borderBottomColor: t.edge, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Surface>
        <T size={size * 0.56} color={pop(color)[0]} style={{ fontFamily: FONT.display }}>{letter}</T>
      </Surface>
      <View style={{ width: size * 0.16, height: size * 0.16, borderRadius: size, borderWidth: 1.5, borderColor: pop(color)[0] }} />
    </View>
  );
}

/** Bir kelimeyi taş dizisi olarak yazar. */
export function TileWord({ word, size = 36 }: { word: string; size?: number }) {
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={word} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
      {word.toLocaleUpperCase('tr').split('').map((letter, i) => <Tile key={i} letter={letter} color={i} size={size} />)}
    </View>
  );
}
