# W12.9 — Final creative pass: report

**Status: complete, qualified, awaiting founder acceptance. Not merged. Not
deployed to production. No domain change. Vercel preview authentication is on.**

Branch `arena/33896a5f-sornio-website`, built on the recovered W12.9 freeze
`54d34a7` (the head of PR #9). This report is the record of the final
Inspect→Implement→Render→Critique→Refine→Test pass over the official Sornio
website. `W12-9-DELIVERY.md` remains the consolidated delivery document; where
the two disagree, this file is newer.

```
Provenance and verified lineage ............ §1
Skills application ........................ §2
Creative refinement report (iteration log) . §3
Before/after evidence map .................. §4
Motion evidence ........................... §5
Identity specimens ........................ §6
Anti-template audit (rendered) ............. §7
Accessibility report ...................... §8
Performance report ........................ §9
Cross-browser and qualification results .... §10
Outstanding defects and limitations ....... §11
Founder acceptance checklist .............. §12
Launch-readiness assessment ............... §13
```

---

## 1. Provenance and verified lineage

| Check | Result |
| --- | --- |
| Repository | `uddieee33-blip/Sornio-website` — correct repository, no mismatch found |
| Remote / branch | `origin`, session branch `arena/33896a5f-sornio-website` |
| Base | `7f069836…` of `main` as the branch point per session provisioning; content base is the recovered freeze `54d34a7` |
| HEAD at pass start | `54d34a7 docs(w12.9): state the freeze rule instead of a self-invalidating SHA` |
| PR | #9, open, head `54d34a7` — the W12.8 head `24324ee` was superseded by four later commits (`be1b15d` CI retry, `cb887fa` exact-commit qualification, `54d34a7` freeze rule) |
| Tree integrity | `FocusFrame.jsx` present at the freeze, tests 128 (121 + 7 W12.9), the review package `artifacts/w12-9/` complete — the recovered implementation was never restarted and no older branch was used |

The repository and remote matched every previous report. Per the brief, that is
stated affirmatively: **no repository mismatch was found before changes began.**

The pass continued PR #9's work on the session branch. Nothing was rewritten; all
earlier work is preserved (artifacts/w03–w11, /w09, /w12/b, /w12/c concept
routes, the W11 studies and every review document remain in place).

## 2. Skills application

Skills were reinstalled into `.agents/skills/` (gitignored) from the verified
upstream `nextlevelbuilder/ui-ux-pro-max-skill` (MIT, skill.json v2.15.0), the
canonical source located and fetched at the start of the pass. Availability was
verified by reading the actual `SKILL.md` files and `creative-guides/` content —
not by claiming them.

| Skill / source | Applied? | Where it shows |
| --- | --- | --- |
| ui-ux-pro-max — design-system rules (single type scale, a11y-first ordering, reserve-space CLS budgeting) | **Applied** | The pass keeps one display/body/mono system (Newsreader/Archivo/IBM Plex Mono); the hero stage reserves its height (`clamp(420px, 64vh, 620px)`) so the WebGL swap cannot shift layout; focus order and skip link untouched |
| ui-ux-pro-max — “measure at rendered state; judge artefacts at use size” (W12.7 lineage) | **Applied** | Caption contrast probed at the rendered opacity (≈5.5:1, asserted ≥4.5 by test); hero judged at 1440×900 and 390×844, not at zoom |
| ui-ux-pro-max — repeatable validation loops (W12.8 lineage) | **Applied** | Every visual change re-verified through the browser suite and the 30-cell capture harness; capture output itself is now pixel-verified (§4) |
| design sub-skill — logo review checklist | **Applied (referenced)** | The identity board's spacing/reproduction review vocabulary (§6); no identity change was made |
| Banner/slides sub-skills | **Not applied** | Out of scope — this is a product website, not a banner or deck deliverable |
| Any generic “AI landing page” scaffold from the skill pack | **Rejected** | Conflicts with the founder-approved Sculptural Precision system; §7 documents the rendered anti-template audit |

No skill was merely claimed: each row above names the artifact or decision it
governed. Install was not blocked, so no fallback path was needed.

## 3. Creative refinement report (iteration log)

Five full Inspect→Diagnose→Implement→Render→Critique→Refine→Test→Reinspect
cycles. Comparative captures live in `artifacts/w12-9-before/` vs
`artifacts/w12-9-after/` (§4).

### Iteration 1 — the opening impression
**Inspected:** homepage hero at 1440×900 and 390×844 (captures, live renders).
**Diagnosed:** the sculpture read as a small 380 px insert in a text-first hero;
the headline left unused width; at 1440×900 the fold cut through the bottom row.
**Implemented:** the hero became a two-column stage — narrative left
(eyebrow, `The details / of a business / are never small.`, lede, CTAs,
availability), the sculpture stage right at `clamp(420px, 64vh, 620px)`;
headline `clamp(46px, 5.6vw, 88px)` (≈80 px at 1440); vertical rhythm tightened
(hero padding `clamp(75px, 9vw, 132px) 0 22px`, caption 18 px, bottom row 42 px).
**Critique after render:** the opening now completes inside 1440×900 including
“Designed for the work behind the work / Scroll to explore ↓”; the sculpture
frame shows the tri-fin sweep without clipping.
**Test:** WebGL-blocked and reduced-motion contracts extended to assert the hero
sculpture fallback (poster visible, `naturalWidth > 0`, zero canvas) — all green.

### Iteration 2 — mobile composition
**Inspected:** 390×844 hero and ledger.
**Implemented:** headline `clamp(42px, 11vw, 72px)` at phone width; stage
`clamp(320px, 52vh, 460px)` so the sculpture peeks below the fold as a scroll
invitation rather than crowding the narrative. **Render-verified.**

### Iteration 3 — the nine principal routes
**Inspected:** all 10 routes × 3 device classes, full-page (30 cells) plus
framed reviews of Product, Reliability, About, Downloads, What's New.
**Findings (honest “no change needed” verdicts included):**
- `/product` — evidence ledger + capture stage with provenance caption + keyboard
  speed section; the application captures live here per the brand rules. **Holds.**
- `/reliability` — the W12.9 disclosure already repaired the evidence register;
  progressive disclosure (native `<details>`) with every qualification intact.
  **Holds; the brief's request is satisfied by the recovered state.**
- `/about` — the pull-quote is a brand *should* statement, unattributed — not an
  invented testimonial. **Holds.**
- `/downloads`, `/whats-new`, `/support`, `/privacy`, `/terms` — honest
  provisional states, consistent shell, distinct composition each. **Hold.**
- Nav/route transitions — a calm shared entrance already exists (W12.4,
  `.lp-page` 0.62 s, header/footer stationary, reduced-motion aware); verified,
  not re-designed, per “do not redesign a functioning section merely to produce
  visible changes.”

### Iteration 4 — motion and chapter choreography
**Inspected:** hero handoff states (scroll fractions 0–0.25), chapter grounds,
route entrance, reduced-motion.
**Verdict:** the chapter transitions are deliberate hard editorial cuts (dark →
`#161513` → dark → champagne), consistent with the approved system; the
sculpture camera drift (0→0.36 across the hero) and the operations-model
choreography carry the cinematic load. **No gratuitous entrance animations were
added** (they are on the rejected-patterns list). The one systematic defect
found in this iteration was in the *capture tooling*, not the site (§4).

### Iteration 5 — qualification
Full browser suite (128), production performance measurement, capture
re-verification, lint, build — §8–§10. Two real defects fixed at the source:
the sculpture's WebGL-context error under blocked WebGL (the scene now
pre-acquires the canvas context and falls back silently, the OperationsModel
pattern) and the stale `#w11-experience-title` test locator. No test was
weakened.

