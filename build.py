# Builds the IMA Tea & Co. pages from shared header/footer. Run: python3 build.py
import pathlib, re

ROOT = pathlib.Path(__file__).parent
CHEV = '<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 3.5 5 6.5 8 3.5"/></svg>'


def head(title, desc):
    return f'''<!DOCTYPE html>
<html lang="en" class="theme-forest">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{title}</title>
<meta name="description" content="{desc}" />
<link rel="icon" href="assets/ima-logo-sm.png" />
<link rel="stylesheet" href="assets/site.css" />
<link rel="stylesheet" href="assets/theme-forest.css" />
<link rel="stylesheet" href="assets/polish.css" />
<link rel="stylesheet" href="assets/type.css" />
<!-- Meta Pixel Code -->
<script>
!function(f,b,e,v,n,t,s){{if(f.fbq)return;n=f.fbq=function(){{n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)}};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '702360073820274');
fbq('track', 'PageView');
</script>
<!-- End Meta Pixel Code -->
</head>
<body>
<noscript><img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=702360073820274&ev=PageView&noscript=1" /></noscript>
'''


def header(active):
    def cls(name):
        return ' active' if name == active else ''
    return f'''<div class="announce">
  <div class="container"><div class="msg" id="announce"><span class="on">Free shipping on orders above ₱1,000 within Metro Manila</span></div></div>
</div>

<header class="site" id="header">
  <div class="container">
    <div class="head-row">
      <button class="menu-toggle" id="menuToggle" aria-label="Open menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 7h18M3 12h18M3 17h12"/></svg></button>
      <span class="search-spacer"></span>
      <a href="index.html" class="logo"><img src="assets/ima-logo-sm.png" alt="IMA Tea &amp; Co. — Botanical Wellness" /></a>
      <div class="actions">
        <a href="cart.html" aria-label="Cart"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><span class="badge" id="cartCount">0</span><span class="lbl" id="cartTotal">₱0.00</span></a>
      </div>
    </div>
  </div>
  <nav class="mnav" id="nav" aria-label="Main">
    <div class="nav-head"><img src="assets/ima-logo-sm.png" alt="IMA Tea &amp; Co." /><button id="navClose" aria-label="Close menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <ul class="mnav-list">
      <li><a href="index.html" class="mnav-link{cls('home')}">Home</a></li>
      <li class="has-mm"><a href="shop.html" class="mnav-link{cls('shop')}" aria-haspopup="true">Shop {CHEV}</a>
        <div class="mm"><div class="container"><div class="mm-grid">
          <div class="mm-col"><h6>Shop</h6>
            <a href="shop.html">All Products</a><a href="herbal-teas.html">Herbal Teas</a><a href="rice-coffee.html">Rice Coffee</a>
          </div>
          <div class="mm-col"><h6>Our Products</h6>
            <a href="product.html?id=malunggay-vanilla">Malunggay Herbal Tea with Vanilla</a><a href="product.html?id=malunggay-guyabano">Malunggay + Guyabano Herbal Tea</a><a href="product.html?id=pure-rice-coffee">Pure Rice Coffee</a><a href="product.html?id=rice-coffee-malunggay">Rice Coffee with Malunggay</a>
          </div>
          <a href="rice-coffee.html" class="mm-feature"><img src="assets/p-rice-pair.webp" alt="" /><div><small>Introducing</small><b>IMA Rice Coffee</b><span>Caffeine-free · Explore →</span></div></a>
        </div></div></div>
      </li>
      <li class="has-mm"><a href="story.html" class="mnav-link{cls('story')}" aria-haspopup="true">Our Story {CHEV}</a>
        <div class="mm"><div class="container"><div class="mm-grid">
          <div class="mm-col"><h6>The House of IMA</h6>
            <a href="story.html">Our Story</a><a href="promise.html">Our Promise</a><a href="ingredients.html">Our Ingredients</a><a href="brew.html">How to Brew</a>
          </div>
          <div class="mm-col"><h6>Why Moringa</h6>
            <p class="mm-info">Malunggay has been part of Filipino kitchens for generations. Our teas and rice coffees bring it to your cup with no added sugar.</p>
          </div>
          <a href="story.html" class="mm-feature quote"><small>A Mother’s Touch</small><p>“<em>Ima</em> means mother. Every blend begins the way she would make it.”</p><span>Read our story →</span></a>
        </div></div></div>
      </li>
      <li class="has-mm"><a href="contact.html" class="mnav-link{cls('contact')}" aria-haspopup="true">Contact {CHEV}</a>
        <div class="mm"><div class="container"><div class="mm-grid">
          <div class="mm-col"><h6>Get in Touch</h6>
            <a href="contact.html">Contact Us</a><a href="wholesale.html">Wholesale &amp; Resellers</a>
          </div>
          <div class="mm-col"><h6>Help</h6>
            <a href="how-to-order.html">How to Order &amp; Pay</a><a href="shipping.html">Shipping &amp; Returns</a><a href="faq.html">FAQ</a>
          </div>
          <div class="mm-col"><h6>Reach Us</h6>
            <p class="mm-info"><span data-set="contact.hours">Mon–Sat · 9:00 AM – 6:00 PM</span><br/>Call/Text: <span data-set="contact.phone">0924 338 3477</span><br/>Viber: <span data-set="contact.viber">0921 332 5766</span><br/><span data-set="contact.email">imateaco@gmail.com</span></p>
          </div>
        </div></div></div>
      </li>
    </ul>
    <div class="nav-foot"><b>Customer Care</b><span data-set="contact.hours">Mon–Sat · 9:00 AM – 6:00 PM</span><br/>Call/Text: <span data-set="contact.phone">0924 338 3477</span> · Viber: <span data-set="contact.viber">0921 332 5766</span><br/><span data-set="contact.email">imateaco@gmail.com</span></div>
  </nav>
</header>
'''


