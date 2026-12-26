# Cut sticker characters off their off-white background and redraw a clean white sticker border.
# Needs pillow, numpy and scipy (e.g. `uv venv && uv pip install pillow numpy scipy`). Never commit the source photos.
#
#   cutout.py in.jpg out.webp                     one sticker in the picture
#   cutout.py sheet.jpg out-dir/name a b c d      a character sheet: one sticker per name, read left to right,
#                                                 top to bottom, saved as out-dir/name-a.webp …
#   add --head=a,b  to also save name-head.webp (the head and shoulders of pose a) and name-head-b.webp …
#   add --cut=.52  to cut the head pictures lower down, for a toy with a big head (.44 of the way down if left out)
#   add --height=480  for the tallest picture's height (smaller sources are never scaled up)
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd

args = [a for a in sys.argv[1:] if not a.startswith("--")]
opts = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--"))
H = int(opts.get("height", 480))
CUT = float(opts.get("cut", .44))

def character_mask(a):
    lum = a.mean(2); sat = a.max(2) - a.min(2)
    ink = (lum < 110) | (sat > 60)                       # navy outline, eyes, nose, coloured bits
    ink = nd.binary_closing(ink, iterations=2)
    lab, n = nd.label(ink); sizes = nd.sum(ink, lab, range(1, n + 1))
    keep = np.isin(lab, 1 + np.flatnonzero(sizes > max(12, a.shape[0] * a.shape[1] * 4e-5)))   # drop JPEG specks
    return nd.binary_fill_holes(keep)

def sticker(a, body, height):
    """The character in body, with a fresh white border, cropped and scaled to height (never up)."""
    ys, xs = np.nonzero(body); h = ys.max() - ys.min() + 1
    R = .03 * h                                          # border width, in proportion to the character
    pad = int(R + 4)
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, body.shape[0])
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, body.shape[1])
    a, body = a[y0:y1, x0:x1].copy(), body[y0:y1, x0:x1]
    dist = nd.distance_transform_edt(~body)
    alpha = np.clip((R + .75 - dist) / 1.5, 0, 1)        # soft 1.5px edge
    a[~body] = 255                                       # the border is pure white, no grey shadow
    img = Image.fromarray(np.dstack([a, alpha * 255]).clip(0, 255).astype(np.uint8), "RGBA")
    img = img.crop(img.getbbox())
    if img.height > height: img = img.resize((round(img.width * height / img.height), height), Image.LANCZOS)
    return img

def save(img, path):
    img.save(path, "WEBP", quality=88, method=6); print(path, img.size)

a = np.asarray(Image.open(args[0]).convert("RGB")).astype(np.float32)
body = character_mask(a)
if len(args) == 2:
    save(sticker(a, body, H), args[1]); sys.exit()

prefix, names = args[1], args[2:]
# group each sticker's pieces (motion lines, sparkles) by joining what's close, then take the biggest groups
groups, n = nd.label(nd.binary_dilation(body, iterations=max(3, round(a.shape[0] * .012))))
sizes = nd.sum(body, groups, range(1, n + 1))
ids = 1 + np.argsort(sizes)[::-1][:len(names)]
if len(ids) < len(names): sys.exit(f"found {len(ids)} stickers, expected {len(names)}")
cents = {i: nd.center_of_mass(groups == i) for i in ids}
row_h = a.shape[0] / 4                                   # stickers in one row have similar centres
ids = sorted(ids, key=lambda i: (round(cents[i][0] / row_h), cents[i][1]))
masks = {name: body & (groups == i) for name, i in zip(names, ids)}
tallest = max(np.ptp(np.nonzero(m)[0]) for m in masks.values())
for name, m in masks.items():
    save(sticker(a, m, round(H * np.ptp(np.nonzero(m)[0]) / tallest)), f"{prefix}-{name}.webp")
for k, pose in enumerate(opts.get("head", "").split(",") if "head" in opts else []):   # head and shoulders: the top of a pose
    m = masks[pose]; ys = np.nonzero(m)[0]
    cut = ys.min() + int(CUT * (ys.max() - ys.min()))
    m = m.copy(); m[cut:] = False
    line = max(2, round(.012 * (ys.max() - ys.min())))   # an outline along the cut, in the outline's own ink
    ink = a[m & (a.mean(2) < 80)].mean(0) if (m & (a.mean(2) < 80)).any() else np.array([12, 18, 48])
    b = a.copy(); b[cut - line:cut][m[cut - line:cut]] = ink
    save(sticker(b, m, H), f"{prefix}-head.webp" if k == 0 else f"{prefix}-head-{pose}.webp")
