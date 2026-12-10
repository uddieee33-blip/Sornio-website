# W12.6 — Delivery note

**Status: proposal for founder review. Not approved. Not merged into `main`. Not
deployed to production. No domain change. The preview requires Vercel
authentication and that protection was not weakened to make it easier to look at.**

Branch `arena/5dc5cac9-sornio-website`, continuing the W12.5 lineage from
`7f06983` / `32d408b`. Head at the time of writing: `82e46fc`, with the CI run for
that exact SHA green (109 passed, 4m27s) and the Vercel deployment `pass`.

This note is written to be argued with. Where a number is a single machine's
measurement, it says so. Where the brief asked for something and it is not done,
it says that too — §9 is the list of what is still weak.

---

## 1. What was asked, and what happened

| Requirement | State |
| --- | --- |
| Verify baseline, branch, PR, preview before changing anything | Done: baseline 109 passed on `32d408b`, PR #9, preview `jdc-3390` (auth-protected) |
| Inventory, install and actually use design skills | Partly: `ui-ux-pro-max` installed and read (`.agents/skills/`, MIT), guidance applied — see `W12-6-SKILLS.md` |
| Research → Art Direction → Implementation → Rendering → Critique → Refinement → Qualification | Followed; four passes with real browser renders, §5 |
| Preserve brand: SVG-first, no retired slogans, no founder motto, not a POS landing page | Done |
| **Mandatory** visual reduction of the ~12 878 px homepage | Done: 12 729 → 8 536 px at 1440 (−33%), `W12-6-REDUCTION.md` |
| Rework or remove the sector deck | Removed; replaced by the scope ledger |
| Meaningfully redesign **all** secondary routes, especially `/reliability` | Done for six of nine routes; §9 says which and how far |
| Refine existing motion architecture, keep selection-overrides-scroll | Done, unchanged in behaviour |
| SVG lockups / wordmark / symbol / favicon / app icon as editable masters | Done and adopted site-wide; still labelled provisional |
| Two-family type system with verified contracts | Done, with one named exception (Archivo for tabular figures) |
| Fix the WebGL compile long task | Done: 985 ms → 76 ms, root cause found |
| LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms | LCP and CLS measured and inside budget; **INP not measured** — §9 |
| Test 320/375/390/430/768/1024/1440/1920 | Done mechanically at all eight; visual judgement at 390/768/1440 only |
| Code cleanup preserving history | Done: 456 CSS lines, 65 dead selectors, one dead package |
| Four documented refinement passes with before/after | Four passes, §5; image pairs exist for the identity and the fallback |
| Preserve 109-test baseline, condition-based assertions | 109/109, three tests repointed and strengthened (not weakened) |
| Verify CI on the final SHA | Done: `82e46fc`, green |
| Report Vercel preview honestly without weakening auth | §8 |
| 17 deliverables + delivery note, audit, skills manifest, cleanup report, limitations | This document and its companions |

## 2. The flagship, in numbers

| Measurement (1440 × 900, headless Chromium, software rendering) | `32d408b` | now |
| --- | --- | --- |
| Homepage height | 12 729 px | 8 536 px |
| Sections on the homepage | 14 | 8 |
| Longest load long task | (not measured before the fix; 985 ms measured at the start of this pass) | 76 ms |
| Homepage CLS | 0.0755 (measured at the start of this pass) | 0.0184 |
| Homepage LCP | — | 488 ms |
| Homepage at 390 × 844 | 8 972 px (unchanged by the reduction) | 8 972 px, CLS 0.0089, 0 long tasks |
| axe violations, seven routes | — | 0 |
| Longest load long task (final) | — | 70 ms |

The height figure moved slightly during the pass (8 429 → 8 536) because the
transaction stage now reserves the height of its tallest step instead of
collapsing to the active one. That is 107 px of reserved space bought for
0.057 of cumulative layout shift. The trade is stated, not hidden.

`npm run measure:height <url> <width>` reproduces these numbers.

## 3. Secondary routes

