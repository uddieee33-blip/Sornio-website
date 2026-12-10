# W12.7 — Delivery note

**Status: qualified for founder review. Not approved. Not merged into `main`.
Not deployed to production. No domain change. The Vercel preview remains
auth-protected and that protection was not weakened.**

Branch `arena/5dc5cac9-sornio-website`, continuing the W12.6 lineage from
`baf99bb`. Four commits this pass:

| Commit | What landed |
| --- | --- |
| `2012b6f` | Generated identity rasters + `--check`; one wordmark in the header; poster drift guard |
| `ee596af` | `/privacy` and `/terms` into the visual system; footer link-break fix |
| `93e0e82` | Three defects found by rendering every route at every width; capture harness and `artifacts/w12-7/` |
| `b179396` | Two AA contrast failures found by sampling contrast after a scroll, not just above the fold |

**117 browser tests passing**, up from 109 at the start of the pass. Eight of
the additions are W12.7's; none of the 109 inherited contracts was weakened or
skipped.

---

## 1. What was asked, and what happened

| Requirement | State |
| --- | --- |
| Inspect → implement → render → critique → refine → test → qualify → publish for review | Followed. Four render-and-read passes, each of which changed code |
| Preserve the W12 foundation (dark, sculptural, editorial, cinematic) | Unchanged. No new palette, no new layout language, no new dependency |
| No retired taglines, no private founder motto | Verified again after every copy edit |
| Homepage ~8 536 px, remove only genuine redundancy | **8 536 px at 1440 — unchanged.** W12.7 removed nothing from the homepage and added nothing to it |
| Complete SVG identity presentation | §4 and `W12-7-IDENTITY.md`; 15 masters + spec + 5 generated PNGs |
| Reproducible brand asset pipeline | `npm run identity`, `npm run identity:check`; two-step, spec-authoritative |
| Reproducible sculpture-poster pipeline | `npm run poster:operations`, `npm run poster:check` (new drift guard) |
| Desktop + mobile captures | `artifacts/w12-7/renders/` — 72 frames, nine routes × eight widths |
| Before/after pairs | `artifacts/w12-7/before-after/` — header, evidence ledger, legal route, phone title |
| Cross-browser report | §7. **Not done: Firefox and WebKit cannot be installed in this sandbox.** Reported as blocked |
| Performance report | `W12-7-PERFORMANCE.md` |
| Accessibility report | `W12-7-ACCESSIBILITY.md`; 27 axe runs, 0 violations of any impact |
| Updated 30-point audit | `W12-7-AUDIT.md` |
| Cleanup report | `W12-7-CONSOLIDATION.md` |
| Skills manifest | `W12-7-SKILLS.md` |
| Physical-device protocol | `W12-7-DEVICE-PROTOCOL.md` |
| Legal-readiness report | `W12-7-LEGAL.md` |
| Repo consolidation report | `W12-7-CONSOLIDATION.md` |
| Exact-commit CI evidence | §8 |
| Founder acceptance checklist | `W12-7-ACCEPTANCE.md` |

---

## 2. The four things W12.7 found by looking

Every defect below was invisible to the build, to the type contracts, and to a
test suite that passed 109 tests before the pass began. Three of the four were
below the fold.

### 2.1 The site had two wordmarks

The header typeset "sornio" in Instrument Sans; the footer drew
`lockup-horizontal.svg`. Same page, two letterforms. Fixed by adopting the drawn
lockup at 19 px in the header (`SornioLockup height={19}`), which reads cleanly
at that size. `artifacts/w12-7/before-after/header-1440-{before,after}.png`.

A note on the wordmark itself: it has real construction defects — a spur at the
`r` terminal, a notch where the `s` band arc closes — visible at display size.
Three hand-built monoline redraws were attempted and all three were worse, so
**the shipped master was kept and the rule is now explicit: the drawn wordmark
is never used above 64 px.** It is correct at every size the site actually uses.

### 2.2 `/reliability` abbreviated its own evidence

