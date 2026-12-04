"""THE MIDNIGHT MASS, long version (script v003): film v004 = new chapters + the widow's story re-timed.

Usage:
  python3 -I mm_film2.py plan
  python3 -I mm_film2.py stills OUTDIR [beat ...]
  python3 -I mm_film2.py render OUTDIR [jobs]
"""
import math
import os
import subprocess
import sys

os.environ.setdefault("MM_VO", "voice_v002")
os.environ.setdefault("MM_PROMPTS", "voice_prompts_v002.json")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from PIL import Image, ImageDraw  # noqa: E402

import mm_film as F  # noqa: E402  (shots of the widow's story, helpers, render/mix machinery)
import mm_sets as S  # noqa: E402
from mm_lib import (CLOAK, DEAD, INK, SKIN, Cam, Pen, ease, lerp, man, mix, post, seated, smooth,  # noqa: E402
                    text_img, widow)

talk, blink, canvas, ext_night = F.talk, F.blink, F.canvas, F.ext_night


# ============================================== new drawing helpers ==========================================
def silhouette(pn, x, gy, t, walk=None, sc=1.0, col=(20, 18, 28), hat=None, hatcol=(200, 196, 186)):
    """A cloaked figure seen as a dark shape (witches, the crowd in the mound)."""
    bob = 0 if walk is None else 4 * abs(math.sin(walk * math.pi))
    sway = 0 if walk is None else math.sin(walk * math.pi) * 4
    h = 200 * sc
    pn.PL(smooth([(x - 22 * sc, gy - h * .62 - bob), (x + 22 * sc, gy - h * .62 - bob), (x + 46 * sc + sway, gy),
                  (x - 46 * sc + sway, gy)]), col, INK, 2.5)
    pn.E(x + 4 * sc, gy - h * .75 - bob, 26 * sc, 28 * sc, col, INK, 2.5)
    pn.PL(smooth([(x - 30 * sc, gy - h * .66 - bob), (x - 26 * sc, gy - h * .86 - bob), (x + 4 * sc, gy - h * .92 - bob),
                  (x + 32 * sc, gy - h * .82 - bob), (x + 20 * sc, gy - h * .64 - bob)]), col, None)
    if hat == "fine":       # a fine lady's bonnet with a feather
        pn.PL(smooth([(x - 44 * sc, gy - h * .70 - bob), (x - 34 * sc, gy - h * .98 - bob), (x + 10 * sc, gy - h * 1.06 - bob),
                      (x + 48 * sc, gy - h * .90 - bob), (x + 40 * sc, gy - h * .74 - bob)]), hatcol)
        pn.LN([(x - 40 * sc, gy - h * .74 - bob), (x + 40 * sc, gy - h * .78 - bob)], (236, 230, 220), 4)
        pn.LN(smooth([(x + 10 * sc, gy - h * .98 - bob), (x + 40 * sc, gy - h * 1.12 - bob), (x + 60 * sc, gy - h * 1.06 - bob)], 5,
                     False), (236, 230, 220), 4)


def devil(pn, x, gy, t, sc=1.0, walk=None, book=True, recoil=0.0, alpha_dark=1.0):
    """The Devil as a tall dark shape: horns, red eyes, a black book. No other features."""
    bob = 0 if walk is None else 4 * abs(math.sin(walk * math.pi))
    x = x - 40 * recoil
    h = 300 * sc
    body = mix((60, 20, 26), (14, 8, 12), alpha_dark)
    pn.PL(smooth([(x - 30 * sc, gy - h * .66 - bob), (x + 30 * sc, gy - h * .66 - bob), (x + 64 * sc, gy), (x - 64 * sc, gy)]), body)
    hx, hy = x + 4 * sc, gy - h * .78 - bob
    pn.E(hx, hy, 34 * sc, 38 * sc, body)
    for s in (-1, 1):
        pn.PL([(hx + s * 16 * sc, hy - 26 * sc), (hx + s * 34 * sc, hy - 70 * sc), (hx + s * 6 * sc, hy - 34 * sc)], (30, 22, 24))
    glow = .7 + .3 * math.sin(t * 6)
    for s in (-1, 1):
        pn.E(hx + 8 * sc + s * 11 * sc, hy - 2 * sc, 6 * sc, 3.5 * sc, (int(255 * glow), 40, 30), None)
    if book:
        pn.R(x + 30 * sc, gy - h * .45 - bob, x + 78 * sc, gy - h * .30 - bob, (16, 14, 18), INK, 3, 3)


def bell(pn, x, y, ang, sc=1.0):
    ca, sa = math.cos(ang), math.sin(ang)

    def R(px, py):
        return x + (px * ca - py * sa) * sc, y + (px * sa + py * ca) * sc
    pts = [R(-30, 0), R(-36, 40), R(-62, 96), R(62, 96), R(36, 40), R(30, 0)]
    pn.PL(smooth(pts, 6), (150, 118, 60))
    pn.PL([R(-62, 92), R(62, 92), R(62, 104), R(-62, 104)], (120, 92, 46), INK, 2.5)
    pn.E(*R(0, 108), 10 * sc, 10 * sc, (90, 70, 40))
    pn.LN([(x - 80 * sc, y - 4), (x + 80 * sc, y - 4)], (70, 46, 30), 10)


