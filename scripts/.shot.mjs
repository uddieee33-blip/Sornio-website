// Scratch page capture: node scripts/.shot.mjs <url-or-file> <out.png> [width] [fullPage=1]
import { chromium as pw } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import { resolve } from 'node:path';

const [url, out, widthArg, fullArg] = process.argv.slice(2);
const width = Number(widthArg || 1440);
const full = fullArg !== '0';

await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader-webgl', '--disable-gpu-sandbox', '--no-sandbox'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});
const page = await browser.newPage({ viewport: { width, height: 900 } });
const target = url.startsWith('http') ? url : `file://${resolve(url)}`;
await page.goto(target, { waitUntil: 'load' });
await page.waitForTimeout(700);
await page.screenshot({ path: out, fullPage: full });
await browser.close();
console.log('wrote', out);
