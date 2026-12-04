"""Character style proposals v001: the same five portraits drawn in four styles, so the producer can choose.

Portraits: widow (calm), widow (scared), the dead husband, the priest, a young man.
Styles:
  A  Clean      - today's puppets without the face spots: flat skin, clean outline, small soft blush.
  B  Bold flat  - big round heads, thick outline, big white eyes, no shading at all (very readable on a phone).
  C  Storybook  - soft painted look: no hard shapes on the face, one soft light-to-shadow gradient, small eyes with lids.
  D  Nordic folk - woodcut/folk-art shapes, limited palette (indigo, rust, ochre, cream), patterned shawl.
Usage: python3 -I make_styles.py OUT_DIR
"""
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.abspath(sys.argv[1])
os.makedirs(OUT, exist_ok=True)
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
ANTON = os.path.join(ROOT, "DB_COOPER/09_DELIVERABLES/tools/fonts/Anton-Regular.ttf")
SS = 2
PW, PH = 460, 560          # one portrait (1x)
INK = (26, 20, 30)


def smooth(pts, n=8):
    out, m = [], len(pts)
    for i in range(m):
        p0, p1, p2, p3 = pts[(i - 1) % m], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]
        for k in range(n):
            u = k / n
            out.append(tuple(.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u +
                                   (-a + 3 * b - 3 * c + d) * u ** 3) for a, b, c, d in zip(p0, p1, p2, p3)))
    return out


class P:
    """Pen at supersampling, origin top-left of a portrait."""

    def __init__(self, img):
        self.img, self.d = img, ImageDraw.Draw(img)

    def s(self, v):
        return v * SS

    def E(self, x, y, rx, ry, fill, ol=INK, w=4):
        self.d.ellipse([(x - rx) * SS, (y - ry) * SS, (x + rx) * SS, (y + ry) * SS], fill=fill, outline=ol,
                       width=round(w * SS) if ol else 0)

    def PL(self, pts, fill, ol=INK, w=4):
        Q = [(x * SS, y * SS) for x, y in pts]
        if fill is not None:
            self.d.polygon(Q, fill=fill)
        if ol:
            self.d.line(Q + [Q[0], Q[1]], fill=ol, width=round(w * SS), joint="curve")

    def LN(self, pts, fill, w):
        self.d.line([(x * SS, y * SS) for x, y in pts], fill=fill, width=round(w * SS), joint="curve")


def soft(img, shape_fn, color, blur, alpha=1.0, clip=None):
    """Paint a blurred shape (soft shading / blush) onto img, optionally clipped to a mask."""
    m = Image.new("L", img.size, 0)
    shape_fn(ImageDraw.Draw(m))
    m = m.filter(ImageFilter.GaussianBlur(blur * SS)).point(lambda v: int(v * alpha))
    if clip is not None:
        m = Image.fromarray((np.asarray(m, np.float32) * np.asarray(clip, np.float32) / 255).astype(np.uint8))
    img.paste(Image.new("RGB", img.size, color), (0, 0), m)


def face_mask(size, cx, cy, rx, ry):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).ellipse([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], fill=255)
    return m


# ===================================== shared costume pieces (all styles) ======================================
def costume(p, who, pal, w):
    cx = PW / 2
    if who in ("widow_calm", "widow_scared"):
        p.PL(smooth([(cx - 150, PH), (cx - 140, 420), (cx - 70, 372), (cx + 70, 372), (cx + 140, 420), (cx + 150, PH)]), pal["cloak"], INK, w)
    elif who == "husband":
        p.PL(smooth([(cx - 160, PH), (cx - 150, 420), (cx - 60, 376), (cx + 60, 376), (cx + 150, 420), (cx + 160, PH)]), pal["coat_dead"], INK, w)
        p.PL([(cx - 30, 380), (cx + 30, 380), (cx, 440)], pal["shirt_dead"], INK, w * .7)
    elif who == "priest":
        p.PL(smooth([(cx - 160, PH), (cx - 150, 420), (cx - 60, 380), (cx + 60, 380), (cx + 150, 420), (cx + 160, PH)]), pal["robe"], INK, w)
        p.E(cx, 392, 110, 34, pal["ruff"], INK, w * .8)
        for k in range(-90, 100, 18):
            p.LN([(cx + k, 368), (cx + k * 1.05, 418)], pal["ruff_sh"], 2.5)
    else:
        p.PL(smooth([(cx - 150, PH), (cx - 140, 420), (cx - 60, 380), (cx + 60, 380), (cx + 140, 420), (cx + 150, PH)]), pal["coat_youth"], INK, w)
        p.PL([(cx - 26, 382), (cx + 26, 382), (cx, 430)], (236, 230, 216), INK, w * .7)


