"""SHE MADE THE DEVIL WORK (THE DEVIL IN THE STRAIT): sets and characters, all drawn in code.

Built on the MIDNIGHT MASS puppet library (mm_lib: Cam, Pen, puppets, post-processing) so the two films match.
World units as in mm_lib; the sea surface of the strait is at y = SEA.
"""
import math
import os
import sys

MM_TOOLS = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../MIDNIGHT_MASS/09_DELIVERABLES/tools"))
sys.path.insert(0, MM_TOOLS)

import mm_lib as L  # noqa: E402
import mm_sets as MS  # noqa: E402
from mm_lib import INK, SS, W, H, WOOD, WOOD_HI, WOOD_SH, Cam, Pen, ease, lerp, mix, smooth  # noqa: E402

SEA = 520
# the girl: plain grey-brown workwear and a red headscarf (her one colour accent)
GIRL_DRESS, GIRL_DRESS_SH = (88, 74, 64), (66, 54, 48)
GIRL_SCARF, GIRL_SCARF_SH = (178, 58, 44), (140, 42, 34)
ERIK_COAT = (30, 26, 36)
PRIEST_COAT = (24, 24, 30)


# ============================================ helpers ========================================================
def scaled(pn, X, Y, s):
    """A pen that draws a figure at world (X, Y) at scale s (for small figures in wide shots)."""
    c = pn.cam
    return Pen(pn.d, Cam(X + (c.cx - X) / s, Y + (c.cy - Y) / s, c.z * s))


def poly(pn, pts, col, ol=INK, w=3.5):
    pn.PL(pts, col, ol, w)


# ============================================ landscape ======================================================
def far_range(pn, day=True, k=0.0):
    col = (126, 150, 178) if day else (44, 52, 78)
    snow = (232, 238, 244) if day else (120, 128, 150)
    pts = [(-1200, SEA), (-700, 300), (-400, 390), (0, 250), (380, 380), (720, 300), (1050, 400), (1350, 280),
           (1750, 390), (2100, 260), (2500, 380), (3000, 300), (3400, SEA)]
    pn.PL(pts, col, None)
    for (x, y) in pts[1:-1]:
        if y < 320:
            pn.PL([(x - 46, y + 34), (x, y), (x + 46, y + 34), (x + 14, y + 26), (x - 12, y + 30)], snow, None)


class _Shift:
    """Pen wrapper that shifts every x by dx (to widen or narrow the channel)."""

    def __init__(self, pn, dx):
        self.pn, self.dx = pn, dx

    def PL(self, pts, *a, **k):
        self.pn.PL([(x + self.dx, y) for x, y in pts], *a, **k)


def left_mountain(pn, day=True, dx=-170):
    q = _Shift(pn, dx)
    col = (78, 104, 74) if day else (26, 34, 40)
    rock = (96, 100, 104) if day else (36, 40, 52)
    q.PL([(-1400, 1600), (-1400, -380), (-900, -460), (-420, -250), (40, -60), (360, 160), (620, 400), (820, 560),
          (840, 1600)], col)
    for (x, y) in ((-300, -160), (120, 40), (420, 250)):
        q.PL(smooth([(x - 70, y + 50), (x - 20, y - 20), (x + 60, y), (x + 80, y + 60)]), rock, None)


def right_mountain(pn, day=True, dx=170):
    q = _Shift(pn, dx)
    col = (70, 96, 70) if day else (24, 32, 38)
    rock = (92, 96, 102) if day else (34, 38, 50)
    q.PL([(1460, 1600), (1440, 560), (1640, 340), (1900, 40), (2240, -300), (2700, -420), (3300, -300), (3300, 1600)], col)
    for (x, y) in ((1760, 220), (2100, -60), (2500, -260)):
        q.PL(smooth([(x - 70, y + 50), (x - 10, y - 30), (x + 60, y + 10), (x + 70, y + 60)]), rock, None)


