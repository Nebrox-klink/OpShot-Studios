"""THE MIDNIGHT MASS, widow-only slow-burn version (script v004 + the extra lines in voice_prompts_v003): film v006.

Usage:
  python3 -I mm_film3.py plan
  python3 -I mm_film3.py stills OUTDIR [beat ...]
  python3 -I mm_film3.py render OUTDIR [jobs]
"""
import math
import os
import subprocess
import sys

os.environ.setdefault("MM_VO", "voice_v003")
os.environ.setdefault("MM_PROMPTS", "voice_prompts_v003.json")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from PIL import Image  # noqa: E402

import mm_film as F  # noqa: E402
import mm_sets as S  # noqa: E402
from mm_lib import DRESS, Cam, Pen, ease, lerp, man, post, smooth, text_img, widow, widow_head  # noqa: E402

blink, canvas, ext_night, church_people = F.blink, F.canvas, F.ext_night, F.church_interior_people
OUT_NAME = "MM_film_v008.mp4"


def mute(fn):
    """Same shot, but the character's mouth stays shut (the narrator speaks over it)."""
    def w(t, T, g):
        g = dict(g)
        g["at"] = -1.0
        return fn(t, T, g)
    w.__name__ = fn.__name__ + "_mute"
    return w


def hold(fn, t_fixed):
    """Freeze a moving shot at one moment, with a slow push so the frame still breathes."""
    def w(t, T, g):
        return fn(t_fixed + t * .15, T, g)
    w.__name__ = fn.__name__ + "_hold"
    return w


# ============================================== new shots ===================================================
def parish_walkers(pn, t, x0, stop_at=None, k_scared=0.0):
    cols = [(150, 70, 44), (66, 98, 150), (120, 56, 40), (40, 46, 70), (96, 110, 70)]
    for k, dx in enumerate((0, 90, 170, 260, 350)):
        walking = stop_at is None or t < stop_at
        px = x0 - dx
        wk = t * 2 + k if walking else None
        expr = "scared" if k_scared > .5 else "calm"
        if k % 2:
            widow(pn, px, 800, t, wk, 1, expr, blink(t, k), cloak="off", hands="swing" if walking else "down")
        else:
            man(pn, px, 800, t, wk, 1, expr, blink(t, k), hat="brim" if k != 4 else "cap", coat=cols[k])


def sh_parish_road(t, T, g):
    """Cold open: Sunday morning, the families walk to church."""
    x = 300 + 120 * t
    cam = Cam(x + 80, 520, .95)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.sky(pn, cam, "dawn", t)
    S.ground(pn, 560, (110, 140, 90))
    S.church_ext(pn, 2000, 560, .8, 0, day=True)
    S.stone_wall(pn, -800, 4000, 620, 30)
    pn.PL([(-2000, 680), (6000, 680), (6000, 760), (-2000, 760)], (176, 160, 126), None)
    parish_walkers(pn, t, x)
    return post(img, cam, g["i"], t, [(2400, 200, 500, (60, 44, 20))], [], mood="day", vignette=.75)


def sh_farm_dawn(t, T, g):
    """'Everyone knew whose cloak it was': the little farm across the field, nobody in the yard."""
    cam = Cam(560, lerp(470, 450, ease(t / T)), lerp(1.2, 1.45, ease(t / T)))
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.sky(pn, cam, "dawn", t)
    S.ground(pn, 560, (110, 140, 90))
    S.farmhouse(pn, 380, 600, 1.0)
    S.stone_wall(pn, -400, 3000, 650, 30)
    return post(img, cam, g["i"], t, [], [], mood="day", vignette=1.0)


def sh_night_falls(t, T, g):
    """Back to the night before: the farm and the church under the moon."""
    k = ease(t / T)
    cam = Cam(lerp(1100, 900, k), 420, lerp(.75, .85, k))
    img, pn = ext_night(cam, t)
    S.moon(pn, 1600, 140, 40)
    S.ground(pn, 560, (26, 32, 42))
    S.farmhouse(pn, 380, 600, 1.0, day=False)
    S.church_ext(pn, 1900, 560, .55, 0)
    S.stone_wall(pn, -400, 3000, 640, 34, (80, 84, 100))
    fade = ease(t / 1.0)
    return post(img, cam, g["i"], t, [(1600, 140, 260, (30, 36, 60))], [], vignette=1.1, fade=fade)


