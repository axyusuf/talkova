import { Alert, Platform } from 'react-native';

import { useStore } from '@/store';

export const CONSENT_TEXT =
  'Sohbet mesajların, yazdıkların ve ses kayıtların, cevap üretmek ve konuşmanı metne çevirmek için üçüncü taraf yapay zeka servislerine (OpenRouter ve model sağlayıcıları, Groq) gönderilir. Kişisel veya gizli bilgi paylaşma.';

/** İlk yapay zeka isteğinden önce açık onay alır (App Store 5.1.2). */
export function ensureAiConsent(): Promise<boolean> {
  if (useStore.getState().aiConsent) return Promise.resolve(true);
  const accept = (ok: boolean) => {
    if (ok) useStore.setState({ aiConsent: true });
    return ok;
  };
  if (Platform.OS === 'web') return Promise.resolve(accept(window.confirm(CONSENT_TEXT)));
  return new Promise((resolve) =>
    Alert.alert(
      'Yapay zeka onayı',
      CONSENT_TEXT,
      [
        { text: 'Vazgeç', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Kabul ediyorum', onPress: () => resolve(accept(true)) },
      ],
      { cancelable: false },
    ),
  );
}