def mound(pn, x, gy, w, h, glow=0.0, transparent=0.0, t=0.0, crowd=0, joy=0.0, wail=0.0):
    base = mix((70, 92, 60), (150, 170, 150), transparent * .6)
    pts = smooth([(x - w, gy), (x - w * .7, gy - h * .55), (x, gy - h), (x + w * .7, gy - h * .55), (x + w, gy)], 10)
    pn.PL(pts, mix(base, (200, 180, 120), glow * .22), INK, 3)
    if crowd:
        for k in range(crowd):
            cx = x - w * .6 + (k + .5) * (w * 1.2 / crowd)
            dh = math.sin(t * (2 + joy * 3) + k) * (4 + 10 * joy) - wail * 12
            silhouette(pn, cx, gy - 10 + dh, t, None, .32, mix((60, 70, 90), (40, 30, 30), wail))
    for k in range(9):      # grass tufts on the mound
        gx = x - w * .8 + k * w * .2
        gyy = gy - h * (1 - ((gx - x) / w) ** 2) * .98
        pn.LN([(gx, gyy), (gx + 4 + 3 * math.sin(t * 2 + k), gyy - 16)], (60, 84, 50), 3)


def youth(pn, x, gy, t, k, walk=None, expr="calm", look=1.0, talk_v=0.0, arm=None, lean=0.0):
    coats = [(150, 70, 44), (66, 98, 150), (196, 150, 60), (40, 46, 70), (120, 56, 40), (90, 110, 80)]
    hats = ["cap", "brim", "cap", "tricorn", "cap", "brim"]
    man(pn, x, gy, t, walk, look, expr, blink(t, k), talk_v, hat=hats[k % 6], coat=coats[k % 6], scale=.92, arm=arm, lean=lean)


def stone(pn, x, y, sc=1.0, col=(132, 132, 138)):
    pn.PL(smooth([(x - 26 * sc, y), (x - 30 * sc, y - 50 * sc), (x - 10 * sc, y - 76 * sc), (x + 14 * sc, y - 74 * sc),
                  (x + 30 * sc, y - 46 * sc), (x + 26 * sc, y)]), col)
    pn.LN([(x - 14 * sc, y - 46 * sc), (x + 10 * sc, y - 52 * sc)], (100, 100, 106), 3)


def lister_land(pn, cam, t, mood="day", church_glow=0.0):
    S.sky(pn, cam, mood, t)
    if mood != "night":
        for k in range(5):        # clouds drifting in the wind
            cx = (k * 640 + t * 40) % 3600 - 600
            pn.E(cx, 120 + (k % 3) * 40, 150, 40, (236, 238, 240) if mood == "day" else (240, 214, 190), None)
    pn.PL([(-2000, 470), (6000, 470), (6000, 500), (-2000, 500)], (110, 136, 156) if mood == "day" else (40, 50, 70), None)
    S.ground(pn, 500, (120, 146, 92) if mood == "day" else ((130, 120, 80) if mood == "dawn" else (26, 32, 40)))
    for k in range(40):
        gx = k * 90 - 400
        pn.LN([(gx, 640 + (k % 4) * 30), (gx + 10 + 8 * math.sin(t * 3 + k), 610 + (k % 4) * 30)],
              (90, 116, 70) if mood == "day" else (60, 60, 50), 3)


# ============================================== chapter 1: where the dead walk ===============================
def sh_coast(t, T, g):
    cam = Cam(lerp(900, 1500, ease(t / T)), 400, .75)
    img, pn = canvas()
    pn = Pen(pn, cam)
    lister_land(pn, cam, t)
    S.farmhouse(pn, 300, 600, .5)
    S.farmhouse(pn, 2100, 590, .4)
    S.church_ext(pn, 1500, 560, .5, 0, day=True)
    S.stone_wall(pn, -600, 3400, 650, 30)
    return post(img, cam, g["i"], t, [], [], mood="day", vignette=.7)


def sh_cheat_stone(t, T, g):
    cam = Cam(900 + 30 * t, 520, 1.3)
    img, pn = ext_night(cam, t)
    S.moon(pn, 1300, 200, 36)
    S.ground(pn, 600, (26, 32, 40))
    x = 820 + 40 * t
    man(pn, x - 70, 760, t, t * 1.2, 1, "uneasy", blink(t), hat="brim", coat=(40, 40, 50), lean=16)
    stone(pn, x + 40, 760, 1.0)
    pn.LN([(x - 140, 770), (x + 10, 770)], (60, 54, 50), 3)      # drag mark
    return post(img, cam, g["i"], t, [(1300, 200, 300, (30, 36, 60))], [])


def sh_ghost_carry(t, T, g):
    cam = Cam(1000, 500, 1.2)
    img, pn = ext_night(cam, t)
    S.ground(pn, 600, (22, 28, 36))
    x = 700 + 50 * t
    man(pn, x, 760, t, t * .7, 1, "sad", 1, dead=True, lit=.7, hat="none", coat=(80, 86, 96), arm="book")
    stone(pn, x + 50, 660, .7)
    out = post(img, cam, g["i"], t, [(x, 600, 200, (20, 30, 40))], [], vignette=1.2)
    fog = Image.new("RGB", out.size, (130, 140, 170))
    m = Image.linear_gradient("L").resize(out.size).point(lambda v: int(v * .35))
    return Image.composite(fog, out, m)


