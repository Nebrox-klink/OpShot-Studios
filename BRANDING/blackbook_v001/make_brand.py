"""THE BLACK BOOK TALES: logo options + YouTube banner, drawn in code (no AI generation).

Usage: python3 -I make_brand.py OUT_DIR
Logos: 1600 px drawn, saved 800x800 (YouTube shows them as a circle). Banner: 2560x1440, everything that matters
inside the 1546x423 safe area; device check shows TV / desktop / mobile crops.
"""
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../.."))
sys.path.insert(0, os.path.join(ROOT, "MIDNIGHT_MASS/09_DELIVERABLES/tools"))
ANTON = os.path.join(ROOT, "DB_COOPER/09_DELIVERABLES/tools/fonts/Anton-Regular.ttf")
OUT = os.path.abspath(sys.argv[1])
os.makedirs(OUT, exist_ok=True)

NAVY, NAVY2 = (14, 18, 36), (34, 42, 74)
BOOK, BOOK_HI, BOOK_SH = (24, 22, 28), (52, 48, 58), (10, 9, 12)
GOLD, GOLD_SH = (226, 182, 92), (168, 126, 52)
FLAME, FLAME_IN = (255, 200, 110), (255, 248, 220)
CLOAK = (128, 176, 214)
PAGE = (236, 226, 200)
INK = (8, 8, 12)


def radial_bg(S, inner, outer, cx=.5, cy=.5, r=.62):
    im = Image.new("RGB", (S, S), outer)
    g = Image.new("L", (S, S), 0)
    ImageDraw.Draw(g).ellipse([S * (cx - r), S * (cy - r), S * (cx + r), S * (cy + r)], fill=255)
    g = g.filter(ImageFilter.GaussianBlur(S * .18))
    return Image.composite(Image.new("RGB", (S, S), inner), im, g)


def glow(im, x, y, r, col, k=.8):
    lay = Image.new("RGB", im.size, (0, 0, 0))
    ImageDraw.Draw(lay).ellipse([x - r, y - r, x + r, y + r], fill=tuple(int(c * k) for c in col))
    lay = lay.filter(ImageFilter.GaussianBlur(r * .45))
    return Image.fromarray(__import__("numpy").clip(__import__("numpy").asarray(im, "int16") +
                                                    __import__("numpy").asarray(lay, "int16"), 0, 255).astype("uint8"))


def flame(d, x, y, s, flick=0.0):
    d.polygon([(x, y - 1.6 * s), (x + .55 * s, y - .2 * s), (x + .45 * s, y + .35 * s), (x, y + .6 * s),
               (x - .45 * s, y + .35 * s), (x - .55 * s, y - .2 * s)], fill=FLAME)
    d.ellipse([x - .25 * s, y - .25 * s, x + .25 * s, y + .45 * s], fill=FLAME_IN)


