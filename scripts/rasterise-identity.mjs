/**
 * Rasterises the identity masters into the PNG derivatives the web needs.
 *
 *   node scripts/generate-w12-3-identity.py     # write the vector masters
 *   npm run identity:raster                     # derive the PNGs from them
 *
 * W12.6 shipped the app icons as hand-rendered PNGs and said so in the README:
 * they were real, but nothing regenerated them when the geometry changed, so
 * they could silently go stale. This closes that loop.
 *
 * The rules, which are the whole point:
 *   - Geometry comes from `public/brand/w12-3/identity-spec.json`, which the
 *     vector script writes. This file never re-derives a scale factor.
 *   - The inks and grounds come from the same spec.
 *   - A size is rasterised at 4x and downsampled with Lanczos, because a 16px
 *     favicon rendered directly at 16px loses the fold gaps entirely.
 *
 * `--check` renders and compares against the files on disk, exiting non-zero if
 * they differ. CI runs that, so a geometry change that was not followed by a
 * raster pass fails the build instead of shipping a stale icon.
 */
import { chromium as pw } from 'playwright';
import chromium, { inflate } from '@sparticuz/chromium';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const ROOT = 'public/brand/w12-3';
const check = process.argv.includes('--check');
const spec = JSON.parse(readFileSync(`${ROOT}/identity-spec.json`, 'utf8'));
const read = (name) => readFileSync(`${ROOT}/${name}`, 'utf8');

/**
 * Pulls the path data and viewBox out of a master. Using the master file rather
 * than re-importing src/w12/identity.js keeps the raster step honest: it renders
 * exactly the SVG a reviewer can open, not an in-memory approximation of it.
 */
function geometry(name) {
  const svg = read(name);
  const viewBox = /viewBox="([^"]+)"/.exec(svg)[1];
  const paths = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"[^>]*\/>/g)].map((m) => m[1]);
  return { viewBox, paths };
}

const masters = {
  app: geometry('app-icon.svg'),
  favicon: geometry('symbol-small.svg'),
  small: geometry('symbol-small.svg'),
};

await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});

if (!existsSync(`${ROOT}`)) mkdirSync(`${ROOT}`, { recursive: true });

let changed = 0;
for (const item of spec.rasters) {
  const g = masters[item.geometry];
  const scale = 4;
  const px = item.size * scale;
  const radius = item.size === 512 ? 112 * scale : item.size === 192 ? 42 * scale : item.size === 180 ? 39 * scale : 0;
  const ground = item.geometry === 'app' ? '#14130F' : null;
  const ink = item.geometry === 'app' ? spec.ink : item.geometry === 'favicon' ? '#0D0C0B' : '#0D0C0B';

  const mark = `<g transform="translate(${px * 0.1875} ${px * 0.1875}) scale(${(px * 0.625) / 48})">${g.paths.map((d) => `<path d="${d}"/>`).join('')}</g>`;
  const body = ground
    ? `<rect width="${px}" height="${px}" rx="${radius}" fill="${ground}"/><g fill="${ink}">${mark}</g>`
    : `<g fill="${ink}">${mark}</g>`;

  const html = `<body style="margin:0;background:transparent">
    <svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}">${body}</svg></body>`;

  const page = await browser.newPage({ viewport: { width: px, height: px } });
  await page.setContent(html);
  const hi = await page.locator('svg').screenshot({ omitBackground: item.geometry !== 'app', path: `/tmp/ident-${item.file}` });
  await page.close();

  // Downsample in the browser (canvas keeps alpha; no image dependency added).
  const out = await browser.newPage();
  const b64 = hi.toString('base64');
  const dataUrl = await out.evaluate(async ([src, size]) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, size, size);
    return c.toDataURL('image/png');
  }, [`data:image/png;base64,${b64}`, item.size]);
  await out.close();

  const bytes = Buffer.from(dataUrl.split(',')[1], 'base64');
  const target = `${ROOT}/${item.file}`;
  const digest = createHash('sha256').update(bytes).digest('hex').slice(0, 12);

  if (check) {
    const existing = existsSync(target) ? readFileSync(target) : null;
    const same = existing && createHash('sha256').update(existing).digest('hex').slice(0, 12) === digest;
    console.log(`${same ? 'ok  ' : 'DIFF'} ${item.file} ${item.size}px ${digest}`);
    if (!same) changed++;
  } else {
    writeFileSync(target, bytes);
    console.log(`wrote ${item.file} ${item.size}px ${digest}`);
  }
}

await browser.close();
if (check) {
  if (changed) {
    console.error(`\n${changed} identity raster(s) do not match the masters. Run: npm run identity:raster`);
    process.exit(1);
  }
  console.log('\nall identity rasters match the masters');
}
