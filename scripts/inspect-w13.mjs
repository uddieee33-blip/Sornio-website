/**
 * W13 visual inspection protocol (brief §13).
 *
 *   node scripts/inspect-w13.mjs
 *
 * Captures every materially modified experience at the nine mandated widths
 * (320 / 375 / 390 / 430 / 768 / 820 / 1024 / 1440 / 1920) at meaningful
 * scroll states — not just the top of each page — and verifies every capture
 * actually painted (the W12.9 lesson: software rendering can silently return
 * blank frames). Output: artifacts/w13/inspection/ with report.json.
 *
 * Surfaces: the homepage (hero/choreography), the footer at every width (the
 * archive links were removed there), and the identity review board.
 */
import { chromium as pw } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import { mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const OUT = process.env.OUT_DIR ?? 'artifacts/w13/inspection';
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const QUERY = process.env.QUERY ?? '';
const WIDTHS = [320, 360, 375, 390, 430, 768, 820, 1024, 1440, 1920];
const HEIGHTS = { 320: 640, 360: 640, 375: 720, 390: 844, 430: 860, 768: 900, 820: 1180, 1024: 800, 1440: 900, 1920: 1000 };
const FRACS = [0, 0.35, 0.7, 1];

mkdirSync(OUT, { recursive: true });

function painted(file) {
  try {
    const h = Number(execFileSync('identify', ['-format', '%h', file], { maxBuffer: 1 << 20 }));
    const raw = execFileSync('convert', [file, '-resize', `1x${h}!`, '-colorspace', 'Gray', '-depth', '8', 'gray:-'], { maxBuffer: 1 << 28 });
    let bg = 0;
    for (const v of raw) if (v >= 8 && v <= 30) bg += 1;
    return bg / raw.length < 0.92;
  } catch {
    return false;
  }
}

await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader-webgl', '--disable-gpu-sandbox', '--no-sandbox'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});

const cells = [];
for (const width of WIDTHS) {
  const height = HEIGHTS[width];
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });

  await page.goto(BASE + '/' + QUERY, { waitUntil: 'load' });
  await page.waitForTimeout(900);
  for (const frac of FRACS) {
    await page.evaluate((f) => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.round(total * f), behavior: 'instant' });
    }, frac);
    await page.waitForTimeout(420);
    const file = `${OUT}/home-${width}-f${String(frac).replace('.', '_')}.png`;
    await page.screenshot({ path: file });
    cells.push({ surface: 'home', width, frac, file, painted: painted(file), errors: [...errors] });
    errors.length = 0;
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  // Footer band at the bottom (archive-link removal + honesty copy at this width).
  const file = `${OUT}/footer-${width}.png`;
  await page.locator('footer').last().screenshot({ path: file }).catch(() => {});
  cells.push({ surface: 'footer', width, file, painted: painted(file), overflow, errors: [...errors] });
  errors.length = 0;
  await context.close();
}

// The identity review board at the three presentation classes.
for (const [width, height] of [[390, 844], [820, 1180], [1440, 900]]) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const target = `${BASE}/brand/w13-identity/review.html`;
  await page.goto(target, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const file = `${OUT}/board-${width}.png`;
  await page.screenshot({ path: file, fullPage: true });
  cells.push({ surface: 'identity-board', width, file, painted: painted(file), errors: [] });
  await context.close();
}

await browser.close();
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
writeFileSync(`${OUT}/report.json`, `${JSON.stringify({ pass: 'W13', commit, widths: WIDTHS, fracs: FRACS, cells }, null, 2)}\n`);
const bad = cells.filter((c) => !c.painted || (c.errors && c.errors.length));
console.log(`${cells.length} captures — ${bad.length ? `PROBLEMS: ${JSON.stringify(bad.map((b) => b.file))}` : 'all painted, no console errors'}`);
process.exit(bad.length ? 1 : 0);
