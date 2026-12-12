/**
 * W13.2 — identity integration and review contracts.
 *
 * The reversible preview must never leak into production by accident, the
 * production identity must remain byte-identical, and the private review
 * surface must stay isolated and complete.
 */
import { test, expect } from '@playwright/test';

test.describe('W13.2 identity integration contracts', () => {
  test('production renders the control identity, untouched', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.lp-brand svg path');
    const state = await page.evaluate(() => ({
      preview: document.documentElement.dataset.identityPreview ?? null,
      favicon: document.querySelector('link[rel="icon"][type="image/svg+xml"]')?.getAttribute('href'),
      navD: (document.querySelector('.lp-brand svg path')?.getAttribute('d') ?? ''),
    }));
    expect(state.preview).toBeNull();
    expect(state.favicon).toBe('/brand/w12-3/favicon.svg');
    // The control folded-plane symbol path (from src/w12/identity.js) starts M16.95 4
    expect(state.navD.startsWith('M16.95')).toBe(true);
    // production keeps its own robots discipline (no preview noindex injected)
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test('the F2 preview swaps chrome, favicon and opts out of indexing', async ({ page }) => {
    await page.goto('/?identity=f2');
    await page.waitForSelector('.lp-brand svg path');
    const state = await page.evaluate(() => ({
      preview: document.documentElement.dataset.identityPreview,
      favicon: document.querySelector('link[rel="icon"][type="image/svg+xml"]')?.getAttribute('href'),
      navD: (document.querySelector('.lp-brand svg path')?.getAttribute('d') ?? ''),
    }));
    expect(state.preview).toBe('f2');
    expect(state.favicon).toBe('/brand/w13-2/F2-refined/favicon.svg');
    // The refined F2 blade path starts M15.8 42.8
    expect(state.navD.startsWith('M15.8 42.8')).toBe(true);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
  });

  test('the founder review surface is private, complete and honest', async ({ page, request }) => {
    const res = await request.get('/brand/w13-2/review.html');
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toMatch(/noindex/);
    for (const item of [
      'Original F2 versus refined F2', 'Final proposed wordmark', 'lockups',
      'True-size favicon comparison', 'Desktop homepage integration',
      'Mobile homepage integration', 'Before-and-after', 'Brand system application',
      'Performance comparison', 'Outstanding approval decisions',
    ]) {
      expect(html, item).toContain(item);
    }
    expect(html).toMatch(/not a permanent approval/);
    expect(html).toMatch(/not permanently approved/);
    // the captures and cards it shows must exist
    for (const asset of [
      '/brand/w13-2/captures/f2-home-1440-f0.png',
      '/brand/w13-2/captures/control-home-1440-f0.png',
      '/brand/w13-2/F2-refined/social-preview-1200x630.png',
      '/brand/w12-3/social-preview-1200x630.png',
    ]) {
      expect((await request.get(asset)).status(), asset).toBe(200);
    }
  });

  test('social preview metadata and assets are wired for production', async ({ page, request }) => {
    await page.goto('/');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', '/brand/w12-3/social-preview-1200x630.png');
    expect((await request.get('/brand/w12-3/social-preview-1200x630.png')).status()).toBe(200);
    expect((await request.get('/brand/w13-2/F2-refined/favicon-16.png')).status()).toBe(200);
    expect((await request.get('/brand/w13-2/F2-refined/favicon-32.png')).status()).toBe(200);
    expect((await request.get('/brand/w13-2/F2-refined/app-icon-180.png')).status()).toBe(200);
  });

  test('the preview never appears in production navigation', async ({ page }) => {
    await page.goto('/');
    const html = await page.content();
    expect(html).not.toMatch(/identity=f2/);
    expect(html).not.toMatch(/w13-2\/review/);
  });
});
