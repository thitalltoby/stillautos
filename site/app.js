/* Still Autos, the application.
 *
 * The catalogue is the product, so it is the home page and the rest
 * hangs off it. Filters live in the URL, which makes a filtered view
 * a link: "every brand-new SUV under 35m" can be sent to a customer
 * on WhatsApp and it opens exactly that.
 *
 * Every form on this site ends in one properly formed WhatsApp
 * message. There is no server, and pretending otherwise, a contact
 * form that quietly goes nowhere, is the commonest lie on a
 * dealership website.
 */

import { BIZ, STOCK, CONDITIONS, STATUSES, BODIES, DOORSTEP, DISCLOSURES,
  JOURNEY, FAQ, WHY, SERVICES, FOUNDER, SOCIETY, INSTAGRAM, PRICE_GAPS, PHOTO_GAPS } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g,
  (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (n, c = '') => `<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;

function money(n) {
  if (n == null) return null;
  if (n >= 1e6) { const m = n / 1e6; return '₦' + (Number.isInteger(m) ? m : m.toFixed(1)) + 'm'; }
  return '₦' + n.toLocaleString('en-NG');
}
const full = (n) => '₦' + Number(n).toLocaleString('en-NG');
const waLink = (t) => `https://wa.me/${BIZ.whatsapp}?text=${encodeURIComponent(t)}`;
const wa = (label, text, cls = 'btn btn-wa') =>
  `<a class="${cls}" target="_blank" rel="noopener" href="${waLink(text)}">${ico('wa')}${label}</a>`;
const carName = (c) => [c.year, c.make, c.model].filter(Boolean).join(' ');
const labelOf = (list, id) => list.find((x) => x.id === id)?.label ?? id;
const originOf = (code) => BIZ.origins.find((o) => o.code === code);

/* ── Saved cars ──────────────────────────────────────────────── */

const SAVE_KEY = 'still.saved';
const saved = () => { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || '[]'); } catch { return []; } };
function toggleSave(id) {
  const now = saved();
  const next = now.includes(id) ? now.filter((x) => x !== id) : [...now, id];
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(next)); } catch { /* private window */ }
}

/* ── Filter state, kept in the URL ───────────────────────────── */

const DEFAULTS = { q: '', make: '', body: '', condition: '', status: '', max: '', sort: 'new' };
function readState() {
  const h = location.hash.replace(/^#/, '');
  const p = new URLSearchParams(h.includes('?') ? h.slice(h.indexOf('?') + 1) : '');
  const s = { ...DEFAULTS };
  for (const k of Object.keys(DEFAULTS)) if (p.get(k)) s[k] = p.get(k);
  return s;
}
function writeState(patch) {
  const s = { ...readState(), ...patch };
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(s)) if (v && v !== DEFAULTS[k]) p.set(k, v);
  const qs = p.toString();
  location.hash = '/' + (qs ? '?' + qs : '');
}

/* Brackets rather than a slider: a buyer thinks in round numbers, and
   a slider on a fifteen-car list is a control with nothing to do. */
const BUDGETS = [
  { v: 25000000, l: 'Up to \u20A625m' },
  { v: 50000000, l: 'Up to \u20A650m' },
  { v: 100000000, l: 'Up to \u20A6100m' },
  { v: 200000000, l: 'Up to \u20A6200m' },
];

