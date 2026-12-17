// Generates the share-preview images in public/og/ (1200×630), one per page listed in src/shareImages.json:
//   node scripts/gen-og.cjs            (all pages)
//   node scripts/gen-og.cjs /pace      (one page)
// Same design as public/og/aria-home.png. The text comes from src/shareImages.json, which src/shareMeta.ts also reads
// (the heading doubles as the image's alt text), and every word there is copied from that page or its metadata.
// Needs the preinstalled Playwright Chromium, and pngquant to shrink each PNG to a palette (keeps each under ~150 KB).
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/shareImages.json'), 'utf8'));
const only = process.argv.slice(2);

const dataUrl = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(ROOT, file)).toString('base64')}`;
const JAKARTA = dataUrl('node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2', 'font/woff2');
const GEIST_MONO = dataUrl('src/fonts/GeistMono-Variable.latin.woff2', 'font/woff2');
const GEIST_MONO_EXT = dataUrl('src/fonts/GeistMono-Variable.ext.woff2', 'font/woff2');
const WORDMARK = dataUrl('public/brand/aria-wordmark-dark.svg', 'image/svg+xml');
const SYMBOL = dataUrl('public/brand/aria-symbol-dark.svg', 'image/svg+xml');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const html = (p, route, withSymbol, size) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "Jakarta"; src: url(${JAKARTA}) format("woff2"); font-weight: 200 800; }
@font-face { font-family: "GeistMono"; src: url(${GEIST_MONO}) format("woff2"); font-weight: 100 900; }
@font-face { font-family: "GeistMonoExt"; src: url(${GEIST_MONO_EXT}) format("woff2"); font-weight: 100 900; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body {
  position: relative; background: #0e110f; color: #f3f1ea; font-family: "Jakarta", sans-serif;
  -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision;
}
.glow { position: absolute; inset: 0; background:
  radial-gradient(560px 460px at 1060px 20px, rgba(239,185,40,0.20), rgba(239,185,40,0) 100%),
  radial-gradient(520px 360px at 0px 640px, rgba(56,96,140,0.24), rgba(56,96,140,0) 100%); }
.mono { font-family: "GeistMono", "GeistMonoExt", monospace; }
header { position: absolute; left: 75px; top: 66px; display: flex; align-items: center; }
header img { height: 40px; display: block; }
header span { margin-left: 22px; padding-left: 18px; border-left: 1px solid #3a3d38; font-size: 16px; letter-spacing: 0.12em;
  text-transform: uppercase; color: #a3a39b; line-height: 20px; }
.symbol { position: absolute; right: 70px; top: 165px; width: 300px; height: 300px; }
.symbol::before { content: ""; position: absolute; inset: -140px; background: radial-gradient(closest-side, rgba(239,185,40,0.10), rgba(239,185,40,0)); }
.symbol img { position: relative; width: 100%; height: 100%; display: block; }
main { position: absolute; left: 72px; bottom: 60px; width: ${withSymbol ? 700 : 1056}px; display: flex; flex-direction: column; }
.eyebrow { font-size: 17px; letter-spacing: 0.1em; text-transform: uppercase; color: #efb928; margin-bottom: 22px; }
h1 { font-weight: 600; font-size: ${size}px; line-height: 1.08; letter-spacing: -0.02em; color: #f3f1ea; text-wrap: balance; }
.sub { margin-top: 26px; font-size: ${p.sub.length > 150 ? 22 : 26}px; line-height: 1.4; color: #a3a39b; text-wrap: pretty; }
footer { margin-top: 34px; font-size: 17px; letter-spacing: 0.02em; color: #f3f1ea; }
</style></head><body>
<div class="glow"></div>
<header><img src="${WORDMARK}" alt=""><span class="mono">Research initiative</span></header>
${withSymbol ? `<div class="symbol"><img src="${SYMBOL}" alt=""></div>` : ''}
<main>
  <p class="eyebrow mono">${esc(p.eyebrow)}</p>
  <h1>${esc(p.heading)}</h1>
  <p class="sub">${esc(p.sub)}</p>
  <footer class="mono">aria-learning.org${route}</footer>
</main>
</body></html>`;

// Keep the text block below the header (which ends at about y=102) with some room to spare.
const TOP_LIMIT = 150;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const [route, p] of Object.entries(pages)) {
    if (only.length && !only.includes(route)) continue;
    let done = false;
    // Prefer the layout with the symbol; drop it when the heading would have to shrink below 70px (or the subline is long).
    for (const withSymbol of (p.sub.length > 150 ? [false] : [true, false])) {
      for (const size of withSymbol ? [76, 70] : [76, 70, 64, 58]) {
        await page.setContent(html(p, route, withSymbol, size), { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        const fit = await page.evaluate(() => {
          const h1 = document.querySelector('h1');
          const lines = Math.round(h1.getBoundingClientRect().height / parseFloat(getComputedStyle(h1).lineHeight));
          return { top: document.querySelector('main').getBoundingClientRect().top, lines };
        });
        if (fit.top >= TOP_LIMIT && fit.lines <= 3) { done = true; break; }
      }
      if (done) break;
    }
    if (!done) throw new Error(`${route}: text does not fit`);
    const out = path.join(ROOT, 'public', p.image);
    await page.screenshot({ path: out, type: 'png' });
    const q = spawnSync('pngquant', ['--quality=85-100', '--speed=1', '--strip', '--force', '--output', out, out], { stdio: 'inherit' });
    if (q.error || q.status !== 0) throw new Error('pngquant is needed to compress the PNGs (apt-get install pngquant, or pip install pngquant-cli)');
    console.log(`${p.image}  ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
