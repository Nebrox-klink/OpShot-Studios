"""Midnight Mass style test v001: hand-built 2D puppet animation, every frame drawn (no still + camera move).

Kari (original design) walks up the candle-lit aisle at night, the congregation sits with their backs to her,
one by one they turn: pale faces, hollow eyes, clothes from long ago. She freezes and backs away.
Usage: python3 -I puppet_test.py OUT.mp4
"""
import math
import os
import random
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.abspath(sys.argv[1])
W, H, FPS, SECS = 1280, 720, 25, 10.0
SS = 2                      # supersampling
WW, WH = 2600, 720          # world size (1x units)
N = int(SECS * FPS)
random.seed(7)

# palette
NIGHT = (14, 18, 34); STONE = (46, 50, 70); STONE2 = (36, 40, 58); MOON = (150, 170, 210)
WOOD = (74, 48, 34); WOOD2 = (56, 36, 26); CANDLE = (255, 196, 110)
SKIN = (236, 196, 164); DEAD = (196, 204, 200); INK = (20, 16, 22)
SHAWL = (178, 34, 40); DRESS = (40, 56, 92); APRON = (214, 206, 186); HAIR = (98, 62, 34)


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def lerp(a, b, t):
    return a + (b - a) * t


class Cam:
    def __init__(self, cx, cy, z):
        self.cx, self.cy, self.z = cx, cy, z

    def p(self, x, y):  # world -> supersampled screen
        return ((x - self.cx) * self.z + W / 2) * SS, ((y - self.cy) * self.z + H / 2) * SS

    def s(self, v):
        return v * self.z * SS


def ell(d, cam, x, y, rx, ry, fill, outline=INK, w=3):
    X, Y = cam.p(x, y)
    d.ellipse([X - cam.s(rx), Y - cam.s(ry), X + cam.s(rx), Y + cam.s(ry)], fill=fill, outline=outline,
              width=max(1, int(cam.s(w))) if outline else 0)


def poly(d, cam, pts, fill, outline=INK, w=3):
    P = [cam.p(x, y) for x, y in pts]
    d.polygon(P, fill=fill)
    if outline:
        d.line(P + [P[0]], fill=outline, width=max(1, int(cam.s(w))), joint="curve")


def line(d, cam, pts, fill, w):
    d.line([cam.p(x, y) for x, y in pts], fill=fill, width=max(1, int(cam.s(w))), joint="curve")


# ---------------- background (world layer, drawn per frame through the camera so the camera can move) ----------
WINDOWS = [(300 + i * 520, 170) for i in range(5)]
PEW_X = [620, 900, 1180, 1460, 1740]          # pew fronts (side view: the aisle runs left -> right)
FLOOR = 560


def draw_bg(d, cam, t):
    d.rectangle([0, 0, W * SS, H * SS], fill=NIGHT)
    # back wall with stone courses
    poly(d, cam, [(-200, -600), (WW + 200, -600), (WW + 200, FLOOR), (-200, FLOOR)], STONE, None)
    for bx in range(-100, WW + 200, 260):
        poly(d, cam, [(bx, -600), (bx + 34, -600), (bx + 34, 60), (bx, 60)], STONE2, INK, 3)
    for row in range(-560, FLOOR, 46):
        line(d, cam, [(-200, row), (WW + 200, row)], STONE2, 3)
    # moonlit arched windows
    for wx, wy in WINDOWS:
        pts = [(wx - 55, wy + 170), (wx - 55, wy)] + [(wx + 55 * math.cos(a), wy - 55 * math.sin(a))
                                                      for a in [math.pi * k / 12 for k in range(13)]][::-1][::-1] + \
              [(wx + 55, wy + 170)]
        arc = [(wx - 55 * math.cos(math.pi * k / 12), wy - 55 * math.sin(math.pi * k / 12)) for k in range(13)]
        shape = [(wx - 55, wy + 170)] + arc + [(wx + 55, wy + 170)]
        poly(d, cam, shape, (60, 74, 112), INK, 4)
        line(d, cam, [(wx, wy - 55), (wx, wy + 170)], INK, 4)
        line(d, cam, [(wx - 55, wy + 70), (wx + 55, wy + 70)], INK, 4)
    # floor
    poly(d, cam, [(-200, FLOOR), (WW + 200, FLOOR), (WW + 200, WH + 200), (-200, WH + 200)], (30, 26, 34), None)
    line(d, cam, [(-200, FLOOR), (WW + 200, FLOOR)], INK, 4)
    # altar and candles at the far right
    poly(d, cam, [(2150, 420), (2420, 420), (2420, FLOOR), (2150, FLOOR)], (88, 70, 60), INK, 4)
    poly(d, cam, [(2140, 405), (2430, 405), (2430, 425), (2140, 425)], (230, 222, 205), INK, 3)
    line(d, cam, [(2285, 300), (2285, 405)], (200, 170, 90), 8)
    line(d, cam, [(2250, 330), (2320, 330)], (200, 170, 90), 8)
    for cx in (2180, 2390):
        poly(d, cam, [(cx - 8, 340), (cx + 8, 340), (cx + 8, 405), (cx - 8, 405)], (240, 232, 210), INK, 2)
        f = 1 + 0.15 * math.sin(t * 17 + cx) + 0.08 * math.sin(t * 31 + cx)
        ell(d, cam, cx, 328 - 4 * f, 6 * f, 13 * f, CANDLE, None)


