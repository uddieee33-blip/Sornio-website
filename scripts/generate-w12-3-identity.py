#!/usr/bin/env python3
"""
Generate the provisional W12.3 Sornio identity candidates (NOT approved).

Everything is constructed from geometry — no font outlines — so the marks are
original, editable and resolution independent. Re-run after changing a parameter:

    python3 scripts/generate-w12-3-identity.py

Outputs SVGs to public/brand/w12-3/ and the path data used by the /w12/a header
to src/w12/identity.js, so the website and the assets can never drift apart.
"""
import json, math, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'brand', 'w12-3')
INK, PAPER = '#ECE8E0', '#0D0C0B'

def f(v): return f"{v:.2f}".rstrip('0').rstrip('.')
def area(p): return sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))/2
def cw(p): return p if area(p) > 0 else p[::-1]
def ccw(p): return p[::-1] if area(p) > 0 else p
def poly(p): return "M"+"L".join(f"{f(x)} {f(y)}" for x, y in p)+"Z"

# --- Symbol: the folded-plane S -------------------------------------------
# Three slanted planes (the W12 lineage) joined by two foreshortened folds into
# one continuous ribbon. Every part sits on two shared slanted contour lines;
# hairline gaps read as fold edges. `gap` is widened for the favicon cut.
def symbol(gap=1.35, k=0.36, h=8.6, fold=4.4, width=28.5, stroke=8.6):
    ys = [0.0]
    for seg in (h, gap, fold, gap, h, gap, fold, gap, h):
        ys.append(ys[-1]+seg)
    bottom = ys[-1]
    xl = lambda y: k*(bottom-y)
    xr = lambda y: xl(y)+width
    band = lambda y0, y1, a, b: [(a(y0), y0), (b(y0), y0), (b(y1), y1), (a(y1), y1)]
    parts = [band(ys[0], ys[1], xl, xr),
             band(ys[2], ys[3], xl, lambda y: xl(y)+stroke),
             band(ys[4], ys[5], xl, xr),
             band(ys[6], ys[7], lambda y: xr(y)-stroke, xr),
             band(ys[8], ys[9], xl, xr)]
    xs = [x for p in parts for x, _ in p]; yy = [y for p in parts for _, y in p]
    dx = 24-(min(xs)+max(xs))/2; dy = 24-(min(yy)+max(yy))/2
    parts = [[(x+dx, y+dy) for x, y in p] for p in parts]
    return "".join(poly(cw(p)) for p in parts), (min(yy)+dy, max(yy)+dy)

# --- Wordmark: constructed lowercase --------------------------------------
S, X, OV = 3.6, 20.0, 0.35          # stem, x-height, round overshoot

# Shapes are emitted as true SVG arcs, all wound clockwise (holes counter-
# clockwise) so overlapping parts union cleanly under the nonzero fill rule.
def _pt(cx, cy, rx, ry, a):
    return cx+rx*math.cos(math.radians(a)), cy-ry*math.sin(math.radians(a))
def arc_band(cx, cy, rxo, ryo, tx, ty, a0, a1):
    hi, lo = max(a0, a1), min(a0, a1)          # clockwise on screen = decreasing angle
    large = 1 if hi-lo > 180 else 0
    rxi, ryi = rxo-tx, ryo-ty
    o0, o1 = _pt(cx, cy, rxo, ryo, hi), _pt(cx, cy, rxo, ryo, lo)
    i1, i0 = _pt(cx, cy, rxi, ryi, lo), _pt(cx, cy, rxi, ryi, hi)
    return [f"M{f(o0[0])} {f(o0[1])}A{f(rxo)} {f(ryo)} 0 {large} 1 {f(o1[0])} {f(o1[1])}"
            f"L{f(i1[0])} {f(i1[1])}A{f(rxi)} {f(ryi)} 0 {large} 0 {f(i0[0])} {f(i0[1])}Z"]
def ring(cx, cy, rxo, ryo, tx, ty):
    rxi, ryi = rxo-tx, ryo-ty
    return [f"M{f(cx+rxo)} {f(cy)}A{f(rxo)} {f(ryo)} 0 1 1 {f(cx-rxo)} {f(cy)}A{f(rxo)} {f(ryo)} 0 1 1 {f(cx+rxo)} {f(cy)}Z"
            f"M{f(cx+rxi)} {f(cy)}A{f(rxi)} {f(ryi)} 0 1 0 {f(cx-rxi)} {f(cy)}A{f(rxi)} {f(ryi)} 0 1 0 {f(cx+rxi)} {f(cy)}Z"]
