import { mkdir, writeFile } from 'node:fs/promises';
import { chromium as playwrightChromium } from '@playwright/test';
import bundledChromium, { inflate } from '@sparticuz/chromium';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const output = process.env.EVIDENCE_DIR ?? 'artifacts/w05';
const executablePath = await bundledChromium.executablePath();
const binPath = new URL('../node_modules/@sparticuz/chromium/bin/', import.meta.url);
await inflate(new URL('al2023.tar.br', binPath).pathname);
process.env.LD_LIBRARY_PATH = `/tmp/al2023/lib:${process.env.LD_LIBRARY_PATH ?? ''}`;
const args = ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'];
const browser = await playwrightChromium.launch({ headless: true, executablePath, args });
const sourceRevision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const sourceDiff = execFileSync('git', ['diff', '--binary', 'HEAD'], { encoding: 'buffer' });
const workingTreeDigest = createHash('sha256').update(sourceDiff).digest('hex');

async function savePage(route, folder, name, viewport, options = {}) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: options.reducedMotion ? 'reduce' : 'no-preference', isMobile: options.isMobile ?? false, hasTouch: options.hasTouch ?? false });
  await page.goto(`${baseURL}${route}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  if (options.scrollTo) await page.locator(options.scrollTo).scrollIntoViewIfNeeded();
  await page.waitForTimeout(options.wait ?? 900);
  const dimensions = await page.evaluate(() => ({ viewport: [innerWidth, innerHeight], document: [document.documentElement.scrollWidth, document.documentElement.scrollHeight] }));
  if (dimensions.document[0] > dimensions.viewport[0]) throw new Error(`${name} horizontal overflow: ${JSON.stringify(dimensions)}`);
  await mkdir(`${output}/${folder}`, { recursive: true });
  await page.screenshot({ path: `${output}/${folder}/${name}.png`, fullPage: Boolean(options.fullPage) });
  await page.close();
  console.log(`${output}/${folder}/${name}.png ${JSON.stringify(dimensions)}`);
  return { file: `${folder}/${name}.png`, route, viewport, ...dimensions };
}

const evidence = [];
evidence.push(await savePage('/', 'desktop', 'hero-opening', { width: 1440, height: 1000 }, { wait: 1100 }));
evidence.push(await savePage('/', 'desktop', 'numbers-story', { width: 1440, height: 1000 }, { scrollTo: '#numbers', wait: 3400 }));
evidence.push(await savePage('/', 'desktop', 'india-story', { width: 1440, height: 1000 }, { scrollTo: '#india', wait: 1200 }));
evidence.push(await savePage('/', 'desktop', 'closing-standard', { width: 1440, height: 1000 }, { scrollTo: '.closing-chapter', wait: 1200 }));
evidence.push(await savePage('/', 'mobile', 'numbers-story', { width: 390, height: 844 }, { isMobile: true, hasTouch: true, scrollTo: '#numbers', wait: 3400 }));
evidence.push(await savePage('/', 'mobile', 'india-story', { width: 390, height: 844 }, { isMobile: true, hasTouch: true, scrollTo: '#india', wait: 1200 }));
evidence.push(await savePage('/', 'mobile', 'hero-opening', { width: 390, height: 844 }, { isMobile: true, hasTouch: true, wait: 1100 }));
evidence.push(await savePage('/', 'ipad', 'numbers-story', { width: 820, height: 1180 }, { isMobile: true, hasTouch: true, scrollTo: '#numbers', wait: 3400 }));
evidence.push(await savePage('/', 'desktop', 'numbers-story-reduced-motion', { width: 1440, height: 1000 }, { reducedMotion: true, scrollTo: '#numbers', wait: 600 }));

await browser.close();
await writeFile(`${output}/refinement-evidence.json`, `${JSON.stringify({
  generatedAt: new Date().toISOString(),
  environment: { browser: 'Bundled Chromium, headless software-rendered SwiftShader', baseURL, sourceRevision, workingTreeDiffSha256: workingTreeDigest, viewportUnit: 'CSS px', deviceScaleFactor: 1 },
  captures: evidence,
  limitations: ['Chromium viewport/device emulation only; no physical iPadOS or iPhone Safari validation was available.', 'Software-rendered Chromium cannot establish real-device frame rate or battery use.', 'The local build is not a production deployment.'],
}, null, 2)}\n`);
console.log(`W05 refinement evidence complete: ${evidence.length} screenshots.`);
