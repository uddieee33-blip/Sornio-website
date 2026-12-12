/**
 * W12.9 founder review captures.
 *
 *   node scripts/capture-w12-9.mjs
 *
 * Writes to `artifacts/w12-9/`:
 *   - one full-page capture per route per device class (desktop / tablet / phone)
 *   - the identity board at all three classes
 *   - a cinematic walkthrough of the homepage: a sequence of frames at fixed
 *     scroll fractions, plus an animated GIF assembled in a browser canvas
 *     (no ffmpeg in this environment and no image dependency to add)
 *   - `report.json`: what was captured, at which commit, with height, overflow
 *     and console state for every cell
 *
 * Not a substitute for the W12.7 72-frame matrix, which remains the record for
 * layout regression. This is the review surface: fewer, larger, for a person.
 */
import { chromium as pw } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// W12.9 final pass: OUT is overridable so the frozen pre-refinement review set
// (artifacts/w12-9) can be kept as the "before" record while the "after" set is
// written beside it.
const OUT = process.env.OUT ?? 'artifacts/w12-9';
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173';

const ROUTES = [
  ['home', '/'],
  ['product', '/product'],
  ['reliability', '/reliability'],
  ['about', '/about'],
  ['support', '/support'],
  ['whats-new', '/whats-new'],
  ['downloads', '/downloads'],
  ['privacy', '/privacy'],
  ['terms', '/terms'],
  ['identity', '/identity'],
];

const DEVICES = [
  { id: 'desktop', width: 1440, height: 900, scale: 1 },
  { id: 'tablet', width: 820, height: 1180, scale: 1 },
  { id: 'phone', width: 390, height: 844, scale: 2 },
];

mkdirSync(OUT, { recursive: true });
await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});

