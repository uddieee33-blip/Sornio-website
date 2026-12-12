# W13.1 — Signature identity & brand system: report

**Status: complete and published for private review on the existing stack
(continuing PR #10). Nothing is merged or deployed; the live site keeps its
current identity; no identity is founder-approved.**

Branch `arena/33896a5f-sornio-website`, continuing from `ab326ec` (W13).
Remote state verified before any modification: local HEAD = remote = `ab326ec`,
working tree clean, PR #10 OPEN/MERGEABLE (`arena/5dc5cac9` ← `arena/33896a5f`),
parent PR #9 OPEN at `54d34a7`. Full lineage preserved; the website was not
restarted; the separate application repository was not touched.

```
Continuity and skills .................... §1
The four evaluated + three variations .... §2
Critique and refinement history .......... §3
The wordmark ............................. §4
The complete system ...................... §5
Real-world studies and integration ....... §6
Anti-template audit ...................... §7
Preservation and qualification ........... §8
References and deliverables .............. §9
Founder identity selection checklist ..... §10
```

---

## 1. Continuity and skills

Read before design, as instructed: `docs/reviews/W13-REPORT.md`, the W13
comparison board (`public/brand/w13-identity/review.html` + its generator), and
the W12.9 delivery documentation. Skills verified present in `.agents/skills/`
and actively applied, with the actual instruction files read this round:

| Skill | Read this round | Applied to |
| --- | --- | --- |
| UI/UX Pro Max | `quick-reference.md` (critique/iteration discipline) | The Inspect→Render→Critique→Refine loop in §3 |
| Professional brand identity design (`brand`) | `references/typography-specifications.md`, `visual-identity.md`, `brand-guideline-template.md`, `logo-usage-rules.md` (W13) | The system structure in §5: primary/secondary/mark variants, clear space, minimum sizes, correct/incorrect usage, colour + typography tables with contrast values |
| Logo design | `logo-usage-rules.md` + its specimen checklist | Single-solid discipline, no effects on the mark, identical-condition testing |
| Typography | `typography-specifications.md` | The wordmark evaluation structure (§4) and the guidelines' type table; the skill's generic font examples were **adapted, not copied** — Sornio's locked 4-face system stands |
| Visual design | `visual-identity.md` | Application-study coverage (§6) |
| Frontend accessibility | ux-guidelines (W13) + existing contracts | Boards keyboard-scannable, `noindex`, labelled provisional (§8) |
| Three.js / creative development | `threejs-lighting` vocabulary (W13) | The shared-DNA diagram in `integration.html` (light arc ↔ fold slant); no site code changed |

Rejected from the skills, named: AI logo/image generators (unapproved external
services); the template brand palettes and font pairings (Sornio's system is
locked and evidenced). Limitations carried: no standalone motion-design or
visual-testing skill exists in verified upstreams; no repository `AGENTS.md`.

## 2. The four evaluated — and three substantial variations

All four W13 candidates were re-rendered under identical conditions first
(the board section 1 keeps them side by side at every scale). The strongest
direction per the brief's priority and the rendered evidence is **B — The Fin**;
W13's own weaknesses for it (soft pebble readings; needs provenance) set the
design brief. Three **substantial** variations were developed — distinct
constructions, not tweaks:

| | Construction | Idea |
| --- | --- | --- |
| **F1 · Swept** | The organic sweep, re-proportioned: taller mass, narrower foot, longer cut tip (≈10.5 units), tighter cut-to-sweep junction | The fin as gesture — the sculpture's sweep distilled |
| **F2 · Blade** | One straight edge at the **exact fold slant** (dx/dy = k = 0.36, computed), one long 45° cut (7 units), one curved edge (the sweep), flat foot | The fin as engineering — precision on one side, motion on the other |
| **F3 · Fold Fin** | The swept silhouette with one generous V-notch (mouth 7.2 units, apex at 45°) splitting the trailing edge into two unequal tails | The fin and the fold in one silhouette |

Construction facts (board section 6): every mark is a **single solid
silhouette** (no hairlines, no interior features below 5 units), tips cut at
45° = the wordmark's s-terminal angle, F2's left edge and the fold-dot on the
fold slant. Rejected before delivery, named: rounded-tip pebble (soft), a
second sweep for symmetry (B9 two-fanned-fins precedent), a narrow notch
(closes at 16px), any negative-space slot inside the body (fragile).

## 3. Critique and refinement history

Round 1 (first render, 300px + true-size 16px pixel probes):
- F1 read **paisley/shield** at small sizes → the mass re-proportioned (foot
  narrowed 7→9.6, bottom flattened, cut extended) and the junction tightened.
- F2's tip read slightly blunt → cut extended 6.4→7.0, tip raised to y 4.8;
  the foot's tail lifted for a cleaner baseline.
- F3's tails read too fork-like → apex shifted for the fold asymmetry (right
  tail 8 units vs left 11), mouth kept generous.