def lake_scene(cam, t, stone_y, ripple_t, wail=0.0):
    img, pn = ext_night(cam, t)
    S.moon(pn, 1400, 160, 40)
    S.ground(pn, 560, (20, 26, 34))
    pn.E(1000, 690, 700, 110, (10, 14, 26), None)                       # the black lake
    pn.E(1400, 690, 40, 10, (180, 190, 210), None)                      # moon reflection
    man(pn, 1000, 840, t, None, 1, "sad", 1, talk=wail, dead=True, lit=.75, hat="none", coat=(80, 86, 96), arm="book")
    pn.PL([(400, 700), (1600, 700), (1600, 900), (400, 900)], (10, 14, 26), None)      # water over his legs
    pn.LN([(330, 700), (1670, 700)], (40, 50, 80), 3)
    if stone_y is not None:
        stone(pn, 1050, stone_y, .7)
    if ripple_t is not None and ripple_t >= 0:
        for k in range(3):
            r = 30 + 90 * (ripple_t * .8 + k * .25)
            pn.E(1050, 702, r, r * .18, None, (90, 110, 150), 3)
    return img


def sh_lake(t, T, g):
    cam = Cam(1000, 600, 1.35)
    up = ease(t / 2.2)
    if t < 3.4:
        sy, rt = lerp(760, 706, up), None
    else:
        k = ease((t - 3.4) / .6)
        sy, rt = lerp(706, 790, k), t - 3.4
    img = lake_scene(cam, t, sy, rt)
    return post(img, cam, g["i"], t, [(1400, 160, 260, (30, 36, 60))], [])


def sh_lake_wail(t, T, g):
    cam = Cam(1004, 590, 2.6)
    img = lake_scene(cam, t, None, t, wail=.55 + .45 * math.sin(t * 5))
    return post(img, cam, g["i"], t, [], [], vignette=1.3)


# ============================================== chapter 2: the Devil's book ==================================
def sh_midsummer(t, T, g):
    cam = Cam(1300, 420, .85)
    img, pn = canvas()
    pn = Pen(pn, cam)
    lister_land(pn, cam, t, "dawn")
    S.church_ext(pn, 1600, 560, 1.0, glow=.6)
    for k in range(5):
        silhouette(pn, 500 + k * 110 + 70 * t, 700, t, t * 2 + k)
    return post(img, cam, g["i"], t, [(1600, 400, 260, (60, 40, 14))], [], mood="day", vignette=1.0)


def sh_tower_bells(t, T, g):
    cam = Cam(640, 380, 1.0)
    img, pn = canvas()
    pn = Pen(pn, cam)
    pn.PL([(-200, -200), (1500, -200), (1500, 900), (-200, 900)], (40, 32, 30), None)
    for bx in range(-100, 1500, 160):
        pn.R(bx, -200, bx + 30, 900, (54, 40, 32))
    pn.R(-200, 560, 1500, 600, (60, 44, 34))
    bell(pn, 460, 200, .5 * math.sin(t * 2.4), 1.2)
    bell(pn, 840, 220, .5 * math.sin(t * 2.4 + 1.5), 1.0)
    for k in range(3):
        silhouette(pn, 300 + k * 260, 760, t, None, .9)
    return post(img, cam, g["i"], t, [(640, 300, 260, (40, 20, 8))], [], vignette=1.3)


def sh_devil_book(t, T, g):
    cam = Cam(640, 400, 1.05)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.book(pn, t, 1.0)
    n = int(t * 3)
    for r in range(min(n, 12)):            # names in blood, unreadable scrawl
        y = 420 - 120 + r * 22
        side = -1 if r % 2 else 1
        xs = 640 + side * 40
        pts = [(xs + side * u * 16, y + 3 * math.sin(u * 2.7 + r)) for u in range(11)]
        pn.LN(pts, (150, 20, 24), 3)
    return post(img, cam, g["i"], t, [(1040, 360, 330, (80, 30, 12))], [], vignette=1.3)


def sh_feast(t, T, g):
    cam = Cam(640, 420, 1.1)
    img, pn = canvas()
    pn = Pen(pn, cam)
    pn.PL([(-200, -200), (1500, -200), (1500, 900), (-200, 900)], (36, 32, 46), None)
    pn.R(140, 470, 1140, 520, (230, 222, 206))
    pn.R(160, 520, 1120, 700, (90, 60, 44))
    spell = 1 - ease((t - T * .55) / 1.0)
    for k in range(5):
        x = 240 + k * 200
        pn.E(x, 470, 70, 18, (240, 236, 226))
        food = mix((110, 76, 40), (226, 150, 60), spell)
        pn.E(x, 455, 46 * (.7 + .3 * spell), 22, food)
        if spell < .5:
            for f in range(3):
                fx = x + 30 * math.sin(t * 7 + f * 2 + k)
                fy = 420 + 14 * math.cos(t * 9 + f + k)
                pn.E(fx, fy, 2.5, 2.5, INK, None)
    for k in range(4):
        silhouette(pn, 200 + k * 300, 760, t, None, 1.0)
    return post(img, cam, g["i"], t, [(640, 450, 380, (int(60 * spell), int(40 * spell), 10))], [], vignette=1.2)