The tier ledger — the one table on the site whose entire job is to name what has
been verified — rendered as `Windows CI veri…`, `Technically veri…`,
`Pending bench …` on phones, and again between 640 and 960 px. Below 640 px the
label now takes the full row with the bar beneath it; between 640 and 960 px the
label column widens. Measured clipped-label count is **0** at 320/390/768/900/
1024/1440/1920.

### 2.3 Two AA contrast failures below the fold

- The cream scope ledger's 12 px numerals were `#6d6458` with a comment claiming
  4.6:1. Against the row tint axe samples they are **4.38:1** — a real failure.
  Now `#665d51`: 4.74:1 there, 5.01:1 on the page field.
- The capture plate's title bar sat at **72 % opacity for as long as the plate
  was below the fold**, because its entrance animation started from `opacity:
  0.72` and only resolved when a reader scrolled to it. `#b3aea4` at 72 % on
  `#191715` is **4.48:1**. The most evidential element on the homepage was its
  dimmest element for the entire time a reader was scrolling towards it. The
  entrance is now a 26 px rise with no opacity.

The suite's axe sweep reads each page once, at the top, which is exactly why both
survived W12.6. There is now a test that computes the ratio from computed styles
including ancestor opacity, and one that runs the sweep after a full scroll.

### 2.4 A layout shift caused by a wrapping label

At 1024 px the transaction stage grew 28 px the first time the reader reached
it, because the step badge and its figure shared a wrapping flex row. CLS 0.0753
at 1024 / 0.0124 at 1440 at the start of the pass. Two fixed rows instead:
**0.0043 / 0.0032 now**, and CLS at 1440 is essentially the browser's default
box shift at load.

### 2.5 A test that was measuring the runner

Not a site defect, but found the same way: CI failed on `tests/w12-4.spec.js`
"the camera rail follows the narrative and is reversible" with 0.077 against a
0.06 bound, while the same test passed locally three times in a row. The
assertion compared two samples' *errors* on the theory that subtracting the
expected value removed layout drift. It does not remove it — each sample
converges to its own expected value only to within the settle tolerance, so two
correctly-tracked samples can differ by up to double that. The property is now
stated directly: the reverse sample tracks its own scroll, and the camera
actually travelled back (below the three-quarter-forward sample). Re-run clean,
and the check no longer depends on how fast a runner eased a scroll.

---

## 3. Numbers

### Page height, all nine routes, all eight widths

From `artifacts/w12-7/report.json` (reproduce with
`node scripts/capture-w12-7.mjs`).

| Route | 320 | 375 | 390 | 430 | 768 | 1024 | 1440 | 1920 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 9 649 | 9 202 | 8 972 | 8 928 | 8 981 | 7 740 | **8 536** | 8 726 |
| `/product` | 4 740 | 4 488 | 4 273 | 4 116 | 3 248 | 3 046 | 3 313 | 3 333 |
| `/reliability` | 13 834 | 12 719 | 12 408 | 11 807 | 8 531 | 7 904 | 7 908 | 7 953 |
| `/about` | 3 844 | 3 553 | 3 399 | 3 139 | 2 482 | 2 214 | 2 370 | 2 390 |
| `/support` | 2 858 | 2 644 | 2 468 | 2 397 | 1 995 | 1 713 | 1 704 | 1 714 |
| `/whats-new` | 4 183 | 3 931 | 3 753 | 3 615 | 2 577 | 2 294 | 2 533 | 2 543 |
| `/downloads` | 2 982 | 2 748 | 2 595 | 2 552 | 1 618 | 1 537 | 1 539 | 1 549 |
| `/privacy` | 2 904 | 2 689 | 2 515 | 2 419 | 1 828 | 1 744 | 1 867 | 1 874 |
| `/terms` | 2 815 | 2 623 | 2 449 | 2 379 | 1 742 | 1 706 | 1 856 | 1 866 |

Horizontal overflow: **0** in every cell. Console errors: **0** in every cell.

