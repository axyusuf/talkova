import { hasKey } from '@/server/ai';
import { sttReady } from '@/server/stt';

export function GET() {
  return Response.json({ ok: true, ai: hasKey(), stt: sttReady() });
}
