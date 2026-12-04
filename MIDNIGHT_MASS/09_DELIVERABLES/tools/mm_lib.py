"""THE MIDNIGHT MASS: drawing library (puppets, sets, light) for the hand-built 2D animation.

Every frame is drawn: characters are rigged puppets (walk cycles, blinks, expressions, mouth flaps, cloth lag),
sets are drawn in code, light and grain are added per frame. World units are 1x; SS = supersampling.
"""
import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS, SS = 1280, 720, 25, 2
INK = (26, 20, 30)
SKIN, SKIN_SH = (238, 214, 180), (214, 168, 146)
DEAD, DEAD_SH = (186, 194, 182), (140, 154, 146)
CLOAK, CLOAK_SH = (128, 176, 214), (92, 136, 178)
DRESS, DRESS_SH = (34, 38, 66), (24, 26, 48)
SCARF, SCARF_SH = (240, 228, 200), (204, 190, 160)
NIGHTGOWN, NIGHTGOWN_SH = (226, 222, 210), (186, 182, 172)
WOOD, WOOD_SH, WOOD_HI = (92, 58, 40), (62, 38, 28), (124, 82, 56)
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
ANTON = os.path.join(ROOT, "DB_COOPER/09_DELIVERABLES/tools/fonts/Anton-Regular.ttf")
RNG = np.random.default_rng(3)


def ease(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def lerp(a, b, t):
    return a + (b - a) * t


def mix(c1, c2, k):
    k = min(1.0, max(0.0, k))
    return tuple(int(lerp(a, b, k)) for a, b in zip(c1, c2))


def smooth(pts, n=8, closed=True):
    out, m = [], len(pts)
    for i in (range(m) if closed else range(m - 1)):
        p0, p1, p2, p3 = pts[(i - 1) % m], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]
        if not closed:
            p0, p3 = pts[max(i - 1, 0)], pts[min(i + 2, m - 1)]
        for k in range(n):
            u = k / n
            out.append(tuple(.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u +
                                   (-a + 3 * b - 3 * c + d) * u ** 3) for a, b, c, d in zip(p0, p1, p2, p3)))
    if not closed:
        out.append(pts[-1])
    return out


class Cam:
    def __init__(self, cx, cy, z=1.0):
        self.cx, self.cy, self.z = cx, cy, z

    def P(self, x, y):
        return ((x - self.cx) * self.z + W / 2) * SS, ((y - self.cy) * self.z + H / 2) * SS

    def S(self, v):
        return v * self.z * SS


class Pen:
    """Drawing in world coordinates through a camera, with optional horizontal mirroring about ox."""

    def __init__(self, d, cam, ox=0.0, f=1):
        self.d, self.cam, self.ox, self.f = d, cam, ox, f

    def mirror(self, ox, f):
        return Pen(self.d, self.cam, ox, f)

    def p(self, x, y):
        return self.cam.P(self.ox + self.f * (x - self.ox), y)

    def s(self, v):
        return self.cam.S(v)

    def E(self, x, y, rx, ry, fill, ol=INK, w=3.5):
        X, Y = self.p(x, y)
        R, Q = self.s(rx), self.s(ry)
        self.d.ellipse([X - R, Y - Q, X + R, Y + Q], fill=fill, outline=ol, width=max(1, round(self.s(w))) if ol else 0)

    def PL(self, pts, fill, ol=INK, w=3.5):
        Q = [self.p(x, y) for x, y in pts]
        if fill is not None:
            self.d.polygon(Q, fill=fill)
        if ol:
            self.d.line(Q + [Q[0], Q[1]], fill=ol, width=max(1, round(self.s(w))), joint="curve")

    def LN(self, pts, fill, w):
        self.d.line([self.p(x, y) for x, y in pts], fill=fill, width=max(1, round(self.s(w))), joint="curve")

    def R(self, x0, y0, x1, y1, fill, ol=INK, w=3, r=0):
        a, b = self.p(x0, y0), self.p(x1, y1)
        box = [min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1])]
        if r:
            self.d.rounded_rectangle(box, self.s(r), fill=fill, outline=ol, width=max(1, round(self.s(w))) if ol else 0)
        else:
            self.d.rectangle(box, fill=fill, outline=ol, width=max(1, round(self.s(w))) if ol else 0)


