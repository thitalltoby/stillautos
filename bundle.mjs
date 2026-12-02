/* Build one self-contained HTML file for Still Autos.
 *
 * Everything the site needs goes inside it: the stylesheet, both
 * modules concatenated in dependency order, the fonts and every
 * photograph as a data URI. The result opens by double-click, from a
 * memory stick, as an e-mail attachment, on a plane. It makes no
 * network request at all, which a check in test-bundle.mjs enforces.
 *
 * Every replacement below is made with a function rather than a
 * string, because a replacement string reads $$ as one dollar and
 * would quietly turn the app's $$() helper into a second $().
 *
 * Run:  node bundle.mjs   ->  dist/still-autos.html
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const S = 'site/';
const b64 = async (p, mime) => `data:${mime};base64,${(await readFile(join(S, p))).toString('base64')}`;

/* ── CSS, with the fonts folded in ───────────────────────────── */

let css = await readFile(S + 'styles.css', 'utf8');
for (const [file, family] of [
  ['fonts/archivo-latin-wght-normal.woff2', 'Archivo'],
  ['fonts/instrument-sans-latin-wght-normal.woff2', 'Instrument Sans'],
]) {
  const uri = await b64(file, 'font/woff2');
  css = css.replace(`url('${file}')`, () => `url('${uri}')`);
  if (!css.includes(uri)) throw new Error(`font not inlined: ${family}`);
}

/* ── JS: two modules, one scope ──────────────────────────────── */

const strip = (src) => src
  .replace(/^\s*import[\s\S]*?from\s+'[^']+';\s*$/gm, '')
  .replace(/^export\s+/gm, '');

const data = strip(await readFile(S + 'data.js', 'utf8'));
const app = strip(await readFile(S + 'app.js', 'utf8'));

/* Every photograph becomes a data URI in place, so the paths in
   data.js keep working without the app knowing anything changed. */
/* Any photograph added to the stock file is inlined automatically,
   so the bundler does not need editing when stock gains pictures. */
let js = [data, app].join('\n\n');
for (const m of [...js.matchAll(/'(img\/[^']+\.jpg)'/g)].map((x) => x[1])) {
  const uri = await b64(m, 'image/jpeg');
  js = js.split(`'${m}'`).join(`'${uri}'`);
}

/* ── The shell ───────────────────────────────────────────────── */

let html = await readFile(S + 'index.html', 'utf8');
html = html
  .replace(/<link rel="preload"[^>]*>\s*/, '')
  .replace('<link rel="stylesheet" href="styles.css">', () => `<style>\n${css}\n</style>`)
  .replace(/<link rel="icon"[^>]*>\s*/,
    `<link rel="icon" href="${await b64('favicon.svg', 'image/svg+xml')}" type="image/svg+xml">\n`)
  .replace('<script type="module" src="app.js"></script>',
    () => `<script type="module">\n${js}\n</script>`);

/* A line at the foot saying what this copy is. Everything works
   offline, but the stock in it is frozen at the moment of the build,
   and a buyer should know that rather than assume it is live. */
const STAMP = new Date().toISOString().slice(0, 10);
html = html.replace('</body>', () => `<div class="standalone-flag">Offline copy of the Still Autos site \u00B7 stock as at ${STAMP} \u00B7 WhatsApp us to confirm what is still available</div>
<style>.standalone-flag{position:fixed;left:0;right:0;bottom:0;z-index:200;padding:7px 16px;
background:#141417;color:#C8C8CE;font:500 11.5px/1.5 Inter,system-ui,sans-serif;text-align:center}
body{padding-bottom:34px}.wa-float{bottom:52px}</style>
</body>`);

/* Scan the markup only. Inside the script, `src="${...}"` is a
   template placeholder the browser never sees as an attribute, and
   the real proof that nothing is fetched is the browser check in
   test-bundle.mjs, which watches actual requests. */
const markup = html
  .replace(/<script[\s\S]*?<\/script>/g, '')
  .replace(/<style[\s\S]*?<\/style>/g, '');
const outside = [
  ...[...markup.matchAll(/src="([^"]*)"/g)].map((m) => m[1]),
  ...[...markup.matchAll(/href="([^"]*)"/g)].map((m) => m[1]),
].filter((u) => !/^(data:|#|https:|mailto:)/.test(u));
if (outside.length) {
  throw new Error('still loaded from outside the file: ' + [...new Set(outside)].join(', '));
}

await mkdir('dist', { recursive: true });
await writeFile('dist/still-autos.html', html);
console.log(`dist/still-autos.html  ${(Buffer.byteLength(html) / 1048576).toFixed(2)} MB`);
