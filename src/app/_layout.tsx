import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { PlusJakartaSans_400Regular, PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useStore } from '@/store';
import { FONT, useTheme } from '@/theme';

export default function RootLayout() {
  const t = useTheme();
  const onboarded = useStore((s) => s.onboarded);
  const [ready, setReady] = useState(false);
  const [fonts, fontError] = useFonts({ BricolageGrotesque_800ExtraBold, PlusJakartaSans_400Regular, PlusJakartaSans_700Bold });
  useEffect(() => {
    // Kayıtlı veri yüklenmeden yönlendirme yapma.
    const off = useStore.persist.onFinishHydration(() => setReady(true));
    void Promise.resolve(useStore.persist.rehydrate()).then(() => setReady(true));
    return off;
  }, []);
  if (!ready || (!fonts && !fontError)) return <View style={{ flex: 1, backgroundColor: t.bg }} />;
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: t.bg }, headerTintColor: t.ink, headerTitleStyle: { fontFamily: FONT.display }, headerShadowVisible: false, contentStyle: { backgroundColor: t.bg }, headerBackTitle: 'Geri' }}>
        <Stack.Protected guard={onboarded}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="chat/[id]" options={{ title: 'Sohbet' }} />
          <Stack.Screen name="unit/[id]" options={{ title: 'Ders' }} />
          <Stack.Screen name="pronunciation" options={{ title: 'Telaffuz' }} />
          <Stack.Screen name="cards" options={{ title: 'Kartlar' }} />
          <Stack.Screen name="reading" options={{ title: 'Okuma' }} />
          <Stack.Screen name="books" options={{ title: 'Kitaplar' }} />
          <Stack.Screen name="packs" options={{ title: 'Paketler' }} />
          <Stack.Screen name="practice" options={{ title: 'Pratik' }} />
          <Stack.Screen name="book/[id]" options={{ title: 'Birlikte çeviri' }} />
        </Stack.Protected>
        <Stack.Protected guard={!onboarded}>
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </SafeAreaProvider>
  );
}
