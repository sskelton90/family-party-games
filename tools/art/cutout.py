# Cut a sticker character off its off-white background and redraw a clean white sticker border.
# Needs pillow, numpy and scipy (e.g. `uv venv && uv pip install pillow numpy scipy`). Never commit the source photos.
# usage: cutout.py in.jpg out.webp [height]
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
src, dst = sys.argv[1], sys.argv[2]; H = int(sys.argv[3]) if len(sys.argv) > 3 else 480
im = Image.open(src).convert("RGB"); a = np.asarray(im).astype(np.float32)
lum = a.mean(2); sat = a.max(2) - a.min(2)
ink = (lum < 110) | (sat > 60)                     # navy outline, eyes, nose, red/green bits
ink = nd.binary_closing(ink, iterations=2)
lab, n = nd.label(ink); sizes = nd.sum(ink, lab, range(1, n + 1))
keep = np.isin(lab, 1 + np.flatnonzero(sizes > 40))  # drop JPEG specks, keep motion lines
body = nd.binary_fill_holes(keep)
# the white sticker border: distance from the character, soft 1.5px edge
dist = nd.distance_transform_edt(~body)
R = 0.026 * a.shape[1]                              # border width ~ the original's
alpha = np.clip((R + 0.75 - dist) / 1.5, 0, 1)
out = a.copy()
border = (~body)
out[border] = 255                                   # border is pure white, no grey shadow
rgba = np.dstack([out, alpha * 255]).clip(0, 255).astype(np.uint8)
img = Image.fromarray(rgba, "RGBA"); img = img.crop(img.getbbox())
w = round(img.width * H / img.height); img = img.resize((w, H), Image.LANCZOS)
img.save(dst, "WEBP", quality=88, method=6)
print(dst, img.size)
