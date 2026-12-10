import { test, expect } from '@playwright/test';

const RETIRED = ['Set the standard.', 'Small business, big numbers.'];

test('W12.3 webfonts actually load (family names match Fontsource registrations)', async ({ page }) => {
  await page.goto('/w12/a');
  await page.evaluate(() => document.fonts.ready);
  const loaded = await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('330 100px "Newsreader Variable"', 'Powering'),
      document.fonts.load('italic 320 100px "Newsreader Variable"', 'possibilities'),
      document.fonts.load('450 16px "Instrument Sans Variable"', 'Sornio'),
    ]);
    return [...document.fonts]
      .filter((face) => face.status === 'loaded')
      .map((face) => `${face.family.replace(/"/g, '')}|${face.style}`);
  });
  expect(loaded).toContain('Newsreader Variable|normal');
  expect(loaded).toContain('Newsreader Variable|italic');
  expect(loaded).toContain('Instrument Sans Variable|normal');
  const h1Family = await page.locator('h1').evaluate((el) => getComputedStyle(el).fontFamily);
  expect(h1Family).toMatch(/^['"]Newsreader Variable['"]/);
});

test('W12.3 the tagline is the hero inscription and fits the first view', async ({ page }) => {
  // W12.4: one load, resized between cases. The assertion is about layout, and
  // reloading the 3D scene five times made this the slowest test in the suite
  // (it began hitting the 30 s test timeout). Resizing exercises the same
  // responsive code paths and is also what a rotating device does.
  await page.goto('/w12/a');
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [768, 1024],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(250);
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText(/^Powering\s+possibilities\.$/);
    const box = await h1.boundingBox();
    expect(box, `h1 at ${width}`).not.toBeNull();
    expect(box.x, `h1 left at ${width}`).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, `h1 right at ${width}`).toBeLessThanOrEqual(width + 1);
    expect(box.y + box.height, `h1 in first view at ${width}`).toBeLessThanOrEqual(height);
  }
});

test('W12.3 identity assets ship and the header uses the provisional lockup', async ({ page, request }) => {
  for (const name of [
    'symbol.svg',
    'wordmark.svg',
    'lockup-horizontal.svg',
    'lockup-horizontal-on-dark.svg',
    'lockup-horizontal-on-light.svg',
    'favicon.svg',
    'app-icon.svg',
  ]) {
    const response = await request.get(`/brand/w12-3/${name}`);
    expect(response.status(), name).toBe(200);
    expect(await response.text(), name).toContain('<svg');
  }
  await page.goto('/w12/a');
  const logo = page.getByRole('link', { name: /Sornio/ }).first();
  await expect(logo.locator('svg path')).toHaveCount(2);
  const size = await logo.locator('svg').boundingBox();
  expect(size.height).toBeGreaterThanOrEqual(18);
});

test('W12.3 reduced motion shows the rendered poster, matched to the live frame', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/w12/a');
  const poster = page.locator('.sp-fallback');
  await expect(poster).toBeVisible();
  await expect.poll(() => poster.evaluate((img) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
  const [img, host] = await Promise.all([poster.boundingBox(), page.getByTestId('sculpture').boundingBox()]);
  // The poster fills the same 4:5 frame the WebGL canvas uses.
  expect(Math.abs(img.width - host.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(img.height - host.height)).toBeLessThanOrEqual(1);
  expect(Math.abs(host.width / host.height - 0.8)).toBeLessThan(0.02);
});

test('W12.3 scrolling away and back restores the sculpture stage', async ({ page }) => {
  await page.goto('/w12/a');
  // Scroll while the entrance is still playing: the scroll tween must not capture
  // a half-faded starting value and leave the stage dim after returning to the top.
  await page.waitForSelector('[data-stage] > .sp-sculpture');
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(400);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect
    .poll(() => page.locator('[data-stage]').evaluate((el) => Number(getComputedStyle(el).opacity)), { timeout: 6000 })
    .toBeGreaterThan(0.98);
  await expect
    .poll(() => page.locator('[data-stage] > .sp-sculpture').evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBeGreaterThan(0.98);
});

test('W12.3 keeps copy editorial: no uppercase microtext, no retired slogans', async ({ page }) => {
  await page.goto('/w12/a');
  const uppercase = await page.evaluate(() =>
    [...document.querySelectorAll('.sp *')]
      .filter((el) => getComputedStyle(el).textTransform === 'uppercase' && el.textContent.trim())
      .map((el) => el.textContent.trim()),
  );
  expect(uppercase).toEqual([]);
  const text = await page.locator('body').innerText();
  for (const phrase of RETIRED) expect(text).not.toContain(phrase);
});

test('W12.3 hero inscription stays inside the viewport if webfonts never load', async ({ page }) => {
  await page.route(/\.woff2(\?.*)?$/, (route) => route.abort());
  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/w12/a');
    await page.waitForTimeout(300);
    const words = await page.locator('.sp-word').evaluateAll((els) =>
      els.map((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const box = range.getBoundingClientRect();
        return [box.left, box.right];
      }),
    );
    for (const [left, right] of words) {
      expect(left, `fallback text left at ${width}`).toBeGreaterThanOrEqual(-1);
      expect(right, `fallback text right at ${width}`).toBeLessThanOrEqual(width + 1);
    }
  }
});

test('W12.3 the inscription appears without waiting for script or WebGL', async ({ page }) => {
  // Block the main thread for 1.6 s right after the hero mounts (like a slow shader
  // compile). Only compositor-driven CSS can reveal the inscription meanwhile.
  await page.goto('/w12/a');
  await page.waitForSelector('h1');
  await page.evaluate(() => {
    const until = performance.now() + 1600;
    while (performance.now() < until) {
      /* simulate a long main-thread task such as a shader compile */
    }
  });
  const opacities = await page.locator('.sp-word').evaluateAll((els) => els.map((el) => Number(getComputedStyle(el).opacity)));
  for (const value of opacities) expect(value).toBeGreaterThan(0.95);
});
