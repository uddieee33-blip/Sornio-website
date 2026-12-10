/*
 * W12.4 evidence capture.
 *
 *   npm run build && npm run preview -- --port 4173 &
 *   node scripts/capture-w12-4.mjs
 *
 * Everything here is a real browser frame from a production preview running in
 * headless Chromium with software WebGL (SwiftShader). Screencast folders are
 * real-time DevTools screencast frames; fixed-position frames are labelled as
 * samples, not frame-rate evidence.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium as playwright } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import AxeBuilder from '@axe-core/playwright';

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const output = process.env.EVIDENCE_DIR ?? 'artifacts/w12-4';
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
    'Headless Chromium, software WebGL (SwiftShader), production `vite preview`. All images are real rendered browser frames. `motion-*.png` are frames sampled at fixed scroll positions, not frame-rate measurements. `screencast-*/` folders hold real-time DevTools screencast JPEG frames.',
  viewports: [],
  scrollStates: [],
  accessibility: [],
  performance: [],
  errors: [],
};

const viewports = [
  ['320', 320, 720],
  ['390', 390, 844],
  ['430', 430, 932],
  ['768', 768, 1024],
  ['1024', 1024, 768],
  ['1440', 1440, 1000],
  ['1920', 1920, 1080],
];

async function settle(page) {
  await page.waitForTimeout(2200);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
}

for (const [name, width, height] of viewports) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await settle(page);
  await page.screenshot({ path: `${output}/hero-${name}.png` });
  const metrics = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    docHeight: document.documentElement.scrollHeight,
    canvas: !!document.querySelector('.sp-sculpture canvas'),
  }));
  await page.screenshot({ path: `${output}/full-${name}.png`, fullPage: true });
  report.viewports.push({ name, width, height, ...metrics, errors });
  if (errors.length) report.errors.push({ viewport: name, errors });
  await page.close();
}

// Fixed scroll states of the narrative, at desktop and phone.
for (const [label, width, height] of [['1440', 1440, 1000], ['390', 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await settle(page);
  for (const fraction of [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1]) {
    await page.evaluate((f) => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.round(total * f), behavior: 'instant' });
    }, fraction);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${output}/motion-${label}-${String(Math.round(fraction * 100)).padStart(3, '0')}.png` });
    report.scrollStates.push({
      viewport: label,
      fraction,
      y: await page.evaluate(() => Math.round(window.scrollY)),
      sculptureProgress: await page.evaluate(
        () => document.querySelector('.sp-sculpture')?.dataset.progress ?? null,
      ),
    });
  }
  await page.close();
}

// Keyboard traversal: tab through the page and record the focused element at
// each stop, so the evidence shows the reading order is the visual order.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await settle(page);
  const stops = [];
  for (let i = 0; i < 16; i += 1) {
    await page.keyboard.press('Tab');
    stops.push(
      await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return 'body';
        const hidden = el.closest('[inert]') ? ' (inert!)' : '';
        return `${el.tagName.toLowerCase()}:${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 42)}${hidden}`;
      }),
    );
  }
  report.keyboard = stops;
  await page.keyboard.press('Shift+Tab');
  await page.screenshot({ path: `${output}/focus-1440.png` });
  await page.close();
}

// Accessibility.
for (const [width, height] of [[390, 844], [1440, 1000]]) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await settle(page);
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  report.accessibility.push({
    width,
    violations: result.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })),
  });
  await context.close();
}

// Reduced motion: static experience, no WebGL.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await settle(page);
  report.reducedMotion = {
    canvases: await page.locator('.sp-sculpture canvas').count(),
    posterVisible: await page.locator('.sp-fallback').isVisible(),
    docHeight: await page.evaluate(() => document.documentElement.scrollHeight),
  };
  await page.screenshot({ path: `${output}/reduced-motion-full-1440.png`, fullPage: true });
  await page.close();
}