### What changed, before → after

| Item | Before (`54d34a7`) | After | Evidence |
| --- | --- | --- | --- |
| Homepage height at 1440 | 8 536 px | **5 954 px** | `report.json` in both capture sets |
| Hero headline | 56 px flat | `clamp(46px, 5.6vw, 88px)` | home-desktop.png fold |
| Hero sculpture | 380 px plate inside copy column | stage `clamp(420px, 64vh, 620px)`, right column | after captures |
| Fold at 1440×900 | cut through bottom row | complete opening + scroll affordance | after captures |
| Phone headline | 40 px | `clamp(42px, 11vw, 72px)` | home-phone.png |
| WebGL-blocked hero | dimmed still (W12.8) | editorial stage: “Sculpture unavailable.” + scroll cue + paired posters | tests + renders |
| FocusFrame viewer | duplicated `/product` here | removed (route consolidation; absence contracted in tests) | `w11.spec.js` 09 |
| Footer wording | “apps/desktop” | “running application” + sample-data note | chrome.jsx, captures |
| Page titles | tagline sentence | `Sornio · Business operating system in development` | index.html, tests |
| Capture tooling | tall pages silently blank | pixel-verified + slice fallback | `scripts/capture-w12-9.mjs`, report.json |

The height reduction is **not** a gutted narrative: the removed plate was a
duplicate of `/product`'s case study, and the remaining change is rhythm
(spacing, type scale, stage composition). Every chapter and the closing
experience remain.

