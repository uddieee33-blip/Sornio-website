#!/usr/bin/env python3
"""
W13.1 — signature identity system. The Fin explored as Sornio's signature
symbol: three substantial variations + the control at identical conditions,
paired with the refined lowercase wordmark.

    python3 scripts/generate-w13-1-identity.py

Outputs to public/brand/w13-1/:
  control/      the shipped W12.3 identity, re-exported at identical conditions
  F1-swept/     "Swept"   — the organic sweep, cut tip (the W13-B silhouette,
                re-proportioned taller and more asymmetric after critique)
  F2-blade/     "Blade"   — engineered tension: one straight edge at the exact
                fold slant, one sweep, one long 45-degree cut
  F3-fold-fin/  "Fold Fin"— the swept fin whose trailing edge is split by the
                fold: one generous V-notch at the cut angle
  + review.html / applications.html / integration.html (built separately)

Every candidate: symbol, wordmark, horizontal + stacked lockups, light/dark/
mono, favicon and app-icon studies (15 SVGs each). All geometry, no font
outlines. Identical scales, identical conditions. NOT founder-approved.

Angular DNA of the system (documented on the board):
  45 deg  — the cut angle (s-terminals and every mark's cut tip)
  k=0.36  — the fold slant (~19.8 deg, the sculpture's plane fold)
Wordmark: x-height 20, stem 3.6, round overshoot 0.35, condensed o-rings
(rx 9.7), the fold-dot i. The toolchain is self-contained so the output is
byte-reproducible (scripts/validate-w13-1-identity.py re-runs and diffs).
"""
import importlib.util
import json
import math
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'brand', 'w13-1')

INK, PAPER = '#ECE8E0', '#0D0C0B'
K = 0.36            # fold slant


# ---------------------------------------------------------------- geometry --
def f(v):
    s = f'{v:.2f}'.rstrip('0').rstrip('.')
    return '0' if s == '-0' else s


def area(p):
    return sum(p[i][0]*p[(i+1) % len(p)][1] - p[(i+1) % len(p)][0]*p[i][1] for i in range(len(p)))/2


def cw(p):
    return p if area(p) < 0 else p[::-1]


def poly(p):
    return f'<path d="M{f(p[0][0])} {f(p[0][1])}' + ''.join(f'L{f(x)} {f(y)}' for x, y in p[1:]) + 'Z"/>'


def _pt(cx, cy, rx, ry, a):
    r = math.radians(a)
    return cx+rx*math.cos(r), cy+ry*math.sin(r)


def arc_band(cx, cy, rxo, ryo, tx, ty, a0, a1):
    n = max(4, int(abs(a1-a0)/4))
    outer = [_pt(cx, cy, rxo, ryo, a0+(a1-a0)*i/n) for i in range(n+1)]
    inner = [_pt(cx, cy, rxo-tx, ryo-ty, a1+(a0-a1)*i/n) for i in range(n+1)]
    return poly(cw(outer+inner))


def ring(cx, cy, rxo, ryo, tx, ty):
    return arc_band(cx, cy, rxo, ryo, tx, ty, 0, 360)


def rect(x0, y0, x1, y1):
    return poly(cw([(x0, y0), (x1, y0), (x1, y1), (x0, y1)]))


def _spine(cx, cy, rx, ry, a0, a1, step=5.0):
    n = max(2, int(abs(a0-a1)/step + 0.5))
    pts = []
    for i in range(n+1):
        a = math.radians(a0+(a1-a0)*i/n)
        dx, dy = -rx*math.sin(a), -ry*math.cos(a)
        d = math.hypot(dx, dy)
        pts.append((cx+rx*math.cos(a), cy+ry*math.sin(a), dx/d, dy/d))
    return pts


def _ribbon(pts, w):
    left, right, hw = [], [], w/2
    for px, py, tx, ty in pts:
        nx, ny = -ty, tx
        left.append((px+nx*hw, py+ny*hw))
        right.append((px-nx*hw, py-ny*hw))
    return left+right[::-1]


def qbez(p0, p1, p2, n=26):
    return [((1-t)**2*p0[0] + 2*(1-t)*t*p1[0] + t**2*p2[0],
             (1-t)**2*p0[1] + 2*(1-t)*t*p1[1] + t**2*p2[1])
            for t in (i/n for i in range(n+1))]


