"""THE MIDNIGHT MASS: full film v001, hand-built 2D animation timed to the voice lines.

Usage:
  python3 -I mm_film.py plan                      # print the timeline
  python3 -I mm_film.py stills OUTDIR [beat ...]  # PNG check frames (start/middle of every shot)
  python3 -I mm_film.py render OUTDIR [jobs]      # render every beat (parallel) + mix -> OUTDIR/MM_film_v001.mp4
"""
import math
import os
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import line_timing as LT  # noqa: E402
from mm_lib import (FPS, H, W, SS, CLOAK, Cam, Pen, ease, lerp, man, mix, post, seated, text_img, widow, hen,  # noqa: E402
                    widow_head, man_head, smooth)
import mm_sets as S  # noqa: E402

VO = LT.VO
SFX_Y = os.path.join(os.path.dirname(VO), "../../YUBA_COUNTY_FIVE/07_AUDIO/sfx_v001")
SFX_M = os.path.join(os.path.dirname(VO), "sfx_v001")


# ============================================ lip sync ========================================================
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
    v = e[k]
    return float(min(1.0, max(0.0, (v - .06) * 1.8)))


def blink(t, seed=0.0):
    ph = (t + seed * 1.7) % 3.7
    return .08 if ph < .13 else 1.0


# ============================================ shot helpers ===================================================
def canvas():
    img = Image.new("RGB", (W * SS, H * SS), (0, 0, 0))
    return img, ImageDraw.Draw(img)


def church_interior_people(pn, t, lit_known=0.0, lit_all=0.0, husband_lit=0.0, husband_rise=0.0, skip_husband=False):
    for j, s in enumerate(S.SEATED):
        if j == S.HUSBAND and skip_husband:
            continue
        lit = lit_all
        if j == S.KNOWN:
            lit = max(lit, lit_known)
        if j == S.HUSBAND:
            lit = max(lit, husband_lit)
        seated(pn, s["x"], 520, t, lit, s["hat"], 1.0, True)
    for p in S.PEWS:
        S.pew_back(pn, p)


def int_post(img, cam, i, t, extra=(), fade=1.0):
    return post(img, cam, i, t, list(S.INT_LIGHTS) + list(extra), S.INT_BEAMS, dust=True, fade=fade)


def ext_night(cam, t):
    img, d = canvas()
    pn = Pen(d, cam)
    S.sky(pn, cam, "night", t)
    return img, pn


# ============================================ the shots ======================================================
# Each shot: f(t, T, g) -> PIL image (1280x720). t = time inside the shot, T = shot length, g = context.
def sh_ext_church_push(t, T, g):
    k = ease(t / T)
    cam = Cam(lerp(1350, 1450, k), lerp(380, 360, k), lerp(.8, 1.05, k))
    img, pn = ext_night(cam, t)
    S.moon(pn, 2050, 130)
    S.ground(pn, 560, (26, 30, 44), (16, 18, 28))
    S.church_ext(pn, 1500, 560, 1.0, glow=.85 + .1 * math.sin(t * 5))
    S.stone_wall(pn, 700, 2300, 620, 30, (70, 72, 90))
    S.graves(pn, 760, 2300, 690, 2, day=False)
    lights = [(1500 + wx, 560 - 150, 120, (70, 46, 14)) for wx in (-120, 0, 120, 240)]
    return post(img, cam, g["i"], t, lights, [], vignette=1.1)


def sh_int_backs(t, T, g):
    k = ease(t / T)
    cam = Cam(lerp(1500, 1560, k), 420, lerp(.95, 1.05, k))
    img, pn = S.church_int(cam, t)
    S.pulpit(pn)
    church_interior_people(pn, t, lit_all=.18 * ease(t / .6))
    return int_post(img, cam, g["i"], t)


def sh_whisper_tease(t, T, g):
    cam = Cam(1520, 470, 2.1)
    img, pn = S.church_int(cam, t)
    church_interior_people(pn, t, skip_husband=True)
    q = pn.mirror(1500, 1)
    widow(q, 1500, 680, t, None, 1, "scared", blink(t), cloak="on", hands="clutch", shake=1)
    k = ease(t / 1.2)
    man(pn.mirror(1600, -1), 1600 + 60 * (1 - k), 680, t, None, 1, "calm", 1, dead=True, lit=.35, hat="brim", lean=10 * k)
    return int_post(img, cam, g["i"], t)


def sh_book_open(t, T, g):
    cam = Cam(640, 400, lerp(1.0, 1.15, ease(t / T)))
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.book(pn, t, 1.0, page=ease((t - .3) / 1.2))
    return post(img, cam, g["i"], t, [(1040, 360, 330, (80, 52, 18))], [], mood="day")


def sh_title(t, T, g):
    cam = Cam(1220, 330, 1.6)
    img, pn = S.church_int(cam, t)
    out = int_post(img, cam, g["i"], t, fade=.55)
    a = ease(t / .8) * (1 - ease((t - T + .6) / .6))
    out = text_img(out, "THE MIDNIGHT MASS", 270, 96, alpha=a, spacing=4)
    out = text_img(out, "A NORWEGIAN LEGEND  ·  WRITTEN DOWN IN 1881", 400, 28, (200, 210, 230), alpha=a * .9, spacing=2)
    return out


