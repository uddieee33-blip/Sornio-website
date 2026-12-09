# Identity presentation — W12.7

**Status: provisional. Not founder-approved.** This document presents the
candidate and the pipeline that produces it. It is not a claim that the mark is
final, and nothing on the site says it is.

The site's own words, unchanged: the footer reads *"Temporary brand mark shown
while final identity artwork awaits approval."* and `/about` carries the same
statement in prose.

---

## 1. What the mark is

- **Symbol — "folded-plane S".** Three slanted planes joined by two
  foreshortened folds. It continues the slanted-plane lineage from W12.1/W12.2
  and drops the propeller/fan readings that earlier rotor-style explorations
  produced.
- **Wordmark — constructed lowercase "sornio".** Drawn from geometry: a monoline
  stroke, elliptical bowls, a single-spine `s`, a square i-dot. No font outlines,
  so no licensing ties.
- **Lockup.** Symbol at 1.42× the x-height, on the baseline, gap 0.62× the
  x-height.

Colours: ink `#ECE8E0`, paper `#0D0C0B`, champagne accent `#C3A97C` where the
site tints it.

## 2. The master files

`public/brand/w12-3/` — fifteen SVGs, all generated, none hand-edited.

| Family | Files | Use |
| --- | --- | --- |
| Symbol | `symbol.svg`, `symbol-on-dark.svg`, `symbol-on-light.svg` | `currentColor`, fixed dark, fixed light |
| Optical sizes | `symbol-small.svg`, `favicon.svg` | wider fold gaps for 16–20 px |
| Monochrome | `symbol-mono-black.svg`, `symbol-mono-white.svg` | one-colour reproduction |
| Wordmark | `wordmark.svg` | the drawn letterforms |
| Horizontal lockup | `lockup-horizontal.svg`, `-on-dark`, `-on-light` | default pairing |
| Vertical lockup | `lockup-vertical.svg`, `-on-dark`, `-on-light` | square and portrait placements |
| App | `app-icon.svg` | 512 px rounded tile |

Plus `identity-spec.json` and five generated PNGs (`app-icon-512/192/180`,
`favicon-32/16`).

Every file is produced by `scripts/generate-w12-3-identity.py`, which also writes
`src/w12/identity.js` — the path data that application code imports. No component
redraws the geometry; `SornioMark` and `SornioLockup` consume it.

## 3. The pipeline

```sh
npm run identity        # vector masters → identity.js → PNG derivatives
npm run identity:check  # verify the PNGs still match the masters
```

```
generate-w12-3-identity.py ──► *.svg + identity-spec.json + src/w12/identity.js
                                          │
                                          ▼
                        rasterise-identity.mjs (browser, 4×) ──► *.png
                                          │
                                    Lanczos downsample
```

**Why a browser rasteriser.** PIL cannot read SVG. The PNGs are rendered in a
real engine at 4× and downsampled with a proper filter, because a 16 px favicon
drawn directly at 16 px loses the fold gaps entirely — the mark becomes a
smudge. The 4×/Lanczos step is the whole reason the 16 px version reads.

**Why a spec file.** `identity-spec.json` is the only place that decides how much
of a 512 px tile the symbol occupies, which ground and ink each raster uses, and
which master each size derives from. The rasteriser reads it and never
re-derives geometry, so changing the tile proportion is one edit in one file.

**Why `--check`.** A generated asset has one characteristic failure: it goes
stale. Someone edits the geometry, rebuilds, and the committed PNG still shows
the old mark. `identity:check` compares sha256 prefixes and exits non-zero on a
mismatch. It runs inside the test suite, so a stale icon cannot merge.

## 4. Where the site uses it

| Placement | Element | Size |
| --- | --- | --- |
| Header, every route | `SornioLockup` in `--lp-teal` champagne | 19 px high |
| Footer, every route | `SornioLockup` | 19 px high |
| Browser tab | `favicon.svg`, `favicon-32.png`, `favicon-16.png` | 16–32 px |
| iOS home screen | `app-icon-180.png` | 180 px |
| App tile | `app-icon-512.png` | 512 px |
| `/w12/a` concept route | symbol at display scale | as composed |

## 5. Small-scale cuts, and why they are not separate logos

The standard symbol's fold gaps close below about 20 px. Two optical sizes exist:

- `symbol-small.svg` — same construction, wider gaps, longer hairline folds.
  Used for the 16 px favicon.
- `favicon.svg` — a further cut for the tab bar.

All three come from the same parametric function; the only differences are the
gap and fold parameters. They are optical sizes of one mark.

## 6. What changed this pass

**The header adopted the drawn lockup.** Through W12.6 the header typeset
"sornio" in Instrument Sans while the footer drew `lockup-horizontal.svg` — two
different wordmarks on every page of the site. The header reason given in W12.6
was that the header baseline has to agree with the nav text; measured, that is
not a constraint at 19 px. One wordmark now, everywhere.

**Raster derivatives are generated, not hand-made.** W12.6's PNGs were hand
renders. They are now produced from the masters by a script with a byte-compare
guard.

**The wordmark's ceiling is now written down.** See §8.

## 7. Where it was checked

- 16 / 24 / 32 / 48 / 64 px as a symbol; 19 / 22 / 32 / 64 px in lockups.
- Header and footer at 1440 and 390: `artifacts/w12-6/` (W12.6) and
  `artifacts/w12-7/before-after/header-{1440,390}-{before,after}.png` (W12.7).
- App icon at 512, 192, 180: the fold gaps still separate at 180; they begin to
  close around 120, which is the practical floor for the app-icon cut.
- Every route at every width where the lockup appears: the 72 frames in
  `artifacts/w12-7/renders/`.

## 8. Honest defects

Two construction defects in the drawn wordmark are visible **above roughly
64 px**:

1. A spur at the `r` terminal, where the stem and the shoulder meet.
2. A notch where the `s` band arc closes on itself.

Both are invisible at the sizes the site uses (19–64 px) and both are real. Three
hand-built monoline redraws were attempted this pass — round caps, corrected
arcs, tuned letterfit — and **all three were worse than the shipped master at
both small and large sizes**, with inconsistent stroke weights and worse
spacing. The redraw was abandoned rather than shipped as a regression.

The consequence is a rule, not a fix: **the drawn wordmark is not used above
64 px anywhere.** A display-size lockup would require a redraw and a fresh
review. That is a founder decision, not an engineering one.

## 9. What founder approval would require

Not a checklist the site can complete on its own:

1. A decision that the folded-plane S is the direction (vs. a redraw).
2. A decision on the wordmark: keep the constructed master at small sizes only,
   or commission a display cut.
3. A decision on the second tone in the folds at large applications, which is an
   open question from W12.3 and is still open.
4. A clearance check on the mark against existing marks in the same class — not
   performed here and not performable here.
5. Written approval, after which the footer sentence and the `/about` paragraph
   come down in the same commit.

Until all five happen, everything above is a **provisional candidate**.
