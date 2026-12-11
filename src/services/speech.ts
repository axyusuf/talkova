import { setAudioModeAsync } from 'expo-audio';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

import type { Tutor } from '@/data/content';

export async function speak(text: string, tutor: Tutor, opts: { slow?: boolean; onStart?: () => void; onEnd?: () => void } = {}) {
  await Speech.stop();
  if (Platform.OS !== 'web') await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
  Speech.speak(text, {
    language: tutor.language,
    pitch: tutor.pitch,
    rate: opts.slow ? 0.6 : tutor.rate,
    onStart: opts.onStart,
    onDone: opts.onEnd,
    onStopped: opts.onEnd,
    onError: opts.onEnd,
  });
}

export const stopSpeaking = () => void Speech.stop();