# ============================================== chapter 2: the priest's son ==================================
def tower_beam(pn, t, eyes_k=1.0):
    pn.PL([(-200, -200), (1500, -200), (1500, 900), (-200, 900)], (34, 28, 28), None)
    for bx in range(-100, 1500, 160):
        pn.R(bx, -200, bx + 30, 900, (48, 36, 30))
    bell(pn, 640, 470, .1 * math.sin(t * 1.2), 1.0)


def sh_tower_spies(t, T, g):
    cam = Cam(640, 330, 1.0)
    img, pn = canvas()
    pn = Pen(pn, cam)
    tower_beam(pn, t)
    for k in range(3):
        youth(pn, 420 + k * 220, 470, t, k, None, "uneasy", look=1 if k < 2 else -1)
    pn.R(200, 330, 1100, 370, (90, 62, 44))        # the beam they hide on
    return post(img, cam, g["i"], t, [], [], vignette=1.3)


def church_dark(cam, t, lit=.25):
    img, pn = S.church_int(cam, t)
    return img, pn


def sh_devil_arrives(t, T, g):
    cam = Cam(2300, 470, 1.0)
    img, pn = church_dark(cam, t)
    for k in range(4):
        silhouette(pn, 1900 + k * 120, 700, t, None, .95)
    devil(pn, lerp(1800, 2250, ease(t / T)), 720, t, 1.0, t * 1.4)
    return F.int_post(img, cam, g["i"], t, [(2400, 400, 300, (60, 10, 6))])


def sh_book_handed(t, T, g):
    cam = Cam(2300, 520, 1.5)
    img, pn = church_dark(cam, t)
    devil(pn, 2180, 760, t, 1.0)
    youth(pn.mirror(2440, -1), 2440, 760, t, 0, None, "scared", 1)
    k = ease(t / 1.2)
    pn.R(lerp(2220, 2330, k), 560, lerp(2268, 2378, k), 590, (16, 14, 18), INK, 3, 3)
    return F.int_post(img, cam, g["i"], t, [(2300, 500, 200, (50, 10, 6))])


def sh_cross_throw(t, T, g):
    cam = Cam(2300, 520, 1.5)
    img, pn = church_dark(cam, t)
    rec = ease((t - 1.4) / .5)
    devil(pn, 2180, 760, t, 1.0, recoil=rec)
    youth(pn.mirror(2440, -1), 2440, 760, t, 0, None, "scared", 1)
    if t < 1.4:
        bx, by = 2330, 560
        pn.R(bx, by, bx + 48, by + 30, (16, 14, 18), INK, 3, 3)
        c = ease((t - .3) / .6)
        if c > 0:
            pn.LN([(bx + 24, by + 4), (bx + 24, by + 4 + 22 * c)], (255, 220, 120), 4)
            pn.LN([(bx + 14, by + 12), (bx + 14 + 20 * c, by + 12)], (255, 220, 120), 4)
    else:
        k = ease((t - 1.4) / .8)
        bx = lerp(2330, 2600, k)
        by = 560 - 220 * math.sin(k * math.pi)
        pn.R(bx, by, bx + 48, by + 30, (16, 14, 18), INK, 3, 3)
    return F.int_post(img, cam, g["i"], t, [(2350, 560, 120, (80, 60, 20))])


def sh_fine_ladies(t, T, g):
    cam = Cam(640, 420, 1.0)
    img, pn = canvas()
    pn = Pen(pn, cam)
    pn.PL([(-200, -200), (1500, -200), (1500, 900), (-200, 900)], (30, 28, 40), None)
    for k in range(6):
        silhouette(pn, 160 + k * 190, 760, t, None, 1.0, hat="fine" if k in (2, 4) else None, hatcol=(150, 50, 80) if k == 2 else (60, 90, 150))
    return post(img, cam, g["i"], t, [(640, 380, 400, (30, 24, 40))], [], vignette=1.3)


def sh_book_burn(t, T, g):
    cam = Cam(640, 420, 1.2)
    img, pn = canvas()
    pn = Pen(pn, cam)
    pn.PL([(-200, -200), (1500, -200), (1500, 900), (-200, 900)], (24, 18, 18), None)
    pn.R(500, 470, 780, 520, (16, 14, 18), INK, 3, 4)
    for k in range(7):
        fx = 520 + k * 38
        h = 70 + 40 * math.sin(t * 9 + k * 1.7)
        pn.PL([(fx - 20, 480), (fx, 480 - h), (fx + 20, 480)], (255, 160 + 10 * (k % 3), 60), None)
    return post(img, cam, g["i"], t, [(640, 440, 300, (120, 60, 14))], [], vignette=1.3)


# ============================================== chapter 2: the night in the church ===========================
def sh_youths_sunset(t, T, g):
    cam = Cam(1300, 440, .9)
    img, pn = canvas()
    pn = Pen(pn, cam)
    lister_land(pn, cam, t, "dawn")
    pn.E(2100, 470 + 30 * t / T, 60, 60, (255, 200, 120), None)
    S.church_ext(pn, 1700, 560, 1.0, 0, day=True)
    for k in range(6):
        youth(pn, 700 + k * 110, 760, t, k, None, "calm" if k % 2 else "uneasy")
    return post(img, cam, g["i"], t, [(2100, 470, 400, (80, 50, 20))], [], mood="day", vignette=.9)