def sh_farm_wide(t, T, g):
    k = ease(t / T)
    cam = Cam(lerp(800, 1300, k), 380, .8)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.sky(pn, cam, "day", t)
    pn.PL([(-2000, 470), (5000, 470), (5000, 500), (-2000, 500)], (120, 150, 170), None)   # the sea
    S.ground(pn, 500, (120, 150, 92), (96, 122, 74))
    S.farmhouse(pn, 380, 600, 1.0)
    S.stone_wall(pn, -400, 3000, 640, 34)
    S.church_ext(pn, 1900, 560, .55, 0, day=True)
    for k2 in range(5):
        hen(pn, 950 + k2 * 70, 680 + (k2 % 2) * 14, t, k2, 1 if k2 % 2 else -1)
    return post(img, cam, g["i"], t, [], [], mood="day", vignette=.7)


def sh_farm_widow(t, T, g):
    cam = Cam(1100, 470, 1.25)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.sky(pn, cam, "day", t)
    pn.PL([(-2000, 470), (5000, 470), (5000, 500), (-2000, 500)], (120, 150, 170), None)
    S.ground(pn, 500, (120, 150, 92), (96, 122, 74))
    S.church_ext(pn, 1700, 560, .55, 0, day=True)
    S.stone_wall(pn, 300, 2400, 600, 30)
    look = 1.0
    expr = "sad" if t > 1.2 else "calm"
    widow(pn, 960, 720, t, None, look, expr, blink(t), cloak="off", hands="throw" if t < 1.4 else "down")
    for k2 in range(4):
        hen(pn, 1080 + k2 * 60, 700 + (k2 % 2) * 12, t, k2, -1 if k2 % 2 else 1)
    return post(img, cam, g["i"], t, [], [], mood="day", vignette=.7)


def sh_day_road(t, T, g):
    x = 500 + 150 * t
    cam = Cam(x + 200, 470, 1.0)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.sky(pn, cam, "day", t)
    S.ground(pn, 540, (120, 150, 92))
    S.church_ext(pn, 1900, 540, .6, 0, day=True)
    S.stone_wall(pn, -800, 4000, 600, 34)
    pn.PL([(-2000, 640), (5000, 640), (5000, 720), (-2000, 720)], (176, 160, 126), None)
    widow(pn, x, 700, t, t * 2.0, 1, "calm", blink(t), cloak="on", hands="swing")
    return post(img, cam, g["i"], t, [], [], mood="day", vignette=.7)


def sh_churchyard_fog(t, T, g):
    cam = Cam(1500 + 40 * t, 520, 1.15)
    img, pn = ext_night(cam, t)
    S.moon(pn, 2100, 160, 40)
    S.ground(pn, 560, (24, 28, 40))
    S.church_ext(pn, 1450, 560, .8, 0)
    S.graves(pn, 900, 2400, 650, 3, day=False)
    a = .5 + .5 * math.sin(t * 1.2)
    man(pn, 1700 + 30 * t, 690, t, t * .8, 1, "calm", 1, dead=True, lit=.15 * a, hat="tricorn")
    out = post(img, cam, g["i"], t, [(2100, 160, 300, (30, 36, 60))], [], vignette=1.2)
    fog = Image.new("RGB", out.size, (150, 160, 190))
    m = Image.linear_gradient("L").resize(out.size).point(lambda v: int(v * .45))
    return Image.composite(fog, out, m)


def sh_priest_book(t, T, g):
    cam = Cam(900, 430, 1.4)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, 0.1, clock=False)
    pn.R(1000, 520, 1300, 620, (70, 44, 34), None)
    man(pn, 900, 720, t, None, 1, "calm", blink(t), hat="bald", coat=(30, 28, 34), ruff=True, robe=True, arm="book")
    glow = .5 + .5 * math.sin(t * 2.5)
    pn.R(940, 560, 1010, 610, (16, 14, 18))
    pn.R(1180, 480, 1200, 560, (240, 232, 210))
    pn.E(1190, 470, 8, 18, (255, 214, 130), None)
    return post(img, cam, g["i"], t, [(1190, 470, 220, (70, 44, 14)), (975, 585, 90, (40 * glow, 20 * glow, 60 * glow))], [])


def bedroom_cam(z, cx=520, cy=430):
    return Cam(cx, cy, z)


def sh_bed_wake(t, T, g):
    cam = bedroom_cam(lerp(1.3, 1.5, ease(t / T)))
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, .15)
    awake = t > 1.6
    S.pillow(pn)
    widow_head(pn, 330, 440, 1, "stare" if awake else "calm", 1.0 if awake else 0, 0, t, closed=not awake, scarf=False)
    S.bed_covers(pn)
    return post(img, cam, g["i"], t, [], [(980, 320, -.6, 60, 420, (30, 40, 60))])


