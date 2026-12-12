#!/usr/bin/env python3
"""
W13.2 — refined provisional identity (F2 Blade direction, founder-authorised
working direction; NOT permanent approval).

    python3 scripts/generate-w13-2-identity.py

Outputs to public/brand/w13-2/:
  F2-original/  the W13.1 F2 Blade, re-exported at identical conditions
                (the comparison control — preserved byte-for-byte in
                public/brand/w13-1/F2-blade/ and re-rendered here)
  F2-refined/   the refined F2: sharper tip junction (cut 7.0 -> 6.4,
                tip raised to y 3.9), fuller foot (base widened), slightly
                tighter sweep bulge — demonstrated at 320px and 16px
  wordmark/     the refined sornio wordmark: the r-arm terminal cut at 45 deg
                (the system's cut angle, opening the rn pair optically),
                rn spacing recalibrated for the cut (1.2 -> 1.35)
  + review.html (built separately) and directions.json

All geometry imports the W13.1 toolchain so the refinement delta is exactly
the recorded changes; W13.1's generator and outputs remain untouched (its
reproducibility contract still holds). NOT founder-approved as a permanent
identity. Deterministic: same input, same bytes.
"""
import importlib.util
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('SORNIO_OUT_DIR') or os.path.join(ROOT, 'public', 'brand', 'w13-2')

spec = importlib.util.spec_from_file_location(
    'w131', os.path.join(ROOT, 'scripts', 'generate-w13-1-identity.py'))
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)

qbez, poly, cw, rect, arc_band = g.qbez, g.poly, g.cw, g.rect, g.arc_band
K, SX, SO, OV = g.K, g.SX, g.SO, g.OV
svg, write_dir = g.svg, g.write_dir
X_OVR = SO+OV


# --------------------------------------------------------------- refined F2 --
def fin_blade_refined():
    """T3-combined: sharper tip junction + fuller foot + tighter bulge."""
    footA, footB = (9.2, 42.6), (15.8, 42.8)
    tipA = (9.2+K*(42.6-3.9), 3.9)      # left edge at the exact fold slant
    tipB = (tipA[0]+6.4, tipA[1]+6.4)   # the 45-degree cut
    body = ([footA, tipA, tipB]
            + qbez(tipB, (41.6, 21.0), (33.4, 38.2))
            + qbez((33.4, 38.2), (27.2, 43.2), footB))
    return poly(cw(body)), body


# --------------------------------------------------------- refined wordmark --
# W13.2 delta against the W13.1 wordmark:
#   * the r-arm terminal is cut at 45 degrees — the system's cut angle (the
#     s-terminals and every mark tip already carry it). The flat terminal used
#     to face the n stem squarely across 'rn'; the diagonal opens the pair
#     optically and ties the wordmark to the symbol's geometry.
#   * 'rn' 1.2 -> 1.35: the cut removes the flat corner, so the pair needs a
#     touch more air to match the surrounding rhythm at display size.
#   * everything else is inherited unchanged (bowls, stems, overshoot,
#     fold-dot, sidebearings) — no decorative alterations.
SPACING2 = dict(g.SPACING, rn=1.35)


def _l_r2(x, W=12.6, R=6.5):
    cy = -X_OVR+R
    y0 = cy-R
    arm = rect(x+R, y0, x+W-2.1, y0+SX)
    cut = poly(cw([(x+W-2.1, y0), (x+W, y0), (x+W-2.1, y0+SX), (x+W-2.1, y0+SX)]))
    cut = poly(cw([(x+W-2.1, y0), (x+W, y0), (x+W, y0+SX-2.1), (x+W-2.1, y0+SX)]))
    return (rect(x, cy, x+SX, 0)
            + arc_band(x+R, cy, R, R, SX, SX, 180, 90)
            + arm+cut), W


def wordmark2():
    parts, x = [], 0.0
    seq = ((g._l_s, 'so'), (g._l_o, 'or'), (_l_r2, 'rn'), (g._l_n, 'ni'), (g._l_i, 'io'), (g._l_o, None))
    for fn, key in seq:
        p, w = fn(x)
        parts += p
        x += w+(SPACING2[key] if key else 0)
    return "".join(parts), x