def sh_rules_hat(t, T, g):
    cam = Cam(640, 420, 1.0)
    img, pn = canvas()
    pn = Pen(pn, cam)
    pn.PL([(-200, -200), (1500, -200), (1500, 900), (-200, 900)], (70, 52, 40), None)
    pn.E(640, 560, 260, 40, (40, 34, 36))
    pn.R(480, 380, 800, 560, (40, 34, 36), INK, 4, 20)
    pn.E(640, 380, 160, 30, (30, 26, 28))
    k = ease((t - .4) / .8)
    pn.E(640, lerp(200, 375, k), 9, 6, (230, 196, 90), INK, 2)            # a grain of barley
    if t > 1.6:
        k2 = ease((t - 1.6) / .8)
        for j in range(8):
            pn.E(620 + j * 6, lerp(180, 372, k2) + (j % 3) * 4, 5, 4, (90, 64, 40), None)   # earth from the churchyard
    return post(img, cam, g["i"], t, [(640, 300, 300, (60, 40, 14))], [], vignette=1.2)


def sh_rules_silence(t, T, g):
    cam = Cam(1300, 560, 2.2)
    img, pn = church_dark(Cam(1300, 560, 2.2), t)
    youth(pn, 1300, 760, t, 1, None, "uneasy", 1)
    return F.int_post(img, cam, g["i"], t)


def sh_half_leave(t, T, g):
    cam = Cam(1300, 440, .9)
    img, pn = canvas()
    pn = Pen(pn, cam)
    lister_land(pn, cam, t, "dawn")
    S.church_ext(pn, 1700, 560, 1.0, 0, day=True)
    for k in range(12):
        x = 600 + k * 75
        if k % 2:
            youth(pn.mirror(x, -1), x - 140 * t, 760, t, k, t * 3, "scared")
        else:
            youth(pn, x, 760, t, k, None, "uneasy")
    return post(img, cam, g["i"], t, [], [], mood="day", vignette=.9)


def six_in_choir(cam, t, expr="uneasy", look=1.0):
    img, pn = church_dark(cam, t)
    for k in range(6):
        seated(pn, 2350 + (k - 3) * 70, 560, t, 1.0, ["cap", "brim", "cap", "tricorn", "cap", "brim"][k], .8, False, look, expr)
    S.pew_back(pn, 2120, 600, 440)
    return img, pn


def sh_six_choir(t, T, g):
    cam = Cam(2320, 460, 1.3)
    img, pn = six_in_choir(cam, t)
    return F.int_post(img, cam, g["i"], t)


def sh_six_scared(t, T, g):
    cam = Cam(2320, 500, lerp(1.8, 2.2, ease(t / T)))
    img, pn = six_in_choir(cam, t, "scared", math.sin(t * 2))
    return F.int_post(img, cam, g["i"], t)


def sh_empty_church(t, T, g):
    cam = Cam(1500, 460, .8)
    img, pn = church_dark(cam, t)
    for p in S.PEWS:
        S.pew_back(pn, p)
    return F.int_post(img, cam, g["i"], t, fade=.8)


def sh_stones_roof(t, T, g):
    cam = Cam(1450, 420, .85)
    img, pn = ext_night(cam, t)
    S.ground(pn, 560, (26, 32, 42))
    S.church_ext(pn, 1500, 560, 1.0, 0)
    for k in range(3):
        youth(pn, 2100 + k * 110, 760, t, k + 3, None, "calm", -1, talk_v=.3 + .3 * math.sin(t * 8 + k), arm="raise" if k == 1 else None)
    for k in range(3):        # stones in flight onto the roof
        u = ((t * .8 + k / 3) % 1)
        sx = lerp(2180, 1600, u)
        sy = 600 - 260 * math.sin(u * math.pi)
        pn.E(sx, sy, 8, 7, (150, 150, 150))
    return post(img, cam, g["i"], t, [], [])


def sh_elder(t, T, g):
    cam = Cam(900, 520, 1.6)
    img, pn = canvas()
    pn = Pen(pn, cam)
    lister_land(pn, cam, t, "day")
    man(pn.mirror(760, -1), 760, 760, t, None, 1, "uneasy", blink(t), talk(g["line"], g["at"]) if g["line"] == "E01" else 0.0, hat="bald",
        coat=(70, 62, 56), beard=True)
    for k in range(3):
        youth(pn, 980 + k * 100, 760, t, k, None, "sad", -1)
    return post(img, cam, g["i"], t, [], [], mood="day", vignette=.8)


# ============================================== chapter 10: the singing mound =================================
def mound_scene(cam, t, mood, glow, transparent, crowd, joy=0.0, wail=0.0, man_x=None, man_expr="calm", man_walk=None,
                man_talk=0.0, look=1.0):
    img, pn = canvas()
    pn = Pen(pn, cam)
    if mood == "night":
        S.sky(pn, cam, "night", t)
        pn.PL([(-2000, 470), (6000, 470), (6000, 500), (-2000, 500)], (30, 40, 60), None)
        S.ground(pn, 500, (30, 36, 34))
    else:
        lister_land(pn, cam, t, mood)
    mound(pn, 1300, 640, 360, 220, glow, transparent, t, crowd, joy, wail)
    if man_x is not None:
        man(pn, man_x, 760, t, man_walk, look, man_expr, blink(t), man_talk, hat="brim", coat=(70, 60, 54))
    return img