FOOTER = '''<footer id="contact">
  <div class="container">
    <div class="f-grid">
      <div>
        <div class="f-logo"><img src="assets/ima-logo-sm.png" alt="IMA Tea &amp; Co." /></div>
        <p>Malunggay herbal teas and rice coffee. Nature’s goodness in every cup.</p>
        <div class="socials">
          <a href="https://www.facebook.com/profile.php?id=61596556745604" data-social="facebook" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 9V7c0-1 .5-1.5 1.5-1.5H17V2h-2.6C11.6 2 10.5 3.8 10.5 6.4V9H8v3.5h2.5V22H14v-9.5h2.6L17 9z"/></svg></a>
          <a href="#" data-social="instagram" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></svg></a>
          <a href="#" data-social="tiktok" target="_blank" rel="noopener" aria-label="TikTok"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 3c.4 2.3 1.9 3.8 4 4v3.3c-1.5 0-2.9-.4-4-1.2V15a6 6 0 1 1-6-6h.5v3.4a2.7 2.7 0 1 0 2.2 2.6V3z"/></svg></a>
        </div>
      </div>
      <div><h5>Shop</h5><ul><li><a href="shop.html">All Products</a></li><li><a href="herbal-teas.html">Herbal Teas</a></li><li><a href="rice-coffee.html">Rice Coffee</a></li></ul></div>
      <div><h5>Customer Care</h5><ul><li><a href="how-to-order.html">How to Order &amp; Pay</a></li><li><a href="shipping.html">Shipping &amp; Returns</a></li><li><a href="faq.html">FAQ</a></li><li><a href="contact.html">Contact Us</a></li></ul></div>
      <div><h5>Information</h5><ul><li><a href="story.html">Our Story</a></li><li><a href="ingredients.html">Our Ingredients</a></li><li><a href="brew.html">How to Brew</a></li><li><a href="wholesale.html">Wholesale</a></li><li><a href="privacy.html">Privacy Policy</a></li><li><a href="terms.html">Terms of Service</a></li></ul></div>
      <div><h5>Visit &amp; Connect</h5><ul><li data-opt="contact.address"><span data-set="contact.address"></span></li><li>Call/Text: <span data-set="contact.phone">0924 338 3477</span></li><li>Viber: <span data-set="contact.viber">0921 332 5766</span></li><li><span data-set="contact.email">imateaco@gmail.com</span></li><li data-set="contact.hours">Mon–Sat · 9:00 AM – 6:00 PM</li></ul></div>
    </div>
    <div class="f-bottom">
      <span>© 2026 IMA Tea &amp; Co. All rights reserved.</span>
      <div class="pay"><span>Cash on Delivery</span><span>InstaPay QR</span><span>GCash</span><span>Maya</span></div>
    </div>
  </div>
</footer>

<div class="toast" id="toast"></div>
<script src="assets/config.js"></script>
<script src="assets/site.js"></script>
</body>
</html>
'''

NEWS = '''<section class="news help-band">
  <div class="container">
    <div>
      <div class="eyebrow" style="color:var(--gold-light)">We’re here to help</div>
      <h2 class="h-serif" style="margin-top:12px">Questions? <em>Message us</em> anytime</h2>
      <p>Ask about blends, bulk orders or delivery. Our team replies personally on Viber, Monday to Saturday.</p>
    </div>
    <div class="help-actions">
      <a class="btn btn-gold" data-viber href="contact.html">Message on Viber</a>
      <a class="btn btn-ghost" data-social="facebook" href="https://www.facebook.com/profile.php?id=61596556745604" target="_blank" rel="noopener">Facebook Page</a>
    </div>
  </div>
</section>
'''


def page_hero(crumb, title, sub, word):
    return f'''<section class="page-hero">
  <div class="container">
    <div class="crumbs"><a href="index.html">Home</a><span>/</span>{crumb}</div>
    <h1>{title}</h1>
    <p>{sub}</p>
  </div>
  <div class="ghost-word" aria-hidden="true">{word}</div>
</section>
'''


# ---------- Home ----------
home = (ROOT / 'home_body.html').read_text().replace('<!--NEWS-->', NEWS)
home = (home.replace('href="#gifts" class="pd-buy"', 'href="shop.html?c=pure" class="pd-buy"')
            .replace('href="#shop" class="btn btn-gold"', 'href="shop.html" class="btn btn-gold"')
            .replace('href="#story" class="h2-link"', 'href="story.html" class="h2-link"')
            .replace('<a href="#" class="btn btn-emerald">View All Teas</a>', '<a href="shop.html" class="btn btn-emerald">View All Teas</a>')
            .replace('<a href="#" class="btn btn-emerald">Shop Now · ₱450</a>', '<a href="shop.html?c=new" class="btn btn-emerald">Shop Now · ₱450</a>')
            .replace('<a href="#" class="btn btn-ghost">Read Our Story</a>', '<a href="story.html" class="btn btn-ghost">Read Our Story</a>'))
# home already contains the newsletter section
(ROOT / 'index.html').write_text(
    head('IMA Tea &amp; Co. — Botanical Wellness', "Premium Philippine moringa tea and botanical wellness blends. A Mother's Touch. Nature's Goodness.")
    + header('home') + home + FOOTER)

# ---------- Shop ----------
shop = page_hero('Shop', 'Our <b>Products</b>', 'Malunggay herbal teas and caffeine-free rice coffee. No added sugar, naturally herbal, and made to enjoy your way.', 'SHOP') + '''
<section class="section" style="padding-top:70px">
  <div class="container">
    <div class="shop-bar">
      <div class="shop-filter" id="shopFilter">
        <button data-f="all" class="on">All Products</button>
        <button data-f="tea">Herbal Teas</button>
        <button data-f="coffee">Rice Coffee</button>
      </div>
      <span id="shopCount"></span>
    </div>
    <div class="grid four" id="shopGrid"></div>
  </div>
</section>
''' + NEWS
(ROOT / 'shop.html').write_text(head('Shop — IMA Tea &amp; Co.', 'Shop IMA Tea & Co. malunggay herbal teas and rice coffee.') + header('shop') + shop + FOOTER)


# =====================================================================
#  Shared building blocks for the content pages
# =====================================================================
def sec_head(eyebrow, title, sub='', light=False):
    c = ' style="color:var(--gold-light)"' if light else ''
    return f'<div class="section-head reveal"><div class="ornament eyebrow"{c}>{eyebrow}</div><h2 class="h-serif">{title}</h2>{f"<p>{sub}</p>" if sub else ""}</div>'

def cards(items, cls='steps'):
    return f'<div class="{cls}">' + ''.join(
        f'<div class="step reveal" style="transition-delay:{k*.08:.2f}s"><div class="n">{n}</div><h3>{t}</h3><p>{d}</p></div>' for k, (n, t, d) in enumerate(items)) + '</div>'

def next_links(*items):
    return '<section class="next-band"><div class="container"><div class="eyebrow">Keep exploring</div><div class="next-grid">' + ''.join(
        f'<a href="{u}" class="next-card reveal"><small>{k}</small><b>{t}</b><span>{d}</span><i></i></a>' for u, k, t, d in items) + '</div></div></section>'

