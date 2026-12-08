# Sornio identity — W12.3 exploration (provisional)

**Status: provisional. Not founder-approved. Do not use outside the `/w12/a` concept route.**
The production brand (`public/brand/`, site header, favicon) is untouched until the founder approves a direction.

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

Colours: ink `#ECE8E0`, paper `#0D0C0B`.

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
