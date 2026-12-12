#!/usr/bin/env python3
"""
Build the W13 identity comparison board: public/brand/w13-identity/review.html

Every direction (control + A + B + C) is presented at identical scales and under
equivalent conditions: same cells, same sizes, same backgrounds, same tests.
The board is self-contained (geometry inlined) so it renders anywhere, including
the authenticated preview and a plain file:// open.

    python3 scripts/build-w13-review-board.py
"""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, 'public', 'brand', 'w13-identity')

INK, PAPER, GRAPHITE, CHAMP = '#ECE8E0', '#0D0C0B', '#121110', '#c7b299'

DIRS = [
    ('control', 'Control', 'Shipped W12.3 identity'),
    ('A-type', 'A · Sornio Type', 'Refined custom typographic identity'),
    ('B-fin', 'B · The Fin', 'Symbol-led: sculpture distilled, cut terminal'),
    ('C-fold', 'C · The Fold System', 'Integrated robust symbol + type system'),
]


def svg_paths(dirname, name):
    p = os.path.join(BASE, dirname, name)
    if not os.path.exists(p):
        return None, None
    s = open(p).read()
    vb = re.search(r'viewBox="([^"]+)"', s).group(1)
    body = ''.join(re.findall(r'<path d="[^"]+"[^>]*/?>', s))
    return vb, body


def inline(dirname, name, w, cls='', bg=None, title=''):
    vb, body = svg_paths(dirname, name)
    if vb is None:
        return '<div class="na">—</div>'
    bgr = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    return (f'<svg class="{cls}" width="{w}" viewBox="{vb}" role="img" aria-label="{title}">'
            f'{bgr}<g fill="currentColor">{body}</g></svg>')


def cell(dirname, label, kind, w):
    """One identical comparison cell."""
    if kind == 'symbol':
        art = inline(dirname, 'symbol.svg', w, 'art', None, label)
    elif kind == 'wordmark':
        art = inline(dirname, 'wordmark.svg', w, 'art', None, label)
    else:
        art = inline(dirname, 'lockup-horizontal.svg', w, 'art', None, label)
    return f'<figure class="cell">{art}<figcaption>{label}</figcaption></figure>'


