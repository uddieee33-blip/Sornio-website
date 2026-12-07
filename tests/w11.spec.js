import { test, expect } from '@playwright/test';

test('W11 carousel responds to buttons and keyboard with honest category boundaries', async ({ page }) => {
  await page.goto('/');
  const carousel = page.locator('.w11-arc');
  await expect(carousel.locator('article:not([aria-hidden="true"]) h3')).toHaveText('Retail');
  await carousel.getByRole('button', { name: 'Next business category' }).click();
  await expect(carousel.locator('article:not([aria-hidden="true"]) h3')).toHaveText('Hardware');
  await expect(carousel.locator('article:not([aria-hidden="true"])')).toContainText('future direction');
  await carousel.getByRole('button', { name: 'Next business category' }).press('ArrowRight');
  await expect(carousel.locator('article:not([aria-hidden="true"]) h3')).toHaveText('Apparel');
});

test('W11 retains an accessible static model and story with reduced motion and without WebGL', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => { window.WebGLRenderingContext = undefined; });
  await page.goto('/');
  await expect(page.getByRole('img', { name: 'An abstract study of connected business records' })).toBeVisible();
  await expect(page.locator('.w11-stack__card')).toHaveCount(5);
  await expect(page.getByText('Every sale has a story.')).toBeVisible();
});

test('W11 scroll interactions mount and route changes remain usable', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.locator('#w11-connected-title').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('orbit-scene')).toBeAttached();
  await page.locator('#w11-industry-title').scrollIntoViewIfNeeded();
  await page.getByRole('link', { name: 'Product', exact: true }).first().click();
  await expect(page).toHaveURL(/\/product$/);
  expect(errors).toEqual([]);
});
