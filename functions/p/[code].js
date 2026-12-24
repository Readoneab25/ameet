export async function onRequest({ params, env }) {
  const code = String(params.code || '').replace(/[^A-Za-z0-9-]/g, '');
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/products?code=eq.${code}&select=*`,
    { headers: { apikey: env.SUPABASE_KEY } });
  const [p] = r.ok ? await r.json() : [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  return new Response(`<!doctype html><meta charset="utf-8">
<meta property="og:title" content="${esc(p?.name || 'Amtitas Global Ventures')}">
<meta property="og:description" content="${p ? '₦' + Number(p.price).toLocaleString() : ''}">
<meta property="og:image" content="${esc(p?.images?.[0] || '')}">
<script>location.replace('/?p=${code}')</script>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
