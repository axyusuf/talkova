import { z } from 'zod';

import { askJson, hasKey } from '@/server/ai';
import { limited } from '@/server/limit';

const Body = z.object({ tr: z.string().max(300), expected: z.string().max(300), answer: z.string().max(300) });
const Reply = z.object({ correct: z.boolean(), note: z.string().catch('') });

export async function POST(request: Request) {
  const stop = limited();
  if (stop) return stop;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: 'Geçersiz istek' }, { status: 400 });
  if (!hasKey()) return Response.json({ error: 'no_key' }, { status: 503 });
  const system =
    'You grade a Turkish learner\'s translation into English. Accept any natural, grammatical translation with the same meaning. ' +
    'Answer with JSON only: {"correct":true|false,"note":"one short sentence in Turkish"}';
  try {
    const out = await askJson(
      [
        { role: 'system', content: system },
        { role: 'user', content: JSON.stringify(body.data) },
      ],
      (v) => {
        const r = Reply.safeParse(v);
        return r.success ? r.data : null;
      },
      300,
    );
    return Response.json(out);
  } catch (e) {
    console.error('[check]', e);
    return Response.json({ error: 'AI şu an yanıt veremiyor' }, { status: 502 });
  }
}