def sh_yard_day(t, T, g):
    """'Her husband lay in that churchyard now.'"""
    cam = Cam(lerp(1150, 1250, ease(t / T)), 560, 1.7)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.sky(pn, cam, "day", t)
    S.ground(pn, 560, (120, 150, 92))
    S.church_ext(pn, 1500, 560, 1.0, 0, day=True)
    S.stone_wall(pn, 700, 2300, 620, 30)
    S.graves(pn, 760, 2300, 690, 3)
    return post(img, cam, g["i"], t, [], [], mood="day", vignette=.8)


def sh_window_dusk(t, T, g):
    """She looks out of her window at the churchyard in the evening."""
    cam = Cam(lerp(900, 960, ease(t / T)), 340, 2.0)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, 0.0, clock=False)
    pn.R(890, 230, 1070, 410, (60, 64, 96), None)
    pn.R(890, 330, 1070, 410, (40, 50, 50), None)
    S.church_ext(pn, 1010, 360, .16, glow=0)
    for gx in range(905, 1065, 22):
        pn.R(gx - 2, 372, gx + 2, 384, (70, 74, 90), None)
    pn.LN([(980, 220), (980, 420)], (40, 30, 26), 8)
    pn.LN([(880, 320), (1080, 320)], (40, 30, 26), 8)
    pn.PL(smooth([(770, 560), (776, 470), (800, 432), (840, 432), (866, 470), (872, 560)]), DRESS)
    widow_head(pn, 820, 380, 1, "sad", blink(t), 0, t)
    return post(img, cam, g["i"], t, [(980, 320, 200, (30, 30, 50))], [])


def sh_empty_seat(t, T, g):
    """Every Sunday: her pew, and across the floor his empty seat."""
    cam = Cam(lerp(1500, 1560, ease(t / T)), 520, 1.7)
    img, pn = S.church_int(cam, t)
    S.pulpit(pn)
    for p in S.PEWS:
        S.pew_back(pn, p)
    widow(pn, 1430, 760, t, None, 1, "sad", blink(t), cloak="on", hands="clutch")
    S.pew_back(pn, 1300, 640, 420)
    return F.int_post(img, cam, g["i"], t)


def sh_farm_night(t, T, g):
    k = ease(t / T)
    cam = Cam(560, 470, lerp(1.0, 1.35, k))
    img, pn = ext_night(cam, t)
    S.moon(pn, 1000, 150, 36)
    S.ground(pn, 560, (26, 32, 42))
    S.farmhouse(pn, 380, 600, 1.0, day=False)
    S.stone_wall(pn, -400, 3000, 650, 34, (80, 84, 100))
    return post(img, cam, g["i"], t, [(1000, 150, 240, (30, 36, 60))], [], vignette=1.2)


def sh_clock_tick(t, T, g):
    """The wall clock shows a little before midnight. She does not look at it."""
    cam = Cam(1560, 330, lerp(2.2, 2.6, ease(t / T)))
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, .6, clock=False)
    sec = int(t)
    S.wall_clock(pn, 1560, 300, t, 1.0, hands=(11.93, .93 + .0008 * sec))
    return post(img, cam, g["i"], t, [(980, 320, 300, (40, 50, 74))], [])


def sh_leave_house(t, T, g):
    """She pulls the door shut and goes out into the 'morning' (the viewer can see it is night)."""
    x = 560 + 140 * max(0.0, t - .6)
    cam = Cam(700 + 60 * t, 480, 1.25)
    img, pn = ext_night(cam, t)
    S.moon(pn, 1200, 140, 38)
    S.ground(pn, 560, (28, 34, 44))
    S.farmhouse(pn, 380, 600, 1.0, day=False)
    S.stone_wall(pn, -400, 3000, 650, 34, (80, 84, 100))
    widow(pn, x, 712, t, t * 2.6 if t > .6 else None, 1, "calm", blink(t), cloak="on", hands="swing" if t > .6 else "push")
    return post(img, cam, g["i"], t, [(1200, 140, 260, (30, 36, 60))], [])


