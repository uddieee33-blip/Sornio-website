/**
 * W12.7 evidence capture — every route at every named width.
 *
 *   node scripts/capture-w12-7.mjs http://127.0.0.1:4173
 *
 * Writes to artifacts/w12-7/:
 *   renders/<route>-<width>.png        above-the-fold frame, 1× DPR
 *   pages/<route>-<width>.jpg          full page, JPEG q72 (kept small on purpose)
 *   report.json                        height, overflow, fonts, axe-free facts
 *
 * Honest limits:
 *   - headless Chromium with software rendering; no GPU, no real device.
 *   - one load per cell; no CPU/network throttling.
 *   - a frame is evidence of what a layout does, not proof that a person finds
 *     it usable. The inspection notes in docs/reviews/W12-7-VISUAL.md say which
 *     frames were actually looked at and what they showed.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium as pw } from 'playwright';
import chromium, { inflate } from '@sparticuz/chromium';

const base = process.argv[2] ?? 'http://127.0.0.1:4173';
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
];
const WIDTHS = [320, 375, 390, 430, 768, 1024, 1440, 1920];
const FULL_PAGE_WIDTHS = [390, 768, 1440];

mkdirSync('artifacts/w12-7/renders', { recursive: true });
mkdirSync('artifacts/w12-7/pages', { recursive: true });

await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--enable-unsafe-swiftshader',
    '--use-gl=angle',
    '--use-angle=swiftshader',
  ],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});

const report = [];

for (const [name, path] of ROUTES) {
  for (const width of WIDTHS) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      deviceScaleFactor: 1,
      reducedMotion: 'no-preference',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 160));
    });

    await page.goto(base + path, { waitUntil: 'load' });
    await page.waitForTimeout(700);
    // Walk once so lazy work runs before the full-page frame.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    if (FULL_PAGE_WIDTHS.includes(width)) {
      for (let y = 0; y < height; y += 700) {
        await page.evaluate((v) => window.scrollTo(0, v), y);
        await page.waitForTimeout(50);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(500);
    }

    const facts = await page.evaluate(() => ({
      height: document.documentElement.scrollHeight,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      h1: document.querySelector('h1')?.textContent?.trim().slice(0, 90) ?? null,
      canvases: document.querySelectorAll('canvas').length,
      fonts: document.fonts.status,
    }));

    await page.screenshot({ path: `artifacts/w12-7/renders/${name}-${width}.png` });
    if (FULL_PAGE_WIDTHS.includes(width)) {
      await page.screenshot({
        path: `artifacts/w12-7/pages/${name}-${width}.jpg`,
        fullPage: true,
        type: 'jpeg',
        quality: 72,
      });
    }

    report.push({ route: path, name, width, ...facts, errors });
    await context.close();
  }
}

writeFileSync('artifacts/w12-7/report.json', JSON.stringify(report, null, 2) + '\n');
const bad = report.filter((r) => r.overflow > 0 || r.errors.length);
console.log(`captured ${report.length} frames`);
console.log(bad.length ? `problems: ${JSON.stringify(bad, null, 1)}` : 'no overflow, no console errors');
await browser.close();