# ------------------------------------------------------------- letterforms --
# W13 construction, evaluated and kept: monoline x-height 20, stem 3.6,
# overshoot 0.35, o-rings condensed to rx 9.7 (6% over the control) with
# optical stroke asymmetry (heavier verticals), s-terminals cut at 45 deg.
# W13.1 refinements after critique:
#   * 'rn' tightened-again pair 1.5 -> 1.2: the r-arm overhangs the shoulder,
#     and at 1.5 the pair still read airy against 'ni' at display size.
#   * 'io' 3.0 -> 2.8 with the fold-dot overhang accounted optically.
#   * the fold-dot gains 4% weight (d = S*1.16) and sits closer to the stem
#     (gap 3.5) — at small sizes the W13 dot drifted away from its letter.
SX, SO, OV = 3.6, 20.0, 0.35


def _l_s(x, at=36, ab=-144, S=SX, X=SO):
    rx = 6.95
    ry = (X+2*OV+S)/4
    rxs, rys = rx-S/2, ry-S/2
    c1, c2 = -X-OV+ry, -X-OV+2*ry-S+ry
    pts = _spine(x+rx, c1, rxs, rys, at, 270) + \
        _spine(x+rx, c2, rxs, rys, 90, ab)
    return poly(cw(_ribbon(pts, S))), 2*rx


def _l_o(x, rx=9.7):
    ry = 10+OV
    return ring(x+rx, -10, rx, ry, SX*1.02, SX*0.9), 2*rx


def _l_n(x, W=18.0):
    r = W/2
    cy = -X_OVR+r
    return rect(x, cy, x+SX, 0)+rect(x+W-SX, cy, x+W, 0)+arc_band(x+r, cy, r, r, SX, SX, 180, 0), W


def _l_r(x, W=12.6, R=6.5):
    cy = -X_OVR+R
    y0 = cy-R
    return (rect(x, cy, x+SX, 0)
            + arc_band(x+R, cy, R, R, SX, SX, 180, 90)
            + rect(x+R, y0, x+W, y0+SX)), W


def _l_i(x, S=SX):
    d = S*1.16
    body = rect(x, -SO, x+S, 0)
    dx = K*d
    dot = poly(cw([(x+S/2-d/2+dx*0.5, -SO-3.5-d), (x+S/2+d/2+dx*0.5, -SO-3.5-d),
                   (x+S/2+d/2-dx*0.5, -SO-3.5), (x+S/2-d/2-dx*0.5, -SO-3.5)]))
    return body+dot, S


X_OVR = SO+OV

SPACING = {'so': 2.7, 'or': 3.0, 'rn': 1.2, 'ni': 3.6, 'io': 2.8}


def wordmark():
    parts, x = [], 0.0
    for fn, key in ((_l_s, 'so'), (_l_o, 'or'), (_l_r, 'rn'), (_l_n, 'ni'), (_l_i, 'io'), (_l_o, None)):
        p, w = fn(x)
        parts += p
        x += w+(SPACING[key] if key else 0)
    return "".join(parts), x


# ----------------------------------------------------------------- symbols --
# F1 "Swept" — the W13-B silhouette re-proportioned after critique: the mass
# rises (bottom 43 -> 42.2), the foot narrows (7 -> 9.6), the cut tip grows
# (~8 -> ~10.5 units) and the sweep tightens on the right (43 -> 41.4). The
# form now reads as a rising fin rather than a resting pebble, without losing
# the single-solid robustness that won the favicon test.
def fin_swept():
    tipA, tipB = (21.2, 3.6), (29.8, 12.2)         # the 45-degree cut
    body = (qbez(tipB, (40.2, 15.4), (36.4, 32.6))
            + qbez((36.4, 32.6), (33.2, 40.2), (19.8, 42.4))
            + qbez((19.8, 42.4), (10.8, 42.2), (7.4, 27))
            + qbez((7.4, 27), (5.6, 11.4), tipA))
    return poly(cw(body))


# F2 "Blade" — engineered tension. The left edge rises at the exact fold
# slant (dx/dy = k) from the foot to the tip; the top is one long 45-degree
# cut; the right edge is the only curve (the sweep). Where F1 is organic,
# F2 is architectural: precision on the left, motion on the right.
def fin_blade():
    footA, tipA = (10.2, 42.4), (10.2+K*37.2, 4.8)   # left edge at fold slant
    tipB = (tipA[0]+7.0, tipA[1]+7.0)                # the 45-degree cut
    body = ([footA, tipA, tipB]
            + qbez(tipB, (42.2, 21.2), (33.4, 38.2))
            + qbez((33.4, 38.2), (27.2, 43.2), (15.2, 42.6)))
    return poly(cw(body))


