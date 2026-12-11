// Görsel kimlik: gece uçuşu. Lacivert uzay, akan yıldızlar, güneş sarısı ve gezegen renkleri.
// Tek görünüm vardır; telefonun açık/koyu ayarı uzayı değiştirmez.
const space = {
  // boşluk (zemin) ve üstüne doğrudan yazılanlar
  bg: '#060A1F', onBg: '#F1F4FF', onBgMuted: '#9DAAD4', alert: '#FF9C85',
  // istasyon paneli (kartlar) ve üstüne yazılanlar
  card: '#121A3D', edge: '#2C3A78', line: '#243064', ink: '#F1F4FF', muted: '#9DAAD4', soft: '#1B2552',
  accent: '#FFB23E', accentInk: '#1A1200', amber: '#FFB23E',
  good: '#5FE3A1', goodSoft: '#0F3B33', bad: '#FF8A75', badSoft: '#43182A', warn: '#FFD27A', warnSoft: '#3D2E12',
};

export type Theme = typeof space;
export const useTheme = (): Theme => space;

const flat = (color: string) => [color, color] as const;

/** Ana renk (düz). */
export const BRAND = flat('#FFB23E');

/** Gezegen renkleri: Mars, Neptün, Dünya, Satürn (üzerine beyaz yazı gelir). */
export const POPS = [flat('#C4492F'), flat('#2559C7'), flat('#0E7C74'), flat('#9A6410')] as const;

export const pop = (n: number) => POPS[Math.abs(n) % POPS.length];

/** Koyu zeminde okunan canlı yazı renkleri (kitap çevirisi). */
export const RAINBOW = ['#FFD166', '#5EE6FF', '#7CF29A', '#FF8FC7', '#C3A6FF', '#FF9F6E'] as const;
export const rainbow = (n: number) => RAINBOW[Math.abs(n) % RAINBOW.length];

/** Kitap kâğıdı üzerinde göze çarpan, okunaklı mürekkep renkleri. */
const INKS = ['#B3261E', '#1D4ED8', '#0F766E', '#9D174D', '#6D28D9', '#A24B00'] as const;
export const ink = (n: number) => INKS[Math.abs(n) % INKS.length];

export const FONT = {
  book: 'Literata_700Bold',
  bookItalic: 'Literata_500Medium_Italic',
  body: 'Rubik_400Regular',
  strong: 'Rubik_700Bold',
  display: 'Unbounded_700Bold',
};