def sh_mound_evening(t, T, g):
    cam = Cam(1100, 470, .9)
    img = mound_scene(cam, t, "dawn", 0, 0, 0, man_x=500 + 90 * t, man_walk=t * 2)
    return post(img, cam, g["i"], t, [], [], mood="day", vignette=.9)


def sh_mound_glow(t, T, g):
    cam = Cam(1150, 500, 1.0)
    k = ease(t / 1.5)
    img = mound_scene(cam, t, "night", k, 0, 0, man_x=860, man_expr="uneasy", look=1)
    return post(img, cam, g["i"], t, [(1300, 560, 320, (int(120 * k), int(90 * k), int(30 * k)))], [])


def sh_mound_crowd(t, T, g):
    cam = Cam(1300, 520, 1.3)
    img = mound_scene(cam, t, "night", 1, ease(t / 1.5), 9)
    return post(img, cam, g["i"], t, [(1300, 540, 360, (120, 96, 40))], [])


def sh_man_listens(t, T, g):
    cam = Cam(900, 520, 2.0)
    img = mound_scene(cam, t, "night", 1, 1, 9, man_x=860, man_expr="uneasy")
    return post(img, cam, g["i"], t, [(1300, 540, 360, (120, 96, 40))], [])


def sh_mound_sing(t, T, g):
    cam = Cam(1300, 560, 1.6)
    img = mound_scene(cam, t, "night", .8 + .2 * talk(g["line"], g["at"]), 1, 9)
    return post(img, cam, g["i"], t, [(1300, 540, 360, (120, 96, 40))], [])


def sh_man_shouts(t, T, g):
    cam = Cam(880, 520, 2.4)
    img = mound_scene(cam, t, "night", 1, 1, 9, man_x=860, man_expr="uneasy", man_talk=talk(g["line"], g["at"]))
    return post(img, cam, g["i"], t, [(1300, 540, 360, (120, 96, 40))], [])


def sh_mound_wail(t, T, g):
    cam = Cam(1300, 540, 1.3)
    k = ease(t / 1.2)
    img = mound_scene(cam, t, "night", 1 - .7 * k, 1, 9, wail=k)
    return post(img, cam, g["i"], t, [(1300, 540, 360, (40, 50, 90))], [])


def parsonage(cam, t, man_x, priest_talk=0.0, man_walk=None):
    img, pn = ext_night(cam, t)
    S.ground(pn, 600, (26, 32, 40))
    S.farmhouse(pn, 1200, 640, .9, day=False)
    pn.R(1427, 525, 1473, 571, (255, 210, 130), None)
    man(pn.mirror(1360, -1), 1360, 760, t, None, 1, "calm", blink(t), priest_talk, hat="bald", coat=(30, 28, 34), ruff=True,
        robe=True)
    man(pn, man_x, 760, t, man_walk, 1, "uneasy", blink(t, 2), hat="brim", coat=(70, 60, 54))
    return img


def sh_parsonage(t, T, g):
    cam = Cam(1150, 500, 1.0)
    x = lerp(700, 1200, ease(t / T))
    img = parsonage(cam, t, x, man_walk=t * 2 if t < T * .9 else None)
    return post(img, cam, g["i"], t, [(1450, 548, 200, (80, 52, 18))], [])


def sh_priest_speaks(t, T, g):
    cam = Cam(1300, 520, 2.3)
    img = parsonage(cam, t, 1200, priest_talk=talk(g["line"], g["at"]))
    return post(img, cam, g["i"], t, [(1450, 548, 200, (80, 52, 18))], [])


def sh_mound_joy(t, T, g):
    cam = Cam(1300, 540, lerp(1.0, 1.25, ease(t / T)))
    k = ease((t - 1.6) / 1.2)
    img = mound_scene(cam, t, "night", .3 + .7 * k, 1, 9, joy=k, wail=1 - k)
    return post(img, cam, g["i"], t, [(1300, 540, 420, (int(160 * k), int(120 * k), int(40 * k)))], [])


def _title(t, T, g):
    cam = Cam(1220, 330, 1.6)
    img, pn = S.church_int(cam, t)
    out = F.int_post(img, cam, g["i"], t, fade=.55)
    a = ease(t / .8) * (1 - ease((t - T + .6) / .6))
    out = text_img(out, "THE MIDNIGHT MASS", 280, 96, alpha=a, spacing=4)
    return out