def poster_hero(crumbs, kick, title, sub, img, cta, cta_href, alt):
    return f'''<section class="cat-hero">
  <img class="cat-hero-img" src="{img}" alt="{alt}" />
  <span class="cat-hero-veil"></span>
  <div class="container cat-hero-in">
    <div class="crumbs">{crumbs}</div>
    <div class="kick">{kick}</div>
    <h1>{title}</h1>
    <p>{sub}</p>
    <div class="cat-hero-cta"><a href="{cta_href}" class="btn btn-gold">{cta}</a><a href="brew.html" class="h2-link">How to prepare <i></i></a></div>
  </div>
</section>'''

def write(name, title, desc, active, body):
    (ROOT / name).write_text(head(title, desc) + header(active) + body + FOOTER)

C = '<a href="index.html">Home</a><span>/</span>'

# ---------- Herbal Teas (category) ----------
write('herbal-teas.html', 'Herbal Teas — IMA Tea &amp; Co.', 'Malunggay herbal teas by IMA Tea & Co.: with a hint of Vanilla, and Malunggay + Guyabano. No added sugar.', 'shop',
  poster_hero(C + '<a href="shop.html">Shop</a><span>/</span>Herbal Teas', 'Collection 01 · Herbal Teas',
    'Malunggay <b>Herbal Teas</b>', 'Two comforting malunggay blends, made without added sugar and easy to enjoy hot or iced, every day.',
    'assets/cat-tea.webp', 'Shop the Teas', '#catGrid', 'IMA Tea &amp; Co. Malunggay Herbal Tea pouches on a green podium') + f'''
<section class="section" style="padding-top:80px">
  <div class="container">
    {sec_head('The Blends', 'Choose your <em>herbal tea</em>', 'Both blends come in packs of 15, 30 or 60 tea bags (2 g each).')}
    <div class="grid four cat-grid" id="catGrid" data-cat="tea"></div>
  </div>
</section>
<section class="section" style="background:var(--ivory)">
  <div class="container">
    {sec_head('Meet the Blends', 'Two ways to enjoy <em>malunggay</em>')}
    <div class="blend-rows">
      <div class="blend-row reveal">
        <div class="blend-media"><img src="assets/p-vanilla-front.webp" alt="Malunggay Herbal Tea with a hint of Vanilla" loading="lazy" /></div>
        <div class="blend-copy"><div class="eyebrow">Signature</div><h3>Malunggay Herbal Tea <em>with a hint of Vanilla</em></h3>
          <p>A naturally comforting herbal infusion crafted from malunggay leaves with a subtle vanilla aroma. Enjoy a warm, soothing cup or a refreshing iced tea as part of your everyday tea ritual.</p>
          <ul class="chips"><li>Malunggay leaves</li><li>Hint of vanilla</li><li>No added sugar</li><li>Hot or iced</li></ul>
          <a href="product.html?id=malunggay-vanilla" class="btn btn-emerald">View Product</a></div>
      </div>
      <div class="blend-row flip reveal">
        <div class="blend-media"><img src="assets/p-guyabano-front.webp" alt="Malunggay + Guyabano Herbal Tea" loading="lazy" /></div>
        <div class="blend-copy"><div class="eyebrow">New Blend</div><h3>Malunggay + <em>Guyabano</em></h3>
          <p>A naturally comforting herbal blend of malunggay leaves and guyabano, crafted for a refreshing and enjoyable everyday tea experience. Add honey to taste, mix with juice, or enjoy it chilled over ice.</p>
          <ul class="chips"><li>Malunggay leaves</li><li>Guyabano</li><li>No added sugar</li><li>Great with juice</li></ul>
          <a href="product.html?id=malunggay-guyabano" class="btn btn-emerald">View Product</a></div>
      </div>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    {sec_head('Pack Sizes', 'Pick the pack that <em>fits your routine</em>', 'Prices update automatically from our store.')}
    <div class="pack-cards" id="packCards" data-cat="tea"></div>
  </div>
</section>
<section class="section brew">
  <div class="container">
    {sec_head('The Ritual', 'Brewing your herbal tea', 'Simple steps for a comforting cup, hot or iced.', True)}
    {cards([('STEP 01','1 tea bag per cup','Place one tea bag in a cup with 200–250 ml of hot water.'),('STEP 02','Steep 3–5 minutes','Let it steep to your taste, then remove the tea bag.'),('STEP 03','Enjoy your way','Enjoy as is, add honey, mix with juice, or pour it over ice.')])}
    <p class="brew-note">Enjoy 1 cup daily to start; if tolerated, up to 2 cups daily. Best enjoyed in the morning or afternoon, with or after meals.</p>
  </div>
</section>
''' + next_links(('rice-coffee.html','Collection 02','Rice Coffee','Caffeine-free roasted rice coffee alternatives.'),('brew.html','Guide','How to Brew','Hot, iced and with-juice serving ideas.'),('ingredients.html','Inside every cup','Our Ingredients','Malunggay, guyabano, vanilla and roasted rice.')) + NEWS)

