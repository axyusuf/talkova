import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Float } from './Planet';
import { Bouncy, T } from './ui';

export type LaunchItem = { title: string; note: string; Icon: LucideIcon; colors: readonly [string, string]; go: () => void; wide?: boolean };

/** Her çalışma türü kendi renginde bir gezegen kartı; iki sütun, `wide` olan tüm satır. */
export function LaunchGrid({ items }: { items: LaunchItem[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {items.map(({ title, note, Icon, colors, go, wide }, i) => (
        <View key={title} style={{ width: wide ? '100%' : '47%', flexGrow: 1 }}>
          <Bouncy label={title} onPress={go}>
            <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={{ borderRadius: 24, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16, minHeight: wide ? 112 : 160, justifyContent: 'space-between', gap: 8, overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.28)' }}>
              {/* köşeden doğan gezegen ve halkası */}
              <View style={{ position: 'absolute', right: -28, top: -28, width: 104, height: 104, borderRadius: 52, backgroundColor: 'rgba(255,255,255,0.14)' }} />
              <View style={{ position: 'absolute', right: -44, top: 14, width: 140, height: 40, borderRadius: 70, borderWidth: 2, borderColor: 'rgba(255,255,255,0.22)', transform: [{ rotate: '-22deg' }] }} />
              <View style={{ alignSelf: 'flex-start' }}>
                <Float delay={i * 260}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255, 255, 255, 0.18)', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon color="#FFFFFF" size={20} strokeWidth={2.4} />
                  </View>
                </Float>
              </View>
              <View>
                <T size={wide ? 24 : 20} bold color="#FFFFFF">{title}</T>
                <T size={13} bold color="#FFF1C2">{note}</T>
              </View>
            </LinearGradient>
          </Bouncy>
        </View>
      ))}
    </View>
  );
}
