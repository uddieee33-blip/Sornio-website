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
  await expect(page.getByTestId('operations-model')).toBeAttached();
  await page.locator('#w11-industry-title').scrollIntoViewIfNeeded();
  await page.getByRole('link', { name: 'Product', exact: true }).first().click();
  await expect(page).toHaveURL(/\/product$/);
  expect(errors).toEqual([]);
});

test.describe('W11 scroll effect contracts', () => {
  test('01 layered parallax changes depth layer transforms', async ({ page }) => {
    await page.goto('/'); const image = page.locator('.w11-hero__image');
    const before = await image.evaluate(e => getComputedStyle(e).transform);
    await page.evaluate(() => scrollTo(0, 400)); await page.waitForTimeout(500);
    expect(await image.evaluate(e => getComputedStyle(e).transform)).not.toBe(before);
  });
  test('02 editorial heading is sticky on desktop', async ({ page }) => { await page.goto('/'); await expect(page.locator('.w11-editorial__heading')).toHaveCSS('position', 'sticky'); });
  test('03 interface zoom uses perspective and a real capture', async ({ page }) => { await page.goto('/'); await expect(page.locator('.w11-product-image img')).toHaveAttribute('src', /counter-dark/); await expect(page.locator('.w11-product-intro')).toHaveCSS('perspective', '1400px'); });
  test('04 editorial lines have masks and semantic text', async ({ page }) => { await page.goto('/'); await expect(page.locator('.w11-line-mask')).toHaveCount(3); await expect(page.locator('.w11-line-mask').first()).toHaveCSS('overflow', 'hidden'); });
  test('05 sideways industry track translates during scroll', async ({ page }) => { await page.goto('/'); const track = page.locator('.w11-industry__track'); await page.locator('.w11-industry').scrollIntoViewIfNeeded(); await page.waitForTimeout(600); expect(await track.evaluate(e => getComputedStyle(e).transform)).not.toBe('none'); });
  test('06 arc carousel changes the focused card', async ({ page }) => { await page.goto('/'); const arc = page.locator('.w11-arc'); await arc.getByRole('button', {name:'Next business category'}).click(); await expect(arc.locator('article:not([aria-hidden="true"]) h3')).toHaveText('Hardware'); });
  test('07 signature model loads after its chapter enters view', async ({ page }) => { await page.goto('/'); await page.locator('.w11-model').scrollIntoViewIfNeeded(); await expect(page.getByTestId('operations-model').locator('canvas')).toBeAttached(); });
  test('08 workflow cards form a sticky stack', async ({ page }) => { await page.goto('/'); await expect(page.locator('.w11-stack__card')).toHaveCount(5); await expect(page.locator('.w11-stack__card').first()).toHaveCSS('position', 'sticky'); });
  test('09 focus frame changes authentic workspace on selection', async ({ page }) => { await page.goto('/'); const focus = page.locator('.w11-focus'); await focus.getByRole('button', {name:/See stock/}).click(); await expect(focus.locator('img:not([aria-hidden="true"])')).toHaveAttribute('src', /stock-dark/); });
  test('10 illustrative transaction allows step selection', async ({ page }) => { await page.goto('/'); const flow = page.locator('.lp-flow'); await expect(flow).toContainText(/illustrative/i); await flow.getByRole('button', { name: /Step 3/i }).click(); await expect(flow).toHaveAttribute('data-active-step', '2'); await expect(flow).toContainText('₹329.80'); });
  test('rapid and reverse scrolling keeps page usable', async ({ page }) => { const errors=[]; page.on('pageerror', e => errors.push(e.message)); await page.goto('/'); await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await page.evaluate(() => scrollTo(0, 0)); await expect(page.locator('#w11-title')).toBeVisible(); expect(errors).toEqual([]); });
});

test('W11 remains readable if WebGL context creation fails without reduced motion', async ({ page }) => {
  await page.addInitScript(() => { const original = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function(type, ...args) { if (String(type).includes('webgl')) return null; return original.call(this, type, ...args); }; });
  await page.goto('/');
  await page.locator('.w11-model').scrollIntoViewIfNeeded();
  await expect(page.locator('.w11-model__fallback')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Many moving parts/ })).toBeVisible();
});

test('workflow stage stays visible while desktop story scrolls', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('.lp-flow__stage-col');
  const step = page.locator('.lp-flow__step').nth(3);
  await step.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  const box = await stage.boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(70);
  expect(box.y).toBeLessThan(180);
  await expect(page.locator('.lp-flow')).toHaveAttribute('data-active-step', '3');
});
