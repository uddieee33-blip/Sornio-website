import { test, expect } from '@playwright/test';

/**
 * W09 creative-direction prototypes.
 * These guard the review surface: the three directions must keep rendering,
 * keep their content without animation, and never regress into unreadable type
 * or horizontal overflow. They are not a substitute for the visual review.
 */

const CONCEPTS = ['a', 'b', 'c'];

const VIEWPORTS = [
  { name: 'small mobile 320', width: 320, height: 720 },
  { name: 'mobile 390', width: 390, height: 844 },
  { name: 'tablet 768', width: 768, height: 1024 },
  { name: 'tablet 1024', width: 1024, height: 768 },
  { name: 'desktop 1440', width: 1440, height: 900 },
  { name: 'desktop 1920', width: 1920, height: 1080 },
];

for (const id of CONCEPTS) {
  test.describe(`concept ${id}`, () => {
    test('renders the brand promise and a primary action', async ({ page }) => {
      await page.goto(`/w09/${id}`);
      const h1 = page.locator('h1');
      await expect(h1).toContainText('Powering');
      await expect(h1).toContainText('possibilities');
      // One dominant call to action in the first viewport.
      await expect(page.getByRole('link', { name: /see the product|open the specimen/i }).first()).toBeVisible();
      // Honest release status is always present, not buried.
      await expect(page.getByText(/in development/i).first()).toBeVisible();
    });

    test('keeps every section in the document without animation', async ({ browser }) => {
      const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      await page.goto(`/w09/${id}`);
      // With reduced motion nothing may be left transparent or translated away.
      const gated = await page.evaluate(() => {
        const hidden = [];
        document.querySelectorAll('main h1, main h2, main p, main li, [data-reveal]').forEach((el) => {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') return;
          const opacity = parseFloat(cs.opacity);
          const moved = cs.transform !== 'none' && !/matrix\(1, 0, 0, 1, 0, 0\)/.test(cs.transform);
          if (opacity < 0.99 || moved) hidden.push(el.tagName);
        });
        return hidden;
      });
      expect(gated).toEqual([]);
      await expect(page.getByRole('heading', { level: 2, name: 'Powering possibilities.' })).toBeVisible();
      await context.close();
    });

    for (const vp of VIEWPORTS) {
      test(`no horizontal overflow or unreadable type at ${vp.name}`, async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(`/w09/${id}`);
        await page.evaluate(() => document.fonts.ready);

        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(1);

        const tiny = await page.evaluate(() => {
          const found = [];
          document.querySelectorAll('main p, main li, main a, main dt, main dd, main th, main td, footer a, footer p, footer h2, footer span').forEach((el) => {
            if (!el.textContent?.trim()) return;
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden') return;
            const box = el.getBoundingClientRect();
            if (!box.width || !box.height) return;
            const size = parseFloat(cs.fontSize);
            if (size > 0 && size < 12.5) found.push({ size, text: el.textContent.trim().slice(0, 30) });
          });
          return found;
        });
        expect(tiny, `text below 12.5px: ${JSON.stringify(tiny)}`).toEqual([]);
      });
    }

    test('mobile navigation opens, traps nothing and closes on Escape', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/w09/${id}`);
      const toggle = page.getByRole('button', { name: /open navigation/i });
      await expect(toggle).toBeVisible();
      await toggle.click();
      await expect(page.getByRole('button', { name: /close navigation/i })).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('#w09-navigation')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: /open navigation/i })).toHaveAttribute('aria-expanded', 'false');
    });

    test('essential content survives a script-error-free load and semantic landmarks exist', async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(`/w09/${id}`);
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.locator('header.w09-nav')).toHaveCount(1);
      await expect(page.locator('footer.w09-footer')).toHaveCount(1);
      await expect(page.locator('a.w09-skip')).toHaveAttribute('href', '#content');
      expect(errors).toEqual([]);
    });

    test('states no installer, no price and no fabricated proof', async ({ page }) => {
      await page.goto(`/w09/${id}`);
      await expect(page.locator('h1')).toBeVisible();
      const body = (await page.evaluate(() => document.body.innerText)).toLowerCase();
      // Must not claim availability it does not have.
      expect(body).not.toContain('download now');
      expect(body).not.toContain('free trial');
      expect(body).not.toContain('trusted by');
      expect(body).not.toMatch(/₹\s?\d+\/mo/);
      // Must disclose that sample figures are illustrative.
      expect(body).toMatch(/sample|illustrative/);
    });
  });
}

test('the review index links to all three directions', async ({ page }) => {
  await page.goto('/w09');
  await expect(page.getByRole('heading', { name: /three directions/i })).toBeVisible();
  for (const id of CONCEPTS) {
    await expect(page.locator(`a.ch-card__open[href="/w09/${id}"]`)).toBeVisible();
  }
});
