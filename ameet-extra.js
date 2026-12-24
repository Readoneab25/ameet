(() => {
const admin = location.pathname.includes('ameet-office');
if (admin) localStorage.staff = 1; // your own visits stop counting

document.head.insertAdjacentHTML('beforeend', `<style>
:root{color-scheme:light dark}
body,body *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;cursor:default}
button,button *,.card[onclick],.card[onclick] *,select,.slides img,.logo{cursor:pointer}
input,textarea{-webkit-user-select:text;user-select:text;cursor:text}
#load b{display:inline-block;font:900 44px Doto,monospace;animation:wave 1s infinite}
#load b:nth-child(2){animation-delay:.1s}#load b:nth-child(3){animation-delay:.2s}
#load b:nth-child(4){animation-delay:.3s}#load b:nth-child(5){animation-delay:.4s}
@keyframes wave{40%{color:#d71921;transform:translateY(-14px)}}
.chart i{max-width:40px}
.red{display:inline-block;min-width:20px;padding:0 6px;margin-left:6px;border-radius:99px;background:#d71921;color:#fff;font-size:12px;text-align:center}
.av{display:inline-flex;vertical-align:middle;width:32px;height:32px;border-radius:50%;margin-right:8px;align-items:center;justify-content:center}
@media(prefers-color-scheme:dark){
body{background-color:#000;color:#f2f2f7;background-image:radial-gradient(#242428 1px,transparent 1px)}
.bar{background:#111c;border-color:#333}
.card,.box,dialog,input,select,textarea,button{background:#1c1c1e;color:#f2f2f7;border-color:#3a3a3c}
.dark{background:#f2f2f7;color:#000}
.meta{color:#aaa}.ph{background:#2c2c2e}#load{background:#000d}
td,th{border-color:#333}.chart i{background:#f2f2f7}
nav{background:#111}nav button{background:none;color:#fff}nav button.on{background:#fff;color:#000}}
</style>`);

['copy','cut','contextmenu','dragstart'].forEach(t => document.addEventListener(t, e => {
  if (!e.target.closest?.('input,textarea')) e.preventDefault();
}));

const shareIcon = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg>';
const person = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7z"/></svg>';
const colors = ['#d71921','#0a84ff','#30a14e','#bf5af2','#ff9f0a','#00897b'];
let c; // admin counts

const q = s => document.querySelectorAll(s);
function paint() {
  const load = document.getElementById('load');
  if (load && !load.querySelector('b')) load.innerHTML = '<b>A</b><b>G</b><b>V</b>';
  q('button[aria-label="Share"]:not([data-i])').forEach(b => { b.dataset.i = 1; b.innerHTML = shareIcon; });
  q('p.card:not([data-av])').forEach(p => {
    p.dataset.av = 1;
    const n = [...p.textContent].reduce((a, x) => a + x.charCodeAt(0), 0);
    p.insertAdjacentHTML('afterbegin', `<span class="av" style="background:${colors[n % colors.length]}">${person}</span>`);
  });
  const n = document.getElementById('n');
  if (n) { n.classList.add('red'); n.style.display = n.textContent === '0' ? 'none' : ''; }
  if (!admin) return;

  // fixes Add/Edit product and search: the names "form" and "list" clashed
  q('[onclick],[onchange]').forEach(el => ['onclick','onchange'].forEach(a => {
    const v = el.getAttribute(a), fixed = v?.replace(/(^|[^.\w])(form|list)\(/g, '$1window.$2(');
    if (v !== fixed) el.setAttribute(a, fixed);
  }));
  if (!c) return;
  const badge = { Orders: c.orders, Reviews: c.reviews, Products: c.out };
  q('#nav button').forEach(b => {
    const count = badge[b.firstChild.textContent];
    if (count && !b.querySelector('.red')) b.insertAdjacentHTML('beforeend', `<span class="red">${count}</span>`);
  });
  const h = document.querySelector('#app h1');
  if (h?.textContent === 'Dashboard' && !document.getElementById('alerts')) {
    const rows = [[c.orders,'orders waiting for confirmation','orders'], [c.reviews,'reviews waiting for approval','reviews'],
      [c.out,'products out of stock','products'], [c.low,'products with 5 units or fewer','products'],
      [c.noimg,'products without a picture','products']].filter(r => r[0]);
    h.insertAdjacentHTML('afterend', `<div class="box" id="alerts"><b>Needs attention</b>${rows.map(r =>
      `<p><span class="red">${r[0]}</span> ${r[1]} <button onclick="location.hash='${r[2]}'">Open</button></p>`).join('') || '<p>All clear</p>'}</div>`);
  }
}
new MutationObserver(paint).observe(document.body, { childList: true, subtree: true });
paint();

async function counts() {
  if (!(await db.auth.getSession()).data.session) return;
  const count = async (table, filter) => (await filter(db.from(table).select('*', { count: 'exact', head: true }))).count || 0;
  const [orders, reviews, out, low, noimg] = await Promise.all([
    count('orders', x => x.eq('status','pending')), count('reviews', x => x.eq('status','pending')),
    count('products', x => x.or('stock.eq.0,in_stock.eq.false')),
    count('products', x => x.gt('stock',0).lte('stock',5).eq('in_stock',true)),
    count('products', x => x.eq('images','{}'))]);
  c = { orders, reviews, out, low, noimg };
  q('#nav .red, #alerts').forEach(e => e.remove());
  paint();
}
if (admin) { counts(); setInterval(counts, 20000); addEventListener('hashchange', () => setTimeout(counts, 500)); }
})();
document.head.insertAdjacentHTML('beforeend', `
<link rel="icon" href="/logo.svg" type="image/svg+xml">
<style>.logo::before{content:"";display:inline-block;width:28px;height:28px;margin-right:8px;
vertical-align:-4px;background:url(/logo.svg) center/contain}</style>`);
document.head.insertAdjacentHTML('beforeend', `<style>
header .logo{flex-shrink:0;white-space:nowrap}
header #q{flex:0 1 230px;width:0;min-width:0;margin-left:auto;padding:8px 12px}
</style>`);
(() => {
document.head.insertAdjacentHTML('beforeend', `<style>
button,input,select,textarea{max-width:100%;min-height:42px}
.tools,#nav{gap:10px}
td button,.box p button{margin:4px 6px 4px 0}
.acts{gap:6px}
.box:has(#pw){max-width:380px;margin:8vh auto;padding:24px}
.box:has(#pw) h1{font-size:24px;line-height:1.2}
#em,#pw{display:block;width:100%;margin:0}
#em{margin-bottom:14px}
.pw{position:relative;display:block;margin-bottom:22px}
#pw{padding-right:52px}
#eye{position:absolute;right:4px;top:0;bottom:0;border:0;background:none;color:inherit;padding:0 10px}
.box:has(#pw)>button{width:100%}
@media(max-width:500px){.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.acts button{width:36px;height:36px;min-height:36px}}
@media(max-width:700px){
nav{flex-wrap:wrap;overflow:visible}
.tools>*{flex:1 1 140px}
table,tbody,tr,td{display:block;width:100%}
tr:has(th){display:none}
tr{border:1px solid #8886;border-radius:12px;padding:8px;margin-bottom:10px}
td{border:0;padding:5px;overflow-wrap:anywhere}
td[data-label]:not([data-label=""])::before{content:attr(data-label);display:block;font-size:11px;opacity:.6}
dialog{max-height:90vh;padding:14px}
dialog button{width:100%;margin:5px 0}}
</style>`);

const open = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
const show = open + '</svg>', hide = open + '<path d="M3 3l18 18"/></svg>';

function tidy() {
  document.querySelectorAll('table').forEach(t => {
    const heads = [...t.querySelectorAll('th')].map(h => h.textContent);
    t.querySelectorAll('tr').forEach(r => [...r.children].forEach((d, i) => {
      if (d.tagName === 'TD' && !d.dataset.label) d.dataset.label = heads[i] || '';
    }));
  });
  const pw = document.getElementById('pw');
  if (!pw || document.getElementById('eye')) return;
  const wrap = document.createElement('span');
  wrap.className = 'pw';
  pw.before(wrap);
  wrap.append(pw);
  wrap.insertAdjacentHTML('beforeend', `<button type="button" id="eye" aria-label="Show password">${show}</button>`);
  wrap.lastElementChild.onclick = e => {
    const b = e.currentTarget, hidden = pw.type === 'password';
    pw.type = hidden ? 'text' : 'password';
    b.innerHTML = hidden ? hide : show;
    b.setAttribute('aria-label', hidden ? 'Hide password' : 'Show password');
  };
}
new MutationObserver(tidy).observe(document.body, { childList: true, subtree: true });
tidy();
})();


(() => {
// Product ID: spaces and _ become hyphens, other symbols are removed
document.addEventListener('input', e => {
  if (e.target.id === 'code')
    e.target.value = e.target.value.replace(/[\s_]+/g, '-').replace(/[^A-Za-z0-9-]/g, '');
});

const svg = d => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`)}")`;
const check = 'M4 12l5 5L20 6', cross = 'M6 6l12 12M18 6L6 18', plus = 'M12 5v14M5 12h14',
  pen = 'M4 20l4-1L19 8l-3-3L5 16z', bin = 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13';
const icons = [
  [`#nav button[onclick*="'dashboard'"]`, 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
  [`#nav button[onclick*="'products'"]`, 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10'],
  [`#nav button[onclick*="'categories'"]`, 'M4 6h16M4 12h16M4 18h16'],
  [`#nav button[onclick*="'orders'"]`, 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6'],
  [`#nav button[onclick*="'reviews'"]`, 'M12 3l3 6 6 1-4.500 4 1 6-5.500-3-5.500 3 1-6L3 10l6-1z'],
  ['#nav button[onclick*="signOut"]', 'M10 4H4v16h6M15 8l4 4-4 4M19 12H9'],
  ['footer button:first-child', 'M3 11l9-8 9 8M5 10v10h14V10'],
  ['footer button:last-child', 'M5 8h14l-1 12H6zM9 8a3 3 0 016 0'],
  ['button[onclick*="form()"]', plus], ['button[onclick^="addCat"]', plus],
  ['button[onclick*="form("]:not([onclick*="form()"])', pen], ['button[onclick^="renameCat"]', pen],
  ['button[onclick^="del"]', bin],
  ['button[onclick^="judge"][onclick*="approved"]', check],
  ['button[onclick^="saveProduct"]', check],
  ['button[onclick^="reject("]', cross], ['button[onclick^="judge"][onclick*="rejected"]', cross],
  ['button[onclick^="signin"]', 'M14 4h6v16h-6M9 8l4 4-4 4M13 12H3'],
  ['button[onclick^="order()"]', 'M4 20l2-5a8 8 0 113 3z'],
  ['button[onclick^="review("]', 'M3 11l18-8-8 18-2-8z']
];

document.head.insertAdjacentHTML('beforeend', `<style>${icons.map(([s, d]) =>
  `${s}::before{content:"";display:inline-block;width:16px;height:16px;margin-right:8px;vertical-align:-3px;background:currentColor;-webkit-mask:${svg(d)} center/contain no-repeat;mask:${svg(d)} center/contain no-repeat}`).join('')}
#nav button[onclick*="signOut"]{background:#d71921!important;color:#fff!important}</style>`);

const home = document.querySelector('footer button');
if (home) home.textContent = 'Home';
})();
document.head.insertAdjacentHTML('beforeend', `<style>
.slides{min-width:0}
.slides img.ph{aspect-ratio:1;max-height:55vh;object-fit:contain;background:#fff}
@media(min-width:760px){
#app>.card:has(.slides){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);
grid-template-rows:repeat(5,auto) 1fr;column-gap:28px;align-content:start;max-width:900px;margin:auto}
#app>.card>.slides{grid-column:1;grid-row:1/span 6;align-self:start}
#app>.card:has(.slides)>:not(.slides){grid-column:2}
}
</style>`);
(() => {
document.head.insertAdjacentHTML('beforeend', `<style>
.grid{align-items:start}
.grid .card,#app>.card:has(.slides){padding:0;border-radius:12px;position:relative}
.grid .card .ph,.slides img.ph{width:100%;height:auto;aspect-ratio:auto;max-height:none;border-radius:0;margin:0}
.grid .card>:not(.ph),#app>.card:has(.slides)>:not(.slides){margin-left:12px;margin-right:12px}
.grid .card>.acts,#app>.card>.acts{margin-bottom:12px}
.slides{align-items:flex-start}
.card:has(.acts button.dark:disabled)::after{content:"SOLD OUT";position:absolute;top:8px;left:8px;padding:4px 10px;border-radius:99px;background:#d71921;color:#fff;font-weight:700;font-size:12px}
.flag{display:inline-block;padding:2px 8px;border-radius:99px;font-weight:700;background:#ff9f0a;color:#000}
.flag.bad{background:#d71921;color:#fff}
</style>`);

const flag = (el, text, bad) =>
  el.insertAdjacentHTML('beforeend', ` <span class="flag${bad ? ' bad' : ''}">${text}</span>`);

function mark() {
  if (location.pathname.includes('ameet-office')) {
    document.querySelectorAll('td[data-label="Stock"]:not([data-f])').forEach(td => {
      td.dataset.f = 1;
      const t = td.textContent.trim();
      if (t === 'Out' || t === '0') { td.textContent = ''; flag(td, 'Out of stock', true); }
      else if (+t <= 5) { td.textContent = ''; flag(td, t + ' left'); }
    });
    return;
  }
  document.querySelectorAll('.card .acts:not([data-f])').forEach(a => {
    const card = a.closest('.card');
    const code = card.getAttribute('onclick')?.split('p=')[1]?.split("'")[0]
      || new URLSearchParams(location.search).get('p');
    const p = Object.values(P).find(x => x.code === code);
    if (!p) return;
    a.dataset.f = 1;
    if (p.in_stock && p.stock > 0 && p.stock <= 5) flag(card.querySelector('.meta'), `Only ${p.stock} left`);
  });
  document.querySelectorAll('p.card .meta:not([data-f])').forEach(m => {
    m.dataset.f = 1; m.classList.add('flag');
  });
}
new MutationObserver(mark).observe(document.body, { childList: true, subtree: true });
mark();

if (location.pathname.includes('ameet-office')) return;

// one WhatsApp order for each different product
window.cartView = async function () {
  if (cart.length) keep(await busy(db.from('products').select('*').in('id', cart.map(c => c.id))));
  const rows = cart.filter(c => P[c.id]).map(c => {
    const p = P[c.id];
    return `<div class="card" style="margin-bottom:10px"><b>${esc(p.name)}</b>
    <div class="price">${money(p.price * c.qty)}</div>
    <button onclick="qty('${c.id}',-1)">−</button> ${c.qty} <button onclick="qty('${c.id}',1)">+</button>
    <button style="background:#146c43;color:#fff" onclick="orderOne('${c.id}')">Order on WhatsApp</button></div>`;
  }).join('');
  $('app').innerHTML = rows || '<p>Your cart is empty</p>';
};

window.orderOne = async function (id) {
  const item = cart.find(c => c.id === id), p = P[id];
  const no = await busy(db.rpc('place_order', { p_items: [item], p_device: device }));
  if (!no) return;
  const msg = `Hello Amtitas Global Ventures, I want to order (Order #${no}):
${p.name} (ID ${p.code}) x${item.qty} = ${money(p.price * item.qty)}
${location.origin}/p/${p.code}`;
  cart = cart.filter(c => c.id !== id); save();
  location.href = `https://wa.me/${WHATSAPP}?text=` + encodeURIComponent(msg);
};
})();