def headwear(p, who, pal, w, cx, cy, R, front):
    """front=False draws the parts behind the face, True the parts in front."""
    if who.startswith("widow"):
        if not front:
            p.PL(smooth([(cx - R * 1.32, cy + R * .7), (cx - R * 1.38, cy - R * .4), (cx - R * .8, cy - R * 1.32),
                         (cx + R * .6, cy - R * 1.36), (cx + R * 1.3, cy - R * .6), (cx + R * 1.3, cy + R * .7),
                         (cx + R * .3, cy + R * 1.3), (cx - R * .5, cy + R * 1.3)]), pal["scarf"], INK, w)
        else:   # the scarf's front edge covers the top of the forehead like a band
            band = smooth([(cx - R * 1.02, cy - R * .2), (cx - R * .85, cy - R * .75), (cx, cy - R * 1.1),
                           (cx + R * .85, cy - R * .75), (cx + R * 1.02, cy - R * .2), (cx + R * .6, cy - R * .52),
                           (cx, cy - R * .62), (cx - R * .6, cy - R * .52)], 6)
            p.PL(band, pal["scarf"], INK, w * .8)
            p.PL(smooth([(cx - R * .24, cy + R * 1.12), (cx + R * .24, cy + R * 1.12), (cx + R * .16, cy + R * 1.5),
                         (cx - R * .18, cy + R * 1.44)]), pal["scarf"], INK, w * .8)
    elif who == "husband" and front:
        top = cy - R * .78
        p.PL([(cx - R * 1.25, top), (cx + R * 1.25, top), (cx + R * 1.25, top + R * .2), (cx - R * 1.25, top + R * .2)], pal["hat"], INK, w)
        p.PL([(cx - R * .7, top + 2), (cx + R * .7, top + 2), (cx + R * .6, top - R * .95), (cx - R * .6, top - R * .95)], pal["hat"], INK, w)
    elif who == "youth" and front:
        p.PL(smooth([(cx - R * 1.05, cy - R * .42), (cx - R * .9, cy - R * 1.05), (cx + R * .4, cy - R * 1.15),
                     (cx + R * 1.25, cy - R * .55), (cx + R * .9, cy - R * .4)]), pal["cap"], INK, w)
    elif who == "priest" and front:
        p.PL(smooth([(cx - R * .95, cy - R * .1), (cx - R * .85, cy - R * .7), (cx - R * .5, cy - R * .9),
                     (cx - R * .6, cy - R * .5), (cx - R * .75, cy - R * .05)]), pal["hair_grey"], None)
        p.PL(smooth([(cx + R * .95, cy - R * .1), (cx + R * .85, cy - R * .7), (cx + R * .5, cy - R * .9),
                     (cx + R * .6, cy - R * .5), (cx + R * .75, cy - R * .05)]), pal["hair_grey"], None)


