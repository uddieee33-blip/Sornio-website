import { test, expect } from '@playwright/test';

/*
 * W12.6 replaced the W11 sector carousel. It had three behaviours worth
 * keeping — truthful category boundaries, keyboard operation, and no claim of
 * sector support that does not exist — and those are now asserted against the
 * scope ledger that replaced it. The carousel itself is gone: five industries,
 * four of them not built, played one at a time on the flagship homepage.
 * See docs/reviews/W12-6-REDUCTION.md for the measurement that justified it.
 */
test('the scope ledger states what is built, planned and not claimed', async ({ page }) => {
  await page.goto('/');
  const rows = page.locator('.w11-scope__row');
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText('Built and tested');
  await expect(rows.nth(1)).toContainText('Planned');
  await expect(rows.nth(2)).toContainText('Not claimed');
  // The honesty boundary that matters: nothing may imply announced sector support.
  await expect(page.locator('.w11-scope')).toContainText(/No sector-specific workflow is announced/i);
  await expect(page.locator('.w11-industry, .w11-arc')).toHaveCount(0);
});

test('W11 retains an accessible static model and story with reduced motion and without WebGL', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => { window.WebGLRenderingContext = undefined; });
  await page.goto('/');
  await expect(page.getByRole('img', { name: 'An abstract study of connected business records' })).toBeVisible();
  // The five movements were five sticky cards; they are now a ruled ledger
  // with identical content, so the contract follows the content, not the
  // container that used to hold it.
  await expect(page.locator('.w11-movements__row')).toHaveCount(5);
  await expect(page.getByText('Every sale has a story.')).toBeVisible();
});

test('W11 scroll interactions mount and route changes remain usable', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.locator('#w11-connected-title').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('operations-model')).toBeAttached();
  await page.locator('#w11-scope-title').scrollIntoViewIfNeeded();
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
  test('02 the opening chapter keeps its heading beside the sculpture', async ({ page }) => {
    // W12.6 merged "A lot happens in a day" into "Many moving parts" and dropped
    // the sticky editorial column: with one chapter instead of two there is no
    // second column to stick. The contract now checks the merged chapter exists
    // once and carries both halves of the old pair.
    await page.goto('/');
    await expect(page.locator('.w11-connected')).toHaveCount(1);
    await expect(page.locator('#w11-connected-title')).toContainText(/Many moving parts/);
    await expect(page.locator('.w11-line-mask')).toHaveCount(3);
    await expect(page.locator('.w11-editorial')).toHaveCount(0);
  });
  test('03 the homepage carries no application captures; evidence is captioned on /product', async ({ page }) => {
    // W12.9 brand rule: no application screenshots on the homepage. The hero
    // plate, the counter plate and the focus viewer moved to /product, which
    // is where evidence is presented with its provenance attached. The
    // contract asserts both halves: none here, captioned there.
    await page.goto('/');
    await expect(page.locator('img[src*="/product/captures/"]')).toHaveCount(0);
    await expect(page.locator('.w11-plate, .w11-focus')).toHaveCount(0);
    await page.goto('/product');
    await expect(page.locator('[data-product-media]').first()).toBeVisible();
    const provenance = page.locator('.lp-provenance').first();
    await expect(provenance).toContainText(/Synthetic test data/i);
    await expect(provenance).toContainText(/Not a native Windows screenshot/i);
  });
  test('04 editorial lines have masks and semantic text', async ({ page }) => { await page.goto('/'); await expect(page.locator('.w11-line-mask')).toHaveCount(3); await expect(page.locator('.w11-line-mask').first()).toHaveCSS('overflow', 'hidden'); });
  test('05 the closing chapter no longer needs a marquee to state scope', async ({ page }) => {
    // The industry marquee is gone: on the flagship it was a horizontal run of
    // sector names that the page had no room to finish ("Retail / Hardware /
    // Appare…"). Scope is now a ledger. This guards against a marquee creeping
    // back in as decoration.
    await page.goto('/');
    await expect(page.locator('.w11-industry, .w11-industry__track, .w11-counterline__track')).toHaveCount(0);
    await expect(page.locator('.w11-scope__ledger')).toBeVisible();
  });
  test('06 the removed carousel leaves no orphaned controller', async ({ page }) => {
    // The arc carousel had its own keydown and touch handlers. If a future
    // change revives the markup without the tests, this still fails loudly.
    await page.goto('/');
    await expect(page.locator('.w11-arc')).toHaveCount(0);
    await expect(page.locator('.w11-scope__row')).toHaveCount(3);
  });
  test('07 signature model loads after its chapter enters view', async ({ page }) => { await page.goto('/'); await page.locator('.w11-model').scrollIntoViewIfNeeded(); await expect(page.getByTestId('operations-model').locator('canvas')).toBeAttached(); });
  test('08 the five movements read as a ledger beside the sticky heading', async ({ page }) => {
    // Five sticky cards occupied 1,760px to say five short things and restated
    // each heading over ~50 words of body. The ledger keeps the content, drops
    // the pinning, and lets the chapter heading stay put instead.
    await page.goto('/');
    await expect(page.locator('.w11-movements__row')).toHaveCount(5);
    await expect(page.locator('.w11-movements__row').first()).not.toHaveCSS('position', 'sticky');
    await expect(page.locator('.w11-workflows__intro')).toHaveCSS('position', 'sticky');
  });
  test('09 the removed focus viewer leaves no orphaned controller', async ({ page }) => {
    // The focus viewer scrubbed and zoomed application captures on the
    // homepage; the W12.9 brand rules moved that evidence to /product. If a
    // future change revives the markup without its reason, this fails loudly.
    await page.goto('/');
    await expect(page.locator('.w11-focus')).toHaveCount(0);
    await expect(page.locator('.w11-focus__controls button')).toHaveCount(0);
  });
  test('10 illustrative transaction allows step selection', async ({ page }) => { await page.goto('/'); const flow = page.locator('.lp-flow'); await expect(flow).toContainText(/illustrative/i); await flow.getByRole('button', { name: /Step 3/i }).click(); await expect(flow).toHaveAttribute('data-active-step', '2'); await expect(flow).toContainText('₹329.80'); });
  test('rapid and reverse scrolling keeps page usable', async ({ page }) => { const errors=[]; page.on('pageerror', e => errors.push(e.message)); await page.goto('/'); await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await page.evaluate(() => scrollTo(0, 0)); await expect(page.locator('#w11-title')).toBeVisible(); expect(errors).toEqual([]); });
});

test('W11 remains readable if WebGL context creation fails without reduced motion', async ({ page }) => {
  await page.addInitScript(() => { const original = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function(type, ...args) { if (String(type).includes('webgl')) return null; return original.call(this, type, ...args); }; });
  await page.goto('/');
  await page.locator('.w11-model').scrollIntoViewIfNeeded();
  // W12.6: the static state is a poster captured from the sculpture, not the
  // three-bar diagram (npm run poster:operations). It must be decoded, not
  // merely present, or a broken image would pass.
  const poster = page.locator('.w11-model__poster');
  await expect(poster).toBeVisible();
  expect(await poster.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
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
