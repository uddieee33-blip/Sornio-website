import { mkdir, writeFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const viewports = [
  { name: '4K desktop', width: 1920, height: 1080 },
  { name: 'desktop', width: 1440, height: 960 },
  { name: 'laptop', width: 1280, height: 820 },
  { name: 'iPad landscape', width: 1180, height: 820 },
  { name: 'tablet', width: 1024, height: 900 },
  { name: 'iPad portrait', width: 820, height: 1180 },
  { name: 'small tablet', width: 768, height: 1024 },
  { name: 'large mobile', width: 430, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'small mobile', width: 320, height: 760 },
];

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('opening narrative, local nav, and all same-page destinations are present', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1, name: /Small business.*big numbers/i })).toBeVisible();
  await expect(page.getByText('A clearer operating system for independent retail.')).toBeVisible();
  await expect(page.locator('.hero-detail')).toContainText('Sornio is being built');
  await expect(page.locator('.hero-caption')).toContainText('not an application screenshot');
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
  const targets = await page.locator('a[href^="#"]').evaluateAll((links) => links.map((link) => ({ href: link.getAttribute('href'), found: Boolean(document.querySelector(link.getAttribute('href'))) })));
  expect(targets.length).toBeGreaterThanOrEqual(3);
  expect(targets.filter((target) => !target.found)).toEqual([]);
});

test('responsive compositions fit all target screen widths', async ({ page }) => {
  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.waitForTimeout(60);
    const layout = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
      headingRight: document.querySelector('h1').getBoundingClientRect().right,
      headerHeight: document.querySelector('.site-header').getBoundingClientRect().height,
    }));
    expect(layout.document, `${viewport.name} document width`).toBeLessThanOrEqual(viewport.width);
    expect(layout.body, `${viewport.name} body width`).toBeLessThanOrEqual(viewport.width);
    expect(layout.headingRight, `${viewport.name} hero headline`).toBeLessThanOrEqual(viewport.width + 1);
    expect(layout.headerHeight).toBeGreaterThan(0);
  }
});

test('the scroll-linked complexity sequence assembles the operations', async ({ page }) => {
  const stage = page.locator('.clarity-stage');
  const coordinates = await page.locator('.clarity-chapter').evaluate((section) => ({
    top: section.offsetTop,
    travel: section.offsetHeight - section.querySelector('.clarity-sticky').offsetHeight,
  }));
  await page.evaluate(({ top, travel }) => window.scrollTo({ top: top + travel * .32, behavior: 'instant' }), coordinates);
  await page.waitForTimeout(120);
  const before = Number(await stage.getAttribute('data-progress'));
  await page.evaluate(({ travel }) => window.scrollBy({ top: travel * .2, behavior: 'instant' }), coordinates);
  await page.waitForTimeout(150);
  const after = Number(await stage.getAttribute('data-progress'));
  expect(before).toBeGreaterThan(.2);
  expect(after).toBeGreaterThan(before);
  expect(after).toBeLessThan(.8);
  const nodes = await stage.locator('[data-assembly-node]').evaluateAll((items) => items.map((item) => {
    const box = item.getBoundingClientRect();
    return { left: box.left, right: box.right, top: box.top, bottom: box.bottom };
  }));
  const viewport = page.viewportSize();
  expect(nodes).toHaveLength(5);
  expect(nodes.every((node) => node.left >= 0 && node.right <= viewport.width && node.top >= 0 && node.bottom <= viewport.height)).toBe(true);
});