def churchyard_night(cam, t, wx, walk, expr="uneasy", look=1.0):
    img, pn = ext_night(cam, t)
    S.moon(pn, 400, 130, 40)
    S.ground(pn, 560, (24, 30, 42))
    S.church_ext(pn, 2050, 560, 1.0, glow=.9 + .08 * math.sin(t * 4))
    S.graves(pn, 700, 1900, 640, 2, day=False)
    widow(pn, wx, 790, t, walk, look, expr, blink(t), cloak="on", hands="swing" if walk is not None else "clutch")
    S.graves(pn, 760, 1900, 860, 1, day=False)      # a row of graves in front of her
    lights = [(2050 + wx2, 560 - 150, 120, (70, 46, 14)) for wx2 in (-120, 0, 120, 240)]
    return img, lights


def sh_yard_walk(t, T, g):
    x = 700 + 130 * t
    cam = Cam(x + 200, 560, 1.15)
    img, lights = churchyard_night(cam, t, x, t * 2.4)
    return post(img, cam, g["i"], t, lights, [], vignette=1.2)


def sh_yard_close(t, T, g):
    x = 1240 + 70 * t
    cam = Cam(x + 40, 610, 2.4)
    img, lights = churchyard_night(cam, t, x, t * 2.0, expr="scared")
    return post(img, cam, g["i"], t, lights, [], vignette=1.3)


def sh_door_ext(t, T, g):
    """She stands outside the church door. Light in the windows, but not a sound."""
    k = ease(t / T)
    cam = Cam(lerp(1750, 1720, k), 470, lerp(1.4, 1.7, k))
    img, pn = ext_night(cam, t)
    S.ground(pn, 600, (24, 30, 42))
    S.church_ext(pn, 2050, 600, 1.0, glow=.9 + .08 * math.sin(t * 4))
    x = lerp(1560, 1700, ease(t / 1.6))
    widow(pn, x, 700, t, t * 2 if t < 1.6 else None, 1, "uneasy", blink(t), cloak="on", hands="push" if t > 2.0 else "clutch")
    lights = [(2050 + wx2, 600 - 150, 120, (70, 46, 14)) for wx2 in (-120, 0, 120, 240)] + [(1785, 560, 90, (40, 26, 8))]
    return post(img, cam, g["i"], t, lights, [], vignette=1.2)


def sh_candle(t, T, g):
    cam = Cam(2600, 400, lerp(2.4, 2.8, ease(t / T)))
    img, pn = S.church_int(cam, t)
    return F.int_post(img, cam, g["i"], t)


def sh_her_pew(t, T, g):
    """Moves with the narration (line N15): she arrives and sits (0-2.6 s), her hands shake (3.4-5.7),
    she shuts her eyes (5.7-10.1), then on 'But she does' her eyes open wide and the camera drifts to his seat."""
    at = g.get("at", t)
    sit = ease((at - 1.7) / .9)
    arrive = ease((at + .4) / 1.9)
    wx = lerp(1300, 1430, arrive)
    gy = lerp(700, 760, sit)
    hands_k = ease((at - 3.3) / .6) * (1 - ease((at - 5.6) / .6))
    turn = ease((at - 10.0) / 1.2)
    zc = lerp(2.2, 3.0, ease(at / 3.2)) + .6 * hands_k
    cx = lerp(1440, 1460, hands_k) + 300 * turn
    cy = lerp(510, 560, hands_k) - 20 * turn
    jit = 2.2 * hands_k
    cam = Cam(cx + jit * math.sin(t * 31), cy + jit * math.cos(t * 27), zc - .5 * turn)
    img, pn = S.church_int(cam, t)
    S.pulpit(pn)
    F.church_interior_people(pn, t, lit_all=.25, husband_lit=.45 * turn)
    if 5.7 < at < 10.1:
        expr, bl = "shut", 1.0
    else:
        expr, bl = "scared", blink(t)
    walking = at < 1.6
    nx, ny = widow(pn, wx, gy, t, t * 2 if walking else None, 1, expr, bl, cloak="on", hands="clutch",
                   shake=.6 + 1.6 * hands_k)
    if hands_k > 0:          # the hands tremble in her lap
        for k, hxo in enumerate((-8, 12)):
            j = 3.5 * hands_k * math.sin(t * 47 + k * 2.1)
            pn.E(nx + 3 + hxo + j, ny + 30 + .6 * j, 10, 9, (238, 214, 180))
    S.pew_back(pn, 1300, 640, 420)
    return F.int_post(img, cam, g["i"], t)