# =========================================== heads ===========================================================
# Style "B+D" (producer, 4 Dec 2026): B's flat faces (thick outline, big white eyes, no shading, no blush, no nose
# blobs) + D's Nordic-folk colours and the rosemaling-dotted shawl.
HEAD_W = 5.0            # outline width of heads
FOLK_RED = (190, 70, 50)
BROW = (34, 30, 52)


def eyes(pn, ex0, ey, look, expr, blink, dead=False, closed=False):
    wide = {"calm": 1.0, "sad": .95, "uneasy": 1.1, "scared": 1.35, "shut": 1.0, "stare": 1.15}[expr]
    pup = {"calm": 5.2, "sad": 5.2, "uneasy": 4.6, "scared": 3.2, "shut": 5, "stare": 3.6}[expr]
    for dx in (-15, 15):
        ex = ex0 + dx
        if closed or expr == "shut" or blink < .5:
            k = -3 if expr == "shut" else 0
            pn.LN(smooth([(ex - 10, ey + k), (ex, ey + 4 + k), (ex + 10, ey + k)], 4, False), INK, 4)
            continue
        if dead:
            pn.E(ex, ey, 11, 11, (20, 18, 30), INK, 3.5)
            pn.E(ex + 2 * look, ey, 2.6, 2.6, (236, 240, 230), None)
            continue
        r = 11.5 * wide
        pn.E(ex, ey, r, r, (255, 255, 255), INK, 3.5)
        pn.E(ex + 3.5 * look, ey + 1, pup, pup, INK, None)
    tilt = {"calm": 0, "sad": 7, "uneasy": 5, "scared": 10, "shut": 8, "stare": 6}[expr]
    for dx, sgn in ((-15, 1), (15, -1)):
        ex = ex0 + dx
        pn.LN([(ex - 11, ey - 19 - (tilt if sgn < 0 else 0) * .3 - wide * 3),
               (ex + 11, ey - 19 - (tilt if sgn > 0 else 0) - wide * 3)], BROW, 5)


def mouth(pn, mx, my, expr, talk, t, col=INK):
    if talk > .08:
        pn.E(mx, my + 1, 5 + 3 * talk, 2 + 8 * talk, (60, 20, 28), INK, 3)
    elif expr == "scared":
        pn.E(mx, my + 1, 6, 8 + 1.5 * math.sin(t * 7), (60, 20, 28), INK, 3)
    elif expr == "calm":
        pn.LN([(mx - 10, my - 2), (mx, my + 3), (mx + 10, my - 2)], INK, 4)
    elif expr == "sad":
        pn.LN([(mx - 9, my + 3), (mx, my - 1), (mx + 9, my + 3)], INK, 4)
    else:
        pn.LN([(mx - 9, my), (mx + 9, my - 1)], INK, 4)


def widow_head(pn, hx, hy, look=1.0, expr="calm", blink=1.0, talk=0.0, t=0.0, closed=False, scarf=True):
    if scarf:
        pn.PL(smooth([(hx - 50, hy + 30), (hx - 54, hy - 14), (hx - 30, hy - 52), (hx + 18, hy - 56),
                      (hx + 50, hy - 24), (hx + 50, hy + 26), (hx + 12, hy + 52), (hx - 26, hy + 52)]), SCARF, INK, HEAD_W)
    else:   # night: grey hair, no kerchief
        pn.E(hx - 6, hy - 10, 46, 46, (150, 146, 140), INK, HEAD_W)
    pn.E(hx + 4 * look, hy + 6, 37, 39, SKIN, INK, HEAD_W)
    if scarf:       # the scarf's front edge as a band over the forehead, with rosemaling dots
        cx = hx + 4 * look
        band = smooth([(cx - 38, hy - 2), (cx - 32, hy - 28), (cx, hy - 40), (cx + 32, hy - 28), (cx + 38, hy - 2),
                       (cx + 22, hy - 16), (cx, hy - 21), (cx - 22, hy - 16)], 6)
        pn.PL(band, SCARF, INK, HEAD_W * .8)
        for a in range(-150, 160, 30):
            r = math.radians(a - 90)
            dx, dy = 46 * math.cos(r), 46 * math.sin(r)
            if dy < 20:
                pn.E(hx + dx, hy + dy, 3.2, 3.2, FOLK_RED, None)
        pn.PL(smooth([(hx - 10, hy + 46), (hx + 10, hy + 46), (hx + 6, hy + 62), (hx - 8, hy + 60)]), SCARF, INK, 3.5)
    else:
        pn.PL(smooth([(hx - 30, hy - 24), (hx + 10, hy - 36), (hx + 40, hy - 18), (hx + 4, hy - 26)]), (150, 146, 140), None)
    ex0, ey = hx + 12 * look, hy + 8
    eyes(pn, ex0, ey, look, expr, blink, closed=closed)
    mouth(pn, ex0, ey + 26, expr, talk, t)