test('product concepts change the sample workspace without implying released software', async ({ page }) => {
  await expect(page.locator('[data-product-media="heroWorkspace"]')).toHaveAttribute('data-media-status', 'concept');
  await expect(page.locator('[data-product-media="workflowWorkspace"]')).toHaveAttribute('data-media-status', 'concept');
  await page.getByRole('button', { name: /Purchasing/ }).click();
  await expect(page.getByRole('button', { name: /Purchasing/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('region', { name: 'Purchasing conceptual interface' })).toContainText('₹ 18,640');
  await expect(page.locator('.concept-stamp')).toContainText('NOT RELEASED SOFTWARE');
  await page.getByRole('button', { name: /Reporting/ }).click();
  await expect(page.getByRole('region', { name: 'Reporting conceptual interface' })).toContainText('₹ 28,450');
});

test('industry scenes are original concepts and can be switched', async ({ page }) => {
  const hardware = page.getByRole('button', { name: /Hardware/ });
  await hardware.click();
  await expect(hardware).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('img', { name: 'Original conceptual vector scene for Hardware' })).toBeVisible();
  await expect(page.locator('.concept-label')).toContainText('ORIGINAL VECTOR CONCEPT');
  await page.getByRole('button', { name: /Hospitality/ }).click();
  await expect(page.locator('.scene-caption-row')).toContainText('A front-of-house flow');
});

test('mobile menu follows keyboard, closes with Escape, and keeps a visible focus ring', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('banner').getByRole('link', { name: 'Sornio home' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const menu = page.getByRole('button', { name: 'Open navigation' });
  await expect(menu).toBeFocused();
  await expect(menu).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
});

test('Windows is the first planned platform and future devices are not marked available', async ({ page }) => {
  await expect(page.locator('.windows-device')).toContainText('FIRST PLANNED RELEASE');
  for (const id of ['android', 'iphone', 'ipad', 'macos']) {
    const device = page.locator(`[data-platform-device="${id}"]`);
    await expect(device).toContainText('FUTURE POSSIBILITY');
  }
  await expect(page.locator('#downloads')).toContainText('There is no installer available for download today.');
  await expect(page.locator('#support')).toContainText('No support channel is open yet.');
});

test('the pre-launch interest form confirms honestly without sending or retaining data', async ({ page }) => {
  const formRequests = [];
  page.on('request', (request) => formRequests.push({ method: request.method(), url: request.url() }));
  await page.getByRole('textbox', { name: 'Follow the next chapter' }).fill('reader@example.com');
  await page.getByRole('button', { name: 'Register interest' }).click();
  await expect(page.getByRole('status')).toContainText('This preview does not send or save your email.');
  expect(formRequests).toEqual([]);
});

test('reduced motion stops an active story and preserves its static equivalent', async ({ page }) => {
  const section = await page.locator('.clarity-chapter').evaluate((element) => ({
    top: element.offsetTop,
    travel: element.offsetHeight - element.querySelector('.clarity-sticky').offsetHeight,
  }));
  await page.evaluate(({ top, travel }) => window.scrollTo({ top: top + travel * .45, behavior: 'instant' }), section);
  await page.waitForTimeout(100);
  await expect(page.locator('.clarity-stage')).not.toHaveAttribute('data-progress', '0');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.site-shell')).toHaveClass(/motion-reduced/);
  await expect(page.locator('.clarity-stage')).toHaveAttribute('data-progress', '0');
  const nodeState = await page.locator('.clarity-node').first().evaluate((node) => ({
    computedTransform: getComputedStyle(node).transform,
    inlineTransform: node.style.transform,
  }));
  expect(nodeState.computedTransform).toBe('none');
  expect(nodeState.inlineTransform).toBe('');
  await expect(page.getByText('Billing', { exact: true }).first()).toBeVisible();
});

test('mobile controls provide 44-pixel touch targets', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const navToggle = await page.getByRole('button', { name: 'Open navigation' }).boundingBox();
  expect(navToggle.width).toBeGreaterThanOrEqual(44);
  expect(navToggle.height).toBeGreaterThanOrEqual(44);
  for (const selector of ['.capability-option', '.industry-pick', '.footer-nav a']) {
    const target = await page.locator(selector).first().boundingBox();
    expect(target.height, `${selector} touch target`).toBeGreaterThanOrEqual(44);
  }
});

test('desktop, iPad and mobile pass automated accessibility checks', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => document.fonts.ready);
  const reports = [];
  for (const viewport of [viewports[1], viewports[5], viewports[8]]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += Math.max(350, innerHeight * .8)) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 55));
      }
      window.scrollTo(0, 0);
    });
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa', 'best-practice']).analyze();
    reports.push({
      viewport: viewport.name,
      violations: result.violations.map((issue) => ({
        id: issue.id,
        impact: issue.impact,
        help: issue.help,
        nodeCount: issue.nodes.length,
        targets: issue.nodes.map((node) => node.target),
      })),
    });
  }
  const reportDirectory = process.env.A11Y_REPORT_DIR ?? 'artifacts/w04/accessibility';
  await mkdir(reportDirectory, { recursive: true });
  await writeFile(`${reportDirectory}/axe-report.json`, `${JSON.stringify({
    generatedAt: new Date().toISOString(),
    tool: 'axe-core via @axe-core/playwright, executed in Playwright Chromium',
    tags: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa', 'best-practice'],
    viewports: reports,
    limitation: 'Automated rules and these three viewport runs do not establish complete WCAG 2.2 AA conformance; manual assistive-technology and expert review remain necessary.',
  }, null, 2)}\n`);
  expect(reports, JSON.stringify(reports, null, 2)).toEqual([
    { viewport: 'desktop', violations: [] },
    { viewport: 'iPad portrait', violations: [] },
    { viewport: 'mobile', violations: [] },
  ]);
});