def watch_people(pn, t, wx, k=1.0, lit=.4, husband_lit=.7, delay=.35, dur=1.1):
    """The seated dead; k>0 turns their heads one by one to follow the widow at world x = wx."""
    for j, s in enumerate(S.SEATED):
        target = max(-1.6, min(1.0, (wx - s["x"]) / 100.0))
        kj = ease((k * (len(S.SEATED) * delay + dur) - (len(S.SEATED) - 1 - j) * delay) / dur) if k < 1 else 1.0
        look = lerp(1.0, target, kj)
        li = max(lit, husband_lit) if j == S.HUSBAND else lit
        from mm_lib import seated as _seated
        _seated(pn, s["x"], 520, t, li, s["hat"], 1.0, True, look=look)
    for p in S.PEWS:
        S.pew_back(pn, p)


def walk_back(t, T, g, x0, x1, z=1.1, close=False, turned=0.0):
    x = lerp(x0, x1, t / T)
    cam = Cam(x - (40 if close else 160), 470 if close else 420, z)
    img, pn = S.church_int(cam, t)
    S.pulpit(pn)
    watch_people(pn, t, x, turned, lit=.36)
    widow(pn.mirror(x, -1), x, 700, t, t * 1.5, 1, "scared", blink(t), cloak="on", hands="clutch", shake=.6)
    return F.int_post(img, cam, g["i"], t)


def sh_walk_away(t, T, g):
    return walk_back(t, T, g, g.get("x0", 1400), g.get("x1", 1050), g.get("z", 1.1), g.get("close", False), g.get("turned", 0.0))


def sh_watching(t, T, g):
    """The dead in their pews as she goes. With turn=1 their heads turn, one after another, toward the door (left)."""
    cam = Cam(lerp(1900, 1300, ease(t / T)), 470, 1.9)
    img, pn = S.church_int(cam, t)
    watch_people(pn, t, 300, ease(t / max(T * .8, .1)) if g.get("turn") else 0.0, lit=.55, husband_lit=.85, delay=.28, dur=.9)
    return F.int_post(img, cam, g["i"], t)


def sh_at_door(t, T, g):
    """At the door she lays the cloak loose over her shoulders, hand on the door."""
    x = 360
    cam = Cam(300, 470, lerp(1.9, 2.3, ease(t / T)))
    img, pn = S.church_int(cam, t, door_open=ease((t - g.get("open_at", 99)) / 1.2))
    watch_people(pn, t, x, 1.0, lit=.34)
    loose = ease((t - .5) / 1.0)
    widow(pn.mirror(x, -1), x, 700, t, None, 1, "scared", blink(t), cloak="loose" if loose > .5 else "on",
          hands="push" if t > g.get("open_at", 99) else "clutch", shake=.5)
    return F.int_post(img, cam, g["i"], t)


def sh_threshold_snatch(t, T, g):
    """Outside the door. Silence. She steps out, slowly, and at ts the cloak is torn back into the dark."""
    ts = g.get("ts", 2.0)
    cam = Cam(300, 470, 1.6)
    img, pn = ext_night(cam, t)
    S.ground(pn, 600, (28, 34, 44))
    pn.R(120, 250, 480, 600, (150, 156, 176), None)
    arc = [(300 - 90 * math.cos(math.pi * k / 16), 380 - 80 * math.sin(math.pi * k / 16)) for k in range(17)]
    pn.PL([(210, 600)] + arc + [(390, 600)], (8, 8, 14))
    x = lerp(250, 330, ease(t / ts)) if t < ts else lerp(330, 430, ease((t - ts) / 1.2))
    k = ease((t - ts) / .45)
    widow(pn, x, 700, t, t * 1.2, 1, "scared" if t < ts else "shut", blink(t) if t < ts else 1,
          cloak="snatch" if t > ts else "loose", cloak_k=k, hands="clutch")
    return post(img, cam, g["i"], t, [], [], vignette=1.3)


