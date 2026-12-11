import { readFile } from 'node:fs/promises';
import path from 'node:path';

let dict: Promise<Record<string, string[]>> | null = null;

/** Laptoptaki İngilizce–Türkçe sözlük (scripts/build-dict.py üretir). */
export function loadDict() {
  dict ??= readFile(path.join(process.cwd(), '.cache', 'dict', 'eng-tur.json'), 'utf8')
    .then((text) => JSON.parse(text) as Record<string, string[]>)
    .catch((e) => {
      dict = null;
      throw e;
    });
  return dict;
}