# ---------- Rice Coffee (category) ----------
write('rice-coffee.html', 'Rice Coffee — IMA Tea &amp; Co.', 'IMA Rice Coffee: Pure Rice and Rice Coffee with Malunggay. Caffeine-free coffee alternatives with no added sugar.', 'shop',
  poster_hero(C + '<a href="shop.html">Shop</a><span>/</span>Rice Coffee', 'Collection 02 · Rice Coffee',
    'IMA <b>Rice Coffee</b>', 'A warm, comforting coffee alternative made from carefully roasted rice. Naturally caffeine-free, with no coffee beans and no added sugar.',
    'assets/cat-coffee.webp', 'Shop Rice Coffee', '#catGrid', 'IMA Rice Coffee Pure Rice and with Malunggay pouches') + f'''
<section class="section" style="padding-top:80px">
  <div class="container">
    {sec_head('The Blends', 'Choose your <em>rice coffee</em>', 'Both come in packs of 20, 35 or 70 tea bags.')}
    <div class="grid four cat-grid" id="catGrid" data-cat="coffee"></div>
  </div>
</section>
<section class="section" style="background:var(--ivory)">
  <div class="container">
    {sec_head('Why Rice Coffee', 'All the comfort, <em>none of the caffeine</em>')}
    <div class="feature-icons">
      <div class="fi reveal"><span>01</span><h3>Naturally caffeine-free</h3><p>Made from roasted rice, not coffee beans, so you can enjoy a warm cup any time of day.</p></div>
      <div class="fi reveal"><span>02</span><h3>Rich, toasted aroma</h3><p>Carefully roasted rice gives a smooth, earthy, coffee-like flavor.</p></div>
      <div class="fi reveal"><span>03</span><h3>No added sugar</h3><p>Sweeten it only if you want to, with honey or your preferred sweetener.</p></div>
      <div class="fi reveal"><span>04</span><h3>Easy tea-bag format</h3><p>One tea bag per cup. No grinding, no brewer, no mess.</p></div>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    {sec_head('Compare', 'Pure Rice or <em>with Malunggay?</em>')}
    <div class="compare reveal">
      <div class="cmp-col"><img src="assets/p-pure-rice-front.webp" alt="IMA Pure Rice Coffee" loading="lazy" /><h3>Pure Rice Coffee</h3><p class="cmp-sub">Caffeine-free coffee alternative</p>
        <ul><li><b>Made with</b>100% roasted rice</li><li><b>Taste</b>Rich, toasted and smooth</li><li><b>Best for</b>Your classic morning cup</li><li><b>Enjoy</b>Hot, iced, or with milk or honey</li></ul>
        <a href="product.html?id=pure-rice-coffee" class="btn btn-emerald">View Pure Rice</a></div>
      <div class="cmp-col"><img src="assets/p-rice-malunggay-front.webp" alt="IMA Rice Coffee with Malunggay" loading="lazy" /><h3>Rice Coffee with Malunggay</h3><p class="cmp-sub">Roasted rice + malunggay</p>
        <ul><li><b>Made with</b>Roasted rice blended with malunggay</li><li><b>Taste</b>Roasted with an herbal twist</li><li><b>Best for</b>A nourishing-style daily cup</li><li><b>Enjoy</b>Plain, with honey or milk</li></ul>
        <a href="product.html?id=rice-coffee-malunggay" class="btn btn-emerald">View with Malunggay</a></div>
    </div>
  </div>
</section>
<section class="section" style="background:var(--ivory)">
  <div class="container">
    {sec_head('Pack Sizes', 'Pick the pack that <em>fits your routine</em>', 'Prices update automatically from our store.')}
    <div class="pack-cards" id="packCards" data-cat="coffee"></div>
  </div>
</section>
<section class="section brew">
  <div class="container">
    {sec_head('The Ritual', 'Preparing your rice coffee', 'A warm cup in a few minutes.', True)}
    {cards([('STEP 01','1 tea bag per cup','Place one tea bag in a cup with 200–250 ml of hot water.'),('STEP 02','Steep 3–5 minutes','Steep a little longer for a stronger roasted flavor.'),('STEP 03','Make it yours','Enjoy plain, iced, or add milk, honey, or your preferred sweetener.')])}
  </div>
</section>
''' + next_links(('herbal-teas.html','Collection 01','Herbal Teas','Malunggay blends with vanilla or guyabano.'),('brew.html','Guide','How to Brew','Hot, iced and with-milk serving ideas.'),('how-to-order.html','Ordering','How to Order &amp; Pay','Cash on Delivery or InstaPay QR.')) + NEWS)

# ---------- Our Story ----------
write('story.html', 'Our Story — IMA Tea &amp; Co.', 'The story behind IMA Tea & Co. — malunggay herbal teas and rice coffee made with a mother’s touch.', 'story',
  page_hero('Our Story', 'A Mother’s Touch. <b>Nature’s Goodness.</b>', '“Ima” means mother. IMA Tea &amp; Co. began with a simple kitchen tradition: brewing malunggay for the people we love.', 'IMA') + f'''
<section class="section">
  <div class="container split">
    <div class="reveal">
      <div class="eyebrow">Where it began</div>
      <h2>Born in a <b>mother’s kitchen</b></h2>
      <p>For generations, Filipino mothers have reached for malunggay to nourish their families. It grows in backyards across the country and finds its way into soups, viands and everyday meals.</p>
      <p>IMA Tea &amp; Co. carries that same care into every cup. We turned a familiar kitchen ingredient into simple, comforting drinks: herbal teas and rice coffees that are easy to prepare and easy to love.</p>
      <a href="shop.html" class="btn btn-emerald" style="margin-top:14px">Shop Our Products</a>
    </div>
    <div class="story-photo reveal"><img src="assets/cat-tea.webp" alt="IMA Tea &amp; Co. Malunggay Herbal Tea" loading="lazy" /></div>
  </div>
</section>
<section class="quote-band">
  <div class="container reveal">
    <p class="quote">“<b>Ima</b> means mother, and every blend begins the way she would make it: with patience, with care, and with <b>nature’s goodness</b>.”</p>
  </div>
</section>
<section class="section">
  <div class="container">
    {sec_head('What we stand for', 'Made the way <em>she would make it</em>')}
    {cards([('01','Familiar ingredients','Malunggay, guyabano, vanilla and roasted rice. Ingredients Filipino families already know and trust.'),('02','Nothing unnecessary','No added sugar in any of our blends. Sweeten it only if you want to.'),('03','Made for everyday','Simple tea-bag format, ready in minutes. Enjoy it hot or iced, at home or at work.')])}
  </div>
</section>
<section class="section" style="background:var(--ivory)">
  <div class="container">
    {sec_head('Our Range', 'From herbal teas to <em>rice coffee</em>')}
    <div class="range-posters">
      <a href="herbal-teas.html" class="range-poster reveal"><img src="assets/cat-tea.webp" alt="" loading="lazy" /><span></span><div><small>Collection 01</small><b>Herbal Teas</b><i>Explore →</i></div></a>
      <a href="rice-coffee.html" class="range-poster reveal"><img src="assets/cat-coffee.webp" alt="" loading="lazy" /><span></span><div><small>Collection 02</small><b>Rice Coffee</b><i>Explore →</i></div></a>
    </div>
  </div>
</section>
''' + next_links(('promise.html','Our Promise','Simple, honest ingredients','What goes into every IMA blend, and what doesn’t.'),('ingredients.html','Inside every cup','Our Ingredients','Get to know malunggay, guyabano, vanilla and rice.'),('brew.html','The Ritual','How to Brew','Make the perfect cup, hot or iced.')) + NEWS)

