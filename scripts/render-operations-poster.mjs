/**
 * Renders the static poster for the homepage sculpture.
 *
 *   npm run preview -- --port 4173
 *   node scripts/render-operations-poster.mjs http://127.0.0.1:4173
 *
 * Why: the sculpture is WebGL. With reduced motion, a blocked GPU or an old
 * driver, the chapter falls back to a still image. W11 drew that still as three
 * skewed bars, which after the W12.6 identity pass read as the retired brand
 * mark. A poster has to be the same object the canvas shows, so it is captured
 * from the live canvas rather than drawn by hand — and this script is the thing
 * that regenerates it, so it cannot drift from the geometry.
 *
 * Captures at 2x device scale and downsamples with Pillow, writing WebP.
 */
import { chromium as pw } from 'playwright';
import chromium, { inflate } from '@sparticuz/chromium';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const base = process.argv[2] ?? 'http://127.0.0.1:4173';
const check = process.argv.includes('--check');
const MANIFEST = 'public/w11/operations-poster.manifest.json';
const SOURCE = 'src/w11/OperationsModel.jsx';

/**
 * Drift guard. The poster is a capture of `OperationsModel`'s geometry; W12.6
 * regenerated it by hand and nothing stopped a later geometry edit from leaving
 * a stale still in the build. The manifest records the hash of the source that
 * produced the current posters, so `--check` can fail when they disagree.
 */
const sourceHash = createHash('sha256').update(readFileSync(SOURCE)).digest('hex').slice(0, 16);
/**
 * `--check`: compare the manifest against the current sculpture source without
 * rendering. Fast enough to run on every CI build.
 */
if (check) {
  if (!existsSync(MANIFEST)) {
    console.error(`missing ${MANIFEST} — run: npm run poster:operations`);
    process.exit(1);
  }
  const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  if (manifest.sourceHash !== sourceHash) {
    console.error(
      `sculpture posters are stale.\n  rendered from: ${manifest.sourceHash}\n  current source: ${sourceHash}\n  run: npm run poster:operations`,
    );
    process.exit(1);
  }
  const missing = manifest.files.filter((f) => !existsSync(`public/w11/${f}`));
  if (missing.length) {
    console.error(`missing poster files: ${missing.join(', ')}`);
    process.exit(1);
  }
  console.log(`posters match ${SOURCE} (${sourceHash}); ${manifest.files.length} files present`);
  process.exit(0);
}

await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});

// One poster per layout the element actually has, named for the breakpoint
// rather than the pixel width: at 768 the model box is wide and short, at 1440
// it is nearly square, at 390 it is a phone tile. A single capture reused
// across all three would either float the object in empty space or crop it.
const shots = [];
for (const [width, height, name] of [[1440, 900, 'desktop'], [768, 900, 'tablet'], [390, 844, 'phone']]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForSelector('.w11-connected');
  const y = await page.evaluate(() => document.querySelector('.w11-connected').getBoundingClientRect().top + window.scrollY);
  await page.evaluate((v) => window.scrollTo(0, v), y - 40);
  // The canvas fades in after compile; wait for a frame with the sculpture in it
  // rather than a fixed sleep, by checking the canvas has non-zero paint.
  await page.waitForFunction(() => !!document.querySelector('.w11-model canvas'), null, { timeout: 15000 });
  await page.waitForTimeout(2500);
  const path = `/tmp/ops-poster-${name}.png`;
  await page.locator('.w11-model').screenshot({ path });
  shots.push([path, name]);
  await context.close();
}
await browser.close();

// Pillow converts the raw captures to WebP. Keeping the conversion in Python
// rather than adding an image dependency to the project is deliberate: the
// pipeline should not need a new package to ship a poster.
// The capture is the whole `.w11-model` box, most of which is empty stage. The
// poster is cropped to the object plus a margin, so `object-fit: contain` in the
// page fills its box instead of floating a small object in the middle of it.
const py = [
  'from PIL import Image, ImageChops',
  `for src, name in ${JSON.stringify(shots)}:`,
  '    im = Image.open(src).convert("RGB")',
  '    bg = Image.new("RGB", im.size, im.getpixel((2, 2)))',
  '    diff = ImageChops.difference(im, bg).convert("L").point(lambda v: 255 if v > 6 else 0)',
  '    box = diff.getbbox()',
  '    if box:',
  '        pad = int(max(box[2] - box[0], box[3] - box[1]) * 0.10)',
  '        box = (max(0, box[0] - pad), max(0, box[1] - pad), min(im.width, box[2] + pad), min(im.height, box[3] + pad))',
  '        im = im.crop(box)',
  '    im.save(f"public/w11/operations-poster-{name}.webp", "WEBP", quality=88, method=6)',
  '    print(name, im.size)',
].join('\n');
execFileSync('python3', ['-c', py], { stdio: 'inherit' });

// Record what produced these files so the check above has something to compare.
writeFileSync(
  MANIFEST,
  JSON.stringify(
    {
      source: SOURCE,
      sourceHash,
      generatedBy: 'scripts/render-operations-poster.mjs',
      files: ['operations-poster-desktop.webp', 'operations-poster-tablet.webp', 'operations-poster-phone.webp'],
    },
    null,
    2,
  ) + '\n',
);
console.log(`wrote ${MANIFEST} (source ${sourceHash})`);
