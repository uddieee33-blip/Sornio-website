/**
 * Measures the cost of a route in the terms the W12.6 brief cares about:
 * page height, long tasks, LCP, CLS, and the console a visitor would see.
 *
 *   node scripts/measure-home-height.mjs http://127.0.0.1:4173/ 1440
 *   node scripts/measure-home-height.mjs http://127.0.0.1:4173/reliability 1440
 *
 * Why this exists: the reduction in docs/reviews/W12-6-REDUCTION.md is a claim
 * about a number, and a number quoted in a review document has to be
 * reproducible by someone who does not trust the review document.
 *
 * Honest limits, because a measurement script is easy to over-trust:
 *   - headless Chromium with software rendering (SwiftShader). GPU timings,
 *     LCP and long tasks on real hardware will differ, usually favourably.
 *   - one cold load per width; no throttling unless you add it yourself.
 *   - LCP is read from PerformanceObserver, so a page that never paints a
 *     largest element reports 0 rather than a misleading figure.
 */
import { chromium as pw } from 'playwright';
import chromium, { inflate } from '@sparticuz/chromium';

const url = process.argv[2] ?? 'http://127.0.0.1:4173/';
const widths = process.argv[3] ? [Number(process.argv[3])] : [320, 375, 390, 430, 768, 1024, 1440, 1920];

await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--enable-unsafe-swiftshader',
    '--use-gl=angle',
    '--use-angle=swiftshader',
  ],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});

for (const width of widths) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await context.newPage();
  const console_ = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') console_.push(`${m.type()}: ${m.text().slice(0, 160)}`);
  });
  page.on('pageerror', (e) => console_.push(`pageerror: ${String(e).slice(0, 160)}`));

  await page.addInitScript(() => {
    window.__lt = [];
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (e.duration > 50) window.__lt.push(Math.round(e.duration));
    }).observe({ entryTypes: ['longtask'] });
    window.__cls = 0;
    window.__shifts = [];
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) {
        if (e.hadRecentInput) continue;
        window.__cls += e.value;
        // Naming the source matters: a shift caused by a lazily loaded image
        // below the fold is a different defect from a hero that reflows.
        for (const src of e.sources ?? []) {
          const node = src.node;
          window.__shifts.push([
            Number(e.value.toFixed(4)),
            node ? `${node.tagName?.toLowerCase()}.${String(node.className || '').slice(0, 28)}` : '(detached)',
            Math.round(src.previousRect?.top ?? 0),
          ]);
        }
      }
    }).observe({ entryTypes: ['layout-shift'] });
    window.__lcp = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.__lcp = Math.max(window.__lcp, e.startTime);
    }).observe({ entryTypes: ['largest-contentful-paint'] });
  });

  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(2000);

  // LCP is read here, before the deliberate scroll walk. Reading it afterwards
  // would count images that only loaded because the walk asked for them, which
  // is not what a visitor's LCP is.
  const lcp = Math.round(await page.evaluate(() => window.__lcp));

  // Walk the page once so lazy sections, the sculpture host and any
  // intersection-triggered work all get a chance to run, then measure again.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(60);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);

  const m = await page.evaluate(() => ({
    height: document.documentElement.scrollHeight,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    cls: Number(window.__cls.toFixed(4)),
    shifts: window.__shifts.filter(([v]) => v >= 0.005).slice(0, 4),
    longTasks: window.__lt,
  }));

  console.log(
    JSON.stringify({
      width,
      height: m.height,
      overflow: m.overflow,
      lcpMs: lcp,
      cls: m.cls,
      clsSources: m.shifts,
      longTaskCount: m.longTasks.length,
      longestTaskMs: m.longTasks.length ? Math.max(...m.longTasks) : 0,
      console: console_,
    }),
  );

  await context.close();
}

await browser.close();