def closed_book(d, cx, cy, w, h, S):
    """Front view of a closed black leather book: spine on the left, gold corners and clasp."""
    lw = max(4, S // 220)
    x0, y0, x1, y1 = cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2
    d.rounded_rectangle([x0 + w * .04, y0 + h * .03, x1 + w * .04, y1 + h * .03], S * .02, fill=PAGE)       # page block
    d.rounded_rectangle([x0, y0, x1, y1], S * .025, fill=BOOK, outline=INK, width=lw)
    d.rectangle([x0, y0, x0 + w * .12, y1], fill=BOOK_SH)
    for yy in (.18, .82):
        d.line([(x0, y0 + h * yy), (x0 + w * .12, y0 + h * yy)], fill=GOLD_SH, width=lw)
    c = w * .16
    for (px, py, sx, sy) in ((x1, y0, -1, 1), (x1, y1, -1, -1), (x0 + w * .12, y0, 1, 1), (x0 + w * .12, y1, 1, -1)):
        d.polygon([(px, py), (px + sx * c, py), (px, py + sy * c)], fill=GOLD, outline=INK)
    d.rounded_rectangle([x1 - w * .03, cy - h * .07, x1 + w * .06, cy + h * .07], S * .01, fill=GOLD, outline=INK, width=lw)
    d.rectangle([x0 + w * .2, y0 + h * .08, x1 - w * .08, y1 - h * .08], outline=GOLD_SH, width=lw)
    return x0, y0, x1, y1


def logo_flame(S=1600):
    im = radial_bg(S, NAVY2, NAVY)
    im = glow(im, S * .52, S * .38, S * .26, (120, 80, 20), .9)
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = closed_book(d, S * .5, S * .56, S * .46, S * .58, S)
    cx = (x0 + S * .46 * .12 + x1) / 2
    flame(d, cx, S * .52, S * .085)
    d.rounded_rectangle([cx - S * .035, S * .57, cx + S * .035, S * .70], S * .008, fill=PAGE, outline=INK, width=6)
    return im


def logo_monogram(S=1600):
    im = radial_bg(S, NAVY2, NAVY)
    im = glow(im, S * .5, S * .5, S * .3, (90, 70, 20), .7)
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = closed_book(d, S * .5, S * .52, S * .48, S * .62, S)
    f = ImageFont.truetype(ANTON, int(S * .34))
    cx = (x0 + S * .48 * .12 + x1) / 2
    d.text((cx, S * .52), "B", font=f, fill=GOLD, anchor="mm", stroke_width=6, stroke_fill=GOLD_SH)
    flame(d, cx + S * .13, S * .32, S * .03)
    return im


def logo_open(S=1600):
    im = radial_bg(S, NAVY2, NAVY)
    d = ImageDraw.Draw(im)
    cx, cy = S * .5, S * .66
    # ghostly smoke rising from the pages, in the cloak's light blue
    smoke = Image.new("L", (S, S), 0)
    sd = ImageDraw.Draw(smoke)
    for k in range(9):
        t = k / 8
        sx = cx + math.sin(t * 5.5) * S * .07
        sy = cy - S * .08 - t * S * .42
        r = S * (.05 + .06 * t)
        sd.ellipse([sx - r, sy - r, sx + r, sy + r], fill=int(220 * (1 - t * .6)))
    smoke = smoke.filter(ImageFilter.GaussianBlur(S * .03))
    im = Image.composite(Image.new("RGB", (S, S), CLOAK), im, smoke)
    d = ImageDraw.Draw(im)
    # two hollow eyes in the smoke
    for ex in (-1, 1):
        d.ellipse([cx + ex * S * .035 - S * .018, S * .30 - S * .024, cx + ex * S * .035 + S * .018, S * .30 + S * .024], fill=NAVY)
    # the open black book
    w, h = S * .64, S * .26
    d.polygon([(cx, cy - h * .35), (cx - w / 2, cy - h * .5), (cx - w / 2, cy + h * .45), (cx, cy + h * .55)], fill=BOOK, outline=INK)
    d.polygon([(cx, cy - h * .35), (cx + w / 2, cy - h * .5), (cx + w / 2, cy + h * .45), (cx, cy + h * .55)], fill=BOOK, outline=INK)
    d.polygon([(cx, cy - h * .28), (cx - w * .46, cy - h * .42), (cx - w * .46, cy + h * .36), (cx, cy + h * .46)], fill=PAGE, outline=INK)
    d.polygon([(cx, cy - h * .28), (cx + w * .46, cy - h * .42), (cx + w * .46, cy + h * .36), (cx, cy + h * .46)], fill=PAGE, outline=INK)
    for side in (-1, 1):
        for r in range(6):
            y = cy - h * .22 + r * h * .11
            d.line([(cx + side * w * .06, y + side * 0), (cx + side * w * .38, y - h * .1)], fill=(150, 130, 110), width=5)
    d.line([(cx, cy - h * .35), (cx, cy + h * .55)], fill=GOLD_SH, width=8)
    return im


def circle_preview(im, size=400):
    im = im.resize((size, size), Image.LANCZOS)
    m = Image.new("L", (size, size), 0)
    ImageDraw.Draw(m).ellipse([0, 0, size - 1, size - 1], fill=255)
    out = Image.new("RGB", (size, size), (255, 255, 255))
    out.paste(im, (0, 0), m)
    return out


# ------------------------------------------------- banner ----------------------------------------------------
def banner(logo):
    import mm_sets as MS
    from mm_lib import Cam, Pen, SS, W as FW, H as FH, post
    BW, BH = 2560, 1440
    # draw the night churchyard with the film's own set at 2x the film frame, then fit to 2560x1440
    cam = Cam(1500, 420, .55)
    img = Image.new("RGB", (FW * SS, FH * SS))
    pn = Pen(ImageDraw.Draw(img), cam)
    MS.sky(pn, cam, "night", .3)
    MS.moon(pn, 620, 150, 50)
    MS.ground(pn, 560, (24, 28, 42), (14, 16, 26))
    MS.church_ext(pn, 2420, 560, .6, glow=.9)
    MS.stone_wall(pn, -300, 3400, 620, 30, (66, 68, 86))
    MS.graves(pn, -200, 3400, 690, 3, day=False)
    lights = [(2420 + wx * .6, 470, 100, (70, 46, 14)) for wx in (-120, 0, 120, 240)]
    scene = post(img, cam, 0, .3, lights, [], vignette=.9)
    im = scene.resize((BW, BH), Image.LANCZOS)
    # darken the middle band so the text reads
    band = Image.new("L", (BW, BH), 0)
    ImageDraw.Draw(band).rectangle([0, BH * .30, BW, BH * .70], fill=150)
    band = band.filter(ImageFilter.GaussianBlur(80))
    im = Image.composite(Image.new("RGB", (BW, BH), (6, 8, 16)), im, band)
    d = ImageDraw.Draw(im)
    sx0, sy0 = (BW - 1546) // 2, (BH - 423) // 2
    lg = circle_preview(logo, 330)
    m = Image.new("L", (330, 330), 0)
    ImageDraw.Draw(m).ellipse([0, 0, 329, 329], fill=255)
    im.paste(lg, (sx0 + 30, sy0 + 46), m)
    d.ellipse([sx0 + 30, sy0 + 46, sx0 + 360, sy0 + 376], outline=GOLD, width=6)
    f1 = ImageFont.truetype(ANTON, 116)
    f2 = ImageFont.truetype(ANTON, 50)
    f3 = ImageFont.truetype(ANTON, 44)
    tx = sx0 + 410
    d.text((tx, sy0 + 40), "THE BLACK BOOK TALES", font=f1, fill=(244, 238, 226), stroke_width=4, stroke_fill=INK)
    d.text((tx + 4, sy0 + 210), "DARK LEGENDS, ANIMATED", font=f2, fill=GOLD, stroke_width=2, stroke_fill=INK)
    bw = d.textlength("SUBSCRIBE", font=f3) + 70
    d.rounded_rectangle([tx, sy0 + 300, tx + bw, sy0 + 380], 14, fill=(214, 38, 32))
    d.text((tx + 35, sy0 + 312), "SUBSCRIBE", font=f3, fill=(255, 255, 255))
    d.text((tx + bw + 30, sy0 + 318), "NEW LEGEND EVERY WEEK", font=ImageFont.truetype(ANTON, 36), fill=(200, 208, 228))
    return im


def device_check(b):
    BW, BH = b.size
    tv = b.resize((960, 540))
    desk = b.crop((0, (BH - 423) // 2, BW, (BH + 423) // 2)).resize((960, int(423 * 960 / BW)))
    mob = b.crop(((BW - 1546) // 2, (BH - 423) // 2, (BW + 1546) // 2, (BH + 423) // 2)).resize((960, int(423 * 960 / 1546)))
    out = Image.new("RGB", (960, 540 + desk.height + mob.height + 40), (255, 255, 255))
    out.paste(tv, (0, 0)); out.paste(desk, (0, 560)); out.paste(mob, (0, 580 + desk.height))
    return out


if __name__ == "__main__":
    logos = {"L1_book_flame": logo_flame(), "L2_book_monogram": logo_monogram(), "L3_open_book_ghost": logo_open()}
    for n, im in logos.items():
        im.resize((800, 800), Image.LANCZOS).save(os.path.join(OUT, n + ".png"))
    sheet = Image.new("RGB", (1260, 440), (255, 255, 255))
    for k, im in enumerate(logos.values()):
        sheet.paste(circle_preview(im), (20 + k * 420, 20))
    sheet.save(os.path.join(OUT, "logo_options_sheet.jpg"), quality=92)
    b = banner(logos["L1_book_flame"])
    b.save(os.path.join(OUT, "blackbook_banner_v001.png"))
    b.save(os.path.join(OUT, "blackbook_banner_v001.jpg"), quality=92)
    device_check(b).save(os.path.join(OUT, "banner_device_check.jpg"), quality=90)
    print("wrote logos + banner to", OUT)
