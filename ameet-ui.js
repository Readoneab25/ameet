(() => {
const office = location.pathname.includes('ameet-office');
const svg = d => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>') + '")';
const icons = {
  orderOne: 'M3 21l1.6-4.7A9 9 0 1112 21a9 9 0 01-4.3-1.1zM9 8c0 4 3 7 7 7l1-2-2.500-1-1 1c-1.500-.5-2.500-1.500-3-3l1-1-1-2.500z',
  csv: 'M12 4v11M7 11l5 5 5-5M5 20h14', editPages: 'M4 20l4-1L19 8l-3-3L5 16z',
  changePass: 'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4', tools: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
  forgot: 'M3 6h18v12H3zM3 7l9 7 9-7', savePage: 'M4 12l5 5L20 6', newPass: 'M4 12l5 5L20 6',
  close: 'M6 6l12 12M18 6L6 18', info: 'M12 3a9 9 0 110 18 9 9 0 010-18zM12 11v6M12 7v.1'
};
const select = { tools:'#tl', forgot:'#fg', info:'footer button[onclick*="info"]', close:'button[onclick*="close()"]' };
const iconCss = Object.entries(icons).map(([k, d]) => (select[k] || 'button[onclick^="' + k + '("]') +
  '::before{content:"";display:inline-block;width:16px;height:16px;margin-right:8px;vertical-align:-3px;background:currentColor;-webkit-mask:' +
  svg(d) + ' center/contain no-repeat;mask:' + svg(d) + ' center/contain no-repeat}').join('');

document.head.insertAdjacentHTML('beforeend', `<style>${iconCss}
#msg{width:min(340px,90vw);border:0;border-radius:22px;padding:22px;text-align:center;box-shadow:0 20px 60px #0006;border-top:5px solid #d71921}
#msg::backdrop{background:#0008;backdrop-filter:blur(4px)}
#msg p{margin:0 0 18px;font-size:16px;overflow-wrap:anywhere}
#msg button{min-width:110px;margin:4px}
.row{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;align-items:start}
.row>img{width:96px;height:96px;object-fit:contain;background:#fff;border-radius:12px;cursor:pointer}
.row button{margin:6px 4px 0 0}
.row button[onclick^="orderOne"]{display:block;width:100%}
#opts select,#app input{width:100%}
#fg{width:100%;margin-top:10px}
footer button{white-space:nowrap}
dialog textarea{width:100%}
@media(max-width:420px){.row{grid-template-columns:72px minmax(0,1fr)}.row>img{width:72px;height:72px}
footer{gap:4px}footer button{padding:9px 12px}}
</style>`);
document.body.insertAdjacentHTML('beforeend', '<dialog id="msg"><p></p><div></div></dialog>');
const box = document.getElementById('msg');
let queue = Promise.resolve();
const ask = (text, yesNo) => queue = queue.then(() => new Promise(done => {
  box.querySelector('p').textContent = text;
  const area = box.querySelector('div');
  area.innerHTML = (yesNo ? '<button type="button">Cancel</button>' : '') + '<button type="button" class="dark">' + (yesNo ? 'Yes' : 'OK') + '</button>';
  let answer = false;
  area.lastChild.onclick = () => { answer = true; box.close(); };
  if (yesNo) area.firstChild.onclick = () => box.close();
  box.onclose = () => done(answer);
  box.showModal();
}));
window.alert = text => { ask(String(text)); };

if (office) {
  window.del = async n => {
    const p = items[n];
    if (await ask('Delete ' + p.name + '?', true)) { await run(db.from('products').delete().eq('id', p.id)); list(); }
  };
  window.delCat = async n => {
    const c = cats[n];
    if (await ask('Delete ' + c.name + '?', true)) { await run(db.from('categories').delete().eq('id', c.id)); route(); }
  };
  return;
}

function pictures() {
  document.querySelectorAll('#app .card:not(.row)').forEach(card => {
    const b = card.querySelector('button[onclick^="orderOne("]');
    if (!b) return;
    const item = cart[parseInt(b.getAttribute('onclick').split('(')[1])], p = item && P[item.id];
    if (!p) return;
    const body = document.createElement('div');
    body.append(...card.childNodes);
    const img = document.createElement('img');
    img.src = p.images?.[0] || '/logo.svg';
    img.alt = p.name;
    img.onclick = () => go('/?p=' + p.code);
    card.classList.add('row');
    card.append(img, body);
  });
}
new MutationObserver(pictures).observe(document.body, { childList: true, subtree: true });
pictures();
})();