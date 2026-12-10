/**
 * Renders the wordmark at the sizes it actually has to survive.
 *
 *   node scripts/render-wordmark-specimen.mjs               # the specimen
   node scripts/render-wordmark-specimen.mjs --before <rev>  # same, from a git rev
 *
 * W12.8 found the wordmark's r spur, n notch and s notches only by blowing the
 * SVG up to 1180 px by hand. That is not a repeatable check: it depended on a
 * throwaway harness and a pair of eyes. This writes the specimen that inspection
 * looked at, so the same judgement can be repeated after any geometry change:
 *
 *   artifacts/w12-8/wordmark-specimen.png
 *
 * Two rows at 1180 px - the committed master and the file as it is on disk after
 * `npm run identity` - then every size the site actually renders the mark at,
 * so a defect that only appears at 20 px is visible next to the defect-free
 * large version instead of being argued about.
 *
 * Sizes come from the CSS (the header mark, the lockup and the footer), not from
 * a made-up ladder. Downsampling is done in a browser canvas with high-quality
 * smoothing, because PIL cannot rasterise SVG and no image library is added.
 */
import { chromium as pw } from 'playwright';
import chromium, { inflate } from '@sparticuz/chromium';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const ROOT = 'public/brand/w12-3';
const OUT = 'artifacts/w12-8';
const INK = '#ECE8E0';
const GROUND = '#0D0C0B';

// The sizes the mark is actually set at: 18 px is the header on a phone, 24 the
// desktop header, and the rest are the lockup and footer steps.
const SIZES = [18, 20, 24, 28, 32, 48, 64];
const DISPLAY = 1180;

// `--before <rev>` renders the master as it stood at a commit, so a geometry
// change ships with its own before/after instead of a verbal claim about what
// used to be wrong.
const at = process.argv.indexOf('--before');
const rev = at === -1 ? null : process.argv[at + 1];
const wordmark = rev
  ? execFileSync('git', ['show', `${rev}:${ROOT}/wordmark.svg`], { encoding: 'utf8' })
  : readFileSync(`${ROOT}/wordmark.svg`, 'utf8');
const suffix = rev ? '-before' : '';
const viewBox = /viewBox="([^"]+)"/.exec(wordmark)[1];
const paths = [...wordmark.matchAll(/<path[^>]*\sd="([^"]+)"[^>]*\/>/g)].map((m) => m[1]);

const svg = (width) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" ` +
  `height="${(width * Number(viewBox.split(' ')[3])) / Number(viewBox.split(' ')[2])}">` +
  `<g fill="${INK}">${paths.map((d) => `<path d="${d}"/>`).join('')}</g></svg>`;

mkdirSync(OUT, { recursive: true });
await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb', '--disable-lcd-text'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});

// One page holds both rows so the specimen is a single, comparable image.
const page = await browser.newPage({ viewport: { width: DISPLAY + 48, height: 400 }, deviceScaleFactor: 2 });
await page.setContent(`<body style="margin:0;background:${GROUND};padding:24px;color:${INK};
  font:500 12px/1.6 ui-monospace,monospace">
  <div style="opacity:.55;margin-bottom:8px">wordmark.svg at ${DISPLAY}px</div>
  <div style="margin-bottom:34px">${svg(DISPLAY)}</div>
  <div style="display:flex;align-items:flex-end;gap:26px;margin-top:34px">
    ${SIZES.map((s) => `<div><div style="opacity:.45;margin-bottom:6px">${s}px</div>${svg(s)}</div>`).join('')}
  </div>
</body>`);
const height = await page.evaluate(() => document.body.scrollHeight);
await page.setViewportSize({ width: DISPLAY + 48, height });
await page.screenshot({ path: `${OUT}/wordmark-specimen${suffix}.png` });
await page.close();

// A rasterised downscale of each small size, so the specimen holds the actual
// antialiased result a phone gets rather than a vector that a viewer rescales.
const down = await browser.newPage();
for (const size of SIZES) {
  const hi = await down.evaluate(async ([markup, up]) => {
    const img = new Image();
    img.src = `data:image/svg+xml;base64,${btoa(markup)}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = up; c.height = Math.round((up * img.height) / img.width);
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  }, [svg(size * 4), size * 4]);
  const bytes = Buffer.from(hi.split(',')[1], 'base64');
  const out = await down.evaluate(async ([src, w]) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = w; c.height = Math.round((w * img.height) / img.width);
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  }, [`data:image/png;base64,${bytes.toString('base64')}`, size]);
  if (!rev) writeFileSync(`${OUT}/wordmark-${String(size).padStart(2, '0')}px.png`, Buffer.from(out.split(',')[1], 'base64'));
}
await down.close();
await browser.close();

console.log(rev
  ? `wrote ${OUT}/wordmark-specimen${suffix}.png from ${rev}`
  : `wrote ${OUT}/wordmark-specimen.png and ${SIZES.length} downscales (${SIZES.join(', ')} px)`);
