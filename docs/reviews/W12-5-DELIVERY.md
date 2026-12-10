# W12.5 — Signature Digital Experience & Complete Website Refinement

**Status: proposal for founder review. Not approved. Not merged. Not deployed to
production. No domain change.**

Branch `arena/5dc5cac9-sornio-website`, continuing the PR #8 draft lineage
(W12.3 → W12.4 `bc56a8d` → this milestone). Base of this branch is `7f06983`
(initial commit of `main`), with W12.4's `bc56a8d` contained in its history —
verified with `git merge-base --is-ancestor` rather than assumed.

This note records what changed, what was measured, and what is still weak. It is
written to be read by someone who will disagree with parts of it.

---

## 1. The problem this milestone was given

W12.4 shipped a genuinely cinematic concept route and a unified palette. Inspecting
its rendered output next to the public routes exposed four problems that no build
log would show:

1. **The site had no editorial voice.** Inner pages were flat sans-serif headings on
   near-black, with body copy at roughly 3.9:1 against its surface. `/about` and
   `/product` opened with the same template — same eyebrow, same stacked title, same
   lede — so nine routes read as one page repeated.
2. **The flagship had silently lost its display face.** The scoped override set
   weight, tracking and leading but not `font-family`, and the flagship's stylesheet
   is bundled *after* the token sheet, so the sans declaration won the cascade. The
   W11 contract that checks webfonts only ever looked at `/w12/a`, so nothing caught
   it.
3. **A variable pointed at a font that never loads.** `--lp-sans` resolved to
   Schibsted Grotesk, whose woff2 is not in the built bundle. Every label using it
   was quietly rendering in Helvetica.
4. **The concept route's weakest chapter was its most generic.** "Awakening" was a
   three-line column beside the object: a composition that would carry any brand,
   which is exactly what W12.4's own review had criticised elsewhere.

## 2. Typography

The site now has one voice and one worker:

| Role | Family | Where |
|---|---|---|
| Voice | **Newsreader** (variable, optical sizing, real italic) | every headline, pull-quote, figure-as-statement, italic aside |
| Worker | **Instrument Sans** | body copy, navigation, labels, tables, forms, buttons |
| Figures | Archivo, tabular | receipt totals and numeric plates |
| Technical | IBM Plex Mono | commit SHAs, run IDs, schema versions — only |

Newsreader was already a licensed (OFL) dependency of the concept route, so this
introduces **no new font family and no new dependency**. It is registered with a
metric-matched local Georgia fallback (`Newsreader Fallback`), so the first paint
does not reflow when the webfont swaps; measured CLS on `/` is 0.0059.

The hierarchy is set once, in the token sheet, so all ten routes inherit it:

- `.lp-page-hero__title`, `.lp-h2`, flagship `h1`/`h2`, receipt titles → serif, weight 300
- `.lp-pull` — a new italic register used by the route openings
- currency symbol recedes to 0.62 em so the *amount* holds the line
- receipt totals are explicitly **not** serif: a figure on a receipt is measured, not editorial

Verified by measurement, not by inspection: every `h1`/`h2` resolves to
`"Newsreader Variable"`, and a new test fails if any rendered family is not present
in `document.fonts` with `status === 'loaded'`. That test is the direct answer to
defect #3.

## 3. Route openings: one template became four registers

`PageHero` is now a small system with four variants. The point is that the *shape*
of the opening states what kind of page you are on.

| Register | Routes | Construction |
|---|---|---|
| flagship split | `/` | headline against a live capture, caption row closing the frame |
| `index` | `/product` | title in the left measure; a numbered contents list of the eight work areas on the right, which **is** the control that changes the plate below |
| `spread` | `/about`, `/reliability` | title against the argument and an italic aside; on `/reliability` the aside is a **tier ledger** computed from the same capability registry the page renders, so the opening claim cannot drift from the detail |
| `compact` | `/support`, `/downloads`, `/privacy`, `/terms`, 404 | the frame, but the content starts inside the first screen |
| stacked (default) | `/whats-new` | a timeline wants a full-width masthead |

All four collapse to a single column below 900 px, with type re-set for the phone
measure rather than scaled down.

