import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { File } from 'expo-file-system';
import * as Speech from 'expo-speech';
import { useState } from 'react';
import { Platform } from 'react-native';

import { post } from './api';

export type Heard = { text: string; words: { w: string; p: number }[] };

async function toBase64(uri: string): Promise<{ audio: string; ext: string }> {
  if (Platform.OS === 'web') {
    const blob = await (await fetch(uri)).blob();
    const url = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
    return { audio: url.slice(url.indexOf(',') + 1), ext: 'webm' };
  }
  const ext = uri.split('.').pop()?.toLowerCase() ?? 'm4a';
  return { audio: await new File(uri).base64(), ext };
}

/** Dokun-başlat / dokun-bitir kayıt; bitince sunucuda metne çevrilir. */
export function useVoice(onHeard: (h: Heard) => void) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [state, setState] = useState<'idle' | 'recording' | 'busy'>('idle');
  const [error, setError] = useState('');

  async function toggle() {
    setError('');
    try {
      if (state === 'idle') {
        const permission = await AudioModule.requestRecordingPermissionsAsync();
        if (!permission.granted) return setError('Mikrofon izni verilmedi');
        await Speech.stop();
        if (Platform.OS !== 'web') await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
        await recorder.prepareToRecordAsync();
        recorder.record();
        setState('recording');
      } else if (state === 'recording') {
        setState('busy');
        await recorder.stop();
        if (!recorder.uri) throw new Error('Kayıt alınamadı');
        const heard = await post<Heard>('/api/stt', await toBase64(recorder.uri));
        setState('idle');
        if (heard.text) onHeard(heard);
        else setError('Seni duyamadım, tekrar dene');
      }
    } catch (e) {
      setState('idle');
      setError(e instanceof Error ? e.message : 'Kayıt hatası');
    }
  }
  return { state, error, toggle };
}
