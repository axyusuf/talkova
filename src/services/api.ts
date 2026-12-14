import { ensureAiConsent } from './consent';

export class ApiError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

/** API route'larını göreli adresle çağırır (geliştirmede Metro, yayında app.json'daki origin). */
async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, init);
  } catch {
    throw new ApiError('Sunucuya ulaşılamadı');
  }
  const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok || !data) throw new ApiError(data?.error ?? `HTTP ${res.status}`);
  return data;
}

export const get = <T>(path: string) => call<T>(path);
// Bu yollar kullanıcının verisini yapay zeka servisine göndermez.
const NO_AI = ['/api/gloss', '/api/report'];

export async function post<T>(path: string, body: unknown): Promise<T> {
  if (!NO_AI.includes(path) && !(await ensureAiConsent())) throw new ApiError('Yapay zeka özellikleri için onay gerekiyor');
  return call<T>(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}
