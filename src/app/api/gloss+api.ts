import { dictionary as sounds } from 'cmu-pronouncing-dictionary';

import { COMMON } from '@/lib/common';
import { candidates } from '@/lib/lemma';
import { okunus } from '@/lib/okunus';
import { loadDict } from '@/server/dict';
import { limited } from '@/server/limit';

const has = (o: object, k: string) => Object.hasOwn(o, k);

/** Bir sayfadaki kelimelerin kısa anlamı ve Türkçe okunuşu; AI hakkı harcamaz. */
export async function POST(request: Request) {
  const stop = limited(60);
  if (stop) return stop;
  const body = (await request.json().catch(() => null)) as { words?: unknown } | null;
  if (!Array.isArray(body?.words)) return Response.json({ error: 'Kelime listesi gerekli' }, { status: 400 });
  const dict = await loadDict().catch(() => null);
  const glosses: Record<string, { tr: string; noun: string; say: string }> = {};
  for (const raw of body.words.slice(0, 800)) {
    if (typeof raw !== 'string' || raw.length > 40) continue;
    const word = raw.toLowerCase().replace(/’/g, "'").replace(/^[^a-z]+|[^a-z]+$/g, '');
    if (!word) continue;
    const forms = candidates(raw);
    // Okunuş çekimli halin kendisinden, anlam sözlükteki kökten alınır.
    const sound = [word, ...forms].find((f) => has(sounds, f));
    const found = dict && forms.find((f) => has(dict, f));
    const tr = has(COMMON, word) ? COMMON[word] : found ? dict![found][0] : '';
    // Elle yazılmış anlam isim yerinde de geçerlidir.
    const noun = (!has(COMMON, word) && found && dict![found].find((m) => !/(mek|mak)$/.test(m))) || tr;
    glosses[raw] = { tr, noun, say: sound ? okunus(sounds[sound]) : '' };
  }
  return Response.json({ glosses });
}