def water(pn, t, day=True, roar=0.0, y0=SEA, x0=-1400, x1=3300, flow=0.0):
    deep = (40, 82, 104) if day else (16, 26, 44)
    hi = (120, 170, 190) if day else (60, 76, 110)
    pn.PL([(x0, y0), (x1, y0), (x1, 1800), (x0, 1800)], deep, None)
    for r in range(14):
        y = y0 + 8 + r * r * 5
        ph = t * (1.2 + 3 * roar + 6 * flow) + r * 1.7
        for c in range(-6, 26):
            x = x0 + ((c * 180 + 90 * r + ph * 40) % (x1 - x0))
            L_ = 30 + 12 * (r % 3)
            pn.LN([(x - L_, y), (x, y - 2 - 2 * math.sin(ph + c)), (x + L_, y)], mix(deep, hi, .35 + .2 * (r % 2)), 2.5)


def foam(pn, t, cx, y, width, k, seed=0):
    """Boiling white water around (cx, y): k 0..1."""
    if k <= 0:
        return
    n = int(70 * k)
    for j in range(n):
        ph = (j * 0.618 + seed) % 1
        x = cx + (ph - .5) * width * (1 + .2 * math.sin(t * 3 + j))
        yy = y + ((j * 37) % 120) * (.3 + .7 * ph) - 10
        r = (10 + (j * 13) % 22) * (.6 + .5 * abs(math.sin(t * 6 + j * 1.3)))
        pn.E(x, yy, r * 1.6, r * .7, mix((200, 222, 230), (250, 252, 252), ph), None)


def spray(pn, t, cx, base, k, height=700, spread=260, n=180, side=0):
    """Spray thrown up from (cx, base). k 0..1 scales height and density."""
    if k <= 0:
        return
    life = 2.2
    for j in range(int(n * k)):
        birth = (j * 0.0371) % life
        age = (t - birth) % life
        u = age / life
        vx = ((j * 53) % 100 - 50) / 50 * spread * (1 + side * .6)
        vy = height * k * (1.3 + .4 * ((j * 29) % 10) / 10)
        x = cx + vx * u + side * 120 * u
        y = base - vy * u * 2 + vy * u * u * 1.6
        r = (6 + 30 * u) * (.6 + .4 * ((j * 7) % 5) / 5)
        col = mix((236, 244, 248), (190, 210, 222), u)
        pn.E(x, y, r, r * .8, col, None)


def tide_rush(pn, t, x0, x1, y, k):
    """The tide running through the sound 'like a waterfall': fast streaks racing along and a white step."""
    if k <= 0:
        return
    for j in range(int(46 * k)):
        yy = y + 30 + ((j * 53) % 23) * (8 + (j % 4) * 6)
        L_ = 50 + (j * 17) % 90
        xx = x0 - 300 + ((t * (500 + 60 * (j % 5)) + j * 211) % (x1 - x0 + 600))
        pn.LN([(xx, yy), (xx + L_, yy + 2)], (226, 240, 246), 3 + (j % 3))
    pn.PL(smooth([(x0, y + 4), (x0 + (x1 - x0) * .3, y - 6 - 4 * math.sin(t * 9)), (x0 + (x1 - x0) * .7, y - 4),
                  (x1, y + 6), (x1, y + 26), (x0, y + 26)]), (236, 246, 250), None)


def church_far(pn, x, gy, sc=.18, day=True):
    MS.church_ext(pn, x, gy, sc, 0, day=day)


def storehouse(pn, x, gy, sc=1.0, day=True):
    """A stabbur on stilts next to the farmhouse."""
    wall = (150, 92, 56) if day else (60, 42, 36)
    for dx in (20, 140):
        pn.R(x + dx * sc, gy - 40 * sc, x + (dx + 16) * sc, gy, (90, 70, 56))
    pn.R(x, gy - 150 * sc, x + 180 * sc, gy - 40 * sc, wall)
    pn.PL([(x - 20 * sc, gy - 146 * sc), (x + 200 * sc, gy - 146 * sc), (x + 150 * sc, gy - 210 * sc), (x + 30 * sc, gy - 210 * sc)],
          (92, 104, 60) if day else (40, 44, 36))