# ============================================ the four face styles ============================================
def face_A(img, p, who, pal, cx, cy, R):
    """Clean: today's look, flat skin, no spots. Blush = a soft, small blur; dead = cool skin + dark eye sockets."""
    dead = who == "husband"
    skin = pal["dead"] if dead else pal["skin"]
    p.E(cx, cy, R, R * 1.05, skin, INK, 4)
    clip = face_mask(img.size, cx, cy, R, R * 1.05)
    scared = who == "widow_scared"
    ey = cy - R * .05
    for s in (-1, 1):
        ex = cx + s * R * .38
        if dead:
            soft(img, lambda d, ex=ex: d.ellipse([(ex - 24) * SS, (ey - 26) * SS, (ex + 24) * SS, (ey + 26) * SS], fill=255),
                 (70, 78, 84), 8, .8, clip)
            p.E(ex, ey, 13, 15, (14, 12, 18), None)
            p.E(ex + 3, ey - 3, 3, 3, (230, 236, 226), None)
        else:
            k = 1.35 if scared else 1.0
            p.E(ex, ey, 17 * k, 21 * k, (252, 250, 246), INK, 3)
            pr = 5 if scared else 8
            p.E(ex + 3, ey + 2, pr, pr, INK, None)
            p.E(ex + 5, ey - 1, 2.5, 2.5, (255, 255, 255), None)
        tilt = 12 if (scared or dead) else 0
        p.LN([(ex - 18, ey - 34 - (tilt if s > 0 else 0) * .3), (ex + 18, ey - 34 - (tilt if s < 0 else 0))], pal["brow"], 5)
    if not dead:
        for s in (-1, 1):
            soft(img, lambda d, s=s: d.ellipse([(cx + s * R * .55 - 18) * SS, (cy + R * .32 - 10) * SS,
                                                (cx + s * R * .55 + 18) * SS, (cy + R * .32 + 10) * SS], fill=255),
                 (236, 150, 140), 7, .55, clip)
    p.LN([(cx - 2, cy + R * .18), (cx + 6, cy + R * .3)], pal["line"], 3)
    my = cy + R * .55
    if scared:
        p.E(cx, my, 12, 17, (90, 30, 36), INK, 3)
    elif dead:
        p.LN([(cx - 16, my), (cx + 16, my + 2)], (60, 50, 54), 3)
    else:
        p.LN(smooth([(cx - 18, my - 2), (cx, my + 6), (cx + 18, my - 2), (cx, my + 2)], 4)[:9], (110, 50, 50), 3)


def face_B(img, p, who, pal, cx, cy, R):
    """Bold flat: one flat colour, thick outline, big white eyes, nothing else on the face."""
    dead = who == "husband"
    skin = pal["dead_b"] if dead else pal["skin_b"]
    p.E(cx, cy, R * 1.08, R * 1.08, skin, INK, 7)
    scared = who == "widow_scared"
    ey = cy - R * .02
    for s in (-1, 1):
        ex = cx + s * R * .4
        if dead:
            p.E(ex, ey, 24, 24, (20, 18, 24), INK, 5)
            p.E(ex, ey, 6, 6, (236, 240, 230), None)
        else:
            r = 30 if scared else 24
            p.E(ex, ey, r, r, (255, 255, 255), INK, 5)
            pr = 7 if scared else 11
            p.E(ex + (4 if not scared else 0), ey + 2, pr, pr, INK, None)
        tilt = 14 if (scared or dead) else 0
        p.LN([(ex - 22, ey - 40 - (tilt if s > 0 else 0) * .2), (ex + 22, ey - 40 - (tilt if s < 0 else 0))], INK, 7)
    my = cy + R * .55
    if scared:
        p.E(cx, my, 14, 20, (40, 16, 20), INK, 5)
    elif dead:
        p.LN([(cx - 20, my), (cx + 20, my)], INK, 6)
    else:
        p.LN([(cx - 22, my - 4), (cx, my + 8), (cx + 22, my - 4)], INK, 6)


