/** Gizlilik ve destek sayfaları için sade HTML. EAS Hosting PUBLIC env değişkenini çalışma anında vermediği için adres burada da yazılı. */
export function page(title: string, body: string) {
  const mail = process.env.SUPPORT_EMAIL || 'bgook333@gmail.com';
  const contact = mail ? `<h2>İletişim</h2><p><a href="mailto:${mail}">${mail}</a></p>` : '';
  return new Response(
    `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="font-family:system-ui;max-width:42rem;margin:auto;padding:1.5rem;line-height:1.6"><h1>${title}</h1>${body}${contact}</body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}