def farm_shore(pn, cam, t, mood="day", roar=0.0, church=True, flow=0.0):
    """The farm Strømmen on its shore, the sound and the mountains across the water, Skodje church far off."""
    day = mood != "night"
    MS.sky(pn, cam, mood, t)
    far_range(pn, day)
    water(pn, t, day, roar, flow=flow)
    if church:
        church_far(pn, 1700, SEA + 4, .16, day)
    right_mountain(pn, day)
    foam(pn, t, 1150, SEA + 20, 500, roar)
    # the near shore with the farm
    g = (104, 138, 80) if day else (30, 40, 40)
    pn.PL(smooth([(-1400, 640), (-400, 600), (300, 590), (760, 640), (980, 760), (1000, 1800), (-1400, 1800)], 6), g)
    pn.PL(smooth([(760, 640), (980, 760), (1000, 800), (900, 800), (720, 680)], 4), (150, 140, 120) if day else (50, 50, 56), None)
    MS.farmhouse(pn, -60, 640, .9, day=day)
    storehouse(pn, 380, 630, .8, day=day)
    MS.stone_wall(pn, -700, 700, 700, 26, (120, 120, 126) if day else (70, 74, 90))


def strait(pn, cam, t, mood="day", roar=0.0, flow=0.0, erik=None, spray_k=None, church=False):
    """The main set: Strømmene between two mountains. erik = dict(x, t, bail, look) draws him waist-deep."""
    day = mood != "night"
    MS.sky(pn, cam, mood, t)
    far_range(pn, day)
    water(pn, t, day, roar, flow=flow)
    if church:
        church_far(pn, 1150, SEA + 2, .12, day)
    tide_rush(pn, t, 700, 1600, SEA + 40, flow)
    left_mountain(pn, day)
    right_mountain(pn, day)
    sk = roar if spray_k is None else spray_k
    foam(pn, t, 1150, SEA + 30, 700, roar * (.6 if erik else 1))
    if erik:
        erik_in_water(pn, erik.get("x", 1150), SEA + 120, t, bail=erik.get("bail", 1.0), sc=erik.get("sc", .5),
                      look=erik.get("look", 1.0), fury=erik.get("fury", roar))
    spray(pn, t, 1150, SEA + 40, sk, height=900, spread=320)


def open_water(pn, cam, t, roar=0.5, church=False):
    """Open sound with the far mountains only (for boat close-ups)."""
    MS.sky(pn, cam, "day", t)
    far_range(pn, True)
    water(pn, t, True, roar)
    if church:
        church_far(pn, 200, SEA + 2, .16)
    foam(pn, t, 1500, SEA + 30, 900, roar)
    spray(pn, t, 1500, SEA + 40, roar, height=800, spread=320)


# ============================================ the boat =======================================================
def boat(pn, x, y, t, sc=1.0, rowers=4, priest="sit", row=1.0, scared=0.0, f=1, rock=0.0, priest_arm=None,
         water_col=(40, 82, 104)):
    """Side view of the church boat, bow to the right (f=-1: to the left). priest: sit | stand | none."""
    q = scaled(pn, x, y, sc).mirror(x, f)
    roll = rock * math.sin(t * 2.4)
    # oars (behind the hull), then the men, then the hull
    for k in range(rowers):
        ph = t * 2.2 * row + k * .25
        rx = x - 110 + k * 70
        a = math.sin(ph * math.pi)
        q.LN([(rx + 16, y - 70), (rx - 60 + 40 * a, y + 34)], (140, 104, 70), 6)
    for k in range(rowers):
        rx = x - 110 + k * 70
        lean = 8 * math.sin(t * 2.2 * row * math.pi + k * .8) * row
        expr = "scared" if scared > .5 else "uneasy"
        L.man(q, rx + lean, y + 40, t, None, -1 if scared > .5 and k % 2 else 1, expr, 1.0 if (t + k) % 3.3 > .12 else .1,
              hat=("cap", "brim", "bald", "cap")[k % 4], coat=((70, 60, 54), (52, 60, 80), (80, 54, 44), (60, 66, 52))[k % 4],
              beard=k % 2 == 1, scale=.55)
    if priest != "none":
        px = x - 190
        stand = priest == "stand"
        L.man(q, px, y + (6 if stand else 40), t, None, 1, "calm", 1.0 if t % 4.1 > .12 else .1, hat="brim",
              coat=PRIEST_COAT, ruff=True, robe=True, arm=priest_arm, scale=1.0 if stand else .55)
    hull = (112, 74, 48)
    q.PL(smooth([(x - 280, y - 40 + roll), (x + 230, y - 44 - roll), (x + 300, y - 70 - roll), (x + 250, y + 10),
                 (x - 230, y + 14), (x - 300, y - 60 + roll)], 6), hull, INK, 4)
    q.LN([(x - 270, y - 24), (x + 260, y - 28)], (86, 56, 36), 4)
    q.LN([(x - 250, y - 6), (x + 240, y - 10)], (86, 56, 36), 3)
    q.PL(smooth([(x - 330, y + 6), (x - 120, y + 2 + 4 * math.sin(t * 3)), (x + 120, y + 8), (x + 330, y + 2),
                 (x + 330, y + 160), (x - 330, y + 160)], 4), water_col, None)
    for j in range(7):
        q.LN([(x - 300 + j * 95, y + 12 + 3 * math.sin(t * 4 + j)), (x - 250 + j * 95, y + 10)], (120, 170, 190), 3)