def sh_bed_window(t, T, g):
    k = ease(t / 1.4)
    cam = Cam(lerp(520, 800, k), 400, 1.2)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, .15 + .85 * k)
    S.pillow(pn)
    widow_head(pn, 330, 440, 1, "stare", blink(t), 0, t, scarf=False)
    S.bed_covers(pn)
    return post(img, cam, g["i"], t, [(980, 320, 260 * (.4 + k), (60 * k, 70 * k, 90 * k))], [(980, 320, -.6, 80, 460, (50, 60, 84))])


def sh_bed_close(t, T, g):
    cam = Cam(360, 430, 2.6)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, 1.0)
    S.pillow(pn)
    widow_head(pn, 330, 440, 1, "scared" if t > .3 else "stare", blink(t), 0, t, scarf=False)
    S.bed_covers(pn)
    return post(img, cam, g["i"], t, [(700, 300, 300, (50, 60, 84))], [])


def sh_bed_situp(t, T, g):
    cam = Cam(450, 420, 1.6)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, 1.0)
    k = ease(t / .45)
    hx, hy = lerp(330, 400, k), lerp(440, 330, k)
    pn.PL(smooth([(hx - 34, hy + 44), (hx + 30, hy + 44), (hx + 46, hy + 70), (470, 490), (350, 490), (hx - 44, hy + 70)]), (226, 222, 210))
    S.pillow(pn)
    widow_head(pn, hx, hy, 1, "scared", blink(t), talk(g["line"], g["at"]), t, scarf=False)
    S.bed_covers(pn, k)
    return post(img, cam, g["i"], t, [(980, 320, 300, (50, 60, 84))], [])


def sh_dress(t, T, g, close=False):
    cam = Cam(760, 470, 2.2 if close else 1.35)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, 1.0)
    phase = g.get("phase", 0)
    k = ease((t - .4) / .8) if phase == 1 else (1.0 if phase == 2 else 0.0)
    widow(pn, 760, 720, t, None, 1 if phase else -1, "uneasy", blink(t), cloak="drop" if phase else "off", cloak_k=k,
          hands="none")
    return post(img, cam, g["i"], t, [(980, 320, 300, (50, 60, 84))], [(980, 320, -.6, 80, 460, (40, 50, 74))])


def road_scene(cam, t, x, walk, look, expr, hands="swing", talk_v=0.0, speed=1.0):
    img, pn = ext_night(cam, t)
    S.moon(pn, 400, 140, 38)
    S.ground(pn, 560, (28, 34, 44))
    S.church_ext(pn, 2900, 560, .6, glow=.9)
    S.farmhouse(pn, -500, 600, .6, day=False)
    S.stone_wall(pn, -1200, 4000, 610, 34, (80, 84, 100))
    pn.PL([(-2000, 650), (6000, 650), (6000, 730), (-2000, 730)], (70, 66, 74), None)
    widow(pn, x, 712, t, walk, look, expr, blink(t), talk_v, cloak="on", hands=hands, speed=speed)
    lights = [(2900 + wx * .6, 560 - 90, 120, (70, 46, 14)) for wx in (-120, 0, 120, 240)]
    return img, lights


def sh_road_hurry(t, T, g):
    x = 600 + 260 * t
    cam = Cam(x + 150, 480, 1.1)
    img, lights = road_scene(cam, t, x, t * 3.2, 1, "uneasy", speed=1.3)
    return post(img, cam, g["i"], t, lights, [])


def sh_road_empty(t, T, g):
    x = 600 + 260 * (t + g.get("t0", 1.6))
    cam = Cam(lerp(x, 1700, ease(t / T)), 420, lerp(1.1, .55, ease(t / T)))
    img, lights = road_scene(cam, t, x, t * 3.2, 1, "uneasy", speed=1.3)
    return post(img, cam, g["i"], t, lights, [])


def sh_road_stop(t, T, g):
    x = 1600
    cam = Cam(x + 40, 520, 1.9)
    look = math.sin(t * 2.4) if t < 1.6 else 1
    img, lights = road_scene(cam, t, x, None, look, "uneasy", hands="down", talk_v=talk(g["line"], g["at"]))
    return post(img, cam, g["i"], t, lights, [])


def sh_church_approach(t, T, g):
    x = 1700 + 230 * t
    cam = Cam(lerp(2000, 2700, ease(t / T)), 450, 1.0)
    img, lights = road_scene(cam, t, x, t * 3.2, 1, "calm", speed=1.3)
    return post(img, cam, g["i"], t, lights, [])


def sh_door_open(t, T, g):
    cam = Cam(660, 450, 1.0)
    img, pn = S.church_int(cam, t, door_open=ease(t / 1.0))
    church_interior_people(pn, t)
    x = lerp(140, 330, ease((t - .8) / 1.5))
    if t > .6:
        widow(pn, x, 700, t, t * 2 if t < 2.3 else None, 1, "calm", blink(t), cloak="on", hands="push" if t < 1.0 else "none")
    return int_post(img, cam, g["i"], t)


