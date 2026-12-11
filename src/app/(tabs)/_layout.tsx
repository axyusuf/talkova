import { Tabs } from 'expo-router/tabs';
import { ChartColumn, Home, Layers, MessageCircle, Settings } from 'lucide-react-native';

import { useTheme } from '@/theme';

const TABS = [
  { name: 'index', title: 'Ana', Icon: Home },
  { name: 'talk', title: 'Konuş', Icon: MessageCircle },
  { name: 'words', title: 'Pratik', Icon: Layers },
  { name: 'progress', title: 'İlerleme', Icon: ChartColumn },
  { name: 'profile', title: 'Ayarlar', Icon: Settings },
] as const;

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: t.accent, tabBarInactiveTintColor: t.muted, tabBarLabelStyle: { fontSize: 11, lineHeight: 16 }, tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line } }}>
      {TABS.map(({ name, title, Icon }) => (
        <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color }) => <Icon color={color as string} size={22} /> }} />
      ))}
    </Tabs>
  );
}
