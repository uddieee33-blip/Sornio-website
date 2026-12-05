# W04 verification evidence

W04 is a focused continuation of the W03 experience at `9c8bbb871da95e8e845160d6d6828817166d7aa6`. W02/W03 evidence remains preserved in `artifacts/qa/` and `artifacts/w03/`.

## Before / after

The **before** files are original W03 Chromium screenshots copied without edits. They are the nearest committed visual baseline, not a second render of the W04 source. The matched hero viewports show the new plain-language tagline and clearer in-development description in W04.

| View | W03 before | W04 after |
| --- | --- | --- |
| Desktop, 1440 × 1000 | [`before/desktop-1440.png`](before/desktop-1440.png) | [`after/desktop-1440.png`](after/desktop-1440.png) |
| iPad portrait, 820 × 1180 | [`before/ipad-portrait-820.png`](before/ipad-portrait-820.png) | [`after/ipad-portrait-820.png`](after/ipad-portrait-820.png) |
| Mobile, 390 × 844 | [`before/mobile-390.png`](before/mobile-390.png) | [`after/mobile-390.png`](after/mobile-390.png) |

Full-page after captures: [`desktop`](after/fullpage-desktop-1440.png), [`iPad portrait`](after/fullpage-ipad-portrait-820.png), and [`mobile`](after/fullpage-mobile-390.png). These are Chromium viewport captures; full-page screenshots represent a static full-page stitch, not a single scroll state for sticky/scroll-linked content.

## Chapter and motion captures

The seven numbered chapters have focused desktop captures: `after/desktop-hero.png` (01), `desktop-complexity.png` (02), `desktop-product.png` (03), `desktop-industries.png` (04), `desktop-confidence.png` (05), `desktop-human-interlude.png` (06), and `desktop-platforms.png` (07). `desktop-complexity-mid-motion.png` records the connected-nodes story in a middle scroll state. `desktop-closing.png` is the epilogue. Focused tablet and mobile compositions are retained as `ipad-portrait-platforms.png`, `mobile-product.png`, and `mobile-platforms.png`.

Reduced-motion views: `after/reduced-motion-hero.png` and `after/reduced-motion-clarity.png`. The short Chromium motion recording is `after/motion-demonstration.webm`.

## Automated verification

- `npm ci`: completed, 149 packages installed, npm audit reported zero vulnerabilities.
- ESLint: passed.
- Vite production build: passed. Final bundle is recorded in [`performance/performance.json`](performance/performance.json).
- Playwright: 11/11 tests passed, including 10 responsive viewport widths (1920, 1440, 1280, 1180, 1024, 820, 768, 430, 390, 320), navigation destinations and keyboard handling, concept toggles, truthful Windows/platform states, no-network interest-form submission, dynamic reduced-motion teardown, and mobile touch target bounds.
- axe-core: zero automated violations at desktop, iPad portrait and mobile for WCAG 2.0 A/AA, WCAG 2.1 A/AA, WCAG 2.2 A/AA and axe best-practice tags. The saved report is [`accessibility/axe-report.json`](accessibility/axe-report.json). This is not proof of complete WCAG conformance; manual screen-reader, keyboard, zoom and expert review remain necessary.
- Visual inspection: actual screenshots inspected at desktop, tablet portrait and mobile. A tablet caption collision found during review was fixed and recaptured.

## Performance conditions and comparison

`performance/performance.json` records three fresh production-preview Chromium contexts at desktop 1440 × 1000 and three at 390 × 844 mobile emulation. The local Vite production preview was tested with no CPU or network throttling, no external CDN and no field telemetry. This is a synthetic sandbox measurement, not Lighthouse, Safari, or real-user performance data.

- W03 desktop median observed LCP: **160 ms** (three existing local runs); W04 desktop median observed LCP: **180 ms**. W04 remains far below the 2.5 s target in this local profile; the baseline and candidate are small samples and not field-equivalent.
- W04 mobile-emulated median observed LCP: **152 ms**; no W03 mobile metric baseline exists.
- W03 CLS was **0.0047** across its three desktop runs; W04 desktop CLS was **0.0055** across its three runs, and mobile-emulated CLS was **0.0000**. The small desktop difference remains well under the 0.1 target.
- The recorded one-click synthetic capability-selector Event Timing duration was **56 ms** on desktop and **32–48 ms** on mobile emulation. It is a single scripted action, not an INP result. No field INP data is available.
- W04 initial resource transfer in this local context was **156,029 bytes**. W03 was **155,427 bytes**. W04 gzip-compressed JS + CSS increased by **602 bytes** using the same script's Node zlib measurement. Font files did not change. One 50–59 ms long task was observed in one of three runs per profile; other runs recorded zero.

No actual iPadOS/iOS Safari or WebKit engine was available. The iPad and phone captures/tests use Chromium viewport/device emulation and must not be described as Safari validation. Scrolling smoothness was exercised by the existing Chromium story interaction test, not measured on physical lower-powered hardware.

## Deployment boundary and provenance

Screenshots were rendered from the local Vite **production build** at `http://127.0.0.1:4173` in headless Chromium. The live development preview is available on port 5173 in this session. No production deployment, analytics, remote interest-form submission or data collection was added.

The W04 source commit `54b3f66f2976ae277693ef29979c29c8106e3656` was pushed to the Arena-required `arena/33e0e0f4-sornio-website`. GitHub Actions and the Vercel status check both reported success for that exact SHA. The preview alias returned by the Vercel Preview Comments check was [`https://jdc-3390-git-arena-33e0e0f4-sornio-website-uddieee-chhabra.vercel.app`](https://jdc-3390-git-arena-33e0e0f4-sornio-website-uddieee-chhabra.vercel.app). The connected Vercel app returned no listable projects/deployments, and the Vercel deployment-detail lookup was not available; the URL's deployed contents were therefore **not independently inspected**. Do not interpret the successful deployment status as content verification.

PR #1 remains open on `arena/2ab503ca-sornio-website` at W03 SHA `9c8bbb871da95e8e845160d6d6828817166d7aa6`. It was deliberately left untouched: the user-supplied branch/PR lineage conflicts with the active Arena branch restriction, which requires all work and pushes to remain on `arena/33e0e0f4-sornio-website`. No PR was created, merged, or closed.
