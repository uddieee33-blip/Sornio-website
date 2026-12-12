import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * W12.5 — Signature Digital Experience.
 *
 * These contracts protect the refinement pass itself: that the site speaks in
 * one editorial voice, that each route opens in its own register, that the
 * Awakening passage is a typographic field rather than a column, that the
 * concept route ends in authentic product evidence, and that no composition
 * overflows at the phone widths the brief names.
 */

const ROUTES = ['/', '/product', '/reliability', '/about', '/support', '/whats-new', '/downloads', '/privacy', '/terms'];

/** Resolved font families for a selector, as the browser reports them. */
const families = (page, selector) =>
  page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily);

test.describe('W12.5 editorial system', () => {
  test('every public heading is set in the serif inscription', async ({ page }) => {
    await page.goto('/product');
    await expect(page.locator('.lp-page-hero__title')).toBeVisible();
    const hero = await families(page, '.lp-page-hero__title');
    expect(hero).toMatch(/Newsreader/i);

    await page.goto('/product');
    const h2 = await families(page, '.lp-shell .lp-h2');
    expect(h2).toMatch(/Newsreader/i);

    // Labels, navigation and body keep the grotesk: the serif is the voice,
    // not the whole type system.
    const lede = await families(page, '.lp-page-hero__lede');
    expect(lede).not.toMatch(/Newsreader/i);
    const nav = await families(page, '.lp-nav__desktop a');
    expect(nav).not.toMatch(/Newsreader/i);
  });

  test('the flagship headline and its section headings are the serif too', async ({ page }) => {
    // The flagship ships its own stylesheet after the token sheet, so this is
    // the route most likely to silently lose the display face.
    await page.goto('/');
    const h1 = await families(page, '.w11-hero h1');
    expect(h1).toMatch(/^["']?Newsreader/i);
    // W12.6 replaced `.w11-editorial` with the merged `.w11-connected` chapter
    // (see docs/reviews/W12-6-REDUCTION.md). The contract is unchanged in
    // meaning — the flagship's display headings are the serif — so it follows
    // the sections rather than the old class name. Three headings are checked
    // because the page has three display moments and each is styled by a
    // different rule. W12.9 moved the capture chapter to /product (brand rules),
    // so the middle heading is the scope ledger's.
    for (const selector of ['.w11-connected h2', '#w11-scope-title', '#w11-finale-title']) {
      expect(await families(page, selector), selector).toMatch(/^["']?Newsreader/i);
    }
    const kicker = await families(page, '.w11-kicker');
    expect(kicker).not.toMatch(/Newsreader/i);
  });

  test('the site is set in exactly three roles: a serif voice, one sans and a numeric face', async ({ page }) => {
    // W12.5 shipped with a third family still in the display slot: small
    // headings on /about, /reliability and /downloads resolved to Schibsted
    // Grotesk while the body was Instrument Sans — two humanist grotesks on
    // one page. Both were declared, so the loaded-family contract passed.
    //
    // W12.6 renamed this test to say what it actually guards. The brief calls
    // for a two-family system — Newsreader for the voice, Instrument Sans for
    // everything else. Archivo is a standing, deliberate exception declared in
    // W09 and kept for a single role: tabular figures in the transaction
    // evidence, where proportional digits make a column of rupee amounts jump.
    // Removing it would mean setting money in the same face as body copy, which
    // is a worse outcome than a third face used only for numbers. It is not an
    // unexamined extra, which is what the old name implied.
    const allowed = [/^Newsreader/, /^Instrument Sans/, /^Archivo/, /^IBM Plex Mono/, /^Newsreader Fallback/];
    for (const path of ['/', '/product', '/reliability', '/about', '/downloads']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const families = await page.evaluate(() => {
        const seen = new Set();
        document.querySelectorAll('body *').forEach((el) => {
          if (!el.textContent || !el.textContent.trim()) return;
          const r = el.getBoundingClientRect();
          if (r.width < 2 || r.height < 2) return;
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') return;
          seen.add(cs.fontFamily.split(',')[0].replace(/["']/g, ''));
        });
        return [...seen];
      });
      expect(families.filter((f) => !allowed.some((re) => re.test(f))), `unexpected families on ${path}`).toEqual([]);
    }
  });

  test('no public route declares a face it does not use', async ({ page }) => {
    // A face declared on every page and used on none is the trap that hid the
    // earlier --lp-sans defect: it made the typographic system look bigger
    // than it was, and an unused declaration can rot into a missing woff2
    // without anything failing. On the public routes the only declared faces
    // should be the ones the design actually sets.
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const declared = await page.evaluate(() => [...new Set([...document.fonts].map((f) => f.family))]);
    expect(declared.sort()).toEqual(
      ['Archivo Variable', 'IBM Plex Mono', 'Instrument Sans Variable', 'Newsreader Fallback', 'Newsreader Variable'].sort(),
    );
  });

  test('no interface text is set in a family that never loads', async ({ page }) => {
    // Schibsted Grotesk is declared but its woff2 is not in the built bundle,
    // so any label pointing at it silently fell back. Every face the page
    // actually renders must be a face the browser has loaded.
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const unloaded = await page.evaluate(() => {
      const families = new Set();
      document.querySelectorAll('body *').forEach((el) => {
        if (!el.textContent || !el.textContent.trim()) return;
        const rect = el.getBoundingClientRect();
        if (rect.width < 2) return;
        families.add(getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, ''));
      });
      const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')));
      return [...families].filter((f) => !loaded.has(f) && !/system-ui|Helvetica|Arial|monospace|sans-serif/i.test(f));
    });
    expect(unloaded).toEqual([]);
  });

  test('route openings use distinct registers instead of one template', async ({ page }) => {
    await page.goto('/product');
    await expect(page.locator('.lp-page-hero--index')).toHaveCount(1);
    // The contents list is a real control, not decoration: it selects the
    // workspace shown below it.
    const index = page.locator('.lp-hero-index__row');
    await expect(index).toHaveCount(8);
    await index.nth(1).click();
    await expect(page.locator('[data-product-media="counterWorkspace"]')).toBeVisible();

    await page.goto('/about');
    await expect(page.locator('.lp-page-hero--spread')).toHaveCount(1);
    await expect(page.locator('.lp-page-hero--spread .lp-pull')).toBeVisible();

    await page.goto('/downloads');
    await expect(page.locator('.lp-page-hero--compact')).toHaveCount(1);
  });

  test('no hero is centre-aligned', async ({ page }) => {
    for (const route of ['/product', '/about', '/support']) {
      await page.goto(route);
      const align = await page
        .locator('.lp-page-hero__grid')
        .evaluate((el) => getComputedStyle(el).textAlign);
      expect(align).not.toBe('center');
    }
  });
});

test.describe('W12.5 concept act', () => {
  test('the Awakening passage is a typographic field, not a column', async ({ page }) => {
    await page.goto('/w12/a');
    await expect(page.locator('.sp-field__word')).toHaveText('considered.');
    // The word is an outline: the sculpture shows through it.
    const stroke = await page
      .locator('.sp-field__word')
      .evaluate((el) => getComputedStyle(el).webkitTextStrokeWidth);
    expect(parseFloat(stroke)).toBeGreaterThan(0);
    // No stray duplicate of the word in the accessibility tree.
    const words = await page.getByRole('heading', { name: /Technology should feel considered/i }).count();
    expect(words).toBe(1);
    await expect(page.locator('.sp-fragment')).toHaveCount(7);
  });

  test('the field is whole under reduced motion and never starts hidden', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/w12/a');
    const word = page.locator('.sp-field__word');
    await expect(word).toBeVisible();
    const clip = await word.evaluate((el) => getComputedStyle(el).clipPath);
    expect(clip === 'none' || clip.includes('inset(0')).toBe(true);
    const fragmentOpacity = await page
      .locator('.sp-fragment')
      .first()
      .evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(fragmentOpacity).toBeGreaterThan(0.95);
    await context.close();
  });

  test('Discovery ends in authentic product evidence with honest provenance', async ({ page }) => {
    await page.goto('/w12/a');
    const evidence = page.locator('.sp-evidence');
    await expect(evidence).toHaveCount(1);
    await expect(evidence.locator('.sp-evidence__item')).toHaveCount(4);
    // Every plate is a real capture from the registry, not a placeholder.
    const sources = await evidence.locator('img').evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')));
    expect(sources).toEqual(
      expect.arrayContaining([
        '/product/captures/counter-dark.png',
        '/product/captures/stock-dark.png',
        '/product/captures/payments-closing-dark.png',
        '/product/captures/finance-dark.png',
      ]),
    );
    // The disclosure says exactly what these are.
    await expect(evidence).toContainText(/not native Windows screenshots/i);
    await expect(evidence).toContainText(/not a released product/i);
  });

  test('the concept header keeps a ground over bright content', async ({ page }) => {
    await page.goto('/w12/a');
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.scrollTo(0, Math.round(window.innerHeight * 3)));
    await page.waitForTimeout(1200);
    await expect(page.locator('.sp-header')).toHaveClass(/is-scrolled/);
    const bg = await page.locator('.sp-header').evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(bg).toMatch(/linear-gradient/);
  });
});

test.describe('W12.5 responsive integrity', () => {
  for (const width of [320, 375, 390, 430]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      for (const route of ['/', '/product', '/about', '/w12/a']) {
        await page.goto(route);
        await page.waitForTimeout(route === '/w12/a' ? 1200 : 400);
        // The document must never scroll sideways. Content inside an explicit
        // scroll/clip container (the tab strip, the industry marquee, the
        // fading act) is deliberately outside the column and is not a defect.
        const overflow = await page.evaluate(() => {
          const de = document.documentElement;
          if (de.scrollWidth > de.clientWidth + 1) return [`document ${de.scrollWidth} > ${de.clientWidth}`];
          const clipped = (el) => {
            for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
              const cs = getComputedStyle(node);
              if (['auto', 'scroll', 'hidden', 'clip'].includes(cs.overflowX)) return true;
            }
            return false;
          };
          const bad = [];
          document.querySelectorAll('body *').forEach((el) => {
            const cs = getComputedStyle(el);
            if (cs.position === 'fixed' || cs.visibility === 'hidden' || clipped(el)) return;
            const box = el.getBoundingClientRect();
            if (box.width > 1 && (box.right > de.clientWidth + 1.5 || box.left < -1.5)) {
              bad.push(`${el.tagName}.${String(el.className).slice(0, 40)}`);
            }
          });
          return bad.slice(0, 5);
        });
        expect(overflow, `${route} at ${width}px`).toEqual([]);
      }
    });
  }

  test('the opening inscription fits the phone measure', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto('/w12/a');
    await page.waitForTimeout(1200);
    const box = await page.locator('.sp-title').boundingBox();
    expect(box.width).toBeLessThanOrEqual(320);
    const field = await page.locator('.sp-field__word').boundingBox();
    expect(field.width).toBeLessThanOrEqual(320);
  });

  test('the phone directory is a compact index, not a second full listing', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/product');
    // The rail's secondary line (window title) is dropped so the eight areas
    // are not listed twice at full size before the first capture appears.
    const detail = await page.locator('.lp-dir-btn span').first().evaluate((el) => getComputedStyle(el).display);
    expect(detail).toBe('none');
  });

  test('the phone workspace rail says it continues, and follows the chosen area', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto('/product');
    const rail = page.locator('.lp-dir-rail');
    await rail.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);

    // Eight work areas cannot fit in a 320 px strip. W12.5 asserted this of the
    // homepage's `.lp-tabs-wrap`; the tabbed showcase was removed in the W12.6
    // reduction and /product's directory rail is now the only horizontal
    // workspace selector on the site, so the same contract is checked there.
    // The rail scrolls rather than wrapping to eight stacked rows, which would
    // push the first capture more than a screen down.
    expect(await rail.evaluate((el) => getComputedStyle(el).display)).toBe('flex');
    expect(await rail.evaluate((el) => el.scrollWidth > el.clientWidth + 1)).toBe(true);

    // Choosing an area that starts off-screen must bring it into view without
    // scrolling the page away from the capture it belongs to.
    const y = await page.evaluate(() => window.scrollY);
    await page.locator('.lp-dir-btn').last().click();
    await page.waitForTimeout(700);
    const state = await page.evaluate(() => {
      const w = document.querySelector('.lp-dir-rail');
      const btn = document.querySelector('.lp-dir-btn.is-active').getBoundingClientRect();
      const box = w.getBoundingClientRect();
      return {
        inView: btn.left >= box.left - 1 && btn.right <= box.right + 1,
        scrolled: w.scrollLeft > 0,
      };
    });
    expect(state.scrolled).toBe(true);
    expect(state.inView).toBe(true);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThan(400);

    // The button that is out of view still names its workspace; dropping the
    // sub-caption is what keeps the strip readable at 320 px, and every entry
    // repeats that caption under the capture anyway.
    expect(await page.locator('.lp-dir-btn span').first().evaluate((el) => getComputedStyle(el).display)).toBe('none');
  });

  test('product plates are shown whole on phones instead of cropped', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/product');
    const fit = await page.locator('.lp-stage-frame .lp-win-img').first().evaluate((el) => getComputedStyle(el).objectFit);
    expect(fit).toBe('contain');
  });

  test('the phone act does not leave a full blank screen behind a short passage', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/w12/a');
    await page.waitForTimeout(1200);
    const heights = await page
      .locator('.sp-passage')
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)));
    // Only the opening frame owns a full screen.
    expect(heights[0]).toBeGreaterThan(700);
    for (const h of heights.slice(1)) expect(h).toBeLessThan(700);
  });
});