test('company routes render directly, expose active navigation, and follow browser history', async ({ page }) => {
  await page.goto('/product');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('A clearer view');
  await expect(page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Product' })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('link', { name: 'Our Story', exact: true }).first().click();
  await expect(page).toHaveURL(/\/our-story$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Built close');
  await page.goBack();
  await expect(page).toHaveURL(/\/product$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('A clearer view');
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Built close');
});

test('download center reads a truthful versioned manifest and exposes no fake artifact links', async ({ page }) => {
  await page.goto('/downloads');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('A considered release');
  await expect(page.getByRole('heading', { name: 'Nothing to download today.' })).toBeVisible();
  for (const platform of ['Windows', 'macOS', 'Android', 'iOS and iPadOS']) {
    await expect(page.locator('.platform-release').filter({ hasText: platform })).toBeVisible();
  }
  await expect(page.locator('.platform-release button')).toHaveCount(4);
  await expect(page.locator('.platform-release button').first()).toBeDisabled();
  const manifestResponse = await page.request.get('/releases.json');
  expect(manifestResponse.ok()).toBeTruthy();
  const manifest = await manifestResponse.json();
  expect(manifest.schemaVersion).toBe(1);
  expect(manifest.platforms).toHaveLength(4);
  expect(manifest.platforms.every((item) => item.downloadUrl === null && item.sha256 === null)).toBe(true);
});

test('product and updates separate in-development direction from released features', async ({ page }) => {
  await page.goto('/product');
  await expect(page.getByText(/All capabilities described here are product direction/)).toBeVisible();
  await expect(page.getByText(/No compliance outcome is claimed/)).toBeVisible();
  await page.goto('/whats-new');
  await expect(page.getByRole('heading', { name: 'We have not published a software release yet.' })).toBeVisible();
  await expect(page.getByText(/There are no fabricated version numbers or dates here/)).toBeVisible();
});

test('story and support content remains grounded and does not collect customer data', async ({ page }) => {
  await page.goto('/our-story');
  await expect(page.getByText(/family familiar with bicycle retail in Punjab/)).toBeVisible();
  await expect(page.getByText(/That is an ambition—not a description of products or functionality available today/)).toBeVisible();
  await page.goto('/support');
  await expect(page.getByRole('heading', { name: 'No public support channel yet.' })).toBeVisible();
  await expect(page.getByText(/We do not collect support requests or personal information/)).toBeVisible();
});

test('dark brand system and decorative 3D have a static accessible fallback', async ({ page }) => {
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(17, 19, 16)');
  await expect(page.locator('.hero-stage')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Small business');
  await expect(page.locator('.orbit-fallback')).toBeVisible();
  await expect(page.locator('.orbit-scene canvas')).toHaveCount(1);
  await expect(page.locator('.orbit-scene')).toHaveAttribute('data-scene-visible', 'true');
  await expect(page.locator('.orbit-scene')).toHaveAttribute('aria-hidden', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.site-shell')).toHaveClass(/motion-reduced/);
  await expect(page.locator('.orbit-fallback')).toBeVisible();
});

test('WebGL failure keeps the static orbital artwork and essential hero text usable', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const fallbackPage = await context.newPage();
  await fallbackPage.addInitScript(() => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function safeFallback(type, ...args) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      return originalGetContext.call(this, type, ...args);
    };
  });
  await fallbackPage.goto('/');
  await expect(fallbackPage.getByRole('heading', { level: 1 })).toContainText('Small business');
  await expect(fallbackPage.locator('.orbit-scene canvas')).toHaveCount(0);
  await expect(fallbackPage.locator('.orbit-fallback')).toBeVisible();
  await context.close();
});

test('clarity-in-every-number chapter tells one sample sale end to end with honest labels', async ({ page }) => {
  await page.locator('#numbers').scrollIntoViewIfNeeded();
  await expect(page.getByRole('heading', { name: /Clarity in every number/i })).toBeVisible();
  const flow = page.getByTestId('sale-flow');
  await expect(flow).toHaveClass(/is-playing/);
  await expect(flow).toContainText('₹ 1,280');
  await expect(flow).toContainText('₹ 4,280');
  await expect(flow).toContainText('not customer results');
  await expect(page.locator('.sale-station')).toHaveCount(4);
});

test('transaction-flow graphic settles into its complete end state under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#numbers').scrollIntoViewIfNeeded();
  const flow = page.getByTestId('sale-flow');
  await expect(flow).toHaveClass(/is-playing/);
  const stations = await flow.locator('.sale-station').evaluateAll((items) => items.map((item) => ({
    opacity: getComputedStyle(item).opacity,
    transform: getComputedStyle(item).transform,
  })));
  expect(stations.every((station) => station.opacity === '1' && station.transform === 'none')).toBe(true);
  await expect(flow).toContainText('₹ 4,280');
  await expect(page.locator('.stock-after')).toBeVisible();
});