def sh_full_wide(t, T, g):
    cam = Cam(1500, 520, lerp(.75, .8, ease(t / T)))
    img, pn = S.church_int(cam, t)
    S.pulpit(pn)
    man(pn.mirror(2280, -1), 2280, 470, t, None, 1, "calm", 1, dead=True, lit=.35, hat="bald", coat=(26, 24, 30),
        ruff=True, robe=True, arm="raise")
    church_interior_people(pn, t, lit_all=.1)
    widow(pn, 360, 700, t, None, 1, "calm", blink(t), cloak="on")
    return int_post(img, cam, g["i"], t)


def sh_pulpit(t, T, g):
    cam = Cam(2270, 360, lerp(1.6, 1.8, ease(t / T)))
    img, pn = S.church_int(cam, t)
    man(pn.mirror(2280, -1), 2280, 470, t, None, 1, "calm", 1, dead=True, lit=.4, hat="bald", coat=(26, 24, 30),
        ruff=True, robe=True, arm="raise")
    S.pulpit(pn)
    return int_post(img, cam, g["i"], t)


def sh_sheepish(t, T, g):
    cam = Cam(420, 520, 2.3)
    img, pn = S.church_int(cam, t)
    church_interior_people(pn, t)
    widow(pn, 400, 700, t, None, 1, "sad", blink(t), cloak="on", hands="clutch", lean=-4 * ease(t))
    return int_post(img, cam, g["i"], t)


def aisle_walk(t, T, g, look_fn=None, expr="calm", lit_all=0.0, lit_known=0.0, cam_fn=None):
    x0 = g.get("x0", 520)
    x = x0 + 150 * t
    cam = cam_fn(t, x) if cam_fn else Cam(x + 220, 410, 1.0)
    img, pn = S.church_int(cam, t)
    S.pulpit(pn)
    church_interior_people(pn, t, lit_known=lit_known, lit_all=lit_all)
    look = look_fn(t) if look_fn else 1
    widow(pn, x, 700, t, t * 2.1, look, expr, blink(t), cloak="on", hands="swing")
    return int_post(img, cam, g["i"], t)


def sh_aisle(t, T, g):
    return aisle_walk(t, T, g)


def sh_aisle_look(t, T, g):
    return aisle_walk(t, T, g, look_fn=lambda tt: math.cos(tt * 1.8), expr="uneasy", lit_all=.15)


def sh_pan_faces(t, T, g):
    cam = Cam(lerp(800, 1900, ease(t / T)), 480, 2.0)
    img, pn = S.church_int(cam, t)
    church_interior_people(pn, t, lit_all=.45)
    return int_post(img, cam, g["i"], t)


def sh_known_face(t, T, g):
    s = S.SEATED[S.KNOWN]
    cam = Cam(s["x"] + 10, 470, lerp(2.4, 2.8, ease(t / T)))
    img, pn = S.church_int(cam, t)
    church_interior_people(pn, t, lit_known=ease(t / .7), lit_all=.2)
    return int_post(img, cam, g["i"], t, [(s["x"] + 60, 470, 120, (60, 36, 12))])


def sh_widow_scared(t, T, g):
    cam = Cam(1480, 480, 2.4)
    img, pn = S.church_int(cam, t)
    church_interior_people(pn, t, lit_all=.25)
    widow(pn, 1470, 700, t, None, -1 if t < .5 else 1, "scared", blink(t), cloak="on", hands="clutch", shake=1)
    return int_post(img, cam, g["i"], t)


def sit_scene(cam, t, husband_x, husband_y, husband_sc, husband_walk, lean, h_talk=0.0, w_expr="scared", lit=1.0,
              husband_seated=False, w_look=1.0):
    img, pn = S.church_int(cam, t)
    S.pulpit(pn)
    church_interior_people(pn, t, lit_all=.25, skip_husband=not husband_seated, husband_lit=lit)
    # her pew (near row): she sits, only upper body over the near pew back
    widow(pn, 1430, 760, t, None, w_look, w_expr, blink(t), cloak="on", hands="clutch", shake=1 if w_expr == "scared" else 0)
    if not husband_seated:
        man(pn.mirror(husband_x, -1), husband_x, husband_y, t, husband_walk, 1, "calm", 1, talk=h_talk, dead=True, lit=lit,
            hat="brim", lean=lean, scale=husband_sc)
    S.pew_back(pn, 1300, 640, 420)
    return img, pn


def sh_husband_seated(t, T, g):
    cam = Cam(1580, 520, 1.7)
    img, pn = sit_scene(cam, t, 0, 0, 1, None, 0, husband_seated=True, lit=ease(t / 1.2), w_expr="scared", w_look=1)
    return int_post(img, cam, g["i"], t)


def sh_husband_comes(t, T, g):
    k = ease(t / T)
    cam = Cam(1560, 500, 1.5)
    hx = lerp(S.SEATED[S.HUSBAND]["x"] + 10, 1560, k)
    hy = lerp(600, 800, k)
    img, pn = sit_scene(cam, t, hx, hy, lerp(.85, 1.0, k), t * 1.6 if k < .98 else None, 0)
    return int_post(img, cam, g["i"], t)


def sh_whisper_two(t, T, g):
    cam = Cam(1500, 520, 2.3)
    img, pn = sit_scene(cam, t, 1560, 800, 1.0, None, 14, talk(g["line"], g["at"]))
    return int_post(img, cam, g["i"], t)