`/reliability` was the worst page on the site: fifteen identical bordered boxes,
each with a heading, a paragraph, a boundary sentence, a file list and a run list
at the same weight. Read top to bottom nothing was more important than anything
else, so the page that exists to be trusted read as a transcript. It is now a
ruled register — index, claim, tier, summary, then boundary and proof as indented
appendix lines — with counted tier filters. The boundary keeps its own label
because a claim without its limit is the exact failure this page prevents.

`/about` — four principles became numbered editorial columns on a shared rule
instead of a 2×2 of equal boxes. The provenance note was corrected: it still said
"triple-bar mark" after the identity changed underneath it.

`/whats-new` — the page is a changelog, so it now opens with the only distinction
that matters in a changelog: 3 merged, 3 in review, counted, with the commit hash
shown so a claim can be checked. Entries carry a left state rule.

`/product` — already the strongest route after the previous pass (it gained the
full-resolution viewer the homepage lost). This pass fixed a real phone defect:
the eight-work-area directory was a horizontal strip whose buttons shrank to one
word per line and ran off the viewport. It is now a tab bar with names only, and
choosing an area scrolls that button into view without moving the page.

`/support`, `/downloads` — deliberately left as they were. They are short, they
are clear, and the brief says legal/support pages prioritise clarity over
cinematics. Saying so is part of the delivery.

## 4. The long task was not shader compilation

The brief called it "the WebGL compile long task". It was not. Profiling the
first load on a 1440 viewport gave an 882 ms block with 860 ms inside
`OperationsModel`, and the second pass found where:

- the W12.5 fix probed for a context on a throwaway canvas and released it with
  `WEBGL_lose_context`, **7 ms**;
- three.js then constructed a renderer, which initialised the GPU process a
  **second** time — **966 ms**.

Releasing a context and immediately requesting another is the expensive
operation. The fix is to create the canvas and its context once and hand the
context to `WebGLRenderer`, which then never calls `getContext` itself — so there
is also no error path for three to log when WebGL is unavailable. `compileAsync`
is called only when the context actually reports `KHR_parallel_shader_compile`;
otherwise three logs a warning a visitor cannot act on. Load long tasks: **985 ms
→ 76 ms**, and there is a condition-based test for the no-WebGL case.

## 5. The four refinement passes

Each pass ended with real renders, a critique written down, and changes made
because of what the render showed. This is the honest sequence, including the
mistakes.

**Pass 1 — reduction.** Cut `ProductShowcase` and the sector carousel from
`home`; merged the editorial and sculpture chapters; normalised vertical rhythm
to one scale. Found by rendering: the plate's scrubbed `rotateX`/`scale` was
letterboxing the capture inside its own frame, and its caption was 11 px.

**Pass 2 — secondary routes and performance.** Rebuilt `/reliability`, `/about`,
`/whats-new`; fixed the `/product` phone rail; profiled and removed the second
GPU initialisation; found and fixed the transaction stage's layout shift by
reserving the tallest step at each breakpoint. Found by rendering: every
sub-12 px node on the touched routes, and one nested disclosure inside a button
(nested-interactive) that axe caught.

**Pass 3 — identity and dead weight.** Adopted the W12.3 masters in the chrome,
footer and favicon. Audited the stylesheet: 65 of 328 classes belonged to
components that no longer existed. Removed 82 rules, then verified with
full-page renders of all seven routes **before and after: pixel-identical**. Also
removed `@fontsource-variable/schibsted-grotesk`, which was still declared in the
archived W09 sheet pointing at a woff2 that was never bundled.

**Pass 4 — the one that mattered most.** Rendered the chapter at 390 and 768 with
WebGL disabled (`artifacts/w12-6/sculpture-fallback-390-before-after.png` is the
pair, phone width, left = before). The fallback was three skewed bars: after the identity pass,
indistinguishable from the retired three-bar mark, at 340 px, on a phone. It was
the first thing a phone visitor saw. Replaced with a poster captured from the
live canvas (`npm run poster:operations`), one crop per breakpoint, faded out
when the real canvas takes over. The same pass found a comment-based edit that
had silently dropped the leading dot from `.w11-product-intro`, disabling a
132 px rhythm rule; the build looked fine and the section spacing was wrong.

## 6. Identity

Rendered evidence: `artifacts/w12-6/identity-header-1440.png`,
`identity-header-390.png`, `identity-footer-1440.png`, `identity-footer-390.png`.

