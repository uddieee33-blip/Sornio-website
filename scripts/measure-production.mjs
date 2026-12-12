import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { chromium as playwrightChromium } from '@playwright/test';
import bundledChromium, { inflate } from '@sparticuz/chromium';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const output = process.env.EVIDENCE_DIR ?? 'artifacts/w05/performance';
const executablePath = process.env.CHROMIUM_EXECUTABLE_PATH || await bundledChromium.executablePath();
const binPath = new URL('../node_modules/@sparticuz/chromium/bin/', import.meta.url);
await inflate(new URL('al2023.tar.br', binPath).pathname);
process.env.LD_LIBRARY_PATH = `/tmp/al2023/lib:${process.env.LD_LIBRARY_PATH ?? ''}`;
const args = process.env.CHROMIUM_ARGS ? JSON.parse(process.env.CHROMIUM_ARGS) : ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'];
const browser = await playwrightChromium.launch({ headless: true, executablePath, args });
const runs = [];
const profiles = [
  { name: 'Desktop Chromium 1440x1000', viewport: { width: 1440, height: 1000 }, isMobile: false, hasTouch: false },
  { name: 'Mobile Chromium emulation 390x844', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];

for (const profile of profiles) {
  for (let iteration = 0; iteration < 3; iteration += 1) {
  const context = await browser.newContext({ viewport: profile.viewport, deviceScaleFactor: 1, isMobile: profile.isMobile, hasTouch: profile.hasTouch });
  await context.addInitScript(() => {
    window.__paintMetrics = { lcp: null, cls: 0, longTasks: [], clickEvents: [] };
    new PerformanceObserver((items) => {
      for (const entry of items.getEntries()) window.__paintMetrics.lcp = entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((items) => {
      for (const entry of items.getEntries()) if (!entry.hadRecentInput) window.__paintMetrics.cls += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
    try {
      new PerformanceObserver((items) => {
        for (const entry of items.getEntries()) window.__paintMetrics.longTasks.push(entry.duration);
      }).observe({ type: 'longtask', buffered: true });
    } catch {
      // Long-task entries are not available in every browser build.
    }
    try {
      new PerformanceObserver((items) => {
        for (const entry of items.getEntries()) {
          if (entry.name === 'click') window.__paintMetrics.clickEvents.push(entry.duration);
        }
      }).observe({ type: 'event', durationThreshold: 16, buffered: true });
    } catch {
      // Event Timing is not available in every browser build.
    }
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
      longTaskCount: window.__paintMetrics.longTasks.length,
      longTaskDurationMs: Math.round(window.__paintMetrics.longTasks.reduce((sum, duration) => sum + duration, 0)),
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
  // W12.8: this probe used to click `.capability-option[data-capability="inventory"]`,
  // which has not existed in `src/` since W11 replaced that section — so the
  // script threw a 30 s timeout on every run and the report in
  // artifacts/w05/performance has been stale ever since. The probe is meant to
  // produce one real Event Timing sample, so it clicks a control that exists,
  // and records the selector it used.
  // W12.9: the focus-area controls moved to /product with the homepage's
  // application captures; the transaction flow's step control is the homepage's
  // real interactive element at every viewport — the narrative step buttons on
  // desktop, the tab pills on phone/tablet — so the probe clicks the first
  // visible one rather than the first in the DOM (the pills are display:none on
  // desktop, the step buttons display:none on phones).
  const probeSelector = '.lp-flow button:visible';
  metrics.interactionProbeSelector = probeSelector;
  await page.locator(probeSelector).first().click();
  await page.waitForTimeout(80);
  metrics.syntheticCapabilityClickDurationMs = await page.evaluate(() => {
    const durations = window.__paintMetrics.clickEvents;
    return durations.length ? Math.round(Math.max(...durations)) : null;
  });
  runs.push({ deviceProfile: profile.name, viewport: profile.viewport, iteration: iteration + 1, receivedHTTPStatus: response?.status() ?? null, browserWallTimeMs: Date.now() - started, ...metrics });
  await context.close();
  }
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
  sourceRevision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  browser: { name: 'Chromium headless shell', version: browser.version(), softwareRendering: true, devicePixelRatio: 1 },
  method: 'Three fresh Chromium contexts each at 1440x1000 desktop and 390x844 touch/mobile emulation against the local Vite production preview; no CPU/network throttling, external CDN or field telemetry. LCP and CLS are synthetic local-browser observations, not Lighthouse or real-user guarantees. INP is not reported: one scripted capability-selector click is recorded as a narrow synthetic Event Timing duration, not a representative field interaction sequence. Long tasks are reported when the browser exposes them.',
  baseURL,
  assets,
  freshContextRuns: runs,
};
await mkdir(output, { recursive: true });
await writeFile(`${output}/performance.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
