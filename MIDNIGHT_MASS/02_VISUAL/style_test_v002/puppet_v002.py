"""Midnight Mass style test v002: polished 2D puppet animation, every frame drawn.

Beats (script chapters 4-6): the widow walks up the aisle -> glances at the pews -> candlelight catches a dead
face -> close-up: she is frightened -> across the aisle her husband slowly rises.
Usage: python3 -I puppet_v002.py OUT.mp4 [--frames t1,t2,...  (writes PNG stills instead)]
"""
import math
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.abspath(sys.argv[1])
W, H, FPS, SECS = 1280, 720, 25, 12.0
SS = 2
WW, WH = 3000, 900            # world (1x units); floor line at FLOOR
FLOOR = 640
N = int(SECS * FPS)
RNG = np.random.default_rng(3)

INK = (26, 20, 30)
# palette (cool night + warm candles)
WALL_A, WALL_B = np.array([52, 58, 86]), np.array([30, 33, 52])
SKIN, SKIN_SH = (240, 204, 176), (214, 168, 146)
DEAD, DEAD_SH = (184, 196, 186), (140, 154, 146)
CLOAK, CLOAK_SH = (128, 176, 214), (92, 136, 178)
DRESS, DRESS_SH = (40, 38, 50), (26, 24, 34)
SCARF, SCARF_SH = (238, 234, 224), (196, 192, 184)
WOOD, WOOD_SH, WOOD_HI = (92, 58, 40), (62, 38, 28), (124, 82, 56)