def sh_black(t, T, g):
    return Image.new("RGB", (F.W, F.H), (0, 0, 0))


def sh_title(t, T, g):
    cam = Cam(1220, 330, 1.6)
    img, pn = S.church_int(cam, t)
    out = F.int_post(img, cam, g["i"], t, fade=.5)
    a = ease(t / .8) * (1 - ease((t - T + .6) / .6))
    out = text_img(out, "THE MIDNIGHT MASS", 270, 96, alpha=a, spacing=4)
    out = text_img(out, "A NORWEGIAN LEGEND", 400, 28, (200, 210, 230), alpha=a * .9, spacing=3)
    return out



# ---------------------------------------------- the hurry (producer note 4 Dec: she must look rushed) ----------
def sh_situp_hurry(t, T, g):
    """She shoots up in bed, throws off the covers and looks round in a panic (narrator speaks; mouth shut)."""
    at = g.get("at", t)
    cam = Cam(450 + 6 * math.sin(t * 9) * ease((at - 6) / .5), 420, 1.6)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, 1.0)
    k = ease(t / .3)
    hx, hy = lerp(330, 400, k), lerp(440, 330, k)
    pn.PL(smooth([(hx - 34, hy + 44), (hx + 30, hy + 44), (hx + 46, hy + 70), (470, 490), (350, 490), (hx - 44, hy + 70)]), (226, 222, 210))
    S.pillow(pn)
    # quick darting looks: window, clock side, window ... faster as she realises she is late
    rate = 2.2 if at < 6 else 3.6
    look = 1.0 if math.sin(at * rate * math.pi) > 0 else -1.0
    expr = "stare" if at < 5.9 else "scared"
    from mm_lib import widow_head as _wh
    _wh(pn, hx + 3 * math.sin(t * 40) * ease((at - 11.9) / .3), hy, look, expr, blink(t), 0, t, scarf=False)
    S.bed_covers(pn, k)
    return post(img, cam, g["i"], t, [(980, 320, 300, (50, 60, 84))], [])


def sh_dress_hurry(t, T, g):
    """Line N05, sentences 0-4: she rushes about the room; dress and shawl on in jump-cuts, the cloak swung on fast,
    then she hurries for the door."""
    at = g.get("at", t)
    cuts = [(-1, 640, 1.35, "night"), (1.7, 1060, 1.7, "church"), (3.4, 860, 2.0, "church"), (4.5, 760, 1.5, "church")]
    c = [cc for cc in cuts if at >= cc[0]][-1]
    cam = Cam(c[1] + 30 * math.sin(t * 2.5), 470, c[2])
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, 1.0)
    outfit = "church" if c[3] == "church" else "night"
    if at < 1.7:                       # from the bed to the chest, fast
        x = lerp(560, 1160, ease((at + .4) / 1.9))
        walk, look, q = t * 4.2, 1, pn
    elif at < 3.4:                     # at the chest, turning back and forth
        x = 1120 + 20 * math.sin(at * 9)
        walk, look, q = None, 1 if math.sin(at * 7) > 0 else -1, pn
    elif at < 4.5:                     # shawl on, darting across
        x = lerp(1000, 760, ease((at - 3.4) / 1.0))
        walk, look, q = t * 4.4, 1, pn.mirror(x, -1)
    else:                              # cloak swung on fast, then off toward the door (right)
        x = 760 + 420 * ease((at - 5.1) / 4.6)
        walk = t * 4.4 if at > 5.1 else None
        look, q = 1, pn
    cloak = "off"
    ck = 0.0
    if at >= 4.5:
        cloak, ck = "drop", ease((at - 4.6) / .35)
    widow(q, x, 720, t, walk, look, "uneasy", blink(t), cloak=cloak, cloak_k=ck, hands="none" if walk is None else "swing",
          outfit=outfit, speed=1.4)
    return post(img, cam, g["i"], t, [(980, 320, 300, (50, 60, 84))], [(980, 320, -.6, 80, 460, (40, 50, 74))])


