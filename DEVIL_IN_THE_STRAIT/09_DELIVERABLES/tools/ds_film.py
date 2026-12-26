"""SHE MADE THE DEVIL WORK FOR HER (THE DEVIL IN THE STRAIT): film v001, hand-built 2D animation timed to voice v003.

Same puppet pipeline as THE MIDNIGHT MASS (mm_lib). Shot timing comes from the exact sentence times in
07_AUDIO/voice_v003/lines/line_manifest.json.

Usage:
  python3 -I ds_film.py plan
  python3 -I ds_film.py stills OUTDIR [beat ...]
  python3 -I ds_film.py render OUTDIR [jobs]
"""
import json
import math
import os
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

import ds_sets as S  # noqa: E402
from ds_sets import L, MS, SEA, Cam, Pen, ease, lerp, mix  # noqa: E402
from mm_lib import FPS, H, SS, W, post, text_img  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../.."))
REPO = os.path.abspath(os.path.join(ROOT, ".."))
VO = os.path.join(ROOT, "07_AUDIO/voice_v003/lines")
SRC = os.path.join(ROOT, "sources")
SFX_M = os.path.join(REPO, "MIDNIGHT_MASS/07_AUDIO/sfx_v001")
SFX_Y = os.path.join(REPO, "YUBA_COUNTY_FIVE/07_AUDIO/sfx_v001")
MUS = os.path.join(REPO, "MIDNIGHT_MASS/07_AUDIO/music_v001")
OUT_NAME = "DS_film_v001.mp4"
MANIFEST = {d["id"]: d for d in json.load(open(os.path.join(VO, "line_manifest.json")))}


def timing(lid):
    m = MANIFEST[lid]
    return [(s[0], s[1], s[2]) for s in m["sentences"]], m["duration_s"]


# ============================================ helpers ========================================================
_ENV = {}


def talk(lid, t):
    if lid not in _ENV:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(VO, lid + ".mp3"), "-f", "f32le", "-ac", "1",
                              "-ar", "8000", "-"], capture_output=True, check=True).stdout
        a = np.frombuffer(raw, np.float32)
        hop = 8000 // FPS
        env = np.array([np.sqrt(np.mean(a[k:k + hop] ** 2)) for k in range(0, len(a), hop)])
        _ENV[lid] = env / (env.max() or 1)
    e = _ENV[lid]
    k = int(t * FPS)
    if k < 0 or k >= len(e):
        return 0.0
    return float(min(1.0, max(0.0, (e[k] - .06) * 1.8)))


def blink(t, seed=0.0):
    return .08 if (t + seed * 1.7) % 3.7 < .13 else 1.0


def canvas():
    img = Image.new("RGB", (W * SS, H * SS), (0, 0, 0))
    return img, ImageDraw.Draw(img)


def fade_io(t, T, fin=.0, fout=.0):
    a = 1.0
    if fin:
        a *= ease(t / fin)
    if fout:
        a *= 1 - ease((t - T + fout) / fout)
    return a


def pan(t, T, a, b):
    """Slow camera move from a=(cx, cy, z) to b over the shot."""
    u = ease(min(1, t / max(T, .1)))
    return Cam(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u))


def mute(fn):
    def w(t, T, g):
        g = dict(g)
        g["at"] = -1.0
        return fn(t, T, g)
    w.__name__ = fn.__name__ + "_mute"
    return w


def done(img, cam, g, t, T, mood="day", lights=(), fin=0.0, fout=0.0, vignette=1.0, dust=False):
    return post(img, cam, g["i"], t, lights, [], mood=mood, vignette=vignette, dust=dust, fade=fade_io(t, T, fin, fout))


# ============================================ strait shots ===================================================
def sh_strait_wide(t, T, g):
    """The narrow strait from high up: mountains each side, the boat small on the water."""
    roar = g.get("roar", .8)
    cam = pan(t, T, (1150, 300, .42), (1150, 330, .5))
    img, d = canvas()
    pn = Pen(d, cam)
    S.strait(pn, cam, t, "day", roar=roar)
    if g.get("boat", True):
        S.boat(pn, lerp(780, 880, t / max(T, 1)), SEA + 260, t, .3, priest="sit", scared=0)
    return done(img, cam, g, t, T, fin=g.get("fin", 0))


def sh_strait_boil(t, T, g):
    cam = pan(t, T, (1150, 480, .9), (1150, 440, 1.0))
    img, d = canvas()
    pn = Pen(d, cam)
    S.strait(pn, cam, t, "day", roar=1.0, spray_k=.6)
    return done(img, cam, g, t, T)


def sh_spray_climb(t, T, g):
    """Tilt up the mountainside with the spray."""
    cam = pan(t, T, (1250, 520, .7), (1350, 40, .62))
    img, d = canvas()
    pn = Pen(d, cam)
    S.strait(pn, cam, t, "day", roar=1.0, spray_k=1.0)
    return done(img, cam, g, t, T)


