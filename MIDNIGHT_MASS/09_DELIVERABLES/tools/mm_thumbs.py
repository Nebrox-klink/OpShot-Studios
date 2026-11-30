"""THE MIDNIGHT MASS: thumbnails (drawn with the film's own puppets; text added in the edit layer).

Usage: python3 -I mm_thumbs.py OUTDIR
"""
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mm_lib import ANTON, Cam, Pen, H, W, man, post, seated, widow  # noqa: E402
import mm_sets as S  # noqa: E402

YEL, RED, WHT, BLK = (255, 212, 0), (222, 34, 30), (255, 255, 255), (0, 0, 0)


def big_text(img, lines, x, y, size, colors, stroke=10):
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(ANTON, size)
    for k, (txt, col) in enumerate(zip(lines, colors)):
        d.text((x, y + k * int(size * 1.08)), txt, font=f, fill=col, stroke_width=stroke, stroke_fill=BLK)


def badge(img, text, x, y):
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(ANTON, 34)
    w = d.textlength(text, font=f)
    d.rounded_rectangle([x, y, x + w + 36, y + 56], 10, fill=RED)
    d.text((x + 18, y + 6), text, font=f, fill=WHT)


def ring(img, cx, cy, rx, ry, width=10):
    d = ImageDraw.Draw(img)
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=RED, width=width)


def arrow(img, x0, y0, x1, y1, width=12):
    d = ImageDraw.Draw(img)
    d.line([(x0, y0), (x1, y1)], fill=RED, width=width)
    a = math.atan2(y1 - y0, x1 - x0)
    L = 40
    p1 = (x1 - L * math.cos(a - .45), y1 - L * math.sin(a - .45))
    p2 = (x1 - L * math.cos(a + .45), y1 - L * math.sin(a + .45))
    d.polygon([(x1, y1), p1, p2], fill=RED)


WCAM = Cam(1360, 540, 2.55)
FCAM = Cam(760, 500, 1.15)


def scr(cam, x, y):
    X, Y = cam.P(x, y)
    return X / 2, Y / 2


def scene_whisper():
    """The widow in her pew, her dead husband leaning to her ear; dead faces in the pews behind."""
    cam = WCAM
    img, pn = S.church_int(cam, 0.4)
    for j, s in enumerate(S.SEATED):
        if j == S.HUSBAND:
            continue
        seated(pn, s["x"], 520, .4, .55, s["hat"], 1.0, True)
    for p in S.PEWS:
        S.pew_back(pn, p)
    widow(pn, 1430, 760, .4, None, 1, "scared", 1.0, cloak="on", hands="clutch")
    man(pn.mirror(1560, -1), 1560, 800, .4, None, 1, "calm", 1, dead=True, lit=1.0, hat="brim", lean=14)
    S.pew_back(pn, 1300, 640, 420)
    return post(img, cam, 0, .4, list(S.INT_LIGHTS) + [(1560, 470, 160, (40, 26, 8))], S.INT_BEAMS, vignette=1.2)


def scene_full_church():
    """The widow in the doorway, the church full of the dead."""
    cam = FCAM
    img, pn = S.church_int(cam, 0.3, door_open=1.0)
    for s in S.SEATED:
        seated(pn, s["x"], 520, .3, .9, s["hat"], 1.0, True)
    for p in S.PEWS:
        S.pew_back(pn, p)
    widow(pn, 330, 700, .3, None, 1, "scared", 1.0, cloak="on", hands="clutch")
    return post(img, cam, 0, .3, list(S.INT_LIGHTS), S.INT_BEAMS, vignette=1.1)


def scene_graves():
    """Morning churchyard: a piece of the light-blue cloak on every grave."""
    cam = Cam(1450, 600, 1.15)
    from mm_film import morning_yard   # noqa: WPS433
    img = morning_yard(cam, .2, 1.0)
    return post(img, cam, 0, .2, [(2400, 200, 500, (60, 44, 20))], [], mood="day", vignette=.9)


def main(out):
    os.makedirs(out, exist_ok=True)
    hx, hy = scr(WCAM, 1560 - 14 - 4, 800 - 118 - 86 - 44)       # the husband's face
    a = scene_whisper()
    big_text(a, ["DON'T", "LOOK BACK"], 40, 30, 150, [WHT, YEL])
    ring(a, hx, hy, 120, 140)
    arrow(a, hx - 60, hy - 330, hx - 30, hy - 160)
    badge(a, "TRUE LEGEND · 1881", 40, 620)
    a.save(os.path.join(out, "MM_thumb_A_dont_look_back.png"))
    fx0, fy = scr(FCAM, 770, 486)
    fx1, _ = scr(FCAM, 1700, 486)
    b = scene_full_church()
    fx1 = min(fx1, 1250)
    big_text(b, ["EVERY SEAT", "WAS TAKEN"], 470, 430, 118, [WHT, YEL])
    ring(b, (fx0 + fx1) / 2, fy, (fx1 - fx0) / 2 + 30, 74)
    badge(b, "BY THE DEAD", 40, 40)
    b.save(os.path.join(out, "MM_thumb_B_every_seat.png"))
    c = scene_whisper()
    big_text(c, ["SHE WENT", "TO CHURCH", "AT MIDNIGHT"], 40, 20, 118, [WHT, WHT, YEL])
    ring(c, hx, hy, 120, 140)
    c.save(os.path.join(out, "MM_thumb_C_midnight.png"))
    print("wrote 3 thumbnails to", out)


if __name__ == "__main__":
    main(sys.argv[1])
