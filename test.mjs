/* Still Autos, browser checks.
 *
 * This is a catalogue, so what matters is that the catalogue tells
 * the truth and that the controls over it actually work: a filter
 * that narrows, a link that restores what it narrowed to, a price
 * that came from the stock file, and a car with no price that never
 * shows one.
 *
 * Run:  node test.mjs
 */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = 'site';
const PORT = 5421;
const T = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };

const server = createServer(async (q, s) => {
  const rel = normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  const f = join(ROOT, rel === '/' ? 'index.html' : rel);
  try {
    const b = await readFile(f);
    s.writeHead(200, { 'content-type': T[extname(f)] ?? 'application/octet-stream' });
    s.end(b);
  } catch { s.writeHead(404); s.end('no'); }
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${PORT}`;

let pass = 0;
const fails = [];
const ok = (n, c, d = '') => { if (c) { pass++; return; } fails.push(d ? `${n}  →  ${d}` : n); console.log(`   FAIL  ${n}${d ? `\n         ${d}` : ''}`); };
const eq = (n, got, want) => ok(n, got === want, `got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);
const head = (t) => console.log(`\n── ${t} ${'─'.repeat(Math.max(0, 52 - t.length))}`);

const CONTRAST = `() => {
  const lum = (c) => { const [r,g,b] = c.map((v) => { v/=255; return v<=.03928?v/12.92:((v+.055)/1.055)**2.4; });
    return .2126*r + .7152*g + .0722*b; };
  const parse = (s) => { const m = (s||'').match(/rgba?\\(([^)]+)\\)/); if (!m) return null;
    const p = m[1].split(/[,/]/).map(parseFloat); return { c:[p[0],p[1],p[2]], a: p.length>3?p[3]:1 }; };
  const over = (f,b) => f.c.map((v,i) => v*f.a + b[i]*(1-f.a));
  const bgOf = (n) => { const st=[]; let e=n;
    while (e && e.nodeType===1) { st.push(e); e = e.parentElement; }
    let out=[255,255,255];
    for (const el of st.reverse()) { const s=getComputedStyle(el);
      if (s.backgroundImage && s.backgroundImage!=='none') return null;
      const b=parse(s.backgroundColor); if (b && b.a>0) out = over(b,out); }
    return out; };
  const bad=[];
  for (const el of document.querySelectorAll('a,button,h1,h2,h3,h4,p,li,span,label,td,th,b,small,figcaption')) {
    if (el.closest('[aria-hidden="true"]') || el.hasAttribute('hidden')) continue;
    if (![...el.childNodes].some((n) => n.nodeType===3 && n.textContent.trim())) continue;
    const r = el.getBoundingClientRect(); if (r.width<2||r.height<2) continue;
    const s = getComputedStyle(el); if (s.visibility==='hidden'||s.opacity==='0') continue;
    const fg = parse(s.color), bg = bgOf(el); if (!fg||!bg) continue;
    const f = over(fg,bg); const [l1,l2]=[lum(f),lum(bg)].sort((a,b)=>b-a);
    const ratio=(l1+.05)/(l2+.05); const size=parseFloat(s.fontSize);
    const large = size>=24 || (size>=18.66 && parseInt(s.fontWeight,10)>=700);
    if (ratio < (large?3:4.5)) bad.push(el.tagName.toLowerCase()+' "'+(el.textContent||'').trim().slice(0,24)+'" '+ratio.toFixed(2));
  }
  return bad;
}`;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1340, height: 950 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
page.on('requestfailed', (r) => errs.push('failed: ' + r.url()));

head('the catalogue loads');
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(350);
ok('nothing failed in the console', errs.length === 0, errs.slice(0, 2).join(' | '));

const DATA = await page.evaluate(async () => {
  const d = await import('./data.js');
  return {
    stock: d.STOCK.map((c) => ({ id: c.id, make: c.make, model: c.model, year: c.year,
      price: c.price, condition: c.condition, status: c.status, body: c.body,
      shots: c.photos?.length ?? 0 })),
    wa: d.BIZ.whatsapp, gaps: d.PRICE_GAPS.length,
    services: d.SERVICES.length, founder: d.FOUNDER.name, society: d.SOCIETY.status,
    ig: d.INSTAGRAM,
  };
});
eq('every car in the stock file has a card', await page.locator('.card').count(), DATA.stock.length);
ok('the count says so too',
  (await page.locator('#count').textContent()) === String(DATA.stock.length));

head('no figure appears that is not in the stock file');
/* A figure inside a control is a threshold the buyer is choosing
   between, not a claim about a car, so the budget brackets in the
   finder are excluded here and checked separately below. */
const shown = await page.evaluate(() => {
  const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; while ((n = w.nextNode())) {
    if (n.parentElement?.closest('option, optgroup')) continue;
    const m = (n.textContent || '').match(/₦\s?[\d,.]+m?/g); if (m) out.push(...m);
  }
  return out;
});
const allowed = new Set();
for (const c of DATA.stock) {
  if (c.price == null) continue;
  const m = c.price / 1e6;
  allowed.add('₦' + (Number.isInteger(m) ? m : m.toFixed(1)) + 'm');
  allowed.add('₦' + Number(c.price).toLocaleString('en-NG'));
}
const stray = [...new Set(shown)].filter((x) => !allowed.has(x));
eq('every naira figure traces to a car', stray.length, 0, stray.join(', '));
ok('and some are shown', shown.length >= 3, `${shown.length} figures`);

/* A car the dealer has not priced must never show a number, and the
   page must say which ones those are. */
for (const c of DATA.stock.filter((x) => x.price == null)) {
  const card = page.locator('.card', { hasText: `${c.make} ${c.model}` }).first();
  const txt = ((await card.textContent()) ?? '').replace(/\s+/g, ' ');
  ok(`${c.make} ${c.model}: says price on request, shows no figure`,
    /Price on request/i.test(txt) && !/₦/.test(txt), txt.slice(0, 70));
}
/* The brackets are allowed to carry a naira figure, but only the
   ones the code defines, not a number written into the markup. */
const brackets = await page.evaluate(async () => {
  const d = await import('./app.js').catch(() => null);
  return [...document.querySelectorAll('#f-max option')].map((o) => ({ v: o.value, t: o.textContent.trim() }));
});
ok('the budget brackets are round thresholds, not quoted prices',
  brackets.slice(1).every((b) => /^Up to ₦\d+m$/.test(b.t) && Number(b.v) > 0),
  brackets.map((b) => b.t).join(' | '));
ok('and choosing one really narrows the catalogue', await (async () => {
  await page.selectOption('#f-max', '25000000');
  await page.locator('#finder button[type="submit"]').click();
  await page.waitForTimeout(400);
  const n = await page.locator('.card').count();
  const url = await page.evaluate(() => location.href);
  await page.evaluate(() => { location.hash = '/'; });
  await page.waitForTimeout(350);
  return n > 0 && n < DATA.stock.length && /max=25000000/.test(url);
})());

ok('the page lists which prices are still to be set',
  /Prices still to be set/i.test((await page.locator('.note').first().textContent()) ?? ''));

head('the filters actually filter');
const nAll = await page.locator('.card').count();
await page.locator('.chip', { hasText: 'Changan' }).first().click();
await page.waitForTimeout(300);
const nChangan = await page.locator('.card').count();
ok('choosing a make narrows the list', nChangan > 0 && nChangan < nAll,
  `${nAll} → ${nChangan}`);
eq('and every remaining card is that make',
  await page.$$eval('.card h3', (e) => e.filter((h) => !/Changan/.test(h.textContent)).length), 0);
const urlNow = await page.evaluate(() => location.href);
ok('the filter is in the address bar', /make=Changan/.test(urlNow), urlNow.slice(-50));

/* The filtered view has to survive being sent to someone. */
const shareLink = await page.evaluate(() => location.href);
const other = await ctx.newPage();
await other.goto(shareLink, { waitUntil: 'networkidle' });
await other.waitForTimeout(400);
eq('and the link restores the same result for someone else',
  await other.locator('.card').count(), nChangan);
await other.close();

await page.locator('#clear').click();
await page.waitForTimeout(300);
eq('clearing brings everything back', await page.locator('.card').count(), nAll);

await page.fill('#q', 'cybertruck');
await page.waitForTimeout(500);
eq('search finds one car', await page.locator('.card').count(), 1);
await page.fill('#q', 'qqqqq');
await page.waitForTimeout(500);
eq('and a search with no answer shows none', await page.locator('.card').count(), 0);
ok('with a way out rather than a dead end',
  await page.locator('.empty a[href="#/sourcing"]').count() === 1);
await page.fill('#q', '');
await page.waitForTimeout(500);

await page.selectOption('#sort', 'low');
await page.waitForTimeout(350);
const order = await page.$$eval('.card .price', (els) => els.map((e) => e.textContent.trim()));
const nums = order.filter((t) => t.startsWith('₦'))
  .map((t) => parseFloat(t.replace(/[^\d.]/g, '')));
eq('sorting by price really sorts', JSON.stringify(nums), JSON.stringify([...nums].sort((a, b) => a - b)));
ok('and cars with no price are not dropped from the list',
  (await page.locator('.card').count()) === nAll, `${await page.locator('.card').count()} of ${nAll}`);

/* A budget filter must not hide a car whose price nobody has set -
   it might be inside the budget, and hiding it buries real stock. */
await page.evaluate(() => { location.hash = '/?max=20000000'; });
await page.waitForTimeout(400);
const underBudget = await page.$$eval('.card', (cs) => cs.map((c) => c.textContent));
ok('a budget filter keeps the unpriced cars visible',
  underBudget.some((t) => /Price on request/.test(t)), `${underBudget.length} cards`);
await page.evaluate(() => { location.hash = '/'; });
await page.waitForTimeout(350);

head('a car has a page of its own');
await page.locator('.card a[href^="#/car/"]').first().click();
await page.waitForTimeout(400);
ok('the detail page opens', (await page.locator('.detail-hero h1').count()) === 1);
ok('it says what the price covers',
  /Included/.test((await page.locator('.spec').last().textContent()) ?? ''));
const detailWa = await page.locator('a[href^="https://wa.me/"]').first().getAttribute('href');
const msg = decodeURIComponent((detailWa ?? '').split('text=')[1] ?? '');
ok('and its enquiry names the car', /interested in the/i.test(msg), msg.slice(0, 80));
await page.goto(BASE + '/#/car/not-a-real-car', { waitUntil: 'networkidle' });
await page.waitForTimeout(350);
ok('an unknown car says so instead of breaking',
  /gone|sold/i.test((await page.locator('.empty').textContent()) ?? ''));

head('saving and comparing');
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(350);
await page.locator('.save').nth(0).click();
await page.waitForTimeout(250);
await page.locator('.save').nth(1).click();
await page.waitForTimeout(250);
eq('the header counts what is saved',
  (await page.locator('.shortlist-btn .n').textContent())?.trim(), '2');
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(400);
eq('and remembers across a reload',
  (await page.locator('.shortlist-btn .n').textContent())?.trim(), '2');
await page.locator('.shortlist-btn').click();
await page.waitForTimeout(400);
eq('the comparison shows both', await page.locator('.compare thead th').count(), 3);
ok('with a price row', /doorstep/i.test((await page.locator('.compare').textContent()) ?? ''));
await page.locator('#clearsaved').click();
await page.waitForTimeout(350);
ok('and the list can be emptied', (await page.locator('.empty').count()) === 1);

head('the sourcing request builds a real message');
await page.goto(BASE + '/#/sourcing', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.fill('#s-make', 'Toyota');
await page.fill('#s-model', 'Land Cruiser');
await page.fill('#s-year', '2023');
await page.fill('#s-budget', '85000000');
await page.selectOption('#s-origin', 'AE');
await page.selectOption('#s-cond', 'new');
await page.fill('#s-note', 'White, cream interior.');
await page.waitForTimeout(350);
const pre = decodeURIComponent(((await page.locator('#s-send').getAttribute('href')) ?? '').split('text=')[1] ?? '');
for (const [what, needle] of [
  ['the car', 'Toyota Land Cruiser'], ['the year', '2023'],
  ['the budget, written out in full', '₦85,000,000'],
  ['the market', 'UAE'], ['the condition', 'Brand new'], ['the notes', 'cream interior'],
]) ok(`the message carries ${what}`, pre.includes(needle), pre.slice(0, 120));
ok('and it is previewed on screen before sending',
  ((await page.locator('#s-preview').textContent()) ?? '').includes('Land Cruiser'));

head('the trade-in builds one too');
await page.goto(BASE + '/#/sell', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.fill('#t-make', 'Toyota');
await page.fill('#t-model', 'Camry');
await page.fill('#t-year', '2018');
await page.fill('#t-mileage', '96000');
await page.fill('#t-want', 'Something from your stock');
await page.waitForTimeout(350);
const tin = decodeURIComponent(((await page.locator('#t-send').getAttribute('href')) ?? '').split('text=')[1] ?? '');
for (const [what, needle] of [
  ['the car', '2018 Toyota Camry'], ['the mileage', '96000'],
  ['what they want instead', 'Something from your stock'],
]) ok(`the trade-in message carries ${what}`, tin.includes(needle), tin.slice(0, 120));
ok('and it asks for photographs rather than quoting blind',
  /photograph/i.test(tin) && /photograph/i.test((await page.locator('#sellform').textContent()) ?? ''));

head('the photographs are real and they load');
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
const cardShots = await page.$$eval('.card-visual img',
  (els) => els.map((i) => ({ w: i.naturalWidth, src: i.getAttribute('src') })));
const withShots = DATA.stock.filter((c) => c.shots > 0).length;
eq('every photographed car shows its photograph on the card', cardShots.length, withShots);
eq('and none of them is broken', cardShots.filter((i) => i.w === 0).length, 0,
  cardShots.filter((i) => i.w === 0).map((i) => i.src).join(', '));
ok('the page names the cars still to be photographed',
  (await page.locator('.note').allTextContents()).some((t) => /to be photographed/i.test(t)));

/* The car with the most photographs is the one to test the gallery on. */
const many = DATA.stock.filter((c) => c.shots > 1).sort((a, b) => b.shots - a.shots)[0];
ok('at least one car has a gallery', !!many, 'no car has more than one photograph');
if (many) {
  await page.goto(BASE + '/#/car/' + many.id, { waitUntil: 'networkidle' });
  await page.waitForTimeout(450);
  eq(`the ${many.make} ${many.model} shows every photograph as a thumbnail`,
    await page.locator('.thumb').count(), many.shots);
  const first = await page.locator('#shot-main img').getAttribute('src');
  await page.locator('.thumb').nth(1).click();
  await page.waitForTimeout(250);
  const second = await page.locator('#shot-main img').getAttribute('src');
  ok('and choosing one changes the big picture', first !== second, `${first} → ${second}`);
  eq('with the chosen thumbnail marked', await page.locator('.thumb.on').count(), 1);
  ok('the alternative text changed with it',
    ((await page.locator('#shot-main img').getAttribute('alt')) ?? '').length > 8);
  ok('it says what we disclose without being asked',
    /unprompted/i.test((await page.locator('#main').textContent()) ?? ''));
  ok('and offers cars you could see the same day',
    (await page.locator('.stock .card').count()) > 0);
}

head('the rest of the business has pages too');
await page.goto(BASE + '/#/services', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
eq('every service has a panel', await page.locator('.service').count(), DATA.services);
eq('and each one can be asked about',
  await page.locator('.service a[href^="https://wa.me/"]').count(), DATA.services);

await page.goto(BASE + '/#/about', { waitUntil: 'networkidle' });
await page.waitForTimeout(450);
ok('the founder is named on the about page',
  ((await page.locator('#main').textContent()) ?? '').includes(DATA.founder));
const port = await page.locator('.portrait img');
eq('with his photograph', await port.count(), 1);
ok('and it loads', await page.evaluate(() => {
  const i = document.querySelector('.portrait img'); return !!i && i.naturalWidth > 0;
}));
ok('the mission and the vision are both there',
  /Our mission/i.test((await page.locator('#main').textContent()) ?? '')
  && /Our vision/i.test((await page.locator('#main').textContent()) ?? ''));

head('the catalogue is grouped, and nothing is counted twice');
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(450);
eq('unfiltered, it reads as two groups', await page.locator('.shelf').count(), 2);
/* Make and model alone is not an identity: they hold a 2026 and a
   2022 CS75 Plus, and those are two cars. */
const names = await page.$$eval('.card', (cs) => cs.map((c) =>
  (c.querySelector('h3')?.textContent ?? '') + ' ' + (c.querySelector('.card-year')?.textContent ?? '')));
eq('and no vehicle is padded in twice', names.length, new Set(names).size,
  names.filter((n, i) => names.indexOf(n) !== i).join(', '));
eq('the two groups together are the whole stock', names.length, DATA.stock.length);
const shelfCounts = await page.$$eval('.shelf-all', (e) => e.map((a) => a.textContent.trim()));
ok('each group states its own count', shelfCounts.every((t) => /^\d+ vehicles?/.test(t)),
  shelfCounts.join(' | '));
await page.locator('.shelf-all').first().click();
await page.waitForTimeout(400);
ok('and its count links to that filter',
  (await page.locator('.shelf').count()) === 0
  && (await page.locator('.card').count()) > 0, 'grouping should collapse when filtered');
await page.evaluate(() => { location.hash = '/'; });
await page.waitForTimeout(400);

head('the Instagram section is the real account, and says what it is not');
const ig = (await page.locator('#social').textContent()) ?? '';
ok('the handle is there', ig.includes('@' + DATA.ig.handle), ig.slice(0, 80));
for (const st of DATA.ig.stats) {
  ok(`it carries the ${st.l} figure from the data file`, ig.includes(st.n), st.n);
}
ok('every pinned post links to instagram.com',
  (await page.$$eval('#social .ig-post', (e) => e.map((a) => a.getAttribute('href'))))
    .every((h) => /^https:\/\/www\.instagram\.com\//.test(h)));
eq('all three are shown', await page.locator('#social .ig-post').count(), DATA.ig.pinned.length);
ok('it says plainly that it is not a live feed',
  /not a live feed/i.test(ig) && ig.includes(DATA.ig.read), ig.slice(-200));
ok('and it does not claim posts it is not showing',
  !/latest|most recent/i.test(ig), ig.slice(0, 160));

head('Still Society does not promise what is not running');
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
const soc = (await page.locator('#society').textContent()) ?? '';
ok('it says plainly that it is not live yet',
  /not live|being built/i.test(soc), soc.replace(/\s+/g, ' ').slice(0, 110));
ok('and names no reward, discount or tier that nobody has set',
  !/\d+\s?%|\bfree\b|\bdiscount\b|\bpoints\b/i.test(soc),
  soc.replace(/\s+/g, ' ').slice(0, 110));

head('every WhatsApp link reaches the dealership');
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
const links = await page.$$eval('a[href^="https://wa.me/"]', (e) => e.map((a) => a.getAttribute('href')));
ok('there are booking links', links.length >= 3, `${links.length}`);
eq('all of them use the business number',
  links.filter((h) => !h.startsWith(`https://wa.me/${DATA.wa}?`)).length, 0);
eq('and none is empty', links.filter((h) => !/[?&]text=.+/.test(h)).length, 0);

head('it is legible in both appearances');
for (const scheme of ['light', 'dark']) {
  await page.evaluate((s) => {
    document.documentElement.setAttribute('data-theme', s);
    document.getElementById('freeze')?.remove();
    const st = document.createElement('style'); st.id = 'freeze';
    st.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}';
    document.head.append(st);
    document.querySelectorAll('.rv').forEach((n) => n.classList.add('in'));
  }, scheme);
  await page.waitForTimeout(260);
  const bad = await page.evaluate(`(${CONTRAST})()`);
  eq(`[${scheme}] every text element meets contrast`, bad.length, 0);
  if (bad.length) console.log('        ' + bad.slice(0, 4).join('\n        '));
}
await page.evaluate(() => document.documentElement.removeAttribute('data-theme'));

head('it works on a phone');
const phone = await ctx.newPage();
await phone.setViewportSize({ width: 390, height: 844 });
await phone.goto(BASE + '/', { waitUntil: 'networkidle' });
await phone.waitForTimeout(500);
const over = await phone.evaluate(() =>
  document.documentElement.scrollWidth - document.documentElement.clientWidth);
ok('nothing spills sideways', over <= 1, `${over}px`);
eq('the menu is closed', await phone.locator('#nav').isVisible(), false);
await phone.locator('#navtoggle').click();
await phone.waitForTimeout(320);
eq('and opens when pressed', await phone.locator('#nav').isVisible(), true);
await phone.locator('#nav a').first().click();
await phone.waitForTimeout(320);
eq('and closes after choosing', await phone.locator('#nav').isVisible(), false);
eq('the cards stack one per row',
  await phone.$$eval('.card', (cs) => new Set(cs.map((c) => Math.round(c.getBoundingClientRect().top))).size),
  await phone.locator('.card').count());
const small = await phone.$$eval('.chip, .btn, .icon-btn, .save, #q, #sort',
  (els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.height < 38; })
    .map((e) => `${e.tagName.toLowerCase()}.${String(e.className).slice(0,18)} ${Math.round(e.getBoundingClientRect().height)}px`));
ok('every control is big enough to tap', small.length === 0, small.join(', '));
await phone.fill('#q', 'changan');
await phone.waitForTimeout(500);
ok('and search works there too', (await phone.locator('.card').count()) > 0);

await browser.close();
server.close();
console.log('\n' + '═'.repeat(58));
console.log(`  ${pass} passed · ${fails.length} failed`);
if (fails.length) console.log('\n' + fails.map((f) => '  · ' + f).join('\n'));
console.log('═'.repeat(58) + '\n');
process.exit(fails.length ? 1 : 0);