# ============================================ interiors ======================================================
def stue(pn, t, light=1.0, fire=1.0, door_open=0.0, sea_k=0.0):
    """The farm's living room: log walls, an open hearth (left), a window, a door to the yard (right), table,
    bench and the book shelf. sea_k > 0 shows the strait through the open door."""
    wall, wall_sh = (112, 76, 50), (90, 60, 40)
    pn.PL([(-600, -500), (2600, -500), (2600, 620), (-600, 620)], mix((40, 30, 26), wall, light), None)
    for k in range(-500, 620, 44):
        pn.LN([(-600, k), (2600, k)], mix((28, 22, 20), wall_sh, light), 4)
        for c in range(-600, 2600, 260):
            pn.E(c + (k * 7) % 200, k + 22, 8, 4, mix((28, 22, 20), wall_sh, light), None)
    pn.PL([(-600, 620), (2600, 620), (2600, 1600), (-600, 1600)], mix((30, 24, 22), (92, 66, 46), light), None)
    for k in range(1, 9):
        y = 620 + k * k * 9
        pn.LN([(-600, y), (2600, y)], mix((24, 20, 18), (76, 54, 38), light), 3)
    pn.LN([(-600, 620), (2600, 620)], INK, 4)
    # hearth (grue) at the left
    st = mix((50, 48, 52), (138, 132, 124), light)
    pn.PL([(60, 620), (60, 300), (120, 250), (360, 250), (420, 300), (420, 620)], st)
    pn.PL([(140, 620), (140, 440), (340, 440), (340, 620)], (30, 20, 18))
    pn.R(150, -500, 330, 250, st)
    if fire > 0:
        for k in range(5):
            fx = 200 + k * 20
            h = (60 + 30 * math.sin(t * 9 + k * 1.7)) * fire
            pn.PL(smooth([(fx - 16, 610), (fx - 6, 610 - h * .6), (fx + 2, 610 - h), (fx + 12, 610 - h * .5), (fx + 18, 610)], 3),
                  (250, 150 + 20 * (k % 2), 50), None)
        pn.R(170, 600, 310, 620, (70, 44, 30))
    # window
    wl = mix((24, 30, 52), (196, 214, 236), light)
    pn.R(900, 230, 1090, 420, wl, (60, 40, 28), 10)
    pn.PL([(905, 330), (1085, 330), (1085, 415), (905, 415)], mix((24, 30, 52), (60, 110, 130), light), None)
    pn.LN([(995, 230), (995, 420)], (60, 40, 28), 8)
    pn.LN([(900, 325), (1090, 325)], (60, 40, 28), 8)
    # door (right)
    dx0, dx1 = 1720, 1900
    if door_open > 0:
        pn.R(dx0, 200, dx1, 620, mix((150, 190, 210), (210, 228, 236), light), None)
        if sea_k > 0:
            pn.PL([(dx0, 420), (dx1, 400), (dx1, 620), (dx0, 620)], (60, 110, 130), None)
            pn.PL([(dx0, 420), (dx0 + 60, 330), (dx0 + 120, 380), (dx1, 300), (dx1, 410), (dx0, 430)], (90, 120, 100), None)
        dw = (dx1 - dx0) * (1 - .8 * ease(door_open))
        pn.R(dx0, 200, dx0 + dw, 620, (96, 62, 40))
    else:
        pn.R(dx0, 200, dx1, 620, (96, 62, 40))
        pn.E(dx1 - 26, 420, 8, 8, (50, 44, 40), None)
    pn.R(dx0 - 14, 186, dx1 + 14, 204, WOOD_SH)
    # shelf with the black book (right of the window), table and bench
    pn.R(1240, 330, 1520, 346, WOOD_HI)
    pn.LN([(1260, 346), (1280, 380)], WOOD_SH, 6)
    pn.LN([(1500, 346), (1480, 380)], WOOD_SH, 6)
    pn.R(1300, 300, 1330, 330, (150, 140, 120))
    pn.R(1340, 290, 1366, 330, (110, 90, 70))
    pn.R(680, 520, 1160, 548, WOOD_HI)
    for lx in (720, 1110):
        pn.R(lx, 548, lx + 22, 640, WOOD)
    pn.R(640, 580, 1200, 596, WOOD_SH)


