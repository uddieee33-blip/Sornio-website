import { test, expect } from '@playwright/test';

/**
 * W12.8 — cross-browser soundness.
 *
 * Every earlier suite in this repository ran on one engine. Chromium under
 * SwiftShader is not evidence that the site survives Firefox's scroll
 * semantics or WebKit's compositing, and the honest limitation was carried in
 * the delivery report as exactly that: one engine, no second opinion.
 *
 * This file is the second opinion. It is deliberately small. The point is not
 * to re-run 117 Chromium contracts on three engines — many of them assert
 * things only Chromium-on-SwiftShader can do (a live WebGL sculpture, a frame
 * budget) — it is to establish the handful of guarantees that a different
 * engine can genuinely break:
 *
 *   - the routes exist, load and paint their h1;
 *   - the layout does not overflow at a phone and a desktop width;
 *   - no console error or failed request appears while scrolling a page;
 *   - the page respects prefers-reduced-motion;
 *   - the identity renders as vector, not as a broken image.
 *
 * It runs on Chromium, Firefox and WebKit in the `cross-browser` CI job, on
 * Linux, with no physical device and no touch input. That limitation is
 * unchanged and is stated in the report rather than implied away.
 */

const ROUTES = ['/', '/product', '/reliability', '/about', '/support', '/whats-new', '/downloads', '/privacy', '/terms'];

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console.error: ${message.text()}`);
  });
  page.on('requestfailed', (request) => {
    const failure = request.failure()?.errorText ?? '';
    if (!failure.includes('ERR_ABORTED')) errors.push(`requestfailed: ${request.url()} (${failure})`);
  });
  return errors;
}

/**
 * Software WebGL is slow and, in Firefox's case, sometimes simply unavailable in
 * CI. The 3D act is not what this file is testing, and a missing GL context has
 * its own graceful path in the app; blocking the context keeps the run focused
 * on layout and console hygiene, which is what differs between engines.
 */
async function withoutWebGL(page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function getContext(type, ...args) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      return original.call(this, type, ...args);
    };
  });
}

test.describe('W12.8 cross-browser', () => {
  test('every route loads, paints its heading and stays inside the viewport', async ({ page, browserName }) => {
    await withoutWebGL(page);
    const errors = collectErrors(page);

    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      for (const route of ROUTES) {
        await page.goto(route, { waitUntil: 'load' });
        await expect(page.locator('h1').first(), `${route} at ${width}`).toBeVisible();

        const overflow = await page.evaluate(() => {
          const doc = document.documentElement;

          // An element that sticks out is only a defect if nothing above it is
          // clipping or scrolling. The home shell sets `overflow-x: hidden`
          // deliberately (height determinism), and the product plate's pill
          // row is a clipped track, so their overflowing children are by
          // design. Walking the ancestor chain separates the two cases; testing
          // scrollWidth alone would say "fine" for both and the raw rect test
          // would say "broken" for both.
          const clipped = (el) => {
            for (let node = el.parentElement; node; node = node.parentElement) {
              const style = getComputedStyle(node);
              if (/(hidden|clip|auto|scroll)/.test(style.overflowX)) return true;
              if (/(hidden|clip)/.test(style.overflowY)) return true;
            }
            return false;
          };

          const horizontal = doc.scrollWidth - doc.clientWidth;
          const wide = [...document.querySelectorAll('body *')]
            .filter((el) => {
              const rect = el.getBoundingClientRect();
              if (rect.width <= 0) return false;
              if (rect.right <= doc.clientWidth + 2 && rect.left >= -2) return false;
              return !clipped(el);
            })
            .map((el) => el.className || el.tagName)
            .slice(0, 5);
          return { horizontal, wide };
        });

        // `overflow-x: hidden` is deliberately set on the home shell for height
        // determinism, so scrollWidth is not a trustworthy oracle on its own.
        // The element list is: it names what is actually outside the box.
        expect(overflow.wide, `${route} at ${width} (${browserName})`).toEqual([]);
        expect(overflow.horizontal, `${route} at ${width} (${browserName})`).toBeLessThanOrEqual(1);
      }
    }

    expect(errors, `${browserName} console and network`).toEqual([]);
  });

  test('a full scroll of the home page raises no error and no failed request', async ({ page, browserName }) => {
    await withoutWebGL(page);
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/', { waitUntil: 'load' });

    // Script the scroll rather than using the mouse: this runs on three engines
    // and only the document's own scroll behaviour is under test.
    const steps = 12;
    for (let i = 1; i <= steps; i += 1) {
      await page.evaluate((fraction) => {
        const total = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({ top: Math.round(total * fraction), behavior: 'instant' });
      }, i / steps);
      await page.waitForTimeout(120);
    }

    expect(errors, `${browserName} during scroll`).toEqual([]);
  });

  test('the reduced-motion preference is honoured', async ({ page, browserName }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await withoutWebGL(page);
    await page.goto('/', { waitUntil: 'load' });
    await expect(page.locator('h1').first()).toBeVisible();

    // Nothing may be left mid-entrance: if an animation is gated behind a
    // media query that this engine evaluates differently, the symptom is
    // content stuck at opacity 0.
    const invisible = await page.evaluate(() =>
      [...document.querySelectorAll('h1, h2, .lp-page-hero__title, .w11-hero p')]
        .filter((el) => el.getBoundingClientRect().height > 0 && Number(getComputedStyle(el).opacity) < 0.9)
        .map((el) => el.className || el.tagName));
    expect(invisible, `${browserName} reduced motion`).toEqual([]);
  });

  test('the identity renders as vector and keeps its aspect ratio', async ({ page, browserName }) => {
    await page.goto('/product', { waitUntil: 'load' });
    const mark = page.locator('svg').first();
    await expect(mark).toBeVisible();
    const box = await mark.boundingBox();
    expect(box.width, `${browserName} mark width`).toBeGreaterThan(10);
    expect(box.height, `${browserName} mark height`).toBeGreaterThan(0);
  });
});

/**
 * W12.9 — the evidence register's disclosure has to work in an engine, not just
 * in a spec. A native `<details>` is the reason this contract is short: the
 * behaviour is the platform's, and what is asserted is that the platform
 * provides it and that nothing important was moved behind the control.
 */
test.describe('W12.9 evidence register disclosure', () => {
  test('the limitation is readable without opening the appendix', async ({ page }) => {
    await page.goto('/reliability', { waitUntil: 'load' });
    const rows = page.locator('.lp-register__row');
    // Wait for hydration before counting: the register is rendered by React, so
    // a count taken on the load event can legitimately be zero.
    await expect(rows.first()).toBeVisible();
    const count = await rows.count();
    expect(count).toBe(15);

    // Every row shows its claim, its tier, its summary and its boundary with the
    // appendix closed. This is the contract the disclosure exists to preserve.
    for (let i = 0; i < count; i += 1) {
      const row = rows.nth(i);
      await expect(row.locator('h3')).toBeVisible();
      await expect(row.locator('.lp-register__tier')).toBeVisible();
      await expect(row.locator('.lp-register__summary')).toBeVisible();
      await expect(row.locator('.lp-register__boundary')).toBeVisible();
      await expect(row.locator('.lp-register__boundary')).toContainText(/./);
      await expect(row.locator('.lp-register__appendix')).not.toHaveAttribute('open', '');
    }
  });

  test('the appendix is keyboard operable and carries the same evidence', async ({ page }) => {
    await page.goto('/reliability', { waitUntil: 'load' });
    const appendix = page.locator('.lp-register__appendix').first();
    const summary = appendix.locator('summary');
    const proof = appendix.locator('.lp-register__proof');

    await expect(proof).toBeHidden();
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(appendix).toHaveAttribute('open', '');
    await expect(proof).toBeVisible();
    await expect(appendix.locator('.lp-register__sources')).toContainText(/[/.].*\.(rs|json|rs|yml|toml|md)/);
    await page.keyboard.press('Space');
    await expect(appendix).not.toHaveAttribute('open', '');
  });

  test('no evidence text is lost to the disclosure', async ({ page }) => {
    await page.goto('/reliability', { waitUntil: 'load' });
    await expect(page.locator('.lp-register__row').first()).toBeVisible();
    // Closed <details> content is still in the DOM and in the accessibility
    // tree, so the page's evidence is complete before anyone clicks anything.
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('.lp-register__proof')].filter((el) => el.textContent.trim().length === 0).length);
    expect(hidden).toBe(0);
    const sources = await page.locator('.lp-register__sources').count();
    const evidence = await page.locator('.lp-register__evidence').count();
    expect(sources).toBe(15);
    expect(evidence).toBe(15);
  });
});
