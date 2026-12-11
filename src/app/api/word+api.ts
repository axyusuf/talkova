import { candidates } from '@/lib/lemma';
import { loadDict } from '@/server/dict';
import { limited } from '@/server/limit';

/** Laptoptaki sözlükten kelime anlamı; AI hakkı harcamaz. */
export async function GET(request: Request) {
  const stop = limited(120);
  if (stop) return stop;
  const raw = (new URL(request.url).searchParams.get('w') ?? '').slice(0, 60);
  try {
    const words = await loadDict();
    const found = candidates(raw).find((c) => Object.hasOwn(words, c));
    return Response.json({ word: found ?? candidates(raw)[0] ?? raw, meanings: found ? words[found] : [] });
  } catch (e) {
    console.error('[word]', e);
    return Response.json({ error: 'Sözlük kurulu değil' }, { status: 503 });
  }
}
