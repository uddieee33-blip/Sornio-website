import { mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium as playwrightChromium } from '@playwright/test';
import sparticuzChromium, { inflate } from '@sparticuz/chromium';

const PORT = 4183;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = process.env.W10_OUT_DIR ?? 'artifacts/w10';
const MODE = process.env.W10_CAPTURE_MODE ?? 'supplement';

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

const server = spawn(
  process.execPath,
  [
    fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url)),
    'preview',
    '--host',
    '127.0.0.1',
    '--port',
    String(PORT),
    '--strictPort',
  ],
  { stdio: 'pipe' },
);

let browser;
try {
  await waitForServer(BASE);
  const execPath = await sparticuzChromium.executablePath();
  const packageRoot = fileURLToPath(new URL('../node_modules/@sparticuz/chromium/bin/', import.meta.url));
  await inflate(`${packageRoot}al2023.tar.br`);
  process.env.LD_LIBRARY_PATH = `/tmp/al2023/lib:${process.env.LD_LIBRARY_PATH ?? ''}`;

  browser = await playwrightChromium.launch({
    executablePath: execPath,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--enable-unsafe-swiftshader',
      '--use-gl=angle',
      '--use-angle=swiftshader',
    ],
  });

  const wait = async (page, ms = 600) => {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(ms);
  };

  if (MODE === 'scroll') {
    for (const cfg of [
      { key: 'desktop-1440', w: 1440, h: 900, frames: 38 },
      { key: 'mobile-390', w: 390, h: 844, frames: 36 },
    ]) {
      const dir = `/tmp/w10-frames-${cfg.key}`;
      await mkdir(dir, { recursive: true });
      const ctx = await browser.newContext({ viewport: { width: cfg.w, height: cfg.h } });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
      await wait(page, cfg.w >= 640 ? 1100 : 500);
      const maxScroll = await page.evaluate(() =>
        Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
      );
      for (let i = 0; i < cfg.frames; i += 1) {
        const t = i / (cfg.frames - 1);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), Math.round(eased * maxScroll));
        await page.waitForTimeout(70);
        await page.screenshot({ path: `${dir}/frame-${String(i).padStart(3, '0')}.png` });
      }
      await ctx.close();
      console.log(`Captured ${cfg.frames} scroll frames -> ${dir}`);
    }
  } else {
    // 1. Tightened product showcase & 1440 hero
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
      await wait(page, 1200);
      await page.screenshot({ path: `${OUT}/viewports/w1440-hero.png` });
      await page.locator('.lp-stage-frame').scrollIntoViewIfNeeded();
      await page.waitForTimeout(450);
      await page.screenshot({ path: `${OUT}/desktop/product-overview-1440.png` });
      await page.getByRole('tab', { name: /Split payments/i }).click();
      await page.waitForTimeout(450);
      await page.screenshot({ path: `${OUT}/desktop/product-split-payment-1440.png` });
      await page.getByRole('tab', { name: /Finance/i }).click();
      await page.waitForTimeout(450);
      await page.screenshot({ path: `${OUT}/desktop/product-finance-1440.png` });
      await page.getByRole('tab', { name: /Overview/i }).click();
      await page.waitForTimeout(300);
      await page.getByRole('button', { name: 'Inspect detail' }).click();
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${OUT}/desktop/product-zoomed-1440.png` });
      await ctx.close();
      console.log('Done product showcase @1440');
    }

    // 2. Remaining widths: 1024 and 1920
    for (const vp of [
      { n: 'w1024', w: 1024, h: 768 },
      { n: 'w1920', w: 1920, h: 1080 },
    ]) {
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
      await wait(page, 1100);
      await page.screenshot({ path: `${OUT}/viewports/${vp.n}-hero.png` });
      await ctx.close();
      console.log(`Done viewport ${vp.n}`);
    }

    // 3. Reduced-motion & WebGL-disabled states
    for (const vp of [
      { k: '1440', w: 1440, h: 900 },
      { k: '390', w: 390, h: 844 },
    ]) {
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
      await wait(page, 400);
      await page.screenshot({ path: `${OUT}/states/reduced-motion-${vp.k}.png` });
      await ctx.close();
    }
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.addInitScript(() => {
        const orig = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function blockGl(type, ...args) {
          if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
          return orig.call(this, type, ...args);
        };
      });
      await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
      await wait(page, 400);
      await page.screenshot({ path: `${OUT}/states/webgl-disabled-1440.png` });
      await page.getByRole('button', { name: 'Record layers' }).click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/states/webgl-disabled-record-1440.png` });
      await ctx.close();
      console.log('Done reduced-motion + webgl-disabled');
    }

    // 4. All 8 secondary pages @1440 + mobile product/reliability spot-check
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      for (const [slug, route] of [
        ['product', '/product'],
        ['reliability', '/reliability'],
        ['about', '/about'],
        ['support', '/support'],
        ['whats-new', '/whats-new'],
        ['downloads', '/downloads'],
        ['privacy', '/privacy'],
        ['terms', '/terms'],
      ]) {
        await page.goto(`${BASE}${route}`, { waitUntil: 'domcontentloaded' });
        await wait(page, 350);
        await page.screenshot({ path: `${OUT}/pages/${slug}-1440.png` });
      }
      await ctx.close();
      console.log('Done all 8 secondary pages');
    }

    // 5. Refresh 1440 fullPage screenshot
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
      await wait(page, 1100);
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y <= h; y += 640) {
        await page.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), y);
        await page.waitForTimeout(70);
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/desktop/homepage-1440-full.png`, fullPage: true });
      await ctx.close();
      console.log('Done full-page 1440');
    }
  }
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
