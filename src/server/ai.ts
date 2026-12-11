// OpenRouter ücretsiz model zinciri. Anahtar yalnız sunucuda (.env, EXPO_PUBLIC_ öneki YOK).
const DEFAULT_MODELS =
  'nvidia/nemotron-3.5-super-vl:free,nvidia/nemotron-3.5-lightning:free,nvidia/nemotron-3-ultra-550b-a55b:free,google/gemma-4-31b-it:free';

export class DailyLimit extends Error {}

export const aiError = (e: unknown) =>
  e instanceof DailyLimit
    ? 'Bugünkü ücretsiz AI hakkı doldu, gece 03:00’te yenilenir'
    : 'AI şu an yanıt veremiyor';

export const hasKey = () => Boolean(process.env.OPENROUTER_API_KEY);

type Msg = { role: 'system' | 'user' | 'assistant'; content: string };

export function extractJson(text: string): unknown {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

/** Modelleri sırayla dener; `parse` null döndürürse sıradakine geçer. */
export async function askJson<T>(messages: Msg[], parse: (v: unknown) => T | null, maxTokens = 1200, preferred: string[] = []): Promise<T> {
  const chain = (process.env.OPENROUTER_MODELS || DEFAULT_MODELS).split(',').map((m) => m.trim()).filter(Boolean);
  const models = [...new Set([...preferred, ...chain])];
  let last = 'model yok';
  for (const model of models) {
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ model, messages, max_tokens: maxTokens, temperature: 0.6, reasoning: { enabled: false } }),
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) {
        last = `${model}: HTTP ${res.status}`;
        // Günlük ücretsiz hak hesabın tamamı içindir; diğer modelleri denemek boşuna.
        if (res.status === 429 && (await res.text()).includes('free-models-per-day')) throw new DailyLimit();
        continue;
      }
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const parsed = parse(extractJson(data.choices?.[0]?.message?.content ?? ''));
      if (parsed !== null) return parsed;
      last = `${model}: geçersiz yanıt`;
    } catch (e) {
      if (e instanceof DailyLimit) throw e;
      last = `${model}: ${e instanceof Error ? e.message : String(e)}`;
    }
  }
  throw new Error(last);
}
