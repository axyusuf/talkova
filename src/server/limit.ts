// Tunnel adresi internete açık olduğu için basit bellek-içi istek sınırı.
const hits: number[] = [];
export function limited(max = 40, windowMs = 60_000): Response | null {
  const now = Date.now();
  while (hits.length && now - hits[0] > windowMs) hits.shift();
  if (hits.length >= max) return Response.json({ error: 'Çok fazla istek, biraz bekle.' }, { status: 429 });
  hits.push(now);
  return null;
}
