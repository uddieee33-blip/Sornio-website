/*
 * W12.5 evidence capture.
 *
 *   npm run build && npm run preview -- --port 4173 &
 *   node scripts/capture-w12-5.mjs
 *
 * Every image below is a real rendered frame from a production `vite preview`
 * in headless Chromium with software WebGL (SwiftShader). No composed
 * screenshots, no sampled frames presented as frame-rate evidence: motion
 * frames are labelled by scroll position, and the perf numbers are lab
 * measurements from this machine, not field data from real devices.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium as playwright } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import AxeBuilder from '@axe-core/playwright';

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const output = process.env.EVIDENCE_DIR ?? 'artifacts/w12-5';
await mkdir(output, { recursive: true });
await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');

const browser = await playwright.launch({
  executablePath: await chromium.executablePath(),
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});

const ROUTES = [
  ['home', '/'],
  ['product', '/product'],
  ['reliability', '/reliability'],
  ['about', '/about'],
  ['support', '/support'],
  ['whats-new', '/whats-new'],
  ['downloads', '/downloads'],
  ['privacy', '/privacy'],
  ['terms', '/terms'],
  ['act', '/w12/a'],
];

const VIEWPORTS = [
  ['320', 320, 720],
  ['375', 375, 812],
  ['390', 390, 844],
  ['430', 430, 932],
  ['768', 768, 1024],
  ['1024', 1024, 768],
  ['1440', 1440, 1000],
  ['1920', 1920, 1080],
];

const report = {
  baseURL,
  browser: browser.version(),
  method:
    'Headless Chromium with software WebGL (SwiftShader) against a production `vite preview` build. Every PNG is a real browser frame. Motion frames are fixed scroll positions, not frame-rate evidence. Perf figures are local lab measurements.',
  generatedAt: new Date().toISOString(),
  build: null,
  typography: null,
  routes: [],
  viewports: [],
  act: [],
  accessibility: [],
  reducedMotion: null,
  webglFailure: null,
  contextLoss: null,
  performance: [],
  errors: [],
};

async function settle(page, ms = 1400) {
  await page.waitForTimeout(ms);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
}

const overflowProbe = () => {
  const de = document.documentElement;
  const clipped = (el) => {
    for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
      const cs = getComputedStyle(node);
      if (['auto', 'scroll', 'hidden', 'clip'].includes(cs.overflowX)) return true;
    }
    return false;
  };
  const bad = [];
  document.querySelectorAll('body *').forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed' || cs.visibility === 'hidden' || clipped(el)) return;
    const box = el.getBoundingClientRect();
    if (box.width > 1 && (box.right > de.clientWidth + 1.5 || box.left < -1.5)) {
      bad.push(`${el.tagName}.${String(el.className).slice(0, 48)}`);
    }
  });
  return { documentOverflow: de.scrollWidth - de.clientWidth, outsideColumn: bad.slice(0, 6) };
};

// ---------------------------------------------------------------- typography
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(`${baseURL}/`, { waitUntil: 'networkidle' });
  await settle(page);
  report.typography = await page.evaluate(async () => {
    const families = Array.from(document.fonts).map((f) => `${f.family} · ${f.weight} · ${f.style}`);
    const loaded = [];
    for (const spec of ['300 64px "Newsreader Variable"', 'italic 300 64px "Newsreader Variable"', '400 17px "Instrument Sans Variable"', '500 15px "Schibsted Grotesk Variable"']) {
      loaded.push({ spec, ok: document.fonts.check(spec) });
    }
    const familiesUsed = new Set();
    document.querySelectorAll('h1,h2,.lp-page-hero__title').forEach((el) => familiesUsed.add(getComputedStyle(el).fontFamily.split(',')[0].replace(/"/g, '')));
    return { declared: [...new Set(families)], checks: loaded, headingFamilies: [...familiesUsed] };
  });

  // Route-by-route captures at desktop and phone.
  for (const [name, route] of ROUTES) {
    for (const [w, width, height] of [['1440', 1440, 1000], ['390', 390, 844]]) {
      const p = await browser.newPage({ viewport: { width, height } });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
      await p.goto(`${baseURL}${route}`, { waitUntil: 'networkidle' });
      await settle(p, route === '/w12/a' ? 2200 : 900);
      await p.screenshot({ path: `${output}/${name}-${w}.png`, fullPage: true });
      const probe = await p.evaluate(overflowProbe);
      report.routes.push({
        route,
        viewport: w,
        height: await p.evaluate(() => document.documentElement.scrollHeight),
        ...probe,
        errors,
      });
      if (errors.length) report.errors.push({ route, viewport: w, errors });
      await p.close();
    }
  }
  await page.close();
}

// ------------------------------------------------------------------ viewports
for (const [name, width, height] of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
  await page.goto(`${baseURL}/`, { waitUntil: 'networkidle' });
  await settle(page, 1200);
  await page.screenshot({ path: `${output}/viewport-home-${name}.png` });
  const probe = await page.evaluate(overflowProbe);
  report.viewports.push({ name, width, height, ...probe, errors });
  if (errors.length) report.errors.push({ viewport: name, errors });
  await page.close();
}

// ------------------------------------------------------------- act: narrative
for (const [label, width, height] of [['1440', 1440, 1000], ['390', 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await settle(page, 2200);
  await page.screenshot({ path: `${output}/act-full-${label}.png`, fullPage: true });
  for (const fraction of [0, 0.14, 0.28, 0.4, 0.52, 0.64, 0.78, 0.9, 1]) {
    await page.evaluate((f) => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.round(total * f), behavior: 'instant' });
    }, fraction);
    await page.waitForTimeout(850);
    await page.screenshot({ path: `${output}/act-motion-${label}-${String(Math.round(fraction * 100)).padStart(3, '0')}.png` });
    report.act.push({
      viewport: label,
      fraction,
      y: await page.evaluate(() => Math.round(window.scrollY)),
      sculptureProgress: await page.evaluate(() => document.querySelector('.sp-sculpture')?.dataset.progress ?? null),
      fieldClip: await page.evaluate(() => {
        const el = document.querySelector('.sp-field__word');
        return el ? getComputedStyle(el).clipPath : null;
      }),
    });
  }
  await page.close();
}

// -------------------------------------------------------------- accessibility
for (const [width, height] of [[390, 844], [1440, 1000], [768, 1024]]) {
  for (const [, route] of ROUTES) {
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    await page.goto(`${baseURL}${route}`, { waitUntil: 'networkidle' });
    await settle(page, route === '/w12/a' ? 2000 : 700);
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    report.accessibility.push({
      route,
      width,
      violations: result.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })),
    });
    await context.close();
  }
}

// Keyboard: tab through the concept route and record reading order.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await settle(page, 2000);
  const stops = [];
  for (let i = 0; i < 18; i += 1) {
    await page.keyboard.press('Tab');
    stops.push(
      await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return 'body';
        const hidden = el.closest('[inert]') ? ' (inert!)' : '';
        return `${el.tagName.toLowerCase()}:${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40)}${hidden}`;
      }),
    );
  }
  report.keyboard = stops;
  await page.close();
}

// --------------------------------------------------------------- reduced motion
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await settle(page, 1500);
  report.reducedMotion = {
    canvases: await page.locator('.sp-sculpture canvas').count(),
    posterVisible: await page.locator('.sp-fallback').isVisible(),
    fieldClip: await page.locator('.sp-field__word').evaluate((el) => getComputedStyle(el).clipPath),
    fieldVisible: await page.locator('.sp-field__word').isVisible(),
    fragmentsOpaque: await page.locator('.sp-fragment').evaluateAll((els) =>
      els.every((el) => Number(getComputedStyle(el).opacity) > 0.95),
    ),
    docHeight: await page.evaluate(() => document.documentElement.scrollHeight),
  };
  await page.screenshot({ path: `${output}/reduced-motion-act-1440.png`, fullPage: true });
  await page.close();
}

// ------------------------------------------------------------- WebGL failure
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
  await settle(page, 1500);
  report.webglFailure = {
    posterVisible: await page.locator('.sp-fallback').isVisible(),
    canvases: await page.locator('.sp-sculpture canvas').count(),
    h1: await page.locator('h1').innerText(),
  };
  await page.screenshot({ path: `${output}/webgl-failure-act-1440.png` });
  await page.close();
}

// -------------------------------------------------------------- context loss
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(`${baseURL}/w12/a`, { waitUntil: 'networkidle' });
  await settle(page, 2000);
  await page.evaluate(() => {
    const canvas = document.querySelector('.sp-sculpture canvas');
    const gl = canvas?.getContext('webgl2') ?? canvas?.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  });
  await page.waitForTimeout(900);
  report.contextLoss = {
    posterVisible: await page.locator('.sp-fallback').isVisible(),
    ready: await page.locator('.sp-sculpture').evaluate((el) => el.classList.contains('sp-sculpture--ready')),
  };
  await page.screenshot({ path: `${output}/context-loss-act-1440.png` });
  await page.close();
}

// ------------------------------------------------------------------ performance
for (const [label, width, height, route] of [
  ['home-desktop', 1440, 1000, '/'],
  ['home-mobile', 390, 844, '/'],
  ['act-desktop', 1440, 1000, '/w12/a'],
  ['act-mobile', 390, 844, '/w12/a'],
]) {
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
  await page.goto(`${baseURL}${route}`, { waitUntil: 'networkidle' });
  await settle(page, route === '/w12/a' ? 2000 : 900);
  const load = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    return {
      lcp: Math.round(window.__perf.lcp),
      cls: Number(window.__perf.cls.toFixed(4)),
      longTasks: window.__perf.longTasks,
      domContentLoaded: Math.round(nav.domContentLoadedEventEnd),
      transferredBytes: performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || 0), 0),
      heapMB: performance.memory ? Number((performance.memory.usedJSHeapSize / 1048576).toFixed(1)) : null,
    };
  });
  await page.evaluate(() => (window.__perf.longTasks = []));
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
  const scrollLongTasks = await page.evaluate(() => window.__perf.longTasks);
  // Reversibility: returning to the top must land on the same first frame.
  await page.waitForTimeout(600);
  const topState = await page.evaluate(() => ({
    y: Math.round(window.scrollY),
    act: getComputedStyle(document.querySelector('.sp') ?? document.body).getPropertyValue('--act').trim() || null,
  }));
  report.performance.push({ label, route, ...load, scrollLongTasks, topState });
  await page.close();
}

// Broken-link and asset check across every route.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const failures = [];
  page.on('response', (res) => {
    if (res.status() >= 400) failures.push(`${res.status()} ${res.url()}`);
  });
  const links = new Set();
  for (const [, route] of ROUTES) {
    await page.goto(`${baseURL}${route}`, { waitUntil: 'networkidle' });
    await settle(page, 500);
    (await page.evaluate(() => [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href')))).forEach((h) => links.add(h));
  }
  for (const link of links) {
    const res = await page.goto(`${baseURL}${link}`, { waitUntil: 'domcontentloaded' });
    if (!res || res.status() >= 400) failures.push(`${res?.status()} ${link}`);
  }
  report.links = { checked: links.size, failures, networkFailures: failures.filter((f) => !f.startsWith('404 /')) };
  await page.close();
}

report.build = JSON.parse(await (await import('node:fs/promises')).readFile('package.json', 'utf8')).version;

await writeFile(`${output}/report.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({
  routes: report.routes.length,
  viewports: report.viewports.length,
  axe: report.accessibility.map((a) => `${a.route}@${a.width}:${a.violations.length}`),
  errors: report.errors,
  perf: report.performance.map((p) => `${p.label} lcp=${p.lcp} cls=${p.cls} heap=${p.heapMB}`),
  links: report.links,
}, null, 2));
await browser.close();
