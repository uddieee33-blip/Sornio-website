// Scratch SVG rasterizer via Chromium (ImageMagick has no SVG delegate here).
// Usage: node scripts/.svg-raster.mjs <svg-path> <out-png> <width> [bg]
import { chromium as pw } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import { readFileSync, writeFileSync } from 'node:fs';

const [svgPath, outPath, widthArg, bg] = process.argv.slice(2);
const width = Number(widthArg || 600);
const svg = readFileSync(svgPath, 'utf8');

await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader-webgl', '--disable-gpu-sandbox', '--no-sandbox'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});
const page = await browser.newPage({ viewport: { width, height: Math.round(width * 0.75) } });
await page.setContent(`<body style="margin:0;background:${bg || '#121110'};color:#ECE8E0;display:flex;align-items:center;justify-content:center"><div style="width:${width * 0.8}px">${svg}</div></body>`);
await page.waitForTimeout(120);
const box = await page.locator('svg').first().boundingBox();
await page.setViewportSize({ width, height: Math.max(24, Math.round(box.height * (width * 0.8 / box.width) + width * 0.12)) });
await page.screenshot({ path: outPath });
await browser.close();
console.log('wrote', outPath);
