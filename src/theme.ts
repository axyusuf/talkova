// Görsel kimlik: kahvehane masası. Koyu yeşil çuha, fildişi taşlar, taşların dört rengi.
// Tek görünüm vardır; telefonun açık/koyu ayarı masayı değiştirmez.
const table = {
  // çuha (zemin) ve üstüne doğrudan yazılanlar
  bg: '#17493C', onBg: '#FBF6E9', onBgMuted: '#B5CDBF', alert: '#FFC2B0',
  // fildişi taş (kartlar) ve üstüne yazılanlar
  card: '#FBF6E9', edge: '#C6B48A', line: '#E2D6B5', ink: '#1D1B16', muted: '#6B6455', soft: '#F1E7CC',
  accent: '#C23319', accentInk: '#FFF8E8', amber: '#F2A81D',
  good: '#1D6E40', goodSoft: '#DCEBD3', bad: '#A82A12', badSoft: '#F6DBD0', warn: '#7A5000', warnSoft: '#FBE9B8',
};

export type Theme = typeof table;
export const useTheme = (): Theme => table;

const flat = (color: string) => [color, color] as const;

/** Ana renk (düz). */
export const BRAND = flat('#C23319');

/** Taş renkleri: kırmızı, mavi, siyah, kehribar (üzerine açık yazı gelir). */
export const POPS = [flat('#C23319'), flat('#1F4E8C'), flat('#26231D'), flat('#9C6204')] as const;

export const pop = (n: number) => POPS[Math.abs(n) % POPS.length];

export const FONT = {
  body: 'Rubik_400Regular',
  strong: 'Rubik_700Bold',
  display: 'AlfaSlabOne_400Regular',
};
