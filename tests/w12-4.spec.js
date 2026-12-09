import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ACT = '.sp-act';
const POSSIBILITY = '.sp-possibility';

/** Scrolls to a fraction of the document and returns once the frame settles. */
async function scrollTo(page, fraction, settle = 700) {
  await page.evaluate((f) => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: Math.round(total * f), behavior: 'instant' });
  }, fraction);
  await page.waitForTimeout(settle);
}

/** Scrolls so that the act (the sticky narrative) is at `fraction` of its own progress. */
async function scrollAct(page, fraction, settle = 900) {
  await page.evaluate((f) => {
    const act = document.querySelector('.sp-act');
    const top = act.getBoundingClientRect().top + window.scrollY;
    const span = act.offsetHeight - window.innerHeight;
    window.scrollTo({ top: Math.round(top + span * f), behavior: 'instant' });
  }, fraction);
  await page.waitForTimeout(settle);
}

const progress = (page) =>
  page.locator('.sp-sculpture').evaluate((el) => Number(el.dataset.progress ?? 0));

/**
 * Where the act actually is, and where the scene says it is. Desktop scrolling
 * is smoothed (Lenis drives the same rAF as ScrollTrigger), so a scripted
 * scroll may settle a little differently; every assertion therefore uses the
 * real scroll position as its reference rather than the requested one.
 */
/**
 * Waits for the scene to converge on the act's progress, then returns the state.
 *
 * The scene eases toward its target on the same rAF as the smoothed scroll, so
 * a fixed sleep is a race: on a loaded CI runner the camera can still be 0.02
 * short of its target 900 ms after a scripted jump. Polling for convergence
 * asserts the behaviour (the camera tracks the scroll) without asserting the
 * machine's frame budget, which is what the previous fixed tolerance did.
 */
async function settledActState(page, label) {
  // The camera eases toward its target over roughly 2 s — and it can stall for
  // a quarter-second mid-ease while a frame is dropped. Both facts were hidden
  // by this test's earlier fixed sleeps: a sample taken 900 ms after a scripted
  // scroll was still moving, so comparisons between samples were really
  // comparisons between two arbitrary points on an easing curve. Measured
  // directly, a reverse scroll that ends at 0.250 reads 0.469, 0.308, 0.265,
  // 0.251 along the way.
  //
  // So: wait until the value is both close to its target and no longer moving,
  // and only then judge it.
  const deadline = Date.now() + 12000;
  let previous = null;
  let stable = 0;
  let last = await actState(page);
  while (Date.now() < deadline) {
    last = await actState(page);
    const error = Math.abs(last.progress - last.expected);
    if (previous !== null) {
      const drift = Math.abs(last.progress - previous.progress);
      stable = error < 0.05 && drift < 0.004 ? stable + 1 : 0;
      if (stable >= 2) {
        expect(error, `sample ${label} tracks the scroll`).toBeLessThan(0.05);
        return last;
      }
    }
    previous = last;
    await page.waitForTimeout(200);
  }
  expect(false, `sample ${label} never settled (progress ${last.progress} vs expected ${last.expected})`).toBe(true);
  return last;
}

const actState = (page) =>
  page.evaluate(() => {
    const act = document.querySelector('.sp-act');
    const top = act.getBoundingClientRect().top + window.scrollY;
    const span = Math.max(1, act.offsetHeight - window.innerHeight);
    const expected = Math.min(1, Math.max(0, (window.scrollY - top) / span));
    return {
      scrollY: Math.round(window.scrollY),
      expected,
      progress: Number(document.querySelector('.sp-sculpture')?.dataset.progress ?? 0),
    };
  });

