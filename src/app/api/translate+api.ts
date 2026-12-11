import { z } from 'zod';

import { aiError, askJson, hasKey } from '@/server/ai';
import { limited } from '@/server/limit';

const Body = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('check'), en: z.string().max(900), tr: z.string().max(900), before: z.string().max(900) }),
  z.object({ mode: z.literal('page'), sentences: z.array(z.string().max(900)).min(1).max(8) }),
]);
const Check = z.object({
  score: z.coerce.number().min(0).max(100),
  translation: z.string().min(1),
  explanation: z.string().min(1),
  words: z.array(z.object({ en: z.string(), tr: z.string() })).catch([]),
});
const Page = z.object({ translations: z.array(z.string()) });

// Türkçesi daha güçlü model önce denenir.
const TURKISH = ['google/gemma-4-31b-it:free'];

export async function POST(request: Request) {
  const stop = limited();
  if (stop) return stop;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: 'Geçersiz istek' }, { status: 400 });
  if (!hasKey()) return Response.json({ error: 'no_key' }, { status: 503 });
  const data = body.data;
  try {
    if (data.mode === 'check') {
      const system =
        'You help a Turkish student translate an English book into Turkish. Judge the meaning, not the exact wording. ' +
        'Answer with JSON only: {"score":0-100,"translation":"natural Turkish translation of the sentence",' +
        '"explanation":"in Turkish: what the student got wrong and why (word meaning, tense, grammar); if correct, one useful note",' +
        '"words":[{"en":"hard word or phrase from the sentence","tr":"Turkish"}]}. At most 4 words.';
      const out = await askJson(
        [
          { role: 'system', content: system },
          { role: 'user', content: JSON.stringify({ previousSentence: data.before, sentence: data.en, studentTranslation: data.tr }) },
        ],
        (v) => {
          const r = Check.safeParse(v);
          return r.success ? r.data : null;
        },
        900,
        TURKISH,
      );
      return Response.json(out);
    }
    const out = await askJson(
      [
        { role: 'system', content: 'Translate each English sentence from a book into natural Turkish. Answer with JSON only: {"translations":["..."]} with the same count and order.' },
        { role: 'user', content: JSON.stringify(data.sentences) },
      ],
      (v) => {
        const r = Page.safeParse(v);
        return r.success && r.data.translations.length === data.sentences.length ? r.data : null;
      },
      2500,
      TURKISH,
    );
    return Response.json(out);
  } catch (e) {
    console.error('[translate]', e);
    return Response.json({ error: aiError(e) }, { status: 502 });
  }
}