Round 2 (lockups): the first lockup math centred the symbol on the baseline —
misaligned against the dot-top. Rebuilt in wordmark coordinates (symbol top =
fold-dot top y −27.5, foot = baseline y 0), verified in both lockups.

True-size verdicts (rendered at actual pixels, nearest-neighbour inspected):
**F2 holds its fin silhouette at 16px better than any candidate** (the
straight edge keeps the diagonal readable); F1 solid but shield-ish; F3's
notch survives (2.4px at 16px) with fish-tail risk documented; control's
five bands remain fragile-but-working. The wordmark's fold-dot survives to
14px.

## 4. The wordmark

The W13 lowercase construction (x-height 20, stem 3.6, condensed rings
rx 9.7, 45° s-terminals, fold-dot i) was evaluated letter by letter and
**kept with three measured refinements**: 'rn' 1.5→1.2 (the r-arm overhang
made the pair airy at display size), 'io' 3.0→2.8 (dot overhang priced in),
fold-dot +4% weight and gap 3.5 (the W13 dot drifted at small sizes).
Decorative letter alterations were rejected per the brief. **The fold-dot
stays**: it is the system's only typographic signature (the fold at type
size) and it is legible at 14px. Standalone wordmark and horizontal + stacked
lockups ship for every candidate (§5).

## 5. The complete system

`public/brand/w13-1/{control,F1-swept,F2-blade,F3-fold-fin}/` — **15 validated
SVG masters each (60 total)**: symbol, symbol-on-light, symbol-mono-black/
white, wordmark (+3 reproductions), horizontal lockup (+on-light), **stacked
lockup** (+on-light), favicon, app-icon-512, app-icon-180. All geometry (no
font outlines), all parse-validated (viewBox, accessible naming, no active
content, no external refs, on-palette fills), and **byte-reproducible**:
`scripts/validate-w13-1-identity.mjs` re-runs generation and requires a clean
git diff (PASS — 60 masters, reproducible).

Guidelines live in board section 10: clear space ≥ symbol height; minimum
sizes (lockup 120px / symbol 28px / favicon 16px floor); colour specs (ink
`#ECE8E0`, paper `#0D0C0B`, champagne `#c7b299` — accent for surfaces, never
the logo fill; mono pairs) with the contrast table; typography specs (the
wordmark is drawn geometry; the site's locked Newsreader/Instrument Sans/
Archivo/Plex Mono stack); incorrect-usage examples (stretch, rotation,
gradient, squash) rendered as actual specimens.

## 6. Real-world studies and integration previews

`applications.html` — every candidate tested at **identical conditions** in:
website navigation, browser favicon, Windows + mobile application icons
(graphite tile, OS masks corners), document header/letterhead (A4), business
card (85×55), packaging label, **embossed and engraved surfaces** (surface
carries the effect, the mark stays flat), monochrome print, large-format
signage, and the opening-sequence headline frame. Renders are deliberately
flat — no presentation effect can hide a weakness. Labelled throughout as
visual brand studies, not released products.

`integration.html` — isolated previews: the production header vocabulary with
each candidate at true scale, favicon in browser chrome, and the
symbol↔sculpture relationship (the fold slant and the 45° cut are the shared
DNA; the key-light arc moves along the slant) with an explicit restraint note:
**no oversized logo animation**; if a switch is ever authorised, the hero may
reference the shared angles in light and motion only. The live site is
unchanged — the page says so in its own header.

## 7. Anti-template audit

| Banned pattern | Status |
| --- | --- |
| Generic geometric logo templates / swooshes / checkmarks / chart symbols / derivative lettermarks | Absent — three bespoke constructions + the control; each with a documented rejection trail |
| Gradients / glow / shadows on the mark | Absent — single solid, flat fills; the emboss study shows the SURFACE carries effects, never the mark |
| Purple-black aesthetics / glassmorphism / generic type | Absent — graphite/champagne; custom-drawn letterforms |
| Repetitive card presentation | The comparison grid is a specimen matrix (identical conditions = the method), not marketing cards |
| Unnecessary animation | None anywhere in the deliverables |
| Plain black ink on white paper | Board section 4 is exactly this test — all four pass; sophistication holds |

## 8. Preservation and qualification

