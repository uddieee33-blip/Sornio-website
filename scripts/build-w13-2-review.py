#!/usr/bin/env python3
"""
Build the W13.2 founder review experience: public/brand/w13-2/review.html

A concise, isolated, private review surface (noindex, unlinked from production
navigation) presenting authentic rendered evidence: real identity renders and
real website captures — not conceptual mockups.

    python3 scripts/build-w13-2-review.py
"""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, 'public', 'brand', 'w13-2')
INK, PAPER, GRAPHITE, CHAMP = '#ECE8E0', '#0D0C0B', '#121110', '#c7b299'


def svg_body(path):
    s = open(path).read()
    vb = re.search(r'viewBox="([^"]+)"', s).group(1)
    m = re.search(r'<g fill="[^"]+">(.*)</g></svg>', s, re.S)
    return vb, (m.group(1) if m else '')


def img(src, w, alt=''):
    return f'<img class="ico" src="{src}" width="{w}" alt="{alt}">'


def mark(path, w, cls='art', title=''):
    vb, body = svg_body(path)
    return (f'<svg class="{cls}" width="{w}" viewBox="{vb}" fill="currentColor" role="img" aria-label="{title}">'
            f'{body}</svg>')


def main():
    o_sym = os.path.join(BASE, 'F2-original', 'symbol.svg')
    r_sym = os.path.join(BASE, 'F2-refined', 'symbol.svg')
    wm = os.path.join(BASE, 'wordmark', 'wordmark.svg')

    s1 = f"""<section><h2>1 · Original F2 versus refined F2</h2>
<p class="lede">Identical scales, identical conditions. The refinement is three
measured changes — a sharper tip junction, a fuller foot, a slightly tighter
sweep — demonstrated at 320 px and at true 16 px. The original is preserved
unchanged as the comparison control.</p>
<div class="grid2">
  <div class="col"><h3>F2 · original (W13.1)</h3>
    <figure class="cell">{mark(o_sym, 240, title='F2 original')}<figcaption>symbol · 240px</figcaption></figure>
    <div class="favsizes" style="justify-content:center;margin-top:14px">
      {img('F2-original/favicon.svg', 32)}{img('F2-original/favicon.svg', 16)}
      <span style="font-size:10.5px;color:var(--mute)">32px · 16px true size</span></div></div>
  <div class="col"><h3>F2 · refined (W13.2 working direction)</h3>
    <figure class="cell">{mark(r_sym, 240, title='F2 refined')}<figcaption>symbol · 240px</figcaption></figure>
    <div class="favsizes" style="justify-content:center;margin-top:14px">
      {img('F2-refined/favicon.svg', 32)}{img('F2-refined/favicon.svg', 16)}
      <span style="font-size:10.5px;color:var(--mute)">32px · 16px true size</span></div></div>
</div>
<table class="facts" style="max-width:760px">
<tr><th>tip</th><td>cut length 7.0 → 6.4, tip raised to y 3.9 — the cut junction reads crisper at 16 px</td></tr>
<tr><th>foot</th><td>base widened (10.2/15.2 → 9.2/15.8) — the form plants instead of leaning</td></tr>
<tr><th>sweep</th><td>bulge control 42.2 → 41.6 — mass sits closer to the wordmark's optical centre</td></tr>
<tr><th>kept</th><td>the left edge at the exact fold slant k = 0.36 · the 45° cut · single-solid
silhouette · every W13.1 file preserved in public/brand/w13-1/</td></tr>
</table></section>"""

    s2 = f"""<section><h2>2 · Final proposed wordmark</h2>
<p class="lede">One measured refinement this round: the r-arm terminal is cut at
45° — the system's own cut angle (s-terminals, every mark tip) — which opens the
rn pair optically and ties the wordmark to the symbol's geometry. rn spacing
recalibrated for the cut (1.2 → 1.35). Everything else is inherited unchanged:
no decorative alterations.</p>
<div class="grid2">
  <div class="large">{mark(wm, 430, title='refined wordmark')}</div>
  <div class="panel"><table class="facts">
  <tr><th>evaluated</th><td>letter spacing · optical kerning · the rn relationship · the io
  relationship · terminal construction · geometric precision vs human character ·
  fold-dot treatment · symbol-to-wordmark proportions</td></tr>
  <tr><th>changed</th><td>r-arm terminal: square → 45° cut · rn 1.2 → 1.35</td></tr>
  <tr><th>kept</th><td>the fold-dot i (evaluated again: it is the system's only typographic
  signature and holds to 14 px — an alternate-dot comparison would not resolve a
  genuine concern, so none is presented) · condensed bowls · 45° s-terminals ·
  sidebearings from W13.1</td></tr>
  <tr><th>standalone</th><td>the wordmark remains readable and elegant without the symbol
  (shown above at 430 px and in every favicon/lockup row below)</td></tr>
  </table></div>
</div></section>"""

    s3 = f"""<section><h2>3 · Symbol and wordmark lockups</h2><div class="grid2">
  <div class="large">{mark(os.path.join(BASE, 'F2-refined', 'lockup-horizontal.svg'), 430, title='horizontal lockup')}</div>
  <div class="large dark2">{mark(os.path.join(BASE, 'F2-refined', 'lockup-stacked.svg'), 240, title='stacked lockup')}</div>
  <div class="large lightpaper">{mark(os.path.join(BASE, 'F2-refined', 'lockup-horizontal-on-light.svg'), 430, title='lockup on light')}</div>
  <div class="large lightpaper">{mark(os.path.join(BASE, 'F2-refined', 'lockup-stacked-on-light.svg'), 240, title='stacked on light')}</div>
</div></section>"""

    s4 = f"""<section><h2>4 · True-size favicon comparison</h2>
<p class="lede">Actual 16 px pixels in browser-chrome conditions.</p><div class="grid4">"""
    for name, d in (('Control', 'w12-3'), ('F2 original', 'F2-original'), ('F2 refined', 'F2-refined'), ('F2 refined (light)', 'F2-refined')):
        fav = '../w12-3/favicon.svg' if d == 'w12-3' else f'{d}/favicon.svg'
        light = ' light' if 'light' in name else ''
        s4 += (f'<div class="col"><h3>{name}</h3><div class="favrow">'
               f'<div class="tabbar{light}"><span class="fav">{img(fav, 16)}</span><span class="tabname">sornio</span></div>'
               f'<div class="favsizes">{img(fav, 32)}{img(fav, 16)}'
               f'<span style="font-size:10.5px;color:var(--mute)">32 · 16</span></div></div></div>')
    s4 += '</div></section>'

    s5 = """<section><h2>5 · Desktop homepage integration</h2>
<p class="lede">Authentic captures of the reversible preview (the real site with
<code>?identity=f2</code>) — desktop, production header vocabulary.</p>
<div class="grid2">
  <figure class="cell"><img src="captures/f2-home-1440-f0.png" alt="Desktop homepage with the F2 preview identity" width="100%" loading="lazy"><figcaption>W13.2 · F2 preview · 1440px · hero</figcaption></figure>
  <figure class="cell"><img src="captures/control-home-1440-f0.png" alt="Desktop homepage with the current production identity" width="100%" loading="lazy"><figcaption>current production identity · 1440px · hero</figcaption></figure>
</div></section>"""

    s6 = """<section><h2>6 · Mobile homepage integration</h2><div class="grid2">
  <figure class="cell"><img src="captures/f2-home-390-f0.png" alt="Phone homepage with the F2 preview identity" width="100%" loading="lazy"><figcaption>W13.2 · F2 preview · 390×844</figcaption></figure>
  <figure class="cell"><img src="captures/control-home-390-f0.png" alt="Phone homepage with the current identity" width="100%" loading="lazy"><figcaption>current production identity · 390×844</figcaption></figure>
</div></section>"""

    s7 = """<section><h2>7 · Before-and-after website captures</h2>
<p class="lede">The footer brand moment and the closing frame — identical
framing, only the identity differs.</p><div class="grid2">
  <figure class="cell"><img src="captures/f2-footer-1440.png" alt="Footer with F2 identity" width="100%" loading="lazy"><figcaption>after · footer</figcaption></figure>
  <figure class="cell"><img src="captures/control-footer-1440.png" alt="Footer with control identity" width="100%" loading="lazy"><figcaption>before · footer</figcaption></figure>
  <figure class="cell"><img src="captures/f2-home-1440-f1.png" alt="Closing frame with F2 identity" width="100%" loading="lazy"><figcaption>after · closing frame</figcaption></figure>
  <figure class="cell"><img src="captures/control-home-1440-f1.png" alt="Closing frame with control identity" width="100%" loading="lazy"><figcaption>before · closing frame</figcaption></figure>
</div></section>"""

    s8 = f"""<section><h2>8 · Brand system application</h2>
<p class="lede">Social-preview cards and application icons, generated from the
same geometry the site renders (scripts/generate-w13-2-assets.mjs). The
production document already carries the control card; the F2 card is part of
the reversible preview and the switch plan.</p><div class="grid2">
  <figure class="cell"><img src="F2-refined/social-preview-1200x630.png" alt="F2 social preview card" width="100%" loading="lazy"><figcaption>social preview · 1200×630 · F2</figcaption></figure>
  <figure class="cell"><img src="../w12-3/social-preview-1200x630.png" alt="Control social preview card" width="100%" loading="lazy"><figcaption>social preview · 1200×630 · control (live)</figcaption></figure>
  <div class="col"><h3>Application icon</h3><div class="favsizes" style="justify-content:center">
    {img('F2-refined/app-icon-512.svg', 96)}{img('F2-refined/app-icon-180.svg', 64)}
    <span style="font-size:10.5px;color:var(--mute)">512 · 180</span></div></div>
  <div class="col"><h3>Rollback</h3><p>The preview is parameter-gated
  (<code>?identity=f2</code>); production renders the control identity
  byte-identically. Full rollback procedure: docs/reviews/W13-2-REPORT.md §7.</p></div>
</div></section>"""

    s9 = """<section><h2>9 · Performance comparison</h2>
<p class="lede">The W13-era LCP question, settled by controlled comparison
(artifacts/w13-2/perf/investigation.json). Poster-first verified by pixels
from ~250 ms in every scenario; the long-window LCP entry is a software-render
instrument artifact (it survives every toggle: decode mode, canvas presence,
transition CSS, scene deferral, CPU contention).</p>
<table class="facts" style="max-width:820px">
<tr><th>user-visible</th><td>poster pixels ≈ 250 ms · FCP 404–440 ms · scene ready ≈ 1.4 s ·
pixel-matched swap · CLS 0–0.0095 (good)</td></tr>
<tr><th>instrumented</th><td>short-window harness: "LCP" ≈ 440 ms = the nav CTA entry (window
truncated before the IMG entry) · long window: IMG entry 3.8–4.9 s — emitted late by
the software pipeline, matching no visible blank</td></tr>
<tr><th>verdict</th><td>no genuine user-visible regression; the W13.1 "band shift" was a
collection-window artifact. Genuine gains kept: hero fonts at 14 ms, three.js after
first paint, poster-decode-before-scene sequencing (W13.2)</td></tr>
</table></section>"""

    s10 = """<section><h2>10 · Outstanding approval decisions</h2>
<div class="panel rec"><table class="check">
<tr><td>1</td><td><strong>Adopt F2 Blade refined as the signature identity?</strong>
(working direction only until you decide; the live site keeps the current identity)</td></tr>
<tr><td>2</td><td>Confirm the refined wordmark (r-terminal cut + fold-dot kept).</td></tr>
<tr><td>3</td><td>Approve the brand-system applications (social cards, icons) as shown.</td></tr>
<tr><td>4</td><td>Authorise (or defer) the identity switch plan — a separate, reversible
change with its own before/after evidence.</td></tr>
<tr><td>5</td><td>Archive permanence decision (carried from W13, still open).</td></tr>
</table>
<p><strong>F2 is not permanently approved. Nothing here is launch-readiness
evidence.</strong> Technical qualification, creative recommendation, founder
approval and launch readiness remain distinct.</p></div></section>"""

    body = '\n'.join([s1, s2, s3, s4, s5, s6, s7, s8, s9, s10])
    html = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Sornio — W13.2 founder review (private)</title>