def main():
    rows = []
    rows.append('<section><h2>1 · Identical conditions — symbol, wordmark, lockup</h2>'
                '<p class="lede">One scale per row, one background, no presentation effects. '
                'The logo must hold without animation, gradients or decoration.</p>'
                '<div class="grid4">')
    for d, name, sub in DIRS:
        rows.append(f'<div class="col"><h3>{name}</h3><p class="sub">{sub}</p>')
        rows.append(f'<div class="stack">{cell(d, f"{name} · symbol 88px", "symbol", 88)}'
                    f'{cell(d, f"{name} · wordmark 220px", "wordmark", 220)}'
                    f'{cell(d, f"{name} · lockup 240px", "lockup", 240)}</div></div>')
    rows.append('</div></section>')

    rows.append('<section><h2>2 · Backgrounds and monochrome</h2><div class="grid4">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="col"><h3>{name}</h3><div class="bggrid">')
        rows.append(f'<div class="bg dark">{inline(d, "lockup-horizontal.svg", 150, "art", None, name)}</div>')
        rows.append(f'<div class="bg light">{inline(d, "lockup-horizontal-on-light.svg", 150, "art", "#ECE8E0", name)}</div>')
        rows.append(f'<div class="bg mono">{inline(d, "wordmark-mono-black.svg", 150, "art", "#FFFFFF", name)}</div>')
        rows.append(f'<div class="bg mono">{inline(d, "wordmark-mono-white.svg", 150, "art", "#000000", name)}</div>')
        rows.append('</div></div>')
    rows.append('</div></section>')

    rows.append('<section><h2>3 · Favicon tests — actual pixels</h2>'
                '<p class="lede">32 px and 16 px, rendered at true size on dark and light chrome. '
                'If the planes close or the letter mushes here, the design fails — not the test.</p><div class="grid4">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="col"><h3>{name}</h3><div class="favrow">'
                    f'<div class="tabbar"><span class="fav">{inline(d, "favicon.svg", 16, "art", None, "")}</span>'
                    f'<span class="tabname">sornio</span></div>'
                    f'<div class="tabbar light"><span class="fav">{inline(d, "favicon.svg", 16, "art", None, "")}</span>'
                    f'<span class="tabname">sornio</span></div>'
                    f'<div class="favsizes"><span class="fav">{inline(d, "favicon.svg", 32, "art", None, "")}</span>'
                    f'<span class="fav">{inline(d, "favicon.svg", 16, "art", None, "")}</span>'
                    f'<span class="fav lightbox">{inline(d, "favicon.svg", 32, "art", None, "")}</span>'
                    f'<span class="fav lightbox">{inline(d, "favicon.svg", 16, "art", None, "")}</span></div></div></div>')
    rows.append('</div></section>')

    rows.append('<section><h2>4 · Navigation size — the header test</h2>'
                '<p class="lede">The mark lives at 28 px in the site header, next to real nav type. '
                'Rendered at production scale.</p>')
    for d, name, _ in DIRS:
        rows.append(f'<div class="navbar">{inline(d, "lockup-horizontal.svg", 118, "art", None, name)}'
                    '<nav><span>Product</span><span>Reliability</span><span>About</span>'
                    '<span class="cta">Early access</span></nav></div>')
    rows.append('</section>')

    rows.append('<section><h2>5 · Large format — material and construction</h2><div class="grid2">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="col"><h3>{name}</h3><div class="large">{inline(d, "lockup-horizontal.svg", 560, "art", None, name)}</div>'
                    f'<div class="large dark2">{inline(d, "symbol.svg", 300, "art", None, name)}</div></div>')
    rows.append('</div></section>')

    rows.append('<section><h2>6 · Configurations, clear space and minimum size</h2><div class="grid4">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="col"><h3>{name}</h3>')
        rows.append(f'<div class="cfg">{inline(d, "symbol.svg", 64, "art", None, name)}<span>symbol only</span></div>')
        rows.append(f'<div class="cfg">{inline(d, "wordmark.svg", 150, "art", None, name)}<span>wordmark only</span></div>')
        # clear space: the mark inside a dashed frame with x-height annotations
        rows.append('<div class="clearspace"><div class="frame">'
                    f'{inline(d, "lockup-horizontal.svg", 150, "art", None, name)}'
                    '</div><span>clear space ≥ symbol height [x] on every side</span></div>')
        rows.append('<div class="minrow">'
                    f'{inline(d, "lockup-horizontal.svg", 118, "art", None, name)}'
                    f'{inline(d, "lockup-horizontal.svg", 92, "art", None, name)}'
                    f'{inline(d, "favicon.svg", 16, "art", None, name)}'
                    '<span>min: lockup 120px wide · symbol 16px</span></div></div>')
    rows.append('</div></section>')

    rows.append('<section><h2>7 · Optical and geometric construction</h2><div class="grid2">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="col"><h3>{name}</h3><div class="construct">')
        rows.append(f'<div class="cgrid">{inline(d, "symbol.svg", 220, "art", None, name)}</div>')
        rows.append('<table class="facts"><tbody>')
        if d == 'control':
            rows.append('<tr><th>slant</th><td>k = 0.36 (19.8° from vertical)</td></tr>'
                        '<tr><th>bands</th><td>3 planes (8.6) + 2 folds (4.4), gaps 1.35</td></tr>'
                        '<tr><th>type</th><td>monoline 3.6 · x-height 20 · overshoot 0.35 · circular bowls</td></tr>'
                        '<tr><th>terminals</th><td>s at 45° · square i-dot</td></tr>')
        elif d == 'A-type':
            rows.append('<tr><th>type</th><td>monoline 3.6 · x-height 20 · bowls condensed 6% (rx 9.7)</td></tr>'
                        '<tr><th>signature</th><td>fold-dot i — parallelogram at k = 0.36</td></tr>'
                        '<tr><th>terminals</th><td>s at 45° (optical convention kept)</td></tr>'
                        '<tr><th>favicon</th><td>derived s glyph, small-cut gaps</td></tr>')
        elif d == 'B-fin':
            rows.append('<tr><th>form</th><td>quadratic sweep, one solid silhouette (no hairlines)</td></tr>'
                        '<tr><th>terminal</th><td>tip cut at 45° — the sculpture meets the precision cut</td></tr>'
                        '<tr><th>type</th><td>refined wordmark in a quiet companion role</td></tr>'
                        '<tr><th>scale</th><td>solid form holds at 16 px without a special cut</td></tr>')
        else:
            rows.append('<tr><th>slant</th><td>k = 0.36 shared by symbol and fold-dot</td></tr>'
                        '<tr><th>bands</th><td>3 planes (8.6) + 2 folds (9.2), gaps widened to 2.3</td></tr>'
                        '<tr><th>small size</th><td>one cut serves every size — no separate favicon geometry</td></tr>'
                        '<tr><th>type</th><td>refined wordmark; terminals and dot share the fold angle</td></tr>')
        rows.append('</tbody></table></div></div>')
    rows.append('</div></section>')

    rows.append('<section><h2>8 · Strategic rationale and weaknesses</h2><div class="grid2">')
    pitch = {
        'control': (
            'Three folded planes read as an S made of folded sheet material — sculptural, ownable, '
            'and already wired through the site, the sculpture and the app icon.',
            'Five hairline bands close below 20 px and required a separate favicon cut; the S reading '
            'needs a beat of familiarity; the circular bowls of the wordmark read generically geometric '
            'at display size.'),
        'A-type': (
            'The most internationally premium option: a type-led identity (Sony, Samsung class) gives '
            'the product its own imagery and scales from a favicon s to a building sign. The fold-dot i '
            'carries the brand’s material story in one 4 px detail.',
            'No symbol for contexts that demand an icon-first mark (app tiles without a wordmark). '
            'Type-only identities live or die on the letterforms — a founder taste decision.'),
        'B-fin': (
            'A confident, sculptural silhouette distilled from the hero sculpture, so identity and '
            'experience share one form language. Solid at every size; the 45° cut terminal welds '
            '‘sculpture’ to ‘precision’ in one move.',
            'Organic forms risk soft readings (plectrum, droplet) without the cut and provenance; '
            'the symbol carries meaning that needs one line of storytelling on first contact.'),
        'C-fold': (
            'The complete system answer: the shipped symbol survives as a bolder, single-cut mark '
            'while the type gains the fold signature; shared angles make symbol and wordmark one '
            'family. Lowest migration cost — everything already on the site keeps working.',
            'Still a letter-S mark, so it inherits the control’s first-contact ambiguity; the bolder '
            'gaps slightly coarsen the folded-sheet delicacy the W12.3 cut had at large sizes.'),
    }
    for d, name, _ in DIRS:
        good, weak = pitch[d]
        rows.append(f'<div class="col"><h3>{name}</h3><p><strong>Rationale.</strong> {good}</p>'
                    f'<p><strong>Weaknesses.</strong> {weak}</p></div>')
    rows.append('</div></section>')

    body = '\n'.join(rows)
    html = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Sornio identity exploration — W13 comparison board (provisional)</title>
