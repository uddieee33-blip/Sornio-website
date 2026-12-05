import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const output = 'artifacts/w03';
const executablePath = process.env.CHROMIUM_EXECUTABLE_PATH || undefined;
const args = process.env.CHROMIUM_ARGS ? JSON.parse(process.env.CHROMIUM_ARGS) : ['--no-sandbox'];
const browser = await chromium.launch({ headless: true, executablePath, args });
const runs = [];

for (let iteration = 0; iteration < 3; iteration += 1) {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    window.__paintMetrics = { lcp: null, cls: 0 };
    new PerformanceObserver((items) => {
      for (const entry of items.getEntries()) window.__paintMetrics.lcp = entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((items) => {
      for (const entry of items.getEntries()) if (!entry.hadRecentInput) window.__paintMetrics.cls += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  const page = await context.newPage();
  const started = Date.now();
  const response = await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
  const metrics = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0];
    const resources = performance.getEntriesByType('resource').filter((item) => new URL(item.name).pathname.startsWith('/assets/'));
    return {
      navigation: {
        responseStartMs: Math.round(navigation.responseStart),
        domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
        loadEventMs: Math.round(navigation.loadEventEnd),
        firstContentfulPaintMs: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0),
      },
      observedLargestContentfulPaintMs: window.__paintMetrics.lcp === null ? null : Math.round(window.__paintMetrics.lcp),
      cumulativeLayoutShiftBeforeScroll: Number(window.__paintMetrics.cls.toFixed(4)),
      resourceCount: resources.length,
      transferredResourceBytes: resources.reduce((sum, item) => sum + item.transferSize, 0),
      resources: resources.map((item) => ({
      type: item.initiatorType,
      name: new URL(item.name).pathname,
        durationMs: Math.round(item.duration),
        decodedBytes: item.decodedBodySize,
        transferBytes: item.transferSize,
      })),
    };
  });
  runs.push({ iteration: iteration + 1, receivedHTTPStatus: response?.status() ?? null, browserWallTimeMs: Date.now() - started, ...metrics });
  await context.close();
}

await browser.close();
const assetFiles = await readdir('dist/assets');
const assets = [];
for (const name of ['index.html', ...assetFiles.map((file) => `assets/${file}`)]) {
  if (name !== 'index.html' && !name.startsWith('assets/')) continue;
  const content = await readFile(`dist/${name}`);
  const details = await stat(`dist/${name}`);
  assets.push({ file: name, bytes: details.size, gzipBytes: gzipSync(content).byteLength });
}
const report = {
  measuredAt: new Date().toISOString(),
  method: 'Three fresh Chromium contexts against the local Vite production preview; no external CDN or network shaping. Timing figures are synthetic sandbox measurements, not field data, Lighthouse scores or user-perceived guarantees.',
  baseURL,
  assets,
  freshContextRuns: runs,
};
await mkdir(output, { recursive: true });
await writeFile(`${output}/performance.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
