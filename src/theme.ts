import { useColorScheme } from 'react-native';

const light = {
  bg: '#F3F1FF', card: '#FFFFFF', line: '#E3DEFA', ink: '#1A1447', muted: '#625C8A',
  accent: '#5B3DF5', accentInk: '#FFFFFF', soft: '#E9E4FF', good: '#087A5B', goodSoft: '#D9F7EC',
  bad: '#C2255C', badSoft: '#FFE3EE', warn: '#8A5300', warnSoft: '#FFF0CC',
};
const dark: typeof light = {
  bg: '#120E2E', card: '#1D1845', line: '#332C66', ink: '#F4F2FF', muted: '#ABA5D6',
  accent: '#8F79FF', accentInk: '#FFFFFF', soft: '#2D2566', good: '#5BE3B6', goodSoft: '#103B33',
  bad: '#FF8FB3', badSoft: '#451B33', warn: '#FFCB5C', warnSoft: '#3D2E0C',
};

/** Ana geçiş rengi: mor → erguvan → mercan. */
export const BRAND = ['#5B3DF5', '#A63FE0', '#F2508B'] as const;

/** Üzerine beyaz yazı gelen canlı zeminler (kitap kapakları, kutucuklar). */
export const POPS = [
  ['#5B3DF5', '#8B5CF6'],
  ['#D92D6A', '#FF6B8B'],
  ['#067A63', '#10B38A'],
  ['#0668B3', '#1AA3E0'],
  ['#B4530A', '#E8890C'],
] as const;

export const pop = (n: number) => POPS[Math.abs(n) % POPS.length];

export const FONT = {
  body: 'PlusJakartaSans_400Regular',
  strong: 'PlusJakartaSans_700Bold',
  display: 'BricolageGrotesque_800ExtraBold',
};

export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