<style>
  :root {{ --ink:{INK}; --paper:{PAPER}; --graphite:{GRAPHITE}; --champ:{CHAMP}; --mute:#8f8b82; --line:#2a2724; }}
  * {{ box-sizing:border-box; margin:0; }}
  body {{ background:var(--graphite); color:var(--ink); font:15px/1.6 "IBM Plex Mono", ui-monospace, monospace; padding:48px 40px 96px; }}
  h1 {{ font:500 clamp(28px,3.4vw,44px)/1.12 Newsreader, Georgia, serif; letter-spacing:-0.01em; margin:8px 0 6px; }}
  h2 {{ font:500 22px/1.25 Newsreader, Georgia, serif; margin:64px 0 6px; color:var(--champ); }}
  h3 {{ font:500 15px/1.3 "IBM Plex Mono", monospace; letter-spacing:.14em; text-transform:uppercase; color:var(--champ); margin-bottom:2px; }}
  .kicker {{ letter-spacing:.22em; text-transform:uppercase; font-size:11px; color:var(--mute); }}
  .lede {{ color:var(--mute); max-width:72ch; margin:4px 0 22px; }}
  .sub {{ color:var(--mute); font-size:12px; margin-bottom:14px; min-height:2.4em; }}
  section {{ margin-top:8px; }}
  .grid4 {{ display:grid; grid-template-columns:repeat(4,1fr); gap:18px; }}
  .grid2 {{ display:grid; grid-template-columns:1fr 1fr; gap:22px; }}
  .col {{ background:var(--paper); border:1px solid var(--line); padding:22px 18px; }}
  .stack {{ display:grid; gap:18px; }}
  .cell {{ display:grid; gap:8px; justify-items:center; }}
  figcaption {{ font-size:10.5px; letter-spacing:.12em; text-transform:uppercase; color:var(--mute); }}
  .art {{ color:var(--ink); display:block; }}
  .bggrid {{ display:grid; grid-template-columns:1fr 1fr; gap:8px; }}
  .bg {{ display:flex; align-items:center; justify-content:center; min-height:76px; border:1px solid var(--line); }}
  .bg.light {{ background:{INK}; color:{PAPER}; }}
  .bg.light .art {{ color:{PAPER}; }}
  .bg.mono {{ background:#fff; }}
  .bg.mono:nth-child(4) {{ background:#000; }}
  .bg.mono .art {{ color:#000; }}
  .bg.mono:nth-child(4) .art {{ color:#fff; }}
  .favrow {{ display:grid; gap:10px; }}
  .tabbar {{ display:flex; align-items:center; gap:8px; background:#2b2925; border:1px solid var(--line); border-radius:6px; padding:6px 10px; width:150px; }}
  .tabbar.light {{ background:#e9e5da; }}
  .tabbar.light .fav .art {{ color:{PAPER}; }}
  .tabbar.light .tabname {{ color:#444; }}
  .fav {{ display:inline-flex; }}
  .tabname {{ font-size:11px; color:#ccc; }}
  .favsizes {{ display:flex; gap:12px; align-items:center; }}
  .fav.lightbox {{ background:{INK}; padding:3px; }}
  .fav.lightbox .art {{ color:{PAPER}; }}
  .navbar {{ display:flex; align-items:center; justify-content:space-between; gap:24px; background:var(--paper); border:1px solid var(--line); padding:10px 22px; margin-bottom:10px; }}
  .navbar nav {{ display:flex; gap:26px; font-size:12px; color:var(--mute); align-items:center; }}
  .navbar .cta {{ background:var(--champ); color:#171410; padding:6px 12px; border-radius:5px; }}
  .large {{ background:var(--paper); border:1px solid var(--line); display:flex; align-items:center; justify-content:center; padding:34px; margin-bottom:10px; overflow:auto; }}
  .large.dark2 {{ background:#181613; padding:44px; }}
  .cfg {{ display:flex; align-items:center; gap:14px; margin:10px 0; font-size:11px; color:var(--mute); }}
  .clearspace {{ margin:12px 0; }}
  .clearspace .frame {{ display:inline-flex; border:1px dashed #5c564c; padding:26px; }}
  .clearspace span, .minrow span {{ display:block; font-size:10.5px; color:var(--mute); margin-top:6px; }}
  .minrow {{ display:flex; align-items:center; gap:12px; margin-top:12px; flex-wrap:wrap; }}
  .construct .cgrid {{ background:
      linear-gradient(#221f1b 1px, transparent 1px) 0 0/16px 16px,
      linear-gradient(90deg, #221f1b 1px, transparent 1px) 0 0/16px 16px, #171512;
      display:flex; align-items:center; justify-content:center; padding:24px; border:1px solid var(--line); }}
  .facts {{ margin-top:12px; width:100%; border-collapse:collapse; font-size:11.5px; }}
  .facts th {{ text-align:left; color:var(--mute); font-weight:400; padding:4px 10px 4px 0; width:88px; vertical-align:top; }}
  .facts td {{ padding:4px 0; }}
  .col p {{ font-size:12.5px; margin-top:10px; color:#c9c4bb; }}
  .na {{ color:var(--mute); }}
  footer {{ margin-top:72px; color:var(--mute); font-size:11px; max-width:80ch; }}
</style></head>
<body>
<p class="kicker">Sornio · W13 identity exploration · provisional — not founder-approved</p>
<h1>Identity comparison board</h1>
<p class="lede">One control and three directions, generated from geometry and presented under
identical conditions. The live site keeps the control until the founder decides; nothing here is
approved, and no candidate replaces the current identity without that decision.</p>
{body}
<footer>Generated by scripts/generate-w13-identity.py + scripts/build-w13-review-board.py ·
All marks constructed from geometry (no font outlines) · This board is an internal review surface;
it is excluded from indexing.</footer>
</body></html>
"""
    with open(os.path.join(BASE, 'review.html'), 'w') as fh:
        fh.write(html)
    print('wrote', os.path.join(BASE, 'review.html'))


if __name__ == '__main__':
    main()
