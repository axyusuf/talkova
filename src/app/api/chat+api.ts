import { z } from 'zod';

import { AI_GUIDE } from '@/lib/cefr';
import { aiError, askJson, hasKey } from '@/server/ai';
import { limited } from '@/server/limit';

const Body = z.object({
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
  tutor: z.object({ name: z.string().max(30), style: z.string().max(200) }),
  scenario: z.string().max(600),
  history: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(1000) })).max(30),
});

const Reply = z.object({
  reply: z.string().min(1),
  tr: z.string().catch(''),
  corrections: z
    .array(z.object({ wrong: z.string(), right: z.string(), why: z.string().catch('') }))
    .catch([]),
  newWords: z.array(z.object({ en: z.string(), tr: z.string() })).catch([]),
});

export async function POST(request: Request) {
  const stop = limited();
  if (stop) return stop;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: 'Geçersiz istek' }, { status: 400 });
  if (!hasKey()) return Response.json({ error: 'no_key' }, { status: 503 });
  const { level, tutor, scenario, history } = body.data;
  const system = [
    `You are ${tutor.name}, an English tutor for a Turkish learner at CEFR level ${level}. ${tutor.style}`,
    `Level guidance (${level}): ${AI_GUIDE[level]}`,
    `Scenario: ${scenario}`,
    'Stay in the scenario. Reply in natural spoken English suited to the level, at most 2 short sentences (shorter for low levels), and usually end with a question.',
    'Check ONLY the learner\'s last message for real grammar or word-choice mistakes (ignore punctuation and capitalisation, it comes from speech recognition).',
    'Answer with JSON only, no markdown:',
    '{"reply":"...","tr":"Turkish translation of reply","corrections":[{"wrong":"...","right":"...","why":"short explanation in Turkish"}],"newWords":[{"en":"...","tr":"..."}]}',
    'Every "why" value MUST be written in Turkish, never in English.',
    'corrections is [] if there is no mistake; follow the correction depth of the level guidance. newWords has at most 2 useful words from your reply, matched to the learner level.',
  ].join('\n');
  try {
    const out = await askJson([{ role: 'system', content: system }, ...history], (v) => {
      const r = Reply.safeParse(v);
      return r.success ? r.data : null;
    });
    return Response.json(out);
  } catch (e) {
    console.error('[chat]', e);
    return Response.json({ error: aiError(e) }, { status: 502 });
  }
}
