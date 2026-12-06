// Continuous-scroll recordings for the W09 prototypes.
//
// Playwright's video recorder needs an ffmpeg binary that is not installable in
// this environment, and a canvas-fed MediaRecorder only ever captured a blank
// frame (no compositor frames reach the canvas). So the honest alternative is a
// frame sequence taken from the real page during a real eased scroll — every
// reveal, transition and hover-free animation state is whatever the browser was
// actually painting — assembled into an animated WebP.
import { chromium as pwChromium } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import { fileURLToPath } from 'node:url';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const executablePath = await chromium.executablePath();
await inflate(`${fileURLToPath(new URL('../node_modules/@sparticuz/chromium/bin/', import.meta.url))}al2023.tar.br`);

const BASE = process.env.W09_BASE ?? 'http://127.0.0.1:5173';
const OUT = process.env.W09_OUT ?? 'artifacts/w09';
const PY = process.env.W09_PYTHON ?? '/tmp/venv/bin/python';
const ids = (process.env.W09_CONCEPTS ?? 'a,b,c').split(',').map((s) => s.trim());
const FRAMES = Number(process.env.W09_FRAMES ?? 54);

const browser = await pwChromium.launch({
  executablePath,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--hide-scrollbars'],
});

const summary = [];

for (const id of ids) {
  for (const vp of [
    { label: 'scroll-1440', width: 1440, height: 900, mobile: false },
    { label: 'scroll-390', width: 390, height: 844, mobile: true },
  ]) {
    const frameDir = `/tmp/w09frames/${id}-${vp.label}`;
    await rm(frameDir, { recursive: true, force: true });
    await mkdir(frameDir, { recursive: true });

    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.mobile,
      hasTouch: vp.mobile,
      deviceScaleFactor: 1,
    });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/w09/${id}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(900);

    const total = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);

    // Ease in and out across the page so the recording reads like a considered
    // scroll rather than a teleport.
    for (let i = 0; i < FRAMES; i += 1) {
      const t = i / (FRAMES - 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(total * eased));
      await page.waitForTimeout(70);
      await page.screenshot({ path: `${frameDir}/${String(i).padStart(3, '0')}.png` });
    }
    await ctx.close();

    const target = `${OUT}/concept-${id}/${vp.label}.webp`;
    await mkdir(`${OUT}/concept-${id}`, { recursive: true });
    execFileSync(PY, [fileURLToPath(new URL('./w09-build-film.py', import.meta.url)), frameDir, target, '70'], { stdio: 'inherit' });
    summary.push(`${id} ${vp.label}`);
  }
}

await browser.close();
await writeFile(`${OUT}/films.txt`, `${summary.join('\n')}\n`);
console.log(`\nframes assembled: ${summary.join(', ')}`);
