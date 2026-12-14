// İngilizce–Türkçe sözlük (FreeDict eng-tur, GPL-2.0+). scripts/build-dict.py üretir;
// yayın sunucusu proje dosyalarını okuyamadığı için pakete gömülüdür.
import data from './eng-tur.json';

export const loadDict = async () => data as unknown as Record<string, string[]>;