Copy changes: em dashes in page titles and prose were replaced with `·` or a full
stop; the public tagline remains exactly **"Powering possibilities."** and the
retired "Set the standard." appears nowhere in `src` or `public`.

## 4. The concept act (`/w12/a`)

### Awakening, rebuilt

The column is gone. In its place: **"considered." set at inscription scale as a
hairline outline**, so the sculpture's silhouette passes *through* the letterforms
as the camera turns; beneath it, the day's seven records on one baseline; beneath
that, an italic aside. The word is clipped in from the baseline on the same
normalised progress that drives the camera — one clip, no scale, no blur — and the
fragments share a short stagger.

Under `prefers-reduced-motion` the clip is `none` and every fragment is opaque on
first paint (both asserted). On phones the word is whole from the start, because the
clip depends on a camera turn that phones do not perform.

### Discovery, made authentic

Discovery previously ended in a single Overview capture. It now shows **four real
work areas** — Billing counter, Inventory, Payments & closing, Finance & GST — each
with its registry caption and one factual line, under this verbatim disclosure:

> Captured from the desktop build at commit 67597096 with synthetic test data. These
> are browser captures of the running application, not native Windows screenshots,
> and not a released product.

The plates are deliberately **not** gated behind a scroll reveal: proof should not
wait for a scroll handler. Sources are asserted by test against the media registry,
so a future swap cannot quietly introduce a mocked image.

### Header

The concept header now keeps an opaque-to-transparent ground past the act. Before,
white navigation text sat directly on the product plate.

## 5. Phone creative direction

Phones were treated as their own composition, not a shrunken desktop:

- **One full screen only.** The opening frame owns 100 svh; Awakening and
  Exploration follow as ordinary editorial blocks in flow. Short passages used to
  leave a full blank screen each.
- **A continuous closing column.** Plan, four statements, evidence and the company
  note read as one page from the plan onward, ending at the mark.
- **Type fitted to the measure.** The instrumentation failed at phone widths because
  `"possibilities."` is ~5.85 em wide and the rule divided by 4.3. Both the opening
  inscription and the inscribed field now divide by the word's actual advance width,
  and the act clips a fading passage rather than growing a scrollbar.
- **Product evidence shown whole.** Below 760 px plates are `object-fit: contain`,
  letterboxed on their own ground, with Expand available for full resolution — a
  desktop window cropped to a phone column proves nothing.
- **No duplicate listing.** The hero's eight-area index and the sticky rail were the
  same eight areas twice; on phones the rail is a compact scrolling pill index.

Horizontal overflow is **0 at 320 / 375 / 390 / 430 / 768 / 1024 / 1440 / 1920**, and
0 elements sit outside the column on all ten routes (content inside an explicit
scroll/clip container is excluded deliberately, and the exclusion is coded, not
assumed).

## 6. Motion system

Unchanged in architecture, because it was already correct: one normalised progress
value per experience, one controller, no Lenis on the act (a second source of truth
would drift during fast input), full disposal on unmount, and a complete static
equivalent under reduced motion. W12.5 added the field clip and fragment stagger to
that same clock — no new controller, no new loop, nothing continuous.

One behavioural fix: the `/` focus frame's scroll controller used to overwrite a
visitor's explicit choice a moment after the click. It now stops writing once a
choice is made, until the section leaves the viewport. This was also the cause of a
flaky W11 contract, which is now stable across repeated runs.

## 7. Design skills — what was actually installed, and what was not

