import { z } from 'zod';

import { limited } from '@/server/limit';
import { transcribe } from '@/server/stt';

const Body = z.object({
  audio: z.string().min(100).max(8_000_000),
  ext: z.enum(['m4a', 'webm', 'wav', '3gp', 'mp4', 'caf']),
});

export async function POST(request: Request) {
  const stop = limited();
  if (stop) return stop;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: 'Geçersiz ses verisi' }, { status: 400 });
  try {
    return Response.json(await transcribe(Buffer.from(body.data.audio, 'base64'), body.data.ext));
  } catch (e) {
    console.error('[stt]', e);
    return Response.json({ error: 'Ses çözümlenemedi' }, { status: 502 });
  }
}