# F3 "Fold Fin" — the swept fin whose trailing edge is split by the fold:
# one V-notch enters the foot at the cut angle, leaving two unequal tails.
# The notch mouth is generous (7.2 units = 2.4 px at favicon size) so the
# silhouette survives at 16 px; the tail lengths differ (fold asymmetry) so
# the mark never reads as a symmetric crown.
def fin_fold():
    tipA, tipB = (21.8, 3.4), (30.2, 11.8)
    notch_in = (24.2, 30.2)                         # V-notch apex at 45 deg
    notchL, notchR = (18.6, 42.6), (26.6, 42.4)     # unequal tails (fold)
    body = (qbez(tipB, (41.8, 16.6), (37.2, 31.2))
            + qbez((37.2, 31.2), (34.2, 39.6), notchR)
            + [notch_in, notchL]
            + qbez(notchL, (9.2, 43.2), (6.8, 27.2))
            + qbez((6.8, 27.2), (5.4, 11.2), tipA))
    return poly(cw(body))


# --------------------------------------------------------------- exporting --
def svg(viewbox, body, label, fill='currentColor', bg=None):
    rect_bg = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewbox}" role="img" aria-label="{label}">'
            f'<title>{label}</title>{rect_bg}<g fill="{fill}">{body}</g></svg>\n')