# ---------- Our Promise ----------
write('promise.html', 'Our Promise — IMA Tea &amp; Co.', 'The IMA Tea & Co. promise: no added sugar, naturally herbal, made to enjoy your way.', 'story',
  page_hero(C.replace('<a href="index.html">Home</a><span>/</span>','') + '<a href="story.html">Our Story</a><span>/</span>Our Promise', 'Simple, <b>honest ingredients</b>', 'Every IMA blend is made with the same care a mother puts into the food she serves her family.', 'PROMISE') + f'''
<section class="section">
  <div class="container">
    {sec_head('The IMA Promise', 'Three things we <em>never compromise</em>')}
    <div class="promise-grid">
      <div class="promise reveal"><div class="big">0g</div><h3>No added sugar</h3><p>Every IMA tea and rice coffee is made without added sugar. You decide how sweet your cup should be.</p></div>
      <div class="promise reveal"><div class="big">100%</div><h3>Naturally herbal</h3><p>Malunggay leaves, guyabano, vanilla and roasted rice. Familiar ingredients you can pronounce.</p></div>
      <div class="promise reveal"><div class="big">2g</div><h3>Measured tea bags</h3><p>Each tea bag holds 2 grams, so every cup tastes the same, pack after pack.</p></div>
    </div>
  </div>
</section>
<section class="section" style="background:var(--ivory)">
  <div class="container split">
    <div class="reveal">
      <div class="eyebrow">Enjoy your way</div>
      <h2>A cup that fits <b>your routine</b></h2>
      <p>Hot in the morning, iced in the afternoon, with honey, juice or milk. IMA blends are made to be flexible, so they fit into your day instead of the other way around.</p>
      <p>Our herbal teas are best enjoyed in the morning or afternoon. Start with 1 cup daily and, if tolerated, enjoy up to 2 cups daily.</p>
      <a href="brew.html" class="btn btn-emerald" style="margin-top:14px">See Brewing Guide</a>
    </div>
    <div class="story-photo reveal"><img src="assets/rice-coffee-pair.webp" alt="IMA Rice Coffee pouches" loading="lazy" /></div>
  </div>
</section>
<section class="section">
  <div class="container">
    {sec_head('Our Commitment to You', 'Service with a <em>personal touch</em>')}
    {cards([('CONFIRMED','Every order, personally','We message you on Viber to confirm your order and delivery before we ship.'),('PACKED','Packed with care','Your pouches are sealed and packed to arrive fresh and intact.'),('SUPPORTED','Here if anything goes wrong','If your order arrives damaged, message us within 48 hours with a photo and we’ll make it right.')])}
  </div>
</section>
''' + next_links(('ingredients.html','Inside every cup','Our Ingredients','Get to know what goes into each blend.'),('story.html','Where it began','Our Story','A mother’s kitchen tradition.'),('shop.html','Shop','All Products','Herbal teas and rice coffee.')) + NEWS)

# ---------- Our Ingredients ----------
ING = [
  ('Malunggay', 'Moringa oleifera', 'The heart of IMA. A leafy plant that grows in backyards all over the Philippines and has been part of Filipino home cooking for generations.', 'All four blends', 'assets/hero-forest-sm.webp'),
  ('Guyabano', 'Soursop', 'A tropical fruit loved across the islands for its sweet-tart flavor. It gives our Malunggay + Guyabano blend a refreshing, fruity note.', 'Malunggay + Guyabano', 'assets/p-guyabano-front.webp'),
  ('Vanilla', 'A hint, not a sweetener', 'Just a subtle vanilla aroma that rounds out the earthy malunggay flavor. Still no added sugar.', 'Malunggay Herbal Tea', 'assets/p-vanilla-front.webp'),
  ('Roasted Rice', 'The base of our rice coffee', 'Carefully roasted rice delivers a rich, toasted aroma and a smooth, earthy, coffee-like flavor without caffeine.', 'Both Rice Coffees', 'assets/p-pure-rice-front.webp'),
]
write('ingredients.html', 'Our Ingredients — IMA Tea &amp; Co.', 'The ingredients in IMA Tea & Co. blends: malunggay, guyabano, vanilla and roasted rice.', 'story',
  page_hero('<a href="story.html">Our Story</a><span>/</span>Our Ingredients', 'Inside <b>every cup</b>', 'Four familiar ingredients, chosen with care. Nothing added that doesn’t need to be there.', 'NATURE') + '''
<section class="section">
  <div class="container ing-list">''' + ''.join(f'''
    <article class="ing reveal{' flip' if k % 2 else ''}">
      <div class="ing-media{' photo' if 'hero' in img else ''}"><span class="ing-no">0{k+1}</span><img src="{img}" alt="IMA Tea &amp; Co. product with {n}" loading="lazy" /></div>
      <div class="ing-copy"><div class="eyebrow">{latin}</div><h2>{n}</h2><p>{d}</p><div class="ing-tag">Found in: <b>{where}</b></div></div>
    </article>''' for k, (n, latin, d, where, img) in enumerate(ING)) + '''
  </div>
</section>
<section class="section brew">
  <div class="container">
    ''' + sec_head('And what’s not inside', 'Kept out of <em>every blend</em>', '', True) + cards([('NONE','No added sugar','Sweeten your cup only if you want to.'),('NONE','No coffee beans','Our rice coffees are made from roasted rice.'),('NONE','No caffeine-containing tea leaves','Our herbal teas are made from malunggay and guyabano.')]) + '''
  </div>
</section>
''' + next_links(('herbal-teas.html','Collection 01','Herbal Teas','See the malunggay blends.'),('rice-coffee.html','Collection 02','Rice Coffee','See the roasted rice blends.'),('brew.html','The Ritual','How to Brew','Make the perfect cup.')) + NEWS)

