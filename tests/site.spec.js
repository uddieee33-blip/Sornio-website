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
  await expect(page.getByRole('heading', { level: 1, name: /Powering.*Possibilities/i })).toBeVisible();
  await expect(page.getByText('Small business, big numbers.')).toBeVisible();
  await expect(page.locator('.hero-detail')).toContainText('operating system in the making');
  await expect(page.locator('.hero-caption')).toContainText('not an application screenshot');
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
  const targets = await page.locator('a[href^="#"]').evaluateAll((links) => links.map((link) => ({ href: link.getAttribute('href'), found: Boolean(document.querySelector(link.getAttribute('href'))) })));
  expect(targets.length).toBeGreaterThanOrEqual(20);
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
