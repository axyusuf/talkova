import { z } from 'zod';

import { limited } from '@/server/limit';

const Body = z.object({ reply: z.string().min(1).max(1000), scenario: z.string().max(100) });

/** Uygunsuz AI cevabı bildirimi; sunucu günlüğünden (EAS Hosting → Logs) okunur. */
export async function POST(request: Request) {
  const stop = limited();
  if (stop) return stop;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: 'Geçersiz istek' }, { status: 400 });
  console.warn('[report]', JSON.stringify(body.data));
  return Response.json({ ok: true });
}
