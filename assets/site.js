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
  /* ---------- Announcement marquee ---------- */
  const freeMinVal = () => +(setting('delivery.free_minimum') || 1000);
  const pesoWhole = (n) => '₱' + Number(n).toLocaleString('en-PH');
  document.querySelectorAll('[data-freemin]').forEach((el) => (el.textContent = pesoWhole(freeMinVal())));
  {
    const box = document.querySelector('#announce');
    const list = ((setting('content.announcements') || []).filter(Boolean).length ? setting('content.announcements').filter(Boolean) : [setting('delivery.announcement') || `Free shipping on orders above ${pesoWhole(freeMinVal())} within Metro Manila`].filter(Boolean));
    if (box && list.length) {
      const row = list.map((t) => `<span>${esc(t)}</span><i aria-hidden="true">✦</i>`).join('');
      box.innerHTML = `<div class="mq" aria-label="${esc(list.join('. '))}"><div class="mq-track" aria-hidden="true">${row}${row}${row}${row}</div></div>`;
      const tr = box.querySelector('.mq-track');
      requestAnimationFrame(() => { const w = tr.scrollWidth / 4; tr.style.setProperty('--mq-w', w + 'px'); tr.style.animationDuration = Math.max(18, w / 45) + 's'; });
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

  /* ---------- Hero banner slider (extra slides managed in admin → Website content) ---------- */
  const UNS = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=72`;
  const DEFAULT_SLIDES = [
    { image: 'assets/hero-moringa-tea.webp', image_m: 'assets/hero-moringa-tea-sm.webp', pos: '62% 50%', pos_m: '64% 50%',
      pouches: ['assets/p-guyabano-front.webp'], pclass: 'edge',
      eyebrow: 'Your daily ritual', title: 'A calm cup of', title_em: 'malunggay goodness.',
      text: 'Light, earthy and naturally herbal. Enjoy IMA Malunggay Tea warm in the morning or iced in the afternoon.', cta: 'Shop Herbal Teas', href: 'herbal-teas.html' },
    { image: UNS('1790053101987-edded0e97537', 1920), image_m: UNS('1790053101987-edded0e97537', 900), pos: '60% 40%',
      pouches: ['assets/p-vanilla-front.webp', 'assets/p-guyabano-front.webp'],
      eyebrow: 'From the miracle tree', title: 'Pure malunggay,', title_em: 'brewed with care.',
      text: 'Every IMA blend starts with real malunggay leaves. No added sugar, just a comforting cup you can enjoy hot or iced.', cta: 'Shop Herbal Teas', href: 'herbal-teas.html' },
    { image: UNS('1571934811356-5cc061b6821f', 1920), image_m: UNS('1571934811356-5cc061b6821f', 900), pos: '50% 50%',
      pouches: ['assets/p-pure-rice-front.webp', 'assets/p-rice-malunggay-front.webp'],
      eyebrow: 'New · Caffeine-free', title: 'Rice Coffee,', title_em: 'zero caffeine.',
      text: 'Roasted rice for a smooth, coffee-like cup any time of day. Choose Pure Rice or Rice Coffee with Malunggay.', cta: 'Shop Rice Coffee', href: 'rice-coffee.html' },
    { image: UNS('1627435601361-ec25f5b1d0e5', 1920), image_m: UNS('1627435601361-ec25f5b1d0e5', 900), pos: '75% 50%',
      pouches: ['assets/p-vanilla-front.webp'],
      eyebrow: 'Free shipping', title: 'Free delivery', title_em: `on orders ${pesoWhole(freeMinVal())}+`,
      text: 'Within Metro Manila. Pay by Cash on Delivery or InstaPay QR, and we confirm every order personally on Viber.', cta: 'Shop All Products', href: 'shop.html' },
  ];
  const heroEl = $('.hero2');
  if (heroEl) {
    const custom = (C.slides || []).filter((x) => x && x.image);
    const extra = custom.length ? custom : DEFAULT_SLIDES;
    const first = { eyebrow: $('#heroEyebrow')?.textContent, title: $('#heroTitle')?.textContent, title_em: $('#heroTitleEm')?.textContent, text: $('#heroText')?.textContent, cta: $('.h2-cta .btn')?.textContent, href: $('.h2-cta .btn')?.getAttribute('href') };
    const slides = [first, ...extra];
    const bg = heroEl.querySelector('.h2-bg');
    const mob = matchMedia('(max-width:860px)').matches;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const DUR = 7000;
    extra.forEach((x, k) => {
      const lay = document.createElement('div'); lay.className = 'h2-alt'; lay.dataset.i = k + 1;
      const pos = (mob && x.pos_m) || x.pos || '50% 50%';
      lay.innerHTML = `<img data-src="${esc(mob && x.image_m ? x.image_m : x.image)}" alt="" decoding="async" style="object-position:${esc(pos)}" />` +
        ((x.pouches || []).length ? `<div class="h2-pouches n${x.pouches.length} ${esc(x.pclass || '')}">${x.pouches.map((u) => `<img data-src="${esc(u)}" alt="" decoding="async" />`).join('')}</div>` : '');
      bg.appendChild(lay);
    });
    heroEl.style.setProperty('--h2-dur', DUR + 'ms');
    const copy = heroEl.querySelector('.h2-copy');
    const dots = document.createElement('div'); dots.className = 'h2-dots';
    dots.innerHTML = slides.map((_, k) => `<button aria-label="Slide ${k + 1}" class="${k ? '' : 'on'}"><i><u></u></i></button>`).join('');
    heroEl.appendChild(dots);
    let cur = 0, timer, z = 2, busyT;
    const loadAll = () => $$('.h2-alt img[data-src]', bg).forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
    const restartDot = (k) => $$('button', dots).forEach((d, j) => { d.classList.remove('on'); if (j === k) { void d.offsetWidth; d.classList.add('on'); } });
    const show = (k) => {
      if (k === cur) return;
      loadAll();
      const prev = cur, x = slides[k];
      const inL = k ? $(`.h2-alt[data-i="${k}"]`, bg) : null, outL = prev ? $(`.h2-alt[data-i="${prev}"]`, bg) : null;
      if (inL) { inL.style.zIndex = ++z; inL.classList.add('on'); }
      clearTimeout(busyT);
      busyT = setTimeout(() => { $$('.h2-alt', bg).forEach((l) => { if (l !== inL) l.classList.remove('on'); }); }, 1700);
      if (!inL && outL) { outL.style.zIndex = ++z; outL.classList.remove('on'); }
      copy.classList.add('swap');
      setTimeout(() => {
        $('#heroEyebrow').textContent = x.eyebrow || ''; $('#heroTitle').textContent = x.title || ''; $('#heroTitleEm').textContent = x.title_em || '';
        $('#heroText').textContent = x.text || ''; const b = $('.h2-cta .btn'); if (b) { b.textContent = x.cta || 'Shop Now'; b.setAttribute('href', x.href || 'shop.html'); }
        copy.classList.remove('swap'); copy.classList.add('enter');
        setTimeout(() => copy.classList.remove('enter'), 1200);
      }, 520);
      restartDot(k);
      cur = k;
    };
    const next = () => show((cur + 1) % slides.length);
    const play = () => { clearInterval(timer); if (!reduce) { heroEl.classList.remove('paused'); timer = setInterval(next, DUR); } };
    const pause = () => { clearInterval(timer); heroEl.classList.add('paused'); };
    dots.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { show([...dots.children].indexOf(b)); play(); } });
    let sx = null;
    heroEl.addEventListener('touchstart', (e) => (sx = e.touches[0].clientX), { passive: true });
    heroEl.addEventListener('touchend', (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) { show((cur + (dx < 0 ? 1 : slides.length - 1)) % slides.length); play(); } sx = null; });
    heroEl.addEventListener('mouseenter', pause); heroEl.addEventListener('mouseleave', play);
    document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1800));
    addEventListener('load', () => idle(loadAll));
    setTimeout(loadAll, 4000);
    setTimeout(() => copy.classList.add('ready'), 1900);
    restartDot(0); play();
  }

  /* ---------- Customer reviews (managed in admin → Website content → Reviews) ---------- */
  const starRow = (n) => `<span class="rv-stars" aria-label="${n} out of 5 stars">${[1, 2, 3, 4, 5].map((k) => `<i class="${n >= k ? 'f' : n >= k - 0.5 ? 'h' : ''}" style="--d:${k * 0.16}s"><svg viewBox="0 0 24 24"><path d="m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>${n >= k ? '' : n >= k - 0.5 ? '<svg class="hf" viewBox="0 0 24 24"><path d="m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>' : ''}</i>`).join('')}</span>`;
  const reviewsEl = $('#reviewsBand');
  const allReviews = (C.testimonials || []).filter((r) => r && r.quote && r.name);
  /* One compact carousel: focused card in the middle, neighbours faded at the sides. */
  const paintCarousel = (el, items, head) => {
    if (!el || !items.length) return;
    el.innerHTML = `<div class="container">
      <div class="section-head reveal"><div class="eyebrow">${head.eyebrow}</div><h2 class="h-serif">${head.title}</h2>${head.sub ? `<p class="rv-avg">${head.sub}</p>` : ''}</div>
      <div class="rvc" tabindex="0" aria-roledescription="carousel">
        <div class="rvc-track">${items.map((r, i) => `<article class="rvc-card${r.invite ? ' invite' : ''}" data-i="${i}" aria-hidden="true">
          <div class="rvc-head"><div class="rvc-ph">${r.ph}</div><div><b>${r.name}</b>${r.sub ? `<small>${r.sub}</small>` : ''}</div></div>
          <span class="rvc-q" aria-hidden="true">“</span>
          <blockquote>${r.quote}</blockquote>
          ${r.foot ? `<div class="rvc-foot">${r.foot}</div>` : ''}
        </article>`).join('')}</div>
        ${items.length > 1 ? `<button class="rvc-nav prev" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><button class="rvc-nav next" aria-label="Next"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button>
        <div class="rvc-dots">${items.map((_, i) => `<button aria-label="Review ${i + 1}"></button>`).join('')}</div>` : ''}
      </div></div>`;
    el.hidden = false;
    const cards = $$('.rvc-card', el), dots = $$('.rvc-dots button', el), n = cards.length, box = $('.rvc', el);
    let cur = 0, t;
    const go = (k) => {
      cur = (k + n) % n;
      cards.forEach((c, i) => {
        let d = i - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
        c.dataset.pos = Math.abs(d) > 1 ? (d < 0 ? 'far-l' : 'far-r') : d === 0 ? 'c' : d < 0 ? 'l' : 'r';
        c.setAttribute('aria-hidden', d ? 'true' : 'false');
        c.classList.remove('lit'); if (!d) { void c.offsetWidth; c.classList.add('lit'); }
      });
      dots.forEach((b, i) => b.classList.toggle('on', i === cur));
    };
    const play = () => { clearInterval(t); if (n > 1) t = setInterval(() => go(cur + 1), 6500); };
    $('.rvc-nav.prev', el)?.addEventListener('click', () => { go(cur - 1); play(); });
    $('.rvc-nav.next', el)?.addEventListener('click', () => { go(cur + 1); play(); });
    dots.forEach((b, i) => b.addEventListener('click', () => { go(i); play(); }));
    cards.forEach((c, i) => c.addEventListener('click', () => { if (i !== cur) { go(i); play(); } }));
    box.addEventListener('mouseenter', () => clearInterval(t)); box.addEventListener('mouseleave', play);
    box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { go(cur - 1); play(); } if (e.key === 'ArrowRight') { go(cur + 1); play(); } });
    let sx = null;
    box.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); play(); } sx = null; });
    go(0);
    const tio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); if (e.target === box) play(); tio.unobserve(e.target); } }), { threshold: 0.25 });
    [box, ...$$('.section-head', el)].forEach((x) => tio.observe(x));
  };
  {
    const pid = $('#productDetail') ? new URLSearchParams(location.search).get('id') : null;
    const mine = pid ? allReviews.filter((r) => r.product === pid) : [];
    const list = mine.length ? mine : allReviews;
    if (list.length) {
      const avg = list.reduce((s2, r) => s2 + (+r.rating || 5), 0) / list.length;
      paintCarousel(reviewsEl, list.map((r) => {
        const prod = PRODUCTS.find((p) => p.id === r.product);
        const ini = String(r.name).trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
        return {
          ph: r.photo ? `<img src="${esc(r.photo)}" alt="${esc(r.name)}" loading="lazy" />` : `<span>${esc(ini)}</span>`,
          name: esc(r.name), sub: esc(r.location || (prod ? 'Review on ' + prod.name : '')),
          quote: esc(r.quote),
          foot: `${starRow(+r.rating || 5)}${+r.count ? `<span class="tm-count">${(+r.count).toLocaleString('en-PH')} 5-star reviews</span>` : r.benefit ? `<span class="tm-tag">${esc(r.benefit)}</span>` : ''}`,
        };
      }), { eyebrow: 'Customer stories', title: mine.length ? 'What customers <em>say</em>' : 'Loved by our <em>customers</em>', sub: `${starRow(Math.round(avg * 2) / 2)}<b>${avg.toFixed(1)}</b> from ${list.length} customer review${list.length === 1 ? '' : 's'}` });
    } else if (reviewsEl) {
      /* No real reviews yet: benefits in the same carousel + an invite (never invented customer quotes). */
      const ICO = (p) => `<svg viewBox="0 0 24 24"><path d="${p}"/></svg>`;
      paintCarousel(reviewsEl, [
        { ph: ICO('M5 19c0-8 5-14 15-15-1 10-7 15-15 15Zm0 0 7-7'), name: 'Rich in nutrients', sub: 'IMA Malunggay Herbal Teas', quote: 'Malunggay leaves are naturally packed with vitamins, minerals and antioxidants, all in one warm, comforting cup.', foot: '<span class="tm-tag">Why malunggay</span>' },
        { ph: ICO('M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6V9Zm13 1h1.5a2.5 2.5 0 0 1 0 5H17M8 2c-.8 1.2.8 2 0 3.5M12 2c-.8 1.2.8 2 0 3.5'), name: 'A calm daily ritual', sub: 'Vanilla and Guyabano blends', quote: 'Light, earthy and naturally herbal, with no added sugar. Enjoy it warm in the morning or iced in the afternoon.', foot: '<span class="tm-tag">How to enjoy it</span>' },
        { ph: ICO('M12 3c3 3 5 6 5 10a5 5 0 0 1-10 0c0-4 2-7 5-10Zm0 6v11'), name: 'Zero caffeine', sub: 'IMA Rice Coffee', quote: 'Roasted rice gives a smooth, coffee-like cup without the jitters, so you can enjoy it any time, even at night.', foot: '<span class="tm-tag">Why rice coffee</span>' },
        { invite: true, ph: '<span>★</span>', name: 'Your review here', sub: 'Tried IMA Tea or Rice Coffee?', quote: 'We would love to hear how it fits your day. Your words could be the next one on this page.', foot: `${starRow(5)}<a class="tm-link" href="contact.html">Share your review →</a>` },
      ], { eyebrow: 'Health in every cup', title: 'Goodness you can <em>feel</em>', sub: '' });
    }
  }

  /* ---------- Educational videos (load only when tapped) ---------- */
  const DEFAULT_VIDEOS = [
    { url: 'https://www.youtube.com/watch?v=3Wpm2udd5aQ', title: 'Malunggay: health benefits explained', by: 'MedikoPh' },
    { url: 'https://www.youtube.com/watch?v=n0SLWX31U7k', title: 'What moringa does for the body, from a doctor', by: 'Leonid Kim MD' },
    { url: 'https://www.youtube.com/watch?v=4WSJDhjgA4o', title: 'Health benefits of moringa (malunggay)', by: 'Dr Mike Manio' },
    { url: 'https://www.youtube.com/watch?v=9jHgSNBYaaU', title: 'Kapeng bigas: the rice coffee alternative', by: 'UNTV News' },
  ];
  const ytId = (u) => (String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
  const videosEl = $('#videosBand');
  const vids = ((C.videos || []).filter((v) => v && v.url).length ? C.videos.filter((v) => v && v.url) : DEFAULT_VIDEOS).slice(0, 6);
  if (videosEl && vids.length) {
    videosEl.innerHTML = `<div class="container">
      <div class="section-head reveal"><div class="eyebrow">Learn</div><h2 class="h-serif">Good to <em>know</em></h2><p>Short videos about malunggay and rice coffee. Tap to play.</p></div>
      <div class="vd-grid">${vids.map((v, i) => { const id = ytId(v.url); const fb = /facebook\.com|fb\.watch/.test(v.url);
        return `<div class="vd reveal" style="transition-delay:${i * 0.12}s"><button class="vd-play" data-yt="${id || ''}" data-fb="${fb ? esc(v.url) : ''}" aria-label="Play: ${esc(v.title || 'video')}">
          ${id ? `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" />` : `<span class="vd-ph"></span>`}
          <span class="vd-btn"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span></button>
          <div class="vd-meta"><b>${esc(v.title || 'Watch video')}</b>${v.by ? `<small>${esc(v.by)}</small>` : ''}</div></div>`; }).join('')}</div>
      <p class="vd-note">Videos are from independent sources and are for general information only. They are not medical advice.</p></div>`;
    videosEl.hidden = false;
    videosEl.addEventListener('click', (e) => {
      const b = e.target.closest('.vd-play'); if (!b) return;
      const src = b.dataset.yt ? `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1`
        : `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(b.dataset.fb)}&show_text=false&autoplay=1`;
      b.outerHTML = `<div class="vd-frame"><iframe src="${src}" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>`;
    });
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
        <ul class="pp2-trust"><li>Nationwide shipping</li><li>Free delivery ${pesoWhole(freeMinVal())}+ (Metro Manila)</li><li>No added sugar</li></ul>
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
  const qrBox = (amt) => `<div class="qr-box"><img src="${esc(QR)}" alt="IMA Tea & Co. InstaPay QR code" /><div><b>Scan to pay${amt ? ' ' + money(amt) : ''}</b><p>Open GCash, Maya or your bank app, choose <em>Scan QR</em>, pay the total, then upload a screenshot of your receipt below.</p><a href="${esc(QR)}" download="IMA-Tea-InstaPay-QR" class="qr-dl">Save QR image</a></div></div>` + (QR2 ? `<div class="qr-box"><img src="${esc(QR2)}" alt="${esc(QR2L)} QR code" /><div><b>Or scan: ${esc(QR2L)}</b><a href="${esc(QR2)}" download="IMA-Tea-QR-2" class="qr-dl">Save QR image</a></div></div>` : '');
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

  const freeMin = () => freeMinVal();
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

  const PROVINCES = ['Metro Manila','Abra','Agusan del Norte','Agusan del Sur','Aklan','Albay','Antique','Apayao','Aurora','Basilan','Bataan','Batanes','Batangas','Benguet','Biliran','Bohol','Bukidnon','Bulacan','Cagayan','Camarines Norte','Camarines Sur','Camiguin','Capiz','Catanduanes','Cavite','Cebu','Cotabato','Davao de Oro','Davao del Norte','Davao del Sur','Davao Occidental','Davao Oriental','Dinagat Islands','Eastern Samar','Guimaras','Ifugao','Ilocos Norte','Ilocos Sur','Iloilo','Isabela','Kalinga','La Union','Laguna','Lanao del Norte','Lanao del Sur','Leyte','Maguindanao del Norte','Maguindanao del Sur','Marinduque','Masbate','Misamis Occidental','Misamis Oriental','Mountain Province','Negros Occidental','Negros Oriental','Northern Samar','Nueva Ecija','Nueva Vizcaya','Occidental Mindoro','Oriental Mindoro','Palawan','Pampanga','Pangasinan','Quezon','Quirino','Rizal','Romblon','Samar','Sarangani','Siquijor','Sorsogon','South Cotabato','Southern Leyte','Sultan Kudarat','Sulu','Surigao del Norte','Surigao del Sur','Tarlac','Tawi-Tawi','Zambales','Zamboanga del Norte','Zamboanga del Sur','Zamboanga Sibugay'];
  let coDraft = (() => { try { return JSON.parse(localStorage.getItem('imaCustomer')) || {}; } catch (e) { return {}; } })();
  let receiptFile = null;
  const phDigits = (v) => { let d = String(v || '').replace(/\D/g, ''); if (d.startsWith('63')) d = '0' + d.slice(2); else if (d.startsWith('9')) d = '0' + d; return d; };
  const phFormat = (d) => [d.slice(0, 4), d.slice(4, 7), d.slice(7, 11), d.slice(11)].filter(Boolean).join(' ');
  const phCheck = (v) => {
    const d = phDigits(v);
    if (!d) return ['', ''];
    if (!d.startsWith('09')) return ['bad', 'Mobile numbers start with 09, e.g. 0917 123 4567.'];
    if (d.length < 11) return ['bad', `Number is too short: ${d.length} of 11 digits.`];
    if (d.length > 11) return ['bad', `Number is too long: ${d.length} digits. It should be 11.`];
    return ['ok', 'Looks good. We’ll confirm your order on Viber.'];
  };
  const fl = (name, label, o = {}) => `<div class="fl${o.cls ? ' ' + o.cls : ''}" data-f="${name}">
      <input id="co-${name}" name="${name}" placeholder=" " ${o.type ? `type="${o.type}"` : ''} ${o.attrs || ''} value="${esc(coDraft[name] || '')}" />
      <label for="co-${name}">${label}</label>${o.tip ? `<span class="fl-tip" tabindex="0" aria-label="${esc(o.tip)}" data-tip="${esc(o.tip)}">?</span>` : ''}<p class="fl-msg"></p></div>`;
  const fileExt = (f) => (f.type === 'application/pdf' ? 'pdf' : f.type === 'image/png' ? 'png' : f.type === 'image/webp' ? 'webp' : /heic|heif/.test(f.type) ? 'heic' : 'jpg');
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16); }));
  const shrink = (file) => new Promise((res) => {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return res(file);
    const img = new Image();
    img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.toBlob((b) => res(b && b.size < file.size ? new File([b], 'receipt.jpg', { type: 'image/jpeg' }) : file), 'image/jpeg', 0.85); URL.revokeObjectURL(img.src); };
    img.onerror = () => res(file); img.src = URL.createObjectURL(file);
  });
  const uploadReceipt = async (file) => {
    const f = await shrink(file), path = `r/${uuid()}.${fileExt(f)}`;
    const r = await fetch(`${SB.url}/storage/v1/object/receipts/${path}`, { method: 'POST', headers: { apikey: SB.key, Authorization: 'Bearer ' + SB.key, 'Content-Type': f.type || 'application/octet-stream', 'x-upsert': 'false' }, body: f });
    if (!r.ok) throw new Error('We couldn’t upload your receipt. Please check your connection and try again.');
    return path;
  };

  const paintCheckout = () => {
    const prov = coDraft.region || 'Metro Manila';
    $('#cdCheckout').innerHTML = `
      <header class="cd-head"><button class="cd-back" id="cdBack" aria-label="Back to bag">${IC.back}</button><div><h3>Checkout</h3><small>${cartCount()} item${cartCount() === 1 ? '' : 's'} · ${money(cartTotal())}</small></div><button class="cd-x" data-close aria-label="Close">${IC.x}</button></header>
      <form class="cd-body cd-form co2" id="coForm" novalidate>
        <div class="cd-mini">${cart.map((i) => `<div><span class="cd-mini-img">${i.img ? `<img src="${i.img}" alt="" />` : ''}<em>${i.qty}</em></span><p>${esc(i.name)}<small>${i.bags} tea bags</small></p><b>${money(i.price * i.qty)}</b></div>`).join('')}</div>
        <h4 class="co-h">Contact</h4>
        ${fl('email', 'Email (optional, for order updates)', { type: 'email', attrs: 'autocomplete="email" inputmode="email"' })}
        <label class="co-chk"><input type="checkbox" name="marketing" ${coDraft.marketing === false ? '' : 'checked'} /><i></i>Email me with discounts, promos, and news</label>
        <h4 class="co-h">Delivery</h4>
        <div class="fl fl-sel"><select id="co-country" name="country" disabled><option>Philippines</option></select><label for="co-country">Country/Region</label></div>
        <div class="co-row">${fl('first_name', 'First name', { attrs: 'autocomplete="given-name"' })}${fl('last_name', 'Last name', { attrs: 'autocomplete="family-name"' })}</div>
        ${fl('address', 'Address (house no., street)', { attrs: 'autocomplete="address-line1"' })}
        <div class="co-row">${fl('apartment', 'Apartment, suite, etc. (optional)', { attrs: 'autocomplete="address-line2"' })}${fl('barangay', 'Barangay')}</div>
        <div class="co-row">${fl('postal', 'Postal code (optional)', { attrs: 'autocomplete="postal-code" inputmode="numeric" maxlength="4"' })}${fl('city', 'City / Municipality', { attrs: 'autocomplete="address-level2"' })}</div>
        <div class="fl fl-sel" data-f="region"><select id="co-region" name="region" autocomplete="address-level1">${PROVINCES.map((p) => `<option ${p === prov ? 'selected' : ''}>${p}</option>`).join('')}</select><label for="co-region">Region / Province</label><p class="fl-msg"></p></div>
        ${fl('phone', 'Mobile / Viber number', { type: 'tel', attrs: 'autocomplete="tel" inputmode="tel" maxlength="17"', tip: 'We’ll message you on Viber to confirm your order and delivery fee.' })}
        <label class="co-chk"><input type="checkbox" name="save" ${coDraft.save ? 'checked' : ''} /><i></i>Save this information for next time</label>
        <h4 class="co-h">Payment</h4>
        <div class="co-pay">${pays.map((k, i) => `<label class="opt ${(coDraft.payment_method || pays[0]) === k ? 'on' : ''}"><input type="radio" name="payment_method" value="${k}" ${(coDraft.payment_method || pays[0]) === k ? 'checked' : ''} /><i class="dot"></i><span class="t"><b>${PAY[k][0]}</b><small>${PAY[k][1]}</small></span></label>`).join('')}</div>
        <div id="coQr" class="cd-qr">${qrBox(cartTotal())}
          <div class="rc-up" data-f="receipt">
            <input type="file" id="coReceipt" accept="image/*,application/pdf" hidden />
            <label for="coReceipt" class="rc-drop" id="rcDrop">
              <span class="rc-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg></span>
              <span class="rc-t"><b>Upload your payment receipt</b><small>Screenshot or photo of your successful payment · required for QR</small></span>
            </label>
            <p class="fl-msg"></p>
          </div>
        </div>
        ${fl('notes', 'Notes for delivery (optional)', { attrs: 'maxlength="300"' })}
      </form>
      <footer class="cd-foot">
        <div class="cd-sum"><span>Total</span><b>${money(cartTotal())}</b></div>
        <p class="cd-fine">Delivery fee (if any) is confirmed on Viber. Free within Metro Manila on orders ${pesoWhole(freeMinVal())}+.</p>
        <button class="btn btn-gold cd-go" type="submit" form="coForm" id="coBtn">Review Order · ${money(cartTotal())}</button>
      </footer>`;
    const form = $('#coForm');
    const payNow = () => new FormData(form).get('payment_method');
    const syncPay = () => { $$('.co-pay .opt', form).forEach((o) => o.classList.toggle('on', o.querySelector('input').checked)); $('#coQr').classList.toggle('show', payNow() === 'bank'); };
    syncPay();
    $('#cdBack').onclick = () => { paintBag(); setStep(0); };
    $$('.co-pay .opt', form).forEach((l) => l.addEventListener('change', () => { syncPay(); coDraft.payment_method = payNow(); }));
    const setMsg = (f, state, msg) => { const w = form.querySelector(`[data-f="${f}"]`); if (!w) return; w.classList.toggle('err', state === 'bad'); w.classList.toggle('ok', state === 'ok'); const m = w.querySelector('.fl-msg'); if (m) m.textContent = msg || ''; };
    const ph = $('#co-phone');
    const phoneLive = () => { const d = phDigits(ph.value); ph.value = phFormat(d.slice(0, 13)); const [st, msg] = phCheck(ph.value); setMsg('phone', st, msg); };
    ph.addEventListener('input', phoneLive); if (ph.value) phoneLive();
    form.addEventListener('input', (e) => { const t = e.target; if (!t.name) return; coDraft[t.name] = t.type === 'checkbox' ? t.checked : t.value; if (t.name !== 'phone') { const w = t.closest('[data-f]'); if (w && w.classList.contains('err') && t.value.trim()) setMsg(t.name, '', ''); } });
    form.addEventListener('change', (e) => { const t = e.target; if (t.name === 'region') coDraft.region = t.value; });
    const showReceipt = () => {
      const d = $('#rcDrop');
      if (!receiptFile) { d.classList.remove('has'); d.querySelector('.rc-t').innerHTML = '<b>Upload your payment receipt</b><small>Screenshot or photo of your successful payment · required for QR</small>'; return; }
      d.classList.add('has');
      const isImg = receiptFile.type.startsWith('image/') && !/heic|heif/.test(receiptFile.type);
      d.querySelector('.rc-t').innerHTML = `${isImg ? `<img src="${URL.createObjectURL(receiptFile)}" alt="" />` : ''}<b>Receipt added ✓</b><small>${esc(receiptFile.name)} · tap to change</small>`;
      setMsg('receipt', '', '');
    };
    $('#coReceipt').addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > 12 * 1024 * 1024) { setMsg('receipt', 'bad', 'That file is too large. Please upload a screenshot under 12 MB.'); return; }
      receiptFile = f; showReceipt();
    });
    showReceipt();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(form).entries());
      v.region = $('#co-region').value;
      const req = [['first_name', 'Please enter your first name.'], ['last_name', 'Please enter your last name.'], ['address', 'Please enter your house no. and street.'], ['barangay', 'Please enter your barangay.'], ['city', 'Please enter your city or municipality.']];
      let firstBad = null;
      req.forEach(([k, msg]) => { if (!String(v[k] || '').trim()) { setMsg(k, 'bad', msg); firstBad = firstBad || k; } else setMsg(k, '', ''); });
      if (v.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) { setMsg('email', 'bad', 'Please check your email address.'); firstBad = firstBad || 'email'; } else setMsg('email', '', '');
      const [pst, pmsg] = phCheck(v.phone);
      if (pst !== 'ok') { setMsg('phone', 'bad', pmsg || 'Please enter your mobile number (11 digits).'); firstBad = firstBad || 'phone'; }
      if (v.payment_method === 'bank' && !receiptFile) { setMsg('receipt', 'bad', 'Please upload your payment receipt to continue.'); firstBad = firstBad || 'receipt'; }
      if (firstBad) { const w = form.querySelector(`[data-f="${firstBad}"]`); w.scrollIntoView({ behavior: 'smooth', block: 'center' }); const inp = w.querySelector('input:not([type=file]),select'); if (inp) setTimeout(() => inp.focus({ preventScroll: true }), 350); return; }
      openReview(v);
    });
  };

  const openReview = (v) => {
    const panel = $('#cdCheckout');
    const ph = phFormat(phDigits(v.phone));
    const addr = [v.address, v.apartment, v.barangay ? 'Brgy. ' + v.barangay.replace(/^(brgy\.?|barangay)\s*/i, '') : ''].filter((x) => String(x || '').trim()).join(', ');
    const city = [v.city, v.region, v.postal].filter((x) => String(x || '').trim()).join(', ');
    const rv = document.createElement('div'); rv.className = 'co-review'; rv.id = 'coReview';
    rv.innerHTML = `
      <header class="cd-head"><button class="cd-back" id="rvBack" aria-label="Edit details">${IC.back}</button><div><h3>Check your details</h3><small>Please review before placing your order</small></div></header>
      <div class="cd-body">
        <div class="rv-card"><div class="rv-h"><b>Deliver to</b><button type="button" class="rv-edit" data-edit>Edit</button></div>
          <p><b>${esc(v.first_name)} ${esc(v.last_name)}</b><br>${esc(addr)}<br>${esc(city)}<br>Philippines</p></div>
        <div class="rv-card"><div class="rv-h"><b>Contact</b><button type="button" class="rv-edit" data-edit>Edit</button></div>
          <p>📱 <b>${esc(ph)}</b> <small>(Viber)</small>${v.email ? `<br>✉️ ${esc(v.email)}` : ''}</p></div>
        <div class="rv-card"><div class="rv-h"><b>Payment</b><button type="button" class="rv-edit" data-edit>Edit</button></div>
          <p>${esc(PAY[v.payment_method][0])}${v.payment_method === 'bank' ? ` · <span class="rv-okay">Receipt attached ✓</span>` : ''}</p>
          ${v.payment_method === 'bank' && receiptFile && receiptFile.type.startsWith('image/') && !/heic|heif/.test(receiptFile.type) ? `<img class="rv-rc" src="${URL.createObjectURL(receiptFile)}" alt="Your receipt" />` : ''}</div>
        <div class="rv-card"><div class="rv-h"><b>Your order</b></div>
          ${cart.map((i) => `<div class="rv-line"><span>${i.qty}× ${esc(i.name)} <small>· ${i.bags} bags</small></span><b>${money(i.price * i.qty)}</b></div>`).join('')}
          ${v.notes ? `<p class="rv-note2"><b>Notes:</b> ${esc(v.notes)}</p>` : ''}</div>
        <p class="rv-warn">Is your mobile number correct? We’ll use <b>${esc(ph)}</b> to confirm your order on Viber.</p>
      </div>
      <footer class="cd-foot">
        <div class="cd-sum"><span>Total</span><b>${money(cartTotal())}</b></div>
        <button class="btn btn-gold cd-go" id="rvGo">Confirm &amp; Place Order</button>
        <button class="rv-back2" type="button" data-edit>Edit details</button>
      </footer>`;
    panel.appendChild(rv);
    requestAnimationFrame(() => rv.classList.add('on'));
    const close = () => { rv.classList.remove('on'); setTimeout(() => rv.remove(), 300); };
    $('#rvBack', rv).onclick = close; $$('[data-edit]', rv).forEach((b) => (b.onclick = close));
    $('#rvGo', rv).onclick = () => placeOrder(v, { addr, city, ph }, $('#rvGo', rv));
  };

  const placeOrder = async (v, x, btn) => {
    btn.disabled = true;
    try {
      let receipt_path = null;
      if (v.payment_method === 'bank') { btn.innerHTML = '<span class="cd-spin"></span> Uploading receipt…'; receipt_path = await uploadReceipt(receiptFile); }
      btn.innerHTML = '<span class="cd-spin"></span> Placing order…';
      const customer = {
        name: `${v.first_name.trim()} ${v.last_name.trim()}`, phone: x.ph, email: (v.email || '').trim(), address: x.addr, city: x.city,
        notes: (v.notes || '').trim(), payment_method: v.payment_method, receipt_path,
        delivery: { first_name: v.first_name, last_name: v.last_name, address: v.address, apartment: v.apartment || '', barangay: v.barangay, postal: v.postal || '', city: v.city, region: v.region, country: 'Philippines', marketing: v.marketing ? 'yes' : 'no' },
      };
      const r = await sbFetch('/rest/v1/rpc/place_order', { method: 'POST', body: JSON.stringify({ customer, cart: cart.map((i) => ({ product_id: i.id, bags: i.bags, qty: i.qty })) }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || 'Something went wrong.');
      px('track', 'Purchase', { value: +d.subtotal, currency: 'PHP', content_ids: cart.map((i) => i.id), content_type: 'product', num_items: cart.reduce((n, i) => n + i.qty, 0) }, { eventID: 'order-' + d.order_no });
      try {
        if (v.save) localStorage.setItem('imaCustomer', JSON.stringify({ ...v, notes: '', save: true }));
        else localStorage.removeItem('imaCustomer');
      } catch (e) {}
      coDraft = v.save ? { ...v, notes: '' } : {}; receiptFile = null;
      cart = []; saveCart(); paintCart();
      const viber = setting('contact.viber') || '';
      $('#cdCheckout').innerHTML = `
        <header class="cd-head"><div><h3>Order placed</h3><small>Order #${d.order_no}</small></div><button class="cd-x" data-close aria-label="Close">${IC.x}</button></header>
        <div class="cd-body cd-done">
          <div class="cd-check"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div>
          <h4>Thank you, ${esc(v.first_name.trim())}!</h4>
          <p>Your order <b>#${d.order_no}</b> (${money(+d.subtotal)}) has been received.</p>
          ${receipt_path ? '<p class="done-rc">🧾 We got your payment receipt. We’ll check it and confirm your order.</p>' : ''}
          <p>We’ll message you on Viber at <b>${esc(x.ph)}</b>${viber ? ` from <b>${esc(viber)}</b>` : ''} to confirm your order and delivery.</p>
        </div>
        <footer class="cd-foot"><button class="btn btn-gold cd-go" data-close>Continue Shopping</button></footer>`;
      $('#cdCheckout').scrollTop = 0;
    } catch (err) {
      btn.disabled = false; btn.textContent = 'Confirm & Place Order';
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
