#!/usr/bin/env python3
"""
Build the W13.1 identity presentation: three self-contained pages under
public/brand/w13-1/ — review.html (comparison + selection + guidelines),
applications.html (real-world brand studies), integration.html (isolated
website integration previews). Geometry is inlined from the generated SVG
masters so every page renders anywhere.

    python3 scripts/build-w13-1-board.py

NOT founder-approved. Internal review surfaces; noindex.
"""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, 'public', 'brand', 'w13-1')

INK, PAPER, GRAPHITE, CHAMP = '#ECE8E0', '#0D0C0B', '#121110', '#c7b299'

DIRS = [
    ('control', 'Control', 'Shipped folded-plane identity (W12.3)'),
    ('F1-swept', 'F1 · Swept', 'The organic fin — swept solid, cut tip'),
    ('F2-blade', 'F2 · Blade', 'Fold-slant edge + sweep + long 45° cut'),
    ('F3-fold-fin', 'F3 · Fold Fin', 'The swept fin split by the fold notch'),
]

CSS = f"""
  :root {{ --ink:{INK}; --paper:{PAPER}; --graphite:{GRAPHITE}; --champ:{CHAMP}; --mute:#8f8b82; --line:#2a2724; }}
  * {{ box-sizing:border-box; margin:0; }}
  body {{ background:var(--graphite); color:var(--ink); font:15px/1.6 "IBM Plex Mono", ui-monospace, monospace; padding:48px 40px 96px; }}
  h1 {{ font:500 clamp(28px,3.4vw,44px)/1.12 Newsreader, Georgia, serif; letter-spacing:-0.01em; margin:8px 0 6px; }}
  h2 {{ font:500 22px/1.25 Newsreader, Georgia, serif; margin:64px 0 6px; color:var(--champ); }}
  h3 {{ font:500 15px/1.3 "IBM Plex Mono", monospace; letter-spacing:.14em; text-transform:uppercase; color:var(--champ); margin-bottom:2px; }}
  .kicker {{ letter-spacing:.22em; text-transform:uppercase; font-size:11px; color:var(--mute); }}
  .lede {{ color:var(--mute); max-width:74ch; margin:4px 0 22px; }}
  .sub {{ color:var(--mute); font-size:12px; margin-bottom:14px; min-height:2.4em; }}
  section {{ margin-top:8px; }}
  .grid4 {{ display:grid; grid-template-columns:repeat(4,1fr); gap:18px; }}
  .grid3 {{ display:grid; grid-template-columns:repeat(3,1fr); gap:18px; }}
  .grid2 {{ display:grid; grid-template-columns:1fr 1fr; gap:22px; }}
  .col {{ background:var(--paper); border:1px solid var(--line); padding:22px 18px; }}
  .stack {{ display:grid; gap:18px; }}
  .cell {{ display:grid; gap:8px; justify-items:center; }}
  figcaption {{ font-size:10.5px; letter-spacing:.12em; text-transform:uppercase; color:var(--mute); }}
  .art {{ color:var(--ink); display:block; }}
  .bggrid {{ display:grid; grid-template-columns:1fr 1fr; gap:8px; }}
  .bg {{ display:flex; align-items:center; justify-content:center; min-height:76px; border:1px solid var(--line); }}
  .bg.light {{ background:{INK}; }}
  .bg.light .art {{ color:{PAPER}; }}
  .bg.mono {{ background:#fff; }}
  .bg.mono .art {{ color:#000; }}
  .bg.mono2 {{ background:#000; }}
  .bg.mono2 .art {{ color:#fff; }}
  .favrow {{ display:grid; gap:10px; }}
  .tabbar {{ display:flex; align-items:center; gap:8px; background:#2b2925; border:1px solid var(--line); border-radius:6px; padding:6px 10px; width:150px; }}
  .tabbar.light {{ background:#e9e5da; }}
  .tabbar.light .art {{ color:{PAPER}; }}
  .tabbar.light .tabname {{ color:#444; }}
  .fav {{ display:inline-flex; }}
  .tabname {{ font-size:11px; color:#ccc; }}
  .favsizes {{ display:flex; gap:12px; align-items:center; }}
  .navbar {{ display:flex; align-items:center; justify-content:space-between; gap:24px; background:var(--paper); border:1px solid var(--line); padding:10px 22px; margin-bottom:10px; }}
  .navbar nav {{ display:flex; gap:26px; font-size:12px; color:var(--mute); align-items:center; }}
  .navbar .cta {{ background:var(--champ); color:#171410; padding:6px 12px; border-radius:5px; }}
  .large {{ background:var(--paper); border:1px solid var(--line); display:flex; align-items:center; justify-content:center; padding:34px; margin-bottom:10px; overflow:auto; }}
  .large.dark2 {{ background:#181613; padding:44px; }}
  .large.lightpaper {{ background:{INK}; }}
  .large.lightpaper .art {{ color:{PAPER}; }}
  .cfg {{ display:flex; align-items:center; gap:14px; margin:10px 0; font-size:11px; color:var(--mute); }}
  .clearspace .frame {{ display:inline-flex; border:1px dashed #5c564c; padding:26px; }}
  .clearspace span, .minrow span {{ display:block; font-size:10.5px; color:var(--mute); margin-top:6px; }}
  .minrow {{ display:flex; align-items:center; gap:12px; margin-top:12px; flex-wrap:wrap; }}
  .construct .cgrid {{ background:
      linear-gradient(#221f1b 1px, transparent 1px) 0 0/16px 16px,
      linear-gradient(90deg, #221f1b 1px, transparent 1px) 0 0/16px 16px, #171512;
      display:flex; align-items:center; justify-content:center; padding:24px; border:1px solid var(--line); }}
  .facts {{ margin-top:12px; width:100%; border-collapse:collapse; font-size:11.5px; }}
  .facts th {{ text-align:left; color:var(--mute); font-weight:400; padding:4px 10px 4px 0; width:96px; vertical-align:top; }}
  .facts td {{ padding:4px 0; }}
  .col p, .panel p {{ font-size:12.5px; margin-top:10px; color:#c9c4bb; }}
  .panel {{ background:var(--paper); border:1px solid var(--line); padding:22px 20px; }}
  .rec {{ border-color:{CHAMP}; }}
  .check {{ width:100%; border-collapse:collapse; font-size:12.5px; margin-top:10px; }}
  .check td {{ border-top:1px solid var(--line); padding:9px 8px 9px 0; vertical-align:top; }}
  .check td:first-child {{ width:34px; color:var(--champ); }}
  .na {{ color:var(--mute); }}
  .study {{ background:var(--paper); border:1px solid var(--line); padding:20px; }}
  .study h4 {{ font:500 13px/1.3 "IBM Plex Mono", monospace; letter-spacing:.12em; text-transform:uppercase; color:var(--mute); margin-bottom:12px; }}
  .strip {{ display:grid; grid-template-columns:repeat(4,1fr); gap:14px; }}
  .frame-note {{ font-size:11px; color:var(--mute); margin-top:10px; }}
  footer {{ margin-top:72px; color:var(--mute); font-size:11px; max-width:80ch; }}
  footer a {{ color:var(--champ); }}
"""