`/reliability` is 13 834 px on a phone and that is a deliberate outcome: it is a
15-row evidence register, one row per capability, each with a claim, a boundary
and a source. It is the longest route on the site and it is *supposed* to be. A
shorter version would mean either fewer claims or shorter evidence.

### Performance (lab, headless Chromium, software rendering)

| Route | Width | CPU | FCP | LCP | CLS | Longest task |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 1440 | 1× | 484 | 484 | 0.0060 | 60 ms |
| `/` | 390 | 4× | 668 | *not reported* | 0 | 169 ms |
| `/product` | 1440 | 1× | 428 | 916 | 0.0060 | — |
| `/reliability` | 1440 | 1× | 388 | 416 | 0.0060 | — |
| `/about` | 1440 | 1× | 376 | 408 | 0.0060 | — |
| `/downloads` | 390 | 4× | 504 | 536 | 0.0089 | 88 ms |

`measure:height` across all eight widths: LCP 432–572 ms where an LCP entry was
reported, longest load long task 55–157 ms, CLS 0.0032–0.0242 depending on width.

**Honest limits.** Software rendering; no GPU; one cold load per cell; no network
throttling beyond the CPU throttle noted. LCP was **not reported** at several
phone widths in several runs — the observer simply received no entry — so those
cells say *not reported* rather than borrow the desktop number. **No field data
exists.** INP is a lab proxy only: a single genuine `pointerup` at 390 px with
4× CPU throttle measured 72 ms; an earlier, longer probe measured p98 64 ms. That
is 17 interactions' worth of intent but only a handful of samples, and it is not
field INP.

---

## 4. Identity

Fifteen SVG masters, one JSON spec, five generated PNGs, all reproducible:

```sh
npm run identity        # vector masters → src/w12/identity.js → PNGs
npm run identity:check  # fail if a PNG no longer matches its master
npm run poster:check    # fail if the sculpture poster predates the geometry
```

`identity-spec.json` is written by the vector generator and is the only place
that decides tile proportions, grounds and which master each size derives from.
Each PNG is rendered at 4× and Lanczos-downsampled — a 16 px favicon drawn at
16 px loses the fold gaps entirely.

The poster pipeline records the hash of `OperationsModel.jsx` in
`public/w11/operations-poster.manifest.json`; `--check` fails when the committed
WebP stills predate the geometry. Both checks run inside the test suite.

**Still provisional.** Nothing here is founder-approved and the site says so in
the footer and on `/about`. See `W12-7-IDENTITY.md` for the full presentation.

---

## 5. What changed on the legal routes

`/privacy` and `/terms` were the last pages still rendering as an unstyled
column — serif headings by inheritance, no eyebrow, no labels, nothing tying
them to the rest of the site. They now use a numbered clause register: a
monospace index and tag in a left rail, the statement in the serif beside it,
collapsing to one column below 640 px.

**Not one clause changed meaning.** The commitments are identical: no
advertising cookies, no third-party analytics, self-hosted fonts, no form
transmission, local SQLCipher storage, the DPDP Act line, the illustrative-
figures note, and the list of what counsel must supply. A test now pins both the
structure and those commitments verbatim, including a negative assertion that no
sentence claims a data practice the product does not have.

---

## 6. Evidence captured

- `artifacts/w12-7/renders/` — 72 frames (nine routes × eight widths), 1× DPR.
- `artifacts/w12-7/pages/` — 27 full-page JPEGs at 390/768/1440.
- `artifacts/w12-7/before-after/` — 6 pairs against `baf99bb`: header at 1440
  and 390, the evidence ledger at 390, `/privacy` at 1440 and 390, the
  `/downloads` title at 320.
- `artifacts/w12-7/report.json` — height, overflow, H1 text, canvas count and
  console errors per cell.
- `scripts/capture-w12-7.mjs` — the harness that produced them.

---

## 7. Cross-browser

**Blocked, not passed.** `npx playwright install firefox webkit` fails in this
sandbox: the Playwright browser CDN is not reachable from the allowed hosts
(`code=1`). Every rendering claim in this document is Chromium-with-SwiftShader.

