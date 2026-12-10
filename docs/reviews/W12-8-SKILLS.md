# Skills manifest — W12.8

Continues `W12-7-SKILLS.md`. The inventory there was read rather than assumed and
nothing has changed in it: one skill installed (`ui-ux-pro-max`, MIT, v2.15.0,
gitignored), the named packs that have no verified upstream still uninstalled and
still listed as gaps.

This pass asked one new question of the same skill — *does it say anything about
reading a mark at display size?* — and the answer was no. The wordmark work in
`W12-8-IDENTITY.md` came from rendering the file and looking at it, not from a
checklist.

## What the installed skill changed in W12.8

Nothing directly. Two indirect effects are worth naming rather than claiming:

1. **"Judge at the size and state the artefact is actually used at."**
   `ui-ux-pro-max` says this about screens; it applies to a logo file too. It is
   why `npm run wordmark:specimen` writes 18–64 px downscales *beside* the
   1180 px render instead of only the large one — the fix had to be checked
   against the sizes it was already passing at, which is exactly what caught the
   first two rejected `s` constructions.
2. **"A validation you cannot repeat is not a validation."** The W12.7 defects
   were found with a throwaway harness. Turning that into a script with a
   `--before <rev>` option follows the same principle the identity rasteriser
   already had (`--check`), and for the same reason: a generated asset's
   characteristic failure is going stale.

## Local tooling added this pass

| Script / job | What it does |
| --- | --- |
| `scripts/render-wordmark-specimen.mjs` (`npm run wordmark:specimen`) | master at 1180 px plus 18/20/24/28/32/48/64 px canvas downscales; `--before <rev>` renders the same specimen from any commit |
| `tests/cross-browser.spec.js` | four engine-portable contracts: route load + no overflow at 390/1440, scroll console hygiene, reduced motion, identity renders |
| `scripts/run-cross-browser-tests.mjs` | runs the suite on a Playwright-managed browser, setting `PW_CROSS_BROWSER` so the config exposes the firefox/webkit projects |
| `.github/workflows/website-checks.yml` › `cross-browser` | firefox + webkit jobs on `ubuntu-latest`, separate from `verify`, posting failure context to the PR because Actions logs are unreadable here |

`scripts/measure-production.mjs` was **repaired**, not added: it had been throwing
a 30 s timeout on every run since W11 because it clicked a selector that no longer
exists, so its report had gone stale while later documents cited it. It now
records the selector it probes, so the same rot is visible next time instead of
silent.

## Skills that would have helped and do not exist here

| Want | Reality |
| --- | --- |
| "SVG letterform construction" | none installed and none needed — the generator *is* the skill, and the missing piece was a geometric fact (a radial face is only a butt cap on a circle), not technique |
| "cross-browser visual regression" | no skill; the answer was a CI job with a deliberately small contract list, because a 117-test three-engine matrix would mostly re-assert Chromium-specific behaviour |
| "font design review" | none; the judgement that a terminal reads as a needle was made by rendering and looking, and that is stated as such rather than dressed up |