# ---------- How to Brew ----------
write('brew.html', 'How to Brew — IMA Tea &amp; Co.', 'How to prepare IMA herbal tea and rice coffee: hot, iced, with honey, juice or milk.', 'story',
  page_hero('<a href="story.html">Our Story</a><span>/</span>How to Brew', 'The perfect cup, <b>your way</b>', 'Everything you need to know to prepare IMA herbal tea and rice coffee, hot or iced.', 'BREW') + f'''
<section class="section">
  <div class="container">
    {sec_head('The Basics', 'Three steps, <em>every time</em>')}
    {cards([('STEP 01','1 tea bag per cup','Place one IMA tea bag in a cup with 200–250 ml of hot water.'),('STEP 02','Steep 3–5 minutes','Herbal tea: 3–5 minutes. Rice coffee: steep a little longer for a stronger roasted flavor.'),('STEP 03','Enjoy your way','Drink it as is, or try one of the serving ideas below.')])}
  </div>
</section>
<section class="section" style="background:var(--ivory)">
  <div class="container">
    {sec_head('Serving Ideas', 'Four ways to <em>enjoy IMA</em>')}
    <div class="recipes">
      <div class="recipe reveal"><div class="r-top"><span>Hot</span><small>Any IMA blend</small></div><h3>Classic warm cup</h3><ol><li>Steep 1 tea bag in 200–250 ml hot water for 3–5 minutes.</li><li>Remove the tea bag.</li><li>Add honey to taste, if you like.</li></ol></div>
      <div class="recipe reveal"><div class="r-top"><span>Iced</span><small>Herbal teas</small></div><h3>Refreshing iced tea</h3><ol><li>Steep 1 tea bag in 200 ml hot water for 5 minutes.</li><li>Let it cool, then pour over a glass full of ice.</li><li>Add honey or a squeeze of calamansi if you like.</li></ol></div>
      <div class="recipe reveal"><div class="r-top"><span>Juice</span><small>Malunggay + Guyabano</small></div><h3>Tea &amp; juice mix</h3><ol><li>Steep and cool 1 tea bag in 150 ml hot water.</li><li>Mix with your favorite fruit juice.</li><li>Serve chilled over ice.</li></ol></div>
      <div class="recipe reveal"><div class="r-top"><span>Milk</span><small>Rice coffees</small></div><h3>Creamy rice coffee</h3><ol><li>Steep 1 tea bag in 150 ml hot water, a little longer for strength.</li><li>Add warm milk or your preferred milk.</li><li>Sweeten with honey if you like.</li></ol></div>
    </div>
  </div>
</section>
<section class="section">
  <div class="container split">
    <div class="reveal">
      <div class="eyebrow">Good to know</div>
      <h2>Tips for the <b>best cup</b></h2>
      <ul class="tick-list">
        <li>Enjoy 1 cup daily to start; if tolerated, up to 2 cups daily.</li>
        <li>Best enjoyed in the morning or afternoon, with or after meals.</li>
        <li>If you have a sensitive stomach, avoid drinking it on an empty stomach.</li>
        <li>Keep the pouch sealed in a cool, dry place away from sunlight and strong smells.</li>
      </ul>
    </div>
    <div class="story-photo reveal"><img src="assets/rice-malunggay-lifestyle.webp" alt="A cup of IMA Rice Coffee with Malunggay" loading="lazy" /></div>
  </div>
</section>
''' + next_links(('herbal-teas.html','Collection 01','Herbal Teas','Shop the malunggay blends.'),('rice-coffee.html','Collection 02','Rice Coffee','Shop the roasted rice blends.'),('faq.html','Help','FAQ','Answers to common questions.')) + NEWS)

# ---------- How to Order & Pay ----------
write('how-to-order.html', 'How to Order &amp; Pay — IMA Tea &amp; Co.', 'How to order from IMA Tea & Co. and pay by Cash on Delivery or InstaPay QR (GCash, Maya or any bank app).', 'contact',
  page_hero('<a href="contact.html">Contact</a><span>/</span>How to Order', 'Ordering is <b>easy</b>', 'Place your order online in a few minutes. We confirm every order personally on Viber before shipping.', 'ORDER') + f'''
<section class="section">
  <div class="container">
    {sec_head('Step by step', 'From cart to <em>your cup</em>')}
    <div class="timeline">
      <div class="tl reveal"><span>1</span><div><h3>Choose your products</h3><p>Pick your blend and pack size on any product page, then tap <b>Add to Cart</b>.</p></div></div>
      <div class="tl reveal"><span>2</span><div><h3>Check out</h3><p>Open your cart, fill in your name, mobile number and delivery address, and choose how you want to pay.</p></div></div>
      <div class="tl reveal"><span>3</span><div><h3>We confirm on Viber</h3><p>Our team messages you on Viber to confirm your order and delivery fee.</p></div></div>
      <div class="tl reveal"><span>4</span><div><h3>Pay and receive</h3><p>Pay by InstaPay QR, or pay the rider on delivery. Then enjoy your IMA blends.</p></div></div>
    </div>
  </div>
</section>
<section class="section" style="background:var(--ivory)">
  <div class="container">
    {sec_head('Payment Methods', 'Pay the way <em>you prefer</em>')}
    <div class="pay-cards">
      <div class="pay-card reveal"><div class="pc-ic">₱</div><h3>Cash on Delivery</h3><p>Pay in cash when your order arrives. Available in selected areas; we confirm availability on Viber.</p></div>
      <div class="pay-card qr reveal"><img src="assets/qr-instapay.png" data-qr alt="IMA Tea &amp; Co. InstaPay QR code" loading="lazy" /><div><h3>InstaPay QR</h3><p>Scan with <b>GCash, Maya or any bank app</b>. Choose <em>Scan QR</em>, enter your order total, then send us a screenshot of your receipt on Viber.</p><a href="assets/qr-instapay.png" data-qr-link download class="qr-dl">Save QR image</a></div></div>
    </div>
  </div>
</section>
''' + next_links(('shipping.html','Delivery','Shipping &amp; Returns','Delivery areas, timing and returns.'),('faq.html','Help','FAQ','Answers to common questions.'),('shop.html','Shop','Start Shopping','Browse all products.')) + NEWS)

# ---------- Shipping & Returns ----------
write('shipping.html', 'Shipping &amp; Returns — IMA Tea &amp; Co.', 'IMA Tea & Co. shipping: free Metro Manila delivery on orders ₱1,000+, nationwide shipping, and our returns policy.', 'contact',
  page_hero('<a href="contact.html">Contact</a><span>/</span>Shipping &amp; Returns', 'Delivered <b>with care</b>', 'Free delivery within Metro Manila on orders ₱1,000 and above. Nationwide shipping to Luzon, Visayas and Mindanao.', 'SHIP') + f'''
<section class="section">
  <div class="container">
    {sec_head('Delivery', 'Where we <em>deliver</em>')}
    {cards([('METRO MANILA','Free over ₱1,000','Orders below ₱1,000 have a flat delivery fee, confirmed on Viber. Delivery takes 1–3 business days.'),('NATIONWIDE','Luzon, Visayas &amp; Mindanao','Shipping fees are confirmed by our team after you order. Delivery takes 3–7 business days.'),('CONFIRMED','Confirmed on Viber','We message you on Viber to confirm your order, delivery fee and schedule before we ship.')], 'policy-grid')}
  </div>
</section>
<section class="section" style="background:var(--ivory)">
  <div class="container split">
    <div class="reveal">
      <div class="eyebrow">Returns</div>
      <h2>If something <b>isn’t right</b></h2>
      <p>If your order arrives damaged or incomplete, message us on Viber within 48 hours of delivery with a photo of the item and the packaging. We’ll replace it or make it right.</p>
      <p>Because our products are food items, we can’t accept returns of opened pouches for reasons other than damage or a wrong item.</p>
      <a href="contact.html" class="btn btn-emerald" style="margin-top:14px">Contact Us</a>
    </div>
    <div class="info-card reveal"><h3>Quick facts</h3><ul class="tick-list">
      <li>Free Metro Manila delivery on orders ₱1,000+</li><li>Every order confirmed on Viber</li><li>Cash on Delivery or InstaPay QR</li><li>Report damaged items within 48 hours</li></ul></div>
  </div>
</section>
''' + next_links(('how-to-order.html','Ordering','How to Order &amp; Pay','Step-by-step ordering and payment.'),('faq.html','Help','FAQ','Answers to common questions.'),('contact.html','Talk to us','Contact Us','Call, text, Viber or email.')) + NEWS)