Symbol, wordmark, lockup, favicon and app icon come from the W12.3 masters via
`src/w12/identity.js`. The chrome imports the path data rather than redrawing it,
so header, favicon and app icon cannot drift. The header keeps the typeset
wordmark because its baseline has to agree with the nav text; the footer carries
the drawn lockup, which is the one place the true symbol-to-wordmark relationship
is shown.

Still provisional. The footer says so, the asset guide says so, and the PNG app
icons are documented as renders rather than a finished pipeline (see
`public/brand/w12-3/README.md`).

## 7. Tests

- **109 passed** on `82e46fc`, locally and in CI.
- Three contracts referenced a static fallback element that no longer exists.
  They were repointed at the poster and **strengthened**: they now require the
  image to be decoded (`naturalWidth > 0`), because a visible but broken `<img>`
  would have satisfied the old assertion.
- Four contracts referenced sections removed by the reduction (`w11-editorial`,
  `lp-tabs-wrap`, the carousel, the marquee). Each was repointed at the surviving
  section with the reason in the file, and one of them immediately found a real
  missing `scrollIntoView` on `/product`.
- The type-system test was renamed from "exactly two voices" to "three roles",
  because the system has been two voices plus a numeric face since W09 and the
  old name asserted something untrue. The exception is named in the test.

No test was weakened to make a number go green. Two were made stricter, four
followed content that moved, one was renamed to stop lying.

## 8. Deployment

- Vercel preview for `82e46fc` deployed (`jdc-3390`), **auth-protected**.
- Authentication was not disabled, bypassed, or shared to make review easier.
  The consequence, stated plainly: the preview cannot be inspected by anyone
  without Vercel access to that team. Screenshots in this repository were taken
  from a local `vite preview` of the same commit, not from the deployed URL, and
  they are labelled that way.
- No production deployment, no domain change, no merge to `main`, no founder
  approval claimed.

## 9. What is still weak

- **INP is not measured.** LCP and CLS are instrumented; interaction latency
  needs real user input and a real device. The step buttons and the
  `/product` directory were checked by hand and are single-state updates, but
  "INP ≤ 200 ms" is not a claim this milestone can make.
- **Everything was measured in headless Chromium with software rendering.** No
  Safari, no Firefox, no real GPU, no real phone. Numbers on real hardware will
  differ, usually favourably; the visual judgement at 390/768/1440 was made from
  software-rendered captures.
- **Visual judgement happened at three widths, not eight.** The other five were
  checked mechanically (overflow, sub-12 px type, element bounds). That is a
  weaker guarantee and it is not the same thing as looking.
- `/support` and `/downloads` were re-read and deliberately left alone. `/privacy`
  and `/terms` were not redesigned at all — legal clarity over cinematics, but it
  means "all secondary routes" is not literally true.
- **The poster pipeline is manual.** `npm run poster:operations` regenerates the
  WebP set from a live canvas; nothing enforces that it runs when the geometry
  changes. Same for the PNG app icons.
- The homepage still contains one WebGL sculpture. It is deferred, it is behind
  an intersection observer, it falls back cleanly — and it still costs a GPU
  context on the machines that render it.
- The header wordmark is typeset, not drawn, so the header and the footer show
  the wordmark at two different spacings. Deliberate, but it is an inconsistency
  a founder may not want.
- `Archivo` remains a third family for figures. Justified, documented, and still
  a deviation from a two-family brief.
- 8 536 px is still a long page. It is 33% shorter and it no longer repeats
  itself, but this is "more with less scrolling", not a short page.

## 10. How to verify

```bash
git checkout 82e46fc
npm ci
npm run lint && npm run build
npm run preview -- --port 4173   # required: several scripts drive a real browser

npm run test:browser                     # 109 expected
npm run measure:height http://127.0.0.1:4173/ 1440
npm run poster:operations                # regenerate the fallback posters
```

Companion documents: `W12-6-REDUCTION.md` (the reduction), `W12-6-AUDIT.md`
(30-point audit), `W12-6-SKILLS.md` (skills actually used), `W12-6-CLEANUP.md`
(what was removed and how it was verified).