def svg_body(dirname, name):
    p = os.path.join(BASE, dirname, name)
    if not os.path.exists(p):
        return None, None
    s = open(p).read()
    vb = re.search(r'viewBox="([^"]+)"', s).group(1)
    m = re.search(r'<g fill="[^"]+">(.*)</g></svg>', s, re.S)
    return vb, (m.group(1) if m else '')


def mark(dirname, name, w, cls='art', title=''):
    vb, body = svg_body(dirname, name)
    if vb is None:
        return '<div class="na">—</div>'
    return (f'<svg class="{cls}" width="{w}" viewBox="{vb}" role="img" aria-label="{title}">'
            f'{body}</svg>')


def page(title, kicker, lede, body, extra=''):
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{title}</title>
<style>{CSS}</style></head>
<body>
<p class="kicker">{kicker}</p>
<h1>{title.split('—')[0].strip()}</h1>
<p class="lede">{lede}</p>
{body}
<footer>Generated by scripts/generate-w13-1-identity.py + scripts/build-w13-1-board.py ·
All marks constructed from geometry (no font outlines) · Internal review surfaces, excluded from
indexing. {extra}</footer>
</body></html>
"""


# ----------------------------------------------------------------- review --
def build_review():
    rows = []
    rows.append('<section><h2>1 · The four at identical sizes</h2>'
                '<p class="lede">One scale per row, one background, no presentation effects. '
                'The identity must hold as plain form — no gradients, shadows or animation.</p>'
                '<div class="grid4">')
    for d, name, sub in DIRS:
        rows.append(f'<div class="col"><h3>{name}</h3><p class="sub">{sub}</p><div class="stack">')
        rows.append(f'<figure class="cell">{mark(d, "symbol.svg", 92, title=name)}<figcaption>symbol · 92px</figcaption></figure>')
        rows.append(f'<figure class="cell">{mark(d, "wordmark.svg", 230, title=name)}<figcaption>wordmark · 230px</figcaption></figure>')
        rows.append(f'<figure class="cell">{mark(d, "lockup-horizontal.svg", 250, title=name)}<figcaption>horizontal lockup</figcaption></figure>')
        rows.append(f'<figure class="cell">{mark(d, "lockup-stacked.svg", 170, title=name)}<figcaption>stacked lockup</figcaption></figure>')
        rows.append('</div></div>')
    rows.append('</div></section>')

    rows.append('<section><h2>2 · True-size tests — 16px and 32px</h2>'
                '<p class="lede">Rendered at actual pixel sizes in browser-chrome conditions. '
                'This is where fragile marks die.</p><div class="grid4">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="col"><h3>{name}</h3><div class="favrow">'
                    f'<div class="tabbar"><span class="fav">{mark(d, "favicon.svg", 16)}</span>'
                    f'<span class="tabname">sornio</span></div>'
                    f'<div class="tabbar light"><span class="fav">{mark(d, "favicon.svg", 16)}</span>'
                    f'<span class="tabname">sornio</span></div>'
                    f'<div class="favsizes"><span class="fav">{mark(d, "favicon.svg", 32)}</span>'
                    f'<span class="fav">{mark(d, "favicon.svg", 16)}</span>'
                    f'<span style="font-size:10.5px;color:var(--mute)">32px · 16px</span></div>'
                    f'</div></div>')
    rows.append('</div></section>')

    rows.append('<section><h2>3 · Actual navigation scale</h2>'
                '<p class="lede">The lockup at production header height, with the live navigation '
                'vocabulary. This is the size the brand lives at every day.</p>')
    for d, name, _ in DIRS:
        rows.append(f'<div class="navbar">{mark(d, "lockup-horizontal.svg", 132)}'
                    '<nav><span>Product</span><span>Reliability</span><span>Downloads</span>'
                    '<span>About</span><span>Support</span><span class="cta">Request preview access</span></nav></div>')
    rows.append('</section>')

    rows.append('<section><h2>4 · Plain black ink on white</h2>'
                '<p class="lede">The unforgiving test: one ink, one paper, no effects. '
                'If it is not sophisticated here, it is not sophisticated.</p><div class="grid4">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="col"><h3>{name}</h3><div class="bggrid">'
                    f'<div class="bg mono">{mark(d, "wordmark-mono-black.svg", 150)}</div>'
                    f'<div class="bg mono2">{mark(d, "wordmark-mono-white.svg", 150)}</div>'
                    f'<div class="bg mono">{mark(d, "symbol-mono-black.svg", 56)}</div>'
                    f'<div class="bg mono2">{mark(d, "symbol-mono-white.svg", 56)}</div>'
                    '</div></div>')
    rows.append('</div></section>')

    rows.append('<section><h2>5 · Large format</h2><div class="grid2">')
    for d, name, _ in DIRS[:2]:
        rows.append(f'<div class="large">{mark(d, "lockup-horizontal.svg", 520)}</div>')
    for d, name, _ in DIRS[2:]:
        rows.append(f'<div class="large dark2">{mark(d, "lockup-horizontal.svg", 520)}</div>')
    rows.append('</div></section>')

    rows.append('<section class="construct"><h2>6 · Construction and the angular DNA</h2>'
                '<p class="lede">Two angles run through the entire system: the 45° cut (the wordmark\'s '
                's-terminals and every mark\'s cut tip) and the fold slant k = 0.36 (the sculpture\'s '
                'plane fold; the F2 left edge and the fold-dot i sit exactly on it).</p><div class="grid4">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="col"><h3>{name}</h3><div class="cgrid">{mark(d, "symbol.svg", 190)}</div>')
        rows.append('<table class="facts"><tr><th>form</th><td>single solid silhouette, no hairlines</td></tr>'
                    '<tr><th>cut</th><td>45° tip terminal</td></tr>'
                    '<tr><th>slant</th><td>k = 0.36 (≈19.8°)</td></tr>'
                    '<tr><th>min</th><td>symbol 16px · lockup 120px</td></tr></table></div>')
    rows.append('</div></section>')

    rows.append('<section><h2>7 · The wordmark — evaluation and refinement</h2>'
                '<p class="lede">The W13 lowercase construction was evaluated letter by letter and '
                'kept with three measured refinements; the fold-dot i earns its place as the system\'s '
                'signature detail (it is the fold, at type size) and is legible to 14px.</p>'
                '<div class="grid2">'
                f'<div class="large">{mark("F2-blade", "wordmark.svg", 420)}</div>'
                '<div class="panel"><table class="facts">'
                '<tr><th>kept</th><td>monoline stems 3.6 · x-height 20 · condensed o-rings (rx 9.7) with '
                'optical stroke asymmetry · s-terminals cut at 45° · baseline discipline</td></tr>'
                '<tr><th>refined</th><td>‘rn’ 1.5 → 1.2 (the r-arm overhang made the pair airy at display '
                'size) · ‘io’ 3.0 → 2.8 with the dot overhang priced in · fold-dot weight +4% and gap '
                '3.5 (the W13 dot drifted from its stem at small sizes)</td></tr>'
                '<tr><th>rejected</th><td>alternate terminal cuts on r/n (decorative, per brief) · '
                'removing the fold-dot (it is the identity\'s only typographic signature; without it '
                'the wordmark is a competent generic)</td></tr>'
                '</table></div></div></section>')

    pitch = {
        'control': ('The proven control: folded-plane S with real craft (45° s-terminals, tangent '
                    'joins). Everything on the site already speaks it.',
                    'Five hairline bands close below 20px and need a separate favicon cut; at first '
                    'contact the S reads after a beat; circular bowls read generic at display size.'),
        'F1-swept': ('The warmest, most organic option: one swept solid that carries the sculpture\'s '
                     'gesture directly. Holds at 16px with no special cut.',
                     'At small sizes the silhouette drifts toward shield/heart/paisley readings; the '
                     'cut tip is the only precision cue, so it must never be shortened.'),
        'F2-blade': ('The most distinctive and most disciplined: one straight edge at the exact fold '
                     'slant (precision), one sweep (motion), one long 45° cut (the system angle). '
                     'Reads unmistakably as fin/sail/blade — ambition without any financial imagery. '
                     'Holds its silhouette at 16px better than any other candidate.',
                     'A sail association needs one line of provenance (it is the hero sculpture\'s fin); '
                     'the asymmetric form demands the left edge always be drawn at the exact slant — '
                     'any reproduction that "tidies" it into a triangle loses the DNA.'),
        'F3-fold-fin': ('The most story-rich: the fin split by the fold, two unequal tails — the '
                        'sculpture\'s folded plane in one silhouette. The notch survives at 16px.',
                        'Two-tailed silhouettes drift toward fish-tail/crown readings at a glance; the '
                        'notch adds a second edge that must be kept generous in every reproduction.'),
    }
    rows.append('<section><h2>8 · Strengths, weaknesses, rationale</h2><div class="grid4">')
    for d, name, _ in DIRS:
        good, weak = pitch[d]
        rows.append(f'<div class="col"><h3>{name}</h3><p><strong>Strength.</strong> {good}</p>'
                    f'<p><strong>Weakness.</strong> {weak}</p></div>')
    rows.append('</div></section>')

    rows.append('<section><h2>9 · Recommendation and founder selection</h2>'
                '<div class="grid2"><div class="panel rec">'
                '<h3>Recommended direction — for evaluation only</h3>'
                '<p><strong>F2 · Blade</strong> is recommended as the direction to develop toward '
                'final: it is the only candidate whose silhouette is both unmistakably a fin and '
                'architecturally precise, it wins the true-size tests, and its construction is the '
                'system\'s own geometry (fold slant + 45° cut). <strong>This is a recommendation, '
                'not an approval — no identity is founder-approved, and the live site keeps the '
                'control until the founder selects.</strong></p>'
                '<p>Runner-up: F3 · Fold Fin if the founder prefers the richer story and accepts the '
                'two-tail risk. F1 · Swept if warmth matters more than distinctiveness.</p></div>'
                '<div class="panel"><h3>Founder identity selection checklist</h3><table class="check">'
                '<tr><td>1</td><td>Select a direction: Control, F1, F2 or F3 — from sections 1–6 above.</td></tr>'
                '<tr><td>2</td><td>Confirm the wordmark refinements (section 7), including the fold-dot.</td></tr>'
                '<tr><td>3</td><td>Confirm the system rules: clear space, minimum sizes, colour and '
                'typography (section 10).</td></tr>'
                '<tr><td>4</td><td>Approve (or amend) the real-world studies in '
                '<a href="applications.html">applications.html</a>.</td></tr>'
                '<tr><td>5</td><td>Approve (or amend) the website integration direction in '
                '<a href="integration.html">integration.html</a>.</td></tr>'
                '<tr><td>6</td><td>Only after 1–5: authorise a website identity switch plan '
                '(a separate, reversible change).</td></tr>'
                '</table></div></div></section>')

    rows.append('<section><h2>10 · Brand system essentials</h2>'
                '<p class="lede">Shown for the recommended F2 · Blade; the same rules apply to any '
                'selected candidate. Full masters: <code>public/brand/w13-1/&lt;candidate&gt;/</code> '
                '(15 validated SVGs each: symbol, wordmark, horizontal + stacked lockups, light/dark/'
                'mono, favicon, app icons).</p><div class="grid2">')
    rows.append(f'<div class="panel"><h3>Clear space and minimum sizes</h3>'
                f'<div class="clearspace"><div class="frame">{mark("F2-blade", "lockup-horizontal.svg", 240)}</div>'
                '<span>Clear space ≥ the symbol height on every side. Never crowd the mark.</span></div>'
                '<div class="minrow">'
                f'<div class="cell">{mark("F2-blade", "lockup-horizontal.svg", 120)}<figcaption>lockup min 120px</figcaption></div>'
                f'<div class="cell">{mark("F2-blade", "symbol.svg", 28)}<figcaption>symbol min 28px</figcaption></div>'
                f'<div class="cell">{mark("F2-blade", "favicon.svg", 16)}<figcaption>favicon 16px floor</figcaption></div>'
                '</div></div>')
    rows.append('<div class="panel"><h3>Colour and typography</h3><table class="facts">'
                f'<tr><th>ink</th><td>{INK} — the mark on dark; warm off-white</td></tr>'
                f'<tr><th>paper</th><td>{PAPER} — dark-ground reproduction</td></tr>'
                f'<tr><th>champagne</th><td>{CHAMP} — accent for surfaces only, never the logo fill</td></tr>'
                '<tr><th>mono</th><td>#111111 on #FFFFFF / #FFFFFF on #111111 (print + embroidery)</td></tr>'
                '<tr><th>display</th><td>Newsreader Variable (the wordmark is drawn geometry, '
                'never set in a font)</td></tr>'
                '<tr><th>body</th><td>Instrument Sans Variable</td></tr>'
                '<tr><th>figures</th><td>Archivo Variable</td></tr>'
                '<tr><th>labels</th><td>IBM Plex Mono</td></tr>'
                '<tr><th>contrast</th><td>ink/paper ≈ 15:1 · every text pair ≥ 4.5:1</td></tr>'
                '</table></div>')
    rows.append('<div class="panel"><h3>Incorrect usage</h3><div class="bggrid" style="margin-top:10px">'
                f'<div class="bg mono" style="opacity:.55"><svg width="120" viewBox="0 0 120 40">'
                f'<g transform="scale(1.55,0.72) translate(6 4)">{svg_body("F2-blade", "wordmark.svg")[1]}</g></svg></div>'
                f'<div class="bg mono2"><svg width="120" viewBox="0 0 120 40">'
                f'<g transform="rotate(-12 60 20) translate(30 8)">{svg_body("F2-blade", "wordmark.svg")[1]}</g></svg></div>'
                f'<div class="bg mono"><svg width="120" viewBox="0 0 120 40">'
                f'<g transform="translate(30 4) scale(1.2)">{svg_body("F2-blade", "favicon.svg")[1]}</g>'
                '<rect x="0" y="0" width="120" height="40" fill="url(#g)"/></svg></div>'
                f'<div class="bg mono2"><svg width="120" viewBox="0 0 120 40">'
                f'<g transform="translate(38 2) scale(1.9,0.6)">{svg_body("F2-blade", "symbol.svg")[1]}</g></svg></div>'
                '</div><p class="frame-note">Never: stretch or condense · rotate · add gradients, '
                'glows or shadows · squash the symbol · recolour outside the palette · place on '
                'busy imagery without the dark plate.</p></div>')
    rows.append('</div></section>')

    body = '\n'.join(rows)
    html = page('Sornio identity system — W13.1 comparison board',
                'Sornio · W13.1 signature identity · provisional — not founder-approved',
                'Control and three Fin variations of the signature direction, with the refined '
                'wordmark, at identical scales and conditions. Sections 1–6 are the selection '
                'surface; section 9 carries the recommendation and the founder checklist. The live '
                'site keeps the current identity until the founder selects.',
                body,
                'Companion pages: <a href="applications.html">applications.html</a> (real-world '
                'studies) · <a href="integration.html">integration.html</a> (website integration '
                'previews).')
    with open(os.path.join(BASE, 'review.html'), 'w') as fh:
        fh.write(html)
    print('wrote review.html')


# ------------------------------------------------------------ applications --
def build_applications():
    rows = []
    rows.append('<section><h2>1 · Website navigation</h2><div class="strip">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="study"><h4>{name}</h4>'
                    f'<div class="navbar" style="margin:0">{mark(d, "lockup-horizontal.svg", 118)}'
                    '<nav style="gap:12px"><span>Product</span><span>About</span>'
                    '<span class="cta">Preview</span></nav></div></div>')
    rows.append('</div><p class="frame-note">Visual brand study — the live site is unchanged.</p></section>')

    rows.append('<section><h2>2 · Browser favicon and application icons</h2><div class="strip">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="study"><h4>{name}</h4>'
                    f'<div class="favrow">'
                    f'<div class="tabbar"><span class="fav">{mark(d, "favicon.svg", 16)}</span>'
                    f'<span class="tabname">sornio — business clarity</span></div>'
                    f'<div class="favsizes" style="justify-content:center;padding:10px 0">'
                    f'<div class="cell">{mark(d, "app-icon-180.svg", 72)}<figcaption>mobile · 180</figcaption></div>'
                    f'<div class="cell">{mark(d, "app-icon-512.svg", 72)}<figcaption>windows · 512</figcaption></div>'
                    f'</div></div></div>')
    rows.append('</div><p class="frame-note">App icons carry a graphite tile; platform corner masking '
                'is applied by the OS, never baked in.</p></section>')

    rows.append('<section><h2>3 · Business card</h2><div class="strip">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="study"><h4>{name}</h4>'
                    '<div style="width:100%;aspect-ratio:85/55;background:#181512;border:1px solid #2a2724;'
                    'border-radius:6px;padding:14px;display:flex;flex-direction:column;justify-content:space-between">'
                    f'<div>{mark(d, "lockup-horizontal.svg", 110)}</div>'
                    '<div style="font-size:8.5px;line-height:1.7;color:#b7b0a4">Name Surname<br>'
                    '<span style="color:#7d766a">Role · sornio.com</span></div></div>'
                    '</div>')
    rows.append('</div><p class="frame-note">Front face at 85×55mm proportion, flat render. '
                'Visual brand study — not released stationery.</p></section>')

    rows.append('<section><h2>4 · Letterhead and document header</h2><div class="strip">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="study"><h4>{name}</h4>'
                    '<div style="width:100%;aspect-ratio:210/297;background:#f7f4ee;padding:16px;'
                    'display:flex;flex-direction:column;gap:10px">'
                    f'<div style="color:#14100a">{mark(d, "lockup-horizontal.svg", 96)}</div>'
                    '<div style="height:1px;background:#d8d2c4"></div>'
                    '<div style="flex:1;background:repeating-linear-gradient(#e6e0d2 0 1px,transparent 1px 12px)"></div>'
                    '<div style="font-size:7px;color:#8a8375">sornio.com · document header study</div>'
                    '</div></div>')
    rows.append('</div><p class="frame-note">A4 proportion, flat render, light-paper reproduction.</p></section>')

    rows.append('<section><h2>5 · Packaging label</h2><div class="strip">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="study"><h4>{name}</h4>'
                    '<div style="width:100%;aspect-ratio:1;background:#14100a;border:1px solid #2a2724;'
                    'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px">'
                    f'<div>{mark(d, "symbol.svg", 84)}</div>'
                    f'<div>{mark(d, "wordmark.svg", 120)}</div>'
                    '<div style="font-size:7.5px;letter-spacing:.22em;color:#7d766a">PRODUCT NAME</div>'
                    '</div></div>')
    rows.append('</div><p class="frame-note">Square label face; monochrome ink discipline.</p></section>')

    rows.append('<section><h2>6 · Embossed and engraved surfaces</h2><div class="strip">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="study"><h4>{name}</h4><div class="bggrid">'
                    '<div class="bg" style="background:#26221c">'
                    f'<svg width="120" viewBox="0 0 120 60"><defs>'
                    f'<filter id="emb-{d}"><feDropShadow dx="0" dy="1.2" stdDeviation="0" flood-color="#57503f"/>'
                    f'<feDropShadow dx="0" dy="-1.2" stdDeviation="0" flood-color="#0b0906"/></filter></defs>'
                    f'<g filter="url(#emb-{d})" fill="#2b261f">{svg_body(d, "favicon.svg")[1].replace("<g", "<g")}</g></svg></div>'
                    '<div class="bg" style="background:#cfc8b8">'
                    f'<svg width="120" viewBox="0 0 120 60"><g fill="#b9b1a0">{svg_body(d, "favicon.svg")[1]}</g></svg></div>'
                    '</div></div>')
    rows.append('</div><p class="frame-note">Surface studies (emboss = dual offset shadow, engrave = '
                'inset tonal shift). The mark itself carries no effect — the surface does.</p></section>')

    rows.append('<section><h2>7 · Monochrome print</h2><div class="strip">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="study"><h4>{name}</h4><div class="bggrid">'
                    f'<div class="bg mono">{mark(d, "lockup-horizontal-on-light.svg", 130)}</div>'
                    f'<div class="bg mono2">{mark(d, "lockup-horizontal.svg", 130)}</div>'
                    '</div></div>')
    rows.append('</div></section>')

    rows.append('<section><h2>8 · Large-format signage</h2>')
    for d, name, _ in DIRS:
        rows.append(f'<h3>{name}</h3><div class="large dark2" style="justify-content:flex-start">'
                    f'<div style="width:100%;background:#1b1814;border:1px solid #2a2724;padding:34px 40px">'
                    f'{mark(d, "lockup-horizontal.svg", 430)}</div></div>')
    rows.append('<p class="frame-note">Wall panel at viewing distance, flat render.</p></section>')

    rows.append('<section><h2>9 · Website opening sequence (static frames)</h2><div class="strip">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="study"><h4>{name}</h4>'
                    '<div style="width:100%;aspect-ratio:16/10;background:#0d0c0b;border:1px solid #2a2724;'
                    'padding:18px;display:flex;flex-direction:column;justify-content:space-between">'
                    f'<div>{mark(d, "lockup-horizontal.svg", 96)}</div>'
                    '<div style="font:500 17px/1.18 Newsreader,Georgia,serif;color:#ece8e0">'
                    'The details of a business <em style="color:#c7b299">are never small.</em></div>'
                    '<div style="font-size:8px;color:#8f8b82">opening frame · headline scale study</div>'
                    '</div></div>')
    rows.append('</div><p class="frame-note">Opening-frame composition study. The live opening '
                'sequence is not modified by this exploration.</p></section>')

    body = '\n'.join(rows)
    html = page('Sornio identity — real-world application studies',
                'Sornio · W13.1 · visual brand studies — provisional, not founder-approved',
                'Every candidate tested under identical conditions in realistic applications: '
                'navigation, favicons, application icons, stationery, packaging, surfaces, print and '
                'signage. These are visual brand studies, not released products or merchandise. '
                'Renders are deliberately flat so no presentation effect can hide a weakness.',
                body,
                'Back to the <a href="review.html">comparison board</a>.')
    with open(os.path.join(BASE, 'applications.html'), 'w') as fh:
        fh.write(html)
    print('wrote applications.html')


# ------------------------------------------------------------- integration --
def build_integration():
    rows = []
    rows.append('<section><h2>1 · The candidates in the production header</h2>'
                '<p class="lede">The real chrome vocabulary — graphite bar, the live navigation '
                'words, the champagne action — with each candidate\'s horizontal lockup at true '
                'production scale (132px).</p>')
    for d, name, _ in DIRS:
        rows.append(f'<h3>{name}</h3><div class="navbar">'
                    f'{mark(d, "lockup-horizontal.svg", 132)}'
                    '<nav><span>Product</span><span>Reliability</span><span>Downloads</span>'
                    '<span>About</span><span>Support</span>'
                    '<span class="cta">Request preview access</span></nav></div>')
    rows.append('</section>')

    rows.append('<section><h2>2 · Favicon in browser chrome</h2><div class="strip">')
    for d, name, _ in DIRS:
        rows.append(f'<div class="study"><h4>{name}</h4>'
                    f'<div class="tabbar" style="width:100%"><span class="fav">{mark(d, "favicon.svg", 16)}</span>'
                    '<span class="tabname">Sornio — business clarity</span></div>'
                    f'<div class="tabbar light" style="width:100%;margin-top:8px">'
                    f'<span class="fav">{mark(d, "favicon.svg", 16)}</span>'
                    '<span class="tabname">Sornio — business clarity</span></div></div>')
    rows.append('</div></section>')

    rows.append('<section><h2>3 · Symbol and sculpture — one visual language</h2>'
                '<p class="lede">The tri-fin sculpture\'s choreography already moves in the system\'s '
                'geometry. A subtle relationship (not a logo animation) keeps the two coherent:</p>'
                '<div class="grid2"><div class="panel"><h3>Shared DNA</h3>'
                '<svg viewBox="0 0 320 180" width="100%" role="img" aria-label="geometry diagram">'
                '<rect width="320" height="180" fill="#171512"/>'
                '<line x1="40" y1="150" x2="150" y2="40" stroke="#c7b299" stroke-width="1.5"/>'
                '<line x1="150" y1="40" x2="150" y2="150" stroke="#4a443a" stroke-width="1" stroke-dasharray="3 3"/>'
                '<path d="M60 150 A 90 90 0 0 1 118 88" stroke="#8f8b82" fill="none" stroke-width="1"/>'
                '<text x="122" y="60" fill="#c7b299" font-size="9" font-family="monospace">k = 0.36 · the fold slant</text>'
                '<text x="62" y="132" fill="#8f8b82" font-size="9" font-family="monospace">key-light arc</text>'
                '<line x1="180" y1="150" x2="260" y2="70" stroke="#ece8e0" stroke-width="2"/>'
                '<line x1="260" y1="70" x2="286" y2="96" stroke="#ece8e0" stroke-width="2"/>'
                '<text x="186" y="168" fill="#8f8b82" font-size="9" font-family="monospace">45° cut · s-terminals and mark tips</text>'
                '</svg>'
                '<p>Two angles carry the brand: the fold slant (the sculpture\'s plane, the F2 left '
                'edge, the fold-dot i) and the 45° cut (the wordmark\'s s-terminals, every mark\'s '
                'tip). The cinematic key-light arc moves along the same slant.</p></div>'
                '<div class="panel"><h3>Integration restraint</h3>'
                '<p>The symbol is recommended for the header lockup, the favicon and application '
                'surfaces only. <strong>Not recommended:</strong> an oversized symbol animation in '
                'the hero, logo particles, or any mark behaviour that competes with the sculpture. '
                'If the founder selects a new identity, the hero choreography may reference the '
                'shared angles silently (light and motion only) — the mark itself stays still.</p>'
                '<p>The tri-fin sculpture and F2 form one language already: the sculpture is the '
                'fin at architectural scale; the mark is the fin at identity scale. The opening '
                'sequence\'s headline-first composition is unchanged in every variant above.</p>'
                '</div></div></section>')

    rows.append('<section><h2>4 · What a future identity switch would touch (not executed)</h2>'
                '<div class="panel"><table class="facts">'
                '<tr><th>swap</th><td>nav lockup · favicon set · app icons · social-preview image · '
                'the identity SVG exports</td></tr>'
                '<tr><th>keep</th><td>the entire Sculptural Precision experience: sculpture, key-light '
                'choreography, chapters, copy, typography, colour, layouts</td></tr>'
                '<tr><th>guard</th><td>every existing browser contract; the switch would be its own '
                'reversible change with before/after captures — authorised separately by the founder</td></tr>'
                '</table><p>This page is an isolated preview. No website code was changed to make it.</p>'
                '</div></section>')

    body = '\n'.join(rows)
    html = page('Sornio identity — website integration previews',
                'Sornio · W13.1 · isolated preview variants — the live site is unchanged',
                'How the candidates interact with the W13 website vocabulary: the production header, '
                'browser chrome, and the geometry the sculpture\'s choreography already speaks. The '
                'existing live identity remains in place until explicit founder approval.',
                body,
                'Back to the <a href="review.html">comparison board</a>.')
    with open(os.path.join(BASE, 'integration.html'), 'w') as fh:
        fh.write(html)
    print('wrote integration.html')


if __name__ == '__main__':
    build_review()
    build_applications()
    build_integration()