def draw_glow(img, cam, t):
    """Warm candle glow + cold moon shafts, added on top of the background."""
    g = Image.new("RGB", img.size, (0, 0, 0))
    gd = ImageDraw.Draw(g)
    for cx in (2180, 2390):
        X, Y = cam.p(cx, 330)
        r = cam.s(150 * (1 + 0.06 * math.sin(t * 13 + cx)))
        gd.ellipse([X - r, Y - r, X + r, Y + r], fill=(80, 50, 22))
    for wx, wy in WINDOWS:
        a, b = cam.p(wx - 55, wy), cam.p(wx + 55, wy)
        c, e = cam.p(wx + 190, FLOOR + 60), cam.p(wx + 20, FLOOR + 60)
        gd.polygon([a, b, c, e], fill=(34, 42, 66))
    g = g.filter(ImageFilter.GaussianBlur(40 * SS))
    return Image.fromarray(__import__("numpy").clip(
        __import__("numpy").asarray(img, dtype="int16") + __import__("numpy").asarray(g, dtype="int16"), 0, 255).astype("uint8"))


# ---------------- the congregation (seated, seen from behind; each can turn its head) ----------------------------
HATS = ["tricorn", "bonnet", "brim", "bonnet", "cap", "brim", "bonnet", "tricorn", "cap", "bonnet"]
SEATS = []
for i, px in enumerate(PEW_X):
    for k in range(2):
        SEATS.append((px + 60 + k * 110, HATS[(i * 2 + k) % len(HATS)], random.uniform(.9, 1.08)))
TURN_AT = {7: 5.2, 6: 6.0, 8: 6.2, 5: 6.5, 9: 6.7, 4: 6.9, 3: 7.1, 2: 7.2, 1: 7.3, 0: 7.4}  # seat -> turn time


def draw_dead(d, cam, x, hat, sc, turn, t, idx):
    y = 445
    sway = 1.5 * math.sin(t * 1.3 + idx)
    # body (dark old-fashioned coat)
    poly(d, cam, [(x - 34 * sc, y + 10), (x + 34 * sc, y + 10), (x + 40 * sc, y + 90), (x - 40 * sc, y + 90)],
         (52, 50, 60), INK, 3)
    hx, hy = x + sway, y - 22 * sc
    sq = 0.25 + 0.75 * abs(1 - 2 * turn)   # the head narrows mid-turn: reads as a fast 180
    if turn < 0.5:     # back of the head
        ell(d, cam, hx, hy, 24 * sc * sq, 29 * sc, (70, 66, 74))
    else:              # turned: grey-green face, deep sockets, slack jaw
        k = (turn - .5) * 2
        ell(d, cam, hx, hy + 2, 23 * sc * sq, 31 * sc, (170, 182, 168))
        ell(d, cam, hx, hy - 12 * sc, 19 * sc * sq, 10 * sc, (150, 162, 150), None)
        for ex in (-8, 8):
            ell(d, cam, hx + ex * sc * sq, hy - 5 * sc, 6.5 * sc * sq, 9 * sc, (8, 6, 10), None)
            ell(d, cam, hx + ex * sc * sq, hy - 4 * sc, 1.6 * sc, 1.6 * sc * k, (230, 236, 220), None)
        ell(d, cam, hx, hy + 17 * sc, 4.5 * sc * sq, (3 + 6 * k) * sc, (20, 12, 16), None)
    if turn > 0.35 and turn < 0.65:  # mid-turn: squash the head for a fast 180 read
        pass
    hy2 = hy - 22 * sc
    if hat == "tricorn":
        poly(d, cam, [(hx - 36 * sc, hy2 + 6), (hx + 36 * sc, hy2 + 6), (hx + 18 * sc, hy2 - 18 * sc),
                      (hx - 18 * sc, hy2 - 18 * sc)], (30, 28, 36), INK, 3)
    elif hat == "bonnet":
        ell(d, cam, hx, hy - 6 * sc, 31 * sc, 30 * sc, None if turn >= .5 else (214, 208, 194), INK, 3) \
            if turn < .5 else line(d, cam, [(hx - 30 * sc, hy + 10), (hx - 30 * sc, hy - 20 * sc),
                                            (hx, hy - 36 * sc), (hx + 30 * sc, hy - 20 * sc), (hx + 30 * sc, hy + 10)],
                                   (214, 208, 194), 7)
    elif hat == "brim":
        poly(d, cam, [(hx - 40 * sc, hy2 + 8), (hx + 40 * sc, hy2 + 8), (hx + 40 * sc, hy2 + 14),
                      (hx - 40 * sc, hy2 + 14)], (26, 24, 30), INK, 2)
        poly(d, cam, [(hx - 20 * sc, hy2 + 8), (hx + 20 * sc, hy2 + 8), (hx + 17 * sc, hy2 - 26 * sc),
                      (hx - 17 * sc, hy2 - 26 * sc)], (26, 24, 30), INK, 3)
    else:
        poly(d, cam, [(hx - 26 * sc, hy2 + 14), (hx + 26 * sc, hy2 + 14), (hx + 20 * sc, hy2 - 4),
                      (hx - 20 * sc, hy2 - 4)], (90, 40, 44), INK, 3)


