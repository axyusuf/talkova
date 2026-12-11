import { Tabs } from 'expo-router/tabs';
import { ChartColumn, Home, Layers, MessageCircle, Settings } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FONT, useTheme } from '@/theme';

const TABS = [
  { name: 'index', title: 'Ana', Icon: Home },
  { name: 'talk', title: 'Konuş', Icon: MessageCircle },
  { name: 'words', title: 'Pratik', Icon: Layers },
  { name: 'progress', title: 'İlerleme', Icon: ChartColumn },
  { name: 'profile', title: 'Ayarlar', Icon: Settings },
] as const;

export default function TabsLayout() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{ headerShown: false, animation: 'shift', tabBarActiveTintColor: t.accent, tabBarInactiveTintColor: t.muted, tabBarLabelStyle: { fontSize: 11, lineHeight: 16, fontFamily: FONT.strong }, tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line, height: 62 + insets.bottom, paddingTop: 4 } }}>
      {TABS.map(({ name, title, Icon }) => (
        <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color }) => <Icon color={color as string} size={22} /> }} />
      ))}
    </Tabs>
  );
}