def sh_whisper_her(t, T, g):
    cam = Cam(1450, 470, 3.4)
    img, pn = sit_scene(cam, t, 1560, 800, 1.0, None, 14, talk(g["line"], g["at"]))
    return int_post(img, cam, g["i"], t)


def sh_whisper_him(t, T, g):
    cam = Cam(1555, 520, 3.2)
    img, pn = sit_scene(cam, t, 1560, 800, 1.0, None, 14, talk(g["line"], g["at"]))
    return int_post(img, cam, g["i"], t)


def sh_walk_out(t, T, g):
    x = 1350 - 170 * t
    cam = Cam(x - 200, 420, 1.1)
    img, pn = S.church_int(cam, t)
    S.pulpit(pn)
    church_interior_people(pn, t, lit_all=.25, husband_lit=.6)
    loose = ease((t - .6) / .8)
    widow(pn.mirror(x, -1), x, 700, t, t * 1.8, 1, "scared", blink(t), cloak="loose" if loose > .5 else "on", hands="swing")
    return int_post(img, cam, g["i"], t)


def sh_snatch(t, T, g):
    """Outside, looking at the church door: she steps out toward us, the cloak is torn back into the dark."""
    cam = Cam(300, 470, 1.6)
    img, pn = ext_night(cam, t)
    S.ground(pn, 600, (28, 34, 44))
    pn.R(120, 250, 480, 600, (150, 156, 176), None)
    arc = [(300 - 90 * math.cos(math.pi * k / 16), 380 - 80 * math.sin(math.pi * k / 16)) for k in range(17)]
    pn.PL([(210, 600)] + arc + [(390, 600)], (8, 8, 14))
    x = lerp(300, 420, ease(t / T))
    k = ease((t - .55) / .5)
    widow(pn, x, 700, t, t * 1.8, 1, "shut", 1, cloak="snatch" if t > .55 else "loose", cloak_k=k, hands="clutch")
    return post(img, cam, g["i"], t, [], [], vignette=1.2)


def sh_night_sky(t, T, g):
    cam = Cam(800, lerp(300, 420, ease(t / T)), 1.0)
    img, pn = ext_night(cam, t)
    S.moon(pn, 1100, 150, 40)
    S.ground(pn, 620, (24, 30, 40))
    widow(pn, 700, 760, t, None, 1, "scared", blink(t), cloak="off", hands="clutch")
    return post(img, cam, g["i"], t, [(1100, 150, 260, (30, 36, 60))], [])


def sh_road_home(t, T, g):
    x = 1800 - 170 * t
    cam = Cam(x - 100, 470, 1.0)
    img, pn = ext_night(cam, t)
    S.moon(pn, 600, 140, 38)
    S.ground(pn, 560, (28, 34, 44))
    S.farmhouse(pn, 300, 600, .7, day=False)
    S.stone_wall(pn, -1200, 4000, 610, 34, (80, 84, 100))
    pn.PL([(-2000, 650), (6000, 650), (6000, 730), (-2000, 730)], (70, 66, 74), None)
    widow(pn.mirror(x, -1), x, 712, t, t * 1.8, 1, "sad", blink(t), cloak="off", hands="clutch")
    return post(img, cam, g["i"], t, [], [])


def sh_bed_awake(t, T, g):
    cam = bedroom_cam(lerp(1.6, 2.0, ease(t / T)), 400)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, .1)
    S.pillow(pn)
    widow_head(pn, 330, 440, 1, "stare", 1, 0, t, scarf=False)
    S.bed_covers(pn)
    return post(img, cam, g["i"], t, [], [(980, 320, -.6, 60, 420, (24, 30, 48))])


def morning_yard(cam, t, scraps, people_x=None):
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.sky(pn, cam, "dawn", t)
    S.ground(pn, 560, (110, 140, 90))
    S.church_ext(pn, 1500, 560, 1.0, 0, day=True)
    S.stone_wall(pn, 700, 2300, 620, 30)
    S.graves(pn, 760, 2300, 690, 3, scraps=scraps, t=t)
    if people_x is not None:
        cols = [(150, 70, 44), (66, 98, 150), (120, 56, 40), (40, 46, 70)]
        for k, dx in enumerate((0, 90, 170, 260)):
            px = people_x - dx
            if k % 2:
                widow(pn, px, 800, t, None if t > 2.0 else t * 2 + k, 1, "scared" if t > 2.2 else "calm", blink(t, k),
                      cloak="off", hands="down")
            else:
                man(pn, px, 800, t, None if t > 2.0 else t * 2 + k, 1, "scared" if t > 2.2 else "calm", blink(t, k),
                    hat="brim", coat=cols[k], arm="point" if (t > 2.2 and k == 0) else None)
    return img


def sh_morning_people(t, T, g):
    cam = Cam(1200, 480, .85)
    img = morning_yard(cam, t, 1.0, people_x=lerp(500, 900, ease(t / 2.0)))
    return post(img, cam, g["i"], t, [(2400, 200, 500, (60, 44, 20))], [], mood="day", vignette=.7)


