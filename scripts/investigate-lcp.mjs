/**
 * W13.2 · controlled performance investigation (brief §12).
 *
 *   node scripts/investigate-lcp.mjs
 *
 * Continues the W13-era LCP investigation with controlled comparisons:
 *   - cold load (fresh context) vs warm load (cache primed)
 *   - poster visibility timing (fetch -> decode -> paint)
 *   - canvas readiness (sornio:sculpture-ready)
 *   - LCP candidate attribution (every entry + its element)
 *   - resource waterfall (startup-critical subset)
 *   - CPU contention (busy sibling pages)
 *   - font loading, main-thread long tasks, layout stability
 *   - mobile rendering profile
 *
 * Measurement artifact vs user-visible regression is separated in the report:
 * the poster-first contract is verified by pixel capture, and the LCP entries
 * are attributed element-by-element so the number can be traced to what the
 * visitor actually waits for.
 *
 * Output: artifacts/w13-2/perf/investigation.json
 */
import { chromium as pw } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const OUT = 'artifacts/w13-2/perf';
mkdirSync(OUT, { recursive: true });

await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader-webgl', '--disable-gpu-sandbox', '--no-sandbox'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});

function initScript() {
  window.__perf = { lcp: [], paint: {}, ready: null, longTasks: [], shifts: [], fonts: null };
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      window.__perf.lcp.push({
        t: Math.round(e.startTime),
        size: e.size,
        el: e.element ? e.element.tagName : '?',
        cls: e.element ? String(e.element.className && e.element.className.baseVal !== undefined ? e.element.className.baseVal : e.element.className).slice(0, 40) : '',
      });
    }
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) window.__perf.paint[e.name] = Math.round(e.startTime);
  }).observe({ type: 'paint', buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) window.__perf.longTasks.push(Math.round(e.duration));
  }).observe({ type: 'longtask', buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.shifts.push(Number(e.value.toFixed(4)));
  }).observe({ type: 'layout-shift', buffered: true });
  window.addEventListener('sornio:sculpture-ready', () => {
    window.__perf.ready = Math.round(performance.now());
  });
}

async function scenario(name, { viewport, hasTouch = false, warm = false, contend = false, settleMs = 3000 }) {
  const context = await browser.newContext({ viewport, hasTouch });
  await context.addInitScript(initScript);
  const page = await context.newPage();
  if (warm) {
    // prime: one full visit, then a fresh page in the same context (cached)
    const prime = await context.newPage();
    await prime.goto(BASE + '/', { waitUntil: 'load' });
    await prime.waitForTimeout(settleMs);
    await prime.close();
  }
  let busyPages = [];
  if (contend) {
    busyPages = await Promise.all([0, 1, 2].map(async () => {
      const p = await context.newPage();
      await p.goto('data:text/html,<script>const t=()=>{for(let i=0;i<2e6;i++)Math.sqrt(i);requestAnimationFrame(t)};t()</script>');
      return p;
    }));
  }
  const started = Date.now();
  const response = await page.goto(BASE + '/', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready).then((fonts) => {}).catch(() => {});
  await page.waitForTimeout(settleMs);
  // poster pixel presence (the poster-first contract, verified not assumed)
  const posterFile = `${OUT}/poster-${name}.png`;
  await page.locator('.sp-fallback').first().screenshot({ path: posterFile }).catch(() => {});
  const metrics = await page.evaluate(() => {
    const p = window.__perf;
    const resources = performance.getEntriesByType('resource')
      .filter((r) => /\.(woff2|js|webp|css)/.test(r.name))
      .map((r) => ({ n: r.name.split('/').pop().slice(0, 44), s: Math.round(r.startTime), e: Math.round(r.responseEnd), t: r.transferSize }));
    const img = document.querySelector('.sp-fallback');
    return {
      fcp: p.paint['first-contentful-paint'] ?? null,
      lcpEntries: p.lcp,
      sceneReadyAt: p.ready,
      longTasks: { count: p.longTasks.length, totalMs: p.longTasks.reduce((a, b) => a + b, 0) },
      cls: Number(p.shifts.reduce((a, b) => a + b, 0).toFixed(4)),
      poster: img ? { complete: img.complete, naturalWidth: img.naturalWidth, src: img.currentSrc.split('/').pop() } : null,
      fontsReady: Math.round(performance.now()),
      resources,
    };
  });
  const wallMs = Date.now() - started;
  await Promise.all(busyPages.map((p) => p.close().catch(() => {})));
  await context.close();
  return { name, viewport, warm, contend, httpStatus: response?.status() ?? null, wallMs, ...metrics, posterFile };
}

const results = [];
results.push(await scenario('desktop-cold', { viewport: { width: 1440, height: 1000 } }));
results.push(await scenario('desktop-warm', { viewport: { width: 1440, height: 1000 }, warm: true }));
results.push(await scenario('desktop-contention', { viewport: { width: 1440, height: 1000 }, contend: true, settleMs: 4000 }));
results.push(await scenario('mobile-cold', { viewport: { width: 390, height: 844 }, hasTouch: true }));
await browser.close();

// pixel verification: the poster screenshot must be painted, not blank
for (const r of results) {
  try {
    const raw = execFileSync('convert', [r.posterFile, '-resize', '1x20!', '-colorspace', 'Gray', '-depth', '8', 'gray:-'], { maxBuffer: 1 << 24 });
    let bg = 0;
    for (const v of raw) if (v >= 8 && v <= 34) bg += 1;
    r.posterPainted = bg / raw.length < 0.95;
  } catch {
    r.posterPainted = false;
  }
}

const report = {
  pass: 'W13.2',
  commit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  method: 'Controlled scenarios against the local Vite production preview in software-rendered Chromium (SwiftShader): cold vs warm, CPU contention (3 busy sibling pages), mobile 390x844 touch. LCP entries carry element attribution. Poster-first verified by element screenshots (posterPainted). NOT field data, NOT Lighthouse, NOT physical devices.',
  scenarios: results,
};
writeFileSync(`${OUT}/investigation.json`, `${JSON.stringify(report, null, 2)}\n`);
for (const r of results) {
  const last = r.lcpEntries.at(-1);
  console.log(`${r.name}: FCP ${r.fcp} · LCP ${last ? `${last.t} (${last.el}.${last.cls})` : '—'} · ready ${r.sceneReadyAt} · CLS ${r.cls} · poster ${r.posterPainted ? 'painted' : 'MISSING'}`);
}
