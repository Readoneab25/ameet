export async function onRequest({ params, env, request }) {
  const code = String(params.code || '').replace(/[^A-Za-z0-9-]/g, '');
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/products?code=eq.${code}&select=name,price,images`,
    { headers: { apikey: env.SUPABASE_KEY } });
  const [p] = r.ok ? await r.json() : [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const title = esc(p?.name || 'Amtitas Global Ventures');
  const image = esc(p?.images?.[0] || new URL('/logo.svg', request.url).href);
  return new Response(`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(request.url)}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${p ? '₦' + Number(p.price).toLocaleString() : ''}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
</head><body><script>location.replace('/?p=${code}')</script></body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
