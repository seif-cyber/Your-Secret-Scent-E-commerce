/* Prototype: hero scene and perfume card.
   Names, sizes and prices come from the store's own js/config.js and js/products.js. */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const CONFIG = window.YSS_CONFIG;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = window.matchMedia('(min-width: 900px)');

  // tone = the card's colour field, ink = text and button, ghost = the big name behind
  const HERO = { id: 'ibraq-athaq', img: 'athaq-bottle' };
  const DECK = [
    { id: 'pdm-delina-exclusif', img: 'delina', big: { ar: 'ديلينا', en: 'Delina' }, tone: '#de7d97', ink: '#3b0819', ghost: '#cb5f7d' },
    { id: 'ibraq-nawa', img: 'nawa', tone: '#b9bd84', ink: '#22260d', ghost: '#9ea364' },
    { id: 'jpg-la-belle-le-parfum', img: 'labelle', big: { ar: 'لا بيل', en: 'La Belle' }, tone: '#f0a6b2', ink: '#3d0713', ghost: '#e2828f' },
  ];
  // Without motion the hero never turns into a card, so its perfume gets an ordinary one
  if (still) DECK.unshift({ ...HERO, tone: '#f3bd78', ink: '#3a0b11', ghost: '#e29a4c' });
  const LOOKS = window.YSS_LOOKS;
  const CATS = ['all', 'women', 'men', 'unisex'];
  const season = window.YSS_Season && window.YSS_Season.current;

  const TEXT = {
    ar: {
      w1: 'سرّك', w2: 'في عطرك',
      sub: 'كل عطر يحكي قصة. اعثر على العطر الذي يعبر عنك.',
      shop: 'اكتشف العطور', all: 'الكل', women: 'حريمي', men: 'رجالي', unisex: 'للجنسين',
      womenTitle: 'عطور حريمي', menTitle: 'عطور رجالي', unisexTitle: 'عطور للجنسين', count: 'عطرًا', cats: 'أقسام العطور', wa: 'اطلب عبر واتساب',
      tale1: 'اسمه مكتوب بالذهب.', tale2: 'والباقي سرّ.',
      more: 'اختر سرّك', add: 'أضف إلى السلة', done: 'في السلة',
      ml: 'مل', sizes: 'اختر الحجم', love: 'أضف إلى المفضلة', spray: 'رشّة من العطر',
      lang: 'EN', langLabel: 'Switch to English', bag: 'السلة', home: 'الصفحة الرئيسية',
      note: 'النموذج يعرض الواجهة وكارت العطر فقط',
      hello: 'مرحباً يور سيكرت سنت! أرغب في المساعدة لاختيار عطر مناسب.',
    },
    en: {
      w1: 'Your secret', w2: 'is your scent',
      sub: 'Every fragrance tells a story. Find the one that feels like yours.',
      shop: 'See the perfumes', all: 'All', women: 'Women', men: 'Men', unisex: 'Unisex',
      womenTitle: 'For women', menTitle: 'For men', unisexTitle: 'For everyone', count: 'perfumes', cats: 'Perfume categories', wa: 'Order on WhatsApp',
      tale1: 'Its name is written in gold.', tale2: 'The rest is a secret.',
      more: 'Choose your secret', add: 'Add to bag', done: 'In your bag',
      ml: 'ml', sizes: 'Choose a size', love: 'Add to favourites', spray: 'Spray the perfume',
      lang: 'عربي', langLabel: 'التبديل إلى العربية', bag: 'Bag', home: 'Home',
      note: 'This prototype covers the hero and the perfume card only',
      hello: 'Hello Your Secret Scent! I would like help choosing a fragrance.',
    },
  };

  let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ar';
  let bagCount = 0;
  let cat = 'all';
  const chosen = {}; // product id -> size id
  const loved = new Set();

  const t = (key) => TEXT[lang][key];
  const num = (n) => n.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US');
  const money = (n) => `${num(n)} ${CONFIG.currency.label[lang]}`;
  const product = (id) => window.YSS_PRODUCTS.find((p) => p.id === id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const sizeOf = (id) =>
    CONFIG.sizeOptions.find((s) => s.id === chosen[id]) || CONFIG.sizeOptions.find((s) => s.default);

  // ---------------------------------------------------------------------------
  // Card markup: one set of parts, two forms
  // ---------------------------------------------------------------------------
  const BOTTLE_SCALE = [0.74, 0.87, 1];

  function sizesHtml(id) {
    const active = sizeOf(id);
    return `<div class="sizes" role="group" aria-label="${t('sizes')}">${CONFIG.sizeOptions
      .map((s, i) => {
        const h = 22 + i * 8;
        const w = 13 + i * 4;
        const cx = w / 2;
        return `<button type="button" data-size="${s.id}" data-id="${id}" aria-pressed="${s === active}">
          <svg width="${w}" height="${h + 7}" viewBox="0 0 ${w} ${h + 7}" aria-hidden="true">
            <circle class="glass" cx="${cx}" cy="3.5" r="2.7"/>
            <rect class="juice" x="2.5" y="${9.5}" width="${w - 5}" height="${h - 5}" rx="1"/>
            <rect class="glass" x=".75" y="7.5" width="${w - 1.5}" height="${h - 1.5}" rx="2.5"/>
          </svg>${num(parseInt(s.label, 10))} ${t('ml')}</button>`;
      })
      .join('')}</div>`;
  }

  const addHtml = (id) =>
    `<button type="button" class="btn add" data-add="${id}"><span class="ask">${t('add')}</span><span class="done" aria-hidden="true">${t('done')}</span></button>`;

  const loveHtml = (id) =>
    `<button type="button" class="love" data-love="${id}" aria-pressed="${loved.has(id)}" aria-label="${t('love')}: ${esc(product(id).name[lang])}"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 20C5.5 15.4 3 12.1 3 8.7A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.7c0 3.4-2.5 6.7-9 11.3z"/></svg></button>`;

  const priceHtml = (id) => `<p class="price" data-price="${id}">${money(sizeOf(id).price)}</p>`;

  function byline(p) {
    const extra = p.concentration && p.concentration[lang];
    return `<bdi>${esc(p.brand)}</bdi>${extra ? ` <span>· ${esc(extra)}</span>` : ''}`;
  }

  function infoHtml(id) {
    const p = product(id);
    return `<div class="row"><div><p class="by">${byline(p)}</p><h2 class="name">${esc(p.name[lang])}</h2></div>${loveHtml(id)}</div>
      <div class="row">${sizesHtml(id)}${priceHtml(id)}</div>${addHtml(id)}`;
  }

  const flaconHtml = (item) => {
    const p = product(item.id);
    return `<span class="flacon" data-flacon="${item.id}"><img src="img/${item.img}.webp" alt="${esc(p.alt[lang])}" decoding="async" /></span>`;
  };

  // Gift picks lead in a season, then the cut-out bottles, then the rest in store order
  function perfumes() {
    const picks = (season && season.picks) || [];
    const rank = (p) => (picks.includes(p.id) ? 0 : LOOKS[p.id].img ? 1 : 2);
    return window.YSS_PRODUCTS.filter((p) => cat === 'all' || p.gender === cat).sort((a, b) => rank(a) - rank(b));
  }

  function cardHtml(p) {
    const look = LOOKS[p.id];
    const art = look.img
      ? `<div class="hold">${flaconHtml({ id: p.id, img: look.img })}</div>`
      : `<img class="shot" src="img/p/${p.id}.webp" alt="${esc(p.alt[lang])}" width="600" height="800" loading="lazy" decoding="async" />`;
    return `<article class="card" style="--tone:${look.tone};--ink:${look.ink}">
      <div class="tile">${art}${loveHtml(p.id)}</div>
      <div class="body"><p class="by"><bdi>${esc(p.brand)}</bdi></p><h3>${esc(p.name[lang])}</h3>
      ${priceHtml(p.id)}${sizesHtml(p.id)}${addHtml(p.id)}</div></article>`;
  }

  function renderGrid() {
    const list = perfumes();
    $('grid').innerHTML = list.map(cardHtml).join('');
    list.forEach((p) => applySize(p.id));
    $('moreTitle').textContent = cat === 'all' ? t('more') : t(`${cat}Title`);
    $('moreCount').textContent = `${num(list.length)} ${lang === 'ar' && list.length < 11 ? 'عطور' : t('count')}`;
    $('cats').setAttribute('aria-label', t('cats'));
    $('cats').innerHTML = CATS.map(
      (c) => `<a href="#${c}" data-shop="${c}"${c === cat ? ' aria-current="true"' : ''}>${t(c)}</a>`
    ).join('');
  }

  function render() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('w1').firstElementChild.textContent = t('w1');
    $('w2').firstElementChild.textContent = t('w2');
    const seasonLine = season && season.announcements && season.announcements[0];
    for (const [id, key] of [['sub', 'sub'], ['ctaShop', 'shop'], ['ctaWa', 'wa'], ['tale1', 'tale1'], ['tale2', 'tale2'], ['lang', 'lang']]) {
      $(id).textContent = t(key);
    }
    if (seasonLine) $('sub').textContent = seasonLine[lang].replace(' — ', lang === 'ar' ? '، ' : '. ');
    $('ctaWa').href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(t('hello'))}`;
    $('lang').setAttribute('aria-label', t('langLabel'));
    $('brand').setAttribute('aria-label', t('home'));
    $('bottle').setAttribute('aria-label', t('spray'));
    $('stageGhost').textContent = product(HERO.id).name[lang];
    $('stageInfo').innerHTML = infoHtml(HERO.id);

    document.querySelectorAll('.panel, .gap').forEach((n) => n.remove());
    $('film').insertAdjacentHTML(
      'beforeend',
      DECK.map(
        (d) => `<article class="panel" style="--tone:${d.tone};--ink:${d.ink};--ghost:${d.ghost}">
          <div class="pin">
            <p class="ghost" aria-hidden="true">${esc(d.big ? d.big[lang] : product(d.id).name[lang])}</p>
            <div class="hold">${flaconHtml(d)}</div>
            <div class="info">${infoHtml(d.id)}</div>
          </div><div class="shade"></div></article>`
      ).join('') + '<div class="gap" id="gap"></div>'
    );
    renderGrid();
    [HERO, ...DECK].forEach((d) => applySize(d.id));
    updateBag();
    measure();
  }

  // ---------------------------------------------------------------------------
  // Card behaviour
  // ---------------------------------------------------------------------------
  let heroSize = 1;

  function applySize(id) {
    const scale = BOTTLE_SCALE[CONFIG.sizeOptions.indexOf(sizeOf(id))] || 1;
    if (id === HERO.id) heroSize = scale;
    document.querySelectorAll(`[data-flacon="${id}"]`).forEach((n) => (n.style.transform = `scale(${scale})`));
  }

  function countPrice(node, from, to) {
    if (still || from === to) {
      node.textContent = money(to);
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / 450);
      node.textContent = money(Math.round((from + (to - from) * (1 - (1 - k) ** 3)) / 5) * 5);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function updateBag() {
    $('bagCount').textContent = num(bagCount);
    $('bagCount').classList.toggle('has', bagCount > 0);
    $('bag').setAttribute('aria-label', `${t('bag')} (${num(bagCount)})`);
  }

  let toastTimer = 0;
  function toast(message) {
    $('toast').textContent = message;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2600);
  }

  function flyToBag(img) {
    if (still || !img) return;
    const a = img.getBoundingClientRect();
    const b = $('bag').getBoundingClientRect();
    const ghost = img.cloneNode();
    ghost.removeAttribute('id');
    ghost.className = 'fly';
    ghost.removeAttribute('loading');
    ghost.alt = '';
    Object.assign(ghost.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.append(ghost);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    ghost
      .animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${dx * 0.35}px, ${dy * 0.7}px) scale(.45) rotate(-14deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${dx}px, ${dy}px) scale(.05) rotate(10deg)`, opacity: 0.6 },
        ],
        { duration: 850, easing: 'cubic-bezier(.5,0,.2,1)' }
      )
      .finished.finally(() => ghost.remove());
  }

  document.addEventListener('click', (e) => {
    const size = e.target.closest('[data-size]');
    if (size) {
      const id = size.dataset.id;
      const before = sizeOf(id).price;
      chosen[id] = size.dataset.size;
      document
        .querySelectorAll(`[data-size][data-id="${id}"]`)
        .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.size === chosen[id])));
      document.querySelectorAll(`[data-price="${id}"]`).forEach((n) => countPrice(n, before, sizeOf(id).price));
      applySize(id);
      wake();
      return;
    }
    const love = e.target.closest('[data-love]');
    if (love) {
      const id = love.dataset.love;
      const on = !loved.has(id);
      if (on) loved.add(id);
      else loved.delete(id);
      love.setAttribute('aria-pressed', String(on));
      if (on && navigator.vibrate) navigator.vibrate(10);
      return;
    }
    const add = e.target.closest('[data-add]');
    if (add) {
      const scope = add.closest('.panel, .card');
      flyToBag(scope ? scope.querySelector('.flacon img, .shot') : $('lit').querySelector('img'));
      add.classList.add('filled');
      setTimeout(() => add.classList.remove('filled'), 1900);
      setTimeout(() => {
        bagCount += 1;
        updateBag();
      }, still ? 0 : 700);
      if (navigator.vibrate) navigator.vibrate(12);
    }
  });

  $('lang').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    render();
  });
  $('bag').addEventListener('click', () => toast(t('note')));

  // ---------------------------------------------------------------------------
  // Scroll film
  // ---------------------------------------------------------------------------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, k) => a + (b - a) * k;
  const seg = (p, a, b) => {
    const k = clamp((p - a) / (b - a));
    return k * k * (3 - 2 * k);
  };

  const HERO_LENGTH = 2; // screens of scrolling the hero scene lasts
  const DWELL = 0.35; // screens each perfume stays before the next one covers it
  let W = 0;
  let H = 0;
  let bottleH = 0;
  let bottleW = 0;
  let bottleY = 0; // resting centre of the hero bottle
  let scenes = [];
  let cards = [];
  let moreTop = 0;
  let endTop = 0;

  function measure() {
    const stage = $('stage');
    W = stage.clientWidth;
    H = stage.clientHeight;
    const bottle = $('bottle');
    bottleH = bottle.offsetHeight;
    bottleW = bottle.offsetWidth;
    bottleY = bottle.offsetTop + bottleH / 2;

    let y = 0;
    scenes = [...document.querySelectorAll('.stage, .panel')].map((node, i) => {
      const dwell = still ? 0 : (i ? DWELL : HERO_LENGTH) * H;
      const final = i === DECK.length;
      // The last scene needs a real spacer: a margin would end its sticky range early
      node.style.marginBottom = final ? '' : `${dwell}px`;
      if (final) $('gap').style.height = still ? '' : `${dwell + H}px`;
      const scene = {
        y,
        dwell,
        pin: node.querySelector('.pin'),
        shade: node.querySelector('.shade'),
        hold: node.querySelector('.hold'),
        ghost: node.querySelector('.ghost'),
        parts: i ? [...node.querySelector('.info').children] : [],
      };
      y += H + dwell;
      return scene;
    });
    $('more').style.marginTop = still ? '' : `${-H}px`; // the catalogue slides over the last scene
    const top = (n) => n.getBoundingClientRect().top + window.scrollY;
    cards = [...document.querySelectorAll('.card')].map((node) => {
      node.style.transform = '';
      return { node, y: top(node), hold: node.querySelector('.hold') };
    });
    moreTop = top($('more'));
    endTop = top(document.querySelector('.end'));
    mist.resize();
    wake();
  }

  // Light position, eased towards its target every frame
  const light = { x: -0.3, y: 0.05, r: 0 };
  const pointer = { x: 0, y: 0, k: 0 };
  let smooth = window.scrollY;
  let last = 0;
  let running = false;
  let lastY = 0;
  let barLit = false; // the hero's light field has reached the logo

  function drawHero(p) {
    const big = wide.matches;
    const side = document.documentElement.dir === 'rtl' ? 1 : -1; // start side: +1 is right
    const away = seg(p, 0.02, 0.26);
    const close = seg(p, 0.06, 0.42);
    const reveal = seg(p, 0.64, 0.92);

    $('w1').style.transform = `translate3d(${side * away * W * 0.75}px,0,0)`;
    $('w2').style.transform = `translate3d(${-side * away * W * 0.95}px,0,0)`;
    $('w1').style.opacity = $('w2').style.opacity = 1 - seg(p, 0.12, 0.27);
    $('intro').style.transform = `translate3d(0,${away * 90}px,0)`;
    $('intro').style.opacity = 1 - seg(p, 0.02, 0.15);
    $('intro').inert = p > 0.12;

    const tale = (node, a, b, drift) => {
      const on = seg(p, a, a + 0.09) * (1 - seg(p, b, b + 0.07));
      node.style.opacity = on;
      node.style.transform = `translate3d(0,${(1 - seg(p, a, a + 0.12)) * 46 - seg(p, b, b + 0.08) * 40 + drift}px,0)`;
    };
    tale($('tale1'), 0.27, 0.58, 0);
    tale($('tale2'), 0.4, 0.6, 0);

    // Bottle: rest -> close-up on the gold lettering -> its place on the card
    const cardH = big ? H * 0.76 : H - 288 - H * 0.15;
    const cardScale = (cardH / bottleH) * heroSize;
    const zoom = big ? 1.22 : 1.32;
    const scale = mix(mix(1, zoom, close), cardScale, reveal);
    const cardY = big ? H * 0.91 - (bottleH * cardScale) / 2 : H - 288 - (bottleH * cardScale) / 2;
    const cy = mix(mix(bottleY, H * (big ? 0.56 : 0.52), close), cardY, reveal);
    const cx = big ? side * W * 0.18 * reveal : 0;
    const tilt = Math.sin(close * Math.PI) * -5 * side + Math.sin(reveal * Math.PI) * 7 * side;
    $('bottle').style.transform = `translate(-50%,0) translate3d(${cx}px,${cy - bottleY}px,0) rotate(${tilt}deg) scale(${scale})`;
    $('bottle').querySelector('.mirror').style.opacity = 0.2 * (1 - close);

    // Light path in screen fractions, following the scroll and, on desktop, the mouse
    const sweep = seg(p, 0.24, 0.6);
    let lx = mix(0.5 + 0.17 * side, 0.5 - 0.12 * side, sweep);
    let ly = mix(big ? 0.3 : 0.3, 0.66, sweep);
    const follow = pointer.k * (1 - seg(p, 0.05, 0.3));
    lx = mix(lx, pointer.x, follow);
    ly = mix(ly, pointer.y, follow);
    lx = mix(lx, 0.5 + cx / W, reveal);
    ly = mix(ly, cy / H, reveal);
    const lr = mix(mix(big ? 0.4 : 0.32, 0.3, sweep), 2.4, seg(p, 0.6, 0.78));
    return { lx, ly, lr, cx, cy, scale, reveal, big };
  }

  function paintHero(s) {
    const x = light.x * W;
    const y = light.y * H;
    $('glow').style.transform = `translate3d(${x}px,${y}px,0)`;
    $('beam').style.transform = `rotate(${((0.5 - light.x) * W) / H * 48}deg)`;
    $('beam').style.opacity = 1 - s.reveal;
    // Back from screen space to the bottle's own, scaled, coordinates
    const lit = $('lit').style;
    lit.setProperty('--mx', `${(x - (W / 2 + s.cx)) / s.scale + bottleW / 2}px`);
    lit.setProperty('--my', `${(y - s.cy) / s.scale + bottleH / 2}px`);
    lit.setProperty('--r', `${Math.max(1, (light.r * H) / s.scale)}px`);

    const cover = (Math.hypot(W, H) * 2.1) / 100;
    $('bloom').style.transform = `translate3d(${W / 2 + s.cx}px,${s.cy}px,0) scale(${s.reveal ** 1.6 * cover})`;
    barLit = 50 * s.reveal ** 1.6 * cover > Math.hypot(W / 2 + Math.abs(s.cx) - 60, s.cy - 40);

    const info = $('stageInfo');
    [...info.children].forEach((node, i) => {
      const k = seg(s.p, 0.8 + i * 0.03, 0.93 + i * 0.03);
      node.style.opacity = k;
      node.style.transform = `translate3d(0,${(1 - k) * 60}px,0)`;
    });
    info.style.opacity = s.p > 0.78 ? 1 : 0;
    info.inert = s.p < 0.88;
    const ghost = $('stageGhost').style;
    ghost.opacity = seg(s.p, 0.76, 0.9);
    ghost.transform = `translate3d(calc(-50% + ${(0.94 - s.p) * W * 1.4}px),0,0)`;
  }

  function drawPanel(s, y) {
    const enter = clamp((y - s.y + H) / H);
    const travel = clamp((y - s.y + H) / (H * (2 + DWELL)));
    const k = 1 - (1 - enter) ** 2;
    s.hold.style.transform = `translate3d(0,${(1 - k) * H * 0.34}px,0) rotate(${mix(-13, 4, travel)}deg) scale(${mix(0.72, 1.04, k)})`;
    s.ghost.style.transform = `translate3d(calc(-50% + ${(0.55 - travel) * W * 1.7}px),0,0)`;
    s.parts.forEach((node, i) => {
      const q = seg(enter, 0.52 + i * 0.1, 0.8 + i * 0.1);
      node.style.opacity = q;
      node.style.transform = `translate3d(0,${(1 - q) * 70}px,0)`;
    });
    const r = (1 - seg(enter, 0.8, 1)) * 44;
    s.pin.style.borderRadius = `${r}px ${r}px 0 0`;
  }

  // As the next scene slides over, the one below sinks back and darkens
  function drawCover(s, y) {
    const c = clamp((y - s.y - s.dwell) / H);
    s.pin.style.transform = c ? `translate3d(0,${-c * 5}%,0) scale(${1 - c * 0.08})` : '';
    s.shade.style.opacity = c * 0.55;
  }

  function drawCards(y) {
    const cols = wide.matches ? 4 : 2;
    cards.forEach((c, i) => {
      if (c.y > y + H * 1.3 || c.y < y - H * 1.2) return;
      const p = clamp((y + H - c.y) / (H * 0.85));
      const k = 1 - (1 - p) ** 3;
      const lag = (i % cols) * 46;
      c.node.style.transform = `translate3d(0,${(1 - k) * (70 + lag)}px,0)`;
      const through = clamp((y + H - c.y) / (H * 1.5));
      if (c.hold) c.hold.style.transform = `translate3d(0,${mix(34, -5, through)}%,0) rotate(${mix(9, -3, through) * (i % 2 ? -1 : 1)}deg)`;
    });
  }

  // The phone browser's own bar takes the colour of whatever scene is under it
  const night = getComputedStyle(document.documentElement).getPropertyValue('--wine').trim();
  let tint = '';
  function tintBrowser(y) {
    let next = night;
    if (y > moreTop - 20) next = y > endTop - 20 ? night : '#fff8f3';
    else {
      const i = scenes.findLastIndex((s, n) => n && y > s.y - 20);
      if (i > 0) next = DECK[i - 1].tone;
      else if (barLit) next = '#f3bd78';
    }
    if (next !== tint) $('themeColor').content = tint = next;
  }

  // Scroll indicator: a small bottle sliding down the edge of the screen
  const rail = $('rail');
  const thumb = $('railThumb');
  let railTimer = 0;
  let grab = null;
  const range = () => document.documentElement.scrollHeight - window.innerHeight;
  const railRoom = () => rail.clientHeight - thumb.offsetHeight;
  function drawRail(y) {
    thumb.style.transform = `translate3d(0,${clamp(y / range()) * railRoom()}px,0)`;
  }
  function showRail() {
    rail.classList.add('on');
    clearTimeout(railTimer);
    railTimer = setTimeout(() => rail.classList.remove('on'), 1100);
  }
  function dragRail(e) {
    window.scrollTo(0, ((e.clientY - rail.getBoundingClientRect().top - grab) / railRoom()) * range());
  }
  rail.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const box = thumb.getBoundingClientRect();
    const onThumb = e.clientY >= box.top && e.clientY <= box.bottom;
    grab = onThumb ? e.clientY - box.top : box.height / 2;
    rail.setPointerCapture(e.pointerId);
    rail.classList.add('held');
    dragRail(e);
  });
  rail.addEventListener('pointermove', (e) => grab !== null && dragRail(e));
  for (const type of ['pointerup', 'pointercancel']) {
    rail.addEventListener(type, () => {
      grab = null;
      rail.classList.remove('held');
    });
  }

  const pageStart = performance.now();

  function frame(now) {
    const dt = Math.min(0.2, last ? (now - last) / 1000 : 0.016);
    last = now;
    const target = window.scrollY;
    smooth += (target - smooth) * (1 - Math.exp(-dt * 11));
    if (Math.abs(target - smooth) < 0.3) smooth = target;
    pointer.k += ((pointer.on ? 1 : 0) - pointer.k) * (1 - Math.exp(-dt * 4));

    const heroSpan = HERO_LENGTH * H;
    let moving = smooth !== target;

    if (smooth < heroSpan + H * 1.05) {
      const p = still ? 0 : clamp(smooth / heroSpan);
      const s = drawHero(p);
      s.p = p;
      // Slow first sweep in from the dark, then quick to respond
      const age = (now - pageStart) / 1000;
      const speed = age < 2.6 && p < 0.05 ? 1.7 : 7;
      const e = 1 - Math.exp(-dt * speed);
      const dx = s.lx - light.x;
      const dy = s.ly - light.y;
      const dr = s.lr - light.r;
      light.x += dx * e;
      light.y += dy * e;
      light.r += dr * e;
      if (Math.abs(dx) + Math.abs(dy) + Math.abs(dr) > 0.002) moving = true;
      paintHero(s);
      if (p < 0.6 && Math.hypot(dx, dy) > 0.015) mist.drift(light.x * W, light.y * H);
      mist.snow(dt, p, smooth - lastY);
      lastY = smooth;
      if (mist.draw(dt)) moving = true;
    }

    scenes.forEach((s, i) => {
      if (smooth < s.y - H * 1.05 || smooth > s.y + s.dwell + H * 1.05) return;
      if (i) drawPanel(s, smooth);
      drawCover(s, smooth);
    });
    if (smooth + H * 1.2 > moreTop) drawCards(smooth);

    const barY = smooth + 40;
    const onLight = (barLit || smooth > (still ? H - 40 : heroSpan)) && barY < endTop;
    $('bar').classList.toggle('on-light', onLight);
    // A solid strip keeps the logo readable while catalogue photos pass beneath it
    $('bar').classList.toggle('on-paper', smooth > moreTop + 30 && barY < endTop);
    $('bar').classList.toggle('in-shop', smooth > moreTop - H * 0.5);
    const thumbY = rail.offsetTop + clamp(target / range()) * railRoom() + 30;
    rail.classList.toggle('on-light', onLight && target + thumbY < endTop);

    drawRail(target);
    tintBrowser(smooth);

    if (moving) requestAnimationFrame(frame);
    else {
      running = false;
      last = 0;
    }
  }

  function wake() {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------------------
  // Perfume mist: drawn only while something disturbs it
  // ---------------------------------------------------------------------------
  const mist = (() => {
    const canvas = $('mist');
    const ctx = canvas.getContext('2d');
    const dot = document.createElement('canvas');
    dot.width = dot.height = 64;
    const d = dot.getContext('2d');
    const g = d.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,222,176,1)');
    g.addColorStop(0.3, 'rgba(255,196,128,.45)');
    g.addColorStop(1, 'rgba(255,180,110,0)');
    d.fillStyle = g;
    d.fillRect(0, 0, 64, 64);
    // A softer, whiter dot for snow; New Year swaps it for gold
    const flake = document.createElement('canvas');
    flake.width = flake.height = 32;
    const fx = flake.getContext('2d');
    const fg = fx.createRadialGradient(16, 16, 0, 16, 16, 16);
    const snowRgb = season && season.moment === 'newyear' ? '255,205,110' : '255,250,240';
    fg.addColorStop(0, `rgba(${snowRgb},1)`);
    fg.addColorStop(0.45, `rgba(${snowRgb},.75)`);
    fg.addColorStop(1, `rgba(${snowRgb},0)`);
    fx.fillStyle = fg;
    fx.fillRect(0, 0, 32, 32);
    let bits = [];
    let dirty = false;
    let flakes = [];
    let fall = 0; // 1 while it snows, 0 once the scene has turned into a card
    const rnd = (a, b) => a + Math.random() * (b - a);

    return {
      snow(dt, p, scrolled) {
        if (still || !season) return;
        dt = Math.min(dt, 0.05);
        if (!flakes.length) {
          flakes = Array.from({ length: wide.matches ? 110 : 60 }, () => ({ x: Math.random(), y: Math.random(), d: rnd(0.25, 1), w: rnd(0, 6.3) }));
        }
        fall = 1 - seg(p, 0.6, 0.75);
        flakes.forEach((f) => {
          f.w += dt * (0.5 + f.d);
          f.x += (Math.sin(f.w) * 0.018 * dt * 60) / Math.max(W, 600) * 10;
          f.y = (((f.y + (dt * (14 + 44 * f.d) - scrolled * f.d * 0.35) / H) % 1) + 1) % 1;
        });
      },
      resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      },
      drift(x, y) {
        if (still || bits.length > 70) return;
        bits.push({ x: x + rnd(-120, 120), y: y + rnd(-120, 120), vx: rnd(-14, 14), vy: rnd(-22, -4), s: rnd(2, 6), a: rnd(0.4, 0.95), life: 0, end: rnd(1.4, 3) });
      },
      spray(x, y, dir) {
        if (still) return;
        for (let i = 0; i < 95; i++) {
          const angle = rnd(-0.42, 0.3);
          const v = rnd(120, 640);
          const fog = i % 4 === 0;
          bits.push({ x, y, vx: Math.cos(angle) * v * dir, vy: Math.sin(angle) * v, s: fog ? rnd(36, 90) : rnd(2, 6), a: fog ? 0.09 : rnd(0.4, 1), life: 0, end: rnd(0.9, 2.4) });
        }
        wake();
      },
      draw(dt) {
        if (!bits.length && !dirty && !(flakes.length && fall)) return false;
        ctx.clearRect(0, 0, W, H);
        bits = bits.filter((b) => (b.life += dt) < b.end);
        dirty = bits.length > 0 || (flakes.length > 0 && fall > 0);
        dt = Math.min(dt, 0.05);
        if (fall) {
          // Snow is only bright where it crosses the light
          flakes.forEach((f) => {
            const x = f.x * W;
            const y = f.y * H;
            const near = 1 - Math.min(1, Math.hypot(x - light.x * W, y - light.y * H) / (H * 0.5));
            const s = 4 + f.d * 11;
            ctx.globalAlpha = fall * (0.16 + 0.84 * near) * (0.35 + 0.65 * f.d);
            ctx.drawImage(flake, x - s / 2, y - s / 2, s, s);
          });
        }
        const drag = Math.exp(-dt * 2.6);
        bits.forEach((b) => {
          b.vx *= drag;
          b.vy = b.vy * drag + 9 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          const k = b.life / b.end;
          ctx.globalAlpha = b.a * Math.min(1, k * 8) * (1 - k);
          ctx.drawImage(dot, b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
        });
        ctx.globalAlpha = 1;
        return dirty;
      },
    };
  })();

  function spray() {
    const box = $('lit').getBoundingClientRect();
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
    mist.spray(box.left + box.width / 2 + dir * box.width * 0.25, box.top + box.height * 0.1, dir);
  }
  $('bottle').addEventListener('click', () => {
    spray();
    if (navigator.vibrate) navigator.vibrate(18);
  });
  // One spray on arrival, which also shows that the bottle responds to a tap
  setTimeout(() => window.scrollY < 40 && !document.hidden && spray(), 2300);

  // Straight to the perfumes: a sheet covers the screen, the page jumps, nothing is scrolled through
  function goToShop(next) {
    const land = () => {
      cat = next;
      renderGrid();
      measure();
      window.scrollTo(0, moreTop);
      smooth = moreTop;
      $('moreTitle').focus({ preventScroll: true });
      wake();
    };
    if (still) {
      land();
      return;
    }
    const ease = 'cubic-bezier(.6,0,.1,1)';
    const sheet = $('curtain');
    sheet.style.visibility = 'visible';
    sheet.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 420, easing: ease }).finished.then(() => {
      land();
      sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 60, fill: 'backwards' }).finished.then(() => (sheet.style.visibility = ''));
    });
  }
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-shop]');
    if (!link) return;
    e.preventDefault();
    goToShop(link.dataset.shop || 'all');
  });

  window.addEventListener('scroll', () => {
    showRail();
    wake();
  }, { passive: true });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = e.clientX / W;
    pointer.y = e.clientY / H;
    pointer.on = true;
    wake();
  }, { passive: true });

  // Phone browsers fire resize when the address bar hides: only a real change counts
  let sizeKey = '';
  window.addEventListener('resize', () => {
    const key = `${$('stage').clientWidth}x${$('stage').clientHeight}`;
    if (key !== sizeKey) {
      sizeKey = key;
      measure();
    }
  });

  if (season && season.id === 'christmas') {
    // A satin bow tied on the bottle's rope, once in shadow and once in the light
    const BOW = `<svg class="bow" viewBox="0 0 160 116" aria-hidden="true">
      <path class="b3" d="M72 44C64 66 54 86 36 108l18-3 9 11c10-20 15-42 17-68z"/><path class="b3" d="M88 44c8 22 18 42 36 64l-18-3-9 11C87 96 82 74 80 48z"/>
      <path class="b1" d="M78 40C58 12 30 0 14 8S4 50 20 60s42-2 58-18z"/><path class="b1" d="M82 40C102 12 130 0 146 8s10 42-6 52-42-2-58-18z"/>
      <path class="b2" d="M76 41C56 28 34 24 14 30c-4 12-2 24 6 30 16 10 40-2 56-19z"/><path class="b2" d="M84 41c20-13 42-17 62-11 4 12 2 24-6 30-16 10-40-2-56-19z"/>
      <path class="b3" d="M76 42C60 38 44 38 28 42c16 1 32 2 48 3zM84 42c16-4 32-4 48 0-16 1-32 2-48 3z"/>
      <rect class="b1" x="69" y="29" width="22" height="26" rx="8"/><path class="b2" d="M74 31c-3 7-3 15 0 22h12c-6-7-7-15-4-22z"/></svg>`;
    for (const n of document.querySelectorAll('.dim, .lit')) n.insertAdjacentHTML('beforeend', BOW);
  }
  document.documentElement.classList.add('js');
  if (still) {
    Object.assign(light, { x: 0.6, y: 0.4, r: 2 });
  }
  render();
  if (document.fonts) document.fonts.ready.then(measure);
  window.addEventListener('load', measure);
  // The page always opens on the hero. Only a link shared with a section (index.html#men)
  // opens that section, once: the address is then cleaned, so a refresh is back on the hero.
  history.scrollRestoration = 'manual';
  const visit = performance.getEntriesByType('navigation')[0];
  const wanted = visit && visit.type === 'reload' ? '' : location.hash.slice(1);
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  if (CATS.includes(wanted)) {
    cat = wanted;
    renderGrid();
    measure();
    const open = () => {
      window.scrollTo(0, moreTop);
      smooth = moreTop;
      wake();
    };
    open();
    window.addEventListener('load', open, { once: true });
  }
})();
