export default async function handler(req, res) {
  const code = String(req.query.code || '').replace(/[^A-Za-z0-9-]/g, '');
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/products?code=eq.${code}&select=*`,
    { headers: { apikey: process.env.SUPABASE_KEY } });
  const [p] = r.ok ? await r.json() : [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!doctype html><meta charset="utf-8">
<meta property="og:title" content="${esc(p?.name || 'Ameet')}">
<meta property="og:description" content="${p ? '₦' + Number(p.price).toLocaleString() : ''}">
<meta property="og:image" content="${esc(p?.images?.[0] || '')}">
<script>location.replace('/?p=${code}')</script>`);
}