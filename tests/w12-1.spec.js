import { test, expect } from '@playwright/test';

test('sculptural study has readable content and keeps product navigation', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/w12/a');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^Powering\s+possibilities\.$/);
  await expect(page.getByText('Powering possibilities.', { exact: false }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Meet our first product' })).toHaveAttribute('href', '/product');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('the static sculpture survives WebGL failure', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      if (['webgl', 'webgl2', 'experimental-webgl'].includes(type)) return null;
      return get.call(this, type, ...args);
    };
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/w12/a');
  await expect(page.locator('.sp-fallback')).toBeVisible();
  await expect(page.locator('.sp-sculpture')).not.toHaveClass(/sp-sculpture--ready/);
});