def rect(x0, y0, x1, y1): return [poly(cw([(x0, y0), (x1, y0), (x1, y1), (x0, y1)]))]

def _spine(cx, cy, rx, ry, a0, a1, step=5.0):
    """Sample an elliptical spine clockwise, carrying a forward tangent at each point."""
    n = max(2, int(abs(a0-a1)/step + 0.5)); pts = []
    for i in range(n+1):
        a = math.radians(a0+(a1-a0)*i/n)
        dx, dy = -rx*math.sin(a), -ry*math.cos(a)
        d = math.hypot(dx, dy)
        pts.append((cx+rx*math.cos(a), cy-ry*math.sin(a), dx/d, dy/d))
    return pts

def _ribbon(pts, w):
    """Offset a sampled spine by +-w/2 along its normal -> one closed outline.
    Both ends are therefore cut exactly perpendicular to the path, at any
    curvature: a true butt cap. arc_band cannot do this on an ellipse (its cut is
    radial, which twists the face into a needle) and a horizontal cut curls the
    terminal; offsetting the spine is the construction that stays correct."""
    left, right, hw = [], [], w/2
    for px, py, tx, ty in pts:
        nx, ny = -ty, tx
        left.append((px+nx*hw, py+ny*hw)); right.append((px-nx*hw, py-ny*hw))
    return left+right[::-1]

def L_s(x, at=36, ab=-144):
    # One spine through both loops. Terminal angles are chosen so the cuts sit at
    # roughly 45 deg to the horizontal on both ends - the optical convention for
    # a monoline s, and what stops the ends reading as either a needle or a curl.
    rx = 6.95; ry = (X+2*OV+S)/4
    rxs, rys = rx-S/2, ry-S/2
    c1, c2 = -X-OV+ry, -X-OV+2*ry-S+ry
    pts = _spine(x+rx, c1, rxs, rys, at, 270)+_spine(x+rx, c2, rxs, rys, 90, ab)
    return poly(cw(_ribbon(pts, S))), 2*rx
def L_o(x):
    rx, ry = 10.35, 10+OV
    return ring(x+rx, -10, rx, ry, S*1.02, S*0.9), 2*rx
def L_n(x, W=18.0):
    # Circular, not elliptical, arch: at rx == ry == W/2 the band's end faces land
    # exactly on the stems' own edges (x .. x+S and x+W-S .. x+W) at every angle,
    # so the stem-to-arch junction is a true tangent join with no notch.
    r = W/2; cy = -X-OV+r
    return rect(x, cy, x+S, 0)+rect(x+W-S, cy, x+W, 0)+arc_band(x+r, cy, r, r, S, S, 180, 0), W
def L_r(x, W=12.6, R=6.5):
    # The arm is a quarter annulus plus a horizontal bar, not an arc cut part-way
    # down. Cutting an ellipse before its apex leaves a radial face that is nearly
    # tangent to the outer curve, and the thin wedge that results reads as a spur
    # pointing away from the stem. Stopping at the apex (90 deg) puts a horizontal,
    # full-thickness face there, and the bar closes the arm with a square terminal.
    cy = -X-OV+R; y0 = cy-R
    return (rect(x, cy, x+S, 0)
            + arc_band(x+R, cy, R, R, S, S, 180, 90)
            + rect(x+R, y0, x+W, y0+S)), W
def L_i(x):
    d = S*1.12
    return rect(x, -X, x+S, 0)+rect(x+S/2-d/2, -X-4.1-d, x+S/2+d/2, -X-4.1), S

SPACING = {'so': 2.7, 'or': 3.0, 'rn': 1.5, 'ni': 3.6, 'io': 3.0}   # optical sidebearings
def wordmark():
    parts, x = [], 0.0
    for fn, key in ((L_s, 'so'), (L_o, 'or'), (L_r, 'rn'), (L_n, 'ni'), (L_i, 'io'), (L_o, None)):
        p, w = fn(x); parts += p; x += w+(SPACING[key] if key else 0)
    return "".join(parts), x

