// Renders reference sites at desktop + mobile for visual study.
// Not part of the product build.
import { chromium as pwChromium } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';

const executablePath = await chromium.executablePath();
const packageRoot = fileURLToPath(new URL('../node_modules/@sparticuz/chromium/bin/', import.meta.url));
await inflate(`${packageRoot}al2023.tar.br`);

const OUT = process.env.REF_OUT ?? '/tmp/refs';
await mkdir(OUT, { recursive: true });

const targets = [
  { name: 'softpeo', url: 'https://softpeo.com' },
  { name: 'apple', url: 'https://www.apple.com' },
];

const viewports = [
  { label: 'desktop', width: 1440, height: 900 },
  { label: 'mobile', width: 390, height: 844 },
];

const browser = await pwChromium.launch({
  executablePath,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
});

for (const t of targets) {
  for (const vp of viewports) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
      isMobile: vp.label === 'mobile',
      hasTouch: vp.label === 'mobile',
      userAgent:
        vp.label === 'mobile'
          ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
          : undefined,
    });
    const page = await ctx.newPage();
    try {
      await page.goto(t.url, { waitUntil: 'load', timeout: 60000 });
      await page.waitForTimeout(3500);
      await page.evaluate(async () => {
        const step = window.innerHeight * 0.6;
        for (let y = 0; y < 6000; y += step) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 180));
        }
        window.scrollTo(0, 0);
        await new Promise((r) => setTimeout(r, 600));
      });
      await page.screenshot({ path: `${OUT}/${t.name}-${vp.label}-hero.png` });
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${OUT}/${t.name}-${vp.label}-full.png`, fullPage: true });
      // design system probes
      const probe = await page.evaluate(() => {
        const cs = (el, p) => (el ? getComputedStyle(el).getPropertyValue(p) : null);
        const h1 = document.querySelector('h1');
        const bodyEl = document.body;
        const accents = new Set();
        document.querySelectorAll('*').forEach((el) => {
          const bg = getComputedStyle(el).backgroundColor;
          if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') accents.add(bg);
          const c = getComputedStyle(el).color;
          if (c) accents.add(c);
        });
        return {
          title: document.title,
          h1: h1?.innerText?.slice(0, 160),
          h1Font: h1 ? `${cs(h1, 'font-family')} / ${cs(h1, 'font-size')} / ${cs(h1, 'font-weight')}` : null,
          bodyFont: cs(bodyEl, 'font-family'),
          bodyBg: cs(bodyEl, 'background-color'),
          colors: [...accents].slice(0, 28),
        };
      });
      console.log(`\n=== ${t.name} ${vp.label} ===`);
      console.log(JSON.stringify(probe, null, 2));
    } catch (err) {
      console.log(`\n=== ${t.name} ${vp.label} FAILED: ${err.message}`);
    }
    await ctx.close();
  }
}

await browser.close();