def face_C(img, p, who, pal, cx, cy, R):
    """Storybook: soft light from the upper left, shadow as a blurred gradient (never a blob), small eyes with lids."""
    dead = who == "husband"
    skin = pal["dead_c"] if dead else pal["skin_c"]
    p.E(cx, cy, R, R * 1.06, skin, pal["line_c"], 3)
    clip = face_mask(img.size, cx, cy, R * .97, R * 1.03)
    soft(img, lambda d: d.ellipse([(cx + R * .1) * SS, (cy - R * 1.2) * SS, (cx + R * 2.2) * SS, (cy + R * 1.4) * SS], fill=255),
         pal["shade_c_dead"] if dead else pal["shade_c"], 34, .4, clip)
    soft(img, lambda d: d.ellipse([(cx - R * .9) * SS, (cy + R * .75) * SS, (cx + R * .9) * SS, (cy + R * 1.6) * SS], fill=255),
         pal["shade_c_dead"] if dead else pal["shade_c"], 18, .45, clip)
    if not dead:
        for s in (-1, 1):
            soft(img, lambda d, s=s: d.ellipse([(cx + s * R * .5 - 26) * SS, (cy + R * .28 - 16) * SS,
                                                (cx + s * R * .5 + 26) * SS, (cy + R * .28 + 16) * SS], fill=255),
                 (232, 140, 130), 14, .25, clip)
    p.E(cx, cy, R, R * 1.06, None, pal["line_c"], 3)
    scared = who == "widow_scared"
    ey = cy - R * .05
    for s in (-1, 1):
        ex = cx + s * R * .36
        if dead:
            soft(img, lambda d, ex=ex: d.ellipse([(ex - 26) * SS, (ey - 20) * SS, (ex + 26) * SS, (ey + 22) * SS], fill=255),
                 (40, 46, 56), 10, .7, clip)
            p.E(ex, ey + 2, 6, 4, (210, 220, 214), None)
        else:
            h = 13 if scared else 9
            p.E(ex, ey, 13, h, (250, 246, 240), pal["line_c"], 2.5)
            p.E(ex + 1, ey + 1, 6, 6 if scared else 5.5, (52, 40, 40), None)
            if not scared:
                p.LN([(ex - 14, ey - 3), (ex, ey - 9), (ex + 14, ey - 3)], pal["line_c"], 3)      # upper lid
        tilt = 10 if (scared or dead) else 0
        p.LN([(ex - 16, ey - 28 - (tilt if s > 0 else 0) * .3), (ex + 16, ey - 28 - (tilt if s < 0 else 0))], pal["brow_c"], 4)
    p.LN([(cx + 2, cy + R * .14), (cx + 7, cy + R * .3), (cx, cy + R * .32)], pal["line_c"], 2.5)
    my = cy + R * .55
    if scared:
        p.E(cx, my, 10, 13, (110, 50, 54), pal["line_c"], 2.5)
    elif dead:
        p.LN([(cx - 14, my), (cx + 14, my + 1)], (70, 64, 66), 2.5)
    else:
        p.LN([(cx - 14, my - 1), (cx, my + 4), (cx + 14, my - 1)], (140, 70, 70), 3)


def face_D(img, p, who, pal, cx, cy, R):
    """Nordic folk: almond eyes, a single nose line, round folk-art cheeks (deliberate, not shading), angular jaw."""
    dead = who == "husband"
    skin = pal["dead_d"] if dead else pal["skin_d"]
    jaw = [(cx - R * .95, cy - R * .4), (cx - R * .8, cy - R * 1.0), (cx, cy - R * 1.12), (cx + R * .8, cy - R * 1.0),
           (cx + R * .95, cy - R * .4), (cx + R * .75, cy + R * .6), (cx, cy + R * 1.08), (cx - R * .75, cy + R * .6)]
    p.PL(smooth(jaw, 5), skin, pal["ink_d"], 5)
    scared = who == "widow_scared"
    ey = cy - R * .08
    for s in (-1, 1):
        ex = cx + s * R * .38
        wdt, hgt = (22, 14) if scared else (22, 9)
        if dead:
            p.PL([(ex - 22, ey), (ex, ey - 9), (ex + 22, ey), (ex, ey + 9)], (30, 30, 46), pal["ink_d"], 3)
        else:
            p.PL([(ex - wdt, ey), (ex, ey - hgt), (ex + wdt, ey), (ex, ey + hgt)], (246, 238, 220), pal["ink_d"], 3)
            p.E(ex, ey, 6, 6, pal["ink_d"], None)
        tilt = 10 if (scared or dead) else 0
        p.LN([(ex - 20, ey - 26 - (tilt if s > 0 else 0) * .3), (ex + 20, ey - 26 - (tilt if s < 0 else 0))], pal["ink_d"], 5)
        if not dead:
            p.E(cx + s * R * .55, cy + R * .32, 15, 15, pal["cheek_d"], None)     # folk-art cheek circles
    p.LN([(cx + 2, ey + 6), (cx - 8, cy + R * .3), (cx + 8, cy + R * .32)], pal["ink_d"], 3.5)
    my = cy + R * .58
    if scared:
        p.PL([(cx - 12, my - 6), (cx + 12, my - 6), (cx, my + 14)], (120, 40, 40), pal["ink_d"], 3)
    elif dead:
        p.LN([(cx - 16, my), (cx + 16, my)], pal["ink_d"], 4)
    else:
        p.LN([(cx - 16, my - 2), (cx, my + 4), (cx + 16, my - 2)], (150, 50, 40), 4)