def sh_past_clock(t, T, g):
    """'She did not look at it.' She hurries past the clock, eyes front."""
    x = 1250 + 330 * t
    cam = Cam(1600, 430, 1.5)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, .6, clock=False)
    S.wall_clock(pn, 1560, 300, t, 1.0, hands=(11.93, .935))
    widow(pn, x, 720, t, t * 4.6, 1, "uneasy", blink(t), cloak="on", hands="swing", speed=1.4)
    return post(img, cam, g["i"], t, [(980, 320, 300, (40, 50, 74))], [])


def sh_room_rush(t, T, g):
    """'She did not stop to wonder why the light looked so cold': she crosses the cold-lit room in a rush."""
    x = 300 + 360 * t
    cam = Cam(900, 450, 1.25)
    img, pn = canvas()
    pn = Pen(pn, cam)
    S.bedroom(pn, t, 1.0)
    widow(pn, x, 720, t, t * 4.6, 1, "uneasy", blink(t), cloak="on", hands="swing", speed=1.4)
    return post(img, cam, g["i"], t, [(980, 320, 340, (60, 74, 110))], [(980, 320, -.6, 90, 520, (50, 64, 96))])


def sh_leave_hurry(t, T, g):
    """She pulls the door shut behind her and hurries off."""
    x = 560 + 300 * max(0.0, t - .35)
    cam = Cam(700 + 140 * t, 480, 1.25)
    img, pn = ext_night(cam, t)
    S.moon(pn, 1200, 140, 38)
    S.ground(pn, 560, (28, 34, 44))
    S.farmhouse(pn, 380, 600, 1.0, day=False)
    S.stone_wall(pn, -400, 3000, 650, 34, (80, 84, 100))
    widow(pn, x, 712, t, t * 4.0 if t > .35 else None, 1, "uneasy", blink(t), cloak="on",
          hands="swing" if t > .35 else "push", speed=1.4)
    return post(img, cam, g["i"], t, [(1200, 140, 260, (30, 36, 60))], [])