def man_head(pn, hx, hy, look=1.0, expr="calm", blink=1.0, talk=0.0, t=0.0, dead=False, lit=1.0, hat="brim",
             hair=(70, 56, 48), beard=False, closed=False):
    skin = DEAD if dead else SKIN
    sil = (28, 26, 38)
    skin = mix(sil, skin, lit)
    pn.E(hx, hy + 4, 38, 42, skin, INK, HEAD_W)
    if lit > .3:
        if beard:
            pn.PL(smooth([(hx - 30, hy + 18), (hx + 30, hy + 18), (hx + 20, hy + 50), (hx - 18, hy + 50)]),
                  mix(sil, (150, 150, 146) if dead else hair, lit), INK, 3.5)
        ex0, ey = hx + 12 * look, hy + 2
        eyes(pn, ex0, ey, look, "stare" if dead else expr, blink, dead=dead, closed=closed)
        mouth(pn, ex0, ey + 30, "uneasy" if (dead and expr == "calm") else expr, talk, t)
    hc = mix(sil, (30, 32, 52), lit)
    top = hy - 30
    if hat == "brim":
        pn.PL([(hx - 46, top + 8), (hx + 46, top + 8), (hx + 46, top + 15), (hx - 46, top + 15)], hc, INK, HEAD_W * .8)
        pn.PL([(hx - 24, top + 8), (hx + 24, top + 8), (hx + 20, top - 30), (hx - 20, top - 30)], hc, INK, HEAD_W * .8)
    elif hat == "tricorn":
        pn.PL([(hx - 44, top + 10), (hx + 44, top + 10), (hx + 22, top - 22), (hx - 22, top - 22)], hc, INK, HEAD_W * .8)
    elif hat == "cap":
        pn.PL(smooth([(hx - 38, top + 14), (hx - 30, top - 8), (hx + 20, top - 12), (hx + 44, top + 10)]),
              mix(sil, (196, 150, 60), lit), INK, HEAD_W * .8)
    elif hat == "bald":
        pn.PL(smooth([(hx - 38, hy - 4), (hx - 30, hy - 30), (hx - 10, hy - 36)], 4, False) + [(hx - 20, hy)],
              mix(sil, hair, lit), None)
    elif hat == "bonnet":
        bc = mix(sil, (214, 208, 194), lit)
        pn.PL(smooth([(hx - 42, hy + 24), (hx - 46, hy - 20), (hx - 12, hy - 46), (hx + 26, hy - 40),
                      (hx + 14, hy - 14), (hx - 12, hy + 28)]), bc, INK, HEAD_W * .8)


