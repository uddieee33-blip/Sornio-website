import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES = [
  { path: '/', titlePart: 'Small business, big numbers', h1: /Small business,\s*big numbers\./i },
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

test.describe('W10 Luminous Precision — flagship site', () => {
  test('renders core brand identity, locked palette, 4 approved fonts, and honest disclaimers', async ({ page }) => {
    const errors = attachErrorCollector(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    await expect(page.locator('h1')).toContainText('Small business,');
    await expect(page.locator('h1')).toContainText('big numbers.');
    await expect(page.getByRole('heading', { name: 'Set the standard.' })).toBeVisible();

    // Immediately legible H1 — never gated at opacity 0
    const h1Opacity = await page.locator('h1').evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(h1Opacity).toBe(1);

    // Locked ink background #07090B
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(7, 9, 11)');

    // Verify Newsreader serif is NOT loaded on W10 flagship homepage
    const loadedFamilies = await page.evaluate(() =>
      Array.from(document.fonts)
        .filter((f) => f.status === 'loaded')
        .map((f) => f.family.replace(/['"]/g, '')),
    );
    expect(loadedFamilies.some((f) => /newsreader/i.test(f))).toBe(false);
    expect(loadedFamilies.some((f) => /schibsted grotesk/i.test(f))).toBe(true);

    // Verbatim SavedInvoice.tsx GST disclaimer present in the Indian retail receipt artefact
    await expect(
      page.getByText('Local sales receipt. GST tax-invoice compliance is not claimed.'),
    ).toBeVisible();

    // All images decode cleanly
    const brokenImgs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img'))
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.src),
    );
    expect(brokenImgs).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('Experience A — Three.js hero mounts, cascades layers, pauses offscreen, and disposes on navigation', async ({ page }) => {
    test.setTimeout(60000);
    const errors = attachErrorCollector(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    await page.waitForFunction(() => Boolean(window.__sornioHero3D && (window.__sornioHero3D.active || window.__sornioHero3D.fallback)));
    const initial = await page.evaluate(() => window.__sornioHero3D);
    expect(initial.active).toBe(true);
    expect(initial.ticks).toBe(113);
    expect(initial.drawCalls).toBeGreaterThan(0);

    // Toggle to Record layers — wafers separate along depth/Y cascade
    await page.getByRole('button', { name: 'Record layers' }).click();
    await page.waitForFunction(() => (window.__sornioHero3D?.layerProgress ?? 0) > 0.65, { timeout: 10000 });
    const recordState = await page.evaluate(() => window.__sornioHero3D);
    expect(recordState.mode).toBe('record');
    expect(recordState.layerProgress).toBeGreaterThan(0.65);

    // Scroll far down past the hero -> IntersectionObserver pauses loop
    await page.locator('#reliability').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => window.__sornioHero3D?.paused === true, { timeout: 6000 });

    // Navigate to /product -> WebGL renderer & geometries explicitly disposed
    await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Product' }).click();
    await expect(page.locator('h1')).toContainText('Eight work areas');
    const disposedState = await page.evaluate(() => window.__sornioHero3D);
    expect(disposedState.disposed).toBe(true);
    expect(errors).toEqual([]);
  });

  test('Experience A — graceful static fallback when WebGL is disabled', async ({ page }) => {
    const errors = attachErrorCollector(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await skipRedundantSoftwareWebGL(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    const stage = page.locator('[data-scene-mode]');
    await expect(stage).toHaveAttribute('data-scene-mode', 'static');
    await expect(page.getByTestId('hero-static-plate')).toBeVisible();
    await expect(page.getByTestId('hero-static-plate')).toContainText('1,129');

    // Toggling Record layers still reveals Stock & Ledger wafers without WebGL
    await page.getByRole('button', { name: 'Record layers' }).click();
    await expect(page.getByTestId('hero-static-plate')).toHaveClass(/is-expanded/);
    await expect(page.getByText('Atta −2 · Tea −1 · Milk −3')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('prefers-reduced-motion disables Three.js & scroll triggers while showing all content at opacity 1', async ({ page }) => {
    const errors = attachErrorCollector(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const motion = await page.evaluate(() => ({
      hero: window.__sornioHero3D,
      choreography: window.__sornioMotion,
    }));
    expect(motion.hero.fallback).toBe(true);
    expect(motion.hero.reason).toBe('reduced-motion');
    expect(motion.choreography.choreography).toBe('static');
    expect(motion.choreography.activeTriggers).toBe(0);

    const hiddenSections = await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-lp-reveal], [data-lp-hero]'))
        .filter((el) => Number(getComputedStyle(el).opacity) < 0.99).length,
    );
    expect(hiddenSections).toBe(0);
    expect(errors).toEqual([]);
  });

  test('Experience C — genuine R27 desktop captures switch tabs, zoom, and open keyboard lightbox', async ({ page }) => {
    const errors = attachErrorCollector(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await skipRedundantSoftwareWebGL(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    const frame = page.locator('#lp-showcase-panel');
    await expect(frame).toHaveAttribute('data-media-status', 'capture-preview');
    await expect(frame).toHaveAttribute('data-product-media', 'overviewWorkspace');
    await expect(page.locator('.lp-win-count')).toContainText('01 / 06');

    // Switch to Split payments (paper inset light capture)
    await page.getByRole('tab', { name: /Split payments/i }).click();
    await expect(frame).toHaveAttribute('data-media-frame', 'paper');
    await expect(page.locator('.lp-win-count')).toContainText('03 / 06');
    await expect.poll(async () =>
      frame.locator('img').evaluate((img) => img.complete && img.naturalWidth > 500),
    ).toBe(true);

    // Zoom detail & status callout
    await page.getByRole('button', { name: 'Inspect detail' }).click();
    await expect(frame.getByRole('status')).toBeVisible();
    await page.getByRole('button', { name: 'Reset zoom' }).click();

    // Open full-resolution lightbox & close with Escape restoring focus
    const expandBtn = page.getByRole('button', { name: /Expand .* capture/i });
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

    await flow.getByRole('button', { name: /Step 4/i }).click();
    await expect(flow).toHaveAttribute('data-active-step', '3');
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
    await expect(flow).toHaveAttribute('data-active-step', '2');
    await expect(flow).toContainText('18 → 16');
    expect(errors).toEqual([]);
  });

  test('all routes render cleanly with crisp opacity-1 H1 and graceful 404 handling', async ({ page }) => {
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
