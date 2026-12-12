import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES = [
  { path: '/', titlePart: 'Business operating system in development', h1: /The details[\s\S]*are never small\./i },
  { path: '/product', titlePart: 'Product', h1: /Eight work areas/i },
  { path: '/reliability', titlePart: 'Reliability', h1: /Plain facts about what works/i },
  { path: '/about', titlePart: 'About Sornio', h1: /Software that respects/i },
  { path: '/our-story', titlePart: 'About Sornio', h1: /Software that respects/i },
  { path: '/support', titlePart: 'Support', h1: /When Sornio launches/i },
  { path: '/whats-new', titlePart: 'What’s New', h1: /Steady progress/i },
  { path: '/downloads', titlePart: 'Early Access', h1: /No installer is published yet/i },
  { path: '/early-access', titlePart: 'Early Access', h1: /No installer is published yet/i },
  { path: '/privacy', titlePart: 'Privacy Policy', h1: /Privacy Policy/i },
  { path: '/terms', titlePart: 'Terms of Use', h1: /Terms of Use/i },
];

const VIEWPORTS = [320, 375, 390, 430, 768, 820, 1024, 1440, 1920];

function attachErrorCollector(page) {
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  page.on('requestfailed', (req) => {
    const failure = req.failure()?.errorText ?? '';
    if (!failure.includes('ERR_ABORTED')) {
      errors.push(`requestfailed: ${req.url()} (${failure})`);
    }
  });
  return errors;
}

/**
 * Used ONLY by non-3D UI/responsive/axe tests so software SwiftShader doesn't
 * redundantly rebuild PMREM studio lighting across 20+ reloads. Dedicated live
 * WebGL tests below exercise the full real Three.js scene end-to-end.
 */
async function skipRedundantSoftwareWebGL(page) {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function blockGl(type, ...args) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      return orig.call(this, type, ...args);
    };
  });
}

