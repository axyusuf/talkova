export class ApiError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

/** Laptoptaki Metro sunucusundaki API route'larını çağırır (göreli adres). */
export async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new ApiError('Laptop sunucusuna ulaşılamadı');
  }
  const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok || !data) throw new ApiError(data?.error ?? `HTTP ${res.status}`);
  return data;
}