def svg(viewbox, body, label, fill='currentColor', bg=None, extra=''):
    rect_bg = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewbox}" role="img" aria-label="{label}">'
            f'<title>{label}</title>{rect_bg}{extra}<g fill="{fill}">{body}</g></svg>\n')

def main():
    os.makedirs(OUT, exist_ok=True)
    sym, (sy0, sy1) = symbol()
    fav, _ = symbol(gap=2.6, h=8.2, fold=3.8)
    # 16px cut: gaps widened again and the hairline folds lengthened so the five
    # planes stay separate after rasterisation at a 16px box.
    small, _ = symbol(gap=3.2, h=7.4, fold=4.6)
    wm, ww = wordmark()
    WM_TOP = -X-4.1-S*1.12-0.6
    wm_vb = f"{f(-0.6)} {f(WM_TOP)} {f(ww+1.2)} {f(-WM_TOP+OV+0.6)}"

    # Lockup: symbol height ≈ 1.42 × x-height, sitting on the baseline.
    sc = (X*1.42)/(sy1-sy0)
    sym_w = 48*sc
    gap = X*0.62
    # visual left edge of the S inside its 48 box
    lock_body = (f'<g transform="translate({f(-4.2*sc)} {f(-sy1*sc+OV)}) scale({sc:.4f})"><path d="{sym}"/></g>'
                 f'<path transform="translate({f(sym_w-8.4*sc+gap)} 0)" d="{wm}"/>')
    lock_w = sym_w-8.4*sc+gap+ww
    lock_vb = f"{f(-1)} {f(-X*1.42-1.2)} {f(lock_w+2)} {f(X*1.42+2.4)}"

    # Vertical lockup: the symbol sits above the wordmark with a gap equal to one
    # x-height (20 units), and `v_top` refers to the symbol's TOP edge, so the
    # wordmark's ascender line lands an x-height below the symbol's bottom edge.
    # The W12.3 gap of 0.72x measured bottom-edge-to-ascender and read as crowding
    # once the symbol was actually drawn there (W12.9).
    # Centred on the wordmark's optical centre rather than its bounding box,
    # because the 's' has a wider left sidebearing than the final 'o', so a
    # bounding-box centre reads a hair to the right.
    sym_h = X * 1.42
    vgap = X
    v_top = -(sym_h + vgap + X)
    # sy0 is the symbol's TOP bound and sy1 its bottom: y increases downward, so
    # `symbol()` returns (min, max) with min at the top. Scaling by sc and adding
    # sy0*sc places the symbol's top edge at v_top. W12.3 shipped `sy1` here, which
    # pushed the symbol to -79.74 - entirely above this viewBox's top edge of
    # -49.65 - so lockup-vertical.svg drew only the wordmark. Nobody had rendered
    # the file, and no test read it. Found by rendering it on the W12.9 board.
    vert_body = (f'<g transform="translate({f(ww/2 - sym_w/2)} {f(v_top - sy0*sc + OV)}) scale({sc:.4f})"><path d="{sym}"/></g>'
                 f'<path d="{wm}"/>')
    # v_top already carries the +OV optical nudge applied in the transform, so the
    # frame starts half a unit above it rather than at it.
    vert_vb = f"{f(-0.6)} {f(v_top + OV - 0.6)} {f(ww + 1.2)} {f(-v_top - OV + X + OV + 1.2)}"

    files = {
        'symbol.svg': svg('0 0 48 48', f'<path d="{sym}"/>', 'Sornio symbol candidate — folded-plane S'),
        'symbol-on-dark.svg': svg('0 0 48 48', f'<path d="{sym}"/>', 'Sornio symbol candidate on dark', INK, PAPER),
        'symbol-on-light.svg': svg('0 0 48 48', f'<path d="{sym}"/>', 'Sornio symbol candidate on light', PAPER, INK),
        'wordmark.svg': svg(wm_vb, f'<path d="{wm}"/>', 'Sornio wordmark candidate'),
        'lockup-horizontal.svg': svg(lock_vb, lock_body, 'Sornio horizontal lockup candidate'),
        'lockup-horizontal-on-dark.svg': svg(lock_vb, lock_body, 'Sornio horizontal lockup candidate on dark', INK, PAPER),
        'lockup-horizontal-on-light.svg': svg(lock_vb, lock_body, 'Sornio horizontal lockup candidate on light', PAPER, INK),
        'lockup-vertical.svg': svg(vert_vb, vert_body, 'Sornio vertical lockup candidate'),
        'lockup-vertical-on-dark.svg': svg(vert_vb, vert_body, 'Sornio vertical lockup candidate on dark', INK, PAPER),
        'lockup-vertical-on-light.svg': svg(vert_vb, vert_body, 'Sornio vertical lockup candidate on light', PAPER, INK),
        # Monochrome: one ink, no tone change. Same geometry as the primary.
        'symbol-mono-black.svg': svg('0 0 48 48', f'<path d="{sym}"/>', 'Sornio symbol, monochrome black', '#000000'),
        'symbol-mono-white.svg': svg('0 0 48 48', f'<path d="{sym}"/>', 'Sornio symbol, monochrome white', '#FFFFFF'),
        # Small scale: the standard cut's fold gaps close below ~20px, so the
        # symbol is redrawn with wider gaps for 16px and below. Same construction,
        # different gap/hairline parameters, not a separate logo.
        'symbol-small.svg': svg('0 0 48 48', f'<path d="{small}"/>', 'Sornio symbol, small-scale cut'),
        'favicon.svg': svg('0 0 48 48', f'<path d="{fav}"/>', 'Sornio favicon candidate'),
        'app-icon.svg': (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Sornio app icon candidate">'
                         f'<title>Sornio app icon candidate</title><rect width="512" height="512" rx="112" fill="#14130F"/>'
                         f'<g transform="translate(96 96) scale(6.6667)" fill="{INK}"><path d="{sym}"/></g></svg>\n'),
    }
    for name, content in files.items():
        with open(os.path.join(OUT, name), 'w') as fh:
            fh.write(content)

    js = ("// Generated by scripts/generate-w12-3-identity.py — do not edit by hand.\n"
          "// Provisional W12.3 identity candidate geometry (not founder-approved).\n"
          f"export const SYMBOL_PATH = {json.dumps(sym)};\n"
          f"export const WORDMARK_PATH = {json.dumps(wm)};\n"
          f"export const WORDMARK_VIEWBOX = {json.dumps(wm_vb)};\n"
          f"export const LOCKUP_VIEWBOX = {json.dumps(lock_vb)};\n"
          f"export const LOCKUP_SYMBOL_TRANSFORM = {json.dumps(f'translate({f(-4.2*sc)} {f(-sy1*sc+OV)}) scale({sc:.4f})')};\n"
          f"export const LOCKUP_WORDMARK_TRANSFORM = {json.dumps(f'translate({f(sym_w-8.4*sc+gap)} 0)')};\n"
          f"export const VERTICAL_LOCKUP_VIEWBOX = {json.dumps(vert_vb)};\n"
          f"export const VERTICAL_SYMBOL_TRANSFORM = {json.dumps(f'translate({f(ww/2 - sym_w/2)} {f(v_top - sy0*sc + OV)}) scale({sc:.4f})')};\n"
          f"export const SMALL_SYMBOL_PATH = {json.dumps(small)};\n"
          f"export const FAVICON_PATH = {json.dumps(fav)};\n")
    with open(os.path.join(ROOT, 'src', 'w12', 'identity.js'), 'w') as fh:
        fh.write(js)
    # A machine-readable spec: the raster pipeline reads this rather than
    # re-deriving scale factors, so exactly one place decides how large the
    # symbol sits inside a 512px tile.
    spec = {
        '_generated_by': 'scripts/generate-w12-3-identity.py',
        '_status': 'provisional, not founder-approved',
        'ink': INK,
        'paper': PAPER,
        'rasters': [
            {'file': 'app-icon-512.png', 'size': 512, 'geometry': 'app'},
            {'file': 'app-icon-192.png', 'size': 192, 'geometry': 'app'},
            {'file': 'app-icon-180.png', 'size': 180, 'geometry': 'app'},
            {'file': 'favicon-32.png', 'size': 32, 'geometry': 'favicon'},
            {'file': 'favicon-16.png', 'size': 16, 'geometry': 'small'},
        ],
    }
    with open(os.path.join(OUT, 'identity-spec.json'), 'w') as fh:
        json.dump(spec, fh, indent=2)
    print('wrote', len(files), 'SVGs, identity-spec.json and src/w12/identity.js; lockup', lock_vb)

if __name__ == '__main__':
    main()