# ---------- FAQ ----------
def faq_group(title, qa):
    return f'<div class="faq-group reveal"><h3>{title}</h3><div class="faq">' + ''.join(f'<details><summary>{q}<i></i></summary><p>{a}</p></details>' for q, a in qa) + '</div></div>'
write('faq.html', 'FAQ — IMA Tea &amp; Co.', 'Frequently asked questions about IMA Tea & Co. products, ordering, payment and delivery.', 'contact',
  page_hero('<a href="contact.html">Contact</a><span>/</span>FAQ', 'Frequently asked <b>questions</b>', 'Quick answers about our products, ordering, payment and delivery.', 'FAQ') + '''
<section class="section"><div class="container faq-wrap">''' +
  faq_group('Products', [
    ('Do your products contain caffeine?', 'Our rice coffees are naturally caffeine-free, made from roasted rice instead of coffee beans. Our herbal teas are made from malunggay and guyabano leaves, not caffeine-containing tea leaves.'),
    ('Do your blends have added sugar?', 'No. None of our blends have added sugar. Sweeten your cup with honey or your preferred sweetener only if you want to.'),
    ('What pack sizes are available?', 'Herbal teas: 15 bags (₱199), 30 bags (₱299) and 60 bags (₱599). Rice coffees: 20 bags (₱199), 35 bags (₱299) and 70 bags (₱599).'),
    ('How many cups can I have a day?', 'We suggest starting with 1 cup daily. If tolerated, up to 2 cups daily. Best enjoyed in the morning or afternoon, with or after meals.'),
    ('How should I store my tea?', 'Keep the pouch sealed in a cool, dry place away from sunlight and strong smells.'),
  ]) + faq_group('Ordering &amp; Payment', [
    ('How do I order?', 'Add your products to the cart, then check out with your name, mobile number and address. We confirm every order with you on Viber. See <a href="how-to-order.html">How to Order &amp; Pay</a>.'),
    ('What payment methods do you accept?', 'Cash on Delivery, or InstaPay QR: scan our QR code at checkout with GCash, Maya or any bank app.'),
    ('Can I order in bulk or for my store?', 'Yes. Visit our <a href="wholesale.html">Wholesale &amp; Resellers</a> page and send us your inquiry.'),
  ]) + faq_group('Shipping', [
    ('Do you deliver nationwide?', 'Yes, to Luzon, Visayas and Mindanao. Shipping fees are confirmed by our team after you order.'),
    ('Is delivery free?', 'Delivery is free within Metro Manila on orders ₱1,000 and above.'),
    ('What if my order arrives damaged?', 'Message us on Viber within 48 hours with a photo and we’ll make it right. See <a href="shipping.html">Shipping &amp; Returns</a>.'),
  ]) + '''</div></section>
<section class="section brew"><div class="container" style="text-align:center">''' + sec_head('Still have questions?', 'We’re happy to <em>help</em>', 'Call, text or message us on Viber, Monday to Saturday.', True) + '''<a href="contact.html" class="btn btn-gold">Contact Us</a></div></section>
''')

# ---------- Wholesale ----------
write('wholesale.html', 'Wholesale &amp; Resellers — IMA Tea &amp; Co.', 'Stock IMA Tea & Co. in your café, spa, wellness store or online shop. Apply for wholesale and reseller pricing.', 'contact',
  page_hero('<a href="contact.html">Contact</a><span>/</span>Wholesale', 'Stock <b>IMA Tea</b> in your store', 'Cafés, spas, wellness stores, pasalubong shops and resellers can apply for trade pricing.', 'TRADE') + f'''
<section class="section">
  <div class="container">
    {sec_head('Who it’s for', 'Partners we <em>love working with</em>')}
    <div class="feature-icons">
      <div class="fi reveal"><span>01</span><h3>Cafés &amp; restaurants</h3><p>Offer a caffeine-free rice coffee or a malunggay iced tea on your menu.</p></div>
      <div class="fi reveal"><span>02</span><h3>Wellness stores &amp; spas</h3><p>Add a natural, no-added-sugar drink to your shelves or guest lounge.</p></div>
      <div class="fi reveal"><span>03</span><h3>Pasalubong &amp; gift shops</h3><p>A proudly Filipino product in ready-to-sell kraft pouches.</p></div>
      <div class="fi reveal"><span>04</span><h3>Online resellers</h3><p>Sell IMA blends to your own customers with reseller pricing.</p></div>
    </div>
  </div>
</section>
<section class="section" style="background:var(--ivory)">
  <div class="container wh-grid">
    <div class="reveal">
      <div class="eyebrow">How it works</div>
      <h2 class="h-serif wh-title">Three simple steps</h2>
      <div class="timeline compact">
        <div class="tl"><span>1</span><div><h3>Send your inquiry</h3><p>Tell us about your business using the form.</p></div></div>
        <div class="tl"><span>2</span><div><h3>Get our trade terms</h3><p>We reply with wholesale pricing and minimum order details.</p></div></div>
        <div class="tl"><span>3</span><div><h3>Start selling</h3><p>Place your first order and we’ll deliver it to your store.</p></div></div>
      </div>
    </div>
    <form class="form-card reveal mail-form" data-subject="Wholesale inquiry">
      <h3>Wholesale inquiry</h3>
      <p>Your email app will open with your details filled in. Just press send.</p>
      <div class="f-row"><div class="field"><label>Your name</label><input name="Name" required /></div><div class="field"><label>Business name</label><input name="Business" required /></div></div>
      <div class="f-row"><div class="field"><label>Mobile / Viber</label><input name="Mobile" required /></div><div class="field"><label>City</label><input name="City" /></div></div>
      <div class="field"><label>Type of business</label><select name="Type"><option>Café / restaurant</option><option>Wellness store / spa</option><option>Pasalubong / gift shop</option><option>Online reseller</option><option>Other</option></select></div>
      <div class="field"><label>Message</label><textarea name="Message" placeholder="Products you’re interested in, estimated volume, etc."></textarea></div>
      <button class="btn btn-emerald" type="submit">Send Inquiry</button>
    </form>
  </div>
</section>
''' + NEWS)

# ---------- Contact ----------
IC = {
    'pin': '<path d="M12 21s-6.5-6.1-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    'phone': '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'chat': '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.1A8 8 0 1 1 20 12z"/><path d="M9 10h6M9 13.5h4"/>',
}
def li(k, label, val, opt=None):
    attr = f' data-opt="{opt}"' if opt else ''
    return f'<li{attr}><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">{IC[k]}</svg></div><div><small>{label}</small><span>{val}</span></div></li>'