def book_on_shelf(pn, x=1430, y=330):
    pn.R(x - 44, y - 62, x + 44, y, (16, 14, 18), INK, 3, 4)
    pn.R(x - 44, y - 56, x - 34, y - 6, (40, 36, 40), None)
    pn.LN([(x + 30, y - 40), (x + 48, y - 40)], (150, 130, 80), 4)


def chest(pn, x=1360, gy=640, lid=0.0):
    pn.R(x - 130, gy - 110, x + 130, gy, WOOD, INK, 3, 6)
    for k in (-80, 0, 80):
        pn.LN([(x + k, gy - 110), (x + k, gy)], (60, 40, 28), 3)
    a = ease(lid) * 1.1
    pn.PL([(x - 136, gy - 110), (x + 136, gy - 110), (x + 136, gy - 110 - 30 * math.cos(a) - 120 * math.sin(a)),
           (x - 136, gy - 110 - 30 * math.cos(a) - 120 * math.sin(a))], WOOD_HI)


# ============================================ the black book =================================================
def black_book(pn, t, mode="closed", page=0.0, dark=0.0, glyphs=1.0, year=None):
    """Close-up of the book on the table. mode: closed | open. page 0..1 turns a page; dark darkens the room
    and the writing; glyphs shows circles, signs and names."""
    tab = mix((60, 40, 32), (26, 18, 16), dark)
    pn.PL([(-2000, 200), (4000, 200), (4000, 2000), (-2000, 2000)], tab, None)
    for k in range(-2000, 4000, 90):
        pn.LN([(k, 200), (k + 40, 2000)], mix((52, 34, 28), (20, 14, 12), dark), 3)
    cx, cy = 640, 430
    if mode == "closed":
        pn.R(cx - 230, cy - 170, cx + 230, cy + 170, (14, 12, 16), INK, 5, 10)
        pn.R(cx - 230, cy - 170, cx - 196, cy + 170, (30, 26, 32), None)
        pn.R(cx + 214, cy - 30, cx + 250, cy + 30, (150, 128, 76), INK, 3, 4)
        pn.E(cx + 10, cy, 70, 70, None, (44, 40, 48), 5)
        pn.E(cx + 10, cy, 44, 44, None, (44, 40, 48), 3)
        for a in range(0, 360, 45):
            r = math.radians(a)
            pn.LN([(cx + 10 + 44 * math.cos(r), cy + 44 * math.sin(r)), (cx + 10 + 70 * math.cos(r), cy + 70 * math.sin(r))],
                  (44, 40, 48), 3)
    else:
        pn.R(cx - 270, cy - 176, cx + 270, cy + 176, (14, 12, 16), INK, 4, 10)
        paper = mix((226, 212, 180), (150, 134, 110), dark)
        pn.PL([(cx, cy - 160), (cx - 252, cy - 150), (cx - 252, cy + 160), (cx, cy + 166)], paper)
        pn.PL([(cx, cy - 160), (cx + 252, cy - 150), (cx + 252, cy + 160), (cx, cy + 166)], mix(paper, (240, 228, 200), .3))
        ink = mix((110, 86, 72), (60, 20, 24), dark)
        for side in (-1, 1):
            for r in range(11):
                y = cy - 120 + r * 24
                if glyphs and side == 1 and 2 <= r <= 6:
                    continue
                ww = 190 - (r * 37 % 70)
                xs = cx + side * 30
                xe = xs + side * ww
                pts = [(xs + (xe - xs) * u / 10, y + 2 * math.sin(u * 2.1 + r + side)) for u in range(11)]
                pn.LN(pts, ink, 2.5)
        if glyphs:
            gx, gy = cx + 130, cy - 40
            pn.E(gx, gy, 62 * glyphs, 62 * glyphs, None, ink, 3)
            pn.E(gx, gy, 40 * glyphs, 40 * glyphs, None, ink, 2.5)
            for a in range(0, 360, 60):
                r_ = math.radians(a + 15)
                pn.LN([(gx + 40 * math.cos(r_), gy + 40 * math.sin(r_)), (gx + 62 * math.cos(r_), gy + 62 * math.sin(r_))], ink, 2.5)
            pn.LN([(gx - 26, gy - 26), (gx + 26, gy + 26)], ink, 3)
            pn.LN([(gx - 26, gy + 26), (gx + 26, gy - 26)], ink, 3)
            for k, (sx, sy) in enumerate(((cx - 200, cy - 140), (cx - 130, cy + 110), (cx - 60, cy - 70))):
                pn.LN(smooth([(sx, sy), (sx + 14, sy - 16), (sx + 28, sy), (sx + 18, sy + 14)], 3, False), ink, 3)
        if page > 0:
            u = ease(page)
            px = cx + 252 * math.cos(u * math.pi)
            lift = 34 * math.sin(u * math.pi)
            pn.PL([(cx, cy - 160), (px, cy - 150 - lift), (px, cy + 160 - lift), (cx, cy + 166)], mix(paper, (246, 236, 210), .5))
    if year:
        pass
    # candle
    f = 1 + .14 * math.sin(t * 15) + .07 * math.sin(t * 37)
    pn.R(cx + 400, cy - 40, cx + 440, cy + 120, (240, 232, 210), INK, 3)
    pn.E(cx + 420, cy - 62 - 3 * f, 9 * f, 22 * f, (255, 214, 130), None)