def sh_boat_scared(t, T, g):
    """The rowers in close-up, fighting the swell."""
    cam = Cam(560, SEA + 40, 1.25)
    img, d = canvas()
    pn = Pen(d, cam)
    S.open_water(pn, cam, t, .8)
    S.boat(pn, 560 + 6 * math.sin(t * 1.7), SEA + 140, t, 1.0, priest=g.get("priest", "sit"), scared=g.get("scared", 1),
           rock=1.0, row=1.3, priest_arm=g.get("arm"))
    S.foam(pn, t, 560, SEA + 150, 900, .5, seed=.3)
    return done(img, cam, g, t, T)


def sh_figure_in_spray(t, T, g):
    """Something dark standing in the white water: only a shape, seen from the boat."""
    cam = pan(t, T, (1150, 480, .85), (1150, 470, 1.05))
    img, d = canvas()
    pn = Pen(d, cam)
    S.strait(pn, cam, t, "day", roar=1.0, spray_k=.9,
             erik={"x": 1150, "sc": .85, "bail": 1, "fury": 1.0, "look": -1})
    return done(img, cam, g, t, T)


def sh_book_dark(t, T, g):
    """The closed Black Book, candle-lit (end of the cold open)."""
    z = lerp(1.0, 1.12, ease(t / max(T, 1)))
    cam = Cam(640, 430, z)
    img, d = canvas()
    pn = Pen(d, cam)
    S.black_book(pn, t, "closed", dark=.5)
    return done(img, cam, g, t, T, mood="night", lights=[(1060, 368, 160, (80, 50, 10))], fout=g.get("fout", .8))


def sh_title(t, T, g):
    cam = Cam(1150, 300, .42)
    img, d = canvas()
    pn = Pen(d, cam)
    S.strait(pn, cam, t, "night", roar=.25)
    img = post(img, cam, g["i"], t, mood="night", fade=.55 * fade_io(t, T, .6, .8))
    a = fade_io(t, T, .8, .8)
    img = text_img(img, "SHE MADE THE DEVIL", 230, 92, alpha=a, spacing=4)
    img = text_img(img, "WORK FOR HER", 336, 92, alpha=a, spacing=4)
    img = text_img(img, "A NORWEGIAN LEGEND", 486, 30, (226, 182, 92), alpha=a * .9, spacing=3)
    return img


# ============================================ book / priest ==================================================
def sh_priest_study(t, T, g):
    """A learned priest by the fire, his book under his arm."""
    cam = pan(t, T, (700, 430, .95), (760, 420, 1.05))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.55)
    L.man(pn, 600, 700, t, None, 1, "calm", blink(t), hat="bald", coat=S.PRIEST_COAT, ruff=True, robe=True, arm="book",
          beard=False)
    pn.R(632, 600, 690, 640, (14, 12, 16), L.INK, 3, 4)
    return done(img, cam, g, t, T, mood="night", lights=[(250, 540, 260, (90, 50, 10))], fin=g.get("fin", 0))


def sh_shelf(t, T, g):
    cam = pan(t, T, (1300, 360, 1.3), (1400, 330, 1.7))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.5)
    S.book_on_shelf(pn)
    return done(img, cam, g, t, T, mood="night", lights=[(1430, 300, 90, (30, 10, 10))])


def sh_book_closed(t, T, g):
    cam = Cam(640, 430, lerp(1.0, 1.15, ease(t / max(T, 1))))
    img, d = canvas()
    pn = Pen(d, cam)
    S.black_book(pn, t, "closed", dark=g.get("dark", .3))
    return done(img, cam, g, t, T, mood="night", lights=[(1060, 368, 160, (80, 50, 10))], fout=g.get("fout", 0))


def sh_book_pages(t, T, g):
    dark = g.get("dark", 0.0)
    if g.get("darken"):
        dark = lerp(0, .8, ease(t / max(T, 1)))
    turn = g.get("turn", 0)
    page = ((t * turn) % 1.0) if turn else 0.0
    cam = Cam(lerp(640, 760, ease(t / max(T, 1))) if g.get("drift") else 640, 430, lerp(1.0, 1.3, ease(t / max(T, 1))))
    img, d = canvas()
    pn = Pen(d, cam)
    S.black_book(pn, t, "open", page=page, dark=dark, glyphs=1.0)
    return done(img, cam, g, t, T, mood="night", lights=[(1060, 368, 160, (80, 50, 10))])


# ============================================ farm Strømmen ==================================================
def sh_farm_wide(t, T, g):
    cam = pan(t, T, (500, 420, .5), (650, 420, .55))
    img, d = canvas()
    pn = Pen(d, cam)
    S.farm_shore(pn, cam, t, "day", roar=g.get("roar", 0), flow=g.get("flow", .3))
    return done(img, cam, g, t, T, fin=g.get("fin", .6))


def sh_tide(t, T, g):
    """The tide pouring through the sound like a waterfall."""
    cam = pan(t, T, (1150, 560, 1.0), (1150, 600, 1.15))
    img, d = canvas()
    pn = Pen(d, cam)
    S.strait(pn, cam, t, "day", roar=.35, flow=1.0, spray_k=.15)
    return done(img, cam, g, t, T)


def sh_priest_yard(t, T, g):
    """Hr. Peder Strøm in the farmyard with the book under his arm."""
    cam = pan(t, T, (300, 520, .9), (330, 500, 1.0))
    img, d = canvas()
    pn = Pen(d, cam)
    S.farm_shore(pn, cam, t, "day", flow=.3)
    L.man(pn, 300, 720, t, None, 1, "calm", blink(t), hat="brim", coat=S.PRIEST_COAT, ruff=True, robe=True, arm="book")
    pn.R(332, 620, 390, 660, (14, 12, 16), L.INK, 3, 4)
    return done(img, cam, g, t, T)