<style>
  :root {{ --ink:{INK}; --paper:{PAPER}; --graphite:{GRAPHITE}; --champ:{CHAMP}; --mute:#8f8b82; --line:#2a2724; }}
  * {{ box-sizing:border-box; margin:0; }}
  body {{ background:var(--graphite); color:var(--ink); font:15px/1.6 "IBM Plex Mono", ui-monospace, monospace; padding:48px 40px 96px; }}
  h1 {{ font:500 clamp(28px,3.4vw,44px)/1.12 Newsreader, Georgia, serif; letter-spacing:-0.01em; margin:8px 0 6px; }}
  h2 {{ font:500 22px/1.25 Newsreader, Georgia, serif; margin:64px 0 6px; color:var(--champ); }}
  h3 {{ font:500 15px/1.3 "IBM Plex Mono", monospace; letter-spacing:.14em; text-transform:uppercase; color:var(--champ); margin-bottom:2px; }}
  .kicker {{ letter-spacing:.22em; text-transform:uppercase; font-size:11px; color:var(--mute); }}
  .lede {{ color:var(--mute); max-width:74ch; margin:4px 0 22px; }}
  section {{ margin-top:8px; }}
  .grid4 {{ display:grid; grid-template-columns:repeat(4,1fr); gap:18px; }}
  .grid2 {{ display:grid; grid-template-columns:1fr 1fr; gap:22px; }}
  .col {{ background:var(--paper); border:1px solid var(--line); padding:22px 18px; }}
  .cell {{ display:grid; gap:8px; justify-items:center; }}
  figcaption {{ font-size:10.5px; letter-spacing:.12em; text-transform:uppercase; color:var(--mute); }}
  .art {{ color:var(--ink); display:block; }}
  img {{ display:block; border:1px solid var(--line); }}
  .ico {{ display:inline-block; border:0; border-radius:4px; }}
  .favrow {{ display:grid; gap:10px; }}
  .tabbar {{ display:flex; align-items:center; gap:8px; background:#e9e5da; border:1px solid var(--line); border-radius:6px; padding:6px 10px; width:150px; }}
  .tabbar .tabname {{ color:#444; }}
  .favsizes {{ background:#e9e5da; border-radius:6px; padding:6px 10px; width:max-content; }}
  .tabbar.light {{ background:#e9e5da; }}
  .tabbar.light .art {{ color:{PAPER}; }}
  .tabbar.light .tabname {{ color:#444; }}
  .fav {{ display:inline-flex; }}
  .tabname {{ font-size:11px; color:#ccc; }}
  .favsizes {{ display:flex; gap:12px; align-items:center; }}
  .large {{ background:var(--paper); border:1px solid var(--line); display:flex; align-items:center; justify-content:center; padding:34px; margin-bottom:10px; overflow:auto; }}
  .large.dark2 {{ background:#181613; padding:44px; }}
  .large.lightpaper {{ background:{INK}; }}
  .large.lightpaper .art {{ color:{PAPER}; }}
  .facts {{ margin-top:12px; width:100%; border-collapse:collapse; font-size:11.5px; }}
  .facts th {{ text-align:left; color:var(--mute); font-weight:400; padding:4px 10px 4px 0; width:96px; vertical-align:top; }}
  .facts td {{ padding:4px 0; }}
  .panel {{ background:var(--paper); border:1px solid var(--line); padding:22px 20px; }}
  .rec {{ border-color:{CHAMP}; }}
  .check {{ width:100%; border-collapse:collapse; font-size:12.5px; margin-top:10px; }}
  .check td {{ border-top:1px solid var(--line); padding:9px 8px 9px 0; vertical-align:top; }}
  .check td:first-child {{ width:34px; color:var(--champ); }}
  footer {{ margin-top:72px; color:var(--mute); font-size:11px; max-width:80ch; }}
  footer a {{ color:var(--champ); }}
</style></head>
<body>
<p class="kicker">Sornio · W13.2 founder review · private · provisional — F2 is a working direction, not a permanent approval</p>
<h1>W13.2 review</h1>
<p class="lede">Authentic rendered evidence: real identity renders and real
website captures from the reversible preview. Ten items, in decision order.</p>
{body}
<footer>Generated by scripts/generate-w13-2-identity.py + scripts/build-w13-2-review.py ·
captures from scripts/inspect-w13.mjs (software-rendered Chromium; not physical devices) ·
rollback: docs/reviews/W13-2-REPORT.md §7 · this surface is noindex and unlinked.</footer>
</body></html>
"""
    with open(os.path.join(BASE, 'review.html'), 'w') as fh:
        fh.write(html)
    print('wrote review.html')


if __name__ == '__main__':
    main()
