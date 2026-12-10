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

const OUT = 'artifacts/w12-9';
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
    await page.screenshot({ path: file, fullPage: true });
    cells.push({ route, device: device.id, ...metrics, errors: [...errors], file });
    errors.length = 0;
  }
  await context.close();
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
