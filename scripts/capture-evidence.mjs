import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const output = 'artifacts/w03';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
  args: process.env.CHROMIUM_ARGS ? JSON.parse(process.env.CHROMIUM_ARGS) : ['--no-sandbox'],
});
const captures = [
  ['desktop-1440', 1440, 1000],
  ['ipad-landscape-1180', 1180, 820],
  ['ipad-portrait-820', 820, 1180],
  ['mobile-390', 390, 844],
  ['small-mobile-320', 320, 760],
];

for (const [name, width, height] of captures) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  const widths = await page.evaluate(() => [document.documentElement.scrollWidth, document.body.scrollWidth]);
  if (widths.some((value) => value > width)) throw new Error(`${name} overflows its ${width}px viewport: ${widths.join('/')}`);
  const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${output}/${name}.png`, animations: 'disabled' });
  await page.close();
  console.log(`Captured ${output}/${name}.png (${width} × ${height}; page ${pageHeight}px tall)`);
}

async function captureChapter(context, name, selector, progress = 0) {
  const page = await context.newPage();
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.locator(selector).evaluate((element) => element.scrollIntoView({ block: 'start', behavior: 'instant' }));
  if (progress) {
    await page.locator(selector).evaluate((element, value) => {
      const sticky = element.querySelector('.clarity-sticky');
      window.scrollBy({ top: (element.offsetHeight - sticky.offsetHeight) * value, behavior: 'instant' });
    }, progress);
  }
  await page.waitForTimeout(650);
  await page.screenshot({ path: `${output}/${name}.png`, animations: 'disabled' });
  await page.close();
  console.log(`Captured ${output}/${name}.png`);
}

const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
for (const [name, selector, progress] of [
  ['desktop-complexity', '.clarity-chapter', 0],
  ['desktop-complexity-mid-motion', '.clarity-chapter', .55],
  ['desktop-product', '#product', 0],
  ['desktop-industries', '#industries', 0],
  ['desktop-confidence', '#about', 0],
  ['desktop-platforms', '#platforms', 0],
  ['desktop-closing', '.closing-chapter', 0],
]) await captureChapter(desktop, name, selector, progress);
await desktop.close();

const ipad = await browser.newContext({ viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1 });
await captureChapter(ipad, 'ipad-portrait-platforms', '#platforms');
await ipad.close();

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await captureChapter(mobile, 'mobile-product', '#product');
await captureChapter(mobile, 'mobile-platforms', '#platforms');
await mobile.close();
await browser.close();