# ============================================== the timeline ================================================
BEATS = [
    ("open", "N00", 1.5, 2.5, [(0, sh_parish_road), (3, F.sh_morning_people), (5, F.sh_scrap_close), (6, F.sh_yard_rise),
                               (7, sh_farm_dawn), (8, sh_night_falls)]),
    ("title", None, 0, 6.0, [(0, sh_title)]),
    ("farm", "N01", .8, .6, [(0, F.sh_farm_wide), (2, F.sh_farm_widow), (3, sh_yard_day), (4, sh_window_dusk),
                             (5, sh_empty_seat)]),
    ("belief", "N02", .5, 2.5, [(0, F.sh_churchyard_fog), (3, F.sh_ext_church_push), (4, sh_farm_night)]),
    ("wake", "N03", 2.5, .5, [(0, F.sh_bed_wake), (6, F.sh_bed_window)]),
    ("situp", "N04", .3, .2, [(0, F.sh_bed_close), (1, sh_situp_hurry)]),
    ("overslept", "W01", .15, .6, [(0, F.sh_bed_situp)]),
    ("dress", "N05", .4, .3, [(0, sh_dress_hurry), (5, sh_clock_tick), (6, sh_past_clock)]),
    ("cold", "N06", .3, .6, [(0, sh_room_rush), (1, sh_farm_night), (5, sh_leave_hurry)]),
    ("road", "N07", .4, .3, [(0, F.sh_road_hurry), (1, F.sh_road_empty)]),
    ("where", "W02", .2, .5, [(0, F.sh_road_stop)]),
    ("faster", "N08", .3, .8, [(0, F.sh_road_hurry), (2, F.sh_church_approach), (4, F.sh_ext_church_push)]),
    ("yard", "N09", .5, 2.5, [(0, sh_yard_walk), (3, sh_yard_close)]),
    ("inside", "N10", 2.0, 3.0, [(0, sh_door_ext), (5, F.sh_door_open), (6, F.sh_full_wide), (9, F.sh_pulpit)]),
    ("aisle", "N11", .3, .5, [(0, F.sh_aisle), (1, F.sh_pan_faces), (4, sh_candle)]),
    ("priest", "N12", .3, .8, [(0, F.sh_pulpit), (2, F.sh_sheepish)]),
    ("faces", "N13", .3, 3.0, [(0, F.sh_aisle_look, {"x0": 1000}), (2, F.sh_pan_faces), (6, F.sh_known_face),
                               (8, F.sh_widow_scared), (9, F.sh_known_face)]),
    ("dead", "N14", .3, 2.8, [(0, F.sh_pan_faces)]),
    ("pew", "N15", .4, 2.4, [(0, sh_her_pew), (6, F.sh_husband_seated)]),
    ("comes", "N16", .4, .3, [(0, F.sh_husband_comes), (4, F.sh_whisper_two)]),
    ("whisper", "H01", .6, 3.5, [(0, F.sh_whisper_two), (2, F.sh_whisper_her), (4, F.sh_whisper_him)]),
    ("stand", "N17", .6, .4, [(0, F.sh_whisper_her), (1, sh_walk_away, {"x0": 1430, "x1": 1300})]),
    ("aisleback", "N18", 1.5, 2.8, [(0, sh_walk_away, {"x0": 1300, "x1": 1120}), (2, sh_watching),
                                   (4, sh_walk_away, {"x0": 1050, "x1": 950, "z": 2.4, "close": True}),
                                   (5, sh_watching, {"turn": True}),
                                   (8, sh_walk_away, {"x0": 900, "x1": 560, "turned": 1.0})]),
    ("door", "N19", .4, 1.0, [(0, sh_at_door), (3, sh_at_door, {"open_at": 0.2})]),
    ("snatch", "N20", 3.6, 1.0, [(0, sh_threshold_snatch, {"ts": 3.35}), (1, F.sh_night_sky)]),
    ("home", "N21", .8, 2.0, [(0, F.sh_night_sky), (4, F.sh_road_home), (5, F.sh_bed_awake)]),
    ("morning", "N22", 1.6, 1.2, [(0, F.sh_morning_people), (1, F.sh_scrap_close), (3, F.sh_yard_rise)]),
    ("question", "N23", .8, 3.2, [(0, F.sh_scrap_close), (1, F.sh_ext_church_push)]),
    ("ending", "N24", .8, 4.0, [(0, F.sh_churches), (4, F.sh_xmas_window), (5, F.sh_clock)]),
    ("end", None, 0, 15.0, [(0, F.sh_end)]),
]
SFX = [
    ("open", 0.0, "M:M09_birds", -24, "loop:open"),
    ("open", 0.0, "M:M05_steps_gravel", -20, "until:18.2"),
    ("open", 11.2, "M:M10_bell", -14, None),
    ("open", 20.0, "Y:Y20_low_hit", -10, None),
    ("title", 0.2, "M:M10_bell", -12, None),
    ("farm", 0.0, "M:M04_hens", -22, "until:9"),
    ("belief", 0.0, "Y:Y01_wind_pines_loop", -20, "loop:belief"),
    ("wake", 0.0, "M:M03_clock", -20, "loop:wake"),
    ("situp", 0.0, "M:M03_clock", -22, "loop:situp"),
    ("overslept", 0.0, "M:M08_blanket", -8, None),
    ("dress", 0.0, "M:M03_clock", -22, "loop:dress"),
    ("cold", 0.0, "Y:Y01_wind_pines_loop", -26, "loop:cold"),
    ("cold", 13.7, "M:M01_door_creak", -12, None),
    ("road", 0.0, "M:M05_steps_gravel", -12, "loop:road"),
    ("road", 0.0, "Y:Y01_wind_pines_loop", -24, "loop:road"),
    ("where", 0.0, "Y:Y01_wind_pines_loop", -24, "loop:where"),
    ("faster", 0.0, "M:M05_steps_gravel", -11, "until:11.5"),
    ("faster", 0.0, "Y:Y01_wind_pines_loop", -24, "loop:faster"),
    ("yard", 0.0, "M:M05_steps_gravel", -14, "until:12"),
    ("yard", 0.0, "Y:Y01_wind_pines_loop", -24, "loop:yard"),
    ("inside", 9.8, "M:M01_door_creak", -8, None),
    ("inside", 10.0, "M:M07_church_tone", -18, "loop:inside"),
    ("inside", 12.9, "Y:Y20_low_hit", -12, None),
    ("aisle", 0.0, "M:M06_steps_church", -16, "until:6.5"),
    ("aisle", 0.0, "M:M07_church_tone", -18, "loop:aisle"),
    ("priest", 0.0, "M:M07_church_tone", -18, "loop:priest"),
    ("faces", 0.0, "M:M07_church_tone", -17, "loop:faces"),
    ("faces", 22.7, "Y:Y20_low_hit", -8, None),
    ("dead", 0.0, "M:M07_church_tone", -16, "loop:dead"),
    ("pew", 0.0, "M:M07_church_tone", -17, "loop:pew"),
    ("pew", 15.2, "Y:Y20_low_hit", -10, None),
    ("comes", 0.0, "M:M06_steps_church", -12, "until:8"),
    ("comes", 0.0, "M:M07_church_tone", -18, "loop:comes"),
    ("whisper", 0.0, "M:M07_church_tone", -20, "loop:whisper"),
    ("stand", 0.0, "M:M07_church_tone", -20, "loop:stand"),
    ("aisleback", 0.0, "M:M06_steps_church", -15, "loop:aisleback"),
    ("aisleback", 0.0, "M:M07_church_tone", -20, "loop:aisleback"),
    ("door", 0.0, "M:M07_church_tone", -22, "loop:door"),
    ("door", 8.3, "M:M01_door_creak", -10, None),
    ("snatch", 3.3, "M:M02_cloak_snatch", -3, None),
    ("snatch", 3.25, "Y:Y18_whoosh", -6, None),
    ("snatch", 4.8, "Y:Y01_wind_pines_loop", -22, "loop:snatch"),
    ("home", 0.0, "Y:Y01_wind_pines_loop", -22, "until:11"),
    ("home", 11.0, "M:M03_clock", -24, "loop:home"),
    ("morning", 0.0, "M:M09_birds", -18, "loop:morning"),
    ("morning", 0.3, "M:M10_bell", -14, None),
    ("question", 0.0, "M:M09_birds", -24, "until:3"),
    ("ending", 16.0, "M:M03_clock", -16, "loop:ending"),
]
# music drops out from the moment she stands up (stand) until she is outside and the night air is back (home)
MUSIC = [
    ("open", "C1_open", -14, 1.0, 1.5, "title"),
    ("farm", "C2_farm", -16, 1.0, 2.0, "farm"),
    ("belief", "C3_night", -15, 1.5, 2.0, "yard"),
    ("inside", "C4_church", -14, 3.0, 3.0, "whisper"),
    ("home", "C3_night", -17, 2.0, 2.0, "home"),
    ("ending", "C5_ending", -13, 1.0, 3.0, "end"),
]

F.BEATS, F.SFX, F.MUSIC = BEATS, SFX, MUSIC
F.sh_end.__globals__["text_img"] = text_img


def render_beat3(args):
    import mm_film3  # noqa: F401  (re-import in the worker so F.BEATS etc. are this version)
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
            parts = list(ex.map(render_beat3, [(n, outdir) for n in names]))
        lst = os.path.join(outdir, "_list.txt")
        open(lst, "w").write("".join(f"file '{p}'\n" for p, _ in parts))
        silent = os.path.join(outdir, "_silent.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", silent], check=True)
        _, total = F.plan()
        wav = F.mix_audio(outdir, total)
        final = os.path.join(outdir, OUT_NAME)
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