test('designed-for-Indian-businesses chapter keeps GST and payment language honest', async ({ page }) => {
  await page.locator('#india').scrollIntoViewIfNeeded();
  await expect(page.getByRole('heading', { name: /Designed for Indian businesses/i })).toBeVisible();
  await expect(page.locator('.gst-invoice')).toContainText('CONCEPT · SAMPLE STORE');
  await expect(page.locator('.gst-invoice')).toContainText('intended scope, not released software');
  await expect(page.locator('#india')).toContainText('No compliance outcome is claimed');
  await expect(page.locator('#india')).toContainText('UPI payments');
  await expect(page.locator('#india')).toContainText('IN DEVELOPMENT');
});

test('header gains its scrolled state after scrolling and the hero opens with a staggered sequence', async ({ page }) => {
  const header = page.locator('.site-header');
  await expect(header).not.toHaveClass(/is-scrolled/);
  await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
  await page.waitForTimeout(150);
  await expect(header).toHaveClass(/is-scrolled/);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(150);
  await expect(header).not.toHaveClass(/is-scrolled/);
  await expect(page.locator('.hero-eyebrow')).toHaveClass(/hero-enter/);
  await expect(page.locator('.hero-stage')).toHaveClass(/hero-enter/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('product media slots expose their presentation frame for future approved captures', async ({ page }) => {
  await expect(page.locator('[data-product-media="heroWorkspace"]')).toHaveAttribute('data-media-frame', 'window');
  await expect(page.locator('[data-product-media="workflowWorkspace"]')).toHaveAttribute('data-media-frame', 'window');
  await expect(page.locator('[data-product-media="heroWorkspace"]')).toHaveAttribute('data-media-status', 'concept');
});

test('the GSAP + Lenis motion stack is active on capable desktops only', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect.poll(() => page.evaluate(() => window.__sornioMotion?.gsap)).toBe(true);
  await expect.poll(() => page.evaluate(() => window.__sornioMotion?.lenis)).toBe(true);
  await expect(page.locator('html')).toHaveAttribute('data-scroll-mode', 'lenis');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => page.evaluate(() => window.__sornioMotion?.reducedMotion)).toBe(true);
  await expect(page.locator('html')).toHaveAttribute('data-scroll-mode', 'native');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('html')).toHaveAttribute('data-scroll-mode', 'lenis');
});