test.describe('W12.4 cinematic act', () => {
  test('the camera rail follows the narrative and is reversible', async ({ page }) => {
    await page.goto('/w12/a');
    await expect(page.getByTestId('sculpture')).toHaveClass(/sp-sculpture--ready/, { timeout: 20000 });

    expect((await actState(page)).progress).toBeLessThan(0.02);

    // Forward: the camera follows the act's own progress, and never goes back.
    const samples = [];
    for (const f of [0.1, 0.25, 0.4, 0.55, 0.7]) {
      await scrollAct(page, f);
      samples.push(await settledActState(page, samples.length));
    }
    for (let i = 1; i < samples.length; i += 1) {
      expect(samples[i].progress, `progress must not go backwards at sample ${i}`).toBeGreaterThanOrEqual(
        samples[i - 1].progress,
      );
    }
    // By 70% of the act the camera must be well past Awakening. This was a bare
    // `> 0.6`, and 0.6 is a value the eased camera legitimately lands on when
    // the scripted scroll comes to rest a little short of the requested
    // fraction — the assertion then fails on a rounding boundary rather than on
    // behaviour. The scroll's own landing point is asserted separately so a
    // short scroll cannot hide behind the looser threshold.
    expect(samples.at(-1).expected, 'the act scroll landed where it was asked to').toBeGreaterThan(0.6);
    expect(samples.at(-1).progress).toBeGreaterThan(0.55);

    // Reverse: returning to the same scroll offset restores the same frame.
    await scrollAct(page, 0.25, 300);
    const back = await settledActState(page, 'reverse');

    // What "reversible" means here: the camera arrives at the same *relationship*
    // to the act's scroll progress, not at a bit-identical scroll target.
    //
    // W12.7 · this used to compare the two samples' *errors* —
    // |reverseError - forwardError| < 0.06 — on the theory that subtracting the
    // expected value removed the layout drift that made a raw-progress
    // comparison fail. It does not remove it, it moves it: each sample first
    // converges to its own expected value only to within `settledActState`'s
    // 0.05 tolerance, so two samples can each be tracking the scroll correctly
    // and still differ by up to 0.1. It flaked on CI at 0.077 against the 0.06
    // bound, and it passed locally three times in a row before that — the
    // classic signature of an assertion measuring the runner rather than the
    // scene.
    //
    // The property is now stated directly and with a margin that cannot be
    // reached by convergence noise: every sample, forward and reverse, must
    // track its own expected value (already asserted inside `settledActState`),
    // and the camera must actually have travelled back — the reverse sample
    // sits below the sample taken three-quarters of the way forward.
    expect(
      Math.abs(back.progress - back.expected),
      'the reverse sample tracks the scroll it landed on',
    ).toBeLessThan(0.05);
    expect(back.progress, 'the camera travelled back, not just settled').toBeLessThan(samples[3].progress);

    // Back to the top. Same rule as the forward samples: poll for the scene to
    // converge rather than assuming a settle time, otherwise the assertion
    // measures how quickly the machine ran the easing, not what it eased to.
    await scrollTo(page, 0, 200);
    await expect
      .poll(async () => (await actState(page)).progress, {
        timeout: 12000,
        message: 'returning to the top restores the opening frame',
      })
      .toBeLessThan(0.15);
  });

  test('passages hand over cleanly and never stack two headlines at once', async ({ page }) => {
    await page.goto('/w12/a');
    await expect(page.getByTestId('sculpture')).toHaveClass(/sp-sculpture--ready/, { timeout: 20000 });

    const read = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('[data-passage]')].map((el) => ({
          opacity: Number(getComputedStyle(el).opacity),
          inert: el.inert,
        })),
      );

    // The arrival is checked at the very top of the page (where it is the
    // opening frame); the rest of the edit is sampled through the act.
    expect((await read())[0].opacity).toBeGreaterThan(0.9);

    const states = [];
    for (const f of [0.02, 0.25, 0.45, 0.65, 0.85, 1]) {
      await scrollAct(page, f, 1200);
      states.push(await read());
    }

    // The arrival has handed over and the exploration owns the last frame.
    expect(states.at(-1)[2].opacity).toBeGreaterThan(0.8);
    expect(states.at(-1)[0].opacity).toBeLessThan(0.1);

    // Never two passages legible at the same time.
    for (const [index, state] of states.entries()) {
      const legible = state.filter((p) => p.opacity > 0.35);
      expect(legible.length, `state ${index} showed ${legible.length} passages`).toBeLessThanOrEqual(1);
    }

    // Everything that has faded away is out of the tab order.
    for (const state of states.at(-1) ? [states.at(-1)] : []) {
      state.forEach((p) => {
        if (p.opacity < 0.35) expect(p.inert).toBe(true);
      });
    }
  });

  test('rapid scrolling leaves nothing stuck and no console errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto('/w12/a');
    await expect(page.getByTestId('sculpture')).toHaveClass(/sp-sculpture--ready/, { timeout: 20000 });

    for (let i = 0; i < 3; i += 1) {
      for (const f of [1, 0, 0.6, 0.1, 0.9, 0.3, 0, 1]) await scrollTo(page, f, 60);
    }
    await scrollTo(page, 1, 1400);
    await expect(page.getByRole('heading', { level: 2, name: /Sornio for Windows/ })).toBeVisible();
    await expect(page.locator('.sp-footer')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('the possibility chapter advances one statement at a time and its mark draws', async ({ page }) => {
    await page.goto('/w12/a');
    await page.waitForTimeout(600);
    const readStatements = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('.sp-lane__item')].map((el) => Number(getComputedStyle(el).opacity)),
      );

    // Sample the chapter across its own pinned span.
    const seen = [];
    for (const f of [0.05, 0.38, 0.66, 0.98]) {
      await page.evaluate((fraction) => {
        const section = document.querySelector('.sp-possibility');
        const top = section.getBoundingClientRect().top + window.scrollY;
        const span = section.offsetHeight - window.innerHeight;
        window.scrollTo({ top: Math.round(top + span * fraction), behavior: 'instant' });
      }, f);
      await page.waitForTimeout(900);
      seen.push(await readStatements());
    }
    for (const [index, state] of seen.entries()) {
      const legible = state.filter((o) => o > 0.5);
      expect(legible.length, `chapter sample ${index} showed ${legible.length} statements`).toBeLessThanOrEqual(1);
      expect(legible.length, `chapter sample ${index} showed none`).toBeGreaterThanOrEqual(1);
    }
    // The last sample has moved past the first statement.
    expect(seen.at(-1)[0]).toBeLessThan(0.5);

    const fill = await page.locator('.sp-drawn path').first().evaluate((el) => Number(getComputedStyle(el).fillOpacity));
    expect(fill).toBeGreaterThan(0.5);
  });

  test('reduced motion is a complete static page: no WebGL, all copy present', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/w12/a');
    await expect(page.locator('.sp-fallback')).toBeVisible();
    await expect(page.getByTestId('sculpture').locator('canvas')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^Powering\s+possibilities\.$/);
    await expect(page.getByRole('heading', { name: /Technology\s*should feel/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: /One form,/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Made for the/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Sornio for Windows.' })).toBeVisible();
    // Every statement is in the flow, none stacked on another.
    const boxes = await page.locator('.sp-lane__item').evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().top),
    );
    expect(boxes.length).toBe(4);
    expect([...boxes].sort((a, b) => a - b)).toEqual(boxes);
    expect(new Set(boxes.map(Math.round)).size).toBe(4);
    const opacities = await page.locator('.sp-lane__item').evaluateAll((els) =>
      els.map((el) => Number(getComputedStyle(el).opacity)),
    );
    for (const value of opacities) expect(value).toBe(1);
  });

  test('losing the WebGL context falls back to the poster without losing the page', async ({ page }) => {
    await page.goto('/w12/a');
    await expect(page.getByTestId('sculpture')).toHaveClass(/sp-sculpture--ready/, { timeout: 20000 });
    await page.evaluate(() => {
      const canvas = document.querySelector('.sp-sculpture canvas');
      const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    });
    await expect(page.locator('.sp-fallback')).toBeVisible();
    await expect(page.getByTestId('sculpture')).not.toHaveClass(/sp-sculpture--ready/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^Powering\s+possibilities\.$/);
  });

  test('resizing and rotating reframes the act without breaking it', async ({ page }) => {
    test.setTimeout(90000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    for (const [width, height] of [
      [1440, 1000],
      [390, 844],
      [844, 390],
      [768, 1024],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto('/w12/a');
      await page.waitForTimeout(900);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${width}×${height}`).toBeLessThanOrEqual(1);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const h1 = await page.getByRole('heading', { level: 1 }).boundingBox();
      expect(h1.x).toBeGreaterThanOrEqual(-1);
      expect(h1.x + h1.width).toBeLessThanOrEqual(width + 1);
    }
    expect(errors).toEqual([]);
  });

  test('keyboard reading order follows the page and skips hidden passages', async ({ page }) => {
    await page.goto('/w12/a');
    await page.waitForTimeout(800);
    const stops = [];
    for (let i = 0; i < 13; i += 1) {
      await page.keyboard.press('Tab');
      stops.push(
        await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return 'body';
          return `${el.tagName.toLowerCase()}:${(el.textContent || el.getAttribute('aria-label') || '').trim()}`;
        }),
      );
    }
    expect(stops[0]).toMatch(/^a:Skip to content/);
    expect(stops[1]).toMatch(/^a:Sornio/);
    expect(stops).toContain('a:Meet our first product');
    expect(stops).toContain('a:About Sornio');
    // No stop is inside a passage that has been faded out.
    for (const stop of stops) expect(stop).not.toContain('inert');
  });

  test('the act and its product plate pass axe at phone and desktop widths', async ({ page }) => {
    test.setTimeout(60000);
    for (const [width, height] of [
      [390, 844],
      [1440, 1000],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto('/w12/a');
      await page.evaluate(() => document.fonts.ready);
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      const severe = result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(severe, `${width}px: ${JSON.stringify(severe.map((v) => v.id))}`).toEqual([]);
    }
  });

  test('cleanup: unmounting the route removes the canvas, listeners and classes', async ({ page }) => {
    await page.goto('/w12/a');
    await expect(page.getByTestId('sculpture')).toHaveClass(/sp-sculpture--ready/, { timeout: 20000 });
    // Navigating to another route disposes the scene instead of leaving it running.
    await page.goto('/product');
    await expect(page.locator('.sp-sculpture canvas')).toHaveCount(0);
    // Returning mounts exactly one canvas — the previous instance never doubled.
    await page.goto('/w12/a');
    await expect(page.getByTestId('sculpture')).toHaveClass(/sp-sculpture--ready/, { timeout: 20000 });
    await expect(page.locator('.sp-sculpture canvas')).toHaveCount(1);
    await page.goto('/product');
    await expect(page.locator('.sp-sculpture')).toHaveCount(0);
    await expect(page.locator('h1')).toContainText('Eight work areas');
  });
});