def load_control():
    spec = importlib.util.spec_from_file_location(
        'w123id', os.path.join(ROOT, 'scripts', 'generate-w12-3-identity.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    sym, (sy0, sy1) = mod.symbol()
    wm, ww = mod.wordmark()
    return mod, sym, sy0, sy1, wm, ww


CANDIDATES = [
    ('control', None, 'Control — the shipped folded-plane identity (W12.3)'),
    ('F1-swept', fin_swept, 'F1 Swept — the organic fin, cut tip (re-proportioned W13-B)'),
    ('F2-blade', fin_blade, 'F2 Blade — fold-slant edge + sweep + long 45-degree cut'),
    ('F3-fold-fin', fin_fold, 'F3 Fold Fin — the swept fin split by the fold notch'),
]


def write_dir(name, sym, sym_span, wm, ww, title):
    d = os.path.join(OUT, name)
    os.makedirs(d, exist_ok=True)
    sy0, sy1 = sym_span
    sh = sy1-sy0

    def write(fname, content):
        with open(os.path.join(d, fname), 'w') as fh:
            fh.write(content)

    # symbol (vertical extent centred in 48x48, min feature safe)
    body = f'<g transform="translate(0.6 {24-(sy0+sy1)/2:.2f})">{sym}</g>'
    write('symbol.svg', svg('0 0 48 48', body, f'{title} — symbol'))
    write('symbol-on-light.svg', svg('0 0 48 48', body, f'{title} — symbol on light', PAPER, '#F7F4EE'))
    write('symbol-mono-black.svg', svg('0 0 48 48', body, f'{title} — symbol monochrome black', '#111111', '#FFFFFF'))
    write('symbol-mono-white.svg', svg('0 0 48 48', body, f'{title} — symbol monochrome white', '#FFFFFF', '#111111'))

    # wordmark (x-height 20 box; total width ww)
    wvb = f'0 0 {f(ww)} 28'
    wbody = f'<g transform="translate(0 24)">{wm}</g>'
    write('wordmark.svg', svg(wvb, wbody, f'{title} — wordmark'))
    write('wordmark-on-light.svg', svg(wvb, wbody, f'{title} — wordmark on light', PAPER, '#F7F4EE'))
    write('wordmark-mono-black.svg', svg(wvb, wbody, f'{title} — wordmark monochrome black', '#111111', '#FFFFFF'))
    write('wordmark-mono-white.svg', svg(wvb, wbody, f'{title} — wordmark monochrome white', '#FFFFFF', '#111111'))

    # Lockups are composed in wordmark coordinates: baseline y = 0, x-height
    # top y = -20, fold-dot top y = -27.5. The symbol's top aligns with the
    # dot top and its foot lands on the baseline (optical, not mathematical,
    # equality — verified on the board's lockup row).
    wm_h = 27.5
    scale = wm_h/sh
    sym_w = 48*scale
    gap = 0.30*wm_h
    lw = sym_w+gap+ww
    lbody = (f'<g transform="translate(0 {-wm_h:.2f}) scale({scale:.4f})">'
             f'<g transform="translate(0 {-sy0:.2f})">{sym}</g></g>'
             f'<g transform="translate({sym_w+gap:.2f} 0)">{wm}</g>')
    lvb = f'{-1} {-31} {f(lw+2)} 37'
    write('lockup-horizontal.svg', svg(lvb, lbody, f'{title} — horizontal lockup'))
    write('lockup-horizontal-on-light.svg', svg(lvb, lbody, f'{title} — horizontal lockup on light', PAPER, '#F7F4EE'))

    # stacked lockup: symbol centred above the wordmark; the mark's foot
    # clears the dot top by 0.45 * mark height.
    sscale = 34.0/sh
    sym_s_w = 48*sscale
    swidth = max(sym_s_w, ww)
    top = -(wm_h+0.45*34.0+34.0)
    sbody = (f'<g transform="translate({(swidth-sym_s_w)/2:.2f} {top:.2f}) scale({sscale:.4f})">'
             f'<g transform="translate(0 {-sy0:.2f})">{sym}</g></g>'
             f'<g transform="translate({(swidth-ww)/2:.2f} 0)">{wm}</g>')
    svb = f'{-1} {f(top-2)} {f(swidth+2)} {f(-top+6)}'
    write('lockup-stacked.svg', svg(svb, sbody, f'{title} — stacked lockup'))
    write('lockup-stacked-on-light.svg', svg(svb, sbody, f'{title} — stacked lockup on light', PAPER, '#F7F4EE'))

    # favicon: bare mark, symbol centred in 48x48 (no tile — the tile is a
    # platform mask concern; bare holds at 16 px when the silhouette is solid).
    write('favicon.svg', svg('0 0 48 48', body, f'{title} — favicon'))

    # app icons: symbol in a graphite tile, mark filling ~62% of the tile
    # height (safe-area discipline). The tile is the icon; platform corner
    # masking is applied by the OS, not baked in.
    for size in (512, 180):
        s2 = 0.62*48/(sy1-sy0)
        ib = (f'<rect width="48" height="48" rx="{8 if size == 512 else 6}" fill="{PAPER}"/>'
              f'<g transform="translate({24-24*s2:.2f} {24-(sy0+sy1)/2*s2:.2f}) scale({s2:.4f})">{sym}</g>')
        write(f'app-icon-{size}.svg', svg('0 0 48 48', ib, f'{title} — app icon {size}'))


def main():
    os.makedirs(OUT, exist_ok=True)
    catalog = {'pass': 'W13.1', 'note': 'provisional — not founder-approved',
               'angles': {'cut': '45deg', 'foldSlant': K},
               'wordmark': {'xHeight': SO, 'stem': SX, 'overshoot': OV,
                            'spacing': SPACING, 'foldDot': {'weight': 1.16, 'gap': 3.5, 'slant': K}},
               'candidates': []}
    mod, csym, csy0, csy1, cwm, cww = load_control()
    # The W12.3/W13 generators return bare path data; this toolchain renders
    # real <path> elements. Normalise once, here.
    csym, cwm = f'<path d="{csym}"/>', f'<path d="{cwm}"/>'
    write_dir('control', csym, (csy0, csy1), cwm, cww,
              'Sornio control identity (W12.3) — provisional exploration material')
    catalog['candidates'].append({'dir': 'control', 'label': CANDIDATES[0][2]})
    for name, fn, label in CANDIDATES[1:]:
        sym = fn()
        wm, ww = wordmark()
        write_dir(name, sym, (3.2, 43.6), wm, ww,
                  f'Sornio {label} — provisional exploration material')
        catalog['candidates'].append({'dir': name, 'label': label})
    with open(os.path.join(OUT, 'directions.json'), 'w') as fh:
        json.dump(catalog, fh, indent=2)
        fh.write('\n')
    print(f'wrote {len(CANDIDATES)} candidate dirs to {OUT}')


if __name__ == '__main__':
    main()