def boats_leaving(pn, t, k):
    x = lerp(860, 1500, k)
    S.boat(pn, x, SEA + 60, t, .22 * (1 - .5 * k), priest="sit", row=1)
    S.boat(pn, x - 180, SEA + 90, t + .7, .2 * (1 - .5 * k), priest="none", row=1)


def sh_sunday_leave(t, T, g):
    cam = pan(t, T, (700, 440, .6), (800, 440, .62))
    img, d = canvas()
    pn = Pen(d, cam)
    S.farm_shore(pn, cam, t, "day", flow=0)
    boats_leaving(pn, t, ease(t / (T + 6)))
    return done(img, cam, g, t, T)


def sh_girl_shore(t, T, g):
    """The girl on the shore, seen from behind-ish, the boats growing small."""
    k0 = g.get("k0", .3)
    cam = pan(t, T, (620, 520, .9), (650, 510, 1.0))
    img, d = canvas()
    pn = Pen(d, cam)
    S.farm_shore(pn, cam, t, "day", flow=0)
    boats_leaving(pn, t, min(1, k0 + .6 * t / max(T, 1)))
    S.girl(pn, 560, 680, t, None, 1, "calm", blink(t), hands="down")
    return done(img, cam, g, t, T)


def sh_farm_still(t, T, g):
    cam = pan(t, T, (300, 480, .7), (340, 480, .78))
    img, d = canvas()
    pn = Pen(d, cam)
    S.farm_shore(pn, cam, t, "day", flow=0, church=True)
    return done(img, cam, g, t, T, fout=g.get("fout", 0))


# ============================================ the stue =======================================================
def stue_cam(t, T, a=(900, 440, .7), b=(940, 440, .74)):
    return pan(t, T, a, b)


def sh_chores(t, T, g):
    cam = stue_cam(t, T)
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t)
    S.girl(pn, lerp(520, 900, (t / max(T, 1))), 720, t, t * 1.6, 1, "calm", blink(t), prop="broom", speed=.6)
    return done(img, cam, g, t, T, mood="night", lights=[(250, 560, 260, (110, 60, 10))], vignette=.6)


def sh_bells(t, T, g):
    """She stops by the window: bells far off."""
    cam = pan(t, T, (960, 420, 1.1), (990, 400, 1.25))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t)
    look = g.get("look", 1)
    S.girl(pn, 860, 720, t, None, look, g.get("expr", "calm"), blink(t, 1), hands="down")
    return done(img, cam, g, t, T, mood="night", lights=[(995, 320, 200, (60, 60, 60))], vignette=.7)


def sh_silence(t, T, g):
    cam = pan(t, T, (900, 440, .7), (900, 440, .66))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.9, fire=.6)
    S.girl(pn, 900, 720, t, None, -1 if (t % 3) < 1.5 else 1, "uneasy", blink(t, 2), hands="clutch")
    return done(img, cam, g, t, T, mood="night", lights=[(250, 560, 220, (90, 50, 10))], vignette=.9)


def sh_book_out(t, T, g):
    """The book lying where it should not: out on the shelf edge, glinting."""
    cam = pan(t, T, (1200, 400, .95), (1400, 330, 1.6))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.75, fire=.7)
    S.book_on_shelf(pn)
    return done(img, cam, g, t, T, mood="night", lights=[(1430, 300, 70, (40, 16, 16))], vignette=1.1)


def sh_girl_looks(t, T, g):
    cam = stue_cam(t, T, (1000, 440, .8), (1150, 440, .85))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.75, fire=.7)
    S.book_on_shelf(pn)
    x = lerp(700, 1300, min(1, t / max(T, 1)))
    S.girl(pn, x, 720, t, t * 1.8, 1, "calm", blink(t), hands="swing", speed=.7)
    return done(img, cam, g, t, T, mood="night", lights=[(250, 560, 220, (90, 50, 10))])


def sh_girl_book(t, T, g):
    """She holds the Black Book: heavier than it looks, the cover cold."""
    cam = pan(t, T, (1300, 520, 1.3), (1330, 500, 1.55))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.7, fire=.6)
    S.girl(pn, 1300, 720, t, None, 1, g.get("expr", "uneasy"), blink(t, 3), prop="book")
    return done(img, cam, g, t, T, mood="night", lights=[(1330, 600, 120, (20, 10, 20))])


def sh_girl_reads(t, T, g):
    cam = pan(t, T, (1000, 540, 1.3), (1010, 520, 1.45))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.55, fire=.5)
    tk = .25 * (.5 + .5 * math.sin(t * 9)) if g.get("mouthing") else 0
    S.girl(pn, 1000, 720, t, None, 1, "calm", blink(t, 4), tk, prop="book")
    return done(img, cam, g, t, T, mood="night", lights=[(1030, 600, 160, (70, 40, 10))], vignette=1.2)