def main():
    os.makedirs(OUT, exist_ok=True)
    catalog = {'pass': 'W13.2', 'note': 'provisional working direction — not permanent approval',
               'delta': {'F2': 'tip cut 7.0->6.4, tip y 4.8->3.9, foot 10.2/15.2->9.2/15.8, bulge 42.2->41.6',
                         'wordmark': 'r-arm terminal cut at 45deg; rn 1.2->1.35'},
               'candidates': []}

    # control for this round: the W13.1 F2 geometry, untouched
    g.OUT = OUT  # write_dir must target this pass's output, not W13.1's
    write_dir('F2-original', g.fin_blade(), (3.2, 43.6), g.wordmark()[0], g.wordmark()[1],
              'Sornio F2 Blade original (W13.1) — comparison control, provisional material')
    catalog['candidates'].append({'dir': 'F2-original', 'label': 'F2 Blade original (W13.1 control)'})

    wm, ww = wordmark2()
    # [0]: fin_blade_refined returns (path element, boundary points) — the
    # writer needs the element only (embedding the tuple was a defect).
    write_dir('F2-refined', fin_blade_refined()[0], (3.2, 43.8), wm, ww,
              'Sornio F2 Blade refined (W13.2) — provisional working direction, not permanent approval')
    catalog['candidates'].append({'dir': 'F2-refined', 'label': 'F2 Blade refined (W13.2 working direction)'})

    # App icons must be self-contained: an OS launcher never resolves
    # currentColor, so the refined app-icon blade is baked in INK over the
    # paper tile. (F2-original keeps the W13.1 output byte-faithful; the
    # favicon stays currentColor, matching the live production convention.)
    for size in (512, 180):
        p = os.path.join(OUT, 'F2-refined', f'app-icon-{size}.svg')
        with open(p) as fh:
            s = fh.read()
        s = s.replace('<g fill="currentColor">', '<g fill="#ECE8E0">', 1)
        with open(p, 'w') as fh:
            fh.write(s)

    # the wordmark on its own, refined
    d = os.path.join(OUT, 'wordmark')
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, 'wordmark.svg'), 'w') as fh:
        fh.write(svg(f'0 0 {g.f(ww)} 28', f'<g transform="translate(0 24)">{wm}</g>',
                     'Sornio refined wordmark (W13.2) — provisional'))
    catalog['candidates'].append({'dir': 'wordmark', 'label': 'refined wordmark'})

    # ---- generated identity module for the reversible website preview ----
    # Same construction as the lockup in write_dir, so the site chrome and the
    # masters cannot drift: symbol top at the fold-dot top (y = -27.5), foot on
    # the baseline, gap 0.30 * mark height. This file is imported by
    # src/brand/identity.js; it is generated, never hand-edited.
    sym_r, sym_pts = fin_blade_refined()
    sy0, sy1 = 3.2, 43.8
    xs = [p[0] for p in sym_pts]
    ys = [p[1] for p in sym_pts]
    sym_vb = f'{g.f(min(xs)-0.4)} {g.f(min(ys)-0.4)} {g.f(max(xs)-min(xs)+0.8)} {g.f(max(ys)-min(ys)+0.8)}'
    wm_h, scale = 27.5, 27.5/(43.8-3.2)
    sym_w = 48*scale
    gap = 0.30*27.5
    lw = sym_w+gap+ww
    mod_js = f'''// Generated by scripts/generate-w13-2-identity.py — do not edit by hand.
// Provisional F2 Blade refined identity geometry (W13.2 working direction).
// NOT permanent approval. See src/brand/identity.js for the profile switch.
export const SYMBOL_PATH = "{sym_r.replace('<path d="', '').replace('"/>', '')}";
export const SYMBOL_VIEWBOX = "{sym_vb}";
export const WORDMARK_PATH = "{wm.replace('<path d="', '').replace('"/>', '')}";
export const WORDMARK_VIEWBOX = "0 {g.f(-29.0)} {g.f(ww)} 34";
export const LOCKUP_VIEWBOX = "{g.f(-1)} -31 {g.f(lw+2)} 37";
export const LOCKUP_SYMBOL_TRANSFORM = "translate(0 {g.f(-wm_h)}) scale({scale:.4f}) translate(0 {g.f(-sy0)})";
export const LOCKUP_WORDMARK_TRANSFORM = "translate({g.f(sym_w+gap)} 0)";
'''
    os.makedirs(os.path.join(ROOT, 'src', 'brand'), exist_ok=True)
    with open(os.path.join(ROOT, 'src', 'brand', 'identityF2.generated.js'), 'w') as fh:
        fh.write(mod_js)
    catalog['generatedModule'] = 'src/brand/identityF2.generated.js'

    with open(os.path.join(OUT, 'directions.json'), 'w') as fh:
        json.dump(catalog, fh, indent=2)
        fh.write('\n')
    print(f'wrote {OUT}')


if __name__ == '__main__':
    main()
