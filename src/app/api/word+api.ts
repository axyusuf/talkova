import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { candidates } from '@/lib/lemma';
import { limited } from '@/server/limit';

let dict: Promise<Record<string, string[]>> | null = null;

function load() {
  dict ??= readFile(path.join(process.cwd(), '.cache', 'dict', 'eng-tur.json'), 'utf8')
    .then((text) => JSON.parse(text) as Record<string, string[]>)
    .catch((e) => {
      dict = null;
      throw e;
    });
  return dict;
}

/** Laptoptaki sözlükten kelime anlamı; AI hakkı harcamaz. */
export async function GET(request: Request) {
  const stop = limited(120);
  if (stop) return stop;
  const raw = (new URL(request.url).searchParams.get('w') ?? '').slice(0, 60);
  try {
    const words = await load();
    const found = candidates(raw).find((c) => Object.hasOwn(words, c));
    return Response.json({ word: found ?? candidates(raw)[0] ?? raw, meanings: found ? words[found] : [] });
  } catch (e) {
    console.error('[word]', e);
    return Response.json({ error: 'Sözlük kurulu değil' }, { status: 503 });
  }
}