def draw_pews(d, cam):
    for px in PEW_X:
        poly(d, cam, [(px, 470), (px + 250, 470), (px + 250, FLOOR), (px, FLOOR)], WOOD, INK, 4)
        poly(d, cam, [(px - 6, 458), (px + 256, 458), (px + 256, 474), (px - 6, 474)], WOOD2, INK, 3)


# ---------------- Kari --------------------------------------------------------------------------------------------
def kari_state(t):
    """x position, walk phase, facing, expression, step-back."""
    if t < 5.6:                       # walks in from the left
        x = lerp(120, 1500, ease(t / 5.6) * .35 + (t / 5.6) * .65)
        walk = t * 2.1
        expr = "calm"
    elif t < 7.8:                     # freezes
        x = 1500 + 0 * t
        walk = None
        expr = "uneasy" if t < 6.4 else "scared"
    else:                             # backs away
        k = ease((t - 7.8) / 2.2)
        x = 1500 - 230 * k
        walk = -(t - 7.8) * 2.4
        expr = "scared"
    return x, walk, expr


def blink(t):
    for b in (1.3, 3.9, 6.25):
        if 0 <= t - b < 0.12:
            return 0.1
    return 1.0


def draw_kari(d, cam, t):
    x, walk, expr = kari_state(t)
    base = 640
    bob = 0 if walk is None else 4 * abs(math.sin(walk * math.pi))
    shake = 0 if expr != "scared" else 1.6 * math.sin(t * 60)
    hip_y = base - 150 - bob
    # legs (feet under the dress)
    for side in (-1, 1):
        ph = 0 if walk is None else math.sin(walk * math.pi + (0 if side < 0 else math.pi))
        fx = x + side * 14 + ph * 26
        lift = 0 if walk is None else max(0, -math.cos(walk * math.pi + (0 if side < 0 else math.pi))) * 10
        line(d, cam, [(x + side * 12, hip_y + 60), (fx, base - 8 - lift)], INK, 9)
        poly(d, cam, [(fx - 6, base - 14 - lift), (fx + 24, base - 14 - lift), (fx + 26, base - lift),
                      (fx - 6, base - lift)], (40, 30, 26), INK, 2)
    # dress + apron
    poly(d, cam, [(x - 34, hip_y - 70), (x + 34, hip_y - 70), (x + 62, hip_y + 112), (x - 62, hip_y + 112)], DRESS)
    poly(d, cam, [(x + 4, hip_y - 30), (x + 40, hip_y - 30), (x + 56, hip_y + 100), (x + 10, hip_y + 104)], APRON, INK, 2)
    flutter = 3 * math.sin(t * 6)
    poly(d, cam, [(x - 40, hip_y - 76), (x + 42, hip_y - 76), (x + 50, hip_y - 40), (x + 40 + flutter, hip_y - 8),
                  (x + 20, hip_y - 30), (x + 6, hip_y - 2), (x - 8, hip_y - 30), (x - 30 - flutter, hip_y - 8),
                  (x - 48, hip_y - 40)], SHAWL)
    for fx in range(-36, 46, 8):   # fringe
        line(d, cam, [(x + fx, hip_y - 38 + abs(fx - 6) * .3), (x + fx + 1, hip_y - 28 + abs(fx - 6) * .3)], (120, 20, 26), 2)
    # arms: swing while walking, up to the chest when scared
    for side in (-1, 1):
        sh = (x + side * 30, hip_y - 62)
        if expr == "scared":
            el = (x + side * 26 + 10, hip_y - 30)
            ha = (x + 30 + side * 9, hip_y - 104)
        else:
            sw = 0 if walk is None else math.sin(walk * math.pi + (math.pi if side < 0 else 0)) * 20
            el = (sh[0] + sw * .5, hip_y - 10)
            ha = (sh[0] + sw, hip_y + 32)
        line(d, cam, [sh, el, ha], DRESS, 15)
        line(d, cam, [sh, el, ha], INK, 3)
        ell(d, cam, ha[0], ha[1], 9, 9, SKIN)
    # the red shawl over the shoulders (the prop that matters later)
    # head
    hx, hy = x + 6 + shake, hip_y - 128
    ell(d, cam, hx, hy, 46, 50, SKIN, INK, 4)
    poly(d, cam, [(hx - 48, hy - 6), (hx - 30, hy - 52), (hx + 30, hy - 52), (hx + 50, hy - 8), (hx + 40, hy - 30),
                  (hx - 38, hy - 30)], HAIR)
    ell(d, cam, hx - 40, hy - 40, 18, 16, HAIR)  # bun
    # face: looks right (toward the altar)
    bl = blink(t)
    wide = {"calm": 1.0, "uneasy": 1.15, "scared": 1.45}[expr]
    for ex in (10, 34):
        ell(d, cam, hx + ex, hy - 6, 9 * wide, 11 * wide * bl, (250, 248, 244), INK, 2)
        if bl > .5:
            pr = 4.5 if expr != "scared" else 3.2
            ell(d, cam, hx + ex + 3, hy - 5, pr, pr, INK, None)
    brow = {"calm": 0, "uneasy": -4, "scared": -9}[expr]
    for ex in (10, 34):
        line(d, cam, [(hx + ex - 9, hy - 24 + brow + (3 if ex == 10 and expr != "calm" else 0)),
                      (hx + ex + 9, hy - 24 + brow - (3 if ex == 34 and expr != "calm" else 0))], INK, 4)
    if expr == "calm":
        line(d, cam, [(hx + 16, hy + 24), (hx + 26, hy + 27), (hx + 34, hy + 23)], INK, 3)
    elif expr == "uneasy":
        line(d, cam, [(hx + 18, hy + 26), (hx + 32, hy + 25)], INK, 3)
    else:
        ell(d, cam, hx + 25, hy + 27, 7, 10 + 2 * math.sin(t * 9), (60, 20, 26))
        ell(d, cam, hx - 26, hy - 30, 5, 9, (170, 210, 240), None)  # sweat drop
    ell(d, cam, hx + 44, hy + 8, 5, 4, (226, 150, 140), None)       # cheek