# ============================================ Old Erik =======================================================
def two_shot(t, T, g, erik_lit=1.0, cam=None, g_expr="calm", e_talk=0.0, g_talk=0.0, g_hands="none", g_prop=None, e_arm=None):
    cam = cam or pan(t, T, (1100, 480, .9), (1120, 470, .95))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.55, fire=.5)
    if erik_lit > 0:
        S.erik(pn, 1420, 730, t, None, 1, "calm", blink(t, 5), e_talk, f=-1, lit=erik_lit, arm=e_arm)
    S.girl(pn, 900, 720, t, None, 1, g_expr, blink(t, 4), g_talk, hands=g_hands, prop=g_prop)
    return img, cam


def sh_not_alone(t, T, g):
    """She looks up from the book: someone is in the room."""
    k = ease((t - .6) / max(T - .6, .1))
    img, cam = two_shot(t, T, g, erik_lit=k * .9, g_expr="calm" if t < 1.2 else "uneasy", g_prop="book")
    return done(img, cam, g, t, T, mood="night", lights=[(250, 560, 220, (90, 50, 10))], vignette=1.2)


def sh_erik_reveal(t, T, g):
    cam = pan(t, T, (1420, 520, 1.1), (1420, 500, 1.35))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.5, fire=.5)
    S.erik(pn, 1420, 730, t, None, 1, "calm", blink(t, 5), 0, f=-1, lit=g.get("lit", 1.0))
    return done(img, cam, g, t, T, mood="night", lights=[(250, 560, 220, (90, 50, 10))], vignette=1.3)


def sh_two(t, T, g):
    img, cam = two_shot(t, T, g, g_expr=g.get("g_expr", "uneasy"), g_prop=g.get("prop", "book"))
    return done(img, cam, g, t, T, mood="night", lights=[(250, 560, 220, (90, 50, 10))], vignette=1.1)


def sh_erik_close(t, T, g):
    cam = pan(t, T, (1440, 500, 1.6), (1440, 490, 1.75))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.5, fire=.5)
    tk = talk(g["line"], g["at"]) if g.get("line") == "E01" and g["at"] >= 0 else 0.0
    S.erik(pn, 1420, 730, t, None, 1, "calm", blink(t, 5), tk, f=-1, arm=g.get("arm"))
    return done(img, cam, g, t, T, mood="night", lights=[(250, 560, 220, (90, 50, 10))], vignette=1.3)


def sh_girl_close(t, T, g):
    cam = pan(t, T, (900, 520, 1.6), (905, 505, 1.75))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.6, fire=.5, door_open=g.get("door", 0), sea_k=1)
    tk = talk(g["line"], g["at"]) if g.get("line") == "G01" and g["at"] >= 0 else 0.0
    S.girl(pn, 900, 720, t, None, g.get("look", 1), g.get("expr", "calm"), blink(t, 6), tk, hands=g.get("hands", "none"))
    return done(img, cam, g, t, T, mood="night", lights=[(250, 560, 220, (90, 50, 10))], vignette=1.1)


def sh_door_sea(t, T, g):
    """The door to the yard swings open: beyond it, the sea."""
    cam = pan(t, T, (1600, 420, 1.0), (1810, 410, 1.5))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.7, fire=.5, door_open=ease(t / 1.5), sea_k=1)
    return done(img, cam, g, t, T, mood="night", lights=[(1810, 400, 260, (60, 70, 80))])


def sh_order(t, T, g):
    """The girl gives her order (G01), Erik listening politely."""
    cam = pan(t, T, (1150, 470, 1.0), (1150, 470, 1.05))
    tk = talk("G01", g["at"]) if g["at"] >= 0 else 0.0
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.7, fire=.5, door_open=1, sea_k=1)
    S.erik(pn, 1420, 730, t, None, 1, "calm", blink(t, 5), 0, f=-1)
    S.girl(pn, 900, 720, t, None, 1, "calm", blink(t, 4), tk, hands="push")
    return done(img, cam, g, t, T, mood="night", lights=[(1810, 400, 260, (60, 70, 80))])


def sh_erik_goes(t, T, g):
    """Old Erik bows and walks out of the door toward the strait."""
    cam = pan(t, T, (1400, 470, .9), (1600, 460, .95))
    img, d = canvas()
    pn = Pen(d, cam)
    S.stue(pn, t, light=.7, fire=.5, door_open=1, sea_k=1)
    x = lerp(1420, 1860, ease(t / max(T, 1)))
    a = 1 - ease((t - T + .6) / .6)
    if a > .02:
        S.erik(pn, x, 730, t, t * 1.4, 1, "calm", 1.0, 0, lit=a)
    S.girl(pn, 900, 720, t, None, 1, "calm", blink(t, 4))
    return done(img, cam, g, t, T, mood="night", lights=[(1810, 400, 260, (60, 70, 80))])


# ============================================ bailing ========================================================
def sh_bail(t, T, g):
    fury = g.get("fury", .3)
    if g.get("build"):
        fury = lerp(g.get("f0", .3), g.get("f1", 1.0), ease(t / max(T, 1)))
    a, b = g.get("cam", ((1150, 520, 1.1), (1150, 500, 1.2)))
    cam = pan(t, T, a, b)
    img, d = canvas()
    pn = Pen(d, cam)
    S.strait(pn, cam, t, "day", roar=fury, spray_k=fury, flow=g.get("flow", 0),
             erik={"x": 1150, "sc": g.get("sc", .85), "fury": fury})
    return done(img, cam, g, t, T)