**Installed and verified:** [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
v2.15.0, MIT. Cloned sparsely, licence and `skill.json` read, `scripts/search.py`
inspected line by line (stdlib only — no network, no subprocess, no `eval`), installed
to `.agents/skills/` (11 MB) and added to `.gitignore` so nothing reaches the
production bundle. It was then queried for the design system, the serif/sans pairing,
scroll-reveal practice, the Three.js camera pattern and dark-table legibility. Its
recommendations that were actually applied: page-first narrative that survives with
scroll effects disabled, a serif display / sans body pairing, masked reveals limited
to short headlines with cleanup, `scrub` damping inside one timeline, and horizontal
scroll or card layout for wide tables on narrow screens.

**Not installed, because no verified upstream exists for them:** "Advanced frontend
design", "Three.js", "GSAP" and "accessibility/performance" skills were named in the
brief. I could not verify an authoritative source for any of them, so instead of
fabricating an install I applied the UI/UX Pro Max datasets plus the engineering in
this repository. **This is a gap against the letter of the brief and is reported, not
papered over.**

## 8. Verification

All figures below are from `npm run build` + `vite preview` in headless Chromium with
**software WebGL (SwiftShader)** on this machine. They are lab numbers, not field
data, and nothing here should be read as a claim about real-device GPU performance.

**Tests — 109 passing, 0 failing** (87 inherited, unchanged in intent; 22 added):

| File | Count | Covers |
|---|---|---|
| `tests/site.spec.js` | 11 | route rendering, 404, contrast, axe |
| `tests/w09-concepts.spec.js` | 9 | preserved W09 prototypes |
| `tests/w11.spec.js` | 16 | flagship contracts |
| `tests/w12-1…w12-4` | 51 | concept-route lineage |
| **`tests/w12-5.spec.js`** | **22** | editorial voice, exactly-two-voices and no-unused-face contracts, four registers, field + reduced motion, evidence provenance, header ground, overflow at 4 phone widths, whole plates on phones, no blank screens, compact phone index, phone tab rail, axe at two widths, keyboard |

Full pass takes ~9.6 min single-worker; `--workers=3` times out under software GL
because three GL contexts compete for one emulated GPU. The single-worker run is the
authoritative one and it is green.

**Rendered evidence — `artifacts/w12-5/`, 53 files** (`npm run evidence:w12-5`):

- 10 routes × 1440/390 full-page frames, each with an overflow probe
- 8 viewport frames (320 → 1920) of the flagship
- 9 act motion frames per width with the recorded `sculptureProgress` and `clip-path`
- reduced motion, WebGL failure, context loss
- keyboard tab trace (18 stops)
- 30 axe runs: **0 violations of any impact**
- lab performance, link sweep, `report.json`

**Measured:**

| Metric | Home 1440 | Home 390 | Act 1440 | Act 390 |
|---|---|---|---|---|
| LCP | 448 ms | 436 ms | 452 ms | 460 ms |
| CLS | 0.0059 | 0 | 0.0086 | 0.0095 |
| JS heap after load | 9.5 MB | 9.5 MB | 11.3 MB | 9.5 MB |
| Transferred | 888 KB | 1.20 MB | 593 KB | 582 KB |
| Long tasks during an 80-step scroll | 0 | 0 | 0 | 0 |

One long task of 781–1019 ms occurs *during load* on the act route while the WebGL
scene compiles. It is reported here rather than omitted; on a machine with a real GPU
it should not appear, but I cannot verify that from this sandbox.

Reduced motion yields 0 canvases, a visible poster, an unclipped field, opaque
fragments and a complete 6 046 px page. Losing the WebGL context falls back to the
poster without losing the page. All 11 internal links resolve; no network failures on
any route.

Typography evidence from the final run: the only faces declared on a public route
are Newsreader (+ metric-matched fallback), Instrument Sans, Archivo and IBM Plex
Mono; all three `document.fonts.check` probes now return true; heading families
across ten routes are `['Newsreader Variable', 'Instrument Sans Variable']` and
nothing else. The Schibsted Grotesk face is no longer declared outside the archived
W09 prototypes.

The 30-point anti-template audit is in `docs/reviews/W12-5-AUDIT.md`:
**24 pass, 3 documented exceptions, 3 partial.**

## 9. Weaknesses — my own assessment

Ordered by how much they bother me.

1. **The flagship is still long.** 12 878 px at 1440. Every chapter earns its place
   individually, but the whole is a nine-minute read. The honest fix is to cut a
   chapter, and that is a founder decision, not mine.
2. **The sector deck is the weakest composition on `/`.** The `.w11-industry` band is
   a cream interruption with a marquee; it now reads cleanly (inactive plates drop
   their text) but the *idea* — "different businesses, shared ambition" — is still
   carried more by the type than by anything you can look at.
3. **`/reliability` remains visually monotonous** below the hero. Fifteen registry
   entries in near-identical frames is truthful and dull. The tier ledger opens it
   well; the body needs an editorial device I have not found.
4. **The em dash survives in a few captions.** Audited as partial, not passed. One
   string keeps it deliberately (§10).
5. **Emulated GPU only.** I cannot state LCP, CLS or frame pacing on real hardware,
   and the two load-time long tasks on the act route may or may not exist there.
6. **Three of this pass's four CI failures were my test, not the product.** The W12.4
   camera test sampled an easing curve with fixed sleeps and compared arbitrary points
   on it; it now waits for the value to settle. That is a defect I introduced earlier
   in this lineage and did not find until a shared runner exposed it — which is an
   argument for the CI runner being stricter than my laptop, not the reverse.
7. **The concept route is still a concept route.** `/w12/a` is reachable from `/w12`,
   not from the public navigation, and its sticky act is a deliberate exception the
   audit records. Promoting it would need founder approval and a fresh round of
   mobile work.
8. **Deployment correspondence is not fully verified.** Vercel reports the branch
   deployed and CI is green, but the preview is behind authentication and the
   connected Vercel token cannot read the project, so I could not compare the served
   bytes with this commit. See §10.

## 10. Deployment verification — what I could and could not confirm

- The working branch is pushed; PR **#9** is open as a draft against `main`.
  **I did not merge, publish, or change the production domain**, and did not touch
  Vercel preview protection.
- **CI is green on the PR head.** Run `48158235201` (attempt 2) and the push run
  `48158166609` both pass *Lint, build, browser and accessibility checks* on GitHub
  Actions' own runner. The first attempt failed legitimately: `tests/w12-4.spec.js:65`
  measured a single camera sample 900 ms after a scripted scroll and got 0.1020
  against a `< 0.1` tolerance. That assertion was timing the runner, not testing the
  behaviour; it now polls for convergence with the same tolerance.
- **A preview deployment exists for this branch.** Vercel's bot comment on PR #9
  (project `jdc-3390`, team `uddieee-chhabra`, `rootDirectory: null`) reports
  `nextCommitStatus: DEPLOYED` with the branch alias
  `jdc-3390-git-arena-5dc5cac9-sornio-website-uddieee-chhabra.vercel.app`, and the
  `Vercel Preview Comments` check passes on the PR head.
- **But I could not verify the deployed bytes against this commit.** The preview is
  behind Vercel authentication — an unauthenticated request returns Vercel's
  *Protected Deployment* login page — and the connected Vercel tool reports no
  projects for the authenticated scope (`list_projects` → `[]`) while `list_teams`
  is refused with "Access denied … token may not have the required permissions".
  So I cannot read the deployment's recorded commit SHA or its file listing.
- **Conclusion:** the branch is reported *deployed* by Vercel's own check, and CI is
  green on the head commit. I have **not** independently confirmed that the served
  preview contains the W12.5 changes, and I am not going to assert it. To close this, either connect Vercel with a token scoped
  to the `jdc-3390` project / `uddieee-chhabra` team, or turn off preview protection
  for one verification request.

## 11. Files that matter

```
src/w10/luminous.css            token sheet: serif tokens, editorial overrides, four hero registers, ledger, phone directory
src/w10/SecondaryPages.jsx      PageHero variants, /product index list, /reliability tier ledger
src/w11/home.css                flagship serif scale, category deck
src/w11/FocusFrame.jsx          explicit choice beats scroll
src/w12/Precision.jsx           Awakening field, Discovery evidence
src/w12/precision.css           field, evidence sheet, phone compositions, header ground
src/w12/actMotion.js            field clip + fragments on the existing clock
tests/w12-5.spec.js             22 new contracts
scripts/capture-w12-5.mjs       evidence capture (npm run evidence:w12-5)
artifacts/w12-5/                53 rendered frames + report.json
docs/reviews/W12-5-AUDIT.md     30-point audit
```

## 12. What I did not do

- Did not restart from `main`, rewrite history, or replace the architecture.
- Did not add a runtime dependency, a font family, or an agent skill that ships.
- Did not disable preview protection, merge to `main`, or touch DNS.
- Did not invent industries, legal text, pricing, testimonials, or a launch date.
- Did not present R28 work as released: the product is described throughout as
  pre-release, with no public installer.
- Did not claim founder approval for anything, including the wordmark and the
  palette.
