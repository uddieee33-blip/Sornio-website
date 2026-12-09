# Skills actually used in W12.6

The brief asked for the design skills to be inventoried, installed and **used**,
with the `SKILL.md` read rather than assumed. This records what was available,
what was read, and — the part that matters — which decision each one changed. A
skill that was read and changed nothing is listed as such.

## Inventory

| Skill | Available | Read | Used | Where |
| --- | --- | --- | --- | --- |
| `ui-ux-pro-max` (v2.15.0, MIT, `.agents/skills/`) | yes | `SKILL.md`, `references/quick-reference.md` | yes | §"What it changed" |
| frontend design / visual craft | not installed as a pack | — | applied from the repo's own `design-system/sornio-w11/MASTER.md` | §"What changed without a skill" |
| typography | not installed as a pack | — | font contracts measured through Playwright | §"What changed without a skill" |
| design systems / tokens | repo tokens (`src/w10/luminous.css`) | read | yes | audit #14, #16 |
| Three.js / WebGL | not installed as a pack | three 0.180 source for `compileAsync` semantics | yes | §"What it changed" |
| GSAP / ScrollTrigger | not installed as a pack | three 3.15 `matchMedia` usage in place | used indirectly | existing architecture retained |
| SVG | not installed as a pack | identity masters + generator script | yes | delivery §6 |
| accessibility | axe-core via `@axe-core/playwright` | — | yes | audit #29 |
| performance | `PerformanceObserver` + CDP profiler | — | yes | delivery §4 |
| Playwright / visual regression | `@playwright/test` + pixel-diff script | — | yes | cleanup report |
| React / TypeScript | repo is JavaScript, no TS | — | n/a | — |
| Vercel | connected app | — | preview status only | delivery §8 |

Nothing was installed from an untrusted source. `ui-ux-pro-max` was already
vendored in `.agents/` and is MIT; its `SKILL.md` was read in full before any of
its data was queried.

## What it changed

Each line is a decision that would plausibly have gone the other way.

1. **Accessibility is priority 1, not a later pass.** The skill's rule table puts
   contrast, alt text, keyboard navigation and focus appearance above style. That
   ordering is why the axe run happened *before* the visual critique in pass 2,
   which is how the `nested-interactive` defect and three contrast failures were
   found before more layout work was built on top of them.
2. **One type scale, not per-section sizes.** "Use consistent modular scale /
   don't use random font sizes" is the reason the homepage's five different
   section paddings (190/180/170/150/132 px) were collapsed to one scale. The
   page had no visible defect in any single screenshot; the drift only existed
   across the whole page.
3. **Reserve space rather than reflow.** "Reserve space (CLS < 0.1)" is why the
   transaction stage was given a height floor per breakpoint instead of being
   allowed to size to the active step. That trade — 107 px of reserved space for
   0.057 of cumulative shift — was made explicitly because of this rule.
4. **Kill loops on unmount and on reduced motion.** The GSAP dataset's rule for
   repeat tweens ("must be explicitly killed on unmount or they leak in SPA route
   changes") matches the observed failure in this codebase: the sculpture's
   `requestAnimationFrame` loop is cancelled on unmount and gated on
   `document.hidden`, and the marquee was removed rather than fixed.
5. **No emoji as icons; SVG only.** Already true, and the reason the `/product`
   fix used the existing arrow component rather than a character.
6. **Table handling on small screens.** "Use horizontal scroll or card layout;
   don't let a table overflow the viewport" is the direct cause of the `/product`
   phone rail becoming a tab bar rather than a wrapping grid. The first fix
   (fixed minimum width) technically matched the letter of the rule and made the
   page worse; the rule's *intent* — a control you can operate with a thumb —
   is what the tab bar satisfies.
7. **Three.js: `antialias` only at construction, segment budgets.** Confirmed
   from the stack data and from the three 0.180 source. This is why the renderer
   is constructed once with its final attributes instead of being rebuilt, and
   why the geometry stays at box/cylinder primitives rather than imported meshes.
8. **`FogExp2` / draw-call guidance.** Read, considered, and **rejected**: the
   scene's camera far plane is 100 units and it draws eleven meshes. Adding fog
   for implicit culling would be cargo cult at this size. Recorded because a
   skill being read and not applied is a legitimate outcome.

## What changed without a skill

Honest separation: these were design decisions made from rendering and
critique, not from a skill pack.

- The reduction map (which sections merge, which are removed).
- `/reliability`'s register composition, `/about`'s numbered columns,
  `/whats-new`'s counted schema line.
- The identity adoption, and choosing the typeset wordmark in the header against
  the drawn lockup in the footer.
- The decision that the static sculpture must be a captured poster rather than a
  drawn diagram — found by rendering with WebGL off, not by any guideline.
- The em-dash exception, kept deliberately.

## Skills that were not available

No dedicated typography, motion-design, SVG or visual-regression skill pack was
installed, and none was downloaded. Where the brief asked for those disciplines,
the work was done with the repo's own design system, measured font contracts and
a Playwright pixel-diff instead. That is a limitation of this milestone, not a
substitution that produces the same result.
