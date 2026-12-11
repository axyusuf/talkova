import { useColorScheme } from 'react-native';

const light = {
  bg: '#FBF7F0', card: '#FFFFFF', line: '#E8DFD2', ink: '#1E2235', muted: '#6B6F82',
  accent: '#D9482B', accentInk: '#FFFFFF', soft: '#FCE9E3', good: '#1F7A4D', goodSoft: '#E2F3E9',
  bad: '#B3261E', badSoft: '#FBE7E5', warn: '#8A5A00', warnSoft: '#FCF0D2',
};
const dark: typeof light = {
  bg: '#12141F', card: '#1C1F2E', line: '#2E3246', ink: '#F4EFE6', muted: '#A2A6B8',
  accent: '#FF7A5C', accentInk: '#1B0D09', soft: '#3A2420', good: '#6FD39F', goodSoft: '#17301F',
  bad: '#FF9A92', badSoft: '#3A1D1B', warn: '#F2C265', warnSoft: '#35290F',
};

export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
