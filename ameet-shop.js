(() => {
document.head.insertAdjacentHTML('beforeend', `<style>
.grid{align-items:stretch}
.grid .card{display:flex;flex-direction:column}
.frame{position:relative;width:100%;aspect-ratio:1;overflow:hidden;border-radius:11px 11px 0 0;background:#eee}
.frame i{position:absolute;inset:-20px;background:center/cover;filter:blur(16px);opacity:.75}
.grid .card .frame img{position:relative;width:100%;height:100%;object-fit:contain;background:none;border-radius:0}
.grid .card>.acts{margin-top:auto;padding-top:8px}
.meta .flag{display:none}
.stock{font-size:12px;font-weight:700;margin-top:6px;color:#e8710a}
.stock b{display:block;height:6px;margin-top:3px;border-radius:9px;background:#8884;overflow:hidden}
.stock s{display:block;height:100%;background:#ff9f0a}
.stock.none{color:#d71921}
#app h2 svg,#app .card>b svg{vertical-align:-3px;margin-right:8px}
footer.bar button{background:transparent;color:inherit;border-color:#8885}
footer.bar button.here{background:#d71921;color:#fff;border-color:#d71921}
footer button.here .red{background:#fff;color:#d71921}
</style>`);

const icon = d => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const headings = {
  'About us': 'M12 3a9 9 0 110 18 9 9 0 010-18zM12 11v6M12 7v.1',
  'Contact us': 'M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
  'Delivery': 'M2 6h11v10H2zM13 10h5l3 3v3h-8M6 19v.1M17 19v.1',
  'Returns': 'M9 7L4 12l5 5M4 12h11a5 5 0 010 10',
  'Delivery details': 'M12 21s-7-6-7-12a7 7 0 0114 0c0 6-7 12-7 12zM12 9v.1',
  'Reviews': 'M4 4h16v12H9l-5 4z',
  'You may also like': 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'
};
const find = code => Object.values(P).find(p => p.code === code);
const stock = p => ok(p)
  ? `<div class="stock">${p.stock} ${p.stock === 1 ? 'item' : 'items'} left<b><s style="width:${Math.min(100, p.stock * 2)}%"></s></b></div>`
  : '<div class="stock none">Out of stock</div>';

function update() {
  document.querySelectorAll('.grid .card').forEach(card => {
    const img = card.querySelector(':scope>img.ph');
    if (img) {
      const frame = document.createElement('div'), blur = document.createElement('i');
      frame.className = 'frame';
      if (img.getAttribute('src')) blur.style.backgroundImage = 'url("' + img.src + '")';
      else img.src = '/logo.svg';
      img.before(frame);
      frame.append(blur, img);
    }
    const p = find(card.getAttribute('onclick')?.split('p=')[1]?.split("'")[0]);
    if (p && !card.querySelector('.stock')) card.querySelector('.acts').insertAdjacentHTML('beforebegin', stock(p));
  });
  const detail = document.querySelector('#app>.card:has(.slides)');
  const p = find(new URLSearchParams(location.search).get('p'));
  if (detail && p && !detail.querySelector('.stock')) detail.querySelector('.price').insertAdjacentHTML('afterend', stock(p));

  document.querySelectorAll('#app h2,#app .card>b').forEach(h => {
    const d = headings[h.textContent];
    if (d && !h.querySelector('svg')) h.insertAdjacentHTML('afterbegin', icon(d));
  });

  const q = new URLSearchParams(location.search);
  const page = q.has('cart') ? '?cart' : q.has('info') ? '?info' : "go('/')"; 
  document.querySelectorAll('footer button').forEach(b =>
    b.classList.toggle('here', b.getAttribute('onclick').includes(page)));
}
new MutationObserver(update).observe(document.body, { childList: true, subtree: true });
addEventListener('popstate', update);
update();
})();
(() => {
document.head.insertAdjacentHTML('beforeend', `<style>
.grid .card>.frame{margin:0}
.nr{font-family:system-ui,sans-serif;margin-right:.3em}
.slides .frame{flex:0 0 100%;scroll-snap-align:center;border-radius:0}
.slides .frame img.ph{position:relative;width:100%;height:100%;max-height:none;object-fit:contain;background:none}
@media(min-width:760px){
#app>.card:has(.slides){grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr);
height:calc(100vh - 220px);min-height:380px;max-width:940px}
#app>.card>.slides{grid-row:1;height:100%;align-self:stretch;align-items:stretch}
.slides .frame{aspect-ratio:auto;height:100%}
#app>.card>.info{grid-column:2;grid-row:1;display:flex;flex-direction:column;justify-content:safe center;
text-align:center;overflow-y:auto;padding:12px 0}
.info .acts{justify-content:center;gap:18px}
}
</style>`);

function arrange() {
  document.querySelectorAll('.price').forEach(el => {
    if (!el.querySelector('.nr') && el.textContent.includes('₦'))
      el.innerHTML = el.innerHTML.replace('₦', '<span class="nr">₦</span>');
  });
  document.querySelectorAll('.slides>img').forEach(img => {
    const frame = document.createElement('div'), blur = document.createElement('i');
    frame.className = 'frame';
    blur.style.backgroundImage = 'url("' + img.src + '")';
    img.before(frame);
    frame.append(blur, img);
  });
  const card = document.querySelector('#app>.card:has(.slides)');
  if (card && !card.querySelector(':scope>.info')) {
    const info = document.createElement('div');
    info.className = 'info';
    info.append(...[...card.children].filter(x => !x.classList.contains('slides')));
    card.append(info);
  }
}
new MutationObserver(arrange).observe(document.body, { childList: true, subtree: true });
arrange();
})();

(() => {
document.head.insertAdjacentHTML('beforeend', `<style>
#app>.card>.info{padding-bottom:16px}
@media(min-width:760px){.chips{flex-wrap:wrap;justify-content:center;overflow:visible}}
</style>`);

// share the real picture, with the link as its caption
window.share = async (e, id) => {
  e.stopPropagation();
  const p = P[id], url = location.origin + '/p/' + p.code;
  const text = p.name + ' - ' + money(p.price) + ' ' + url;
  const viaLink = () => { location.href = 'https://wa.me/?text=' + encodeURIComponent(text); };
  if (!navigator.share) return viaLink();
  try {
    let data = { text };
    if (p.images?.[0]) {
      const blob = await (await fetch(p.images[0])).blob();
      const files = [new File([blob], p.code + '.jpg', { type: blob.type })];
      if (navigator.canShare?.({ files })) data = { files, text };
    }
    await navigator.share(data);
  } catch (err) {
    if (err.name !== 'AbortError') viaLink();
  }
};
})();
