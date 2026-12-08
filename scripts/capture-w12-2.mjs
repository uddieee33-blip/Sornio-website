import { mkdir, writeFile } from 'node:fs/promises';
import { chromium as playwright } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import AxeBuilder from '@axe-core/playwright';

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const output = process.env.EVIDENCE_DIR ?? 'artifacts/w12-2';
await mkdir(output, { recursive: true });
await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');

const browser = await playwright.launch({
  executablePath: await chromium.executablePath(),
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});

const report = {
  baseURL,
  browser: browser.version(),
  method:
    'Headless Chromium with software WebGL (SwiftShader), production preview. Screenshots are rendered browser frames. screencast-*/ folders are real-time Chrome DevTools screencast frame sequences (timestamped JPEGs) of a scripted scroll; motion-*.png files are frames sampled at fixed scroll positions, not frame-rate measurements.',
  viewports: [],
  motionFrames: [],
  accessibility: [],
  performance: [],
  errors: [],
};

async function waitForScene(page) {
  await page.waitForTimeout(900);
  await page.evaluate(() => document.fonts.ready);
}

for (const [name, width, height] of [
  ['320', 320, 760],
  ['390', 390, 844],
  ['430', 430, 932],
  ['768', 768, 1024],
  ['1024', 1024, 768],
  ['1440', 1440, 1000],
  ['1920', 1920, 1080],
]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await waitForScene(page);
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    scrollHeight: document.documentElement.scrollHeight,
    canvas: document.querySelector('.sp-sculpture canvas') ? 'webgl' : 'fallback',
    ready: document.querySelector('.sp-sculpture')?.classList.contains('sp-sculpture--ready') ?? false,
  }));
  await page.screenshot({ path: `${output}/hero-${name}.png` });
  await page.locator('#possibility').scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  await page.screenshot({ path: `${output}/chapter-${name}.png` });
  await page.screenshot({ path: `${output}/full-${name}.png`, fullPage: true });
  report.viewports.push({ name, width, height, ...metrics, errors });
  await page.close();
}

// Sampled scroll frames at desktop size.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await waitForScene(page);
  for (const [label, ratio] of [['00', 0], ['25', 0.25], ['50', 0.5], ['75', 0.75], ['100', 1]]) {
    await page.evaluate((value) => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: max * value, behavior: 'instant' });
    }, ratio);
    await page.waitForTimeout(520);
    const path = `${output}/motion-${label}.png`;
    await page.screenshot({ path });
    report.motionFrames.push({ label, ratio, path });
  }
  await page.close();
}

// Real-time playback evidence. Playwright video needs an ffmpeg download that
// is unavailable in some sandboxes, so this uses the Chrome DevTools screencast:
// frames are pushed by the compositor in real time with wall-clock timestamps.
// The result is a timestamped JPEG sequence, not an encoded video.
async function screencast(label, contextOptions, durationMs, ease) {
  const context = await browser.newContext({ deviceScaleFactor: 1, ...contextOptions });
  const page = await context.newPage();
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await waitForScene(page);
  const dir = `${output}/screencast-${label}`;
  await mkdir(dir, { recursive: true });
  const cdp = await context.newCDPSession(page);
  const frames = [];
  const writes = [];
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    const index = frames.length;
    const file = `${dir}/frame-${String(index).padStart(3, '0')}.jpg`;
    frames.push({ file, timestamp: metadata.timestamp });
    writes.push(writeFile(file, Buffer.from(data, 'base64')));
    await cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 62, maxWidth: 960, maxHeight: 960, everyNthFrame: 2 });
  await page.evaluate(
    async ({ durationMs, ease }) => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const start = performance.now();
      await new Promise((resolve) => {
        const step = (now) => {
          const t = Math.min(1, (now - start) / durationMs);
          const p = ease ? t * t * (3 - 2 * t) : t;
          window.scrollTo({ top: max * p, behavior: 'instant' });
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });
    },
    { durationMs, ease },
  );
  await page.waitForTimeout(600);
  await cdp.send('Page.stopScreencast');
  await Promise.all(writes);
  await context.close();
  const span = frames.length > 1 ? frames.at(-1).timestamp - frames[0].timestamp : 0;
  report.motionFrames.push({
    label: `screencast-${label}`,
    dir,
    frames: frames.length,
    seconds: Number(span.toFixed(2)),
    deliveredFps: span ? Number(((frames.length - 1) / span).toFixed(1)) : null,
    note: 'Delivered screencast frames (every 2nd compositor frame) under software WebGL; not a device frame-rate measurement.',
  });
}

await screencast('desktop-1440', { viewport: { width: 1440, height: 1000 } }, 4200, true);
await screencast('mobile-390', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, 3600, false);

// Reduced motion and forced WebGL failure.
{
  const reduced = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  const page = await reduced.newPage();
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${output}/reduced-motion-390.png` });
  report.accessibility.push({
    case: 'reduced-motion',
    canvas: await page.locator('.sp-sculpture canvas').count(),
    fallbackVisible: await page.locator('.sp-fallback').isVisible(),
  });
  await reduced.close();

  const blocked = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await blocked.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (['webgl', 'webgl2', 'experimental-webgl'].includes(type)) return null;
      return get.call(this, type, ...args);
    };
  });
  await blocked.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await blocked.waitForTimeout(500);
  await blocked.screenshot({ path: `${output}/fallback-1440.png` });
  report.accessibility.push({
    case: 'webgl-failure',
    canvas: await blocked.locator('.sp-sculpture canvas').count(),
    fallbackVisible: await blocked.locator('.sp-fallback').isVisible(),
  });
  await blocked.close();
}

// Axe at desktop and mobile.
for (const [name, width, height] of [['1440', 1440, 1000], ['390', 390, 844]]) {
  const axeContext = await browser.newContext({ viewport: { width, height } });
  const page = await axeContext.newPage();
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  report.accessibility.push({
    case: `axe-${name}`,
    violations: result.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })),
  });
  await axeContext.close();
}

// Performance observations: local synthetic metrics, not field data.
for (const [name, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.addInitScript(() => {
    window.__w122 = { lcp: null, cls: 0 };
    new PerformanceObserver((items) => {
      for (const entry of items.getEntries()) window.__w122.lcp = entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((items) => {
      for (const entry of items.getEntries()) if (!entry.hadRecentInput) window.__w122.cls += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  const metrics = await page.evaluate(() => {
    const resources = performance.getEntriesByType('resource').map((item) => ({
      name: new URL(item.name).pathname,
      transferBytes: item.transferSize,
      decodedBytes: item.decodedBodySize,
    }));
    return {
      lcpMs: window.__w122.lcp,
      cls: window.__w122.cls,
      resources,
    };
  });
  report.performance.push({ name, width, height, ...metrics });
  await page.close();
}

await browser.close();
await writeFile(`${output}/report.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
