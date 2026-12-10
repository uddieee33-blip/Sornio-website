/*
 * Renders the static sculpture poster used by src/w12/Sculpture.jsx.
 *
 * The poster comes from the real scene (same camera, lights, materials and 4:5
 * frame), so the swap to the live canvas is pixel-matched. Re-run this whenever
 * src/w12/sculptureScene.js changes:
 *
 *   npm run dev -- --host 127.0.0.1 &   # any Vite dev server
 *   node scripts/render-sculpture-poster.mjs [http://127.0.0.1:5173]
 *
 * Output: public/w12/sculpture-{640,960,1440}.webp (transparent background).
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const base = process.argv[2] || 'http://127.0.0.1:5173';
const widths = [640, 960, 1440];

let launch = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] };
try {
  // Sandboxed CI images ship Chromium through @sparticuz/chromium.
  const sparticuz = (await import('@sparticuz/chromium')).default;
  launch = {
    executablePath: await sparticuz.executablePath(),
    args: ['--no-sandbox', ...launch.args],
    env: { ...process.env, LD_LIBRARY_PATH: process.env.LD_LIBRARY_PATH || '/tmp/al2023/lib' },
  };
} catch {
  /* fall back to the Playwright-managed browser */
}

const browser = await chromium.launch(launch);
await mkdir('public/w12', { recursive: true });
for (const w of widths) {
  const page = await browser.newPage({ viewport: { width: w, height: Math.round(w * 1.25) } });
  await page.goto(`${base}/scripts/sculpture-poster.html?w=${w}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__posterReady === true, null, { timeout: 60000 });
  await page.waitForTimeout(400);
  const dataUrl = await page.evaluate(() => document.querySelector('#stage canvas').toDataURL('image/webp', 0.86));
  const bytes = Buffer.from(dataUrl.split(',')[1], 'base64');
  await writeFile(`public/w12/sculpture-${w}.webp`, bytes);
  console.log(`sculpture-${w}.webp  ${(bytes.length / 1024).toFixed(1)} kB`);
  await page.close();
}
await browser.close();