# ============================================ characters =====================================================
def girl(pn, x, gy, t, walk=None, look=1.0, expr="calm", blink=1.0, talk=0.0, hands="none", lean=0.0, speed=1.0, f=1,
         prop=None, prop_k=0.0):
    """The farm girl: the widow puppet re-coloured (workwear, red headscarf). prop: book | broom | bucket."""
    old = (L.DRESS, L.DRESS_SH, L.SCARF, L.SCARF_SH)
    L.DRESS, L.DRESS_SH, L.SCARF, L.SCARF_SH = GIRL_DRESS, GIRL_DRESS_SH, GIRL_SCARF, GIRL_SCARF_SH
    try:
        q = pn.mirror(x, f) if f < 0 else pn
        if prop == "broom":
            a = math.sin(t * 5) * 18
            q.LN([(x + 40, gy - 150), (x + 90 + a, gy - 4)], (140, 110, 70), 6)
            q.PL([(x + 70 + a, gy - 30), (x + 114 + a, gy - 30), (x + 124 + a, gy), (x + 60 + a, gy)], (196, 170, 100))
        nx, ny = L.widow(q, x, gy, t, walk, look, expr, blink, talk, cloak="off", hands=hands, lean=lean, speed=speed)
        if prop == "book":
            bx, by = nx + 28, ny + 34
            q.R(bx - 36, by - 26, bx + 36, by + 26, (14, 12, 16), INK, 3, 4)
            q.E(bx - 10, by + 22, 9, 8, L.SKIN)
            q.E(bx + 22, by + 22, 9, 8, L.SKIN)
        elif prop == "bucket":
            q.LN([(nx + 34, ny + 96), (nx + 34, ny + 118)], (60, 50, 40), 3)
            q.PL([(nx + 16, ny + 118), (nx + 52, ny + 118), (nx + 48, ny + 156), (nx + 20, ny + 156)], (130, 100, 70))
            q.E(nx + 34, ny + 96, 9, 9, L.SKIN)
        return nx, ny
    finally:
        L.DRESS, L.DRESS_SH, L.SCARF, L.SCARF_SH = old


