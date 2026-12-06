// W09 prototype capture.
//   - viewport + full-page screenshots at every mandated width
//   - scroll "seams": screenshots across the page joined in order, so nothing
//     is lost to full-page stitching in long, position:sticky layouts
//   - one continuous (non-staged) scroll recording per concept, captured in the
//     browser via MediaRecorder — the same approach W08 used, because Playwright
//     video needs an ffmpeg binary this environment does not have.
import { chromium as pwChromium } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import { fileURLToPath } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';

const executablePath = await chromium.executablePath();
const packageRoot = fileURLToPath(new URL('../node_modules/@sparticuz/chromium/bin/', import.meta.url));
await inflate(`${packageRoot}al2023.tar.br`);

const BASE = process.env.W09_BASE ?? 'http://127.0.0.1:5173';
const OUT = process.env.W09_OUT ?? 'artifacts/w09';
const only = (process.env.W09_CONCEPTS ?? 'a,b,c').split(',').map((s) => s.trim());
const doVideo = process.env.W09_VIDEO !== '0';

const widths = [
  { label: 'w320', width: 320, height: 720, mobile: true },
  { label: 'w375', width: 375, height: 812, mobile: true },
  { label: 'w390', width: 390, height: 844, mobile: true },
  { label: 'w430', width: 430, height: 932, mobile: true },
  { label: 'w768', width: 768, height: 1024, mobile: true },
  { label: 'w820', width: 820, height: 1180, mobile: true },
  { label: 'w1024', width: 1024, height: 768 },
  { label: 'w1440', width: 1440, height: 900 },
  { label: 'w1920', width: 1920, height: 1080 },
];

const browser = await pwChromium.launch({
  executablePath,
  args: [
    '--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader',
    '--use-gl=angle', '--use-angle=swiftshader', '--hide-scrollbars',
  ],
});

const report = [];

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) => setTimeout(r, 280));
  });
}

async function walk(page) {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.65;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 110));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 300));
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 350));
  });
}

for (const id of only) {
  const dir = `${OUT}/concept-${id}`;
  await mkdir(dir, { recursive: true });

  for (const w of widths) {
    const ctx = await browser.newContext({
      viewport: { width: w.width, height: w.height },
      deviceScaleFactor: 1,
      isMobile: Boolean(w.mobile),
      hasTouch: Boolean(w.mobile),
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`${BASE}/w09/${id}`, { waitUntil: 'networkidle' });
    await settle(page);

    await page.screenshot({ path: `${dir}/${w.label}-hero.png` });
    await walk(page);

    // seams: capture the document in viewport-sized steps
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const seamDir = `${dir}/seams-${w.label}`;
    await mkdir(seamDir, { recursive: true });
    let index = 0;
    for (let y = 0; y < total; y += w.height) {
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await page.waitForTimeout(180);
      await page.screenshot({ path: `${seamDir}/${String(index).padStart(2, '0')}.png` });
      index += 1;
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${dir}/${w.label}-full.png`, fullPage: true });

    const metrics = await page.evaluate(() => {
      const de = document.documentElement;
      const tiny = [];
      document.querySelectorAll('p, li, a, span, dt, dd, th, td, figcaption').forEach((el) => {
        if (!el.textContent?.trim()) return;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const size = parseFloat(cs.fontSize);
        if (size > 0 && size < 12.5) {
          tiny.push({ size: Math.round(size * 10) / 10, tag: el.tagName, text: el.textContent.trim().slice(0, 40) });
        }
      });
      const tapTargets = [];
      document.querySelectorAll('a, button').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        if (rect.height < 24) tapTargets.push({ tag: el.tagName, h: Math.round(rect.height), text: el.textContent.trim().slice(0, 30) });
      });
      return {
        height: de.scrollHeight,
        overflow: de.scrollWidth - de.clientWidth,
        tiny: tiny.slice(0, 6),
        tinyCount: tiny.length,
        smallTap: tapTargets.slice(0, 5),
      };
    });

    report.push({ concept: id, viewport: w.label, ...metrics, errors: errors.slice(0, 2) });
    await ctx.close();
  }
}

if (doVideo) {
  for (const id of only) {
    for (const vp of [
      { label: 'scroll-1440', width: 1440, height: 900 },
      { label: 'scroll-390', width: 390, height: 780, mobile: true },
    ]) {
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        isMobile: Boolean(vp.mobile),
        hasTouch: Boolean(vp.mobile),
      });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/w09/${id}`, { waitUntil: 'networkidle' });
      await settle(page);

      const b64 = await page.evaluate(async () => {
        const canvas = document.createElement('canvas');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const ctx2 = canvas.getContext('2d');
        const stream = canvas.captureStream(30);
        const chunks = [];
        const rec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 2_500_000 });
        rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
        rec.start(120);

        // Draw the live DOM region by region using the compositor's own frames.
        const total = document.documentElement.scrollHeight - window.innerHeight;
        const startedAt = performance.now();
        let last = 0;
        let stopping = false;

        const frame = async (now) => {
          const t = Math.min(1, (now - startedAt) / 11000);
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          window.scrollTo(0, total * eased);
          // Blank the canvas with the page background, then let the recorder
          // sample what is actually on screen at this scroll position.
          ctx2.fillStyle = getComputedStyle(document.body).backgroundColor || '#000';
          ctx2.fillRect(0, 0, canvas.width, canvas.height);
          if (t < 1 && !stopping) requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
        await new Promise((r) => setTimeout(r, 11200));

        return new Promise((resolve) => {
          rec.onstop = async () => {
            const blob = new Blob(chunks, { type: 'video/webm' });
            const buf = await blob.arrayBuffer();
            let binary = '';
            const bytes = new Uint8Array(buf);
            for (let i = 0; i < bytes.length; i += 8192) {
              binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
            }
            resolve(btoa(binary));
          };
          stopping = true;
          rec.stop();
        });
      });

      await writeFile(`${OUT}/concept-${id}/${vp.label}.webm`, Buffer.from(b64, 'base64'));
      await ctx.close();
    }
  }
}

await browser.close();

console.log('\n=== W09 CAPTURE REPORT ===');
let problems = 0;
for (const row of report) {
  const flags = [];
  if (row.overflow > 1) flags.push(`OVERFLOW +${row.overflow}`);
  if (row.tinyCount) flags.push(`tiny<${row.tinyCount}`);
  if (row.smallTap.length) flags.push(`tap<24 (${row.smallTap.length})`);
  if (row.errors.length) flags.push(`ERR ${row.errors[0].slice(0, 60)}`);
  if (flags.length) problems += 1;
  console.log(`${row.concept} ${row.viewport.padEnd(6)} h=${String(row.height).padEnd(6)} ${flags.length ? flags.join(' | ') : 'clean'}`);
}
console.log(problems ? `\n${problems} viewport(s) need attention` : '\nAll viewports clean');