def sh_scrap_close(t, T, g):
    cam = Cam(1060, 690, 3.0)
    img = morning_yard(cam, t, 1.0)
    return post(img, cam, g["i"], t, [], [], mood="day", vignette=.8)


def sh_yard_rise(t, T, g):
    k = ease(t / T)
    cam = Cam(1500, lerp(700, 470, k), lerp(1.6, .62, k))
    img = morning_yard(cam, t, 1.0)
    return post(img, cam, g["i"], t, [(2400, 200, 500, (60, 44, 20))], [], mood="day", vignette=.7)


def sh_book_close(t, T, g):
    cam = Cam(640, 400, 1.05)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.book(pn, t, 1 - ease((t - .8) / .7))
    return post(img, cam, g["i"], t, [(1040, 360, 330, (80, 52, 18))], [], mood="day")


def sh_churches(t, T, g):
    cam = Cam(660, 400, 1.0)
    img, pn = ext_night(cam, t)
    S.churches_row(pn, t, t / T * 5.5)
    lights = [(x, 470, 80, (60 * ease(t / T * 5.5 - i), 40 * ease(t / T * 5.5 - i), 12)) for i, x in
              enumerate((180, 430, 680, 930, 1160))]
    return post(img, cam, g["i"], t, lights, [], snow=1.0)


def sh_xmas_window(t, T, g):
    cam = Cam(980, 330, lerp(2.0, 2.4, ease(t / T)))
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, 0.0, clock=False)
    # outside through the window: snow, and the church with lit windows
    pn.R(890, 230, 1070, 410, (16, 20, 40), None)
    S.church_ext(pn, 1010, 360, .16, glow=.95)
    for k in range(30):
        sx = 890 + (k * 37 + t * 8) % 180
        sy = 230 + (k * 53 + t * 30) % 180
        pn.E(sx, sy, 1.6, 1.6, (230, 234, 244), None)
    pn.LN([(980, 220), (980, 420)], (40, 30, 26), 8)
    pn.LN([(880, 320), (1080, 320)], (40, 30, 26), 8)
    return post(img, cam, g["i"], t, [(1010, 340, 60, (60, 40, 12))], [])


def sh_clock(t, T, g):
    cam = Cam(1560, 330, 2.3)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, .1, clock=False)
    S.wall_clock(pn, 1560, 300, t, 1.0, hands=(11.95, .98 + .005 * min(t, 2)))
    fade = 1 - ease((t - T + 1.2) / 1.2)
    return post(img, cam, g["i"], t, [], [], fade=fade)


def sh_end(t, T, g):
    img = Image.new("RGB", (W, H), (8, 8, 12))
    a = ease(t / .8) * (1 - ease((t - T + .8) / .8))
    img = text_img(img, "THE BLACK BOOK TALES", 270, 80, alpha=a, spacing=6)
    img = text_img(img, "DARK LEGENDS, ANIMATED", 380, 30, (226, 182, 92), alpha=a * .9, spacing=3)
    return img


