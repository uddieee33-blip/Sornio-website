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
  if (options.disableWebGL) await page.addInitScript(() => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function safeFallback(type, ...args) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      return originalGetContext.call(this, type, ...args);
    };
  });
  await page.goto(`${baseURL}${route}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  if (options.menuOpen) await page.getByRole('button', { name: 'Open navigation' }).click();
  if (options.scrollTo) await page.locator(options.scrollTo).scrollIntoViewIfNeeded();
  if (options.scrollProgress !== undefined) await page.locator('.clarity-chapter').evaluate((section, progress) => {
    const sticky = section.querySelector('.clarity-sticky');
    const travel = section.offsetHeight - sticky.offsetHeight;
    window.scrollTo({ top: section.offsetTop + travel * progress, behavior: 'instant' });
  }, options.scrollProgress);
  if (options.scenePointer) await page.locator('.hero-stage').hover({ position: options.scenePointer });
  await page.waitForTimeout(options.wait ?? 700);
  const dimensions = await page.evaluate(() => ({ viewport: [innerWidth, innerHeight], document: [document.documentElement.scrollWidth, document.documentElement.scrollHeight] }));
  if (dimensions.document[0] > dimensions.viewport[0]) throw new Error(`${name} horizontal overflow: ${JSON.stringify(dimensions)}`);
  await mkdir(`${output}/${folder}`, { recursive: true });
  await page.screenshot({ path: `${output}/${folder}/${name}.png`, fullPage: Boolean(options.fullPage), animations: 'disabled' });
  if (options.captureScene) {
    const sceneData = await page.locator('.orbit-scene canvas').evaluate((canvas) => canvas.toDataURL('image/png'));
    await mkdir(`${output}/3d`, { recursive: true });
    await writeFile(`${output}/3d/${options.captureScene}.png`, Buffer.from(sceneData.split(',')[1], 'base64'));
  }
  const scene = await page.locator('.orbit-scene').count() ? await page.locator('.orbit-scene').evaluate((element) => ({ canvasCount: element.querySelectorAll('canvas').length, canvasSize: element.querySelector('canvas') ? [element.querySelector('canvas').width, element.querySelector('canvas').height] : null, visible: element.dataset.sceneVisible ?? null })) : null;
  await page.close();
  console.log(`${output}/${folder}/${name}.png ${JSON.stringify({ ...dimensions, scene })}`);
  return { file: `${folder}/${name}.png`, route, viewport, ...dimensions, scene };
}

const evidence = [];
for (const [folder, width, height, options] of [
  ['desktop', 1440, 1000, { captureScene: 'hero-assembly-desktop', scenePointer: { x: 490, y: 390 } }],
  ['ipad', 820, 1180, { isMobile: true, hasTouch: true }],
  ['mobile', 390, 844, { isMobile: true, hasTouch: true }],
]) {
  evidence.push(await savePage('/', folder, 'homepage', { width, height }, options));
}
evidence.push(await savePage('/', 'desktop', '3d-static-fallback', { width: 1440, height: 1000 }, { disableWebGL: true }));
evidence.push(await savePage('/', 'desktop', 'homepage-full', { width: 1440, height: 1000 }, { fullPage: true, wait: 300 }));
evidence.push(await savePage('/', 'desktop', 'motion-graphics-gathering', { width: 1440, height: 1000 }, { scrollTo: '.clarity-chapter', scrollProgress: 0.35 }));
evidence.push(await savePage('/', 'desktop', 'motion-graphics-assembled', { width: 1440, height: 1000 }, { scrollTo: '.clarity-chapter', scrollProgress: 0.78 }));
evidence.push(await savePage('/', 'desktop', 'product-concept', { width: 1440, height: 1000 }, { scrollTo: '#product' }));
evidence.push(await savePage('/our-story', 'desktop', 'founder-story', { width: 1440, height: 1000 }));
evidence.push(await savePage('/product', 'desktop', 'product-experience', { width: 1440, height: 1000 }));
evidence.push(await savePage('/downloads', 'desktop', 'download-center', { width: 1440, height: 1000 }));
evidence.push(await savePage('/whats-new', 'desktop', 'whats-new', { width: 1440, height: 1000 }));
evidence.push(await savePage('/support', 'desktop', 'support', { width: 1440, height: 1000 }));
evidence.push(await savePage('/', 'mobile', 'navigation-open', { width: 390, height: 844 }, { isMobile: true, hasTouch: true, menuOpen: true }));
evidence.push(await savePage('/', 'desktop', 'reduced-motion-homepage', { width: 1440, height: 1000 }, { reducedMotion: true, captureScene: 'reduced-motion-static-scene' }));
evidence.push(await savePage('/downloads', 'mobile', 'download-center', { width: 390, height: 844 }, { isMobile: true, hasTouch: true }));

await mkdir(`${output}/video`, { recursive: true });
const motionPage = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
const recorderPage = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
await recorderPage.setContent('<canvas id="capture" width="1280" height="800"></canvas>');
await recorderPage.evaluate(() => {
  const canvas = document.querySelector('#capture');
  const stream = canvas.captureStream(12);
  const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' });
  window.__captureChunks = [];
  window.__captureRecorder = recorder;
  recorder.addEventListener('dataavailable', (event) => { if (event.data.size) window.__captureChunks.push(event.data); });
  window.__captureDone = new Promise((resolve) => recorder.addEventListener('stop', async () => {
    const blob = new Blob(window.__captureChunks, { type: 'video/webm' });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = '';
    for (let start = 0; start < bytes.length; start += 0x8000) binary += String.fromCharCode(...bytes.subarray(start, start + 0x8000));
    window.__captureBase64 = btoa(binary);
    resolve();
  }, { once: true }));
  recorder.start();
  window.__drawCaptureFrame = async (base64) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${base64}`)).blob());
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
  };
});
await motionPage.goto(baseURL, { waitUntil: 'networkidle' });
await motionPage.evaluate(() => document.fonts.ready);
await motionPage.waitForTimeout(350);
const recordFrame = async () => {
  const image = await motionPage.screenshot({ animations: 'disabled' });
  await recorderPage.evaluate((base64) => window.__drawCaptureFrame(base64), image.toString('base64'));
  await motionPage.waitForTimeout(90);
};
for (let frame = 0; frame < 5; frame += 1) await recordFrame();
const chapter = motionPage.locator('.clarity-chapter');
const metrics = await chapter.evaluate((element) => ({ top: element.offsetTop, travel: element.offsetHeight - element.querySelector('.clarity-sticky').offsetHeight }));
for (let frame = 0; frame <= 24; frame += 1) {
  const progress = 0.04 + frame / 24 * 0.78;
  await motionPage.evaluate(({ top, travel, progress: value }) => window.scrollTo({ top: top + travel * value, behavior: 'instant' }), { ...metrics, progress });
  await motionPage.waitForTimeout(70);
  await recordFrame();
}
await motionPage.locator('#product').scrollIntoViewIfNeeded();
await motionPage.waitForTimeout(250);
for (const label of ['Billing', 'Inventory', 'Purchasing']) {
  await motionPage.getByRole('button', { name: new RegExp(label) }).click();
  for (let frame = 0; frame < 3; frame += 1) await recordFrame();
}
await recorderPage.evaluate(() => window.__captureRecorder.stop());
await recorderPage.waitForFunction(() => Boolean(window.__captureBase64), { timeout: 20000 });
const videoBase64 = await recorderPage.evaluate(() => window.__captureBase64);
await writeFile(`${output}/video/motion-demonstration.webm`, Buffer.from(videoBase64, 'base64'));
await motionPage.close();
await recorderPage.close();
await browser.close();

const manifest = {
  generatedAt: new Date().toISOString(),
  environment: { browser: 'Bundled Chromium, headless software-rendered SwiftShader', baseURL, sourceRevision, workingTreeDiffSha256: workingTreeDigest, viewportUnit: 'CSS px', deviceScaleFactor: 1 },
  captures: evidence,
  motionRecording: { file: 'video/motion-demonstration.webm', viewport: [1280, 800], sourceRevision, workingTreeDiffSha256: workingTreeDigest, note: 'Recorded from the actual local production build; scroll assembly and interactive product selector. Not a staged concept animation.' },
  limitations: ['Chromium viewport/device emulation only; no physical iPadOS or iPhone Safari validation was available.', 'Software-rendered Chromium cannot establish real-device frame rate or battery use.', 'The local build is not a production deployment.'],
};
await writeFile(`${output}/evidence-manifest.json`, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`W05 evidence complete: ${evidence.length} screenshots and one motion recording.`);
