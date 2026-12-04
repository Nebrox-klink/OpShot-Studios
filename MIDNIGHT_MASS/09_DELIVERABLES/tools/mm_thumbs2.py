"""THE MIDNIGHT MASS: thumbnails v003, for film v006 (widow only, slow-burn).

A  the snatch: she steps out of the church door, the cloak torn back into the dark  -> "DON'T LOOK BACK"
B  the morning: a piece of her cloak on every grave                                    -> "ON EVERY GRAVE"
C  the walk out: her back to the dead, every face in the pews on her                   -> "DON'T TURN AROUND"

Usage: python3 -I mm_thumbs2.py OUTDIR
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mm_lib import Cam, man, post, widow  # noqa: E402
import mm_sets as S  # noqa: E402
import mm_film as F  # noqa: E402
from mm_thumbs import RED, WHT, YEL, arrow, badge, big_text, ring, scr  # noqa: E402

T0 = .4


def scene_snatch():
    cam = Cam(470, 470, 1.55)
    img, pn = F.ext_night(cam, T0)
    S.ground(pn, 600, (28, 34, 44))
    pn.R(120, 230, 520, 600, (150, 156, 176), None)
    arc = [(300 - 90 * math.cos(math.pi * k / 16), 380 - 80 * math.sin(math.pi * k / 16)) for k in range(17)]
    pn.PL([(210, 600)] + arc + [(390, 600)], (6, 6, 12))
    widow(pn, 400, 700, T0, None, 1, "scared", 1.0, cloak="snatch", cloak_k=.42, hands="clutch")
    return post(img, cam, 0, T0, [(300, 470, 160, (20, 26, 50))], [], vignette=1.4), cam


def scene_graves():
    cam = Cam(1120, 650, 1.9)
    img = F.morning_yard(cam, T0, 1.0)
    return post(img, cam, 0, T0, [(2400, 200, 500, (60, 44, 20))], [], mood="day", vignette=1.0), cam


def scene_walk_out():
    cam = Cam(1080, 500, 2.0)
    img, pn = S.church_int(cam, T0)
    F.church_interior_people(pn, T0, lit_all=.75, husband_lit=1.0)
    x = 1190
    widow(pn.mirror(x, -1), x, 760, T0, .5, 1, "scared", 1.0, cloak="on", hands="clutch")
    return post(img, cam, 0, T0, list(S.INT_LIGHTS), S.INT_BEAMS, vignette=1.3, dust=True), cam


def main(out):
    os.makedirs(out, exist_ok=True)
    a, cam = scene_snatch()
    big_text(a, ["DON'T", "LOOK", "BACK"], 790, 30, 150, [WHT, YEL, YEL])
    cx, cy = scr(cam, 305, 470)            # the cloak in mid-air
    ring(a, cx, cy, 120, 90)
    badge(a, "TRUE LEGEND · 1881", 790, 520)
    a.save(os.path.join(out, "MM_thumb_A_dont_look_back.png"))

    b, cam = scene_graves()
    big_text(b, ["ON EVERY", "GRAVE"], 40, 20, 150, [WHT, YEL])
    gx, gy = scr(cam, 1060, 700)            # one scrap of blue cloth
    ring(b, gx, gy, 120, 80)
    arrow(b, gx + 260, gy - 230, gx + 90, gy - 70)
    badge(b, "WHOSE CLOAK?", 40, 360)
    b.save(os.path.join(out, "MM_thumb_B_every_grave.png"))

    c, cam = scene_walk_out()
    big_text(c, ["DON'T", "TURN AROUND"], 40, 20, 140, [WHT, YEL])
    badge(c, "THE DEAD ARE WATCHING", 40, 340)
    c.save(os.path.join(out, "MM_thumb_C_turn_around.png"))
    print("wrote 3 thumbnails to", out)


if __name__ == "__main__":
    main(sys.argv[1])
