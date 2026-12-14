import { z } from 'zod';

import { AI_READING } from '@/lib/cefr';
import { aiError, askJson, hasKey } from '@/server/ai';
import { limited } from '@/server/limit';

const Body = z.object({ level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']), topic: z.string().max(80) });
const Reply = z.object({
  title: z.string(),
  text: z.string().min(40),
  glossary: z.array(z.object({ en: z.string(), tr: z.string() })).catch([]),
  questions: z
    .array(z.object({ q: z.string(), options: z.array(z.string()).min(2), answer: z.number().int().min(0), why: z.string().catch('') }))
    .min(1),
});

export async function POST(request: Request) {
  const stop = limited();
  if (stop) return stop;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: 'Geçersiz istek' }, { status: 400 });
  if (!hasKey()) return Response.json({ error: 'no_key' }, { status: 503 });
  const system =
    'Write a short original reading text for an English learner. Answer with JSON only: ' +
    '{"title":"...","text":"80-140 words","glossary":[{"en":"word from text","tr":"Turkish"}],' +
    '"questions":[{"q":"...","options":["a","b","c"],"answer":0,"why":"one Turkish sentence explaining why that answer is correct"}]}. Give 3 questions and 8 glossary words.';
  try {
    const out = await askJson(
      [
        { role: 'system', content: system },
        { role: 'user', content: `CEFR level ${body.data.level}. ${AI_READING[body.data.level]} Topic: ${body.data.topic}` },
      ],
      (v) => {
        const r = Reply.safeParse(v);
        return r.success && r.data.questions.every((q) => q.answer < q.options.length) ? r.data : null;
      },
      2000,
    );
    return Response.json(out);
  } catch (e) {
    console.error('[reading]', e);
    return Response.json({ error: aiError(e) }, { status: 502 });
  }
}