# ========================================= full figures ======================================================
def widow(pn, x, gy, t, walk=None, look=1.0, expr="calm", blink=1.0, talk=0.0, cloak="on", cloak_k=0.0,
          hands="none", shake=0.0, outfit="church", lean=0.0, speed=1.0):
    """Side view, facing right in local coords. cloak: on | off | drop (k: 0 above -> 1 on) | loose | snatch (k)."""
    bob = 0 if walk is None else 5 * abs(math.sin(walk * math.pi))
    hip = gy - 122 - bob
    sway = 0 if walk is None else math.sin(walk * math.pi) * 6
    dcol, dsh = (DRESS, DRESS_SH) if outfit == "church" else (NIGHTGOWN, NIGHTGOWN_SH)
    for side in (-1, 1):
        ph = 0 if walk is None else math.sin(walk * math.pi + (0 if side < 0 else math.pi))
        fx = x + side * 10 + ph * 18 * speed
        lift = 0 if walk is None else max(0, -math.cos(walk * math.pi + (0 if side < 0 else math.pi))) * 6
        pn.PL([(fx - 8, gy - 12 - lift), (fx + 20, gy - 12 - lift), (fx + 22, gy - lift), (fx - 8, gy - lift)], (34, 26, 24))
    nx, ny = x + lean + (2 if walk is not None else 0), hip - 80
    pn.PL(smooth([(nx - 26, ny + 60), (nx + 26, ny + 60), (x + 60 + sway, gy - 10), (x + 2 + sway, gy - 4),
                  (x - 60 + sway, gy - 10)]), dcol)
    pn.PL(smooth([(nx - 24, ny + 66), (nx - 6, ny + 66), (x - 16 + sway, gy - 8), (x - 54 + sway, gy - 12)]), dsh, None)
    # bodice
    pn.PL(smooth([(nx - 24, ny), (nx + 24, ny), (nx + 28, ny + 66), (nx - 28, ny + 66)]), dcol)
    lag = 0 if walk is None else math.sin(walk * math.pi - .8) * 6 * speed
    if cloak in ("on", "drop", "loose", "snatch"):
        dy, dx, rot = 0.0, 0.0, 0.0
        if cloak == "drop":
            dy = -90 * (1 - ease(cloak_k))
        if cloak == "loose":
            dy = 6
        if cloak == "snatch":
            k = cloak_k
            dx, dy, rot = -420 * k * k, -60 * math.sin(k * math.pi) - 20 * k, k
        pts = [(nx - 20, ny - 4), (nx + 22, ny - 4), (nx + 50, ny + 22), (nx + 62, ny + 88), (nx + 20, ny + 104),
               (nx - 26 - lag, ny + 104), (nx - 64 - lag, ny + 86), (nx - 50, ny + 22)]
        if rot:
            pts = [(px + (px - nx) * .5 * rot + (py - ny) * .4 * rot, py - (px - nx) * .3 * rot) for px, py in pts]
        pts = [(px + dx, py + dy) for px, py in pts]
        if cloak != "snatch" or cloak_k < .98:
            pn.PL(smooth(pts), CLOAK)
            if cloak != "snatch":
                pn.PL(smooth([(nx - 20 + dx, ny + dy), (nx - 4 + dx, ny + 2 + dy), (nx - 20 - lag + dx, ny + 100 + dy),
                              (nx - 60 - lag + dx, ny + 84 + dy), (nx - 46 + dx, ny + 24 + dy)]), CLOAK_SH, None)
                pn.LN([(nx + 2 + dx, ny + 6 + dy), (nx + 4 + dx, ny + 98 + dy)], CLOAK_SH, 3)
    # arms / hands
    if hands == "clutch":
        for hxo in (-8, 12):
            pn.E(nx + 3 + hxo, ny + 30, 10, 9, SKIN)
    elif hands == "throw":     # scattering grain: arm swings forward
        a = math.sin(t * 4.0)
        pn.LN([(nx + 10, ny + 14), (nx + 40 + 16 * a, ny + 50 - 10 * a)], dcol, 13)
        pn.E(nx + 42 + 16 * a, ny + 52 - 10 * a, 9, 9, SKIN)
        pn.E(nx - 6, ny + 74, 18, 12, (150, 120, 80))   # grain basket at the hip
    elif hands == "push":
        pn.LN([(nx + 10, ny + 14), (nx + 58, ny + 30)], dcol, 13)
        pn.E(nx + 60, ny + 30, 9, 9, SKIN)
    elif hands == "swing" and walk is not None:
        pn.E(nx + 46 + math.sin(walk * math.pi) * 6, ny + 96, 9, 9, SKIN)
    elif hands == "down":
        pn.E(nx + 34, ny + 98, 9, 9, SKIN)
    widow_head(pn, nx + 6 + shake * math.sin(t * 55), ny - 44, look, expr, blink, talk, t, scarf=(outfit == "church"))
    return nx, ny


