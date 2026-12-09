# Sornio identity — W12.3 exploration (provisional)

**Status: provisional. Not founder-approved. This is now the site's working identity, which is
not the same thing as an approved one.**

W12.5 kept these masters confined to the `/w12/a` concept route while the live site drew three
rotated rounded bars in the header and served a three-bar favicon. That left two identities on one
domain: the exploration had a constructed wordmark, the shipping site had a placeholder glyph that
read as nothing in particular at 20 px. W12.6 uses the exploration as the working identity — header
symbol, footer lockup, favicon, app icon — because a placeholder that is visibly provisional is
worse than a candidate that is explicitly labelled provisional. The labelling is unchanged:
the footer still says the mark is temporary and the artwork awaits approval, and nothing here is
presented as a brand finalisation.

## What it is

- **Symbol — "folded-plane S".** Three slanted planes joined by two foreshortened folds read as an
  S made of folded sheet material. It continues the slanted-plane lineage from W12.1/W12.2 while
  dropping the propeller/fan readings that every rotor-style exploration produced.
- **Wordmark — constructed lowercase "sornio".** Drawn from geometry (monoline stroke, elliptical
  bowls, single-spine `s`, square i-dot), so it contains no font outlines and no licensing ties.
- **Lockup.** The symbol is 1.42× the x-height and sits on the baseline; the gap is 0.62× the x-height.

| File | Use |
| --- | --- |
| `symbol.svg` | Symbol, `currentColor` |
| `symbol-on-dark.svg`, `symbol-on-light.svg` | Fixed-colour symbol |
| `wordmark.svg` | Wordmark, `currentColor` |
| `lockup-horizontal*.svg` | Symbol + wordmark |
| `favicon.svg` | Small-size cut: wider fold gaps so the planes separate at 16 px |
| `app-icon.svg` | 512 px rounded tile |
| `app-icon-512.png`, `app-icon-192.png`, `app-icon-180.png` | Rasterised from the same geometry, for platforms that need PNG. See the honesty note below. |

Colours: ink `#ECE8E0`, paper `#0D0C0B`.

## Where the site uses it (W12.6)

- `src/w12/identity.js` — the path data, generated, imported by application code.
- `src/w10/chrome.jsx` — `SornioMark` (header, 21 px) and `SornioLockup` (footer). Neither redraws
  the geometry; both import it.
- `index.html` — `<link rel="icon">` points at `favicon.svg`.

## The PNGs are renders, not masters

`app-icon-*.png` were rasterised by rendering `app-icon.svg` in Chromium and exporting at 512, then
downsampling with Lanczos. That is honest but imperfect: the PNGs are not re-derived from the
parametric script, so if you change a parameter in `generate-w12-3-identity.py`, the SVGs update and
the PNGs go stale. Re-render them (the script prints the shape; the raster step is manual) or add a
render step to the script before treating this set as a complete asset pipeline. They are included
because a favicon/manifest set with no PNG is not usable, not because the pipeline is finished.

## Editing

All assets are generated from one parametric script; edit the parameters there, not the SVGs:

```sh
python3 scripts/generate-w12-3-identity.py
```

This rewrites every file in this folder (except this README) and `src/w12/identity.js`, which the
`/w12/a` header and footer import.

## Rendered checks (W12.3)

Viewed at 16/24/32/64 px and lockups at 22–96 px on dark and light. The symbol holds its S reading
at 16 px, and the i-dot is square, so it no longer reads as "í". Open questions for founder review:
the weight of the wordmark against the nav text, and whether the folds should carry a second tone in
large applications.

W12.6 additions to that review:

- The 512 px app icon was checked as rendered: the tile is `#0D0C0B` with a 3 px `#ECE8E0` hairline at
  10% opacity, and the symbol occupies 75% of the tile's inner square. At 180 px the fold gaps still
  separate; at 120 px they begin to close, so 180 px is the practical floor for this cut.
- The header still typesets the wordmark in Instrument Sans rather than drawing `wordmark.svg`. That
  is deliberate — the header's baseline has to agree with the nav text beside it, and the drawn
  wordmark has its own optical spacing. The footer carries the drawn lockup instead, which is where
  the true symbol-to-wordmark relationship is shown.
- Rendered screenshots of the header and footer at 1440 and 390 are in `artifacts/w12-6/`.