def sh_wide_roar(t, T, g):
    cam = pan(t, T, (1150, 250, .42), (1150, 200, .40))
    img, d = canvas()
    pn = Pen(d, cam)
    S.strait(pn, cam, t, "day", roar=1.0, spray_k=1.0, flow=g.get("flow", 0),
             erik={"x": 1150, "sc": .4, "fury": 1.0})
    if g.get("boat"):
        S.boat(pn, lerp(780, 880, t / max(T, 1)), SEA + 260, t, .3, priest="sit")
    return done(img, cam, g, t, T)


# ============================================ the boat =======================================================
def sh_boat_home(t, T, g):
    """Hr. Peder's boat rowing home from Skodje; the church small behind."""
    cam = pan(t, T, (700, 470, .7), (760, 470, .75))
    img, d = canvas()
    pn = Pen(d, cam)
    MS.sky(pn, cam, "day", t)
    S.far_range(pn, True)
    S.water(pn, t, True, .3)
    S.church_far(pn, 300, SEA + 2, .16)
    S.right_mountain(pn, True)
    S.spray(pn, t, 1500, SEA + 30, .7, height=800, spread=300)
    S.boat(pn, 700, SEA + 170, t, .75, priest="sit", scared=g.get("scared", 0), rock=.4)
    return done(img, cam, g, t, T)


def sh_priest_face(t, T, g):
    cam = pan(t, T, (380, SEA + 20, 1.7), (390, SEA + 10, 1.85))
    img, d = canvas()
    pn = Pen(d, cam)
    S.open_water(pn, cam, t, .7)
    S.boat(pn, 560, SEA + 140, t, 1.0, priest=g.get("priest", "sit"), scared=1, rock=.6, priest_arm=g.get("arm"))
    return done(img, cam, g, t, T)


def sh_into_spray(t, T, g):
    k = ease(t / max(T, 1))
    cam = pan(t, T, (900, 480, .7), (1050, 470, .8))
    img, d = canvas()
    pn = Pen(d, cam)
    S.strait(pn, cam, t, "day", roar=1.0, spray_k=1.0, erik={"x": 1330, "sc": .6, "fury": 1.0, "look": -1})
    S.boat(pn, lerp(g.get("x0", 820), g.get("x1", 960), k), SEA + 200, t, .4, priest="stand" if g.get("stand") else "sit",
           scared=1, rock=1.0, priest_arm=g.get("arm"))
    S.foam(pn, t, 900, SEA + 240, 500, .5, seed=.5)
    return done(img, cam, g, t, T)


def sh_bind(t, T, g):
    """Hr. Peder stands in the boat and binds him: the method stays unknown, so the frame goes white."""
    k = ease(t / max(T, 1))
    cam = pan(t, T, (900, 440, .8), (1000, 440, .9))
    img, d = canvas()
    pn = Pen(d, cam)
    fury = 1 - .6 * k
    S.strait(pn, cam, t, "day", roar=fury, spray_k=fury, erik={"x": 1330, "sc": .6, "fury": fury, "look": -1})
    S.boat(pn, 980, SEA + 200, t, .4, priest="stand", scared=1, rock=fury, priest_arm="raise")
    out = done(img, cam, g, t, T)
    w = g.get("white", 0.0)
    if g.get("white_in"):
        w = ease((t - T * .45) / (T * .55))
    if w > 0:
        out = Image.blend(out, Image.new("RGB", (W, H), (246, 246, 240)), min(1.0, w))
    return out


def sh_white(t, T, g):
    w = 1 - ease((t - T + 1.6) / 1.6) if g.get("out") else 1.0
    cam = Cam(1150, 330, .5)
    img, d = canvas()
    pn = Pen(d, cam)
    S.strait(pn, cam, t, "day", roar=0, spray_k=0)
    out = done(img, cam, g, t, T)
    return Image.blend(out, Image.new("RGB", (W, H), (246, 246, 240)), max(0.0, w))


def sh_calm(t, T, g):
    a, b = g.get("cam", ((1150, 330, .5), (1150, 320, .46)))
    cam = pan(t, T, a, b)
    img, d = canvas()
    pn = Pen(d, cam)
    S.strait(pn, cam, t, g.get("mood", "day"), roar=g.get("roar", 0), spray_k=0, flow=g.get("flow", 0), church=True)
    return done(img, cam, g, t, T, mood="night" if g.get("mood") in ("night", "dawn") else "day", fout=g.get("fout", 0),
                fin=g.get("fin", 0))


# ============================================ ending =========================================================
_SCAN = {}


