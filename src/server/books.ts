import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { parseBook, type ParsedBook } from '@/lib/bookText';

const DIR = path.join(process.cwd(), '.cache', 'books');
const memory = new Map<number, ParsedBook>();

/** Kitap indirilir; diske yazılabiliyorsa saklanır, yayın sunucusunda bellekte tutulur. */
export async function loadBook(id: number): Promise<ParsedBook> {
  const cached = memory.get(id);
  if (cached) return cached;
  const file = path.join(DIR, `${id}.txt`);
  let raw = await readFile(file, 'utf8').catch(() => '');
  if (!raw) {
    const res = await fetch(`https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`, { signal: AbortSignal.timeout(60_000) });
    if (!res.ok) throw new Error(`Gutenberg HTTP ${res.status}`);
    raw = await res.text();
    await mkdir(DIR, { recursive: true })
      .then(() => writeFile(file, raw, 'utf8'))
      .catch(() => {});
  }
  const book = parseBook(raw);
  if (!book.sentences.length) throw new Error('metin ayrıştırılamadı');
  memory.set(id, book);
  return book;
}