test('Lenis keeps instant programmatic scrolling immediate rather than hijacking it', async ({ page }) => {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1100);
  const mode = await page.evaluate(() => document.documentElement.dataset.scrollMode);
  expect(mode).toBe('lenis');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
});

test('masked headings reveal once on scroll and settle readable', async ({ page }) => {
  const heading = page.locator('#numbers').getByRole('heading', { level: 2 });
  const inner = heading.locator('.reveal-line-inner').first();
  const offset = () => inner.evaluate((el) => el.getBoundingClientRect().top - el.parentElement.getBoundingClientRect().top);
  expect(await offset()).toBeGreaterThan(20);
  await page.locator('#numbers').scrollIntoViewIfNeeded();
  await expect.poll(offset).toBeLessThan(2);
  await expect(heading).toContainText('Clarity in');
});

test('the 3D scene exposes adaptive render quality and a sized canvas', async ({ page }) => {
  const scene = page.locator('.orbit-scene');
  await expect(scene).toHaveAttribute('data-scene-visible', 'true');
  await expect.poll(() => scene.getAttribute('data-quality')).not.toBeNull();
  const quality = Number(await scene.getAttribute('data-quality'));
  expect(quality).toBeGreaterThan(0);
  expect(quality).toBeLessThanOrEqual(1.25);
  const canvas = await page.locator('.orbit-scene canvas').evaluate((element) => ({ width: element.width, height: element.height }));
  expect(canvas.width).toBeGreaterThan(0);
  expect(canvas.height).toBeGreaterThan(0);
});

test('reduced motion leaves every masked heading in its complete readable state', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#numbers').scrollIntoViewIfNeeded();
  const offsets = await page.locator('[data-reveal-heading] .reveal-line-inner').evaluateAll((elements) => elements.map((el) => el.getBoundingClientRect().top - el.parentElement.getBoundingClientRect().top));
  expect(offsets.length).toBeGreaterThan(5);
  expect(offsets.every((value) => Math.abs(value) < 2)).toBe(true);
});

test('editorial routes pass automated accessibility checks at phone and tablet sizes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const report = [];
  for (const route of ['/our-story', '/product', '/downloads', '/whats-new', '/support']) {
    const viewport = route === '/downloads' ? { width: 390, height: 844 } : { width: 820, height: 1180 };
    await page.setViewportSize(viewport);
    await page.goto(route);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
    const violations = results.violations.map((issue) => ({ id: issue.id, impact: issue.impact, help: issue.help, targets: issue.nodes.map((node) => node.target) }));
    report.push({ route, viewport, violations });
    expect(violations, `${route}: ${JSON.stringify(violations)}`).toEqual([]);
    const dimensions = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    expect(dimensions[0], `${route} horizontal overflow`).toBeLessThanOrEqual(dimensions[1]);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      const mobileDimensions = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      expect(mobileDimensions[0], `${route} ${width}px horizontal overflow`).toBeLessThanOrEqual(mobileDimensions[1]);
    }
  }
  const reportDirectory = process.env.A11Y_REPORT_DIR ?? 'artifacts/w05/accessibility';
  await mkdir(reportDirectory, { recursive: true });
  await writeFile(`${reportDirectory}/editorial-routes-axe-report.json`, `${JSON.stringify({
    generatedAt: new Date().toISOString(),
    tool: 'axe-core via @axe-core/playwright, executed in bundled Chromium',
    tags: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'],
    routes: report,
    limitation: 'Automated checks do not establish complete WCAG conformance; manual assistive-technology and expert review remain necessary.',
  }, null, 2)}\n`);
});