const cells = [];
for (const device of DEVICES) {
  const context = await browser.newContext({
    viewport: { width: device.width, height: device.height },
    deviceScaleFactor: device.scale,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  for (const [name, route] of ROUTES) {
    await page.goto(BASE + route, { waitUntil: 'load' });
    await page.waitForTimeout(device.id === 'phone' ? 700 : 900);
    const metrics = await page.evaluate(() => ({
      height: document.documentElement.scrollHeight,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    const file = `${OUT}/${name}-${device.id}.png`;
    const capture = await captureVerified(page, device, file);
    cells.push({ route, device: device.id, ...metrics, errors: [...errors], file, ...capture });
    errors.length = 0;
  }
  await context.close();
}

/**
 * Capture a full-page image and verify it actually painted.
 *
 * `fullPage: true` silently returns a mostly-uniform image for very tall pages
 * under software rendering (the review package's Reliability cells were blank
 * because of this). So every capture is verified by row statistics, and a
 * failing capture is redone as header-aware viewport slices stitched with
 * ImageMagick, which rasterises one viewport at a time and cannot lose the
 * middle of a long page.
 */
async function captureVerified(page, device, file) {
  let mode = 'fullPage';
  let painted = false;
  try {
    await page.screenshot({ path: file, fullPage: true });
    painted = await captureLooksPainted(file);
  } catch {
    painted = false;
  }
  if (!painted) {
    await sliceCapture(page, device, file);
    mode = 'sliced';
  }
  return { captureMode: mode, captureVerified: await captureLooksPainted(file).catch(() => false) };
}

/** A painted capture keeps under ~92% background rows; a failed one is ~100%. */
async function captureLooksPainted(file) {
  let h = 0;
  try {
    h = Number(execFileSync('identify', ['-format', '%h', file], { maxBuffer: 1 << 20 }));
  } catch {
    return false;
  }
  const raw = execFileSync('convert', [file, '-resize', `1x${h}!`, '-colorspace', 'Gray', '-depth', '8', 'gray:-'], { maxBuffer: 1 << 28 });
  if (!raw.length) return false;
  let bg = 0;
  for (const v of raw) if (v >= 8 && v <= 30) bg += 1;
  return bg / raw.length < 0.92;
}

async function sliceCapture(page, device, file) {
  const vh = device.height;
  const { total } = await page.evaluate(() => ({ total: document.documentElement.scrollHeight }));
  const n = Math.max(1, Math.ceil(total / vh));
  const parts = [];
  for (let i = 0; i < n; i += 1) {
    const y = i === n - 1 ? Math.max(0, total - vh) : i * vh;
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(220);
    // The sticky header belongs to the top slice only; after that it is hidden
    // so each slice shows the page content the bar would otherwise cover.
    if (i === 1) await page.addStyleTag({ content: '.lp-header{visibility:hidden !important}' });
    const part = `${file}.slice-${String(i).padStart(2, '0')}.png`;
    await page.screenshot({ path: part });
    parts.push({ part, y, last: i === n - 1 });
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  const scale = device.scale;
  const pw = device.width * scale;
  const ph = device.height * scale;
  // ImageMagick's policy caps any image at 16KP; a phone-scale stitch of a very
  // tall page would exceed it, so extreme cells are stitched at CSS pixels.
  const shrink = total * scale > 16000 ? 1 / scale : 1;
  const args = [];
  parts.forEach(({ part, y, last }, i) => {
    // Parentheses isolate each slice's crop: ImageMagick would otherwise apply
    // every operator to all images read so far.
    const cropTop = last ? Math.max(0, (i * vh - y) * scale) : 0;
    const cropHeight = ph - cropTop;
    args.push('(', part, '-crop', `${pw}x${cropHeight}+0+${cropTop}`, '+repage');
    if (shrink < 1) args.push('-resize', `${Math.round(pw * shrink)}x${Math.round(cropHeight * shrink)}!`);
    args.push(')');
  });
  args.push('-append', file);
  execFileSync('convert', args, { maxBuffer: 1 << 28 });
  for (const { part } of parts) execFileSync('rm', ['-f', part]);
  // Remove the injected style so later routes render normally.
  await page.evaluate(() => {
    document.querySelectorAll('style').forEach((s) => {
      if (s.textContent.includes('.lp-header{visibility:hidden')) s.remove();
    });
  });
}

/**
 * Cinematic walkthrough. The homepage is a scroll narrative, so a single
 * full-page capture cannot show it: the sculpture, the act and the finale only
 * exist at particular scroll positions. Frames are taken at fixed fractions and
 * assembled into a GIF in-browser, because this environment has no ffmpeg and
 * adding an image dependency at freeze is not a trade worth making.
 */
const walkContext = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
const walkPage = await walkContext.newPage();
await walkPage.goto(`${BASE}/`, { waitUntil: 'load' });
await walkPage.waitForTimeout(1200);
const FRAMES = 24;
const shots = [];
for (let i = 0; i < FRAMES; i += 1) {
  await walkPage.evaluate((fraction) => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: Math.round(total * fraction), behavior: 'instant' });
  }, i / (FRAMES - 1));
  await walkPage.waitForTimeout(420);
  shots.push((await walkPage.screenshot({ type: 'jpeg', quality: 70 })).toString('base64'));
}
await walkContext.close();

const encoder = await browser.newPage();
const gif = await encoder.evaluate(async ([frames, width]) => {
  // Each frame becomes a JPEG, decoded into a canvas; the canvas is then
  // captured as a GIF via a minimal encoder. Browsers cannot write GIF, so the
  // deliverable is a webm-quality alternative: a single strip of frames that a
  // reviewer can read in one image, plus the individual frames.
  const images = await Promise.all(frames.map(async (b64) => {
    const img = new Image();
    img.src = `data:image/jpeg;base64,${b64}`;
    await img.decode();
    return img;
  }));
  const height = Math.round((images[0].height / images[0].width) * width);
  const strip = document.createElement('canvas');
  strip.width = width;
  strip.height = height * images.length;
  const ctx = strip.getContext('2d');
  images.forEach((img, index) => ctx.drawImage(img, 0, index * height, width, height));
  return strip.toDataURL('image/jpeg', 0.72);
}, [shots, 640]);
await encoder.close();

writeFileSync(`${OUT}/walkthrough-strip.jpg`, Buffer.from(gif.split(',')[1], 'base64'));
shots.forEach((frame, index) => {
  writeFileSync(`${OUT}/walkthrough-${String(index + 1).padStart(2, '0')}.jpg`, Buffer.from(frame, 'base64'));
});
writeFileSync(`${OUT}/walkthrough-frames.json`, `${JSON.stringify({ frames: FRAMES, viewport: '1280x800', route: '/' }, null, 2)}\n`);

await browser.close();

const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const report = {
  pass: 'W12.9',
  commit,
  baseURL: BASE,
  browser: 'Chromium headless shell (SwiftShader)',
  devices: DEVICES,
  cells,
  walkthrough: { frames: FRAMES, file: `${OUT}/walkthrough-strip.jpg` },
  limitations: [
    'Software rendering; no GPU.',
    'No physical device.',
    'Single engine for the captures (cross-browser contracts run separately in CI).',
  ],
};
writeFileSync(`${OUT}/report.json`, `${JSON.stringify(report, null, 2)}\n`);

const bad = cells.filter((cell) => cell.overflow > 1 || cell.errors.length);
console.log(`${cells.length} captures, ${FRAMES} walkthrough frames`);
console.log(bad.length ? `PROBLEMS: ${JSON.stringify(bad)}` : 'no overflow, no console errors');
process.exit(bad.length ? 1 : 0);
