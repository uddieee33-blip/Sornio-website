"""Turns a DevTools screencast JPEG sequence into an animated GIF.

The sequence is a real-time capture of a scripted scroll (see
scripts/capture-w12-4.mjs). It plays here at 6 fps, which is roughly the rate
software WebGL could deliver frames in this environment — it is evidence of the
motion's *sequence*, not of real-device frame rate.

Usage: python3 scripts/w12-4-screencast-gif.py artifacts/w12-4/screencast-mobile-390 out.gif
"""
import glob, os, sys
from PIL import Image

src, dest = sys.argv[1], sys.argv[2]
files = sorted(glob.glob(os.path.join(src, "frame-*.jpg")))
frames = [Image.open(f).convert("RGB") for f in files]
if not frames:
    raise SystemExit(f"no frames in {src}")
# Downscale to keep the artefact small; keep the aspect ratio.
w, h = frames[0].size
scale = min(1.0, 720 / max(w, h))
frames = [f.resize((round(w * scale), round(h * scale)), Image.LANCZOS) for f in frames]
frames[0].save(dest, save_all=True, append_images=frames[1:], duration=160, loop=0, optimize=True)
print(f"{dest}: {len(frames)} frames, {os.path.getsize(dest) / 1024:.0f} kB")