## 4. Before/after evidence map

| Set | Content | Tooling |
| --- | --- | --- |
| `artifacts/w12-9/` | the frozen W12.9 review package (pre-pass state) | the old harness — its Reliability cells (and a few others) are blank below the header: a capture defect, not a page defect |
| `artifacts/w12-9-before/` | **same state (`54d34a7`), re-captured** | fixed harness — pixel-verified |
| `artifacts/w12-9-after/` | **this pass, final build** | fixed harness — pixel-verified |

Each set: 30 full-page cells (10 routes × desktop 1440×900 / tablet 820×1180 /
phone 390×844@2×), `report.json` (height, overflow, console errors, capture mode
and verification per cell), 24 walkthrough frames + `walkthrough-strip.jpg`.

**Capture-tooling defect, recorded not hidden:** `fullPage` screenshots under
software rendering silently returned near-blank images for very tall pages
(Reliability at all three devices; the phone-scale 10 565 px page even wrote a
corrupt PNG). The harness now verifies every capture by row statistics and
redoes failures as header-aware viewport slices stitched with ImageMagick (which
also respects the environment's 16 KP image cap by stitching extreme cells at
CSS scale). All 60 cells in the before/after sets are `captureVerified: true`.

Route heights, before → after (desktop): home **8 536 → 5 954**; product 3 313;
reliability 7 828; about 2 370; support 1 704; what's-new 2 533; downloads 1 539;
privacy 1 867; terms 1 856; identity 4 064 — all unchanged, as expected (this
pass's content changes were homepage-scoped; the other routes were reviewed and
left alone deliberately).

## 5. Motion evidence

- **Walkthrough strips** (`walkthrough-strip.jpg`, 24 frames each set) show the
  scroll narrative: hero hold → sculpture drift → connected chapter → the
  operations model → the transaction flow → the scope ledger → the finale. The
  after strip shows the tightened rhythm end to end.
- **Motion inventory (implemented, in code and contracts):** hero copy/figure
  parallax (desktop, pointer-fine only); sculpture camera drift 0→0.36 across the
  hero (all widths); operations-model scroll choreography; line-mask reveals;
  transaction-flow step transitions; one shared route entrance (0.62 s,
  compositor-only); Lenis smooth scroll (desktop pointer-fine, disabled for
  touch/coarse/reduced-motion).
- **Resilience contracts (browser-tested):** reduced motion renders everything at
  rest; WebGL failure serves the paired poster stage (asserted at hero level);
  context-loss recovery; offscreen suspension of sculpture frames; adaptive
  quality (the sculpture degrades to three solid fins under load — no custom
  shader, one material — stated as design intent, **not** as a measured device
  frame rate); GPU disposal on unmount.
- **No fabricated frame-rate or physical-device claims** anywhere in this report.

## 6. Identity specimens

- The `/identity` board is the specimen surface (captured at three devices in
  both sets): favicon through large format, wordmark samples, construction and
  reproduction rules.
- Rasterised assets in `public/brand/` still match their masters
  (`identity:check` contract green); wordmark spellings are contract-tested.