const PAGES = ['/sourcing', '/sell', '/services', '/about', '/saved'];
const routeOf = () => {
  const h = location.hash.replace(/^#/, '').split('?')[0];
  if (h.startsWith('/car/')) return { name: 'car', id: h.slice(5) };
  if (PAGES.includes(h)) return { name: h.slice(1) };
  return { name: 'stock' };
};

function matches(car, s) {
  if (s.make && car.make !== s.make) return false;
  if (s.body && car.body !== s.body) return false;
  if (s.condition && car.condition !== s.condition) return false;
  if (s.status && car.status !== s.status) return false;
  /* A car with no published price is never hidden by a budget filter:
     it may well be inside the budget, and hiding it buries real stock
     for the sake of a figure nobody has set yet. */
  if (s.max && car.price != null && car.price > Number(s.max)) return false;
  if (s.q) {
    const hay = [carName(car), car.body, car.blurb, ...(car.tags || []),
      originOf(car.origin)?.name].join(' ').toLowerCase();
    if (!s.q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}
function sortCars(list, how) {
  const c = [...list];
  if (how === 'low') return c.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  if (how === 'high') return c.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  if (how === 'year') return c.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  /* Default order: photographed cars first. Nothing is hidden by this -
     the unphotographed ones follow, and the foot of the page names them.
     A buyer scanning a grid is scanning pictures, and a screen of black
     plates reads as a broken page rather than as honest stock. */
  return c.sort((a, b) => (b.photos?.length ? 1 : 0) - (a.photos?.length ? 1 : 0));
}

/* ── Pieces ──────────────────────────────────────────────────── */

const sectionHead = (k, t, l) => `<div class="sec-head"><p class="kicker">${k}</p>
  <h2>${t}</h2>${l ? `<p class="lede">${l}</p>` : ''}</div>`;

function cardVisual(car) {
  const p = car.photos?.[0];
  const n = car.photos?.length ?? 0;
  /* No photograph is a state, not an accident, so it is drawn as one:
     the make, and a line saying the picture is coming. A grey slab with
     nothing in it looks like a page that failed to load. */
  const inner = p
    ? `<img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy" decoding="async">`
    : `<span class="cv-make">${esc(car.make)}</span>
       <span class="cv-wait">${ico('camera')}Photographs on the way</span>`;
  return `<div class="card-visual${p ? '' : ' empty-shot'}">
    <span class="badge ${car.status}">${esc(labelOf(STATUSES, car.status))}</span>
    <button type="button" class="save${saved().includes(car.id) ? ' on' : ''}"
      data-save="${car.id}" aria-pressed="${saved().includes(car.id)}">
      ${ico('star')}<span class="sr">Save the ${esc(carName(car))}</span></button>
    ${n > 1 ? `<span class="shots">${ico('camera')}${n}</span>` : ''}
    ${inner}
  </div>`;
}

const priceBlock = (car) => car.price == null
  ? '<span class="price ask">Price on request</span>'
  : `<span class="price">${money(car.price)}</span><span class="price-note">to your doorstep</span>`;

const cardOf = (car) => `<article class="card">
  ${cardVisual(car)}
  <div class="card-body">
    <div class="card-top"><h3>${esc(car.make)} ${esc(car.model)}</h3>
      ${car.year ? `<span class="card-year">${car.year}</span>` : ''}</div>
    <p class="card-facts">${esc(labelOf(CONDITIONS, car.condition))}
      <span>${esc(car.body)}</span>
      <span>${esc(originOf(car.origin)?.name ?? 'Market to confirm')}</span></p>
    <p class="card-blurb">${esc(car.blurb)}</p>
    <div class="price-row">${priceBlock(car)}</div>
    <div class="card-actions">
      <a class="btn btn-dark btn-sm" href="#/car/${esc(car.id)}">See the details</a>
      ${wa('', `Hi Still Autos, is the ${carName(car)} still available?`, 'btn btn-wa btn-sm')
        .replace('</a>', `<span class="sr">Ask about the ${esc(carName(car))}</span></a>`)}
    </div>
  </div></article>`;

/* Unfiltered, the catalogue answers the buyer's first question before
   they ask it: can I see this today, or is it still on a ship? Two
   groups, no car in both, nothing repeated to pad the page. Filtered,
   it collapses to a single list, because the heading would then be
   describing a selection the buyer already made. */
const SHELVES = [
  { id: 'instock', head: 'In the showroom',
    sub: 'On the floor at Lekki. Come and see it today.' },
  { id: 'coming', head: 'Arriving and to order',
    sub: 'On a ship, or sourced to order from one of our six markets.' },
];

function shelves(found, s) {
  const grouped = !s.status && !s.q && !s.make && !s.body && !s.condition && !s.max;
  if (!grouped) return `<div class="stock">${found.map(cardOf).join('')}</div>`;
  return SHELVES.map((sh) => {
    const list = found.filter((c) => (sh.id === 'instock'
      ? c.status === 'instock' : c.status !== 'instock'));
    if (!list.length) return '';
    const to = sh.id === 'instock' ? '#/?status=instock' : '#/?status=transit';
    return `<section class="shelf">
      <div class="shelf-head">
        <div><h2>${esc(sh.head)}</h2><p class="shelf-sub">${esc(sh.sub)}</p></div>
        <a class="shelf-all" href="${to}">${list.length} vehicle${list.length === 1 ? '' : 's'}
          ${ico('arrow')}</a>
      </div>
      <div class="stock">${list.map(cardOf).join('')}</div>
    </section>`;
  }).join('');
}

/* ── Stock ───────────────────────────────────────────────────── */

function viewStock() {
  const s = readState();
  const makes = [...new Set(STOCK.map((c) => c.make))].sort();
  const found = sortCars(STOCK.filter((c) => matches(c, s)), s.sort);
  const count = (fn) => STOCK.filter(fn).length;
  const chip = (k, v, l, n) => `<button type="button" class="chip${s[k] === v ? ' on' : ''}"
    data-f="${k}" data-v="${esc(v)}">${esc(l)}${n != null ? `<span class="c">${n}</span>` : ''}</button>`;

  /* The hero shows a car the business actually has, with its real
     price, and the photograph is a link to that car. A dealership
     hero with no vehicle in it is a brochure cover. */
  const star = STOCK.find((c) => c.photos?.length && c.price != null && c.status === 'instock')
    ?? STOCK.find((c) => c.photos?.length);

  const rail = (label, chips) => `<div class="frail">
    <span class="flabel">${label}</span><div class="fchips">${chips}</div></div>`;

  /* Uber opens with the ride request itself: a pill that sets the
     mode, two stacked fields joined down the side, a solid button and
     a plain underlined link beside it. Same mechanics here, the pill
     sets the condition, the fields set make and budget, and pressing
     it lands you in the filtered catalogue. */
  const finder = `<form class="finder" id="finder">
    <label class="fpill">${ico('car')}
      <select id="f-cond" aria-label="Condition">
        <option value="">New or foreign used</option>
        ${CONDITIONS.map((c) => `<option value="${c.id}"${s.condition === c.id ? ' selected' : ''}>${esc(c.label)}</option>`).join('')}
      </select></label>
    <div class="fstack">
      <label class="ff"><span class="ff-dot"></span>
        <select id="f-make" aria-label="Make"><option value="">Any make</option>
          ${makes.map((m) => `<option value="${esc(m)}"${s.make === m ? ' selected' : ''}>${esc(m)}</option>`).join('')}
        </select></label>
      <label class="ff"><span class="ff-sq"></span>
        <select id="f-max" aria-label="Budget to your doorstep"><option value="">Any budget, to your doorstep</option>
          ${BUDGETS.map((b) => `<option value="${b.v}"${s.max === String(b.v) ? ' selected' : ''}>${esc(b.l)}</option>`).join('')}
        </select></label>
    </div>
    <div class="finder-go">
      <button type="submit" class="btn btn-dark">See the vehicles</button>
      <a class="textlink" href="#/sourcing">Or tell us what to source</a>
    </div>
  </form>`;

  /* Four real vehicles rather than one, because a dealership's hero is
     a shop window. Each is a link to that car, and each carries its
     own price so the window is not decoration. */
  const mosaic = STOCK.filter((c) => c.photos?.length).slice(0, 4);

  return `
  <section class="hero"><div class="shell hero-in">
    <div class="hero-copy">
      <p class="hero-where">${ico('pin')}${esc(BIZ.address)}
        <a href="${esc(BIZ.maps)}" target="_blank" rel="noopener">Get directions</a></p>
      <h1>Driven by excellence. <em>Defined by trust.</em></h1>
      <p class="hero-lede">Brand new and foreign-used vehicles, quoted to your
        doorstep with the duty and the clearing already inside the number.</p>
      ${finder}
    </div>
    ${mosaic.length ? `<div class="mosaic">${mosaic.map((c) => `
      <a class="mo" href="#/car/${esc(c.id)}">
        <img src="${esc(c.photos[0].src)}" alt="${esc(c.photos[0].alt)}" decoding="async">
        <span class="mo-cap"><b>${esc(c.make)} ${esc(c.model)}</b>
          <i>${c.price == null ? 'Price on request' : money(c.price)}</i></span>
      </a>`).join('')}</div>` : ''}
  </div></section>

  <div class="trust"><div class="shell trust-in">
    <span><b>${STOCK.length}</b> vehicles on the floor</span>
    <span><b>${BIZ.origins.length}</b> source markets</span>
    <span><b>${esc(BIZ.followers)}</b> following on Instagram</span>
    <span><b>Doorstep</b> pricing, duty cleared</span>
    <span class="flags">${BIZ.origins.map((o) => `<i title="${esc(o.name)}">${o.flag}</i>`).join('')}</span>
  </div></div>

  <div class="filterbar" id="stock"><div class="shell filter-row">
    <label class="search">${ico('search')}
      <input id="q" value="${esc(s.q)}" placeholder="Search make, model, anything"
        autocomplete="off" aria-label="Search the stock"></label>
    <select class="sort" id="sort" aria-label="Sort">
      <option value="new"${s.sort === 'new' ? ' selected' : ''}>Photographed first</option>
      <option value="low"${s.sort === 'low' ? ' selected' : ''}>Price: low to high</option>
      <option value="high"${s.sort === 'high' ? ' selected' : ''}>Price: high to low</option>
      <option value="year"${s.sort === 'year' ? ' selected' : ''}>Newest year</option>
    </select>
    <p class="filter-meta"><b id="count">${found.length}</b> of ${STOCK.length}
      ${Object.entries(s).some(([k, v]) => v && v !== DEFAULTS[k])
        ? '<button type="button" class="clear" id="clear">Clear filters</button>' : ''}</p>
  </div></div>

  <div class="shell filters">
    ${rail('Make', makes.map((m) => chip('make', m, m, count((c) => c.make === m))).join(''))}
    ${rail('Condition', CONDITIONS.map((c) => chip('condition', c.id, c.label, count((x) => x.condition === c.id))).join(''))}
    ${rail('Availability', STATUSES.map((x) => chip('status', x.id, x.label, count((c) => c.status === x.id))).join(''))}
    ${rail('Body', BODIES.filter((b) => STOCK.some((c) => c.body === b))
      .map((b) => chip('body', b, b, count((c) => c.body === b))).join(''))}
  </div>

  <section class="shell" style="padding:26px 0 var(--band)" id="grid">
    ${found.length ? shelves(found, s) : `<div class="stock"><div class="empty">
        <h3>Nothing matches that yet.</h3>
        <p>Stock turns over every week, and much of what we sell is sourced to order.
        Tell us the vehicle you want and we will find it.</p>
        <a class="btn btn-gold" href="#/sourcing">Source it instead</a></div></div>`}
    ${PRICE_GAPS.length ? `<p class="note"><b>Prices still to be set:</b>
      ${PRICE_GAPS.map(esc).join('; ')}. Those vehicles say “price on request” rather
      than carrying a figure nobody has agreed.</p>` : ''}
    ${PHOTO_GAPS.length ? `<p class="note"><b>Still to be photographed:</b>
      ${PHOTO_GAPS.map(esc).join('; ')}.</p>` : ''}
  </section>

  <section class="band-tight shell"><div class="black-band">
    <p class="kicker">What the price means</p>
    <h2>To your doorstep.</h2>
    <p class="lede">A quote that leaves out clearing is not a quote. Ours does not.</p>
    <div class="two" style="margin-top:28px">
      <div class="inc yes"><h4>In the price</h4><ul>${
        DOORSTEP.included.map((x) => `<li>${ico('check')}${esc(x)}</li>`).join('')}</ul></div>
      <div class="inc no"><h4>Not in the price</h4><ul>${
        DOORSTEP.excluded.map((x) => `<li>${ico('minus')}${esc(x)}</li>`).join('')}</ul></div>
    </div>
  </div></section>

  <section class="band-soft" id="why"><div class="shell">
    ${sectionHead('Why Still Autos', 'The difference is in the experience.')}
    <div class="g3">${WHY.map((w) => `<div class="tile"><h3>${esc(w.t)}</h3>
      <p>${esc(w.b)}</p></div>`).join('')}</div>
  </div></section>

  <section class="band-tight shell" id="journey">
    ${sectionHead('The experience', 'From discovery to ownership.',
      'Seven steps, and we tell you where you are at each one.')}
    <div class="journey">${JOURNEY.map((j) => `<div class="step">
      <span class="step-n">${j.n}</span><h3>${esc(j.t)}</h3><p>${esc(j.b)}</p></div>`).join('')}</div>
  </section>

  <section class="band-soft" id="social"><div class="shell">
    ${sectionHead('On Instagram', 'Where the business actually lives.')}
    <div class="social">
      <div class="ig-card">
        <p class="ig-handle">@${esc(INSTAGRAM.handle)}${INSTAGRAM.verified
          ? `<span class="tick" title="Verified">${ico('check')}</span>` : ''}</p>
        <p class="ig-name">${esc(INSTAGRAM.name)}</p>
        <ul class="ig-stats">${INSTAGRAM.stats.map((x) =>
          `<li><b>${esc(x.n)}</b> ${esc(x.l)}</li>`).join('')}</ul>
        <p class="ig-bio">${esc(INSTAGRAM.bio)}</p>
        <a class="btn btn-dark" target="_blank" rel="noopener"
          href="https://instagram.com/${esc(INSTAGRAM.handle)}">${ico('ig')}Follow on Instagram</a>
        <ul class="ig-tags">${INSTAGRAM.highlights.map((h) =>
          `<li>${esc(h)}</li>`).join('')}</ul>
      </div>
      <div class="ig-posts">
        <p class="ig-lead">Pinned to the top of their own grid</p>
        ${INSTAGRAM.pinned.map((p) => `<a class="ig-post" target="_blank" rel="noopener"
          href="${esc(p.url)}">
          <span class="ig-kind">${ico('play')}${esc(p.kind)}</span>
          <span class="ig-cap">${esc(p.caption)}</span>
          <span class="ig-go">${ico('arrow')}</span></a>`).join('')}
        <p class="ig-note">Read from the page on ${esc(INSTAGRAM.read)}.
          This is a selection, not a live feed: a live one needs Instagram API
          credentials the business has not issued, and a page that fakes a feed
          with stale posts is worse than one that says what it is.</p>
      </div>
    </div>
  </div></section>

  <section class="band-tight shell" id="society"><div class="black-band two-up">
    <div>
      <p class="kicker">${esc(SOCIETY.name)}</p>
      <h2>${esc(SOCIETY.standfirst)}</h2>
      <p class="lede">${esc(SOCIETY.body)}</p>
      <p class="pending-line">${ico('info')}${esc(SOCIETY.status)}</p>
      ${wa('Register your interest',
        'Hi Still Autos, I would like to register my interest in Still Society.',
        'btn btn-gold')}
    </div>
    <ul class="society">${SOCIETY.items.map((i) => `<li>${ico('check')}${esc(i)}</li>`).join('')}</ul>
  </div></section>

  <section class="band shell" id="faq">
    ${sectionHead('Questions', 'Before you buy.')}
    <div class="faq">${FAQ.map((f, n) => `<div class="faq-item">
      <h3><button type="button" class="faq-q" aria-expanded="false" aria-controls="fa-${n}">
        ${esc(f.q)}${ico('plus')}</button></h3>
      <div class="faq-a" id="fa-${n}" hidden>${esc(f.a)}</div></div>`).join('')}</div>
  </section>`;
}

/* ── One car ─────────────────────────────────────────────────── */

function viewCar(id) {
  const car = STOCK.find((c) => c.id === id);
  if (!car) return `<section class="band shell"><div class="empty">
    <h3>That vehicle has gone.</h3><p>It has either sold or come off the list.
    The rest of the stock is one tap away.</p>
    <a class="btn btn-gold" href="#/">Back to the collection</a></div></section>`;

  const o = originOf(car.origin);
  const msg = `Hi Still Autos, I'm interested in the ${carName(car)}`
    + (car.price ? ` listed at ${money(car.price)} to the doorstep.` : '. Could you send the price?')
    + ' Is it still available?';
  const related = STOCK.filter((c) => c.id !== car.id
    && (c.make === car.make || c.body === car.body)).slice(0, 3);

  const gallery = car.photos?.length
    ? `<div class="gallery">
        <figure class="shot main" id="shot-main">
          <img src="${esc(car.photos[0].src)}" alt="${esc(car.photos[0].alt)}" decoding="async"></figure>
        ${car.photos.length > 1 ? `<div class="thumbs">${car.photos.map((p, i) =>
          `<button type="button" class="thumb${i === 0 ? ' on' : ''}" data-shot="${esc(p.src)}"
            data-alt="${esc(p.alt)}"><img src="${esc(p.src)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
      </div>`
    : `<div class="detail-visual"><span class="cv-make">${esc(car.make)}</span></div>`;

  return `<section class="detail-hero"><div class="shell">
    <a class="back" href="#/">${ico('arrow')}All vehicles</a>
    <div class="detail-grid">
      ${gallery}
      <div>
        <span class="badge ${car.status}" style="position:static;display:inline-block">${
          esc(labelOf(STATUSES, car.status))}</span>
        <h1 style="margin-top:14px">${esc(car.make)} ${esc(car.model)}</h1>
        ${car.price == null ? '<p class="detail-price ask">Price on request</p>'
          : `<p class="detail-price">${money(car.price)}</p>
             <p class="price-note">${full(car.price)} · to your doorstep</p>`}
        <p class="lede" style="margin-top:14px;color:var(--on-black-2)">${esc(car.blurb)}</p>
        <div class="hero-cta">
          ${wa('Ask about this vehicle', msg)}
          <button type="button" class="btn btn-on-black" data-save="${esc(car.id)}">
            ${ico('star')}${saved().includes(car.id) ? 'Saved' : 'Save it'}</button>
        </div>
        ${wa('Book a viewing',
          `Hi Still Autos, I'd like to book a viewing of the ${carName(car)} at ${BIZ.address}. When are you open?`,
          'btn btn-on-black btn-sm viewing')}
      </div>
    </div>
  </div></section>

  <section class="band-tight shell"><div class="two">
    <div>
      <h2>The detail</h2>
      <ul class="spec">
        <li><span class="k">Make</span><span class="v">${esc(car.make)}</span></li>
        <li><span class="k">Model</span><span class="v">${esc(car.model)}</span></li>
        ${car.year ? `<li><span class="k">Year</span><span class="v">${car.year}</span></li>` : ''}
        <li><span class="k">Body</span><span class="v">${esc(car.body)}</span></li>
        <li><span class="k">Condition</span><span class="v">${esc(labelOf(CONDITIONS, car.condition))}</span></li>
        <li><span class="k">Market</span><span class="v">${o?.flag ?? ''} ${esc(o?.name ?? '')}</span></li>
        <li><span class="k">Availability</span><span class="v">${esc(labelOf(STATUSES, car.status))}</span></li>
        ${car.tags?.length ? `<li><span class="k">Notes</span><span class="v">${car.tags.map(esc).join(' · ')}</span></li>` : ''}
      </ul>
      <p class="note">${esc(STATUSES.find((x) => x.id === car.status)?.note ?? '')}</p>
    </div>
    <div>
      <h2>What you pay</h2>
      <ul class="spec">
        ${DOORSTEP.included.map((x) => `<li><span class="k">${esc(x)}</span><span class="v">Included</span></li>`).join('')}
        ${DOORSTEP.excluded.map((x) => `<li><span class="k">${esc(x)}</span><span class="v muted">Not included</span></li>`).join('')}
      </ul>
      <p class="note"><b>No second invoice.</b> What we quote is what the vehicle
        costs at your gate. If anything would change that, you hear it before you pay.</p>
    </div>
  </div></section>

  <section class="band-tight shell"><div class="black-band">
    <p class="kicker">Without being asked</p>
    <h2>What we tell you, unprompted.</h2>
    <ul class="society" style="margin-top:22px">${
      DISCLOSURES.map((d) => `<li>${ico('check')}${esc(d)}</li>`).join('')}</ul>
  </div></section>

  ${related.length ? `<section class="band-tight shell">
    ${sectionHead('Also on the floor', 'Vehicles you could see the same day.')}
    <div class="stock">${related.map(cardOf).join('')}</div></section>` : ''}`;
}

/* ── Forms ───────────────────────────────────────────────────── */

const field = (id, label, input) => `<label class="field"><span>${label}</span>${input}</label>`;

function viewSourcing() {
  const makes = [...new Set(STOCK.map((c) => c.make))].sort();
  return `<section class="detail-hero"><div class="shell">
    <a class="back" href="#/">${ico('arrow')}All vehicles</a>
    <p class="kicker">Vehicle sourcing</p>
    <h1>Tell us the vehicle. <em>We find it.</em></h1>
    <p class="hero-lede">Much of what we sell never appears on a page. It is sourced to
      order from China, the United States, the UAE or Canada. Fill this in and it becomes
      one WhatsApp message with everything we need to quote.</p>
  </div></section>

  <section class="band shell"><div class="two">
    <form class="form-grid" id="sourceform">
      <div class="form-grid two-up">
        ${field('s-make', 'Make', '<input id="s-make" list="makes" placeholder="Toyota, Mercedes-Benz, anything" required>')}
        ${field('s-model', 'Model', '<input id="s-model" placeholder="Land Cruiser, GLE, CS75 Plus">')}
      </div>
      <datalist id="makes">${makes.map((m) => `<option value="${esc(m)}">`).join('')}</datalist>
      <div class="form-grid two-up">
        ${field('s-year', 'Year, or from', '<input id="s-year" inputmode="numeric" placeholder="2022 or newer">')}
        ${field('s-cond', 'Condition', `<select id="s-cond">${CONDITIONS.map((c) =>
          `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select>`)}
      </div>
      <div class="form-grid two-up">
        ${field('s-budget', 'Budget to your doorstep', '<input id="s-budget" inputmode="numeric" placeholder="e.g. 35000000">')}
        ${field('s-origin', 'Preferred market', `<select id="s-origin"><option value="">No preference</option>
          ${BIZ.origins.map((o) => `<option value="${o.code}">${o.flag} ${esc(o.name)}</option>`).join('')}</select>`)}
      </div>
      ${field('s-note', 'Anything else', '<textarea id="s-note" placeholder="Colour, trim, when you need it, whether you want photographs first"></textarea>')}
      <div class="note" id="s-preview">Your message will appear here as you type.</div>
      <a class="btn btn-wa" id="s-send" href="#" target="_blank" rel="noopener">
        ${ico('wa')}Send the request on WhatsApp</a>
    </form>
    <div>
      <h2>How sourcing works</h2>
      <ol class="numbered">${SERVICES.find((x) => x.id === 'sourcing').points
        .map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
      <p class="note">We give you a date range when we quote rather than a delivery
        promise we cannot keep. Shipping windows move; we would rather say so.</p>
    </div>
  </div></section>`;
}

function viewSell() {
  return `<section class="detail-hero"><div class="shell">
    <a class="back" href="#/">${ico('arrow')}All vehicles</a>
    <p class="kicker">Trade-in &amp; upgrade</p>
    <h1>Your next vehicle may start with <em>the one you have.</em></h1>
    <p class="hero-lede">Send us the details and photographs of your current car and we
      come back with a figure and what it would offset against.</p>
  </div></section>

  <section class="band shell"><div class="two">
    <form class="form-grid" id="sellform">
      <div class="form-grid two-up">
        ${field('t-make', 'Make', '<input id="t-make" placeholder="Toyota" required>')}
        ${field('t-model', 'Model', '<input id="t-model" placeholder="Camry">')}
      </div>
      <div class="form-grid two-up">
        ${field('t-year', 'Year', '<input id="t-year" inputmode="numeric" placeholder="2018">')}
        ${field('t-mileage', 'Mileage', '<input id="t-mileage" inputmode="numeric" placeholder="km or miles">')}
      </div>
      <div class="form-grid two-up">
        ${field('t-cond', 'Condition', `<select id="t-cond">
          <option>Excellent</option><option>Good</option><option>Fair</option>
          <option>Needs work</option></select>`)}
        ${field('t-want', 'What you want instead', '<input id="t-want" placeholder="A vehicle from your stock, or something sourced">')}
      </div>
      ${field('t-note', 'Anything we should know', '<textarea id="t-note" placeholder="Accident history, outstanding finance, service records, anything visible"></textarea>')}
      <div class="note" id="t-preview">Your message will appear here as you type.</div>
      <a class="btn btn-wa" id="t-send" href="#" target="_blank" rel="noopener">
        ${ico('wa')}Send the trade-in details</a>
      <p class="muted" style="font-size:13.5px">Send photographs in the same chat:
        front, rear, both sides, the interior and the odometer. A valuation without
        photographs is a guess, and we would rather not guess at your expense.</p>
    </form>
    <div>
      <h2>What we look at</h2>
      <ul class="spec">
        <li><span class="k">Condition</span><span class="v">Inside and out</span></li>
        <li><span class="k">Specification</span><span class="v">Trim and options</span></li>
        <li><span class="k">Mileage</span><span class="v">Verified where possible</span></li>
        <li><span class="k">History</span><span class="v">Service and accident</span></li>
        <li><span class="k">Market</span><span class="v">What it is worth today</span></li>
      </ul>
      <p class="note">A trade-in figure is an offer, not a valuation service. If you are
        only after a price to sell privately, we will tell you that is what we have given you.</p>
    </div>
  </div></section>`;
}

function viewServices() {
  return `<section class="detail-hero"><div class="shell">
    <a class="back" href="#/">${ico('arrow')}All vehicles</a>
    <p class="kicker">Our services</p>
    <h1>Everything you need for <em>your next journey.</em></h1>
    <p class="hero-lede">Automotive solutions designed to make finding, acquiring and
      owning a vehicle easier.</p>
  </div></section>

  <section class="band-soft"><div class="shell">
    <div class="g2">${SERVICES.map((s) => `<article class="service" id="svc-${s.id}">
      ${ico(s.icon, 'svc-ico')}
      <h3>${esc(s.name)}</h3>
      <p class="svc-short">${esc(s.short)}</p>
      <p>${esc(s.body)}</p>
      <ul class="ticks">${s.points.map((p) => `<li>${ico('check')}${esc(p)}</li>`).join('')}</ul>
      ${wa('Ask about this', `Hi Still Autos, I'd like to ask about ${s.name.toLowerCase()}.`,
        'btn btn-dark btn-sm')}
    </article>`).join('')}</div>
  </div></section>`;
}

function viewAbout() {
  return `<section class="detail-hero"><div class="shell">
    <a class="back" href="#/">${ico('arrow')}All vehicles</a>
    <p class="kicker">About Still Autos</p>
    <h1>A premium automotive experience <em>built around you.</em></h1>
    <p class="hero-lede">We bring together automotive expertise, carefully considered
      vehicle selections, personalised service and a commitment to transparency.</p>
  </div></section>

  <section class="band shell founder-row">
    <figure class="shot portrait">
      <img src="${esc(FOUNDER.portrait.src)}" alt="${esc(FOUNDER.portrait.alt)}" decoding="async">
    </figure>
    <div>
      <p class="kicker">The founder</p>
      <h2>${esc(FOUNDER.name)}</h2>
      <p class="muted role">${esc(FOUNDER.role)}</p>
      ${FOUNDER.body.map((p) => `<p class="founder-p">${esc(p)}</p>`).join('')}
      <blockquote class="quote">${esc(FOUNDER.quote)}</blockquote>
    </div>
  </section>

  <section class="band-tight shell"><div class="two">
    <div><h2>Our mission</h2><p class="lede">To deliver exceptional automotive experiences
      by connecting customers with quality vehicles, dependable service and a seamless
      journey from discovery to ownership.</p></div>
    <div><h2>Our vision</h2><p class="lede">To become one of the most trusted and admired
      automotive brands, recognised for the quality of our vehicles, the integrity of
      our business and the excellence of our customer experience.</p></div>
  </div></section>

  <section class="band-tight shell"><div class="black-band">
    <p class="kicker">Our philosophy</p>
    <h2>The vehicle is important. The experience is everything.</h2>
    <ul class="society" style="margin-top:22px">
      <li>${ico('check')}Customers deserve clear and honest information.</li>
      <li>${ico('check')}Quality should show in every part of the experience.</li>
      <li>${ico('check')}Every customer deserves personal attention.</li>
      <li>${ico('check')}Convenience should never cost transparency.</li>
      <li>${ico('check')}Relationships are worth more than transactions.</li>
      <li>${ico('check')}Excellence is a pursuit, not a destination.</li>
    </ul>
  </div></section>

  <section class="band-tight shell"><div class="two">
    <div>
      <h2>Find us</h2>
      <ul class="spec">
        <li><span class="k">Showroom</span><span class="v">${esc(BIZ.address)}</span></li>
        <li><span class="k">WhatsApp</span><span class="v">${esc(BIZ.phoneDisplay)}</span></li>
        <li><span class="k">Instagram</span><span class="v">@${esc(BIZ.instagram)}</span></li>
      </ul>
      <div class="hero-cta">
        ${wa('Message us', 'Hi Still Autos,')}
        <a class="btn btn-ghost" target="_blank" rel="noopener"
          href="https://instagram.com/${esc(BIZ.instagram)}">${ico('ig')}@${esc(BIZ.instagram)}</a>
      </div>
    </div>
    <div>
      <h2>Markets we buy in</h2>
      <ul class="spec">${BIZ.origins.map((o) =>
        `<li><span class="k">${o.flag} ${esc(o.name)}</span><span class="v">Sourcing</span></li>`).join('')}</ul>
    </div>
  </div></section>`;
}

function viewSaved() {
  const list = STOCK.filter((c) => saved().includes(c.id));
  if (!list.length) return `<section class="band shell"><div class="empty">
    <h3>Nothing saved yet.</h3><p>Tap the star on any vehicle and it lands here,
    where you can put them side by side before you decide.</p>
    <a class="btn btn-gold" href="#/">Browse the collection</a></div></section>`;
  const row = (l, fn) => `<tr><td>${esc(l)}</td>${list.map((c) => `<td>${fn(c)}</td>`).join('')}</tr>`;
  return `<section class="band-tight shell">
    ${sectionHead('Saved', `${list.length} vehicle${list.length === 1 ? '' : 's'}, side by side.`)}
    <div class="compare-wrap"><table class="compare">
      <thead><tr><th></th>${list.map((c) => `<th>${esc(carName(c))}</th>`).join('')}</tr></thead>
      <tbody>
        ${row('Price to doorstep', (c) => c.price == null ? '<span class="muted">On request</span>' : `<b>${money(c.price)}</b>`)}
        ${row('Condition', (c) => esc(labelOf(CONDITIONS, c.condition)))}
        ${row('Availability', (c) => esc(labelOf(STATUSES, c.status)))}
        ${row('Body', (c) => esc(c.body))}
        ${row('Market', (c) => `${originOf(c.origin)?.flag ?? ''} ${esc(originOf(c.origin)?.name ?? '')}`)}
        ${row('', (c) => `<a class="btn btn-dark btn-sm" href="#/car/${esc(c.id)}">Open</a>`)}
      </tbody></table></div>
    <div class="hero-cta">
      ${wa('Ask about these', 'Hi Still Autos, I am comparing these: '
        + list.map(carName).join(', ') + '. What is still available?')}
      <button type="button" class="btn btn-ghost" id="clearsaved">Clear the list</button>
    </div></section>`;
}

/* ── Chrome ──────────────────────────────────────────────────── */

function renderChrome() {
  const r = routeOf();
  const n = saved().length;
  $('#nav').innerHTML = [
    ['#/', 'Collection', r.name === 'stock'],
    ['#/sourcing', 'Sourcing', r.name === 'sourcing'],
    ['#/sell', 'Trade-in', r.name === 'sell'],
    ['#/services', 'Services', r.name === 'services'],
    ['#/about', 'About', r.name === 'about'],
    ['#social', 'Instagram', false],
    ['#faq', 'Questions', false],
  ].map(([h, l, on]) => `<a href="${h}"${on ? ' aria-current="page"' : ''}>${l}</a>`).join('');

  $('#shortlist').innerHTML = `<a class="icon-btn shortlist-btn" href="#/saved" aria-label="Saved vehicles">
    ${ico('star')}${n ? `<span class="n">${n}</span>` : ''}</a>`;

  $('#foot').innerHTML = `<div class="shell">
    <div class="foot-top">
      <div>
        <a class="brand" href="#/"><svg class="brand-mark" aria-hidden="true"><use href="#i-mark"/></svg>
          <span class="brand-name">Still <em>Autos</em></span></a>
        <p class="foot-blurb">${esc(BIZ.tagline)}<br>${esc(BIZ.sub)}</p>
      </div>
      <div class="foot-col"><h4>Buy</h4><ul>
        <li><a href="#/">All vehicles</a></li>
        <li><a href="#/?condition=new">Brand new</a></li>
        <li><a href="#/?condition=foreign">Foreign used</a></li>
        <li><a href="#/sourcing">Source a vehicle</a></li>
        <li><a href="#/sell">Trade in your car</a></li>
        <li><a href="#/saved">Saved vehicles</a></li>
      </ul></div>
      <div class="foot-col"><h4>Reach us</h4><ul>
        <li><a target="_blank" rel="noopener" href="${waLink('Hi Still Autos,')}">WhatsApp ${esc(BIZ.phoneDisplay)}</a></li>
        <li><a target="_blank" rel="noopener" href="https://instagram.com/${esc(BIZ.instagram)}">@${esc(BIZ.instagram)}</a></li>
        <li>${esc(BIZ.address)}</li>
      </ul></div>
    </div>
    <div class="foot-pills">
      <a class="sq" target="_blank" rel="noopener" href="https://instagram.com/${esc(BIZ.instagram)}"
        aria-label="Still Autos on Instagram">${ico('ig')}</a>
      <a class="sq" target="_blank" rel="noopener" href="${waLink('Hi Still Autos,')}"
        aria-label="Still Autos on WhatsApp">${ico('wa')}</a>
      <a class="pill" target="_blank" rel="noopener" href="${esc(BIZ.maps)}">${ico('pin')}Lekki, Lagos</a>
    </div>
    <div class="foot-bottom"><span>© ${new Date().getFullYear()} ${esc(BIZ.name)}.</span>
      <span>Prices quoted to your doorstep · duty and clearing included</span></div>
  </div>`;
}

/* ── Render ──────────────────────────────────────────────────── */

let lastRoute = null;
function render() {
  const r = routeOf();
  const stateOnly = r.name === 'stock' && lastRoute === 'stock';
  $('#main').innerHTML =
    r.name === 'car' ? viewCar(r.id)
      : r.name === 'sourcing' ? viewSourcing()
        : r.name === 'sell' ? viewSell()
          : r.name === 'services' ? viewServices()
            : r.name === 'about' ? viewAbout()
              : r.name === 'saved' ? viewSaved()
                : viewStock();
  lastRoute = r.name;
  renderChrome();
  wireFaq(); wireReveal(); wireForms(); wireGallery(); wireFinder();
  $('#wa-float').href = waLink('Hi Still Autos,');

  if (stateOnly) {
    const q = $('#q');
    if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  } else {
    const a = location.hash.replace(/^#/, '').split('?')[0];
    if (a && !a.startsWith('/')) document.getElementById(a)?.scrollIntoView();
    else window.scrollTo(0, 0);
  }
}

function wireFaq() {
  $$('.faq-q').forEach((b) => b.addEventListener('click', () => {
    const item = b.closest('.faq-item');
    const open = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', String(!open));
    item.classList.toggle('open', !open);
    item.querySelector('.faq-a').hidden = open;
  }));
}

/* The finder writes the same filter state the chips do, so the result
   is an ordinary shareable catalogue URL. */
function wireFinder() {
  const f = $('#finder');
  if (!f) return;
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    writeState({ make: $('#f-make').value, max: $('#f-max').value, condition: $('#f-cond').value });
    requestAnimationFrame(() => document.getElementById('stock')?.scrollIntoView());
  });
}

function wireGallery() {
  $$('.thumb').forEach((t) => t.addEventListener('click', () => {
    const img = $('#shot-main img');
    img.src = t.dataset.shot;
    img.alt = t.dataset.alt;
    $$('.thumb').forEach((x) => x.classList.toggle('on', x === t));
  }));
}

let revObs = null;
function wireReveal() {
  revObs?.disconnect();
  revObs = new IntersectionObserver((es, obs) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); obs.unobserve(e.target);
  }), { rootMargin: '0px 0px -6% 0px' });
  $$('.card, .step, .faq-item, .sec-head, .tile, .service').forEach((n, i) => {
    n.classList.add('rv');
    n.style.transitionDelay = Math.min(i % 3, 2) * 50 + 'ms';
    revObs.observe(n);
  });
}

/* Both forms behave the same way: every keystroke rebuilds the
   message and shows it, so nobody sends something they have not read. */
function wireForms() {
  const specs = [
    { form: '#sourceform', send: '#s-send', pre: '#s-preview',
      ids: ['s-make', 's-model', 's-year', 's-cond', 's-budget', 's-origin', 's-note'],
      build: (v) => {
        const o = BIZ.origins.find((x) => x.code === v['s-origin']);
        return ['Hi Still Autos, I would like to source a vehicle.', '',
          `Vehicle: ${[v['s-make'], v['s-model']].filter(Boolean).join(' ') || 'to be advised'}`,
          v['s-year'] ? `Year: ${v['s-year']}` : null,
          `Condition: ${labelOf(CONDITIONS, v['s-cond'])}`,
          v['s-budget'] ? `Budget to doorstep: ${full(v['s-budget'].replace(/\D/g, '') || 0)}` : null,
          o ? `Preferred market: ${o.name}` : null,
          v['s-note'] ? `Notes: ${v['s-note']}` : null,
          '', 'Could you quote me to my doorstep, with the shipping window?'].filter((x) => x !== null);
      } },
    { form: '#sellform', send: '#t-send', pre: '#t-preview',
      ids: ['t-make', 't-model', 't-year', 't-mileage', 't-cond', 't-want', 't-note'],
      build: (v) => ['Hi Still Autos, I would like to trade in my vehicle.', '',
        `Vehicle: ${[v['t-year'], v['t-make'], v['t-model']].filter(Boolean).join(' ') || 'to be advised'}`,
        v['t-mileage'] ? `Mileage: ${v['t-mileage']}` : null,
        `Condition: ${v['t-cond']}`,
        v['t-want'] ? `Looking to move to: ${v['t-want']}` : null,
        v['t-note'] ? `Notes: ${v['t-note']}` : null,
        '', 'I will send photographs in this chat. What can you offer?'].filter((x) => x !== null) },
  ];
  for (const s of specs) {
    const form = $(s.form);
    if (!form) continue;
    const build = () => {
      const v = Object.fromEntries(s.ids.map((i) => [i, $('#' + i)?.value?.trim() ?? '']));
      const text = s.build(v).join('\n');
      $(s.pre).textContent = text;
      $(s.send).href = waLink(text);
    };
    s.ids.forEach((i) => {
      $('#' + i)?.addEventListener('input', build);
      $('#' + i)?.addEventListener('change', build);
    });
    form.addEventListener('submit', (e) => e.preventDefault());
    build();
  }
}

/* ── Boot ────────────────────────────────────────────────────── */

render();
addEventListener('hashchange', render);

document.addEventListener('click', (e) => {
  const chip = e.target.closest('[data-f]');
  if (chip) { writeState({ [chip.dataset.f]: readState()[chip.dataset.f] === chip.dataset.v ? '' : chip.dataset.v }); return; }
  const sv = e.target.closest('[data-save]');
  if (sv) { toggleSave(sv.dataset.save); render(); return; }
  if (e.target.closest('#clear')) { location.hash = '/'; return; }
  if (e.target.closest('#clearsaved')) {
    try { localStorage.removeItem(SAVE_KEY); } catch { /* private window */ }
    render();
  }
});

let typing = null;
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') {
    clearTimeout(typing);
    typing = setTimeout(() => writeState({ q: e.target.value }), 220);
  }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'sort') writeState({ sort: e.target.value });
});

const root = document.documentElement;
$('#scheme').addEventListener('click', () => {
  const now = root.getAttribute('data-theme');
  const next = now === 'light' ? 'dark' : now === 'dark' ? null : 'light';
  if (next) root.setAttribute('data-theme', next); else root.removeAttribute('data-theme');
  try {
    if (next) localStorage.setItem('still.scheme', next); else localStorage.removeItem('still.scheme');
  } catch { /* private window */ }
});

const nav = $('#nav'), navBtn = $('#navtoggle');
navBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  navBtn.setAttribute('aria-expanded', String(open));
  navBtn.querySelector('.nt-open').hidden = open;
  navBtn.querySelector('.nt-close').hidden = !open;
});
nav.addEventListener('click', (e) => {
  if (e.target.closest('a') && nav.classList.contains('open')) navBtn.click();
});
addEventListener('scroll', () => $('#top').classList.toggle('stuck', scrollY > 6), { passive: true });
