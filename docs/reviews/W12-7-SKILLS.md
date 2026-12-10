# Skills manifest — W12.7

The brief asks for a skills inventory where each skill is read rather than
assumed, and where the unavailable ones are reported with genuine alternatives.
A skill that was read and changed nothing is listed as such.

## Installed

| Skill | Source | Licence | Version | Read | Used |
| --- | --- | --- | --- | --- | --- |
| `ui-ux-pro-max` | sparse clone of the upstream repo, vendored at `.agents/skills/ui-ux-pro-max` | MIT | v2.15.0 | `SKILL.md`, `references/quick-reference.md`, `scripts/search.py` inspected (stdlib only; no network, subprocess or eval) | See below |

It is **gitignored** (`.agents/` in `.gitignore`) so no part of it can reach the
bundle. It is local tooling, not a dependency.

### What `ui-ux-pro-max` changed in W12.7

Honestly: **less than in W12.6.** Its guidance already shaped the W12 design
system, and this pass was mostly detection rather than direction. Two things did
trace back to its checklists:

1. **Its "measure contrast at real rendered state, not declared state" guidance**
   is the reason the below-fold contrast sweep was written at all. Both AA
   failures in `W12-7-ACCESSIBILITY.md` came from that.
2. **Its "the evidence should be the most legible thing on the page" principle**
   is what made the dimmed capture plate read as a defect rather than a taste
   decision — a 72 %-opacity plate is a hierarchy inversion, not a mood.

## Not installed, and why

| Named in the brief | Available upstream | Decision |
| --- | --- | --- |
| "frontend design" / "visual craft" pack | no verified single source | **Not installed.** Applied from the repo's own `design-system/sornio-w11/MASTER.md` and the W12 review set. |
| "typography" pack | no verified source | **Not installed.** Type contracts are measured in Playwright instead: family resolution, loaded-family assertions, distinct-size counts, optical size behaviour (`W12-7-AUDIT.md` #16–#18). |
| "design systems / tokens" | repo owns its tokens (`src/w10/luminous.css`) | **Not installed.** Tokens are read from the rendered DOM, not from a skill. |
| "Three.js / WebGL" | three 0.180 in-tree | **Not installed.** Source read directly for `compileAsync` semantics. |
| "GSAP / ScrollTrigger" | gsap in-tree | **Not installed.** Existing architecture retained; this pass changed one `fromTo` (opacity removal) and one CSS row. |
| "SVG" | identity generator in-tree | **Not installed.** The generator *is* the skill here. |
| "accessibility" | `@axe-core/playwright` | **Installed as a dev dependency already present.** Used for 27 sweeps. |
| "performance" | `PerformanceObserver` + CDP | **In-repo scripts**, no skill. |
| "visual regression" | `@playwright/test` + Pillow comparison | **In-repo scripts.** |
| "React / TypeScript" | repo is plain JavaScript | n/a |

Nothing was installed from an untrusted source. Nothing was installed merely
because its name matched a phrase in the brief: the two "packs" with no verified
upstream were left uninstalled and are listed as gaps, which is the honest
outcome rather than a simulated one.

## Local tooling written this pass

Not skills, but the instruments the pass actually used, all in-repo:

| Script | What it does |
| --- | --- |
| `scripts/rasterise-identity.mjs` | renders the five PNG derivatives from the SVG masters at 4× and downsampled; `--check` compares hashes |
| `scripts/capture-w12-7.mjs` | 72 frames + full-page JPEGs + `report.json` across nine routes × eight widths |
| `scripts/render-operations-poster.mjs` | sculpture poster pipeline, now with a geometry hash manifest and `--check` |
| `scripts/measure-home-height.mjs` | height, overflow, LCP, CLS with named shift sources, long tasks, console |
| `scripts/run-browser-tests.mjs` | the suite runner, wiring the sandbox's Chromium into Playwright |
