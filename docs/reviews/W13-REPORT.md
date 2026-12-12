# W13 — Flagship experience & brand identity finalization: report

**Status: complete and published for private review on the existing stack.
Not merged. Not deployed to production. No domain change. Preview
authentication untouched. No identity is founder-approved; the live site keeps
the control identity.**

Branch `arena/33896a5f-sornio-website` (continues PR #10, which continues PR #9).
Every claim in this report is re-verified on the W13 head; W12.9's numbers were
verified before work began rather than assumed (§1).

```
Continuity and verified lineage ......... §1
Skills application ...................... §2
Identity exploration (highest priority) . §3
Homepage and cinematic refinement ....... §4
Performance refinement (measured) ....... §5
Visual inspection protocol .............. §6
Anti-template audit ..................... §7
Archive separation (reversible) ......... §8
Accessibility and honesty constraints ... §9
Cross-browser and qualification ......... §10
Integration strategy (PR #9 / #10) ...... §11
Outstanding defects and limitations ..... §12
Founder acceptance checklist ............ §13
Launch-readiness assessment ............. §14
```

---

## 1. Continuity and verified lineage

| Check | Result |
| --- | --- |
| Repository | `uddieee33-blip/Sornio-website` — correct; no mismatch |
| Branch / HEAD | `arena/33896a5f-sornio-website` at `6e02ad5` (W12.9 candidate), clean working tree at pass start |
| PR stack | PR #9 (open, draft, `54d34a7` → `main`) ← PR #10 (open, draft, `6e02ad5` → PR #9's branch) |
| **Repository `AGENTS.md`** | **Does not exist** — searched the tree; the repository's written conventions live in `README.md` and `docs/reviews/`. Recorded as instructed, not invented. |
| W12.9 claims | **Verified, not assumed:** 128/128 tests re-confirmed on `6e02ad5` (local full suite + CI); five CI checks green on the head (lint/build/browser 6m2s, Firefox 1m2s, WebKit 59s, Vercel deploy + comments); 60 comparative captures present with every cell `captureVerified: true`; homepage 5,954 px at 1440 re-read from `artifacts/w12-9-after/report.json` |
| Lineage preserved | W03–W12.9 artifacts, docs, routes and commits untouched at pass start; nothing restarted |

## 2. Skills application

Installed from verified upstreams into `.agents/skills/` (gitignored), with the
actual instructions read before implementation. Two upstreams: the previously
verified `nextlevelbuilder/ui-ux-pro-max-skill` (MIT, v2.15.0) and
`CloudAI-X/threejs-skills` (MIT, 5.1k stars, active) — the only verifiable
Three.js skill collection found after search.

| Brief category | Skill used | Applied where | Notes |
| --- | --- | --- | --- |
| UI/UX Pro Max | ui-ux-pro-max | Contrast-at-rendered-state method, single type scale kept, critique-driven iteration | Continues W12.6–W12.9 practice |
| Professional brand identity and logo design | `brand` sub-skill (identity/consistency/logo-usage rules) + `design` sub-skill | The specimen matrix follows its logo-usage framework (variants, clear space = mark height, min sizes, mono/dark/light); its "no gradients/shadows on the mark" rules enforced on the board | The `design` sub-skill's AI logo generators (Gemini/UberLLM APIs) were **rejected** as unapproved external services (also W12.3 precedent); all marks are hand-constructed geometry |
| Advanced frontend design | `design-system` + `ui-styling` | Token discipline on the review board; no new component vocabulary introduced | |
| Creative development and motion design | ui-ux-pro-max GSAP presets (already in service) | One restrained change made in the existing motion system (§4) | **Limitation:** no standalone motion-design skill exists in verified sources |
| Three.js and WebGL engineering | `threejs-lighting`, `threejs-materials`, `threejs-geometry`, `threejs-performance`, `threejs-animation` | Lighting-review vocabulary for the shot rig; env-lighting/PMREM patterns confirmed the existing setup was sound; the colour-temperature arc follows its lighting-transition guidance | Loaders/shaders/postprocessing sub-skills not installed — out of scope for this stack |
| Accessibility | ui-ux-pro-max UX guidelines + brand consistency checklist | Section 9 | |
| Website performance | `threejs-performance` + own measured practice | Section 5 | |
| Browser-based visual testing | Own Playwright harness (the repaired W12.9 infrastructure, extended — `scripts/inspect-w13.mjs`) | Section 6 | **Limitation:** no separate visual-testing skill in verified sources; the repo's pixel-verified harness is the practice |

Rejected recommendations, named: AI image/logo generation services (unapproved
external calls); generic page scaffolds from the skill packs (conflict with
Sculptural Precision); any template-section advice (§7 shows why).

## 3. Identity exploration — highest priority

### 3.1 What was reviewed

The shipped control identity (`scripts/generate-w12-3-identity.py`,
`public/brand/w12-3/`) was evaluated **independent of website effects** — the
geometry is drawn from parameters, and the board presents every mark flat, on
dark and light, monochrome, with no animation, gradients or decoration. The
control's engineering is strong (optical 45° s-terminals, tangent joins, a
small-scale cut). Its weaknesses, established by rendering: five hairline
bands close below ~20 px (hence the separate favicon cut), the S reading needs
a beat of familiarity, and the circular bowls read generically geometric at
display size.

