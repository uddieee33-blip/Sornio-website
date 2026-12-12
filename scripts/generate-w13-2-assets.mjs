/**
 * W13.2 identity assets — raster derivatives and social-preview cards.
 *
 *   node scripts/generate-w13-2-assets.mjs        (write)
 *   node scripts/generate-w13-2-assets.mjs --check (verify, non-zero on drift)
 *
 * Mirrors the scripts/rasterise-identity.mjs discipline without touching the
 * W12.3 pipeline it guards:
 *   - geometry comes from the generated identity modules (never re-derived),
 *   - a small size is rasterised at 4x and downsampled with Lanczos,
 *   - the social-preview cards are pure geometry (no text -> no font drift).
 *
 * Outputs:
 *   public/brand/w13-2/F2-refined/{favicon-32,favicon-16,app-icon-180}.png
 *   public/brand/w13-2/F2-refined/social-preview-1200x630.png
 *   public/brand/w12-3/social-preview-1200x630.png   (control identity card)
 */
import { chromium as pw } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const check = process.argv.includes('--check');
const F2DIR = 'public/brand/w13-2/F2-refined';
const C3DIR = 'public/brand/w12-3';

const f2 = await import('../src/brand/identityF2.generated.js');
const control = await import('../src/w12/identity.js');

const PAPER = '#0D0C0B';
const INK = '#ECE8E0';
const CHAMP = '#c7b299';

function socialCard(symbolPath, symbolViewBox, lockupViewBox, symT, wmT, wmPath) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<title>Sornio social preview</title>
<rect width="1200" height="630" fill="${PAPER}"/>
<rect x="120" y="500" width="960" height="2" fill="${CHAMP}"/>
<g fill="${INK}" transform="translate(120 380) scale(6.4)">
  <g transform="${symT}"><path d="${symbolPath}"/></g>
  <path transform="${wmT}" d="${wmPath}"/>
</g>
</svg>`;
}

const jobs = [
  { src: `${F2DIR}/favicon.svg`, out: `${F2DIR}/favicon-32.png`, size: 32 },
  { src: `${F2DIR}/favicon.svg`, out: `${F2DIR}/favicon-16.png`, size: 16 },
  { src: `${F2DIR}/app-icon-180.svg`, out: `${F2DIR}/app-icon-180.png`, size: 180 },
];
const cards = [
  {
    out: `${F2DIR}/social-preview-1200x630.png`,
    svg: socialCard(f2.SYMBOL_PATH, f2.SYMBOL_VIEWBOX, f2.LOCKUP_VIEWBOX,
      f2.LOCKUP_SYMBOL_TRANSFORM, f2.LOCKUP_WORDMARK_TRANSFORM, f2.WORDMARK_PATH),
  },
  {
    out: `${C3DIR}/social-preview-1200x630.png`,
    svg: socialCard(control.SYMBOL_PATH, '2.55 4 42.9 40', control.LOCKUP_VIEWBOX,
      control.LOCKUP_SYMBOL_TRANSFORM, control.LOCKUP_WORDMARK_TRANSFORM, control.WORDMARK_PATH),
  },
];

if (!check) {
  await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
  const browser = await pw.launch({
    executablePath: await chromium.executablePath(),
    args: ['--no-sandbox', '--disable-gpu-sandbox', '--force-color-profile=srgb'],
    env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
  });
  const page = await browser.newPage();

  async function render(svgText, out, width, height) {
    await page.setViewportSize({ width, height });
    await page.setContent(`<body style="margin:0;background:transparent">${svgText}</body>`);
    const buf = await page.screenshot({ omitBackground: false });
    const tmp = `${out}.raw.png`;
    writeFileSync(tmp, buf);
    execFileSync('convert', [tmp, '-resize', `${width}x${height}!`, out]);
    execFileSync('rm', [tmp]);
  }

  for (const job of jobs) {
    const svgText = readFileSync(job.src, 'utf8');
    const n = job.size * 4;
    await render(svgText, job.out, n, n);
    // Lanczos downsample to the true size (the 4x rule)
    execFileSync('convert', [job.out, '-resize', `${job.size}x${job.size}!`, job.out]);
  }
  for (const card of cards) {
    await render(card.svg, card.out, 1200, 630);
  }
  await browser.close();
}

// Integrity model: browser-rendered PNG bytes are NOT bit-reproducible across
// runs (GPU/antialiasing variance), so the manifest binds each PNG to the hash
// of the deterministic SVG geometry it renders plus its exact pixel size.
// Byte-level reproducibility is enforced where it is real: the SVG masters and
// the generated module (scripts/validate-w13-2-identity.mjs).
const results = [];
const sha16h = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 16);
for (const job of jobs) {
  results.push({ out: job.out, svgSha: sha16h(readFileSync(job.src)), w: job.size, h: job.size });
}
for (const card of cards) {
  results.push({ out: card.out, svgSha: sha16h(card.svg), w: 1200, h: 630 });
}

if (check) {
  // --check verifies the PNGs still correspond to the current geometry and
  // carry the expected dimensions (no re-render — rendering is not bit-stable).
  const manifest = 'public/brand/w13-2/assets-manifest.json';
  const prev = JSON.parse(readFileSync(manifest, 'utf8'));
  const issues = [];
  for (const r of results) {
    const p = prev[r.out];
    if (!p) { issues.push(`missing from manifest: ${r.out}`); continue; }
    if (p.svgSha !== r.svgSha) issues.push(`geometry drift: ${r.out}`);
    const dims = execFileSync('identify', ['-format', '%wx%h', r.out]).toString();
    if (dims !== `${r.w}x${r.h}`) issues.push(`dimension drift: ${r.out} (${dims})`);
  }
  if (issues.length) {
    console.error('DRIFT:', issues.join(', '));
    process.exit(1);
  }
  console.log('PASS — W13.2 raster assets match the identity geometry and sizes');
} else {
  const manifest = Object.fromEntries(results.map((r) => [r.out, { svgSha: r.svgSha, w: r.w, h: r.h }]));
  writeFileSync('public/brand/w13-2/assets-manifest.json', `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`wrote ${results.length} assets`);
}
