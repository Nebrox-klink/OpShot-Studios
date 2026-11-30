"""THE MIDNIGHT MASS: sets (all drawn in code)."""
import math

import numpy as np
from PIL import Image, ImageDraw

from mm_lib import (INK, SS, W, H, WOOD, WOOD_HI, WOOD_SH, CLOAK, CLOAK_SH, Cam, Pen, ease, lerp, mix, smooth)

RNG = np.random.default_rng(11)

# ------------------------------------------------ church interior --------------------------------------------
WINDOWS = [620, 1220, 1820]
CANDLES = [2500, 2740]
PEWS = [700, 1000, 1300, 1600, 1900]
PEW_LEN = 250
FLOOR = 640
DOOR_X = 230
_BG = {}


def _church_int_bg():
    if "ci" in _BG:
        return _BG["ci"]
    WW, WH = 3000, 1100
    w, h = WW * SS, WH * SS
    y = np.linspace(0, 1, h)[:, None]
    A, B = np.array([52, 58, 86]), np.array([30, 33, 52])
    wall = A[None, None, :] * (1 - y[..., None] * .6) + B[None, None, :] * y[..., None] * .6
    wall = np.broadcast_to(wall, (h, w, 3)).copy()
    bh, bw = 46 * SS, 120 * SS
    for r in range(0, FLOOR * SS, bh):
        off = (r // bh % 2) * bw // 2
        for c in range(-bw, w, bw):
            wall[r:r + bh, max(0, c + off):max(0, c + off + bw)] += RNG.uniform(-7, 7)
    wall += RNG.normal(0, 3.0, (h, w, 1))
    img = Image.fromarray(np.clip(wall, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(img)
    for r in range(0, FLOOR * SS, bh):
        d.line([(0, r), (w, r)], fill=(24, 26, 40), width=2 * SS)
        off = (r // bh % 2) * bw // 2
        for c in range(-bw, w, bw):
            d.line([(c + off, r), (c + off, r + bh)], fill=(26, 28, 42), width=2 * SS)
    for bx in range(0, WW, 300):
        d.rectangle([bx * SS, 0, (bx + 40) * SS, 70 * SS], fill=(40, 28, 24), outline=INK, width=3 * SS)
    d.rectangle([0, 60 * SS, w, 84 * SS], fill=(46, 32, 26), outline=INK, width=3 * SS)
    for wx in WINDOWS:
        wy = 210
        arc = [((wx - 62 * math.cos(math.pi * k / 16)) * SS, (wy - 62 * math.sin(math.pi * k / 16)) * SS) for k in range(17)]
        shape = [((wx - 62) * SS, (wy + 210) * SS)] + arc + [((wx + 62) * SS, (wy + 210) * SS)]
        d.polygon(shape, fill=(30, 32, 48))
        inner = [((x - wx * SS) * .86 + wx * SS, (yy - (wy + 80) * SS) * .9 + (wy + 80) * SS) for x, yy in shape]
        d.polygon(inner, fill=(110, 140, 196))
        for k in range(3):
            d.line([((wx - 50 + k * 50) * SS, (wy - 40) * SS), ((wx - 50 + k * 50) * SS, (wy + 200) * SS)], fill=(36, 40, 60), width=4 * SS)
        for yy in (wy + 20, wy + 100):
            d.line([((wx - 56) * SS, yy * SS), ((wx + 56) * SS, yy * SS)], fill=(36, 40, 60), width=4 * SS)
        d.line(shape + [shape[0]], fill=INK, width=5 * SS)
    # the door (far left): arched, dark wood with iron bands
    dx0, dx1, dy0 = DOOR_X - 80, DOOR_X + 80, 360
    arc = [((DOOR_X - 80 * math.cos(math.pi * k / 16)) * SS, (dy0 - 70 * math.sin(math.pi * k / 16)) * SS) for k in range(17)]
    door = [(dx0 * SS, FLOOR * SS)] + arc + [(dx1 * SS, FLOOR * SS)]
    d.polygon(door, fill=(70, 44, 32))
    for yy in (420, 540):
        d.line([(dx0 * SS, yy * SS), (dx1 * SS, yy * SS)], fill=(30, 26, 28), width=6 * SS)
    for k in range(1, 4):
        d.line([((dx0 + 40 * k) * SS, (dy0 - 60) * SS), ((dx0 + 40 * k) * SS, FLOOR * SS)], fill=(56, 36, 26), width=3 * SS)
    d.line(door + [door[0]], fill=INK, width=5 * SS)
    ax = 2620
    d.rounded_rectangle([(ax - 150) * SS, 470 * SS, (ax + 150) * SS, FLOOR * SS], 8 * SS, fill=(96, 74, 62), outline=INK, width=4 * SS)
    d.rectangle([(ax - 165) * SS, 456 * SS, (ax + 165) * SS, 478 * SS], fill=(236, 228, 210), outline=INK, width=3 * SS)
    d.rectangle([(ax - 6) * SS, 300 * SS, (ax + 6) * SS, 456 * SS], fill=(204, 170, 92), outline=INK, width=2 * SS)
    d.rectangle([(ax - 46) * SS, 336 * SS, (ax + 46) * SS, 348 * SS], fill=(204, 170, 92), outline=INK, width=2 * SS)
    for cx in CANDLES:
        d.rectangle([(cx - 9) * SS, 380 * SS, (cx + 9) * SS, 456 * SS], fill=(242, 236, 216), outline=INK, width=2 * SS)
    d.rectangle([0, FLOOR * SS, w, h], fill=(44, 36, 40))
    for k in range(1, 8):
        yy = FLOOR + k * k * 4.2
        d.line([(0, yy * SS), (w, yy * SS)], fill=(34, 28, 32), width=2 * SS)
    d.line([(0, FLOOR * SS), (w, FLOOR * SS)], fill=INK, width=4 * SS)
    _BG["ci"] = img
    return img


def church_int(cam, t, door_open=0.0):
    bg = _church_int_bg()
    x0, y0 = (cam.cx - W / 2 / cam.z) * SS, (cam.cy - H / 2 / cam.z) * SS
    x1, y1 = (cam.cx + W / 2 / cam.z) * SS, (cam.cy + H / 2 / cam.z) * SS
    img = bg.transform((W * SS, H * SS), Image.EXTENT, (x0, y0, x1, y1), Image.BILINEAR)
    pn = Pen(ImageDraw.Draw(img), cam)
    for cx in CANDLES:
        f = 1 + .14 * math.sin(t * 15 + cx) + .07 * math.sin(t * 37 + cx)
        pn.E(cx, 366 - 3 * f, 6 * f, 15 * f, (255, 214, 130), None)
        pn.E(cx, 370, 3, 7, (255, 250, 220), None)
    if door_open > 0:      # door swings in: dark night gap
        k = ease(door_open)
        pn.PL([(DOOR_X - 80, FLOOR), (DOOR_X - 80, 330), (DOOR_X - 80 + 150 * k, 320), (DOOR_X - 80 + 150 * k, FLOOR)], (10, 12, 22), None)
        pn.PL([(DOOR_X - 80 + 150 * k, FLOOR), (DOOR_X - 80 + 150 * k, 320), (DOOR_X - 80 + 150 * k + 40 * k, 330),
               (DOOR_X - 80 + 150 * k + 40 * k, FLOOR + 6)], (70, 44, 32))
    return img, pn


def pulpit(pn):
    px = 2280
    pn.PL([(px - 70, 330), (px + 70, 330), (px + 50, 470), (px - 50, 470)], WOOD)
    pn.R(px - 14, 470, px + 14, FLOOR, WOOD_SH)
    pn.PL([(px - 80, 318), (px + 80, 318), (px + 80, 334), (px - 80, 334)], WOOD_HI)


def pew_back(pn, px, y=548, length=PEW_LEN):
    pn.PL([(px - 10, y), (px + length, y), (px + length, y + 18), (px - 10, y + 18)], WOOD_HI)
    pn.PL([(px, y + 18), (px + length, y + 18), (px + length, y + 92), (px, y + 92)], WOOD)
    pn.PL([(px + length - 34, y + 18), (px + length, y + 18), (px + length, y + 92), (px + length - 34, y + 92)], WOOD_SH, INK, 2.5)
    pn.LN([(px + 20, y + 42), (px + length - 50, y + 42)], WOOD_SH, 2.5)


INT_LIGHTS = [(c, 370, 260, (70, 40, 12)) for c in CANDLES]
INT_BEAMS = [(wx, 230, .45, 70, 520, (26, 34, 52)) for wx in WINDOWS]

HATS = ["bonnet", "tricorn", "kerchief", "brim", "bonnet", "tricorn", "cap", "kerchief", "brim", "bonnet"]
SEATED = []
for _i, _p in enumerate(PEWS):
    for _k in range(2):
        SEATED.append(dict(x=_p + 70 + _k * 105, hat=HATS[(2 * _i + _k) % len(HATS)], sc=1.0))
HUSBAND = 7
SEATED[HUSBAND]["hat"] = "brim"
KNOWN = 3


# ------------------------------------------------- exteriors -------------------------------------------------
def sky(pn, cam, mood, t):
    d = pn.d
    if mood == "night":
        top, bot = (10, 14, 32), (34, 42, 74)
    elif mood == "dawn":
        top, bot = (120, 160, 206), (246, 214, 180)
    else:
        top, bot = (124, 172, 214), (214, 228, 236)
    for k in range(24):
        y0, y1 = k * H * SS / 24, (k + 1) * H * SS / 24 + 1
        d.rectangle([0, y0, W * SS, y1], fill=mix(top, bot, k / 23))
    if mood == "night":
        for k in range(90):
            sx = (k * 211.7) % (W * SS)
            sy = (k * 97.3) % (H * SS * .55)
            tw = .6 + .4 * math.sin(t * 2 + k)
            r = (1 + k % 3 * .6) * SS * tw
            d.ellipse([sx - r, sy - r, sx + r, sy + r], fill=(220, 226, 246))


def moon(pn, x, y, r=46):
    pn.E(x, y, r * 1.8, r * 1.8, (40, 50, 86), None)
    pn.E(x, y, r, r, (238, 236, 220), None)
    pn.E(x - r * .3, y - r * .2, r * .22, r * .18, (214, 212, 196), None)


def church_ext(pn, cx, gy, sc=1.0, glow=0.0, day=False, door_open=0.0):
    """Small white stone church side view, tower on the left. glow 0..1 lights the windows."""
    def X(v):
        return cx + v * sc

    def Y(v):
        return gy - v * sc
    wall = (232, 228, 216) if day else (150, 156, 176)
    wall_sh = (200, 196, 186) if day else (116, 122, 146)
    roof = (70, 52, 50) if day else (34, 30, 42)
    pn.PL([(X(-200), Y(0)), (X(330), Y(0)), (X(330), Y(200)), (X(-200), Y(200))], wall)
    pn.PL([(X(-220), Y(196)), (X(350), Y(196)), (X(300), Y(300)), (X(-170), Y(300))], roof)
    pn.PL([(X(-330), Y(0)), (X(-200), Y(0)), (X(-200), Y(330)), (X(-330), Y(330))], wall_sh)
    pn.PL([(X(-345), Y(326)), (X(-185), Y(326)), (X(-265), Y(520))], roof)
    pn.LN([(X(-265), Y(520)), (X(-265), Y(560))], (40, 36, 40), 4 * sc)
    pn.LN([(X(-280), Y(548)), (X(-250), Y(548))], (40, 36, 40), 4 * sc)
    wc = mix((40, 44, 66) if not day else (90, 100, 120), (255, 212, 130), glow)
    for wx in (-120, 0, 120, 240):
        arc = [(X(wx - 22 * math.cos(math.pi * k / 10)), Y(150 + 22 * math.sin(math.pi * k / 10))) for k in range(11)]
        pn.PL([(X(wx - 22), Y(70))] + arc + [(X(wx + 22), Y(70))], wc, INK, 3)
    arc = [(X(-265 - 34 * math.cos(math.pi * k / 10)), Y(100 + 34 * math.sin(math.pi * k / 10))) for k in range(11)]
    dc = mix((60, 40, 30), (255, 212, 130), glow * .6 * door_open) if door_open else (60, 40, 30)
    pn.PL([(X(-299), Y(0))] + arc + [(X(-231), Y(0))], dc, INK, 3)


def ground(pn, y, col, col2=None):
    pn.PL([(-2000, y), (6000, y), (6000, 3000), (-2000, 3000)], col, None)
    if col2:
        pn.LN([(-2000, y), (6000, y)], col2, 3)


def stone_wall(pn, x0, x1, y, h=34, col=(120, 120, 126)):
    k = 0
    x = x0
    while x < x1:
        w = 30 + (k * 37) % 22
        pn.E(x + w / 2, y - h / 2 + (k % 2) * 4, w / 2 + 2, h / 2, mix(col, (90, 90, 96), (k % 3) / 3), INK, 2.5)
        x += w
        k += 1


def graves(pn, x0, x1, y0, rows=3, scraps=0.0, t=0.0, day=True):
    k = 0
    for r in range(rows):
        y = y0 + r * 55
        for x in range(int(x0 + (r % 2) * 60), int(x1), 150):
            k += 1
            stone = (150, 150, 150) if day else (86, 90, 108)
            if k % 3 == 0:     # wooden cross
                c = (110, 80, 56) if day else (50, 42, 46)
                pn.R(x - 5, y - 70, x + 5, y, c)
                pn.R(x - 24, y - 54, x + 24, y - 44, c)
            else:
                pn.PL(smooth([(x - 24, y), (x - 24, y - 50), (x, y - 66), (x + 24, y - 50), (x + 24, y)]), stone)
            pn.E(x, y + 6, 40, 8, (90, 120, 70) if day else (30, 40, 40), None)
            if scraps > 0 and (k * 7 % 10) / 10 < scraps:
                fl = 3 * math.sin(t * 5 + k)
                pn.PL([(x - 26, y + 4), (x - 6, y - 8), (x + 22 + fl, y - 4), (x + 30, y + 10), (x + 8 + fl, y + 18), (x - 18, y + 16)], CLOAK, INK, 2.5)
                pn.LN([(x - 4, y), (x + 10, y + 10)], CLOAK_SH, 2)


def farmhouse(pn, x, gy, sc=1.0, day=True):
    wall = (138, 58, 44) if day else (60, 34, 36)
    pn.PL([(x, gy), (x + 380 * sc, gy), (x + 380 * sc, gy - 170 * sc), (x, gy - 170 * sc)], wall)
    for k in range(1, 14):
        pn.LN([(x, gy - k * 12 * sc), (x + 380 * sc, gy - k * 12 * sc)], tuple(v - 18 for v in wall), 1.5)
    pn.PL([(x - 24 * sc, gy - 166 * sc), (x + 404 * sc, gy - 166 * sc), (x + 340 * sc, gy - 250 * sc), (x + 40 * sc, gy - 250 * sc)],
          (92, 104, 60) if day else (40, 44, 36))
    for wx in (60, 250):
        pn.R(x + wx * sc, gy - 130 * sc, x + (wx + 56) * sc, gy - 74 * sc, (220, 230, 236) if day else (30, 36, 54), (240, 240, 236), 3)
    pn.R(x + 160 * sc, gy - 110 * sc, x + 210 * sc, gy, (90, 56, 38))


def bedroom(pn, t, window_light=1.0, clock=True):
    d = pn.d
    pn.PL([(-500, -400), (2400, -400), (2400, 620), (-500, 620)], (76, 54, 42), None)
    for k in range(-500, 2400, 60):
        pn.LN([(k, -400), (k, 620)], (62, 44, 34), 3)
    pn.PL([(-500, 620), (2400, 620), (2400, 1400), (-500, 1400)], (58, 40, 34), None)
    pn.LN([(-500, 620), (2400, 620)], INK, 4)
    # window
    wl = mix((24, 30, 52), (196, 214, 240), window_light)
    pn.R(880, 220, 1080, 420, wl, (40, 30, 26), 10)
    pn.LN([(980, 220), (980, 420)], (40, 30, 26), 8)
    pn.LN([(880, 320), (1080, 320)], (40, 30, 26), 8)
    # box bed
    pn.R(220, 300, 780, 330, WOOD_SH)
    pn.R(220, 330, 240, 600, WOOD_SH)
    pn.R(760, 330, 780, 600, WOOD_SH)
    pn.R(240, 500, 760, 600, WOOD)
    # chest + chair
    pn.R(1180, 520, 1400, 620, WOOD, INK, 3, 6)
    pn.R(1180, 512, 1400, 530, WOOD_HI)
    if clock:
        wall_clock(pn, 1560, 300, t, 1.0)


def pillow(pn):
    pn.E(290, 478, 62, 26, (232, 228, 216))


def bed_covers(pn, rise=0.0):
    pn.PL(smooth([(330, 520), (360, 476 + 10 * rise), (560, 452), (740, 470), (750, 520)]), (150, 64, 54))
    pn.PL(smooth([(330, 520), (360, 480 + 10 * rise), (440, 478), (420, 520)]), (122, 50, 44), None)


def wall_clock(pn, x, y, t, sc=1.0, hands=(11.92, 0.0)):
    pn.R(x - 50 * sc, y - 60 * sc, x + 50 * sc, y + 190 * sc, WOOD, INK, 3, 10)
    pn.E(x, y, 42 * sc, 42 * sc, (238, 230, 206))
    for k in range(12):
        a = k / 12 * 2 * math.pi
        pn.LN([(x + 34 * sc * math.sin(a), y - 34 * sc * math.cos(a)), (x + 39 * sc * math.sin(a), y - 39 * sc * math.cos(a))], INK, 3)
    hr, mn = hands
    for frac, L, wdt in ((hr / 12, 22, 5), (mn, 32, 3)):
        a = frac * 2 * math.pi
        pn.LN([(x, y), (x + L * sc * math.sin(a), y - L * sc * math.cos(a))], INK, wdt)
    sw = math.sin(t * math.pi) * .35
    px, py = x + 110 * sc * math.sin(sw), y + 60 * sc + 110 * sc * math.cos(sw)
    pn.LN([(x, y + 60 * sc), (px, py)], (180, 150, 80), 3)
    pn.E(px, py, 14 * sc, 14 * sc, (204, 170, 92))


def book(pn, t, open_k=1.0, page=0.0):
    """An old book on a table, seen from above-front. open_k 1 open -> 0 closed."""
    pn.PL([(-2000, 200), (4000, 200), (4000, 2000), (-2000, 2000)], (60, 40, 32), None)
    for k in range(-2000, 4000, 90):
        pn.LN([(k, 200), (k + 40, 2000)], (52, 34, 28), 3)
    cx, cy = 640, 420
    k = ease(open_k)
    pn.R(cx - 260, cy - 170, cx + 260, cy + 170, (54, 30, 26), INK, 4, 8)
    lw = 250 * k
    pn.PL([(cx, cy - 160), (cx - lw, cy - 150), (cx - lw, cy + 160), (cx, cy + 165)], (226, 214, 184))
    pn.PL([(cx, cy - 160), (cx + 250, cy - 150), (cx + 250, cy + 160), (cx, cy + 165)], (232, 220, 190))
    for side in (-1, 1):
        if side < 0 and k < .5:
            continue
        for r in range(12):
            y = cy - 120 + r * 22
            ww = 180 - (r * 37 % 60)
            xs = cx + side * 30
            xe = xs + side * ww * (k if side < 0 else 1)
            pts = [(xs + (xe - xs) * u / 10, y + 2 * math.sin(u * 2.1 + r)) for u in range(11)]
            pn.LN(pts, (120, 96, 80), 2.5)
    if page > 0:     # a page turning
        u = ease(page)
        px = cx + 250 * math.cos(u * math.pi)
        pn.PL([(cx, cy - 160), (px, cy - 150 - 30 * math.sin(u * math.pi)), (px, cy + 160 - 30 * math.sin(u * math.pi)),
               (cx, cy + 165)], (240, 230, 204))
    if k < 1:        # cover closing over the left page
        ang = (1 - k) * math.pi
        ex = cx - 260 * math.cos(ang)
        pn.PL([(cx, cy - 170), (ex, cy - 170 - 40 * math.sin(ang)), (ex, cy + 170 - 40 * math.sin(ang)), (cx, cy + 170)],
              (70, 38, 30))
    # candle
    pn.R(cx + 380, cy - 40, cx + 420, cy + 120, (240, 232, 210), INK, 3)
    f = 1 + .14 * math.sin(t * 15) + .07 * math.sin(t * 37)
    pn.E(cx + 400, cy - 62 - 3 * f, 9 * f, 22 * f, (255, 214, 130), None)


def churches_row(pn, t, lit_k):
    """Snowy night horizon with five churches of different shapes; windows light one by one (lit_k 0..5)."""
    ground(pn, 520, (220, 226, 238), (180, 186, 200))
    shapes = [(180, "stave"), (430, "spire"), (680, "dome"), (930, "twin"), (1160, "spire")]
    for i, (x, kind) in enumerate(shapes):
        g = ease(lit_k - i)
        sil = (24, 26, 44)
        win = mix((40, 44, 70), (255, 206, 120), g)
        if kind == "stave":
            for lv, wdt in enumerate((120, 90, 60)):
                y = 520 - 60 - lv * 50
                pn.PL([(x - wdt / 2, y + 60), (x + wdt / 2, y + 60), (x + wdt / 2 - 10, y), (x - wdt / 2 + 10, y)], sil)
            pn.PL([(x - 20, 380), (x + 20, 380), (x, 300)], sil)
        elif kind == "spire":
            pn.R(x - 70, 420, x + 70, 520, sil)
            pn.R(x - 20, 330, x + 20, 420, sil)
            pn.PL([(x - 24, 330), (x + 24, 330), (x, 240)], sil)
        elif kind == "dome":
            pn.R(x - 80, 420, x + 80, 520, sil)
            pn.E(x, 420, 50, 50, sil)
            pn.LN([(x, 370), (x, 330)], sil, 5)
        else:
            pn.R(x - 90, 420, x + 90, 520, sil)
            for dx in (-60, 60):
                pn.R(x + dx - 18, 340, x + dx + 18, 420, sil)
                pn.PL([(x + dx - 22, 340), (x + dx + 22, 340), (x + dx, 280)], sil)
        for wx in (-30, 0, 30):
            pn.R(x + wx - 7, 455, x + wx + 7, 485, win, None)