### 3.2 The three directions

Explored over three prototype rounds (nine candidate forms rendered and
critiqued; six rejected before delivery — slash-fold, open-book, fin-stack,
detached-bar, stroke/swoosh and the uncut fin). Delivered, at identical scales
and equivalent conditions:

| | Direction | Strategy | Weaknesses (delivered on the board too) |
| --- | --- | --- | --- |
| **A** | **Sornio Type** — refined custom typographic identity | The most internationally premium class (type-led, Sony/Samsung class): bowls condensed 6 %, sidebearings recalibrated, the signature **fold-dot i** (a parallelogram at the sculpture's fold slant). Favicon = bold small-cut `s` | No icon-first mark for tiles that demand one; a type-only identity is a founder taste decision |
| **B** | **The Fin** — symbol-led | The hero sculpture's fin distilled into one swept solid form; the tip is **cut at 45°** — sculpture meets precision in one gesture. Holds at 16 px with no special cut (verified pixel-for-pixel) | Organic forms risk soft readings (plectrum/droplet) without the cut and provenance; needs one line of storytelling |
| **C** | **The Fold System** — integrated symbol + wordmark | The shipped folded-plane symbol made **robust** (fold gaps 1.35→2.3, folds 8.6→9.2 — one cut now serves every size) + the refined type as one system; shared slant k = 0.36 runs through symbol, fold-dot and lockup math. Lowest migration cost | Still a letter-S mark (inherits first-contact ambiguity); the bolder gaps slightly coarsen the large-size delicacy |

### 3.3 Deliverables

- **SVG masters** for every direction: `public/brand/w13-identity/{control,A-type,B-fin,C-fold}/`
  — symbol, wordmark, horizontal lockup, on-light, mono black/white, favicon.
  All constructed from geometry (no font outlines); titles labelled provisional.
- **Professional comparison board**: `public/brand/w13-identity/review.html`
  (self-contained, `noindex`) — identical-condition cells, dark/light/mono,
  favicon tests at true 16/32 px, the navigation-size header test at production
  scale, large-format specimens, symbol-only/wordmark-only configurations,
  clear-space diagrams (≥ symbol height on every side), minimum-size rulers
  (lockup ≥ 120 px, symbol ≥ 16 px), construction tables (slant, band
  architecture, terminal angles), and rationale + weaknesses per direction.
  Captured at 390/820/1440 in `artifacts/w13/inspection/board-*.png`.
- **Favicon verdict (pixel-tested):** B > C ≥ control > A (A's first cut was
  too delicate at 16 px and was rebuilt before delivery).

**Nothing here is founder-approved.** The live site keeps the control identity
until the founder decides (§13 item 1). The board itself says so, in its
header and footer.

## 4. Homepage and cinematic refinement

The W12.9 homepage (5,954 px, tri-fin hero, five-chapter narrative) was
reviewed before any change, per the brief. The architecture, editorial
direction and compact narrative are preserved; no sections were added.

**One genuine weakness found and fixed:** the cinematic rig drove the key light
in position and intensity but never in **colour**. The four shot keyframes now
carry a colour-temperature arc — warm gallery light (crown) → neutral daylight
(turn) → intimate amber (close) → cooler calm (release) — one restrained change
inside the existing GSAP/ScrollTrigger/Lenis + Three.js systems, no competing
animation added. The crown values equal the old fixed colour exactly, so the
rest pose and posters are unchanged in character.

Everything else named in the brief was inspected and **left alone, with
reasons:** camera movement (the four-shot rail already arcs around the object);
material response (anisotropic brushed titanium, clearcoat graphite, sheen
ivory — confirmed against threejs-materials guidance, sound); scroll-linked
transformation (the 0→0.36 hero drift + operations-model choreography);
chapter handoffs (deliberate hard editorial cuts — adding crossfades would
fight the design language); motion typography (not introduced — reading
interference risk). Posters were regenerated from the current scene after the
lighting change (`public/w12/sculpture-*.webp`); no test pins their bytes.

## 5. Performance refinement (measured)

**Investigation (the brief's question):** did the hero sculpture introduce
avoidable loading costs? **Yes — one, now fixed.** The scene module
(`three.module`, 175 kB gzip) used to start fetching during startup, competing
with the webfonts for bandwidth in the exact window the LCP headline paints.
The poster swap is pixel-matched, so the import is now deferred to browser idle
(1200 ms timeout guarantee). Measured effect (resource timing, local preview):

| | Before | After |
| --- | --- | --- |
| `three.module` fetch start | during startup, with the fonts | **429–445 ms — after FCP (420–424 ms)** |
| Poster paint | early | 79 ms (unchanged; srcset picks 640/960/1440 correctly) |

**Second finding and fix:** the site is client-rendered, so the `@font-face`
rules were only discovered after React painted (~343 ms) — the five faces were
arriving just in time for the LCP headline. A zero-dependency Vite plugin now
preloads the three hero-critical faces (Newsreader roman + italic, Instrument
Sans) from the HTML; Archivo (figures) and IBM Plex Mono (labels) stay lazy.

| | Before | After |
| --- | --- | --- |
| Hero font fetch start | 343 ms | **14 ms** |
| Hero fonts complete | ~396 ms | ~29 ms |

Lab measurements after both fixes (three fresh contexts per profile, local
preview, software rendering, **no throttling — not Lighthouse, not field
data**): FCP ≈ 420–460 ms; observed LCP 456–516 ms band unchanged within
run-to-run noise on loopback (the gains appear under real network latency,
where the fetch-start shifts above are what matter); CLS ≤ 0.0221 (unchanged —
the reserve-space contract holds); transfer ≈ 706 KB, 15 requests.

**Methodology and limitations:** synthetic local Chromium (SwiftShader), no
CPU/network throttling, no field telemetry, no physical device. No device
frame-rate claims are made anywhere. The typography is a locked 4-face system
(documented in `luminous.css`); no font was removed, because each face has a
defined role (voice/worker/figures/labels) and removal would change the design
— the fix is delivery timing, not less type.

## 6. Visual inspection protocol

`scripts/inspect-w13.mjs` (committed, pixel-verified like the repaired W12.9
harness): **48 captures** — the homepage at **320 / 375 / 390 / 430 / 768 /
820 / 1024 / 1440 / 1920** at scroll fractions 0 / 0.35 / 0.7 / 1.0, the footer
at all nine widths, and the identity board at 390/820/1440 — in
`artifacts/w13/inspection/` with `report.json` (per-cell painted check and
console state). Results: **zero horizontal overflow at all nine widths**, zero
console errors. Four sparse-stage frames initially flagged by the painted
heuristic were inspected pixel-by-pixel and are real content (the operations
chapter is deliberately sparse); the heuristic threshold, not the pages, was
wrong. Pixel-inspected: 320 hero + footer, 390 finale, 1440 mid-chapter, 1920
hero, the favicon matrix at true 16 px.

## 7. Anti-template audit (rendered)

Re-run over every W13 surface (site at nine widths + the identity board):

| Banned pattern | Status | Evidence |
| --- | --- | --- |
| Generic SaaS card grids / bento | Absent | Ledger compositions only; the board's comparison cells are a specimen matrix, not marketing cards |
| Excessive rounded corners/shadows | Absent | 5–6 px radii on functional controls only; no drop shadows in the identity work (skill rule enforced) |
| Purple-black SaaS / gradients / glows / orbs / sparkles | Absent | Graphite + champagne; flat fills; the board is flat too |
| Fake terminals / glassmorphism | Absent | The product's own authenticated UI is the only "screen" imagery |
| Generic icon decoration / repetitive hover | Absent | No icon library; hover states are functional only |
| Formulaic marketing copy / "not X, it's Y" tic | Absent | Copy scan clean; provenance distinctions ("not a native Windows screenshot") are honesty requirements |
| Artificial social proof | Absent | No testimonials, customers, awards or statistics anywhere |
| Excessively small text | Absent | Smallest live type 12 px; board captions ≥ 10.5 px are review-tool chrome |
| Motion without purpose | Absent | The only W13 motion change is the lighting arc (narrative), and the idle deferral *removes* startup motion cost |

## 8. Archive separation (reversible)

Full audit + mechanism + proposal: `docs/reviews/W13-ARCHIVE-SEPARATION.md`.
In force now (fully reversible, one block + one nav diff): production
navigation no longer links the historical concept routes (footer and drawer
links removed), and `/w09*`, `/w12*`, `/w11/study*` receive `noindex, nofollow`.
**Every historical file and route stays exactly as it was** — the exhibits are
untouched and still pass their verbatim-copy tests. Founder approval is
requested for any permanent change (scrubbing the exhibit copy, relocating
under `/archive/`, or gating) — none of which was done.

## 9. Accessibility and honesty constraints

- The 128-test suite includes the axe sweeps (route openings + full-scroll AA
  contrast + the 27-run matrix), keyboard operability, reduced-motion
  contracts and the WebGL-fallback contracts; all re-run on this head (§10).
- The identity board is keyboard-scannable HTML, `noindex`, labelled
  provisional in header and footer.
- Brand restrictions re-verified across metadata, social previews, public
  assets, navigation and production routes: public name **Sornio**; **no public
  tagline**; retired slogans absent from every live surface (archives are the
  exhibits behind §8's separation); internal motto absent from live surfaces;
  no application screenshots on the homepage; no Latin placeholder text; no
  invented testimonials/customers/statistics; no release/platform/security/
  compliance claims beyond the honest in-development state; downloads, the
  preview form and payments remain inert and say so.
- **A real AT session (VoiceOver/NVDA) has not been performed** — the
  executable checklist for it (with iPhone 15 Pro / iPad Air / Windows PC) is
  `docs/reviews/W13-DEVICE-CHECKLIST.md`. Nothing in this report claims
  device-acceptance.

## 10. Cross-browser and qualification

Full qualification runs on the W13 head: production build clean; lint clean;
`npm run test:browser` = **128/128 passed (11.8m)** — the full W07–W12.9
contract surface (reduced-motion completeness, WebGL failure + context-loss
recovery, axe AA sweeps incl. full-scroll contrast, keyboard operability, the
27-run device matrix, route honesty verbatim contracts) — all intact; poster
contracts green (`render-operations-poster.mjs --check` verified, sculpture
posters regenerated from the current scene); identity raster contract
unchanged (the live identity untouched); `measure:production` clean; the
48-capture inspection clean. CI's five checks re-run on the pushed head; a
green on an earlier SHA is history, not qualification.

## 11. Integration strategy (PR #9 / PR #10 stack)

The stack is coherent and **no new PR was created** — competing lineages
avoided by construction:

```
main (7f06983, untouched)
  └─ PR #9:  arena/5dc5cac9-sornio-website  (84 commits → 54d34a7) — the W12.8/9 candidate
       └─ PR #10: arena/33896a5f-sornio-website (6e02ad5 + W13 commits) — the W12.9 final pass AND W13
```

- W13 lands as new commits on `arena/33896a5f-sornio-website`; PR #10 updates
  automatically. Its diff (against PR #9's branch) is exactly the W12.9 final
  pass + W13.
- **Recommended merge order (founder-side, with authorization):** merge PR #10
  into PR #9's branch first (absorbing the delta), then merge PR #9 into
  `main` as the single candidate. Alternatively merge PR #10's branch directly
  and close PR #9 with a note — either way there is one lineage, one candidate.
- Nothing merges without explicit authorization. Rollback = revert the W13
  commit(s); every W13 change is additive except the two nav-link removals and
  the archive `noindex` block, all described in `W13-ARCHIVE-SEPARATION.md`
  §3.

## 12. Outstanding defects and limitations

1. Identity decision (A/B/C/control) — **founder's** (§13).
2. Archive permanence options (scrub/relocate/gate) — **founder's**
   (`W13-ARCHIVE-SEPARATION.md` §4).
3. Physical-device acceptance + real AT session — checklist ready
   (`W13-DEVICE-CHECKLIST.md`), devices not available here.
4. Legal review (DPDP) of `/privacy` and `/terms` — still with counsel.
5. Field performance and real Safari — lab only.
6. LCP gains from the font-preload/idle-deferral are provable in fetch timing;
   their effect on real networks is not measurable from this sandbox
   (no throttling infrastructure honest enough to claim otherwise).
7. `public/brand/w12-1/review.html` (a legacy exploration board) still carries
   era copy; it is unlinked and slated for the same `noindex` treatment on its
   next touch (noted in the separation doc).

## 13. Founder acceptance checklist

| # | Item | Where to look | Status |
| --- | --- | --- | --- |
| 1 | **Identity: control, A, B or C?** | `/brand/w13-identity/review.html` on the preview (sections 1–8, in order) | **Needs decision** |
| 2 | Favicon legibility verdict | Board section 3 at arm's length | B > C ≥ control > A (pixel-tested) |
| 3 | Homepage kept intact while refined | `artifacts/w13/inspection/home-*.png` | Confirmed |
| 4 | Archive separation stays reversible? | `W13-ARCHIVE-SEPARATION.md` | **Needs confirmation** |
| 5 | Lighting-arc motion still calm? | The walkthrough strips + the live hero | One change only; reduced-motion unaffected |
| 6 | Device checklist executed | `W13-DEVICE-CHECKLIST.md` | **Needs a human with the devices** |
| 7 | Merge order of the PR stack | §11 | **Needs authorization** |

## 14. Launch-readiness assessment

**Technically qualified as a release candidate; not launch-ready.** Everything
inside the repository's control is green and honest: the suite, the builds, the
captures, the audits, the separation, the performance story with its
limitations stated. Launch is gated by the founder decisions in §13 and the
external blockers carried from W12.9 (legal review, trademark clearance,
device acceptance, AT session, field performance). The distinction the brief
asks for stands: **technically qualified** ✓ / **founder-approved** ✗ (identity
and archives) / **launch-ready** ✗ (the external blockers are still open).