# ============================================== the timeline =================================================
BEATS = [
    ("open", "N00", 1.2, .6, [(0, F.sh_ext_church_push), (1, F.sh_int_backs), (2, F.sh_known_face), (3, F.sh_whisper_tease),
                              (4, F.sh_book_open)]),
    ("title", None, 0, 5.0, [(0, _title)]),
    ("lister", "N01", .8, 1.5, [(0, sh_coast), (2, F.sh_churchyard_fog), (3, sh_cheat_stone), (6, sh_ghost_carry), (8, sh_lake),
                               (11, sh_lake_wail), (12, F.sh_priest_book)]),
    ("witches", "N02", .8, .5, [(0, sh_midsummer), (3, sh_tower_bells), (4, sh_devil_book), (6, sh_feast)]),
    ("spies", "N03", .4, 1.2, [(0, sh_tower_spies), (1, sh_devil_arrives), (4, sh_book_handed), (5, sh_cross_throw),
                              (7, sh_fine_ladies), (10, sh_book_burn)]),
    ("vigil", "N04", .8, .3, [(0, sh_youths_sunset), (2, sh_rules_silence), (6, sh_rules_hat), (9, sh_half_leave), (11, sh_six_choir)]),
    ("midnight", "N05", 1.4, .2, [(0, sh_six_scared), (2, sh_tower_bells), (3, sh_six_scared), (4, sh_empty_church), (6, sh_stones_roof), (7, sh_elder)]),
    ("elder", "E01", .2, 1.6, [(0, sh_elder)]),
    ("farm", "N06", .8, .6, [(0, F.sh_farm_wide), (2, F.sh_farm_widow)]),
    ("wake", "N07", 1.0, .3, [(0, F.sh_bed_wake), (1, F.sh_bed_window), (2, F.sh_bed_close)]),
    ("overslept", "W01", .15, .5, [(0, F.sh_bed_situp)]),
    ("dress", "N08", .4, .6, [(0, F.sh_dress, {"phase": 1}), (1, lambda t, T, g: F.sh_dress(t, T, g, True), {"phase": 2})]),
    ("road", "N09", .5, .3, [(0, F.sh_road_hurry), (1, F.sh_road_empty)]),
    ("where", "W02", .2, .4, [(0, F.sh_road_stop)]),
    ("late", "N10", .2, .6, [(0, F.sh_church_approach)]),
    ("inside", "N11", 1.4, .4, [(0, F.sh_door_open), (1, F.sh_full_wide), (2, F.sh_pulpit), (3, F.sh_sheepish), (5, F.sh_aisle)]),
    ("faces", "N12", .2, .6, [(0, F.sh_aisle_look, {"x0": 1100}), (1, F.sh_pan_faces), (2, F.sh_known_face),
                              (3, F.sh_widow_scared), (4, F.sh_husband_seated)]),
    ("comes", "N13", .2, .3, [(0, F.sh_husband_comes)]),
    ("whisper", "H01", .6, 1.2, [(0, F.sh_whisper_two), (2, F.sh_whisper_her), (4, F.sh_whisper_him)]),
    ("door", "N14", .6, 1.4, [(0, F.sh_walk_out), (1, F.sh_snatch), (2, F.sh_night_sky), (4, F.sh_road_home), (5, F.sh_bed_awake)]),
    ("morning", "N15", 1.6, 1.8, [(0, F.sh_morning_people), (1, F.sh_scrap_close), (2, F.sh_yard_rise)]),
    ("mound", "N16", 1.0, .3, [(0, sh_mound_evening), (2, sh_mound_glow), (5, sh_mound_crowd), (7, sh_man_listens)]),
    ("hope", "D01", .2, .3, [(0, sh_mound_sing)]),
    ("ask", "WD1", .1, .3, [(0, sh_man_shouts)]),
    ("grace", "D02", .2, .3, [(0, sh_mound_sing)]),
    ("never", "WD2", .1, .6, [(0, sh_man_shouts)]),
    ("wailing", "N17", .2, .3, [(0, sh_mound_wail), (1, sh_parsonage)]),
    ("priest", "P01", .2, .4, [(0, sh_priest_speaks)]),
    ("joy", "N18", .2, 2.0, [(0, sh_mound_joy)]),
    ("ending", "N19", .8, 3.0, [(0, F.sh_churches), (4, F.sh_xmas_window), (5, F.sh_clock)]),
    ("end", None, 0, 15.0, [(0, F.sh_end)]),
]
SFX = [
    ("open", 0.0, "M:M07_church_tone", -20, "loop:open"),
    ("open", 10.4, "Y:Y20_low_hit", -6, None),
    ("open", 15.6, "M:M11_book_close", -12, None),
    ("title", 0.2, "M:M10_bell", -10, None),
    ("lister", 0.0, "Y:Y01_wind_pines_loop", -20, "loop:lister"),
    ("lister", 38.8, "Y:Y15_tin_can_roll", -40, None),
    ("witches", 0.0, "Y:Y01_wind_pines_loop", -26, "loop:witches"),
    ("witches", 12.0, "M:M10_bell", -14, None),
    ("witches", 30.0, "Y:Y20_low_hit", -10, None),
    ("spies", 0.0, "M:M07_church_tone", -18, "loop:spies"),
    ("spies", 7.9, "Y:Y20_low_hit", -8, None),
    ("spies", 18.4, "Y:Y18_whoosh", -8, None),
    ("spies", 33.0, "Y:Y01_wind_pines_loop", -24, "until:36"),
    ("vigil", 0.0, "M:M09_birds", -24, "loop:vigil"),
    ("midnight", 0.0, "M:M07_church_tone", -16, "loop:midnight"),
    ("midnight", 5.3, "M:M06_steps_church", -6, "until:9.5"),
    ("midnight", 18.2, "Y:Y01_wind_pines_loop", -22, "until:24"),
    ("elder", 0.0, "M:M09_birds", -26, "loop:elder"),
    ("farm", 0.0, "M:M04_hens", -20, "loop:farm"),
    ("wake", 0.0, "M:M03_clock", -20, "loop:wake"),
    ("overslept", 0.0, "M:M08_blanket", -8, None),
    ("dress", 0.0, "M:M03_clock", -24, "loop:dress"),
    ("road", 0.0, "M:M05_steps_gravel", -12, "loop:road"),
    ("road", 0.0, "Y:Y01_wind_pines_loop", -22, "loop:road"),
    ("where", 0.0, "Y:Y01_wind_pines_loop", -22, "loop:where"),
    ("late", 0.0, "M:M05_steps_gravel", -12, "loop:late"),
    ("inside", 0.0, "M:M01_door_creak", -8, None),
    ("inside", 0.0, "M:M07_church_tone", -18, "loop:inside"),
    ("inside", 10.4, "M:M06_steps_church", -14, "until:14"),
    ("faces", 0.0, "M:M07_church_tone", -18, "loop:faces"),
    ("faces", 5.9, "Y:Y20_low_hit", -8, None),
    ("comes", 0.0, "M:M06_steps_church", -16, "loop:comes"),
    ("whisper", 0.0, "M:M07_church_tone", -20, "loop:whisper"),
    ("door", 0.0, "M:M06_steps_church", -14, "until:3.6"),
    ("door", 4.25, "M:M02_cloak_snatch", -4, None),
    ("door", 4.2, "Y:Y18_whoosh", -8, None),
    ("door", 9.0, "Y:Y01_wind_pines_loop", -20, "until:16"),
    ("morning", 0.0, "M:M09_birds", -18, "loop:morning"),
    ("morning", 0.3, "M:M10_bell", -14, None),
    ("mound", 0.0, "Y:Y01_wind_pines_loop", -24, "loop:mound"),
    ("wailing", 0.0, "Y:Y14_broken_window_wind_loop", -18, "until:3"),
    ("ending", 16.0, "M:M03_clock", -16, "loop:ending"),
]
MUSIC = [
    ("open", "C1_open", -13, .5, 1.5, "title"),
    ("lister", "C3_night", -16, 1.5, 2.0, "lister"),
    ("witches", "C4_church", -14, 1.5, 2.5, "spies"),
    ("vigil", "C3_night", -16, 1.5, 2.0, "midnight"),
    ("farm", "C2_farm", -15, 1.0, 2.0, "farm"),
    ("wake", "C3_night", -14, 1.5, 1.5, "late"),
    ("inside", "C4_church", -12, 1.5, 3.0, "door"),
    ("mound", "C6_mound", -13, 1.5, 2.0, "joy"),
    ("ending", "C5_ending", -13, 1.0, 3.0, "end"),
]

