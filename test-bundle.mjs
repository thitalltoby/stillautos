/* Checks on the single file, opened the way someone actually opens
 * it: from disk, with no server and no network. What matters here is
 * that it reaches for nothing, that every photograph survived the
 * inlining, and that the pages still move.
 *
 * Run:  node test-bundle.mjs
 */
import { chromium } from 'playwright';
import { statSync } from 'node:fs';
import { resolve } from 'node:path';

const FILE = resolve('dist/still-autos.html');
let pass = 0;
const fails = [];
const ok = (n, c, d = '') => { if (c) { pass++; return; } fails.push(d ? `${n}  →  ${d}` : n); console.log(`   FAIL  ${n}${d ? `\n         ${d}` : ''}`); };
const eq = (n, got, want) => ok(n, got === want, `got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);
const head = (t) => console.log(`\n── ${t} ${'─'.repeat(Math.max(0, 50 - t.length))}`);

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1340, height: 950 } })).newPage();
const reached = [], errs = [];
page.on('request', (r) => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) reached.push(r.url()); });
page.on('pageerror', (e) => errs.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });

head('the file opens from disk');
await page.goto('file://' + FILE, { waitUntil: 'load' });
await page.waitForTimeout(900);
ok('it is a sensible size', statSync(FILE).size < 16 * 1048576,
  `${(statSync(FILE).size / 1048576).toFixed(2)} MB`);
ok('nothing failed', errs.length === 0, errs.slice(0, 2).join(' | '));
ok('the catalogue rendered', (await page.locator('.card').count()) > 8);

head('it reaches for nothing');
await page.evaluate(async () => {
  document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = 'eager'));
  window.scrollTo(0, document.body.scrollHeight);
  await new Promise((r) => setTimeout(r, 900));
  window.scrollTo(0, 0);
});
await page.waitForTimeout(1200);
eq('no request leaves the file', reached.length, 0, reached.slice(0, 3).join(', '));

const imgs = await page.$$eval('img', (els) => els.map((i) => ({ w: i.naturalWidth, src: (i.getAttribute('src') || '').slice(0, 12) })));
ok('every photograph came along', imgs.length >= 6, `${imgs.length} images`);
eq('and none of them is broken', imgs.filter((i) => i.w === 0).length, 0);
eq('all of them are embedded', imgs.filter((i) => !i.src.startsWith('data:')).length, 0);
ok('the display face is embedded too',
  /Archivo/.test(await page.evaluate(() => getComputedStyle(document.querySelector('h1')).fontFamily)));

head('it still works');
ok('the enquiry links are intact',
  (await page.$$eval('a[href^="https://wa.me/"]', (e) => e.length)) >= 8);
await page.locator('.chip', { hasText: 'Changan' }).first().click();
await page.waitForTimeout(350);
const n = await page.locator('.card').count();
ok('the filters still filter', n > 0 && n < 15, `${n} cards`);
await page.locator('#clear').click();
await page.waitForTimeout(300);

await page.locator('#nav a[href="#/services"]').click();
await page.waitForTimeout(400);
eq('the services page opens', await page.locator('.service').count(), 7);
await page.locator('#nav a[href="#/about"]').click();
await page.waitForTimeout(450);
ok('the founder page opens with his photograph',
  await page.evaluate(() => { const i = document.querySelector('.portrait img'); return !!i && i.naturalWidth > 0; }));

await page.goto('file://' + FILE + '#/car/changan-z6-2023', { waitUntil: 'load' });
await page.waitForTimeout(700);
const first = await page.locator('#shot-main img').getAttribute('src');
await page.locator('.thumb').nth(2).click();
await page.waitForTimeout(250);
ok('and the gallery still changes picture',
  first !== (await page.locator('#shot-main img').getAttribute('src')));

await page.goto('file://' + FILE + '#/sourcing', { waitUntil: 'load' });
await page.waitForTimeout(600);
await page.fill('#s-make', 'Lexus');
await page.waitForTimeout(300);
ok('and the sourcing request still composes a message',
  /Lexus/.test(decodeURIComponent(((await page.locator('#s-send').getAttribute('href')) ?? '').split('text=')[1] ?? '')));

ok('and the foot says this copy is a snapshot, not live stock',
  /stock as at \d{4}-\d{2}-\d{2}/.test((await page.locator('.standalone-flag').textContent()) ?? ''));

await browser.close();
console.log('\n' + '═'.repeat(56));
console.log(`  ${pass} passed · ${fails.length} failed`);
if (fails.length) console.log('\n' + fails.map((f) => '  · ' + f).join('\n'));
console.log('═'.repeat(56) + '\n');
process.exit(fails.length ? 1 : 0);