test.describe('W11 flagship and preserved product routes', () => {
  // W10-only hero contracts are preserved verbatim in docs/w11/w10-site.spec.txt.
  // The W11 homepage has a different hero and model; these contracts verify
  // the current implementation without pretending the historical scene exists.
  test('W11 brand promise, product provenance and honest availability', async ({ page }) => {
    const errors = attachErrorCollector(page);
    await skipRedundantSoftwareWebGL(page);
    await page.goto('/', { waitUntil: 'networkidle' });
    // W12.9 brand rules: the retired brand line is gone from the live site, the
    // closing statement is a full sentence that stands nowhere else, and the
    // homepage carries no application screenshots — product evidence lives on
    // /product. These assertions are the rules, enforced.
    await expect(page.locator('h1')).toContainText('The details');
    await expect(page.locator('h1')).toContainText('are never small.');
    await expect(page.getByRole('heading', { level: 2, name: /For the ambition\s*behind every business\./i })).toBeVisible();
    await expect(page.locator('body')).not.toContainText(/Set the\s*standard\./i);
    await expect(page.locator('body')).not.toContainText(/Small business,\s*big numbers\./i);
    await expect(page.locator('body')).not.toContainText(/Powering\s*possibilities\./i);
    await expect(page.locator('img[src*="/product/captures/"]')).toHaveCount(0);
    await expect(page.locator('.w11-availability')).toBeVisible();
    await expect(page.getByText(/synthetic test data/).first()).toBeVisible();
    expect(await page.locator('h1').evaluate(el => Number(getComputedStyle(el).opacity))).toBe(1);
    expect(errors).toEqual([]);
  });

  test('W11 Three.js model mounts and is removed on navigation', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('.w11-model').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('operations-model').locator('canvas')).toBeAttached();
    await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Product' }).click();
    await expect(page.locator('h1')).toContainText('Eight work areas');
    await expect(page.getByTestId('operations-model')).toHaveCount(0);
  });

  test('W11 static fallback remains visible when WebGL is disabled', async ({ page }) => {
    await skipRedundantSoftwareWebGL(page);
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('.w11-model').scrollIntoViewIfNeeded();
    // W12.6 replaced the three-bar diagram with a poster captured from the
    // sculpture (scripts/render-operations-poster.mjs, npm run poster:operations).
    // The contract is unchanged — with no WebGL the chapter still shows the
    // object rather than an empty box — but it now also checks the image
    // actually decoded. A visible but broken <img> would satisfy the old
    // assertion while showing a visitor nothing.
    const poster = page.locator('.w11-model__poster');
    await expect(poster).toBeVisible();
    expect(await poster.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
    await expect(page.getByRole('heading', { name: /Many moving parts/ })).toBeVisible();
    // W12.9: the hero's brand sculpture has the same contract — with no WebGL
    // the opening shows the rendered poster, not an empty stage.
    const heroPoster = page.locator('.w11-hero__stage .sp-fallback');
    await expect(heroPoster).toBeVisible();
    expect(await heroPoster.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
    await expect(page.locator('.w11-hero__stage canvas')).toHaveCount(0);
  });

  test('W11 reduced motion preserves essential content and disables WebGL', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    // Same change as the test above: the static state is a poster now.
    const poster = page.locator('.w11-model__poster');
    await expect(poster).toBeVisible();
    expect(await poster.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
    await expect(page.getByTestId('operations-model')).toHaveCount(0);
    await expect(page.getByText('Every sale has a story.')).toBeVisible();
    expect(await page.evaluate(() => window.__sornioMotion?.choreography)).toBe('static');
    // W12.9: reduced motion never downloads the hero sculpture's scene either —
    // the poster is the complete opening experience.
    await expect(page.locator('.w11-hero__stage canvas')).toHaveCount(0);
    const heroPoster = page.locator('.w11-hero__stage .sp-fallback');
    await expect(heroPoster).toBeVisible();
    expect(await heroPoster.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
  });

  test('Experience C — genuine R27 desktop captures switch tabs, zoom, and open keyboard lightbox', async ({ page }) => {
    const errors = attachErrorCollector(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await skipRedundantSoftwareWebGL(page);
    // W12.6 removed the tabbed showcase from the homepage: it was the third of
    // four separate presentations of the same captures. The component is still
    // production code and still ships on /product, so its contracts run there
    // rather than being deleted alongside the section.
    await page.goto('/product', { waitUntil: 'networkidle' });
    // The removed homepage section was the only markup association between
    // these test ids; /product presents one plate at a time through its
    // directory, so the equivalent contract is the stage frame there.
    await page.locator('.lp-dir-btn').first().click();
    const stageFrame = page.locator('.lp-stage-frame').first();

    await expect(stageFrame).toHaveAttribute('data-media-status', 'capture-preview');
    await expect(stageFrame).toHaveAttribute('data-product-media', 'overviewWorkspace');
    await expect.poll(async () =>
      stageFrame.locator('img').evaluate((img) => img.complete && img.naturalWidth > 500),
    ).toBe(true);

    // Switch to Split payments (paper inset light capture)
    await page.locator('.lp-dir-btn', { hasText: 'Split payments' }).click();
    await expect(page.locator('.lp-stage-frame').first()).toHaveAttribute('data-media-frame', 'paper');

    // Open the full-resolution viewer & close with Escape restoring focus.
    // /product focuses the dialog's own Close button when it opens, and puts
    // focus back on the control that opened it when it closes.
    const expandBtn = page.getByRole('button', { name: 'Full resolution', exact: true });
    await expandBtn.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(expandBtn).toBeFocused();
    expect(errors).toEqual([]);
  });

  test('Experience B — 6-step ₹1,129.80 transaction flow steps interactively on desktop & mobile', async ({ page }) => {
    const errors = attachErrorCollector(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await skipRedundantSoftwareWebGL(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    const flow = page.getByTestId('transaction-flow');
    await flow.scrollIntoViewIfNeeded();

    await flow.getByRole('button', { name: /Step 1/i }).click();
    await expect(flow).toHaveAttribute('data-active-step', '0');

    await flow.getByRole('button', { name: /Step 3/i }).click();
    await expect(flow).toHaveAttribute('data-active-step', '2');
    await expect(flow).toContainText('₹600.00');
    await expect(flow).toContainText('₹329.80');
    await expect(flow).toContainText('₹200.00');
    await expect(flow).toContainText('Unverified');

    await flow.getByRole('button', { name: /Step 6/i }).click();
    await expect(flow).toHaveAttribute('data-active-step', '5');
    await expect(flow).toContainText('₹27,449.80');

    // Mobile 390px compact pill stepper
    await page.setViewportSize({ width: 390, height: 844 });
    await flow.getByRole('tab', { name: /Stock/i }).click();
    await expect(flow).toHaveAttribute('data-active-step', '3');
    await expect(flow).toContainText('18 → 16');
    expect(errors).toEqual([]);
  });

  test('all routes render cleanly with crisp opacity-1 H1 and graceful 404 handling', async ({ page }) => {
    test.setTimeout(60000);
    const errors = attachErrorCollector(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await skipRedundantSoftwareWebGL(page);

    for (const r of ROUTES) {
      await page.goto(r.path, { waitUntil: 'networkidle' });
      await expect(page).toHaveTitle(new RegExp(r.titlePart, 'i'));
      await expect(page.locator('h1')).toContainText(r.h1);
      const opacity = await page.locator('h1').evaluate((el) => Number(getComputedStyle(el).opacity));
      expect(opacity).toBe(1);
    }

    // 404 fallback
    await page.goto('/does-not-exist-w10', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toContainText('Page not found.');
    expect(errors).toEqual([]);
  });

  test('mobile navigation drawer opens with full viewport height and closes via Escape', async ({ page }) => {
    const errors = attachErrorCollector(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const toggle = page.getByRole('button', { name: 'Open navigation' });
    await toggle.click();

    const drawer = page.locator('#lp-mobile-drawer');
    await expect(drawer).toBeVisible();
    const box = await drawer.boundingBox();
    expect(box.height).toBeGreaterThan(500);
    await expect(drawer.getByRole('link', { name: 'Reliability' })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(toggle).toBeFocused();

    // Open again and navigate to /reliability
    await toggle.click();
    await drawer.getByRole('link', { name: 'Reliability' }).click();
    await expect(drawer).toBeHidden();
    await expect(page.locator('h1')).toContainText('Plain facts about what works');
    expect(errors).toEqual([]);
  });

  test('secondary pages: /reliability capability filter & /downloads honest pre-release form', async ({ page }) => {
    const errors = attachErrorCollector(page);
    await page.setViewportSize({ width: 1440, height: 900 });

    await page.goto('/reliability', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Publicly released' }).click();
    await expect(page.getByText(/No capability or installer is publicly released yet\./i)).toBeVisible();
    await page.getByRole('button', { name: 'Windows CI verified' }).click();
    await expect(page.getByText('Offline-first Windows app')).toBeVisible();
    await expect(page.getByText('Split payments & customer credit (udhaar)')).toBeVisible();

    await page.goto('/downloads', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toContainText('No installer is published yet.');
    await page.getByLabel('Your name').fill('Test Shopkeeper');
    await page.getByLabel('Email address').fill('test@example.com');
    await page.getByLabel('Type of shop (optional)').fill('Kirana');
    await page.getByRole('button', { name: /Preview request/i }).click();
    await expect(page.getByText(/Recorded nowhere — preview only\./i)).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('responsive layout has zero horizontal overflow across all 9 target widths (320–1920px)', async ({ page }) => {
    await skipRedundantSoftwareWebGL(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    for (const width of VIEWPORTS) {
      const height = width < 640 ? 844 : width < 1024 ? 1024 : 900;
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(80);
      const metrics = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        const smallNodes = Array.from(document.querySelectorAll('p, a, button, span, li, dt, dd'))
          .filter((el) => {
            if (!el.textContent?.trim() || el.closest('.sr-only') || el.closest('[hidden]')) return false;
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) return false;
            return parseFloat(getComputedStyle(el).fontSize) < 12;
          }).length;
        return { overflow, smallNodes };
      });
      expect(metrics.overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(1);
      expect(metrics.smallNodes, `sub-12px readable text nodes at ${width}px`).toBe(0);
    }
  });

  test('axe-core WCAG 2.2 AA accessibility & color-contrast checks pass with zero serious/critical issues', async ({ page }) => {
    test.setTimeout(60000);
    await skipRedundantSoftwareWebGL(page);
    const auditTargets = [
      { path: '/', w: 1440, h: 900 },
      { path: '/', w: 390, h: 844 },
      { path: '/product', w: 1440, h: 900 },
      { path: '/reliability', w: 1440, h: 900 },
      { path: '/about', w: 1440, h: 900 },
      { path: '/support', w: 1440, h: 900 },
      { path: '/whats-new', w: 1440, h: 900 },
      { path: '/downloads', w: 1440, h: 900 },
      { path: '/privacy', w: 1440, h: 900 },
      { path: '/terms', w: 1440, h: 900 },
    ];

    for (const target of auditTargets) {
      await page.setViewportSize({ width: target.w, height: target.h });
      await page.goto(target.path, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      const severe = result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(
        severe,
        `axe violations on ${target.path} @${target.w}px: ${JSON.stringify(severe.map((v) => ({ id: v.id, nodes: v.nodes.length, help: v.help })))}`,
      ).toEqual([]);
    }
  });
});
