// Scratch: screenshot each <section> of the review board separately.
import { chromium as pw } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import { resolve } from 'node:path';

const [url, outPrefix] = process.argv.slice(2);
await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader-webgl', '--disable-gpu-sandbox', '--no-sandbox'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});
const page = await browser.newPage({ viewport: { width: 1500, height: 1000 } });
await page.goto(url.startsWith('http') ? url : `file://${resolve(url)}`, { waitUntil: 'load' });
await page.waitForTimeout(500);
const sections = await page.locator('section').count();
for (let i = 0; i < sections; i += 1) {
  await page.locator('section').nth(i).screenshot({ path: `${outPrefix}-s${i + 1}.png` });
}
console.log('sections:', sections);
await browser.close();