- The folded-plane mark and constructed wordmark remain **provisional**;
  the temporary-mark disclosure stays in the footer and the About band
  (delivery-doc decision 4.4). **No identity change was made in this pass** —
  the brief's bar (rendered + documented justification) would have required a
  replacement, and nothing in the review surfaced a defect worth one. Final
  identity approval is founder-side (§12).

## 7. Anti-template audit (rendered)

Audited against the delivered captures, not against intent:

| Banned pattern | Status | Evidence |
| --- | --- | --- |
| Bento grids | **Absent** | Index lists are editorial ledgers (01–08 areas, F-key table, dated releases) with real content |
| Generic cards / rounded-card grids | **Absent** | The About “four rules” are numbered ledger blocks in the site's rule language, not cards |
| Lucide / generic icon decoration | **Absent** | No icon library in the bundle; the only glyphs are typographic (→, ↗) and the product UI's own icons inside authenticated captures |
| Glowing orbs, dot grids, gradient auras | **Absent** | Gallery-light ground + drawn hairline rules; no radial-glow decoration |
| Purple-black SaaS hero with gradient | **Absent** | Warm graphite `#121110` + champagne `#c7b299` system throughout |
| Fabricated social proof | **Absent** | No testimonials, customers, awards, logos or statistics; the About pull-quote is an unattributed brand *should* statement |
| “Not X, it's Y” copy tic | **Absent** | Copy scan of all live routes found the construction only where it states an evidence distinction (“not a native Windows screenshot”-class provenance lines), which the honesty rules require |
| Stock-photo filler | **Absent** | Every image is product UI, an identity artefact, a drawn typographic stage or a procedural sculpture render |
| Repetitive entrance animations | **Absent** | Reveals are subtle (opacity 0.92→1, 18 px) and once-only; the page does not fade-stutter on scroll |
| AI copy patterns (“seamless”, “delve”, “unlock”, “game-changer”, …) | **Absent** | Copy scan: zero matches in live routes |

One boundary note: the tagline rules (“Small business, big numbers.”,
“Powering possibilities.” retired; “Set the standard.” internal-only) are
enforced on every live route and in the public README (this pass finished that
scrub). Archive routes (`/w09`, `/w11/study/*`, `/w12/a|b|c`) still carry
historical copy **verbatim** as exhibits — a deliberate, test-encoded boundary,
open to the founder in §11.

## 8. Accessibility report

- **axe:** 0 violations in the tested sweeps — the 27-run W12.7 matrix, the
  `/reliability` 390/768/1440 pass after the disclosure change, and the
  route-opening scans at phone and desktop (all part of the 128 green tests).
- **Contrast:** the hero caption is probed at its rendered opacity (≈5.5:1,
  asserted ≥4.5:1); the full-scroll AA sweep covers every route after scrolling,
  not just above the fold.
- **Keyboard:** navigation, dialogs, the product contents list and the evidence
  disclosures are operable; visible focus styles pass the W12.6 contracts; skip
  link present.
- **Reduced motion:** full content at rest; no essential content is ever gated
  behind an animation (contracts assert it).
- **Outstanding:** a real assistive-technology session (NVDA/VoiceOver on
  physical devices) has **not** been performed — automated green is not a
  substitute (§11).

## 9. Performance report

Fresh measurement of the final build (three fresh Chromium contexts per profile,
local production preview, software rendering, **no CPU/network throttling — lab
numbers, not Lighthouse, not field data, not a device frame-rate claim**):

| Metric | Desktop 1440×1000 | Mobile 390×844 emulation |
| --- | --- | --- |
| Observed LCP | 456–516 ms | 456–468 ms |
| CLS before scroll | 0.0004–0.0221 | 0 |
| First contentful paint | 412 ms | (same document) |
| Transferred resources | 15 requests / ≈706 KB | ≈720 KB |
| Long tasks at load | 1–2 (629–799 ms; three.js parse) | 1 (760–965 ms) |
| Interaction probe (event timing on the flow step) | 32–40 ms | 24–32 ms |

`three.module` stays lazy (≈175 KB gzip, not preloaded; the HTML shell is
smaller than the first scene chunk). The earlier freeze figures (LCP 416–476 ms,
CLS ≤ 0.0283) are superseded by the numbers above, measured on this pass's
build; the differences are within run-to-run noise of software rendering and are
reported as observed, without tuning for the number.

