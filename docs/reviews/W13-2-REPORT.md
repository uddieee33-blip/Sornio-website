# W13.2 — Signature Identity, Flagship Integration & Experience Excellence

**Status:** complete — provisional, technical qualification only · **NOT founder-approved · NOT launch readiness**
**Branch:** `arena/33896a5f-sornio-website` · builds on W13.1 (`c33ae80`)
**Review surface:** `public/brand/w13-2/review.html` (private, `noindex`, unlinked)

> **Provisional identity notice.** F2 Blade is the founder-authorized *working
> direction* — not a permanent logo approval. The website's production identity
> is untouched; F2 appears only through the reversible `?identity=f2` preview.
> The original F2 geometry is preserved unchanged in `public/brand/w13-2/F2-original/`
> as the comparison control.

---

## 1 · Deliverables

| # | Deliverable | Where |
|---|---|---|
| 1 | Refined F2 symbol masters (15 SVGs) + original F2 preserved (15 SVGs) | `public/brand/w13-2/F2-refined/`, `F2-original/` |
| 2 | Refined wordmark master | `public/brand/w13-2/wordmark/` |
| 3 | Reversible integration (centralized config) | `src/brand/identity.js`, `src/brand/identityF2.generated.js`, `src/w10/chrome.jsx`, `src/main.jsx` |
| 4 | Founder review experience | `public/brand/w13-2/review.html` (10 items) |
| 5 | Desktop + mobile captures, before/after | `artifacts/w13-2/captures/{control,f2}/` (106 frames) + `public/brand/w13-2/captures/` |
| 6 | Performance investigation (controlled comparisons) | `scripts/investigate-lcp.mjs` → `artifacts/w13-2/perf/investigation.json` |
| 7 | Integration + review contracts | `tests/w13-2.spec.js` (5) + `scripts/validate-w13-2-identity.mjs` |
| 8 | Raster + social assets | `scripts/generate-w13-2-assets.mjs` → 5 PNGs + 2 social cards |
| 9 | Rollback instructions | §7 below |
| 10 | This technical delivery report | `docs/reviews/W13-2-REPORT.md` |

## 2 · Refined identity — measured decisions (three inspection passes)

**Method:** each pass rendered the real geometry through Chromium (true-size
probes at 320/240/128/64/48/32/16/12 px), inspected the actual pixels, and
corrected measured issues — not a written summary.

| Pass | Finding | Correction |
|---|---|---|
| 1 · silhouette & proportion | tip cut (7.0) read heavy at 16 px — the cut junction became a blob; the form leaned at the foot | tip cut 7.0→**6.4**, tip raised to y **3.9**; foot widened (10.2/15.2→**9.2/15.8**) so the blade plants |
| 2 · geometry & weight | the lower sweep's mass sat too far left of the wordmark's optical centre; tip diagonal parallel to nothing in the system | bulge control 42.2→**41.6**; kept the left edge at the exact fold slant **k = 0.36** (derived from the W13.1 fold geometry) |
| 3 · wordmark & small size | r-arm's flat terminal sat inside the system but felt loose at reading size; rn pair ran dark | r-arm terminal cut at **45°** (the system's own cut angle — symbol tips, s-terminals); rn **1.2→1.35**; verified at 14 px true size |

**Kept unchanged:** the fold-dot i (the system's only typographic signature —
evaluated again and it holds to 14 px; an alternate-dot comparison would not
resolve a genuine concern, so none is presented), condensed bowls, 45°
s-terminals, single-solid silhouette with zero effects dependence (the mono
variants prove solid-black reproduction).

## 3 · Integration — reversible, never a permanent switch

- **Central config:** `src/brand/identity.js` exposes `PROFILES = { control, f2 }`
  and `IDENTITY`, selected by `?identity=f2`. The F2 geometry is code-generated
  into `src/brand/identityF2.generated.js` (module import in `chrome.jsx`;
  no vite alias machinery).
- **Applied to:** desktop nav + mobile drawer (`chrome.jsx` — the single
  `SornioMark`/`SornioLockup` chokepoints), footer lockup, favicon links
  (`applyFavicon()` swaps `href`s atomically), document head identity
  (`data-identity-preview`, preview noindex), brand moments (finale/footer),
  social preview card assets, app icons.
- **Production unchanged:** the default profile is `control`; `?identity=f2`
  renders the preview; production DOM carries no preview attributes and no
  robots changes (contract-tested).
- **Historical concept routes:** untouched (W12.9 reversible separation stands).

## 4 · Homepage & experience refinement (evaluated, nothing gratuitously removed)

- Homepage hierarchy/composition/typography/negative space/alignment/narrative
  audited section-by-section at 1440 (authentic frames, not mockups). The
  removal criteria (weak, repetitive, generic, isolated, non-narrative
  elements) matched **nothing**: the repeated "early access" CTAs are
  start/end narrative bookends; the duplicated chapter h3 is the responsive
  flow's twin copy (hidden variant is out of the accessibility tree).
  No SaaS patterns, no app screenshots, no tagline, no testimonials.
