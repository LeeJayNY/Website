#!/usr/bin/env python3
"""Draw the goatee and moustache onto the avatar.

Reads images/logo.jpeg (never modified) and writes:
    images/avatar-goatee.png        full size, lossless
    images/avatar-goatee.webp       880px, used in the homepage hero
    images/avatar-goatee-head.webp  128px head crop, used in the nav

Run from the repository root with Pillow installed:
    python3 tools/make-avatar-goatee.py [--no-moustache]

All coordinates are pixels in the 1024 x 1024 source image.
"""
import math
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

IMAGES = Path(__file__).resolve().parent.parent / 'images'
MOUSTACHE = '--no-moustache' not in sys.argv

SS = 8                          # supersampling for the vector masks
BOX = (392, 356, 520, 460)      # the only region that is touched
SKIN = (242, 199, 182)          # the artwork's flat skin tone
SKIN_LUM = 210.0

FILL = (86, 66, 57)             # dark brown, a touch warmer than the head hair
SHADE = (58, 43, 38)            # the hair's own shadow tone
LINE = (24, 14, 12)             # the thin inner lines (mouth, nostril)
INK = (8, 4, 6)                 # the heavy outer contour
MOUSTACHE_FILL = (124, 95, 83)  # lighter than the goatee, like the real one
BULGE = 2.4                     # how far the beard pushes the chin silhouette out, px

W, H = BOX[2] - BOX[0], BOX[3] - BOX[1]


def spline(pts, n=24):
    """Catmull-Rom spline through pts, returned as a dense polyline."""
    p = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        for s in range(n):
            t = s / n
            t2, t3 = t * t, t * t * t
            out.append(tuple(
                0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2
                       + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)
                for k in (0, 1)))
    out.append(tuple(pts[-1]))
    return out


def to_ss(pts):
    return [((x - BOX[0]) * SS, (y - BOX[1]) * SS) for x, y in pts]


def poly_mask(pts, soften=0.45):
    m = Image.new('L', (W * SS, H * SS), 0)
    ImageDraw.Draw(m).polygon(to_ss(pts), fill=255)
    return m.resize((W, H), Image.BOX).filter(ImageFilter.GaussianBlur(soften))


def stroke_mask(pts, width, taper=(False, False), soften=0.4):
    """Round-capped stroke that can taper to a point at either end, like a brush line."""
    m = Image.new('L', (W * SS, H * SS), 0)
    d = ImageDraw.Draw(m)
    q = to_ss(pts)
    n = len(q)
    for i, (x, y) in enumerate(q):
        t = i / (n - 1)
        k = 1.0
        if taper[0]:
            k = min(k, 0.35 + t / 0.18)
        if taper[1]:
            k = min(k, 0.35 + (1 - t) / 0.18)
        r = width * SS * k / 2
        d.ellipse([x - r, y - r, x + r, y + r], fill=255)
    return m.resize((W, H), Image.BOX).filter(ImageFilter.GaussianBlur(soften))


def offset(pts, dist):
    """Push a polyline sideways (to its left when walking along it) by dist(t)."""
    out = []
    n = len(pts)
    for i, (x, y) in enumerate(pts):
        x0, y0 = pts[max(i - 1, 0)]
        x1, y1 = pts[min(i + 1, n - 1)]
        dx, dy = x1 - x0, y1 - y0
        length = math.hypot(dx, dy) or 1.0
        d = dist(i / (n - 1))
        out.append((x + dy / length * d, y - dx / length * d))
    return out


src = Image.open(IMAGES / 'logo.jpeg').convert('RGB')
reg = src.crop(BOX)

# Where is skin? Paint is clipped to it, so nothing spills over the outline onto the background.
skin = Image.new('L', (W, H), 0)
sp, rp = skin.load(), reg.load()
for y in range(H):
    for x in range(W):
        r, g, b = rp[x, y]
        if r > 150 and g > 95 and r > g > b - 6 and r - b > 28:
            sp[x, y] = 255
allowed = skin.filter(ImageFilter.MaxFilter(5))  # skin plus the inner half of the outline

# How much black ink already sits on each pixel? Multiplying the new fill by this keeps the
# original line work, and its anti-aliasing, on top of the beard.
ink = reg.convert('L').point(lambda v: min(255, int(v * 255 / (SKIN_LUM * 0.70))))

# ---- shapes ----------------------------------------------------------------
# Cheek-side edge: continues the lower-lip line back to the jaw, with two small tufts.
rear = spline([(445.0, 408.3), (451.0, 407.4), (457.0, 408.0), (461.5, 409.9), (463.0, 408.4), (467.5, 410.6),
               (471.5, 413.6), (473.2, 412.4), (476.5, 416.2), (479.6, 420.2), (482.8, 423.2)])