def man(pn, x, gy, t, walk=None, look=1.0, expr="calm", blink=1.0, talk=0.0, dead=False, lit=1.0, hat="brim",
        coat=(52, 50, 64), beard=False, lean=0.0, ruff=False, robe=False, arm=None, scale=1.0):
    """Side view, facing right. Living villagers, the dead husband, the priest."""
    sil = (28, 26, 38)
    bob = 0 if walk is None else 5 * abs(math.sin(walk * math.pi))
    hip = gy - 118 * scale - bob
    cc = mix(sil, coat, lit)
    for side in (-1, 1):
        ph = 0 if walk is None else math.sin(walk * math.pi + (0 if side < 0 else math.pi))
        fx = x + side * 10 + ph * 20
        lift = 0 if walk is None else max(0, -math.cos(walk * math.pi + (0 if side < 0 else math.pi))) * 7
        if not robe:
            pn.LN([(x + side * 8, hip + 20), (fx + 4, gy - 10 - lift)], mix(sil, (40, 36, 40), lit), 16)
        pn.PL([(fx - 8, gy - 12 - lift), (fx + 22, gy - 12 - lift), (fx + 24, gy - lift), (fx - 8, gy - lift)], (30, 24, 24))
    nx, ny = x + lean, hip - 86 * scale
    body = [(nx - 30, ny + 4), (nx + 30, ny + 4), (nx + 40, hip + (110 if robe else 40)), (nx - 40, hip + (110 if robe else 40))]
    pn.PL(smooth(body), cc)
    pn.PL(smooth([(nx - 28, ny + 8), (nx - 10, ny + 8), (nx - 18, hip + (104 if robe else 36)), (nx - 38, hip + (104 if robe else 36))]),
          mix(sil, tuple(max(0, v - 18) for v in coat), lit), None)
    if arm == "raise":
        k = .5 + .5 * math.sin(t * 1.3)
        pn.LN([(nx + 14, ny + 18), (nx + 50, ny - 10 - 30 * k)], cc, 15)
        pn.E(nx + 52, ny - 12 - 30 * k, 10, 10, mix(sil, DEAD if dead else SKIN, lit))
    elif arm == "point":
        pn.LN([(nx + 14, ny + 18), (nx + 70, ny + 4)], cc, 15)
        pn.E(nx + 72, ny + 4, 9, 9, mix(sil, SKIN, lit))
    elif arm == "book":
        pn.LN([(nx + 14, ny + 18), (nx + 46, ny + 40)], cc, 15)
    else:
        sw = 0 if walk is None else math.sin(walk * math.pi) * 10
        pn.E(nx + 30 + sw, ny + 84, 9, 9, mix(sil, DEAD if dead else SKIN, lit))
    if ruff:
        pn.E(nx + 4, ny + 2, 34, 12, mix(sil, (244, 242, 236), lit), INK, 2.5)
        for k in range(-24, 30, 8):
            pn.LN([(nx + k, ny - 6), (nx + k + 2, ny + 10)], mix(sil, (200, 198, 190), lit), 2)
    man_head(pn, nx + 4, ny - 44, look, expr, blink, talk, t, dead, lit, hat, beard=beard)
    return nx, ny


def seated(pn, x, y, t, lit=0.0, hat="bonnet", sc=1.0, dead=True, look=1.0, expr="calm"):
    """Upper body above a pew back (pew backs drawn by the set on top). Facing right (toward the altar)."""
    sil = (28, 26, 38)
    coat = mix(sil, (58, 56, 70), lit)
    pn.PL(smooth([(x - 34 * sc, y + 14), (x - 12 * sc, y - 4), (x + 22 * sc, y - 2), (x + 38 * sc, y + 30),
                   (x + 40 * sc, y + 120), (x - 42 * sc, y + 120)]), coat)
    if hat in ("bonnet", "kerchief"):
        bc = mix(sil, (214, 208, 194) if hat == "bonnet" else (120, 60, 58), lit)
        pn.PL(smooth([(x - 40, y - 4), (x - 46, y - 56), (x - 10, y - 86), (x + 30, y - 76), (x + 40, y - 46),
                      (x + 20, y - 40), (x - 16, y - 6)]), bc)
        man_head(pn, x + 4, y - 34 * sc, look, expr, 1, 0, t, dead, lit, "none")
    else:
        man_head(pn, x + 4, y - 34 * sc, look, expr, 1, 0, t, dead, lit, hat)


