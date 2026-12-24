(() => {
const office = location.pathname.includes('ameet-office');
const watch = fn => { new MutationObserver(fn).observe(document.body, {childList:true, subtree:true}); fn(); };
const el = id => document.getElementById(id);
const dialog = html => { el('dlg').innerHTML = html; if (!el('dlg').open) el('dlg').showModal(); };

if (!office) {
  const byCode = () => Object.values(P).find(p => p.code === new URLSearchParams(location.search).get('p'));
  const pick = (id, label, list) => list?.length
    ? `<select id="${id}"><option value="">Choose ${label}</option>${list.map(x => `<option>${esc(x)}</option>`).join('')}</select>` : '';
  window.add = (e, id) => {
    e.stopPropagation();
    const p = P[id], options = p.sizes?.length || p.colors?.length;
    if (options && byCode()?.id !== id) return go('/?p=' + p.code);
    const size = options ? el('sz')?.value || '' : '', color = options ? el('cl')?.value || '' : '';
    if ((p.sizes?.length && !size) || (p.colors?.length && !color)) return alert('Choose size and colour first');
    const c = cart.find(x => x.id === id && (x.size || '') === size && (x.color || '') === color);
    c ? c.qty++ : cart.push({id, qty:1, size, color}); save();
    const b = e.target; b.textContent = '✓'; setTimeout(() => b.textContent = '+', 800);
  };
  const who = () => JSON.parse(localStorage.who || '{}');
  window.setWho = (k, v) => localStorage.who = JSON.stringify({...who(), [k]: v.trim()});
  window.step = (i, n) => { cart[i].qty += n; cart = cart.filter(c => c.qty > 0); save(); cartView(); };
  window.cartView = async () => {
    if (cart.length) keep(await busy(db.from('products').select('*').in('id', cart.map(c => c.id))));
    const w = who();
    const field = (k, label) => `<input placeholder="${label}" value="${esc(w[k])}" oninput="setWho('${k}',this.value)">`;
    const rows = cart.map((c, i) => { const p = P[c.id]; return p ? `<div class="card" style="margin-bottom:10px">
      <b>${esc([p.name, c.size, c.color].filter(Boolean).join(', '))}</b><div class="price">${money(p.price * c.qty)}</div>
      <button onclick="step(${i},-1)">−</button> ${c.qty} <button onclick="step(${i},1)">+</button>
      <button style="background:#146c43;color:#fff" onclick="orderOne(${i})">Order on WhatsApp</button></div>` : ''; }).join('');
    el('app').innerHTML = rows ? `<div class="card" style="margin-bottom:10px"><b>Delivery details</b>
      ${field('name','Full name')}${field('phone','Phone number')}${field('address','Delivery address')}
      <small>We use these to deliver your order.</small></div>${rows}` : '<p>Your cart is empty</p>';
  };
  window.orderOne = async i => {
    const item = cart[i], p = P[item.id], w = who();
    const no = await busy(db.rpc('place_order_v2', {p_items:[item], p_device:device, p_customer:w}));
    if (!no) return;
    const msg = ['Hello Amtitas Global Ventures, I want to order (Order #' + no + '):',
      [p.name, item.size, item.color].filter(Boolean).join(', ') + ' (ID ' + p.code + ') x' + item.qty + ' = ' + money(p.price * item.qty),
      location.origin + '/p/' + p.code, 'Name: ' + w.name, 'Phone: ' + w.phone, 'Address: ' + w.address];
    cart.splice(i, 1); save();
    location.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg.join(String.fromCharCode(10)));
  };
  const old = window.render;
  window.render = async () => {
    if (!new URLSearchParams(location.search).has('info')) return old();
    el('back').hidden = false; el('zoom').style.display = 'none';
    const rows = await busy(db.from('pages').select('*').order('slug')) || [];
    el('app').innerHTML = rows.map(r => `<div class="card" style="margin-bottom:10px"><h2>${esc(r.title)}</h2>
      <p style="white-space:pre-wrap">${esc(r.body)}</p></div>`).join('');
  };
  document.querySelector('footer button:last-child').insertAdjacentHTML('beforebegin', `<button onclick="go('/?info')">Info</button>`);
  watch(() => {
    const p = byCode(), a = document.querySelector('#app>.card:has(.slides) .acts');
    if (p && a && !el('opts') && (p.sizes?.length || p.colors?.length))
      a.insertAdjacentHTML('beforebegin', `<div id="opts">${pick('sz','size',p.sizes)}${pick('cl','colour',p.colors)}</div>`);
  });
  return;
}

const oldForm = window.form, oldSave = window.saveProduct, oldOrders = window.orders;
const split = id => el(id).value.split(',').map(x => x.trim()).filter(Boolean);
window.form = n => {
  oldForm(n);
  el('files').parentElement.insertAdjacentHTML('beforebegin',
    '<input id="sizes" placeholder="Sizes, e.g. S, M, L (optional)"><input id="colors" placeholder="Colours, e.g. Red, Black (optional)">');
  el('sizes').value = (editing?.sizes || []).join(', ');
  el('colors').value = (editing?.colors || []).join(', ');
};
window.saveProduct = async () => {
  const code = el('code').value.trim(), extra = {sizes:split('sizes'), colors:split('colors')};
  await oldSave();
  if (el('dlg').open) return;
  await run(db.from('products').update(extra).eq('code', code));
  list();
};
window.orders = async () => {
  await oldOrders();
  const cells = [...document.querySelectorAll('#app td:first-child')];
  const ids = cells.map(td => parseInt(td.textContent.split('#')[1])).filter(Boolean);
  if (!ids.length) return;
  const data = await get(db.from('orders').select('id,customer').in('id', ids));
  cells.forEach(td => {
    const c = data.find(o => o.id === parseInt(td.textContent.split('#')[1]))?.customer;
    if (c) td.insertAdjacentHTML('beforeend', `<br><small>${esc(c.name)}<br>${esc(c.phone)}<br>${esc(c.address)}</small>`);
  });
};
window.csv = async () => {
  const safe = v => { let s = String(v ?? ''); if ('=+-@'.includes(s[0] || ' ')) s = "'" + s; return '"' + s.split('"').join('""') + '"'; };
  const out = [['Order','Date sold','Items','Total','Name','Phone','Address']];
  for (let from = 0; ; from += 1000) {
    const d = await get(db.from('orders').select('*').eq('status','sold').order('id').range(from, from + 999));
    d.forEach(o => out.push([o.id, when(o.sold_at), o.items.map(i => i.name + ' x' + i.qty).join('; '), o.total,
      o.customer?.name, o.customer?.phone, o.customer?.address]));
    if (d.length < 1000) break;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([out.map(r => r.map(safe).join(',')).join(String.fromCharCode(10))], {type:'text/csv'}));
  a.download = 'sales.csv'; a.click();
};
window.editPages = async () => {
  const rows = await get(db.from('pages').select('*').order('slug'));
  dialog(rows.map(r => `<b>${esc(r.title)}</b><textarea rows="4" id="pg-${r.slug}">${esc(r.body)}</textarea>
    <button onclick="savePage('${r.slug}')">Save ${esc(r.title)}</button>`).join('') + `<button onclick="$('dlg').close()">Close</button>`);
};
window.savePage = async s => { await run(db.from('pages').update({body:el('pg-' + s).value}).eq('slug', s)); alert('Saved'); };
window.newPass = async () => {
  const password = el('np').value;
  if (password.length < 8) return alert('Use at least 8 characters');
  await run(db.auth.updateUser({password})); el('dlg').close(); alert('Password changed');
};
const passForm = () => dialog(`<b>New password</b><input id="np" type="password"><button class="dark" onclick="newPass()">Save password</button>
  <button onclick="$('dlg').close()">Close</button>`);
window.changePass = passForm;
window.tools = () => dialog(`<button onclick="csv()">Download sales</button> <button onclick="editPages()">Edit shop pages</button>
  <button onclick="changePass()">Change password</button> <button onclick="$('dlg').close()">Close</button>`);
window.forgot = async () => {
  const email = el('em').value.trim();
  if (!email) return alert('Type your email first');
  await run(db.auth.resetPasswordForEmail(email, {redirectTo: location.origin + '/ameet-office'}));
  alert('Check your email for the reset link');
};
db.auth.onAuthStateChange(e => { if (e === 'PASSWORD_RECOVERY') setTimeout(passForm, 500); });
watch(() => {
  if (el('pw') && !el('fg')) el('app').firstElementChild.insertAdjacentHTML('beforeend', '<button id="fg" onclick="forgot()">Forgot password?</button>');
  if (el('nav').children.length && !el('tl')) el('nav').insertAdjacentHTML('beforeend', '<button id="tl" onclick="tools()">Tools</button>');
});
})();

// make photos smaller before upload, so pages and link previews load properly
document.addEventListener('change', async e => {
  const input = e.target;
  if (input.id !== 'files') return;
  const out = new DataTransfer();
  for (const file of input.files) {
    const img = await createImageBitmap(file);
    const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(done => canvas.toBlob(done, 'image/jpeg', 0.8));
    out.items.add(new File([blob], 'photo.jpg', { type: 'image/jpeg' }));
  }
  input.files = out.files;
});
