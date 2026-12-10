"""Composes W12.3 vs W12.4 side-by-side boards from captured screenshots.

Usage: python3 scripts/w12-4-compare.py /tmp  (directory holding cmp-*.png)
Output: artifacts/w12-4/compare-*.png
"""
import sys, os
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else "/tmp"
out = "artifacts/w12-4"
os.makedirs(out, exist_ok=True)
LABEL_H = 44
font = ImageFont.load_default(size=20)
small = ImageFont.load_default(size=16)


def board(name, pairs, scale_to=None):
    imgs = [Image.open(os.path.join(src, f)) for pair in pairs for f in pair]
    widths = [im.width for im in imgs]
    col = max(widths)
    rows = len(pairs)
    row_h = max(im.height for im in imgs)
    canvas = Image.new("RGB", (col * 2 + 3, (row_h + LABEL_H) * rows), (10, 10, 9))
    draw = ImageDraw.Draw(canvas)
    for r, (a, b) in enumerate(pairs):
        for c, path in enumerate((a, b)):
            im = Image.open(os.path.join(src, path))
            y = r * (row_h + LABEL_H)
            canvas.paste(im, (c * (col + 3), y + LABEL_H))
            label = "W12.3  (6425451)" if c == 0 else "W12.4"
            draw.text((c * (col + 3) + 12, y + 12), label, fill=(210, 204, 193), font=font)
        draw.line([(0, r * (row_h + LABEL_H) + LABEL_H - 1), (canvas.width, r * (row_h + LABEL_H) + LABEL_H - 1)], fill=(40, 38, 35))
    canvas.save(os.path.join(out, name), optimize=True)
    print(name, canvas.size)


for vp, (w, h) in {"390": (390, 844), "768": (768, 1024), "1440": (1440, 1000), "1920": (1920, 1080)}.items():
    board(f"compare-hero-{vp}.png", [(f"cmp-w12-3-{vp}.png", f"cmp-w12-4-{vp}.png")])

board("compare-narrative-1440.png", [("cmp-w12-3-mid.png", "cmp-w12-4-mid.png")])