W13 quality preserved (§13 of the brief): the cinematic sculpture, key-light
choreography, responsive layouts, deferred three.js, font preloading,
reduced-motion, WebGL fallbacks, accessibility, archive separation and the
capture infrastructure are all **untouched — no website code changed in
W13.1**. The one code addition is `tests/w13-1.spec.js` (4 identity-specific
browser contracts: boards complete + noindex + "not an approval" language
present; integration page states the live site is unchanged; production routes
never reference the exploration; all 60 masters served + parse + complete).
Plus `scripts/validate-w13-1-identity.mjs` (SVG validation + reproducibility).

Qualification on this head: production build clean; lint clean; **132/132
browser tests (128 preserved + 4 new)**; SVG validation PASS; generation
reproducible; boards pixel-rendered and inspected (section captures +
true-size favicon probes at actual pixels). Cross-browser runs in CI on the
pushed head. **The pixel inspection was executed with the repo's
Chromium/SwiftShader harness — real screens, software rendering; not
physical devices** (the device checklist remains
`docs/reviews/W13-DEVICE-CHECKLIST.md`).

### Performance regression measurement (methodology + limitations)

The brief's regression check found a real movement and it was investigated
rather than hidden:

| | W12.9 build (recorded) | W13 committed state (A/B) | W13.1 working tree |
| --- | --- | --- | --- |
| observed LCP (same harness) | 456–516 ms | **1320 / 1304 ms** | **1212–1408 / 1248–1260 ms** |
| FCP | 412–460 ms | 444 / 428 ms | 464 / 392 ms |
| transfer / resources | 706,347 B / 15 | 706,511 B / 15 | 706,517 B / 15 |

Findings: (1) the LCP shift happened in the **W13 era** (font-preload +
three.js deferral), not in W13.1 — the stash-revert A/B above measures the
committed W13 state at the same ~1.3 s band, and W13.1's deterministic
post-paint start is slightly kinder to it; (2) the visitor-visible content is
unaffected — the poster paints at first contentful paint (**pixel-verified:
the sculpture is on screen at 650 ms**, screenshot probe), the hero webfonts
complete at 29 ms, three.js starts after first paint; (3) the metric is
dominated by the pixel-matched poster→canvas swap and software-render
decode re-entering the LCP record (an `IMG.sp-fallback` candidate at
0.8–4.8 s depending on software-decode timing was observed directly with
element-level LCP attribution). **Limitations:** synthetic SwiftShader
Chromium, no throttling, not Lighthouse, not field data; on real hardware the
poster decode and swap are far faster and the poster-first experience is what
users get at first paint. The designed crossfade was **not** altered to chase
the number; the W13.1 change to the deferral (idle → deterministic
double-rAF + 400 ms ceiling) removes the idle-starvation failure mode
(measured: rIC variant hit its 1.2 s timeout ceiling under load) and is kept
on robustness grounds. Final run stored in
`artifacts/w05/performance/performance.json`.

## 9. Exact references and deliverables

- Branch `arena/33896a5f-sornio-website`; base `ab326ec` (W13); this work as
  one commit on top (see the commit message), pushed to PR #10.
- Generator: `scripts/generate-w13-1-identity.py` (self-contained geometry;
  control imported from the shipped W12.3 generator so the control cell is
  provably the shipping geometry).
- Boards: `scripts/build-w13-1-board.py` → `public/brand/w13-1/{review,
  applications,integration}.html` (self-contained, `noindex`).
- Validator: `scripts/validate-w13-1-identity.mjs`.
- Contracts: `tests/w13-1.spec.js`.
- Masters: `public/brand/w13-1/` (60 SVGs + `directions.json` + 3 pages).
- Skills application: this report §1 (with the exact files read).

## 10. Founder identity selection checklist

| # | Decision | Where | Status |
| --- | --- | --- | --- |
| 1 | **Select a direction: Control / F1 / F2 / F3** | `review.html` sections 1–6 | **Needs decision** — recommendation: **F2 · Blade** (§ recommendation panel; not an approval) |
| 2 | Confirm the wordmark refinements incl. the fold-dot | `review.html` section 7 | Needs confirmation |
| 3 | Confirm system rules (clear space, min sizes, colour, type) | `review.html` section 10 | Needs confirmation |
| 4 | Approve/amend the application studies | `applications.html` | Needs review |
| 5 | Approve/amend the integration direction | `integration.html` | Needs review |
| 6 | Authorise an identity-switch plan (separate, reversible change) | only after 1–5 | Not requested yet |

**Recommended for development toward final: F2 · Blade** — the only candidate
whose silhouette is unmistakably a fin and architecturally precise, the winner
of the true-size tests, and built from the system's own two angles. This is a
recommendation only. The live site keeps its identity until the founder
selects, and no selection is recorded as founder-approved in this repository.