def hen(pn, x, y, t, ph=0.0, f=1):
    q = pn.mirror(x, f)
    peck = max(0, math.sin(t * 3 + ph)) ** 6
    q.E(x, y, 22, 16, (196, 120, 70))
    q.E(x - 16, y - 6, 10, 12, (176, 100, 60), None)
    hx, hy = x + 18 + 6 * peck, y - 16 + 16 * peck
    q.E(hx, hy, 10, 10, (206, 132, 80))
    q.PL([(hx + 8, hy - 2), (hx + 18, hy + 1), (hx + 8, hy + 4)], (240, 190, 60), INK, 2)
    q.E(hx, hy - 10, 4, 5, (210, 40, 40), None)
    q.E(hx + 3, hy - 2, 1.8, 1.8, INK, None)
    q.LN([(x - 4, y + 14), (x - 4, y + 26)], (220, 170, 60), 3)
    q.LN([(x + 6, y + 14), (x + 6, y + 26)], (220, 170, 60), 3)


# ============================================ post-processing ================================================
GRAIN = RNG.normal(0, 6.5, (6, H, W, 1)).astype(np.int16)
_YY, _XX = np.mgrid[0:H, 0:W]


def post(img, cam, i, t, lights=(), beams=(), mood="night", vignette=1.0, dust=False, fade=1.0, snow=0.0):
    """lights: (x, y, radius, (r, g, b)) in world units; beams: (x, y, slope, width, length, (r, g, b))."""
    img = img.resize((W, H), Image.LANCZOS)
    a = np.asarray(img).astype(np.float32)
    add = np.zeros((H, W, 3), np.float32)
    for (lx, ly, r, col) in lights:
        X, Y = cam.P(lx, ly)
        X, Y = X / SS, Y / SS
        rr = r * cam.z * (1 + .04 * math.sin(t * 11 + lx))
        g = np.exp(-((_XX - X) ** 2 + (_YY - Y) ** 2) / (2 * rr * rr))
        add += g[..., None] * np.array(col, np.float32)
    for (bx, by, slope, bw, bl, col) in beams:
        X0, Y0 = cam.P(bx, by)
        X0 /= SS; Y0 /= SS
        u = (_XX - X0) - (_YY - Y0) * slope
        b = np.exp(-(u / (bw * cam.z)) ** 2) * (_YY > Y0) * np.clip(1 - (_YY - Y0) / (bl * cam.z), 0, 1)
        add += b[..., None] * np.array(col, np.float32)
    a += add
    if mood == "day":
        a = a * 1.02 + 4
    if vignette:
        vig = np.clip(1.15 - (((_XX - W / 2) / W) ** 2 + ((_YY - H / 2) / H) ** 2) * 1.6 * vignette, .35, 1)
        a *= vig[..., None]
    a = a * fade + GRAIN[i % len(GRAIN)]
    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(out)
    if dust:
        for k in range(36):
            px = (k * 137.5 + t * 6 * (1 + k % 3)) % 3000
            py = 200 + (k * 61.3 + 12 * math.sin(t * .8 + k)) % 420
            X, Y = cam.P(px, py)
            r = 1.2 * cam.z
            d.ellipse([X / SS - r, Y / SS - r, X / SS + r, Y / SS + r], fill=(176, 190, 220))
    if snow:
        for k in range(int(140 * snow)):
            sx = (k * 97.3 + 20 * math.sin(t * .7 + k)) % W
            sy = (k * 53.1 + t * (40 + k % 5 * 12)) % H
            r = 1.2 + (k % 3) * .7
            d.ellipse([sx - r, sy - r, sx + r, sy + r], fill=(232, 236, 246))
    return out


def text_img(img, text, y, size, color=(240, 236, 228), alpha=1.0, spacing=0):
    if alpha <= 0:
        return img
    f = ImageFont.truetype(ANTON, size)
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    w = d.textlength(text, font=f) + spacing * (len(text) - 1)
    x = (img.size[0] - w) / 2
    if spacing:
        for ch in text:
            d.text((x, y), ch, font=f, fill=color + (int(255 * alpha),))
            x += d.textlength(ch, font=f) + spacing
    else:
        d.text((x, y), text, font=f, fill=color + (int(255 * alpha),))
    base = img.convert("RGBA")
    base.alpha_composite(lay)
    return base.convert("RGB")