# ============================================ the timeline ===================================================
# beat: (name, voice line or None, lead s, tail s, [(anchor, shot fn, extra ctx)], sfx list)
# anchor = sentence index in the line (0 = beat start) or ("t", seconds) for silent beats.
BEATS = [
    ("open", "N00", 1.2, .6, [(0, sh_ext_church_push), (1, sh_int_backs), (2, sh_known_face), (3, sh_whisper_tease), (4, sh_book_open)]),
    ("title", None, 0, 4.2, [(0, sh_title)]),
    ("farm", "N01", .8, .6, [(0, sh_farm_wide), (1, sh_farm_widow), (2, sh_day_road), (3, sh_churchyard_fog),
                             (5, sh_priest_book)]),
    ("wake", "N02", 1.0, .3, [(0, sh_bed_wake), (1, sh_bed_window), (2, sh_bed_close)]),
    ("overslept", "W01", .15, .5, [(0, sh_bed_situp)]),
    ("dress", "N03", .4, .6, [(0, sh_dress, {"phase": 0}), (1, sh_dress, {"phase": 1}), (2, lambda t, T, g: sh_dress(t, T, g, True), {"phase": 2})]),
    ("road", "N04", .5, .3, [(0, sh_road_hurry), (1, sh_road_empty)]),
    ("where", "W02", .2, .4, [(0, sh_road_stop)]),
    ("late", "N05", .2, .6, [(0, sh_church_approach)]),
    ("inside", "N06", 1.4, .4, [(0, sh_door_open), (1, sh_full_wide), (2, sh_pulpit), (3, sh_sheepish), (5, sh_aisle)]),
    ("faces", "N07", .2, .6, [(0, sh_aisle_look, {"x0": 1100}), (1, sh_pan_faces), (2, sh_known_face), (3, sh_widow_scared),
                              (4, sh_husband_seated)]),
    ("whisper", "H01", 1.6, .9, [(0, sh_husband_comes), (1, sh_whisper_two), (2, sh_whisper_her), (4, sh_whisper_him)]),
    ("door", "N08", .6, .8, [(0, sh_walk_out), (1, sh_snatch), (2, sh_night_sky), (4, sh_road_home), (5, sh_bed_awake)]),
    ("morning", "N09", 1.6, 1.0, [(0, sh_morning_people), (1, sh_scrap_close), (2, sh_yard_rise)]),
    ("ending", "N10", .8, 2.2, [(0, sh_book_close), (1, sh_churches), (4, sh_xmas_window), (5, sh_clock)]),
    ("end", None, 0, 5.0, [(0, sh_end)]),
]
# sound effects: (beat, seconds after beat start, file, gain dB)
SFX = [
    ("open", 0.0, "M:M07_church_tone", -20, "loop:open"),
    ("open", 9.5, "Y:Y20_low_hit", -6, None),
    ("open", 15.4, "M:M11_book_close", -12, None),
    ("title", 0.2, "M:M10_bell", -10, None),
    ("farm", 0.0, "M:M04_hens", -20, "until:7.5"),
    ("farm", 17.0, "Y:Y01_wind_pines_loop", -18, "until:23.5"),
    ("wake", 0.0, "M:M03_clock", -20, "loop:wake"),
    ("overslept", 0.0, "M:M08_blanket", -8, None),
    ("dress", 0.0, "M:M03_clock", -24, "loop:dress"),
    ("road", 0.0, "M:M05_steps_gravel", -12, "loop:road"),
    ("road", 0.0, "Y:Y01_wind_pines_loop", -22, "loop:road"),
    ("where", 0.0, "Y:Y01_wind_pines_loop", -22, "loop:where"),
    ("late", 0.0, "M:M05_steps_gravel", -12, "loop:late"),
    ("inside", 0.0, "M:M01_door_creak", -8, None),
    ("inside", 0.0, "M:M07_church_tone", -18, "loop:inside"),
    ("inside", 9.5, "M:M06_steps_church", -14, "until:14"),
    ("faces", 0.0, "M:M06_steps_church", -16, "until:3"),
    ("faces", 0.0, "M:M07_church_tone", -18, "loop:faces"),
    ("faces", 6.0, "Y:Y20_low_hit", -8, None),
    ("whisper", 0.0, "M:M07_church_tone", -20, "loop:whisper"),
    ("door", 0.0, "M:M06_steps_church", -14, "until:3.6"),
    ("door", 4.1, "M:M02_cloak_snatch", -4, None),
    ("door", 4.05, "Y:Y18_whoosh", -8, None),
    ("door", 9.0, "Y:Y01_wind_pines_loop", -20, "until:16"),
    ("morning", 0.0, "M:M09_birds", -18, "loop:morning"),
    ("morning", 0.3, "M:M10_bell", -14, None),
    ("ending", 0.6, "M:M11_book_close", -10, None),
    ("ending", 17.5, "M:M03_clock", -16, "loop:ending"),
]


# music cues: (start beat, file, gain dB, fade in s, fade out s, last beat it runs through)
MUSIC = [
    ("open", "C1_open", -13, .5, 1.5, "title"),
    ("farm", "C2_farm", -15, 1.0, 2.0, "farm"),
    ("wake", "C3_night", -14, 1.5, 1.5, "late"),
    ("inside", "C4_church", -12, 1.5, 3.0, "door"),
    ("ending", "C5_ending", -13, 1.0, 3.0, "end"),
]


def plan():
    out, t = [], 0.0
    for name, line, lead, tail, shots, *_ in [(*b,) for b in BEATS]:
        if line:
            sents, D = LT.timing(line)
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
    p.stdin.close(); p.wait()
    return out, f1 - f0