// WebGL failure.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (['webgl', 'webgl2', 'experimental-webgl'].includes(type)) return null;
      return get.call(this, type, ...args);
    };
  });
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await settle(page);
  report.webglFailure = {
    posterVisible: await page.locator('.sp-fallback').isVisible(),
    canvases: await page.locator('.sp-sculpture canvas').count(),
    h1: await page.locator('h1').innerText(),
  };
  await page.screenshot({ path: `${output}/webgl-failure-1440.png` });
  await page.close();
}

// Context loss after mount.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await settle(page);
  await page.evaluate(() => {
    const canvas = document.querySelector('.sp-sculpture canvas');
    const gl = canvas?.getContext('webgl2') ?? canvas?.getContext('webgl');
    window.__loseExt = gl?.getExtension('WEBGL_lose_context');
    window.__loseExt?.loseContext();
  });
  await page.waitForTimeout(800);
  report.contextLoss = {
    posterVisible: await page.locator('.sp-fallback').isVisible(),
    ready: await page.locator('.sp-sculpture').evaluate((el) => el.classList.contains('sp-sculpture--ready')),
  };
  await page.screenshot({ path: `${output}/context-loss-1440.png` });
  await page.close();
}

// Performance (lab): LCP/CLS from PerformanceObserver, plus long tasks during a scripted scroll.
for (const [label, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.addInitScript(() => {
    window.__perf = { lcp: 0, cls: 0, longTasks: [] };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__perf.lcp = Math.max(window.__perf.lcp, entry.startTime);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__perf.cls += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__perf.longTasks.push(Math.round(entry.duration));
    }).observe({ type: 'longtask', buffered: true });
  });
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await settle(page);
  // Read the load metrics before any scrolling: LCP stops being meaningful once
  // later content is painted into view.
  const load = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    return {
      ...window.__perf,
      domContentLoaded: Math.round(nav.domContentLoadedEventEnd),
      transferredBytes: performance.getEntriesByType('resource').reduce((sum, r) => sum + (r.transferSize || 0), 0),
    };
  });
  await page.evaluate(() => (window.__perf.longTasks = []));
  // Scripted scroll: 40 steps down, then back up.
  for (let i = 0; i <= 40; i += 1) {
    await page.evaluate((f) => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.round(total * f), behavior: 'instant' });
    }, i / 40);
    await page.waitForTimeout(40);
  }
  for (let i = 40; i >= 0; i -= 1) {
    await page.evaluate((f) => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.round(total * f), behavior: 'instant' });
    }, i / 40);
    await page.waitForTimeout(25);
  }
  const scrollPerf = await page.evaluate(() => window.__perf.longTasks);
  report.performance.push({ label, load, scrollLongTasks: scrollPerf });
  await page.close();
}

// Real-time screencast of a scroll (DevTools screencast frames, timestamped).
for (const [label, width, height] of [['desktop-1440', 1440, 1000], ['mobile-390', 390, 844]]) {
  const dir = `${output}/screencast-${label}`;
  await mkdir(dir, { recursive: true });
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await settle(page);
  const client = await page.context().newCDPSession(page);
  let frame = 0;
  const started = Date.now();
  client.on('Page.screencastFrame', async (event) => {
    await writeFile(`${dir}/frame-${String(frame).padStart(4, '0')}.jpg`, Buffer.from(event.data, 'base64'));
    frame += 1;
    await client.send('Page.screencastFrameAck', { sessionId: event.sessionId }).catch(() => {});
  });
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 62, everyNthFrame: 1, maxWidth: width, maxHeight: height });
  const duration = 7000;
  const start = Date.now();
  while (Date.now() - start < duration) {
    const f = Math.min(1, (Date.now() - start) / duration);
    await page.evaluate((p) => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.round(total * p), behavior: 'instant' });
    }, f);
    await page.waitForTimeout(50);
  }
  await client.send('Page.stopScreencast');
  report[`screencast_${label.replace('-', '_')}`] = { frames: frame, seconds: Math.round((Date.now() - started) / 1000) };
  await page.close();
}

await writeFile(`${output}/report.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
await browser.close();