## 10. Cross-browser and qualification results

| Check | Result |
| --- | --- |
| `npm run test:browser` (full suite) | **128 / 128 passed**, 11.3 min, Chromium + the suite's engine projects (Firefox/WebKit cross-browser jobs) |
| Previously failing tests (6) | Root-caused and fixed at the source (§3 iteration 5); now passing |
| `npm run lint` | clean |
| `npm run build` | clean |
| `npm run measure:production` | clean (the probe now targets the visible flow control per viewport) |
| 30-cell captures (before & after) | 0 overflow, 0 console errors, all `captureVerified: true` |
| Height matrix (8 widths) | `measure:height` green at the freeze; unchanged for all routes except home (§4) |
| Identity / poster contracts | green (`identity:check`, `poster:check` equivalents in the suite) |

CI's five checks (lint/build/browser + accessibility, Firefox, WebKit, Vercel
preview deploy, Vercel preview comments) are re-verified on the PR head after
this push; a green on an earlier SHA is history, not qualification.

## 11. Outstanding defects and limitations

1. **Archive-route taglines.** `/w09`, `/w11/study/*`, `/w12/a|b|c` carry
   historical phrases (including the retired taglines and the internal-only
   line) verbatim as exhibits. **Founder question:** scrub the archives too, or
   keep them as the historical record? Tests currently encode “keep”.
2. **Founder approval of identity** (decision 4.2) — provisional until answered.
3. **Legal review** of `/privacy` and `/terms` (DPDP Act 2023) — awaiting
   counsel; nothing in this pass weakened those disclaimers.
4. **Physical-device acceptance** (§3.6 of the delivery doc) — not performable
   here; no real-device claims are made.
5. **Assistive-technology session** — automated accessibility only (§8).
6. **Field performance and real Safari** — lab software rendering only.
7. **Download/contact activation** — intentionally inert pending authorization
   (the preview form posts nowhere; the footnote says so).
8. **The frozen `artifacts/w12-9/` capture set** contains blank Reliability
   cells (tooling defect, §4). It is kept as the historical freeze record; the
   before/after sets are the review surface.
9. **`README.md` history** now paraphrases the retired phrases rather than
   quoting them (brand-rule scrub finished in this pass). Dated review documents
   (`W12-5/7/8`) still quote them as historical records of their time — same
   boundary as the archive routes; say the word if those should be scrubbed too.

## 12. Founder acceptance checklist

| # | Item | Where to look | Status |
| --- | --- | --- | --- |
| 1 | Is this the mark? (identity) | `/identity` on the preview | **Needs decision** (4.2) |
| 2 | Opening impression | Homepage at 1440×900, then `artifacts/w12-9-after/home-desktop.png` | Refined; complete fold |
| 3 | Narrative rhythm | `artifacts/w12-9-after/walkthrough-strip.jpg` vs `…-before/…` | 8 536 → 5 954 px, nothing gutted |
| 4 | Reliability disclosure cut | `/reliability` on a phone | All 15 qualifications intact |
| 5 | Legal copy | `/privacy`, `/terms` | Awaiting counsel (5.1) |
| 6 | Temporary-mark sentence (4.4) | footer + About band | Kept as instructed |
| 7 | Downloads/contact stay inert (4.3) | `/downloads` | Confirmed inert |
| 8 | Archive route policy | `/w09`, `/w12/a|b|c` | **Needs decision** (§11.1) |
| 9 | Merge to `main` (4.9) | PR #9 | **Needs authorization** |

## 13. Launch-readiness assessment

**Qualified as a release candidate; not launch-ready.** Everything inside the
repository's control is green: 128 tests across engines, zero axe violations in
tested scope, zero overflow/console errors across 60 verified captures, lint and
build clean, honest provisional states everywhere, preview authentication
intact. Launch is gated by the founder decisions in §12 (identity, archives,
merge) and the external blockers recorded in `W12-9-DELIVERY.md` §5 (legal
review, trademark clearance, physical-device acceptance, an AT session, field
performance, real Safari, founder sign-off). None of those can be closed from
inside this repository, and none were pretended closed here.