# plug the long version into the shared machinery of mm_film
F.BEATS, F.SFX, F.MUSIC = BEATS, SFX, MUSIC
F.sh_end.__globals__["text_img"] = text_img

def render_beat_long(args):
    import mm_film2  # noqa: F401  (re-import in the worker so F.BEATS etc. are the long version)
    return F.render_beat(args)


if __name__ == "__main__":
    sys.argv[0] = "mm_film.py"
    cmd = sys.argv[1]
    if cmd == "render":
        outdir = sys.argv[2]
        jobs = int(sys.argv[3]) if len(sys.argv) > 3 else 4
        os.makedirs(outdir, exist_ok=True)
        from concurrent.futures import ProcessPoolExecutor
        names = [b[0] for b in BEATS]
        with ProcessPoolExecutor(jobs) as ex:
            parts = list(ex.map(render_beat_long, [(n, outdir) for n in names]))
        lst = os.path.join(outdir, "_list.txt")
        open(lst, "w").write("".join(f"file '{p}'\n" for p, _ in parts))
        silent = os.path.join(outdir, "_silent.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", silent], check=True)
        _, total = F.plan()
        wav = F.mix_audio(outdir, total)
        final = os.path.join(outdir, "MM_film_v005.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                        "-c:a", "aac", "-b:a", "192k", "-shortest", final], check=True)
        print("WROTE", final, f"{total:.1f}s")
    elif cmd == "plan":
        shots, total = F.plan()
        for s in shots:
            print(f'{s["t0"]:7.2f}-{s["t1"]:7.2f} ({s["t1"] - s["t0"]:5.2f})  {s["beat"]:9s} {s["fn"].__name__}')
        print(f"total {total:.1f} s, {len(shots)} shots")
    elif cmd == "stills":
        outdir = sys.argv[2]
        os.makedirs(outdir, exist_ok=True)
        want = set(sys.argv[3:])
        shots, _ = F.plan()
        for k, s in enumerate(shots):
            if want and s["beat"] not in want:
                continue
            gt = s["t0"] + (s["t1"] - s["t0"]) * .6
            F.frame_at(s, gt, int(gt * F.FPS)).save(os.path.join(outdir, f"{k:03d}_{s['beat']}_{s['fn'].__name__}.png"))

