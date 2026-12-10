# Identity refinement — W12.8

Supersedes §7-9 of `W12-7-IDENTITY.md`, which is kept for the record because it
documented a ceiling this pass removed. Everything else in that document — what
the mark is, the fifteen masters, the pipeline diagram, the raster guard, where
the site uses it — is unchanged and still true.

**Status: still provisional, still not founder-approved.** Nothing here changes
that, and the site still says the mark is temporary.

---

## 1. What was wrong

W12.7 wrote the defect down honestly and then worked around it:

> Two construction defects in the drawn wordmark are visible above roughly
> 64 px: a spur at the `r` terminal, and a notch where the `s` band arc closes.
> […] the drawn wordmark is not used above 64 px anywhere.

At 1180 px the defects were worse than that description: the `s` terminal was a
blunt vertical cut that stepped visibly against the counter, the `r` shoulder
ended in a sharp spur pointing *away* from the stem, and `n`'s shoulder left a
small notch at its junction with the stem. `o` and `i` were fine.

W12.7 also recorded three hand-built redraws that all came out worse, and
abandoned the redraw. That conclusion was right about those redraws and wrong
about the cause.

## 2. The cause

`arc_band()` cuts an elliptical band on a **radial** face: the outer and inner
arcs both stop at the same angle, and a straight line joins those two points.
On a circle that line *is* a butt cap — perpendicular to the path, the way a
monoline stroke should end. On an ellipse it is oblique to the stroke, and
because the band is only about 3.2 units thick, the end collapses to a needle.

That single fact produces all three defects:

| Fault | Why |
| --- | --- |
| `r` spur | the shoulder was cut part-way round an ellipse, so the face was nearly tangent to the outer curve and the arm tapered to a point |
| `n` notch | the arch was elliptical while the stems are vertical, so the band's end faces only met the stems' edges at one angle |
| `s` terminals | two tall ellipses cut radially, leaving steps against both counters |

## 3. The fixes

Each is a construction rule, not a coordinate tweak.

**`n` — circular arch.** `r = W/2`, so at every angle the band's end faces land
exactly on the stems' own edges (`x … x+S` and `x+W-S … x+W`), and the join is a
true tangent. The stems now also stop at the arch's tangent point (`cy`) instead
of running to x-height, which closes the notch from the other side.

**`r` — quarter annulus plus a bar.** Stopping the ellipse at its apex gives a
horizontal, full-thickness face; a horizontal bar then closes the arm with a
square terminal. That replaces the radial wedge.

**`s` — offset spine.** The two arc bands were replaced by `_spine()` (sample an
elliptical spine with tangents) and `_ribbon()` (offset it by ±S/2 along the
normal). Both ends are therefore cut exactly perpendicular to the path at any
curvature. Terminal angles are 48° and −134°, so both cuts sit near 45° to the
horizontal — the optical convention for a monoline `s`, and what stops an end
reading as either a needle or a curl.

Two attempts on the way were rejected and removed rather than shipped:

- cutting the `s` at 270°/90° made it read as a **5**;
- cutting it on constant-`y` (horizontal) faces made the terminals curl.

Both were rendered and looked at, which is the only reason they are not in the
master.

## 4. What this unlocks, and what it does not

The **64 px ceiling is lifted.** The mark reads at 1180 px. The site itself still
sets it at 19 px in header and footer, because that is the right optical size for
a header — not because of a defect.

The **founder decisions did not change.** W12.7 §9 listed five things approval
needs: a direction decision on the folded-plane symbol, a wordmark decision, the
second-tone question in the folds, a clearance check against existing marks in
the class, and written approval. All five are still open. Fixing a spur does not
answer any of them.

## 5. Reproducing the inspection

The W12.7 defects were found by blowing the SVG up to 1180 px by hand, with a
throwaway harness, and reading the result. That is not repeatable, so it is now a
script:

```sh
npm run wordmark:specimen                  # artifacts/w12-8/wordmark-specimen.png
npm run wordmark:specimen -- --before b3d2fb1   # the same specimen from any commit
```

It writes the master at 1180 px, plus canvas-downsampled 18 / 20 / 24 / 28 / 32 /
48 / 64 px rows — the sizes the site actually sets — so a defect that only appears
at 20 px is visible next to the defect-free large version. `--before <rev>` reads
the master out of git, so every geometry change can carry its own before/after.

- `artifacts/w12-8/wordmark-specimen.png` — after
- `artifacts/w12-8/wordmark-specimen-before.png` — `b3d2fb1`, the W12.7 head
- `artifacts/w12-8/wordmark-{18,20,24,28,32,48,64}px.png` — rasterised downscales

Read side by side, the `r` spur and the `s` steps are obvious in the "before"
row and absent in the "after" row; the small sizes are unchanged in weight and
spacing, which was the risk of touching the geometry at all.

## 6. Guards, and what they cover

| Guard | What it proves | Status |
| --- | --- | --- |
| `npm run identity` | masters → `src/w12/identity.js` → PNG derivatives, in one command | pass |
| `npm run identity:check` | the five committed PNGs still match the masters | pass, unchanged bytes |
| `tests/w12-5.spec.js` › "rasterised identity assets still match their masters" | the same check inside the suite, so a stale icon cannot merge | pass |
| `npm run wordmark:specimen` | the mark rendered at display size and at every size it is set at | new |
| cross-browser spec › "the identity renders as vector and keeps its aspect ratio" | Firefox and WebKit draw it, with a real box | pass on Chromium, Firefox, WebKit |

The symbol, app icons and favicons were **not touched** — the fixes are confined
to `L_s`, `L_n` and `L_r` plus the two new helpers. `identity:check` reporting
unchanged PNG hashes is the evidence for that claim, not an assertion.

## 7. Still open

1. **Direction.** Folded-plane S, or a redraw. Unchanged from W12.7.
2. **Second tone in the folds** at large applications. Unchanged.
3. **Clearance.** Not performed and not performable here.
4. **Approval.** On approval, the footer sentence and the `/about` paragraph come
   down in the same commit.

The header and footer renders in `artifacts/w12-7/before-after/` still show the
mark in place; the W12.8 specimen supersedes them only for judging the
letterforms.
