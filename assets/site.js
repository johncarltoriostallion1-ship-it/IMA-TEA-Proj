/* IMA Tea & Co. — shared site script */
(async function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Products (from the client's product sheet) ---------- */
  const TEA_SIZES = [[15, 199], [30, 299], [60, 599]];
  const COFFEE_SIZES = [[20, 199], [35, 299], [70, 599]];
  let PRODUCTS = [
    {
      id: 'malunggay-vanilla', cat: 'tea', catName: 'Herbal Tea',
      name: 'Malunggay Herbal Tea', sub: 'with a hint of Vanilla',
      img: 'assets/p-vanilla-front.webp', gallery: ['assets/p-vanilla-front.webp', 'assets/p-vanilla-back.webp'],
      label: 'Signature',
      desc: 'A naturally comforting herbal infusion crafted from malunggay leaves with a subtle vanilla aroma. Enjoy a warm, soothing cup or a refreshing iced tea as part of your everyday tea ritual.',
      tagline: 'No added sugar. Naturally herbal. Enjoy your way.',
      features: ['Naturally caffeine-free', 'No added sugar', 'A convenient way to enjoy malunggay leaves', 'Enjoy hot or iced', 'A comforting beverage for your daily wellness routine'],
      prepare: ['1 tea bag per cup (200–250 ml water)', 'Steep for 3–5 minutes in hot water', 'Enjoy 1 cup daily to start; if tolerated, up to 2 cups daily', 'Best enjoyed in the morning or afternoon', 'May be enjoyed with or after meals; if you have a sensitive stomach, avoid taking it on an empty stomach'],
      enjoy: 'Enjoy it warm and soothing, or pour it over ice for a refreshing iced tea.',
      sizes: TEA_SIZES, unit: '2g tea bags',
    },
    {
      id: 'malunggay-guyabano', cat: 'tea', catName: 'Herbal Tea',
      name: 'Malunggay + Guyabano', sub: 'Herbal Tea',
      img: 'assets/p-guyabano-front.webp', gallery: ['assets/p-guyabano-front.webp', 'assets/p-guyabano-back.webp'],
      label: 'New',
      desc: 'A naturally comforting herbal blend of malunggay leaves and guyabano, crafted for a refreshing and enjoyable everyday tea experience.',
      tagline: 'No added sugar. Naturally herbal. Enjoy hot or iced.',
      features: ['No added sugar', 'Naturally herbal', 'Enjoy hot or iced'],
      prepare: ['Steep 1 tea bag in 200–250 ml hot water for 3–5 minutes', 'Best time to enjoy: anytime, morning or afternoon', 'Enjoy with or after meals'],
      enjoy: 'Add honey to taste, mix with juice, or enjoy chilled over ice.',
      sizes: TEA_SIZES, unit: '2g tea bags',
    },
    {
      id: 'pure-rice-coffee', cat: 'coffee', catName: 'Rice Coffee',
      name: 'Pure Rice Coffee', sub: 'Caffeine-free coffee alternative',
      img: 'assets/p-pure-rice-front.webp', gallery: ['assets/p-pure-rice-front.webp', 'assets/rice-coffee-pair.webp'], label: 'New',
      desc: 'A comforting coffee alternative made from carefully roasted rice, delivering a rich, toasted aroma and a naturally smooth, earthy flavor. Enjoy the warmth and familiar comfort of a coffee-like drink without caffeine.',
      tagline: '100% roasted rice. No coffee beans. No added sugar.',
      features: ['100% roasted rice', 'Naturally caffeine-free', 'No coffee beans', 'No added sugar', 'A warm, comforting coffee alternative'],
      prepare: ['Steep 1 tea bag in 200–250 ml hot water for 3–5 minutes', 'Steep longer for a stronger roasted flavor'],
      enjoy: 'Enjoy hot, iced, or add milk, honey, or your preferred sweetener.',
      sizes: COFFEE_SIZES, unit: 'tea bags',
    },
    {
      id: 'rice-coffee-malunggay', cat: 'coffee', catName: 'Rice Coffee',
      name: 'Rice Coffee with Malunggay', sub: 'Roasted rice + malunggay',
      img: 'assets/p-rice-malunggay-front.webp', gallery: ['assets/p-rice-malunggay-front.webp', 'assets/p-rice-malunggay-back.webp', 'assets/rice-malunggay-lifestyle.webp'], label: 'New',
      desc: 'A unique blend of roasted rice and malunggay, combining the rich, comforting aroma of roasted rice with the earthy character of malunggay. A caffeine-free alternative for those who enjoy a warm, nourishing-style beverage as part of their everyday routine.',
      tagline: 'Roasted rice and malunggay. No added sugar.',
      features: ['Roasted rice blended with malunggay', 'Made without caffeinated ingredients', 'No added sugar', 'A distinctive roasted and herbal flavor', 'Enjoy hot or iced'],
      prepare: ['Steep 1 tea bag in 200–250 ml hot water for 3–5 minutes'],
      enjoy: 'Enjoy it plain, with honey, milk, or your preferred sweetener.',
      sizes: COFFEE_SIZES, unit: 'tea bags',
    },
  ];
  /* ---------- Live data from Supabase (falls back to the list above) ---------- */
  const SB = window.IMA_SUPABASE;
  const sbFetch = (path, opts = {}) => fetch(SB.url + path, { ...opts, headers: { apikey: SB.key, Authorization: 'Bearer ' + SB.key, 'Content-Type': 'application/json', ...(opts.headers || {}) } });
  const CAT_NAME = { tea: 'Herbal Tea', coffee: 'Rice Coffee' };
  const fromRow = (r) => ({
    id: r.id, cat: r.category, catName: CAT_NAME[r.category] || 'Tea', name: r.name, sub: r.sub || '',
    img: (r.images || [])[0] || '', gallery: r.images || [], label: r.label || '', status: r.status,
    desc: r.description || '', tagline: r.tagline || '', features: r.features || [], prepare: r.prepare || [], enjoy: r.enjoy || '',
    sizes: r.status === 'available' && (r.packs || []).length ? r.packs.map((k) => [+k.bags, +k.price]) : null, unit: 'tea bags',
  });
  let SETTINGS = {};
  if (SB) {
    try {
      const [pr, st] = await Promise.all([
        sbFetch('/rest/v1/products?select=*&order=sort.asc'),
        sbFetch('/rest/v1/settings?select=key,value'),
      ]);
      if (pr.ok) { const rows = await pr.json(); if (rows.length) PRODUCTS = rows.map(fromRow); }
      if (st.ok) (await st.json()).forEach((r) => (SETTINGS[r.key] = r.value));
    } catch (e) { /* offline: keep built-in list */ }
  }
  const setting = (path) => path.split('.').reduce((o, k) => (o || {})[k], SETTINGS);
  document.querySelectorAll('[data-set]').forEach((el) => { const v = setting(el.dataset.set); if (v) el.textContent = v; });
  {
    const el = document.querySelector('#announce span');
    const list = ((setting('content.announcements') || []).filter(Boolean).length ? setting('content.announcements').filter(Boolean) : [setting('delivery.announcement')].filter(Boolean));
    if (el && list.length) {
      let k = 0; el.textContent = list[0]; el.style.transition = 'opacity .45s ease, transform .45s ease';
      if (list.length > 1) setInterval(() => { el.style.opacity = 0; el.style.transform = 'translateY(-6px)'; setTimeout(() => { k = (k + 1) % list.length; el.textContent = list[k]; el.style.transform = 'translateY(6px)'; requestAnimationFrame(() => { el.style.opacity = 1; el.style.transform = 'none'; }); }, 450); }, 4500);
    }
  }
  document.querySelectorAll('[data-opt]').forEach((el) => { if (SETTINGS.contact && !setting(el.dataset.opt)) el.remove(); });
  document.querySelectorAll('[data-social]').forEach((a) => {
    const v = setting('contact.' + a.dataset.social);
    if (SETTINGS.contact && !v) a.remove(); else if (v) a.href = v;
  });
  // Footer: payment badges follow the payment methods turned on in Settings
  const payEl = document.querySelector('.f-bottom .pay'), PM = SETTINGS.payments;
  if (payEl && PM) {
    const lbl = [['cod', 'Cash on Delivery'], ['bank', 'InstaPay QR'], ['gcash', 'GCash'], ['maya', 'Maya']].filter(([k]) => PM[k]).map(([, l]) => `<span>${l}</span>`).join('');
    if (lbl) payEl.innerHTML = lbl;
  }
  // Footer: collapsible link groups on phones
  document.querySelectorAll('footer .f-grid > div h5').forEach((h) => {
    h.setAttribute('role', 'button'); h.tabIndex = 0;
    const t = () => h.parentElement.classList.toggle('open');
    h.addEventListener('click', t); h.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
  });
  const C = SETTINGS.content || {};
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el && v) el.textContent = v; };
  setTxt('heroEyebrow', C.hero_eyebrow); setTxt('heroTitle', C.hero_title); setTxt('heroTitleEm', C.hero_title_em); setTxt('heroText', C.hero_text);
  if (C.hero_image) { const i = document.getElementById('heroImg'), s = document.getElementById('heroSrc'); if (i) i.src = C.hero_image; if (s) s.srcset = C.hero_image; }

  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const money = (p) => '₱' + p.toLocaleString() + '.00';
  const pouch = (x) =>
    `<div class="pouch-ph"><div class="ph-top"></div><div class="ph-label"><small>IMA TEA &amp; CO.</small><b>${x.name}</b><i>Photo coming soon</i></div></div>`;
  const media = (x, src) => (src || x.img ? `<img src="${src || x.img}" alt="${x.name} ${x.sub}" loading="lazy" />` : pouch(x));
  const priceLine = (x) => (x.sizes ? `<small>From</small> ${money(x.sizes[0][1])} <em class="bags">${x.sizes[0][0]} bags</em>` : '<em class="soon">Price coming soon</em>');
  const isScene = (u) => /pair|lifestyle|hero|cat-/.test(u || '');
  const card = (x, i) => {
    const alt = null; // uniform hover for every product
    const from = x.sizes ? Math.min(...x.sizes.map((z) => z[1])) : 0;
    return `
    <article class="pc2" style="animation-delay:${i * 0.06}s">
      <div class="pc2-top">
      <a href="product.html?id=${x.id}" class="pc2-media${alt ? ' has-alt' : ''}" aria-label="${esc(x.name)}">
        ${x.label ? `<span class="pc2-badge">${esc(x.label)}</span>` : ''}
        <span class="pc2-img pc2-main">${x.img ? `<img src="${x.img}" alt="${esc(x.name)} ${esc(x.sub)}" loading="lazy" />` : pouch(x)}</span>
        ${alt ? `<span class="pc2-img pc2-alt${isScene(alt) ? ' scene' : ''}"><img src="${alt}" alt="" loading="lazy" /></span>` : ''}
      </a>
      ${x.sizes ? `<button class="pc2-quick add" data-id="${x.id}" data-b="${x.sizes[0][0]}" aria-label="Quick add ${esc(x.name)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2M12 11v6M9 14h6"/></svg><span>Quick add · ${x.sizes[0][0]} bags</span></button>` : ''}
      </div>
      <div class="pc2-body">
        <small class="pc2-type">${x.catName}</small>
        <h4><a href="product.html?id=${x.id}">${esc(x.name)}</a></h4>
        <p class="pc2-sub">${esc(x.sub)}</p>
        <div class="pc2-price">${x.sizes ? `From <b>${money(from)}</b>` : '<em>Price coming soon</em>'}</div>
        ${x.sizes ? `<div class="pc2-packs">${x.sizes.map((z) => `<span>${z[0]}</span>`).join('')}<i>tea bags</i></div>` : ''}
        <a href="product.html?id=${x.id}" class="pc2-buy">${x.sizes ? 'Buy now' : 'View product'}</a>
      </div>
    </article>`;
  };

  /* ---------- Cart (items kept per browser) ---------- */
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('imaCart2')) || []; } catch (e) {}
  const saveCart = () => { try { localStorage.setItem('imaCart2', JSON.stringify(cart)); } catch (e) {} };
  const cartCount = () => cart.reduce((n, i) => n + i.qty, 0);
  const cartTotal = () => cart.reduce((n, i) => n + i.qty * i.price, 0);
  const paintCart = () => {
    const c = $('#cartCount'), t = $('#cartTotal');
    if (c) c.textContent = cartCount();
    if (t) t.textContent = money(cartTotal());
  };
  // keep prices current with the database
  cart = cart.filter((i) => { const p = byId(i.id); const s = p && p.sizes && p.sizes.find((z) => z[0] === i.bags); if (s) { i.price = s[1]; i.name = p.name; i.img = p.img; } return !!s; });
  saveCart(); paintCart();

  const toast = $('#toast'); let tt;
  const showToast = (h) => {
    if (!toast) return;
    toast.innerHTML = h; toast.classList.add('on');
    clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2600);
  };
  const px = (...a) => { try { if (window.fbq) window.fbq(...a); } catch (e) {} };
  const addToCart = (id, bags, qty = 1) => {
    const p = byId(id); const s = p && p.sizes && p.sizes.find((z) => z[0] === +bags); if (!s) return;
    const ex = cart.find((i) => i.id === id && i.bags === +bags);
    if (ex) ex.qty = Math.min(50, ex.qty + qty); else cart.push({ id, bags: +bags, qty, price: s[1], name: p.name, img: p.img });
    saveCart(); paintCart();
    px('track', 'AddToCart', { content_ids: [id], content_name: p.name, content_type: 'product', value: s[1] * qty, currency: 'PHP' });
    lastAdded = id + ':' + (+bags);
    const bd = $('#cartCount'); if (bd) { bd.classList.remove('bump'); void bd.offsetWidth; bd.classList.add('bump'); }
    openCart();
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('.add');
    if (a) addToCart(a.dataset.id, +a.dataset.b, +(a.dataset.q || 1));
  });

  /* ---------- Home ---------- */
  const catsEl = $('#cats');
  if (catsEl) {
    const from = (k) => { const ps = PRODUCTS.filter((p) => p.cat === k && p.sizes); return ps.length ? Math.min(...ps.map((p) => p.sizes[0][1])) : 0; };
    const count = (k) => PRODUCTS.filter((p) => p.cat === k).length;
    catsEl.innerHTML = [
      ['tea', 'Herbal Teas', 'Malunggay blends with a hint of vanilla or guyabano. Naturally herbal, no added sugar.', C.cat_tea_image || 'assets/cat-tea.webp', 'Shop Herbal Teas'],
      ['coffee', 'Rice Coffee', 'Roasted rice coffee alternatives. Naturally caffeine-free, warm and comforting.', C.cat_coffee_image || 'assets/cat-coffee.webp', 'Shop Rice Coffee'],
    ].map(([k, n, d, img, cta], i) => `
      <a href="${k === 'tea' ? 'herbal-teas.html' : 'rice-coffee.html'}" class="cat poster cat-${k} reveal" style="transition-delay:${i * 0.1}s">
        <img class="cat-photo" src="${esc(img)}" alt="IMA Tea &amp; Co. ${n}" loading="lazy" />
        <span class="cat-veil"></span>
        <div class="info">
          <div class="kick"><span>0${i + 1}</span>${count(k)} blend${count(k) > 1 ? 's' : ''}${from(k) ? ` · from ${money(from(k)).replace('.00', '')}` : ' · coming soon'}</div>
          <h3>${n}</h3><p>${d}</p>
          <span class="cat-cta">${cta}<i></i></span>
        </div>
      </a>`).join('');
  }
  const grid = $('#grid');
  if (grid) {
    const paintGrid = (c) => { grid.innerHTML = PRODUCTS.filter((p) => c === 'all' || p.cat === c).map(card).join(''); grid.scrollLeft = 0; updNav(); };
    const tabs = $('#gridTabs'), prev = $('#gridPrev'), next = $('#gridNext'), dots = $('#gridDots');
    const step = () => (grid.querySelector('.pc2')?.offsetWidth || 300) + 22;
    const updNav = () => {
      const max = grid.scrollWidth - grid.clientWidth, over = max > 4;
      const nav = $('#gridNav'); if (nav) nav.classList.toggle('hide', !over);
      if (!over || !dots) return;
      const pages = Math.max(1, Math.round(max / step()) + 1), cur = Math.round(grid.scrollLeft / step());
      dots.innerHTML = Array.from({ length: pages }, (_, k) => `<i class="${k === Math.min(cur, pages - 1) ? 'on' : ''}"></i>`).join('');
      if (prev) prev.disabled = grid.scrollLeft < 4; if (next) next.disabled = grid.scrollLeft > max - 4;
    };
    if (tabs) tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('button', tabs).forEach((x) => x.classList.toggle('on', x === b)); paintGrid(b.dataset.c); });
    if (prev) prev.onclick = () => grid.scrollBy({ left: -step(), behavior: 'smooth' });
    if (next) next.onclick = () => grid.scrollBy({ left: step(), behavior: 'smooth' });
    grid.addEventListener('scroll', () => requestAnimationFrame(updNav), { passive: true });
    addEventListener('resize', updNav);
    paintGrid('all');
  }

  /* ---------- Featured product (managed in admin) ---------- */
  if ($('#feature')) {
    const fp = PRODUCTS.find((p) => p.id === (C.feature_product || 'malunggay-guyabano'));
    if (fp) {
      const parts = fp.name.split(' + ');
      $('#featTitle').innerHTML = parts.length > 1 ? `${esc(parts[0])} + <em>${esc(parts.slice(1).join(' + '))}</em>` : esc(fp.name);
      const t = C.feature_text || fp.desc; if (t) $('#featText').textContent = t;
      if (C.feature_eyebrow || fp.label) $('#featEyebrow').textContent = C.feature_eyebrow || fp.label;
      const img = C.feature_image || (fp.id === 'malunggay-guyabano' ? '' : fp.img);
      if (img) { $('#featImg').src = img; $('#featImg').alt = fp.name; }
      const b = $('#featBtn'); b.href = 'product.html?id=' + encodeURIComponent(fp.id);
      b.textContent = fp.sizes ? `Shop Now · from ₱${Math.min(...fp.sizes.map((z) => z[1])).toLocaleString()}` : 'View Product';
    }
  }

  /* ---------- Category pages ---------- */
  const catGrid = $('#catGrid');
  if (catGrid) catGrid.innerHTML = PRODUCTS.filter((p) => p.cat === catGrid.dataset.cat).map(card).join('');
  const packCards = $('#packCards');
  if (packCards) {
    const ps = PRODUCTS.filter((p) => p.cat === packCards.dataset.cat && p.sizes);
    const sizes = ps.length ? ps[0].sizes : [];
    const NOTE2 = ['Try it out', 'Everyday supply', 'Stock up for the family'];
    packCards.innerHTML = sizes.map(([bags, price], i) => `
      <div class="pack-card reveal in${i === 1 ? ' mid' : ''}">
        <small>${NOTE2[i] || ''}</small>
        <div class="pk-bags">${bags}<span>tea bags</span></div>
        <div class="pk-price">${money(price)}</div>
        <div class="pk-per">${money(+(price / bags).toFixed(2)).replace(/\.00$/, '')} per cup</div>
        <a href="product.html?id=${ps[0].id}" class="btn ${i === 1 ? 'btn-gold' : 'btn-line'}">Choose ${bags} bags</a>
      </div>`).join('') || '<p class="soon" style="text-align:center">Prices coming soon</p>';
  }

  /* ---------- Contact helpers (Viber, phone, QR from settings) ---------- */
  const viberNum = String(setting('contact.viber') || '0921 332 5766').replace(/\D/g, '');
  const viberIntl = viberNum.startsWith('0') ? '63' + viberNum.slice(1) : viberNum;
  $$('[data-viber]').forEach((a) => { a.href = 'viber://chat?number=%2B' + viberIntl; });
  const tel = setting('contact.phone'); if (tel) $$('[data-tel]').forEach((a) => { a.href = 'tel:' + String(tel).replace(/\s/g, ''); });
  const qrUrl = setting('payments.qr_image'); if (qrUrl) { $$('[data-qr]').forEach((i) => (i.src = qrUrl)); $$('[data-qr-link]').forEach((a) => (a.href = qrUrl)); }
  $$('.mail-form').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f).entries()), to = setting('contact.email') || 'imateaco@gmail.com';
    location.href = `mailto:${to}?subject=${encodeURIComponent((f.dataset.subject || 'Inquiry') + ' — IMA Tea & Co. website')}&body=${encodeURIComponent(Object.entries(d).filter(([, v]) => String(v).trim()).map(([k, v]) => `${k}: ${v}`).join('\n'))}`;
  }));

  /* ---------- Reviews (product page) ---------- */
  const stars = (n, cls = '') => `<span class="stars ${cls}" aria-label="${n} out of 5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= Math.round(n) ? 'on' : ''}">★</i>`).join('')}</span>`;
  const loadReviews = async (pid) => {
    const box = $('#reviews'); if (!box) return;
    let list = [];
    try { const r = await sbFetch(`/rest/v1/reviews?select=name,rating,body,created_at&product_id=eq.${encodeURIComponent(pid)}&status=eq.approved&order=created_at.desc`); if (r.ok) list = await r.json(); } catch (e) {}
    const avg = list.length ? list.reduce((n, x) => n + x.rating, 0) / list.length : 0;
    const p = PRODUCTS.find((x) => x.id === pid) || {};
    box.innerHTML = `
      <div class="rv-head reveal in"><div><div class="eyebrow">Reviews</div><h2 class="h-serif">What customers <em>say</em></h2></div>
        <div class="rv-sum">${list.length ? `<b>${avg.toFixed(1)}</b>${stars(avg)}<span>${list.length} review${list.length > 1 ? 's' : ''}</span>` : '<span>No reviews yet. Be the first to share your experience.</span>'}</div></div>
      <div class="rv-grid">
        <div class="rv-list">${list.map((x) => `<article class="rv"><div class="rv-top">${stars(x.rating)}<small>${new Date(x.created_at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}</small></div><p>${esc(x.body)}</p><b>${esc(x.name)}</b></article>`).join('') || '<div class="rv-empty">Tried our ' + esc(p.name || 'tea') + '? Tell others what you think.</div>'}</div>
        <form class="rv-form" id="rvForm"><h3>Write a review</h3>
          <div class="rv-rate" role="radiogroup" aria-label="Your rating">${[5, 4, 3, 2, 1].map((n) => `<input type="radio" name="rating" id="rv${n}" value="${n}" ${n === 5 ? 'checked' : ''} /><label for="rv${n}" title="${n} star${n > 1 ? 's' : ''}">★</label>`).join('')}</div>
          <div class="field"><label for="rvName">Your name</label><input id="rvName" name="name" required maxlength="80" /></div>
          <div class="field"><label for="rvBody">Your review</label><textarea id="rvBody" name="body" required minlength="3" maxlength="2000" rows="4" placeholder="How did you enjoy it?"></textarea></div>
          <button class="btn btn-emerald" type="submit">Submit Review</button>
          <p class="rv-note">Reviews are checked by our team before they appear.</p></form>
      </div>`;
    $('#rvForm').addEventListener('submit', async (e) => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target).entries()), b = e.target.querySelector('button');
      b.disabled = true; b.textContent = 'Sending…';
      try {
        const r = await sbFetch('/rest/v1/reviews', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ product_id: pid, name: d.name.trim(), rating: +d.rating, body: d.body.trim() }) });
        if (!r.ok) throw new Error();
        e.target.innerHTML = '<h3>Thank you!</h3><p class="rv-note">Your review was sent and will appear once our team approves it.</p>';
      } catch (err) { b.disabled = false; b.textContent = 'Submit Review'; showToast('Sorry, your review could not be sent. Please try again.'); }
    });
  };

  /* ---------- Shop page ---------- */
  const shopGrid = $('#shopGrid'), filter = $('#shopFilter');
  if (shopGrid && filter) {
    const apply = (f) => {
      const list = PRODUCTS.filter((x) => f === 'all' || x.cat === f);
      shopGrid.innerHTML = list.map(card).join('');
      $$('button', filter).forEach((b) => b.classList.toggle('on', b.dataset.f === f));
      const cnt = $('#shopCount'); if (cnt) cnt.textContent = list.length + (list.length === 1 ? ' product' : ' products');
    };
    filter.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      apply(b.dataset.f);
      history.replaceState(null, '', b.dataset.f === 'all' ? 'shop.html' : 'shop.html?c=' + b.dataset.f);
    });
    const q = new URLSearchParams(location.search).get('c');
    apply($$('button', filter).some((b) => b.dataset.f === q) ? q : 'all');
  }

  /* ---------- Product page (one-page picker) ---------- */
  const pd = $('#productDetail');
  if (pd) {
    const TAGS = {
      tea: ['No added sugar', 'Naturally herbal', 'Hot or iced', '2g tea bags'],
      coffee: ['Caffeine-free', 'No coffee beans', 'No added sugar', 'Hot or iced'],
    };
    const BADGE = { 30: 'Best value' };
    const NOTE = { 15: 'Try it out', 20: 'Try it out', 30: 'Everyday supply', 35: 'Everyday supply', 60: 'Stock up for the family', 70: 'Stock up for the family' };
    let x = byId(new URLSearchParams(location.search).get('id')) || PRODUCTS[0];
    let size, q = 1, gi = 0;
    const tick = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 8.5 3 3 7-7"/></svg>';
    const list = (arr) => `<ul class="ticks">${arr.map((t) => `<li>${t}</li>`).join('')}</ul>`;

    const paintGallery = () => {
      const g = (x.gallery || []).map((src, i) => ({ src, alt: ['Front of pack', 'Back of pack'][i] || 'Product photo', cover: /hero|lifestyle|banner/i.test(src) }));
      const main = $('#ppMain'), th = $('#ppThumbs');
      if (!g.length) { main.innerHTML = `<div class="pp2-ph">${pouch(x)}</div>`; th.innerHTML = ''; th.hidden = true; return; }
      th.hidden = false;
      const cur = g[gi] || g[0];
      main.innerHTML = `<img class="${cur.cover ? 'cover' : 'pack'}" src="${cur.src}" alt="${x.name} – ${cur.alt}" />`;
      th.innerHTML = g.map((it, i) => `<button class="${i === gi ? 'on' : ''}" data-i="${i}" aria-label="${it.alt}"><img class="${it.cover ? 'cover' : ''}" src="${it.src}" alt="" /></button>`).join('');
    };

    const paint = () => {
      document.title = `${x.name} — IMA Tea & Co.`;
      if (!x._vc) { x._vc = 1; px('track', 'ViewContent', { content_ids: [x.id], content_name: x.name, content_type: 'product', value: x.sizes && x.sizes[0] ? x.sizes[0][1] : 0, currency: 'PHP' }); }
      const crumb = $('#pdCrumb'); if (crumb) crumb.innerHTML = `<a href="index.html">Home</a><span>/</span><a href="shop.html">Shop</a><span>/</span>${x.name}`;
      size = x.sizes ? (size && x.sizes.find((s) => s[0] === size[0])) || x.sizes[0] : null;
      $('#ppTitle').innerHTML = `${x.name} <em>${x.sub}</em>`;
      $('#ppEyebrow').textContent = x.catName;
      $('#ppDesc').textContent = x.desc;
      $('#ppTags').innerHTML = (TAGS[x.cat] || []).map((t) => `<li>${tick}${t}</li>`).join('');
      $('#ppBlends').innerHTML = PRODUCTS.filter((p) => p.cat === x.cat).map((p) => `<button class="opt blend" role="radio" data-id="${p.id}">
            <span class="ic">${p.img ? `<img src="${p.img}" alt="" />` : '<i class="kraft"></i>'}</span>
            <span class="t"><b>${p.name}</b><small>${p.sub}</small></span>
            <span class="pr">${p.sizes ? `from ${money(p.sizes[0][1]).replace('.00', '')}` : '<em>Soon</em>'}</span></button>`).join('');
      $('#ppBlendStep').textContent = x.cat === 'coffee' ? 'Choose your rice coffee' : 'Choose your tea';
      $$('#ppBlends .opt').forEach((b) => { const on = b.dataset.id === x.id; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      const packs = $('#ppPacks'), buy = $('#ppBuy');
      if (x.sizes) {
        $('#ppStep2').hidden = false;
        packs.innerHTML = x.sizes.map(([b, p]) => `
          <button class="opt pack ${b === size[0] ? 'on' : ''}" role="radio" aria-checked="${b === size[0]}" data-b="${b}" data-p="${p}">
            ${BADGE[b] ? `<span class="pill">${BADGE[b]}</span>` : ''}
            <i class="dot"></i><span class="t"><b>${b} Tea Bags</b><small>${NOTE[b] || ''}</small></span>
            <span class="pr"><b>${money(p)}</b><small>${money(+(p / b).toFixed(2)).replace('.00', '')}/bag</small></span>
          </button>`).join('');
        buy.innerHTML = `
          <div class="qty"><button id="qMinus" aria-label="Less">−</button><span id="qVal">${q}</span><button id="qPlus" aria-label="More">+</button></div>
          <button class="btn btn-emerald pp2-cta" id="pdAdd">Add to Cart · <span id="ppTotal">${money(size[1] * q)}</span></button>`;
        $('#qMinus').onclick = () => { q = Math.max(1, q - 1); upd(); };
        $('#qPlus').onclick = () => { q = Math.min(20, q + 1); upd(); };
        $('#pdAdd').onclick = () => addToCart(x.id, size[0], q);
      } else {
        $('#ppStep2').hidden = true;
        buy.innerHTML = `<a href="contact.html" class="btn btn-emerald pp2-cta">Coming Soon · Notify Me</a>`;
      }
      $('#ppAcc').innerHTML = `
        <details><summary>Key Features<i></i></summary>${list(x.features)}</details>
        <details><summary>How to Prepare<i></i></summary>${list(x.prepare)}</details>
        <details><summary>Ways to Enjoy<i></i></summary><p>${x.enjoy}</p></details>`;
      gi = 0; paintGallery();
      const rel = $('#related'); if (rel) rel.innerHTML = PRODUCTS.filter((p) => p.id !== x.id).sort((a, b) => (a.cat === x.cat) - (b.cat === x.cat)).slice(0, 3).map(card).join('');
    };
    const upd = () => { $('#qVal').textContent = q; $('#ppTotal').textContent = money(size[1] * q); };

    pd.innerHTML = `
      <div class="pp2-info">
        <div class="eyebrow" id="ppEyebrow"></div>
        <h1 id="ppTitle"></h1>
        <p class="pp2-desc" id="ppDesc"></p>
        <ul class="pp2-tags" id="ppTags"></ul>
        <div class="pp2-step"><span class="n">1</span><span id="ppBlendStep">Choose your blend</span></div>
        <div class="pp2-blends" id="ppBlends" role="radiogroup" aria-label="Blend">
        </div>
        <div id="ppStep2">
          <div class="pp2-step"><span class="n">2</span>Choose your pack</div>
          <div class="pp2-packs" id="ppPacks" role="radiogroup" aria-label="Pack size"></div>
        </div>
        <div class="pp2-buy" id="ppBuy"></div>
        <ul class="pp2-trust"><li>Nationwide shipping</li><li>Free delivery ₱1,500+ (Metro Manila)</li><li>No added sugar</li></ul>
        <div class="pp-acc pp2-acc" id="ppAcc"></div>
      </div>
      <div class="pp2-gallery">
        <div class="pp2-main" id="ppMain"></div>
        <div class="pp2-thumbs" id="ppThumbs"></div>
      </div>`;

    $('#ppBlends').addEventListener('click', (e) => {
      const b = e.target.closest('.opt'); if (!b || b.dataset.id === x.id) return;
      x = byId(b.dataset.id); q = 1; paint();
      history.replaceState(null, '', 'product.html?id=' + x.id);
    });
    $('#ppPacks').addEventListener('click', (e) => {
      const b = e.target.closest('.opt'); if (!b) return;
      size = [+b.dataset.b, +b.dataset.p];
      $$('#ppPacks .opt').forEach((t) => { const on = t === b; t.classList.toggle('on', on); t.setAttribute('aria-checked', on); });
      upd();
    });
    $('#ppThumbs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; gi = +b.dataset.i; paintGallery(); });
    paint();
  }

  /* ---------- Cart drawer (bag → checkout → done), on every page ---------- */
  const PAY = { cod: ['Cash on Delivery', 'Pay when your order arrives'], bank: ['InstaPay QR', 'Scan with GCash, Maya or any bank app'], gcash: ['GCash', 'Send to our GCash number'], maya: ['Maya', 'Pay via Maya'] };
  const QR = setting('payments.qr_image') || 'assets/qr-instapay.png';
  const QR2 = setting('payments.qr2_image'), QR2L = setting('payments.qr2_label') || 'Second QR';
  const qrBox = (amt) => `<div class="qr-box"><img src="${esc(QR)}" alt="IMA Tea & Co. InstaPay QR code" /><div><b>Scan to pay${amt ? ' ' + money(amt) : ''}</b><p>Open GCash, Maya or your bank app, choose <em>Scan QR</em>, then send us a screenshot of your receipt on Viber.</p><a href="${esc(QR)}" download="IMA-Tea-InstaPay-QR" class="qr-dl">Save QR image</a></div></div>` + (QR2 ? `<div class="qr-box"><img src="${esc(QR2)}" alt="${esc(QR2L)} QR code" /><div><b>Or scan: ${esc(QR2L)}</b><a href="${esc(QR2)}" download="IMA-Tea-QR-2" class="qr-dl">Save QR image</a></div></div>` : '');
  const pays = Object.keys(PAY).filter((k) => (SETTINGS.payments ? SETTINGS.payments[k] : k === 'cod' || k === 'bank'));
  const IC = {
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 18l-6-6 6-6"/></svg>',
    bin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
  };
  const drawer = document.createElement('div');
  drawer.className = 'cd'; drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML = `<div class="cd-ov" data-close></div>
    <aside class="cd-panel" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div class="cd-track" id="cdTrack">
        <section class="cd-view" id="cdBag"></section>
        <section class="cd-view" id="cdCheckout"></section>
      </div>
    </aside>`;
  document.body.appendChild(drawer);
  let lastAdded = null;
  const openCart = () => { paintBag(); setStep(0); drawer.classList.add('on'); drawer.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('cd-lock'); };
  const closeCart = () => { drawer.classList.remove('on'); drawer.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('cd-lock'); };
  const setStep = (n) => { $('#cdTrack').style.transform = `translateX(${-50 * n}%)`; drawer.dataset.step = n; $$('.cd-view', drawer).forEach((v, k) => v.scrollTop = 0); };
  drawer.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeCart(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('on')) closeCart(); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href="cart.html"], [data-cart-open]');
    if (a) { e.preventDefault(); openCart(); }
  });

  const freeMin = () => +(setting('delivery.free_minimum') || 1500);
  const paintBag = () => {
    const bag = $('#cdBag');
    const n = cartCount(), tot = cartTotal(), left = Math.max(0, freeMin() - tot), pct = Math.min(100, (tot / freeMin()) * 100);
    bag.innerHTML = `
      <header class="cd-head"><div><h3>Your Bag</h3><small>${n} item${n === 1 ? '' : 's'}</small></div><button class="cd-x" data-close aria-label="Close">${IC.x}</button></header>
      ${n ? `<div class="cd-free ${left ? '' : 'ok'}"><div class="cd-free-t">${IC.truck}<span>${left ? `Add <b>${money(left)}</b> more for <b>free delivery</b> in Metro Manila` : '<b>You’ve unlocked free delivery</b> in Metro Manila'}</span></div><div class="cd-bar"><i style="width:${pct}%"></i></div></div>` : ''}
      <div class="cd-body">${n ? cart.map((i, k) => `
        <div class="cd-item ${lastAdded === i.id + ':' + i.bags ? 'new' : ''}" style="animation-delay:${k * 0.05}s">
          <a class="cd-img" href="product.html?id=${i.id}">${i.img ? `<img src="${i.img}" alt="" />` : ''}</a>
          <div class="cd-info">
            <a href="product.html?id=${i.id}" class="cd-name">${esc(i.name)}</a>
            <small>${i.bags} tea bags · ${money(i.price)}</small>
            <div class="cd-row">
              <div class="cd-qty"><button data-k="${k}" data-d="-1" aria-label="Less" ${i.qty < 2 ? 'disabled' : ''}>−</button><span>${i.qty}</span><button data-k="${k}" data-d="1" aria-label="More">+</button></div>
              <b class="cd-line">${money(i.price * i.qty)}</b>
            </div>
          </div>
          <button class="cd-rm" data-rm="${k}" aria-label="Remove">${IC.bin}</button>
        </div>`).join('') : `
        <div class="cd-empty"><div class="cd-empty-ic">${IC.bag}</div><h4>Your bag is empty</h4><p>Malunggay herbal teas and caffeine-free rice coffee are waiting for you.</p>
          <a href="herbal-teas.html" class="btn btn-emerald">Shop Herbal Teas</a><a href="rice-coffee.html" class="btn btn-line">Shop Rice Coffee</a></div>`}
      </div>
      ${n ? `<footer class="cd-foot">
        <div class="cd-sum"><span>Subtotal</span><b>${money(tot)}</b></div>
        <p class="cd-fine">Delivery fee is confirmed on Viber after you order.</p>
        <button class="btn btn-gold cd-go" id="cdToCheckout">Checkout · ${money(tot)}</button>
        <button class="cd-cont" data-close>Continue shopping</button>
      </footer>` : ''}`;
    lastAdded = null;
    const go = $('#cdToCheckout'); if (go) go.onclick = () => { paintCheckout(); setStep(1); px('track', 'InitiateCheckout', { value: cartTotal(), currency: 'PHP', num_items: cart.reduce((n, i) => n + i.qty, 0), content_ids: cart.map((i) => i.id), content_type: 'product' }); };
  };
  $('#cdBag').addEventListener('click', (e) => {
    const q = e.target.closest('[data-d]'), rm = e.target.closest('[data-rm]');
    if (q) { const it = cart[+q.dataset.k]; it.qty = Math.max(1, Math.min(50, it.qty + +q.dataset.d)); saveCart(); paintCart(); paintBag(); }
    else if (rm) {
      const row = rm.closest('.cd-item'); row.classList.add('out');
      setTimeout(() => { cart.splice(+rm.dataset.rm, 1); saveCart(); paintCart(); paintBag(); }, 280);
    }
  });

  const paintCheckout = () => {
    $('#cdCheckout').innerHTML = `
      <header class="cd-head"><button class="cd-back" id="cdBack" aria-label="Back to bag">${IC.back}</button><div><h3>Checkout</h3><small>${cartCount()} item${cartCount() === 1 ? '' : 's'} · ${money(cartTotal())}</small></div><button class="cd-x" data-close aria-label="Close">${IC.x}</button></header>
      <form class="cd-body cd-form" id="coForm">
        <div class="cd-mini">${cart.map((i) => `<div><span class="cd-mini-img">${i.img ? `<img src="${i.img}" alt="" />` : ''}<em>${i.qty}</em></span><p>${esc(i.name)}<small>${i.bags} tea bags</small></p><b>${money(i.price * i.qty)}</b></div>`).join('')}</div>
        <h4 class="cd-sec">Delivery details</h4>
        <div class="field"><label for="co-name">Full name</label><input id="co-name" name="name" required autocomplete="name" /></div>
        <div class="f-row">
          <div class="field"><label for="co-phone">Mobile / Viber</label><input id="co-phone" name="phone" required autocomplete="tel" inputmode="tel" placeholder="09XX XXX XXXX" /></div>
          <div class="field"><label for="co-email">Email (optional)</label><input id="co-email" name="email" type="email" autocomplete="email" /></div>
        </div>
        <div class="field"><label for="co-address">Complete address</label><textarea id="co-address" name="address" required rows="2" autocomplete="street-address" placeholder="House no., street, barangay"></textarea></div>
        <div class="field"><label for="co-city">City / Province</label><input id="co-city" name="city" required /></div>
        <h4 class="cd-sec">Payment</h4>
        <div class="co-pay">${pays.map((k, i) => `<label class="opt ${i ? '' : 'on'}"><input type="radio" name="payment_method" value="${k}" ${i ? '' : 'checked'} /><i class="dot"></i><span class="t"><b>${PAY[k][0]}</b><small>${PAY[k][1]}${k === 'gcash' && setting('payments.gcash_number') ? ': ' + esc(setting('payments.gcash_number')) : ''}</small></span></label>`).join('')}</div>
        <div id="coQr" class="cd-qr ${pays[0] === 'bank' ? 'show' : ''}">${qrBox(cartTotal())}</div>
        <div class="field"><label for="co-notes">Notes (optional)</label><input id="co-notes" name="notes" placeholder="Landmark, delivery time, etc." /></div>
      </form>
      <footer class="cd-foot">
        <div class="cd-sum"><span>Total</span><b>${money(cartTotal())}</b></div>
        <p class="cd-fine">We’ll message you on Viber to confirm your order and delivery fee.</p>
        <button class="btn btn-gold cd-go" type="submit" form="coForm" id="coBtn">Place Order · ${money(cartTotal())}</button>
      </footer>`;
    $('#cdBack').onclick = () => { paintBag(); setStep(0); };
    $$('#cdCheckout .co-pay .opt').forEach((l) => l.addEventListener('change', () => {
      $$('#cdCheckout .co-pay .opt').forEach((o) => o.classList.toggle('on', o.querySelector('input').checked));
      $('#coQr').classList.toggle('show', new FormData($('#coForm')).get('payment_method') === 'bank');
    }));
    $('#coForm').addEventListener('submit', placeOrder);
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target), btn = $('#coBtn');
    const customer = Object.fromEntries(f.entries());
    btn.disabled = true; btn.innerHTML = '<span class="cd-spin"></span> Placing order…';
    try {
      const r = await sbFetch('/rest/v1/rpc/place_order', { method: 'POST', body: JSON.stringify({ customer, cart: cart.map((i) => ({ product_id: i.id, bags: i.bags, qty: i.qty })) }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || 'Something went wrong.');
      px('track', 'Purchase', { value: +d.subtotal, currency: 'PHP', content_ids: cart.map((i) => i.id), content_type: 'product', num_items: cart.reduce((n, i) => n + i.qty, 0) }, { eventID: 'order-' + d.order_no });
      cart = []; saveCart(); paintCart();
      const viber = setting('contact.viber') || '';
      $('#cdCheckout').innerHTML = `
        <header class="cd-head"><div><h3>Order placed</h3><small>Order #${d.order_no}</small></div><button class="cd-x" data-close aria-label="Close">${IC.x}</button></header>
        <div class="cd-body cd-done">
          <div class="cd-check"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div>
          <h4>Thank you, ${esc(customer.name.split(' ')[0])}!</h4>
          <p>Your order <b>#${d.order_no}</b> (${money(+d.subtotal)}) has been received.</p>
          <p>We’ll message you on Viber${viber ? ` from <b>${esc(viber)}</b>` : ''} to confirm your order and delivery.</p>
          ${customer.payment_method === 'bank' ? qrBox(+d.subtotal) : ''}
        </div>
        <footer class="cd-foot"><button class="btn btn-gold cd-go" data-close>Continue Shopping</button></footer>`;
      $('#cdCheckout').scrollTop = 0;
    } catch (err) {
      btn.disabled = false; btn.textContent = 'Place Order · ' + money(cartTotal());
      showToast(esc(err.message));
    }
  };

  // cart.html and #cart links open the drawer
  if ($('#cartPage') || location.hash === '#cart') { const cp = $('#cartPage'); if (cp) cp.innerHTML = `<div class="cart-empty"><h2>Your bag</h2><p>Your bag opens on the side so you can keep browsing.</p><button class="btn btn-emerald" data-cart-open>Open My Bag</button> <a href="shop.html" class="btn btn-line">Shop All Products</a></div>`; setTimeout(openCart, 150); }

  /* ---------- Header: sticky state ---------- */
  const header = $('#header');
  if (header) addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 40), { passive: true });

  /* ---------- Mega menu ---------- */
  const desktop = matchMedia('(min-width: 861px)');
  const hoverable = matchMedia('(hover: hover)');
  const items = $$('.has-mm');
  let closeT;
  const openItem = (li) => {
    items.forEach((x) => x !== li && x.classList.remove('open'));
    li.classList.add('open'); if (desktop.matches) document.body.classList.add('mm-open');
  };
  const closeAll = () => { items.forEach((x) => x.classList.remove('open')); document.body.classList.remove('mm-open'); };
  const toggle = $('#menuToggle'), nav = $('#nav');
  const closeDrawer = () => { if (nav) nav.classList.remove('open'); document.body.classList.remove('drawer-open'); };

  items.forEach((li) => {
    const link = $('.mnav-link', li);
    li.addEventListener('mouseenter', () => { if (desktop.matches && hoverable.matches) { clearTimeout(closeT); openItem(li); } });
    li.addEventListener('mouseleave', () => { if (desktop.matches && hoverable.matches) closeT = setTimeout(closeAll, 140); });
    link.addEventListener('click', (e) => {
      if (desktop.matches && hoverable.matches) return; // desktop: label goes to the page; hover shows the choices
      e.preventDefault(); // touch: first tap shows the choices
      li.classList.contains('open') ? li.classList.remove('open') : openItem(li);
    });
    link.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); openItem(li); const f = $('.mm a', li); f && f.focus(); }
    });
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) { li.classList.remove('open'); if (!$('.has-mm.open')) document.body.classList.remove('mm-open'); } });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeAll(); closeDrawer(); } });
  document.addEventListener('click', (e) => {
    if (desktop.matches && !e.target.closest('.has-mm')) closeAll();
    if (document.body.classList.contains('drawer-open') && e.target === document.body) closeDrawer();
  });

  /* ---------- Mobile drawer ---------- */
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const o = !nav.classList.contains('open');
      nav.classList.toggle('open', o); document.body.classList.toggle('drawer-open', o);
    });
    const x = $('#navClose'); if (x) x.addEventListener('click', closeDrawer);
    desktop.addEventListener('change', () => { closeDrawer(); closeAll(); });
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$('.reveal').forEach((el) => io.observe(el));

  /* ---------- Theme preview switch (remove before launch) ---------- */
  const ts = $('#themeSwitch');
  if (ts) {
    const paintT = () => { const f = document.documentElement.classList.contains('theme-forest'); $$('button', ts).forEach((b) => b.classList.toggle('on', (b.dataset.t === 'forest') === f)); };
    paintT();
    ts.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      document.documentElement.classList.toggle('theme-forest', b.dataset.t === 'forest');
      try { localStorage.setItem('imaTheme2', b.dataset.t); } catch (err) {}
      paintT();
    });
  }

  /* ---------- Forms (front-end only until connected to an email service) ---------- */
  /* ---------- Anonymous visit counter (no names, no cookies) ---------- */
  try {
    let vid = localStorage.getItem('imaVid'); if (!vid) { vid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4); localStorage.setItem('imaVid', vid); }
    const ref = document.referrer && !document.referrer.includes(location.host) ? new URL(document.referrer).hostname : '';
    const w = innerWidth, device = /iPad|Tablet/i.test(navigator.userAgent) || (w >= 600 && w < 1024 && 'ontouchstart' in window) ? 'tablet' : w < 760 ? 'mobile' : 'desktop';
    const pid = location.pathname.includes('product') ? new URLSearchParams(location.search).get('id') || '' : '';
    sbFetch('/rest/v1/page_views', { method: 'POST', keepalive: true, headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ visitor: vid, path: (location.pathname.replace(/\/$/, '/index.html') + (pid ? '?id=' + pid : '')).slice(0, 300), title: document.title.replace(/ — IMA Tea & Co\.?$/, '').slice(0, 200), product_id: pid.slice(0, 80), referrer: ref.slice(0, 200), device }) }).catch(() => {});
  } catch (e) {}

  const news = $('#newsForm');
  if (news) news.addEventListener('submit', (e) => { e.preventDefault(); news.reset(); showToast('Welcome to the circle. Check your inbox for <b>10% off</b>'); });
  const contact = $('#contactForm');
  if (contact) contact.addEventListener('submit', (e) => { e.preventDefault(); contact.reset(); showToast('Thank you — <b>we’ll get back to you</b> within 1–2 business days'); });
})();