beyond_jaw = [(487, 427), (478, 437), (466, 443)]

# The chin contour as drawn in the original (centre of the black line), from lip to jaw.
chin = spline([(432.0, 410.2), (435.6, 414.4), (439.2, 419.6), (440.8, 425.0), (442.8, 430.2), (446.6, 434.6),
               (452.0, 436.9), (459.0, 437.6), (466.0, 436.8)])


def bulge(t):
    """Nothing at the lip or the jaw, most at the point of the chin."""
    return BULGE * math.sin(math.pi * t) ** 0.8 * (1.0 + 0.25 * math.exp(-((t - 0.52) / 0.08) ** 2))


# A beard has volume, so the silhouette moves out slightly and the outline is redrawn there.
contour = offset(chin, lambda t: -bulge(t))
goatee = poly_mask(rear + beyond_jaw + contour[::-1] + [(436, 408.4)])
grow = poly_mask(chin + contour[::-1], soften=0.3)      # the new sliver outside the old line
old_line = stroke_mask(chin[:-14], 5.2, soften=0.3)     # the old contour, painted over
contour_line = stroke_mask(contour + [(469.5, 436.6)], 3.3)
allowed = ImageChops.lighter(allowed, ImageChops.lighter(grow, old_line))
ink = ImageChops.lighter(ink, ImageChops.lighter(grow, old_line))
ink_rgb = Image.merge('RGB', (ink, ink, ink))


def depth(t):
    u = min(1.0, max(0.0, (t - 0.30) / 0.45))
    return (4.2 + BULGE) * u * u * (3 - 2 * u)


# Cel shading: a darker crescent under the chin, tapering away towards the lip.
start = int(len(contour) * 0.30)
shade = poly_mask(contour[start:] + [(473.5, 432.0), (478.0, 428.0), (483.5, 424.0)]
                  + [(482.2, 422.6), (478.8, 421.6), (475.0, 424.2)] + offset(contour, depth)[start:][::-1])

rear_line = stroke_mask(rear, 2.1, taper=(False, True))

# Moustache: a slim wedge resting on the existing mouth line.
mouth = [(421.0, 395.8), (425.0, 395.0), (430.0, 394.0), (435.0, 392.4), (440.0, 390.6), (445.0, 389.2),
         (448.0, 388.0), (450.5, 386.4)]
moustache_top = spline([(455.6, 388.2), (453.6, 385.6), (450.0, 383.9), (444.0, 385.2), (437.0, 387.6),
                        (430.0, 389.8), (424.0, 391.4), (418.5, 391.2), (413.0, 388.0)])
moustache = poly_mask(spline(mouth) + moustache_top)

# ---- paint -----------------------------------------------------------------
out = reg.copy()


def lay(colour, mask, keep_ink=True, clip=True):
    global out
    layer = Image.new('RGB', (W, H), colour)
    if keep_ink:
        layer = ImageChops.multiply(layer, ink_rgb)
    out = Image.composite(layer, out, ImageChops.multiply(mask, allowed) if clip else mask)


lay(FILL, goatee)
lay(SHADE, ImageChops.multiply(shade, goatee))
lay(INK, contour_line, keep_ink=False, clip=False)
lay(LINE, rear_line, keep_ink=False)
if MOUSTACHE:
    lay(MOUSTACHE_FILL, moustache)

# The JPEG source has a faint bright halo around its ink lines. Against skin it is invisible,
# but next to the new dark fill it reads as a pale sliver, so flatten it near the beard.
near = ImageChops.subtract(goatee.filter(ImageFilter.MaxFilter(9)), goatee.point(lambda v: 255 if v > 24 else 0))
op, npx = out.load(), near.load()
for y in range(H):
    for x in range(W):
        if npx[x, y] > 128 and sp[x, y] and sum(op[x, y]) / 3 > SKIN_LUM + 3:
            op[x, y] = SKIN

result = src.copy()
result.paste(out, BOX[:2])
print('changed region:', ImageChops.difference(src, result).getbbox())

result.save(IMAGES / 'avatar-goatee.png', optimize=True)
result.resize((880, 880), Image.LANCZOS).save(IMAGES / 'avatar-goatee.webp', quality=86, method=6)
result.crop((380, 208, 652, 480)).resize((128, 128), Image.LANCZOS).save(
    IMAGES / 'avatar-goatee-head.webp', quality=88, method=6)
print('wrote avatar-goatee.png, avatar-goatee.webp, avatar-goatee-head.webp to', IMAGES)
