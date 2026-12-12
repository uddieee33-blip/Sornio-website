/**
 * W13.1 identity-specific browser contracts.
 *
 * The identity exploration must never leak into production: the boards are
 * noindex internal surfaces, the live site keeps the control identity, and the
 * masters behind the boards stay complete and parseable.
 */
import { test, expect } from '@playwright/test';

test.describe('W13.1 identity exploration contracts', () => {
  test('the review board is a complete, noindex, private surface', async ({ page }) => {
    await page.goto('/brand/w13-1/review.html');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    for (const name of ['Control', 'F1 · Swept', 'F2 · Blade', 'F3 · Fold Fin']) {
      await expect(page.getByRole('heading', { name })).toHaveCount(5); // five sections repeat the four
    }
    // The recommendation must never read as approval.
    await expect(page.getByText('not an approval', { exact: false })).toBeVisible();
    await expect(page.getByText('not founder-approved', { exact: false }).first()).toBeVisible();
  });

  test('application studies and integration previews exist and stay isolated', async ({ page, request }) => {
    for (const path of ['applications.html', 'integration.html']) {
      const res = await request.get(`/brand/w13-1/${path}`);
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html).toMatch(/noindex/);
      expect(html).toMatch(/studies|preview/i);
    }
    await page.goto('/brand/w13-1/integration.html');
    await expect(page.getByText('the live site is unchanged', { exact: false }).first()).toBeVisible();
  });

  test('production routes never reference the exploration surfaces', async ({ page }) => {
    const refs = [];
    await page.goto('/');
    const html = await page.content();
    if (/brand\/w13-1|w13-identity/.test(html)) refs.push('home');
    expect(refs).toEqual([]);
  });

  test('the SVG masters are complete for every candidate', async ({ request }) => {
    const files = [
      'symbol.svg', 'symbol-on-light.svg', 'symbol-mono-black.svg', 'symbol-mono-white.svg',
      'wordmark.svg', 'wordmark-on-light.svg', 'wordmark-mono-black.svg', 'wordmark-mono-white.svg',
      'lockup-horizontal.svg', 'lockup-horizontal-on-light.svg',
      'lockup-stacked.svg', 'lockup-stacked-on-light.svg',
      'favicon.svg', 'app-icon-512.svg', 'app-icon-180.svg',
    ];
    for (const dir of ['control', 'F1-swept', 'F2-blade', 'F3-fold-fin']) {
      for (const file of files) {
        const res = await request.get(`/brand/w13-1/${dir}/${file}`);
        expect(res.status(), `${dir}/${file}`).toBe(200);
        const svg = await res.text();
        expect(svg, `${dir}/${file}`).toMatch(/<svg[^>]*viewBox="/);
        expect(svg, `${dir}/${file}`).toMatch(/<path d="M/);
      }
    }
    const res = await request.get('/brand/w13-1/directions.json');
    expect(res.status()).toBe(200);
    expect((await res.json()).candidates).toHaveLength(4);
  });
});