What that leaves unproven: Firefox's handling of `text-wrap: balance` in the
page titles, Safari's `aspect-ratio` + `object-fit` on the product plates, and
whether the WebGL sculpture initialises on a real GPU in either engine. The
`-webkit-` prefixes in the stylesheet are inherited from earlier passes and none
was verified this pass.

The honest substitute is `W12-7-DEVICE-PROTOCOL.md`: an exact-commit,
auth-protected preview plus a checklist precise enough for a human with the
browsers to execute.

---

## 8. CI and preview — exact commit

| | |
| --- | --- |
| Last commit that changes application code | **`62f656f9021753aa1f4356551e988fde27447fcf`** |
| CI on that commit | run **`48413421251`** — **success**, 117 passed in 7.2 min |
| Branch head | one commit later; **`docs/` only**. CI `48415047842` — success, 117 passed in 5.4 min |
| PR checks on the head | `Lint, build, browser and accessibility checks` **pass**, `Vercel` **pass**, `Vercel Preview Comments` **pass** |
| Vercel deployment | **success** for the head SHA, from the commit status API: `context: Vercel`, `state: success`, `description: Deployment has completed` (`deployment 48413407252`) |
| Preview | `jdc-3390`, **auth-protected**. Protection was not weakened to make it easier to look at |
| Production | **not deployed, not merged, no domain change** |

Every commit after `62f656f` touches only `docs/` and `artifacts/`, so the built
output a reviewer opens is byte-identical to the one CI tested. That is stated
rather than left for a reader to assume.

Run history on this branch: `48415047842` (head) and `48415037033` green;
`48413421251` / `48413407252` green on `62f656f`; `48408241275` green on
`309b337`; `48400562974` / `48400548130` green on `93e0e82`; `48349663849` green
on `baf99bb`.

One run, `48409470024` on `c7ed3c0`, recorded **1 flaky**: the W12.4 camera test.
It is fixed in `62f656f` — see §2.5. Recorded here rather than omitted.

## 9. What is still weak

Written to be argued with.

1. **No real browser, no real GPU, no real device.** This whole document is one
   rendering engine on one software rasteriser. Nothing here tells a founder
   what Sornio looks like on an iPhone.
2. **INP is a proxy.** 72 ms on a single pointerup with CPU throttle, not field
   INP, and not a p75 over real sessions.
3. **The homepage is still 8 536 px.** The brief said ~8 536 and never to cut for
   a number, so W12.7 cut nothing. That is compliance, not praise: 8 536 px is a
   long page, and a reader on a phone scrolls 8 972 px to reach the closing
   band.
4. **`/reliability` is 13 834 px on a phone.** Defended in §3 as an evidence
   register, but defended is not the same as good. The page is also visually
   uniform below its hero.
5. **The wordmark has visible defects above 64 px.** It is never used that large,
   but a display-size lockup would need a redraw.
6. **The em dash remains a partial pass.** Counted from the rendered DOM this
   pass: 0 visible em dashes on the nine routes. It stays a partial because the
   dash still appears where a comma would do — in comment copy and in one string
   protected by an inherited contract.
7. **Archivo is still a third family**, for tabular figures only. Named, tested,
   not hidden.
8. **Legal copy is still waiting on counsel.** The pages are honest about that;
   honesty is not the same as readiness.
9. **`/product` LCP is 916 ms**, the worst on the site, because it decodes the
   full-size capture. Inside budget, but the slowest.
10. **Two type sizes are 10.5 px** inside the transaction diagram. It is an
    illustration, not interface text, but it is small.

---

## 10. Reproduce

```sh
npm ci
npm run build
npm run identity:check && npm run poster:check
npm run preview -- --port 4173 &
npm run test:browser                     # 117 tests, ~8 min single worker
node scripts/capture-w12-7.mjs           # 72 frames + report.json
npm run measure:height                   # height / LCP / CLS per width
```
