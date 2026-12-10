import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('W12.2 sculptural study mounts the tri-fin scene and keeps the brand promise', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/w12/a');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^Powering\s+possibilities\.$/);
  await expect(page.getByText('Powering possibilities.', { exact: false }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Meet our first product' })).toHaveAttribute('href', '/product');
  await expect(page.getByTestId('sculpture').locator('canvas')).toBeAttached();
  await expect(page.getByTestId('sculpture')).toHaveClass(/sp-sculpture--ready/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('W12.2 scroll changes the sculpture state without hiding content', async ({ page }) => {
  await page.goto('/w12/a');
  await expect(page.getByTestId('sculpture')).toHaveClass(/sp-sculpture--ready/);
  const before = await page.getByTestId('sculpture').evaluate((el) => Number(el.dataset.progress ?? 0));
  // Scroll part-way so the sculpture is still in view (the scene pauses off-screen).
  await page.evaluate(() => window.scrollTo({ top: Math.round(window.innerHeight * 0.45), behavior: 'instant' }));
  await expect
    .poll(() => page.getByTestId('sculpture').evaluate((el) => Number(el.dataset.progress ?? 0)), { timeout: 8000 })
    .toBeGreaterThan(before + 0.05);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect(page.getByRole('heading', { level: 2, name: /Made for the/ })).toBeVisible();
  await expect(page.getByTestId('sculpture').locator('canvas')).toBeAttached();
});

test('W12.2 reduced motion uses the static sculpture and never loads WebGL', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/w12/a');
  await expect(page.locator('.sp-fallback')).toBeVisible();
  await expect(page.getByTestId('sculpture').locator('canvas')).toHaveCount(0);
  await expect(page.getByTestId('sculpture')).not.toHaveClass(/sp-sculpture--ready/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^Powering\s+possibilities\.$/);
});

test('W12.2 static sculpture survives WebGL failure', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (['webgl', 'webgl2', 'experimental-webgl'].includes(type)) return null;
      return get.call(this, type, ...args);
    };
  });
  await page.goto('/w12/a');
  await expect(page.locator('.sp-fallback')).toBeVisible();
  // Measure during the arrival animation: the static scene must occupy real space
  // from the first frames, not only after the arrival transform is cleared.
  const box = await page.locator('.sp-fallback').boundingBox();
  expect(box?.width ?? 0).toBeGreaterThan(200);
  expect(box?.height ?? 0).toBeGreaterThan(200);
  await expect(page.getByTestId('sculpture')).not.toHaveClass(/sp-sculpture--ready/);
});

test('W12.2 has no horizontal overflow at review widths', async ({ page }) => {
  for (const width of [320, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 640 ? 844 : 1000 });
    await page.goto('/w12/a');
    await page.waitForTimeout(120);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `overflow at ${width}px`).toBeLessThanOrEqual(1);
  }
});

test('W12.2 axe check reports no serious or critical violations', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width < 640 ? 844 : 1000 });
    await page.goto('/w12/a');
    await page.evaluate(() => document.fonts.ready);
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const severe = result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(severe, `axe ${width}px: ${JSON.stringify(severe.map((v) => v.id))}`).toEqual([]);
  }
});
