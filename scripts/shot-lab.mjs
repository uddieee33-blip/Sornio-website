/*
 * Renders frames from the /w12/a camera rail without scrolling the page, for
 * art direction iteration. Requires a dev server:
 *
 *   npx vite --host 127.0.0.1 --port 5173 &
 *   node scripts/shot-lab.mjs 0 0.34 0.66 1 --w 1200 --h 1500 --out artifacts/w12-4/lab
 */
import { mkdir } from 'node:fs/promises';
import { chromium as pw } from '@playwright/test';

let launch = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] };
try {
  const sparticuz = (await import('@sparticuz/chromium')).default;
  launch = {
    executablePath: await sparticuz.executablePath(),
    args: ['--no-sandbox', ...launch.args],
    env: { ...process.env, LD_LIBRARY_PATH: process.env.LD_LIBRARY_PATH || '/tmp/al2023/lib' },
  };
} catch {
  /* Playwright-managed browser */
}

const argv = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : fallback;
};
const progresses = argv.filter((a) => /^[0-9.]+$/.test(a)).map(Number);
const width = Number(opt('w', 1200));
const height = Number(opt('h', 1500));
const base = opt('base', 'http://127.0.0.1:5173');
const out = opt('out', 'artifacts/w12-4/lab');
await mkdir(out, { recursive: true });

const browser = await pw.launch(launch);
const page = await browser.newPage({ viewport: { width: width + 40, height: height + 40 }, deviceScaleFactor: 1 });
for (const p of progresses.length ? progresses : [0, 0.34, 0.66, 1]) {
  await page.goto(`${base}/scripts/sculpture-lab.html?p=${p}&w=${width}&h=${height}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__frameReady, null, { timeout: 60000 });
  await page.locator('#stage').screenshot({ path: `${out}/p${p.toFixed(2)}-${width}x${height}.png` });
  console.log(`${out}/p${p.toFixed(2)}-${width}x${height}.png`);
}
await browser.close();