write('contact.html', 'Contact — IMA Tea &amp; Co.', 'Contact IMA Tea & Co. by phone, Viber or email for orders, gifting and wholesale inquiries.', 'contact',
  page_hero('Contact', 'We’d love to <b>hear from you</b>', 'Questions about an order, gifting or stocking IMA Tea in your store? Reach us any way you like.', 'HELLO') + f'''
<section class="section">
  <div class="container contact-grid">
    <div class="reveal">
      <div class="eyebrow">Customer Care</div>
      <h2 class="h-serif" style="font-size:clamp(28px,3vw,40px);color:var(--emerald);margin-top:14px">Get in touch</h2>
      <ul class="info-list">
        {li('pin', 'Address', '<span data-set="contact.address"></span>', 'contact.address')}
        {li('phone', 'Call / Text', '<span data-set="contact.phone">0924 338 3477</span>')}
        {li('chat', 'Viber', '<span data-set="contact.viber">0921 332 5766</span>')}
        {li('mail', 'Email', '<span data-set="contact.email">imateaco@gmail.com</span>')}
        {li('clock', 'Hours', '<span data-set="contact.hours">Mon–Sat · 9:00 AM – 6:00 PM</span>')}
      </ul>
      <div class="quick-contact"><a class="btn btn-emerald" data-viber href="#">Message on Viber</a><a class="btn btn-line" data-tel href="tel:09243383477">Call Us</a></div>
    </div>
    <form class="form-card reveal mail-form" data-subject="Website inquiry">
      <h3>Send a message</h3>
      <p>Your email app will open with your message filled in. Just press send.</p>
      <div class="f-row">
        <div class="field"><label for="cf-name">Full name</label><input id="cf-name" name="Name" required /></div>
        <div class="field"><label for="cf-phone">Mobile / Viber</label><input id="cf-phone" name="Mobile" /></div>
      </div>
      <div class="field"><label for="cf-topic">Topic</label>
        <select id="cf-topic" name="Topic"><option>Order inquiry</option><option>Bulk orders</option><option>Wholesale / reseller</option><option>Other</option></select>
      </div>
      <div class="field"><label for="cf-msg">Message</label><textarea id="cf-msg" name="Message" required></textarea></div>
      <button class="btn btn-emerald" type="submit">Send Message</button>
    </form>
  </div>
</section>
''' + next_links(('how-to-order.html','Ordering','How to Order &amp; Pay','Cash on Delivery or InstaPay QR.'),('shipping.html','Delivery','Shipping &amp; Returns','Delivery areas and timing.'),('faq.html','Help','FAQ','Answers to common questions.')) + NEWS)

# ---------- Legal ----------
def legal(name, title, word, intro, blocks):
    write(name, f'{title} — IMA Tea &amp; Co.', f'IMA Tea & Co. {title}.', 'contact',
      page_hero(title, title, intro, word) + '<section class="section"><div class="container legal">' +
      ''.join(f'<h2>{h}</h2>' + ''.join(f'<p>{p}</p>' for p in ps) for h, ps in blocks) +
      '<p class="legal-date">Last updated: November 2026</p></div></section>')
legal('privacy.html', 'Privacy Policy', 'PRIVACY', 'How IMA Tea &amp; Co. collects and uses your information when you shop with us.', [
  ('Information we collect', ['When you place an order, we collect your name, mobile number, email address (optional), delivery address and the products you ordered. When you contact us, we receive the details you choose to share.']),
  ('How we use it', ['We use your information only to process and deliver your order, confirm your order with you on Viber, provide customer support and respond to your inquiries.']),
  ('Sharing', ['We share your name, phone number and address with our delivery partner only as needed to deliver your order. We do not sell your personal information.']),
  ('Storage and security', ['Order details are stored securely with our service providers and are accessible only to authorized IMA Tea &amp; Co. staff.']),
  ('Your rights', ['You may ask us to access, correct or delete your personal information at any time by contacting us. We handle personal data in line with the Philippine Data Privacy Act of 2012.']),
  ('Contact', ['For privacy concerns, email us at <span data-set="contact.email">imateaco@gmail.com</span>.']),
])
legal('terms.html', 'Terms of Service', 'TERMS', 'The terms that apply when you shop with IMA Tea &amp; Co.', [
  ('Orders', ['Placing an order on our website is an offer to buy. Your order is confirmed once our team confirms it with you on Viber. We may decline or cancel an order, for example if an item is unavailable.']),
  ('Prices and payment', ['Prices are in Philippine pesos and shown on each product page. Delivery fees, where applicable, are confirmed before your order ships. We accept Cash on Delivery and InstaPay QR.']),
  ('Delivery', ['Delivery times are estimates. Please see our <a href="shipping.html">Shipping &amp; Returns</a> page for details.']),
  ('Returns', ['Damaged or incorrect items must be reported within 48 hours of delivery with a photo. Opened food items cannot be returned for other reasons.']),
  ('Product information', ['Our products are food items, not medicines. They are not intended to diagnose, treat, cure or prevent any disease. If you are pregnant, nursing, taking medication or have a medical condition, please consult your doctor before use.']),
  ('Contact', ['Questions about these terms? Email <span data-set="contact.email">imateaco@gmail.com</span>.']),
])

PRODUCT = """
<section class="pp-wrap">
  <div class="container">
    <div class="crumbs-light" id="pdCrumb"></div>
    <div id="productDetail"></div>
  </div>
</section>

<section class="section rv-band" id="reviewsBand" hidden></section>

<section class="section" style="background:var(--ivory);padding-top:90px">
  <div class="container">
    <div class="section-head reveal"><div class="ornament eyebrow">You May Also Like</div><h2 class="h-serif">More from IMA</h2></div>
    <div class="grid three" id="related"></div>
  </div>
</section>
"""
(ROOT / 'product.html').write_text(head('Product — IMA Tea &amp; Co.', 'IMA Tea & Co. product details, pack sizes and how to prepare.') + header('shop') + PRODUCT + NEWS + FOOTER)
CART = page_hero('Cart', 'Your <b>Cart</b>', 'Review your order, then fill in your details. We confirm every order personally on Viber.', 'CART') + """
<section class="section" style="padding-top:60px"><div class="container"><div class="cart-wrap" id="cartPage"><p style="color:var(--muted)">Loading your cart…</p></div></div></section>
"""
(ROOT / 'cart.html').write_text(head('Cart — IMA Tea &amp; Co.', 'Your IMA Tea & Co. cart and checkout.') + header('shop') + CART + FOOTER)
print('built all pages')