def mix_audio(outdir, total):
    SR = 44100
    N = int(total * SR) + SR
    voice, bed = np.zeros(N, np.float32), np.zeros(N, np.float32)

    def load(path):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                             capture_output=True, check=True).stdout
        return np.frombuffer(raw, np.float32).copy()

    shots, _ = plan()
    beat_start = {}
    for s in shots:
        beat_start.setdefault(s["beat"], (s["bt"], s["lead"], s["line"]))
    lengths = {}
    starts = sorted(beat_start.items(), key=lambda kv: kv[1][0])
    for k, (b, v) in enumerate(starts):
        lengths[b] = (starts[k + 1][1][0] if k + 1 < len(starts) else total) - v[0]
    for b, (bt, lead, line) in beat_start.items():
        if line:
            a = load(os.path.join(VO, line + ".mp3"))
            i = int((bt + lead) * SR)
            voice[i:i + len(a)] += a[:N - i]
    for b, off, f, gain, mode in SFX:
        lib, base = f.split(":")
        path = os.path.join(SFX_Y if lib == "Y" else SFX_M, base + ".mp3")
        if not os.path.isfile(path):
            print("missing sfx", path); continue
        a = load(path)
        a = a / (np.abs(a).max() or 1)
        st = beat_start[b][0] + off
        if mode and mode.startswith("loop:"):
            L = lengths[mode[5:]] - off
        elif mode and mode.startswith("until:"):
            L = float(mode[6:]) - off
        else:
            L = len(a) / SR
        n = int(L * SR)
        seg = np.tile(a, n // len(a) + 1)[:n] if mode else a[:n]
        fl = min(int(.4 * SR), len(seg) // 3)
        if mode and fl:
            seg[:fl] *= np.linspace(0, 1, fl); seg[-fl:] *= np.linspace(1, 0, fl)
        i = int(st * SR)
        bed[i:i + len(seg)] += seg[:N - i] * 10 ** (gain / 20)
    # music: five Higgsfield cues per chapter (MUSIC); a quiet procedural drone only under the morning
    MUS = os.path.join(os.path.dirname(VO), "music_v001")
    music = np.zeros(N, np.float32)
    for b, f, gain, fin, fout, until in MUSIC:
        a = load(os.path.join(MUS, f + ".mp3"))
        a = a / (np.abs(a).max() or 1)
        st = beat_start[b][0]
        en = beat_start[until][0] + (lengths[until] if until in lengths else 0)
        n = int((en - st) * SR)
        if n > len(a):      # loop with a 2 s crossfade
            xf = 2 * SR
            out = a.copy()
            while len(out) < n:
                ramp = np.linspace(0, 1, xf)
                out[-xf:] = out[-xf:] * (1 - ramp) + a[:xf] * ramp
                out = np.concatenate([out, a[xf:]])
            a = out
        seg = a[:n].copy()
        fi, fo = int(fin * SR), int(fout * SR)
        seg[:fi] *= np.linspace(0, 1, fi)
        seg[-fo:] *= np.linspace(1, 0, fo)
        i = int(st * SR)
        music[i:i + len(seg)] += seg[:N - i] * 10 ** (gain / 20)
    tt = np.arange(N) / SR
    pad = np.zeros(N, np.float32)
    for f0, amp in ((55.0, .5), (82.4, .35), (130.8, .22), (164.8, .12)):
        pad += amp * np.sin(2 * np.pi * f0 * tt + .3 * np.sin(2 * np.pi * .07 * tt))
    pad = pad / np.abs(pad).max() * 10 ** (-30 / 20)
    m0, m1 = beat_start["morning"][0], beat_start["ending"][0]
    gate = np.zeros(N, np.float32)
    gate[int(m0 * SR):int(m1 * SR)] = 1
    gate = np.convolve(gate, np.ones(SR) / SR, mode="same")
    pad = pad * gate + music
    win = int(.05 * SR)
    env = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, mode="same"))
    speech = np.convolve((env > 10 ** (-40 / 20)).astype(np.float32), np.ones(int(.3 * SR)) / int(.3 * SR), mode="same")
    duck = 1 - speech * (1 - 10 ** (-8 / 20))
    mixd = voice / (np.abs(voice).max() or 1) * .89 + (bed + pad) * duck
    mixd = mixd[:int(total * SR)]
    raw = os.path.join(outdir, "_mix.f32")
    mixd.astype(np.float32).tofile(raw)
    wav = os.path.join(outdir, "MM_mix_v001.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw, "-af",
                    "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", str(SR), "-ac", "2", wav], check=True)
    os.remove(raw)
    return wav


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "plan":
        shots, total = plan()
        for s in shots:
            print(f'{s["t0"]:7.2f}-{s["t1"]:7.2f} ({s["t1"] - s["t0"]:5.2f})  {s["beat"]:9s} {s["fn"].__name__}')
        print(f"total {total:.1f} s, {len(shots)} shots")
    elif cmd == "stills":
        outdir = sys.argv[2]
        os.makedirs(outdir, exist_ok=True)
        want = set(sys.argv[3:])
        shots, _ = plan()
        for k, s in enumerate(shots):
            if want and s["beat"] not in want:
                continue
            for frac in (.15, .7):
                gt = s["t0"] + (s["t1"] - s["t0"]) * frac
                frame_at(s, gt, int(gt * FPS)).save(os.path.join(outdir, f"{k:02d}_{s['beat']}_{s['fn'].__name__}_{frac}.png"))
    elif cmd == "remix":
        outdir = sys.argv[2]
        _, total = plan()
        wav = mix_audio(outdir, total)
        final = os.path.join(outdir, sys.argv[3])
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(outdir, "_silent.mp4"), "-i", wav, "-map", "0:v",
                        "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", final], check=True)
        print("WROTE", final)
    elif cmd == "render":
        outdir = sys.argv[2]
        jobs = int(sys.argv[3]) if len(sys.argv) > 3 else 4
        os.makedirs(outdir, exist_ok=True)
        names = [b[0] for b in BEATS]
        with ProcessPoolExecutor(jobs) as ex:
            parts = list(ex.map(render_beat, [(n, outdir) for n in names]))
        lst = os.path.join(outdir, "_list.txt")
        open(lst, "w").write("".join(f"file '{p}'\n" for p, _ in parts))
        silent = os.path.join(outdir, "_silent.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", silent], check=True)
        _, total = plan()
        wav = mix_audio(outdir, total)
        final = os.path.join(outdir, "MM_film_v001.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                        "-c:a", "aac", "-b:a", "192k", "-shortest", final], check=True)
        print("WROTE", final, f"{total:.1f}s")