PAL_BASE = dict(skin=(240, 204, 176), dead=(184, 196, 186), brow=(70, 50, 44), line=(196, 150, 128),
                skin_b=(250, 214, 184), dead_b=(176, 196, 184),
                skin_c=(246, 214, 188), dead_c=(190, 200, 192), shade_c=(196, 140, 120), shade_c_dead=(110, 124, 120),
                line_c=(110, 70, 60), brow_c=(96, 66, 54),
                skin_d=(238, 214, 180), dead_d=(186, 194, 182), cheek_d=(214, 96, 70), ink_d=(34, 30, 52),
                cloak=(128, 176, 214), scarf=(238, 234, 224), scarf_sh=(196, 192, 184), coat_dead=(58, 56, 70),
                shirt_dead=(170, 176, 170), robe=(30, 28, 34), ruff=(244, 242, 236), ruff_sh=(200, 198, 190),
                coat_youth=(96, 60, 50), hat=(30, 28, 36), cap=(90, 48, 44), hair_grey=(176, 170, 164))
PAL_D = dict(PAL_BASE, cloak=(66, 98, 150), scarf=(240, 228, 200), scarf_sh=(190, 70, 50), coat_dead=(40, 46, 70),
             robe=(28, 30, 50), coat_youth=(150, 70, 44), cap=(196, 150, 60), hat=(26, 28, 46))
STYLES = [("A", "CLEAN", face_A, PAL_BASE, (32, 36, 56)), ("B", "BOLD FLAT", face_B, PAL_BASE, (40, 44, 70)),
          ("C", "STORYBOOK", face_C, PAL_BASE, (54, 50, 62)), ("D", "NORDIC FOLK", face_D, PAL_D, (238, 226, 200))]
WHO = [("widow_calm", "THE WIDOW"), ("widow_scared", "THE WIDOW, AFRAID"), ("husband", "THE DEAD HUSBAND"),
       ("priest", "THE PRIEST"), ("youth", "A YOUNG MAN")]


def portrait(style, who):
    key, _, face, pal, bg = style
    img = Image.new("RGB", (PW * SS, PH * SS), bg)
    d = ImageDraw.Draw(img)
    for k in range(PH):                          # gentle vertical gradient
        c = tuple(int(v * (1 - .25 * k / PH)) for v in bg)
        d.line([(0, k * SS), (PW * SS, k * SS)], fill=c, width=SS)
    p = P(img)
    w = {"A": 4, "B": 7, "C": 3, "D": 5}[key]
    costume(p, who, pal, w)
    cx, cy, R = PW / 2, 250, 98
    headwear(p, who, pal, w, cx, cy, R, False)
    face(img, p, who, pal, cx, cy, R)
    headwear(p, who, pal, w, cx, cy, R, True)
    if key == "D" and who.startswith("widow"):       # rosemaling dots on the shawl
        for a in range(0, 360, 30):
            x = cx + R * 1.18 * math.cos(math.radians(a))
            y = cy + R * 1.18 * math.sin(math.radians(a))
            if y < cy + R * .9:
                p.E(x, y, 5, 5, (190, 70, 50), None)
    return img.resize((PW, PH), Image.LANCZOS)


def main():
    f_big, f_small = ImageFont.truetype(ANTON, 44), ImageFont.truetype(ANTON, 24)
    rows = []
    for st in STYLES:
        row = Image.new("RGB", (PW * len(WHO), PH + 70), (14, 14, 20))
        d = ImageDraw.Draw(row)
        d.text((20, 10), f"{st[0]}  ·  {st[1]}", font=f_big, fill=(240, 232, 214))
        for k, (who, label) in enumerate(WHO):
            im = portrait(st, who)
            row.paste(im, (k * PW, 70))
            d.text((k * PW + 14, 70 + PH - 36), label, font=f_small, fill=(240, 232, 214), stroke_width=3, stroke_fill=(0, 0, 0))
        row.save(os.path.join(OUT, f"style_{st[0]}_{st[1].replace(' ', '_').lower()}.png"))
        rows.append(row)
    sheet = Image.new("RGB", (rows[0].width, sum(r.height for r in rows)))
    y = 0
    for r in rows:
        sheet.paste(r, (0, y)); y += r.height
    sheet.save(os.path.join(OUT, "character_styles_overview.png"))
    sheet.resize((sheet.width // 2, sheet.height // 2), Image.LANCZOS).save(os.path.join(OUT, "character_styles_overview_small.jpg"), quality=90)
    print("wrote", OUT)


if __name__ == "__main__":
    main()