test.describe('W12.5 accessibility', () => {
  test('the new route openings and evidence pass axe at phone and desktop widths', async ({ page }) => {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      for (const route of ['/product', '/about', '/downloads']) {
        await page.goto(route);
        await page.waitForTimeout(900);
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        const serious = violations.filter((v) => ['serious', 'critical'].includes(v.impact));
        expect(serious.map((v) => `${route} ${width} ${v.id}`)).toEqual([]);
      }
    }
  });

  /**
   * W12.7 — asset drift guard.
   *
   * Rasterised assets are generated, not hand-drawn, so the risk is a stale one:
   * someone edits the SVG masters or the sculpture geometry, rebuilds, and the
   * committed PNG/WebP still shows the old artwork. `identity:check` and
   * `poster:check` compare hashes in well under a second, so they belong in the
   * suite rather than in a reviewer's memory.
   */
  test('rasterised identity assets still match their masters', async () => {
    const { execFileSync } = await import('node:child_process');
    expect(() =>
      execFileSync('node', ['scripts/rasterise-identity.mjs', '--check'], { stdio: 'pipe' }),
    ).not.toThrow();
  });

  test('the sculpture posters were rendered from the current geometry', async () => {
    const { execFileSync } = await import('node:child_process');
    expect(() =>
      execFileSync('node', ['scripts/render-operations-poster.mjs', '--check'], { stdio: 'pipe' }),
    ).not.toThrow();
  });

  /**
   * W12.7 — the legal routes join the visual system.
   *
   * /privacy and /terms held the site's honesty commitments but rendered as an
   * unstyled column: no eyebrow, no register, no monospace labels. A page that
   * says "no policy is in force" should not itself look like an afterthought.
   */
  test('the legal routes read as part of the site, not a pasted document', async ({ page }) => {
    for (const route of ['/privacy', '/terms']) {
      await page.goto(route);
      const title = await families(page, '.lp-page-hero__title');
      expect(title, `${route} title`).toMatch(/Newsreader/i);
      const eyebrow = await families(page, '.lp-eyebrow');
      expect(eyebrow, `${route} eyebrow`).not.toMatch(/Newsreader/i);
      // Each clause carries a numbered rail so the page has structure, not prose.
      const clauses = page.locator('.lp-notice__clause');
      expect(await clauses.count(), `${route} clause count`).toBeGreaterThanOrEqual(3);
      const index = await families(page, '.lp-notice__index');
      expect(index, `${route} clause index`).toMatch(/IBM Plex Mono/i);
    }
  });

  test('the legal routes keep their honesty commitments verbatim in substance', async ({ page }) => {
    await page.goto('/privacy');
    const privacy = await page.locator('.lp-notice').innerText();
    expect(privacy).toContain('sets no advertising cookies');
    expect(privacy).toContain('SQLCipher-encrypted');
    expect(privacy).toContain('Digital Personal Data Protection Act');
    expect(privacy).not.toMatch(/we (collect|store|share) your data/i);

    await page.goto('/terms');
    const terms = await page.locator('.lp-notice').innerText();
    expect(terms).toContain('Nothing on this site constitutes a commercial offer');
    expect(terms).toContain('₹1,129.80');
    expect(terms).toMatch(/Governing law and jurisdiction/i);
  });

  /**
   * W12.7 — two defects that only a rendered frame showed.
   *
   * The tier ledger on /reliability abbreviated its own labels on narrow
   * screens ("Windows CI veri…"), which is the one table on the site whose
   * entire job is to name the evidence. And on /downloads at 320px the
   * descender of the title's first sentence collided with the soft second
   * sentence beneath it.
   */
  test('the evidence ledger never abbreviates the evidence', async ({ page }) => {
    for (const width of [320, 390, 768, 900]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/reliability');
      await expect(page.locator('.lp-tier-ledger')).toBeVisible();
      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll('.lp-tier-ledger__label')]
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.textContent),
      );
      expect(clipped, `truncated tier labels at ${width}px`).toEqual([]);
    }
  });

  test('the page title keeps its second sentence clear of the first', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto('/downloads');
    await expect(page.locator('.lp-page-hero__title')).toBeVisible();
    const overlap = await page.evaluate(() => {
      const title = document.querySelector('.lp-page-hero__title');
      const soft = title.querySelector('.lp-h2__soft');
      // The first text node's line box: compare the title's own content bottom
      // against where the soft sentence begins.
      const softTop = soft.getBoundingClientRect().top;
      const range = document.createRange();
      range.selectNodeContents(title);
      const rects = [...range.getClientRects()].filter((r) => r.height > 0);
      const firstHalf = rects.filter((r) => r.bottom <= softTop + 0.5);
      return firstHalf.length ? Math.round(softTop - Math.max(...firstHalf.map((r) => r.bottom))) : null;
    });
    expect(overlap).not.toBeNull();
    // 12px with the fix; the pre-fix layout measured -0.4px, i.e. the descender
    // sat on the next cap line. A tolerance of 2px is well inside that difference.
    expect(overlap, 'gap between the title halves at 320px').toBeGreaterThan(2);
  });

  /**
   * W12.7 — small-type contrast, measured rather than trusted.
   *
   * Two AA failures survived W12.6 because the axe sweep in the suite reads a
   * page once, and both of these live below the fold: the cream scope ledger's
   * 12px numerals (commented as 4.6:1, actually 4.38:1 against the row tint)
   * and the capture plate's title bar, which sat at 72% opacity for as long as
   * the plate was below the fold because its entrance animation used opacity.
   * The second one is the interesting one: the most evidential element on the
   * homepage was the dimmest thing on it, for the whole time a reader was
   * scrolling towards it.
   *
   * This computes the ratio from computed styles so it does not depend on when
   * axe happens to sample a transition.
   */
  test('small type below the fold clears AA against its real background', async ({ page }) => {
    const ratio = (fg, bg) => {
      const lin = (c) => {
        const v = c / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      const a = lum(fg);
      const b = lum(bg);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    };
    const parse = (css) => css.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);

    await page.goto('/');
    await page.waitForTimeout(900);

    // The cream ledger numerals.
    const scope = await page.evaluate(() => {
      const el = document.querySelector('.w11-scope__index');
      return {
        color: getComputedStyle(el).color,
        bg: getComputedStyle(document.querySelector('.w11-scope')).backgroundColor,
      };
    });
    expect(ratio(parse(scope.color), parse(scope.bg)), 'scope ledger numerals').toBeGreaterThanOrEqual(4.5);

    // The hero sculpture's caption, including any opacity on its ancestors:
    // opacity is part of the rendered colour, so it has to be part of the sum.
    // (W12.9: the capture plate this probe used to read moved to /product
    // with the rest of the homepage's application screenshots.)
    const caption = await page.evaluate(() => {
      const el = document.querySelector('.w11-hero__caption span');
      let opacity = 1;
      for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
        opacity *= Number(getComputedStyle(n).opacity);
      }
      return {
        color: getComputedStyle(el).color,
        opacity: Number(opacity.toFixed(3)),
        bg: getComputedStyle(document.querySelector('.w11-hero')).backgroundColor,
      };
    });
    expect(caption.opacity, 'the hero caption is not dimmed by staging').toBe(1);
    const blended = parse(caption.color).map((c, i) => c * caption.opacity + parse(caption.bg)[i] * (1 - caption.opacity));
    expect(ratio(blended, parse(caption.bg)), 'hero sculpture caption').toBeGreaterThanOrEqual(4.5);
  });

  test('every route holds AA contrast after a full scroll, not just above the fold', async ({ page }) => {
    for (const route of ['/', '/product', '/reliability']) {
      await page.goto(route);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 700) {
        await page.evaluate((v) => window.scrollTo(0, v), y);
        await page.waitForTimeout(45);
      }
      await page.waitForTimeout(700);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      const serious = violations.filter((v) => ['serious', 'critical'].includes(v.impact));
      expect(serious.map((v) => `${route} ${v.id}`)).toEqual([]);
    }
  });

  test('the product contents list is keyboard operable', async ({ page }) => {
    await page.goto('/product');
    const row = page.locator('.lp-hero-index__row').nth(2);
    await row.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-product-media="splitPaymentWorkspace"]')).toBeVisible();
  });
});