def camera(t):
    x, _, expr = kari_state(t)
    if t < 5.6:
        return Cam(x + 260, 380, 1.0)
    if t < 6.6:   # whip to the congregation as the first head turns
        k = ease((t - 5.6) / 1.0)
        return Cam(lerp(1760, 1560, k), lerp(380, 400, k), lerp(1.0, 1.35, k))
    if t < 8.0:
        k = ease((t - 6.6) / 0.6)
        return Cam(lerp(1560, 1480, k), lerp(400, 470, k), lerp(1.35, 2.3, k))  # punch in on Kari's face
    k = ease((t - 8.0) / 1.2)
    return Cam(lerp(1480, 1500, k), lerp(470, 420, k), lerp(2.3, 1.15, k))


def frame(i):
    t = i / FPS
    cam = camera(t)
    img = Image.new("RGB", (W * SS, H * SS), NIGHT)
    d = ImageDraw.Draw(img)
    draw_bg(d, cam, t)
    img = draw_glow(img, cam, t)
    d = ImageDraw.Draw(img)
    for idx, (sx, hat, sc) in enumerate(SEATS):
        ta = TURN_AT.get(idx, 99)
        turn = ease((t - ta) / 0.35)
        draw_dead(d, cam, sx, hat, sc, turn, t, idx)
    draw_pews(d, cam)
    draw_kari(d, cam, t)
    # vignette
    v = Image.new("L", img.size, 0)
    ImageDraw.Draw(v).ellipse([-W * SS * .15, -H * SS * .25, W * SS * 1.15, H * SS * 1.25], fill=255)
    v = v.filter(ImageFilter.GaussianBlur(120 * SS))
    img = Image.composite(img, Image.new("RGB", img.size, (0, 0, 0)), v)
    return img.resize((W, H), Image.LANCZOS)


if __name__ == "__main__":
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", OUT],
                         stdin=subprocess.PIPE)
    for i in range(N):
        p.stdin.write(frame(i).tobytes())
    p.stdin.close(); p.wait()
    print("wrote", OUT)