def erik(pn, x, gy, t, walk=None, look=1.0, expr="calm", blink=1.0, talk=0.0, f=1, arm=None, lit=1.0, scale=1.12,
         tail=True):
    """Old Erik: a tall, dark, polite gentleman with small horns and a tail. Creepy through calm, no gore."""
    q = pn.mirror(x, f) if f < 0 else pn
    if tail:
        sw = 8 * math.sin(t * 1.6)
        q.LN(smooth([(x - 26, gy - 120), (x - 70, gy - 90 + sw), (x - 84, gy - 40), (x - 60, gy - 20 - sw)], 4, False),
             mix((10, 10, 14), ERIK_COAT, lit), 7)
        q.PL([(x - 66, gy - 30), (x - 48, gy - 22), (x - 62, gy - 6)], mix((10, 10, 14), ERIK_COAT, lit), INK, 2.5)
    nx, ny = L.man(q, x, gy, t, walk, look, expr, blink, talk, lit=lit * .92, hat="none", coat=ERIK_COAT, arm=arm,
                   scale=scale)
    hx, hy = nx + 4, ny - 44
    hc = mix((10, 10, 14), (40, 34, 40), lit)
    pn_h = q
    pn_h.PL(smooth([(hx - 30, hy - 26), (hx + 4, hy - 46), (hx + 34, hy - 24), (hx + 30, hy - 10), (hx - 28, hy - 12)], 4),
            mix((10, 10, 14), (36, 30, 34), lit), None)
    for dx, sgn in ((-18, -1), (20, 1)):
        bx = hx + dx + 6 * look
        pn_h.PL(smooth([(bx - 7, hy - 30), (bx + 7, hy - 30), (bx + sgn * 12, hy - 52), (bx + sgn * 18, hy - 64)], 3), hc, INK, 2.5)
    gx = hx + 14 * look
    pn_h.PL([(gx - 12, hy + 38), (gx + 12, hy + 38), (gx + 2, hy + 62)], hc, INK, 2.5)
    return nx, ny


def erik_in_water(pn, x, wl, t, bail=1.0, sc=.5, look=1.0, fury=0.0):
    """Old Erik standing waist-deep in the strait (waterline wl), bailing with a scoop; small in wide shots."""
    q = scaled(pn, x, wl, sc)
    rate = 1.0 + 2.6 * fury
    ph = (t * rate) % 1
    a = math.sin(ph * 2 * math.pi)
    nx, ny = erik(q, x, wl + 120, t, None, look, "calm" if fury < .7 else "uneasy", 1.0, 0.0, tail=False)
    sx, sy = nx + 30 + 60 * a, ny + 60 - 70 * max(0, a)
    q.LN([(nx + 12, ny + 18), (sx, sy)], ERIK_COAT, 15)
    q.LN([(sx, sy), (sx + 30, sy + 40)], (120, 90, 60), 6)
    q.PL(smooth([(sx + 16, sy + 34), (sx + 52, sy + 34), (sx + 46, sy + 58), (sx + 22, sy + 58)], 3), (130, 96, 64))
    if a > .3:
        for j in range(10):
            u = (a - .3) / .7
            q.E(sx + 30 - 120 * u * (j % 4) / 3, sy - 40 * u - j * 14 * u, 10 + 4 * (j % 3), 7, (232, 242, 248), None)
    q.PL(smooth([(x - 160, wl + 8), (x - 60, wl - 4 + 4 * math.sin(t * 5)), (x + 60, wl + 6), (x + 170, wl - 2),
                 (x + 170, wl + 260), (x - 160, wl + 260)], 4), (40, 82, 104), None)
    for j in range(8):
        pn_r = q
        rx = x - 120 + j * 34
        pn_r.E(rx, wl + 4 + 3 * math.sin(t * 6 + j), 18, 5, (222, 236, 242), None)
