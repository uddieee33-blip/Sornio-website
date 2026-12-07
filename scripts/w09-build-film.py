"""Assemble a directory of real screenshot frames into an animated WebP.

Usage: python w09-build-film.py <frame-dir> <out.webp> <frame-ms>
"""
import os
import sys

from PIL import Image

frame_dir, out_path, frame_ms = sys.argv[1], sys.argv[2], int(sys.argv[3])

names = sorted(n for n in os.listdir(frame_dir) if n.endswith('.png'))
if not names:
    raise SystemExit(f'no frames in {frame_dir}')

frames = []
for name in names:
    img = Image.open(os.path.join(frame_dir, name)).convert('RGB')
    # Keep the recording light: half resolution is still legible for scroll review.
    if img.width > 900:
        img = img.resize((img.width // 2, img.height // 2), Image.LANCZOS)
    frames.append(img)

frames[0].save(
    out_path,
    save_all=True,
    append_images=frames[1:],
    duration=frame_ms,
    loop=0,
    format='WEBP',
    quality=78,
    method=4,
)

size = os.path.getsize(out_path)
print(f'{out_path}: {len(frames)} frames, {size / 1024:.0f} KB, {frames[0].size}')