def sh_scan(t, T, g):
    """The 1888 source page (public domain), slow push."""
    name = g.get("file", "Vislie1888_title.jpg")
    if name not in _SCAN:
        _SCAN[name] = Image.open(os.path.join(SRC, name)).convert("RGB")
    sc = _SCAN[name]
    img = Image.new("RGB", (W, H), (20, 16, 14))
    z = lerp(1.0, 1.08, ease(t / max(T, 1)))
    h = int(H * .92 * z)
    w = int(sc.width * h / sc.height)
    im = sc.resize((w, h), Image.LANCZOS)
    img.paste(im, ((W - w) // 2, (H - h) // 2 + int(20 * (1 - ease(t / max(T, 1))))))
    a = fade_io(t, T, .6, .6)
    return Image.blend(Image.new("RGB", (W, H), (0, 0, 0)), img, a)


def sh_end(t, T, g):
    img = Image.new("RGB", (W, H), (8, 8, 12))
    a = ease(t / .8) * (1 - ease((t - T + .8) / .8))
    img = text_img(img, "THE BLACK BOOK TALES", 270, 80, alpha=a, spacing=6)
    img = text_img(img, "DARK LEGENDS, ANIMATED", 380, 30, (226, 182, 92), alpha=a * .9, spacing=3)
    return img


# ============================================ the timeline ===================================================
BEATS = [
    ("open", "N00", 1.0, .5, [(0, sh_strait_wide, {"roar": .7, "fin": 1.0}), (1, sh_strait_boil), (2, sh_spray_climb),
                              (3, sh_boat_scared), (4, sh_figure_in_spray), (5, sh_book_dark)]),
    ("title", None, 0, 4.4, [(0, sh_title)]),
    ("book", "N01", .8, .6, [(0, sh_priest_study, {"fin": .6}), (1, sh_shelf), (2, sh_book_closed),
                             (3, sh_book_pages), (4, sh_book_pages, {"darken": 1, "drift": 1}),
                             (6, sh_book_closed, {"dark": .6})]),
    ("farm", "N02", .6, .6, [(0, sh_farm_wide), (1, sh_tide), (3, sh_priest_yard)]),
    ("sunday", "N03", .8, .6, [(0, sh_sunday_leave), (1, sh_girl_shore, {"k0": .2}), (2, sh_girl_shore, {"k0": .6}),
                               (3, sh_farm_still)]),
    ("chores", "N04", .4, .8, [(0, sh_chores), (1, sh_bells), (2, sh_bells, {"look": -1}), (3, sh_silence)]),
    ("found", "N05", .6, .4, [(0, sh_silence), (1, sh_book_out), (2, sh_girl_looks), (4, sh_girl_book),
                              (5, sh_book_pages)]),
    ("read", "N06", .3, .9, [(0, sh_book_pages, {"drift": 1}), (1, sh_book_pages, {"turn": .7}),
                             (2, sh_book_pages, {"darken": 1}), (3, sh_girl_reads, {"mouthing": 1})]),
    ("erik", "N07", .8, .5, [(0, sh_not_alone), (1, sh_erik_reveal, {"lit": .6}), (2, sh_erik_reveal), (3, sh_two),
                             (4, sh_erik_close)]),
    ("ask", "E01", .2, .7, [(0, sh_erik_close)]),
    ("nature", "N08", .3, .5, [(0, sh_two, {"g_expr": "calm"}), (1, sh_erik_close), (3, sh_girl_close, {"expr": "calm"}),
                               (4, sh_two, {"g_expr": "calm"})]),
    ("clever", "N09", .3, .4, [(0, sh_girl_close), (1, sh_girl_close, {"look": 1, "expr": "calm"}), (2, sh_door_sea),
                               (3, sh_calm, {"roar": .2, "cam": ((1150, 420, .7), (1150, 420, .75))})]),
    ("order", "G01", .3, .8, [(0, sh_order)]),
    ("bail", "N10", .4, .8, [(0, sh_erik_goes), (1, sh_bail, {"fury": .3}),
                             (2, sh_bail, {"build": 1, "f0": .3, "f1": .7}),
                             (3, sh_bail, {"build": 1, "f0": .7, "f1": 1.0, "cam": ((1150, 480, .8), (1150, 420, .7))}),
                             (4, sh_spray_climb), (5, sh_wide_roar), (6, sh_tide)]),
    ("boat", "N11", 1.2, .4, [(0, sh_boat_home), (1, sh_priest_face), (2, sh_boat_scared)]),
    ("steer", "N12", .2, .6, [(0, sh_boat_scared), (2, sh_priest_face, {"arm": "point"}),
                              (3, sh_boat_scared, {"arm": "point"})]),
    ("spray", "N13", .2, .4, [(0, sh_into_spray), (1, sh_figure_in_spray),
                              (2, sh_into_spray, {"x0": 940, "x1": 1040})]),
    ("bound", "N14", .3, 1.2, [(0, sh_bind, {"white_in": 1}), (1, sh_white), (3, sh_white, {"out": 1})]),
    ("gone", "N15", .4, .6, [(0, sh_calm)]),
    ("ending", "N16", .6, .8, [(0, sh_tide), (1, sh_scan), (2, sh_calm, {"mood": "dawn", "flow": .4}),
                               (3, sh_book_closed, {"dark": .5}), (4, sh_book_closed, {"dark": .7, "fout": 1.2})]),
    ("sub", "N17", .5, .5, [(0, sh_end)]),
    ("end", None, 0, 4.0, [(0, sh_end)]),
]

# sound effects: (beat, seconds after beat start, file, gain dB, None | "loop:beat" | "until:sec")
SFX = [
    ("open", 0.0, "Y:Y17_meltwater_loop", -12, "loop:open"),
    ("open", 4.0, "Y:Y09_blizzard_loop", -18, "until:26"),
    ("open", 27.0, "Y:Y20_low_hit", -8, None),
    ("title", 0.2, "M:M10_bell", -12, None),
    ("book", 0.0, "M:M03_clock", -26, "loop:book"),
    ("book", 12.0, "M:M11_book_close", -12, None),
    ("farm", 0.0, "Y:Y17_meltwater_loop", -14, "loop:farm"),
    ("sunday", 0.0, "Y:Y17_meltwater_loop", -22, "loop:sunday"),
    ("sunday", 0.0, "M:M04_hens", -24, "until:10"),
    ("chores", 0.0, "M:M03_clock", -26, "loop:chores"),
    ("chores", 5.4, "M:M10_bell", -18, None),
    ("found", 0.0, "M:M03_clock", -28, "loop:found"),
    ("read", 1.0, "M:M02_cloak_snatch", -18, None),
    ("erik", 0.6, "Y:Y20_low_hit", -10, None),
    ("erik", 0.0, "M:M07_church_tone", -26, "loop:nature"),
    ("clever", 6.0, "M:M01_door_creak", -10, None),
    ("clever", 9.0, "Y:Y17_meltwater_loop", -18, "loop:order"),
    ("bail", 0.0, "Y:Y17_meltwater_loop", -12, "loop:bail"),
    ("bail", 5.0, "Y:Y09_blizzard_loop", -16, "loop:bail"),
    ("bail", 13.6, "Y:Y18_whoosh", -10, None),
    ("boat", 0.0, "Y:Y09_blizzard_loop", -20, "loop:spray"),
    ("boat", 0.0, "Y:Y17_meltwater_loop", -14, "loop:spray"),
    ("bound", 0.0, "Y:Y09_blizzard_loop", -16, "until:5"),
    ("bound", 4.2, "Y:Y20_low_hit", -6, None),
    ("gone", 0.0, "Y:Y17_meltwater_loop", -24, "loop:gone"),
    ("ending", 0.0, "Y:Y17_meltwater_loop", -18, "until:7"),
    ("ending", 26.5, "M:M11_book_close", -10, None),
]

# music cues (reused from THE MIDNIGHT MASS music_v001): (start beat, file, gain dB, fade in, fade out, last beat)
MUSIC = [
    ("open", "C3_night", -15, 1.0, 1.5, "title"),
    ("book", "C6_mound", -16, 1.5, 2.0, "farm"),
    ("sunday", "C2_farm", -17, 1.5, 2.5, "chores"),
    ("found", "C3_night", -15, 1.5, 2.0, "order"),
    ("bail", "C1_open", -14, 1.0, 2.0, "spray"),
    ("gone", "C5_ending", -14, 2.0, 3.0, "end"),
]


def plan():
    out, t = [], 0.0
    for name, line, lead, tail, shots in BEATS:
        if line:
            sents, D = timing(line)
            length = lead + D + tail
        else:
            sents, D, length = [], 0, tail
        starts = []
        for sh in shots:
            anchor, fn = sh[0], sh[1]
            ctx = sh[2] if len(sh) > 2 else {}
            st = 0.0 if anchor == 0 else lead + sents[anchor][1] - .15
            starts.append((st, fn, ctx))
        for k, (st, fn, ctx) in enumerate(starts):
            en = starts[k + 1][0] if k + 1 < len(starts) else length
            out.append(dict(beat=name, line=line, lead=lead, t0=t + st, t1=t + en, bst=st, fn=fn, ctx=ctx, bt=t))
        t += length
    return out, t


def frame_at(sh, gt, i):
    t = gt - sh["t0"]
    T = sh["t1"] - sh["t0"]
    g = dict(sh["ctx"])
    g.update(i=i, line=sh["line"], at=gt - sh["bt"] - sh["lead"])
    return sh["fn"](t, T, g)


def render_beat(args):
    name, outdir = args
    shots, total = plan()
    mine = [s for s in shots if s["beat"] == name]
    t0, t1 = mine[0]["t0"], mine[-1]["t1"]
    f0, f1 = round(t0 * FPS), round(t1 * FPS)
    out = os.path.join(outdir, f"_beat_{name}.mp4")
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", out],
                         stdin=subprocess.PIPE)
    for i in range(f0, f1):
        gt = i / FPS
        sh = next((s for s in mine if s["t0"] <= gt < s["t1"]), mine[-1])
        p.stdin.write(frame_at(sh, gt, i).convert("RGB").tobytes())
    p.stdin.close()
    p.wait()
    return out, f1 - f0


def load(path, SR=44100):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def mix_audio(outdir, total):
    SR = 44100
    N = int(total * SR) + SR
    voice, bed, music = (np.zeros(N, np.float32) for _ in range(3))
    shots, _ = plan()
    beat_start = {}
    for s in shots:
        beat_start.setdefault(s["beat"], (s["bt"], s["lead"], s["line"]))
    order = sorted(beat_start.items(), key=lambda kv: kv[1][0])
    lengths = {b: (order[k + 1][1][0] if k + 1 < len(order) else total) - v[0] for k, (b, v) in enumerate(order)}
    for b, (bt, lead, line) in beat_start.items():
        if line:
            a = load(os.path.join(VO, line + ".mp3"))
            i = int((bt + lead) * SR)
            voice[i:i + len(a)] += a[:N - i]
    for b, off, f, gain, mode in SFX:
        lib, base = f.split(":")
        a = load(os.path.join(SFX_Y if lib == "Y" else SFX_M, base + ".mp3"))
        a = a / (np.abs(a).max() or 1)
        st = beat_start[b][0] + off
        if mode and mode.startswith("loop:"):
            tgt = mode[5:]
            Ls = beat_start[tgt][0] + lengths[tgt] - st
        elif mode and mode.startswith("until:"):
            Ls = float(mode[6:]) - off
        else:
            Ls = len(a) / SR
        n = int(Ls * SR)
        seg = (np.tile(a, n // len(a) + 1)[:n] if mode else a[:n]).copy()
        fl = min(int(.6 * SR), len(seg) // 3)
        if mode and fl:
            seg[:fl] *= np.linspace(0, 1, fl)
            seg[-fl:] *= np.linspace(1, 0, fl)
        i = int(st * SR)
        bed[i:i + len(seg)] += seg[:N - i] * 10 ** (gain / 20)
    for b, f, gain, fin, fout, until in MUSIC:
        a = load(os.path.join(MUS, f + ".mp3"))
        a = a / (np.abs(a).max() or 1)
        st = beat_start[b][0]
        en = beat_start[until][0] + lengths[until]
        n = int((en - st) * SR)
        xf = 2 * SR
        out = a.copy()
        while len(out) < n:          # loop with a 2 s crossfade
            ramp = np.linspace(0, 1, xf)
            out[-xf:] = out[-xf:] * (1 - ramp) + a[:xf] * ramp
            out = np.concatenate([out, a[xf:]])
        seg = out[:n].copy()
        fi, fo = int(fin * SR), int(fout * SR)
        seg[:fi] *= np.linspace(0, 1, fi)
        seg[-fo:] *= np.linspace(1, 0, fo)
        i = int(st * SR)
        music[i:i + len(seg)] += seg[:N - i] * 10 ** (gain / 20)
    win = int(.05 * SR)
    env = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, mode="same"))
    speech = np.convolve((env > 10 ** (-40 / 20)).astype(np.float32), np.ones(int(.3 * SR)) / int(.3 * SR), mode="same")
    duck = 1 - speech * (1 - 10 ** (-8 / 20))
    mixd = voice / (np.abs(voice).max() or 1) * .89 + (bed + music) * duck
    mixd = mixd[:int(total * SR)]
    raw = os.path.join(outdir, "_mix.f32")
    mixd.astype(np.float32).tofile(raw)
    wav = os.path.join(outdir, "_DS_mix_v001.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw, "-af",
                    "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", str(SR), "-ac", "2", wav], check=True)
    os.remove(raw)
    return wav


def write_srt(path):
    shots, _ = plan()
    seen, cues = set(), []
    for s in shots:
        if not s["line"] or s["beat"] in seen:
            continue
        seen.add(s["beat"])
        base = s["bt"] + s["lead"]
        for text, a, b in timing(s["line"])[0]:
            cues.append((base + a, base + b, text))

    def ts(x):
        ms = int(round(x * 1000))
        return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
    with open(path, "w", encoding="utf-8") as f:
        for k, (a, b, text) in enumerate(cues, 1):
            text = text.replace("[pause]", "").strip()
            f.write(f"{k}\n{ts(a)} --> {ts(b)}\n{text}\n\n")
    return len(cues)


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "plan"
    shots, total = plan()
    if cmd == "plan":
        for s in shots:
            print(f"{s['t0']:7.2f}-{s['t1']:7.2f}  {s['beat']:8s} {s['fn'].__name__}")
        print(f"total {total:.1f} s ({int(total // 60)}:{total % 60:04.1f})")
    elif cmd == "stills":
        outdir = sys.argv[2]
        os.makedirs(outdir, exist_ok=True)
        want = set(sys.argv[3:])
        for k, s in enumerate(shots):
            if want and s["beat"] not in want:
                continue
            gt = s["t0"] + (s["t1"] - s["t0"]) * .55
            frame_at(s, gt, int(gt * FPS)).save(os.path.join(outdir, f"{k:03d}_{s['beat']}_{s['fn'].__name__}.png"))
    elif cmd == "render":
        outdir = sys.argv[2]
        jobs = int(sys.argv[3]) if len(sys.argv) > 3 else 4
        os.makedirs(outdir, exist_ok=True)
        names = []
        for s in shots:
            if s["beat"] not in names:
                names.append(s["beat"])
        with ProcessPoolExecutor(jobs) as ex:
            res = list(ex.map(render_beat, [(n, outdir) for n in names]))
        lst = os.path.join(outdir, "_concat.txt")
        with open(lst, "w") as f:
            for p, _ in res:
                f.write(f"file '{os.path.abspath(p)}'\n")
        silent = os.path.join(outdir, "_silent.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", silent], check=True)
        wav = mix_audio(outdir, total)
        out = os.path.join(outdir, OUT_NAME)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                        "-shortest", "-movflags", "+faststart", out], check=True)
        print("wrote", out, f"{total:.1f} s")
    elif cmd == "srt":
        print(write_srt(sys.argv[2]), "cues")


if __name__ == "__main__":
    main()