- **Sculpture ↔ identity relationship:** the sculpture's generative geometry is
  unchanged — it never renders the logo. Two shared-system ideas were
  investigated and rejected on evidence: re-aligning the key-light arc with
  the refined tip angle (churns 6 poster frames for a sub-degree poetic gain —
  the arch is a broad dome, not a diagonal, and the discipline record calls
  out "butchered posters" as the failure mode), and fusing the sculpture with
  the logo (explicitly out of bounds). The relationship stays generative:
  shared fold language, 45° light cuts, measured rhythm.

## 5 · Visual system consistency

Graphite-led palette untouched (no new colors, no gradient dependence), no new
typefaces, no new radii/patterns/motion languages, champagne hairline rule
usage unchanged. The identity refinement introduces nothing new — only the
existing DNA (45° cut, fold slant k = 0.36) applied more precisely.

## 6 · Performance investigation (artifact separated from regression)

**Method:** `scripts/investigate-lcp.mjs` — controlled cold/warm/contention/
mobile runs with LCP element attribution, resource timing, long tasks, CLS,
and a pixel probe of poster visibility. Never manipulated measurements; no
content removed; no a11y compromised.

**Findings (artifacts/w13-2/perf/investigation.json):**

| User-visible | Instrumented |
|---|---|
| poster pixels ≈ **250 ms** in every scenario (pixel probe, constant to 4.75 s) | long-window LCP entry (IMG `.sp-fallback`) 3.8–4.9 s in **all** scenarios |
| FCP 404–440 ms · scene ready ≈ 1.4 s · pixel-matched swap | long tasks 3.0–4.6 s (software GL) · CLS 0–0.0095 (good) |

- The long-window LCP entry latency is a **software-render (SwiftShader)
  instrumentation artifact**: it survives every toggle — decode mode, canvas
  presence, transition CSS, scene deferral, CPU contention — while the pixel
  probe shows the poster visible from ~250 ms. `<canvas>` is not LCP-eligible,
  so the swap can never re-attribute LCP.
- The historical W12.9 "456–516 ms" and the W13.1 "1212–1408" band are
  **collection-window artifacts** of `measure-production.mjs` (a short window
  truncates at the nav-CTA entry ~432–728 ms; a longer window lets the IMG
  entry win). Not comparable across eras without equal windows. **No genuine
  user-visible regression.**
- Genuine improvements kept: hero fonts at 14 ms (module-level preloads,
  pre-#app-shell), three.js after first paint, and the W13.2 poster-decode →
  frame-confirm → scene import sequencing.
- Category-3 boundaries: no physical-device timing, no field CWV.

## 7 · Rollback procedure (the whole switch is a query parameter)

1. **Stop previewing:** simply don't pass `?identity=f2` — production already
   renders the control identity byte-identically. Nothing to undo.
2. **Remove entirely (if desired):** delete `src/brand/identity.js`,
   `src/brand/identityF2.generated.js`, revert the `chrome.jsx`/`main.jsx`
   imports to the direct `src/w12/identity.js` import (W13.1 state), delete
   `public/brand/w13-2/`. The site returns to its pre-integration state; the
   W13.1 validator and all contracts re-verify.
3. **Promotion (separate, requires founder approval):** flip
   `DEFAULT_IDENTITY = 'f2'` in `src/brand/identity.js` + swap the two favicon
   links in `index.html`. Deliver as its own reviewed change with before/after.

## 8 · Verification

| Check | Result |
|---|---|
| `npm run lint` | pass |
| `npm run build` | pass (469 ms) |
| `node scripts/validate-w13-1-identity.mjs` | **PASS** — 60 masters byte-reproducible |
| `node scripts/validate-w13-2-identity.mjs` | **PASS** — masters, generated module, raster geometry bindings, review surface |
| `node scripts/generate-w13-2-assets.mjs --check` | **PASS** — PNGs bound to geometry + sizes (browser renders are not bit-stable; documented) |
| Playwright | **132 W03–W13.1 contracts + 5 W13.2 contracts** |
| Responsive captures | 10 widths (320–1920) × 2 identities = 106 frames, **zero horizontal overflow**, zero console errors |
| Honest limits | software-rendered Chromium (SwiftShader); not physical devices; no field CWV; category-3 boundaries as recorded |

## 9 · Approval decision checklist (founder)

1. **Adopt F2 Blade refined as the signature identity?** (working direction only until decided)
2. Confirm the refined wordmark (r-terminal cut; fold-dot kept).
3. Approve the brand-system applications (social cards, icons) as shown.
4. Authorize (or defer) the identity switch plan — separate reversible change.
5. Archive permanence (carried from W13, still open).

**F2 is not permanently approved. Nothing here is launch-readiness evidence.**