def ease(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def lerp(a, b, t):
    return a + (b - a) * t


# =============================== static world background (rendered once at SS) =============================
def build_bg():
    w, h = WW * SS, WH * SS
    y = np.linspace(0, 1, h)[:, None]
    wall = (WALL_A[None, None, :] * (1 - y[..., None] * .6) + WALL_B[None, None, :] * y[..., None] * .6)
    wall = np.broadcast_to(wall, (h, w, 3)).copy()
    # stone blocks with per-block tint + fine noise
    bh, bw = 46 * SS, 120 * SS
    for r in range(0, FLOOR * SS, bh):
        off = (r // bh % 2) * bw // 2
        for c in range(-bw, w, bw):
            tint = RNG.uniform(-7, 7)
            wall[r:r + bh, max(0, c + off):max(0, c + off + bw)] += tint
    wall += RNG.normal(0, 3.0, (h, w, 1))
    img = Image.fromarray(np.clip(wall, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(img)
    # mortar lines
    for r in range(0, FLOOR * SS, bh):
        d.line([(0, r), (w, r)], fill=(24, 26, 40), width=2 * SS)
        off = (r // bh % 2) * bw // 2
        for c in range(-bw, w, bw):
            d.line([(c + off, r), (c + off, r + bh)], fill=(26, 28, 42), width=2 * SS)
    # ceiling beams
    for bx in range(0, WW, 300):
        d.rectangle([bx * SS, 0, (bx + 40) * SS, 70 * SS], fill=(40, 28, 24), outline=INK, width=3 * SS)
    d.rectangle([0, 60 * SS, w, 84 * SS], fill=(46, 32, 26), outline=INK, width=3 * SS)
    # arched windows (moonlit glass)
    for wx in WINDOWS:
        wy = 210
        arc = [((wx - 62 * math.cos(math.pi * k / 16)) * SS, (wy - 62 * math.sin(math.pi * k / 16)) * SS)
               for k in range(17)]
        shape = [((wx - 62) * SS, (wy + 210) * SS)] + arc + [((wx + 62) * SS, (wy + 210) * SS)]
        d.polygon(shape, fill=(30, 32, 48))
        inner = [((x - wx * SS) * .86 + wx * SS, (yy - (wy + 80) * SS) * .9 + (wy + 80) * SS) for x, yy in shape]
        d.polygon(inner, fill=(110, 140, 196))
        for k in range(3):
            d.line([((wx - 50 + k * 50) * SS, (wy - 40) * SS), ((wx - 50 + k * 50) * SS, (wy + 200) * SS)],
                   fill=(36, 40, 60), width=4 * SS)
        for yy in (wy + 20, wy + 100):
            d.line([((wx - 56) * SS, yy * SS), ((wx + 56) * SS, yy * SS)], fill=(36, 40, 60), width=4 * SS)
        d.line(shape + [shape[0]], fill=INK, width=5 * SS)
    # altar, cross, candlesticks (far right)
    ax = 2620
    d.rounded_rectangle([(ax - 150) * SS, 470 * SS, (ax + 150) * SS, FLOOR * SS], 8 * SS, fill=(96, 74, 62),
                        outline=INK, width=4 * SS)
    d.rectangle([(ax - 165) * SS, 456 * SS, (ax + 165) * SS, 478 * SS], fill=(236, 228, 210), outline=INK, width=3 * SS)
    d.rectangle([(ax - 6) * SS, 300 * SS, (ax + 6) * SS, 456 * SS], fill=(204, 170, 92), outline=INK, width=2 * SS)
    d.rectangle([(ax - 46) * SS, 336 * SS, (ax + 46) * SS, 348 * SS], fill=(204, 170, 92), outline=INK, width=2 * SS)
    for cx in CANDLES:
        d.rectangle([(cx - 9) * SS, 380 * SS, (cx + 9) * SS, 456 * SS], fill=(242, 236, 216), outline=INK, width=2 * SS)
    # pulpit (left of altar)
    px = 2280
    d.polygon([((px - 70) * SS, 330 * SS), ((px + 70) * SS, 330 * SS), ((px + 50) * SS, 470 * SS),
               ((px - 50) * SS, 470 * SS)], fill=WOOD, outline=INK)
    d.rectangle([(px - 14) * SS, 470 * SS, (px + 14) * SS, FLOOR * SS], fill=WOOD_SH, outline=INK, width=3 * SS)
    # floor planks
    d.rectangle([0, FLOOR * SS, w, h], fill=(44, 36, 40))
    for k in range(1, 8):
        yy = FLOOR + k * k * 4.2
        d.line([(0, yy * SS), (w, yy * SS)], fill=(34, 28, 32), width=2 * SS)
    d.line([(0, FLOOR * SS), (w, FLOOR * SS)], fill=INK, width=4 * SS)
    return img


WINDOWS = [420, 1020, 1620]
CANDLES = [2500, 2740]
PEWS = [700, 1000, 1300, 1600, 1900]
PEW_LEN = 250


# ================================ congregation: seated, facing the altar (right) =============================
HATS = ["bonnet", "tricorn", "kerchief", "brim", "bonnet", "tricorn", "cap", "kerchief", "brim", "bonnet"]
SEATED = []
for i, p in enumerate(PEWS):
    for k in range(2):
        SEATED.append(dict(x=p + 70 + k * 105, hat=HATS[(2 * i + k) % len(HATS)], sc=1.0 + .06 * ((i + k) % 3 - 1)))
HUSBAND_IDX = 7          # sits in the 4th pew
SEATED[HUSBAND_IDX]["hat"] = "brim"
LOOK_IDX = 3             # the face she sees first (2nd pew, rear seat)


def tf(cam):
    cx, cy, z = cam
    return lambda x, y: (((x - cx) * z + W / 2) * SS, ((y - cy) * z + H / 2) * SS), lambda v: v * z * SS


def E(d, P, S, x, y, rx, ry, fill, ol=INK, w=3.5):
    X, Y = P(x, y)
    d.ellipse([X - S(rx), Y - S(ry), X + S(rx), Y + S(ry)], fill=fill, outline=ol, width=max(1, round(S(w))) if ol else 0)


def PL(d, P, S, pts, fill, ol=INK, w=3.5):
    Q = [P(x, y) for x, y in pts]
    d.polygon(Q, fill=fill)
    if ol:
        d.line(Q + [Q[0], Q[1]], fill=ol, width=max(1, round(S(w))), joint="curve")


def LN(d, P, S, pts, fill, w):
    d.line([P(x, y) for x, y in pts], fill=fill, width=max(1, round(S(w))), joint="curve")



def smooth(pts, n=8, closed=True):
    """Catmull-Rom through the points -> rounded polygon."""
    out, m = [], len(pts)
    rng = range(m) if closed else range(m - 1)
    for i in rng:
        p0, p1, p2, p3 = pts[(i - 1) % m], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]
        if not closed:
            p0 = pts[max(i - 1, 0)]; p3 = pts[min(i + 2, m - 1)]
        for k in range(n):
            u = k / n
            out.append(tuple(.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u +
                                   (-a + 3 * b - 3 * c + d) * u ** 3) for a, b, c, d in zip(p0, p1, p2, p3)))
    return out


def mix(c1, c2, k):
    return tuple(int(lerp(a, b, k)) for a, b in zip(c1, c2))


def draw_seated(d, P, S, s, lit, t, rise=0.0):
    """lit 0 = silhouette in the dark, 1 = candlelight on the face. rise 0..1 stands up (husband)."""
    x, sc = s["x"], s["sc"]
    y = 520 - 70 * ease(rise)
    sil = (28, 26, 38)
    coat = mix(sil, (58, 56, 70), lit)
    PL(d, P, S, smooth([(x - 34 * sc, y + 14), (x - 12 * sc, y - 4), (x + 22 * sc, y - 2), (x + 38 * sc, y + 30), (x + 40 * sc, y + 120), (x - 42 * sc, y + 120)]), coat)
    hx, hy = x + 4, y - 30 * sc
    skin = mix(sil, DEAD, lit)
    E(d, P, S, hx, hy, 25 * sc, 29 * sc, skin)
    if lit > 0.05:          # profile facing right: sunken eye, nose, thin mouth
        k = lit
        E(d, P, S, hx + 12 * sc, hy - 5 * sc, 7 * sc, 8 * sc, mix(skin, (16, 12, 18), k), None)
        E(d, P, S, hx + 13 * sc, hy - 4 * sc, 1.6 * sc, 1.6 * sc, mix(skin, (226, 232, 216), k), None)
        PL(d, P, S, [(hx + 22 * sc, hy - 2 * sc), (hx + 30 * sc, hy + 7 * sc), (hx + 22 * sc, hy + 9 * sc)],
           mix(skin, DEAD_SH, k), INK, 2.5)
        LN(d, P, S, [(hx + 12 * sc, hy + 17 * sc), (hx + 22 * sc, hy + 16 * sc)], mix(skin, (40, 30, 34), k), 2.5)
        E(d, P, S, hx - 4 * sc, hy + 6 * sc, 6 * sc, 9 * sc, mix(skin, DEAD_SH, k), None)  # hollow cheek
    hat, top = s["hat"], hy - 26 * sc
    hc = mix(sil, (34, 30, 40), lit)
    if hat == "tricorn":
        PL(d, P, S, [(hx - 34 * sc, top + 8), (hx + 34 * sc, top + 8), (hx + 18 * sc, top - 16 * sc),
                     (hx - 18 * sc, top - 16 * sc)], hc)
    elif hat == "brim":
        PL(d, P, S, [(hx - 38 * sc, top + 6), (hx + 38 * sc, top + 6), (hx + 38 * sc, top + 13), (hx - 38 * sc, top + 13)], hc)
        PL(d, P, S, [(hx - 19 * sc, top + 6), (hx + 19 * sc, top + 6), (hx + 16 * sc, top - 28 * sc), (hx - 16 * sc, top - 28 * sc)], hc)
    elif hat in ("bonnet", "kerchief"):
        bc = mix(sil, (214, 208, 194) if hat == "bonnet" else (120, 60, 58), lit)
        PL(d, P, S, [(hx - 28 * sc, hy + 14 * sc), (hx - 30 * sc, hy - 18 * sc), (hx - 8 * sc, hy - 34 * sc),
                     (hx + 14 * sc, hy - 30 * sc), (hx + 8 * sc, hy - 10 * sc), (hx - 8 * sc, hy + 18 * sc)], bc)
    else:
        PL(d, P, S, [(hx - 25 * sc, top + 16), (hx + 25 * sc, top + 16), (hx + 20 * sc, top - 2), (hx - 20 * sc, top - 2)],
           mix(sil, (92, 44, 46), lit))


def draw_pew(d, P, S, px):
    PL(d, P, S, [(px - 10, 548), (px + PEW_LEN, 548), (px + PEW_LEN, 566), (px - 10, 566)], WOOD_HI)
    PL(d, P, S, [(px, 566), (px + PEW_LEN, 566), (px + PEW_LEN, FLOOR), (px, FLOOR)], WOOD)
    PL(d, P, S, [(px + PEW_LEN - 34, 566), (px + PEW_LEN, 566), (px + PEW_LEN, FLOOR), (px + PEW_LEN - 34, FLOOR)],
       WOOD_SH, INK, 2.5)
    LN(d, P, S, [(px + 20, 590), (px + PEW_LEN - 50, 590)], WOOD_SH, 2.5)


# =========================================== the widow ======================================================
def widow_motion(t):
    """x, walk phase (None = standing), look (-1 left .. 1 right), expression, recoil."""
    if t < 4.6:
        x = 520 + 205 * t - 10 * ease(t / 4.6) * t
        return x, t * 2.2, .9, "calm", 0.0
    if t < 6.2:             # slows to a stop, glances back-left at the pew
        k = ease((t - 4.6) / 1.0)
        x = 1424 + 40 * k
        return x, (None if k > .95 else 4.6 * 2.2 + (t - 4.6) * 2.2 * (1 - k)), lerp(.9, -1, ease((t - 5.0) / .5)), \
            "uneasy" if t > 5.4 else "calm", 0.0
    x = 1464
    if t < 9.0:
        return x, None, -1 if t < 8.4 else lerp(-1, 1, ease((t - 8.4) / .4)), "scared", ease((t - 6.2) / .5)
    return x, None, 1, "scared", 1.0


def blink(t):
    for b in (1.4, 3.6, 7.9, 10.6):
        if 0 <= t - b < .13:
            return .08
    return 1.0


def draw_widow(d, P, S, t):
    x, walk, look, expr, recoil = widow_motion(t)
    gy = FLOOR + 40                          # she walks in the aisle, in front of the pews
    bob = 0 if walk is None else 5 * abs(math.sin(walk * math.pi))
    lean = 0 if walk is None else 4
    x = x - 10 * recoil
    shake = 1.2 * math.sin(t * 55) * recoil
    hip = gy - 122 - bob
    sway = 0 if walk is None else math.sin(walk * math.pi) * 6
    # feet peeking from the hem
    for side in (-1, 1):
        ph = 0 if walk is None else math.sin(walk * math.pi + (0 if side < 0 else math.pi))
        fx = x + side * 10 + ph * 18
        lift = 0 if walk is None else max(0, -math.cos(walk * math.pi + (0 if side < 0 else math.pi))) * 6
        PL(d, P, S, [(fx - 8, gy - 12 - lift), (fx + 20, gy - 12 - lift), (fx + 22, gy - lift), (fx - 8, gy - lift)],
           (34, 26, 24))
    # dress: bell shape, shadow on the left (light comes from the candles on the right)
    nx, ny = x + lean, hip - 80                      # neck point
    dress = smooth([(nx - 26, ny + 60), (nx + 26, ny + 60), (x + 60 + sway, gy - 10), (x + 2 + sway, gy - 4),
                    (x - 60 + sway, gy - 10)])
    PL(d, P, S, dress, DRESS)
    PL(d, P, S, smooth([(nx - 24, ny + 66), (nx - 6, ny + 66), (x - 16 + sway, gy - 8), (x - 54 + sway, gy - 12)]),
       DRESS_SH, None)
    # the light-blue half-cloak: rounded cape over the shoulders, lagging behind the walk
    lag = 0 if walk is None else math.sin(walk * math.pi - .8) * 6
    cape = smooth([(nx - 20, ny - 4), (nx + 22, ny - 4), (nx + 50, ny + 22), (nx + 62, ny + 88),
                   (nx + 20, ny + 104), (nx - 26 - lag, ny + 104), (nx - 64 - lag, ny + 86), (nx - 50, ny + 22)])
    PL(d, P, S, cape, CLOAK)
    PL(d, P, S, smooth([(nx - 20, ny), (nx - 4, ny + 2), (nx - 20 - lag, ny + 100), (nx - 60 - lag, ny + 84),
                        (nx - 46, ny + 24)]), CLOAK_SH, None)
    LN(d, P, S, [(nx + 2, ny + 6), (nx + 4, ny + 98)], CLOAK_SH, 3)             # front opening
    if recoil > .1:       # hands come out and clutch the cloak together
        for hxo in (-8, 12):
            E(d, P, S, nx + 3 + hxo, ny + 40 - 12 * recoil, 10, 9, SKIN)
    elif walk is not None:
        E(d, P, S, nx + 46 + math.sin(walk * math.pi) * 6, ny + 96, 9, 9, SKIN)
    # head: the white kerchief (skaut) frames the face like a hood, knotted under the chin
    face_dir = look
    hx, hy = nx + 6 + shake, ny - 44
    PL(d, P, S, smooth([(hx - 50, hy + 30), (hx - 54, hy - 14), (hx - 30, hy - 52), (hx + 18, hy - 56),
                        (hx + 50, hy - 24), (hx + 50, hy + 26), (hx + 12, hy + 52), (hx - 26, hy + 52)]), SCARF)
    PL(d, P, S, smooth([(hx - 50, hy + 30), (hx - 54, hy - 14), (hx - 36, hy - 40), (hx - 36, hy + 36)]),
       SCARF_SH, None)
    E(d, P, S, hx + 4 * face_dir, hy + 6, 37, 39, SKIN)                        # face
    E(d, P, S, hx - 22 * face_dir, hy + 14, 12, 20, SKIN_SH, None)            # far-cheek shade
    LN(d, P, S, smooth([(hx - 34, hy - 12), (hx - 10, hy - 30), (hx + 20, hy - 30), (hx + 40, hy - 10)], 6, False),
       SCARF_SH, 4)                                                           # kerchief fold on the forehead
    PL(d, P, S, smooth([(hx - 10, hy + 46), (hx + 10, hy + 46), (hx + 6, hy + 62), (hx - 8, hy + 60)]), SCARF)
    # eyes
    ex0 = hx + 12 * face_dir
    hy = hy + 8
    bl = blink(t)
    wide = {"calm": 1.0, "uneasy": 1.12, "scared": 1.42}[expr]
    pup = {"calm": 5.0, "uneasy": 4.4, "scared": 2.8}[expr]
    for dx in (-14, 14):
        ex = ex0 + dx
        E(d, P, S, ex, hy - 2, 10 * wide, 12.5 * wide * bl, (252, 250, 246), INK, 2.8)
        if bl > .5:
            E(d, P, S, ex + 3.5 * face_dir, hy - 1, pup, pup * 1.05, INK, None)
            E(d, P, S, ex + 3.5 * face_dir + 1.6, hy - 3, 1.5, 1.5, (255, 255, 255), None)
    # brows: worried tilt grows with fear
    tilt = {"calm": 0, "uneasy": 5, "scared": 10}[expr]
    for dx, sgn in ((-14, 1), (14, -1)):
        ex = ex0 + dx
        LN(d, P, S, [(ex - 10, hy - 22 - (tilt if sgn < 0 else 0) * .3 - wide * 2),
                     (ex + 10, hy - 22 - (tilt if sgn > 0 else 0) - wide * 2)], (70, 50, 44), 4)
    # age lines, nose, mouth
    LN(d, P, S, [(ex0 - 30, hy + 4), (ex0 - 26, hy + 8)], SKIN_SH, 2)
    E(d, P, S, ex0 + 3 * face_dir, hy + 14, 5, 4.5, SKIN_SH, None)
    if expr == "calm":
        LN(d, P, S, [(ex0 - 9, hy + 28), (ex0, hy + 31), (ex0 + 9, hy + 28)], (90, 44, 44), 3)
    elif expr == "uneasy":
        LN(d, P, S, [(ex0 - 8, hy + 30), (ex0 + 8, hy + 29)], (90, 44, 44), 3)
    else:
        E(d, P, S, ex0, hy + 31, 6, 7 + 1.5 * math.sin(t * 7), (70, 24, 30), INK, 2)
    E(d, P, S, ex0 + 22 * face_dir, hy + 16, 7, 4, (236, 160, 150), None)  # blush


# =============================================== camera =====================================================
def camera(t):
    x = widow_motion(t)[0]
    drift = (6 * math.sin(t * .7), 4 * math.sin(t * .9 + 1))
    if t < 4.6:      # wide tracking
        c = (x + 230, 400, 1.0)
    elif t < 6.2:    # settle, slight push
        k = ease((t - 4.6) / 1.6)
        c = (lerp(1424 + 230, 1360, k), lerp(400, 430, k), lerp(1.0, 1.2, k))
    elif t < 7.6:    # push onto the dead face she is looking at
        k = ease((t - 6.2) / .8)
        s = SEATED[LOOK_IDX]
        c = (lerp(1360, s["x"] + 20, k), lerp(430, 480, k), lerp(1.2, 2.6, k))
    elif t < 9.6:    # close-up on her
        k = ease((t - 7.6) / .25)
        c = (lerp(SEATED[LOOK_IDX]["x"], 1470, k), lerp(480, 470, k), lerp(2.6, 2.3, k))
    else:            # pull back as the husband rises across the aisle
        k = ease((t - 9.6) / 1.6)
        c = (lerp(1470, 1600, k), lerp(470, 420, k), lerp(2.3, 1.25, k))
    return (c[0] + drift[0], c[1] + drift[1], c[2])


# ============================================== frame ========================================================
BG = None
GRAIN = RNG.normal(0, 7, (8, H, W, 1)).astype(np.int16)


def frame(i):
    global BG
    if BG is None:
        BG = build_bg()
    t = i / FPS
    cam = camera(t)
    P, S = tf(cam)
    # crop the static world through the camera
    x0, y0 = (cam[0] - W / 2 / cam[2]) * SS, (cam[1] - H / 2 / cam[2]) * SS
    x1, y1 = (cam[0] + W / 2 / cam[2]) * SS, (cam[1] + H / 2 / cam[2]) * SS
    img = BG.transform((W * SS, H * SS), Image.EXTENT, (x0, y0, x1, y1), Image.BILINEAR)
    d = ImageDraw.Draw(img)
    # candle flames
    for cx in CANDLES:
        f = 1 + .14 * math.sin(t * 15 + cx) + .07 * math.sin(t * 37 + cx)
        E(d, P, S, cx, 366 - 3 * f, 6 * f, 15 * f, (255, 214, 130), None)
        E(d, P, S, cx, 370, 3, 7, (255, 250, 220), None)
    # congregation (behind the pew backs)
    for j, s in enumerate(SEATED):
        lit = 0.0
        if j == LOOK_IDX:
            lit = ease((t - 6.0) / .8)
        elif j != HUSBAND_IDX:
            lit = .35 * ease((t - 8.0) / 1.5)
        rise = ease((t - 9.9) / 1.4) if j == HUSBAND_IDX else 0
        if j == HUSBAND_IDX:
            lit = ease((t - 9.9) / 1.0)
        draw_seated(d, P, S, s, lit, t, rise)
    for p in PEWS:
        draw_pew(d, P, S, p)
    draw_widow(d, P, S, t)
    # foreground pew silhouettes (parallax, out of focus)
    fg = Image.new("RGBA", img.size, (0, 0, 0, 0))
    fd = ImageDraw.Draw(fg)
    for k, fx in enumerate(range(200, 3000, 560)):
        par = 1.35
        X = ((fx - cam[0] * par + cam[0]) - cam[0]) * cam[2] + W / 2
        fd.rounded_rectangle([X * SS, (H - 70 * cam[2] + 30) * SS, (X + 300 * cam[2]) * SS, (H + 200) * SS],
                             12 * SS, fill=(10, 8, 14, 235))
    fg = fg.filter(ImageFilter.GaussianBlur(10 * SS))
    img.paste(fg, (0, 0), fg)
    img = img.resize((W, H), Image.LANCZOS)
    # lighting: warm candle pool, cool moon shafts with dust, vignette, grain
    a = np.asarray(img).astype(np.int16)
    yy, xx = np.mgrid[0:H, 0:W]
    warm = np.zeros((H, W), np.float32)
    for cx in CANDLES:
        X, Y = P(cx, 370)
        X, Y = X / SS, Y / SS
        r = 420 * cam[2] * (1 + .04 * math.sin(t * 11 + cx))
        warm += np.exp(-((xx - X) ** 2 + (yy - Y) ** 2) / (2 * r * r)) * .9
    a = a + (warm[..., None] * np.array([70, 40, 12])).astype(np.int16)
    for wx in WINDOWS:
        X0, Y0 = P(wx, 230)
        X0 /= SS; Y0 /= SS
        u = (xx - X0) - (yy - Y0) * .45
        beam = np.exp(-(u / (70 * cam[2])) ** 2) * (yy > Y0) * np.clip(1 - (yy - Y0) / (520 * cam[2]), 0, 1)
        a = a + (beam[..., None] * np.array([26, 34, 52])).astype(np.int16)
    vig = np.clip(1.15 - (((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2) * 1.6, .35, 1)
    a = (a * vig[..., None]).astype(np.int16) + GRAIN[i % len(GRAIN)]
    img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    # dust motes in the moonlight
    d = ImageDraw.Draw(img)
    for k in range(40):
        px = (k * 137.5 + t * 6 * (1 + k % 3)) % WW
        py = 200 + (k * 61.3 + 12 * math.sin(t * .8 + k)) % 420
        X, Y = P(px, py)
        r = 1.2 * cam[2]
        d.ellipse([X / SS - r, Y / SS - r, X / SS + r, Y / SS + r], fill=(176, 190, 220))
    return img


if __name__ == "__main__":
    if "--frames" in sys.argv:
        ts = [float(v) for v in sys.argv[sys.argv.index("--frames") + 1].split(",")]
        for tt in ts:
            frame(int(tt * FPS)).save(OUT.replace(".png", f"_{tt:05.2f}.png"))
        sys.exit()
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", OUT],
                         stdin=subprocess.PIPE)
    for i in range(N):
        p.stdin.write(frame(i).tobytes())
    p.stdin.close(); p.wait()
    print("wrote", OUT)
