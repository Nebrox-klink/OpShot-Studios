# Tenata-logoen som ren vektor: skrevet T, en løs spiral (hvile) som går over i en pulslinje (aktivitet), og ordmerket TENATA.
# Bokstavene hentes som konturer fra skrifter med SIL Open Font License, som tillater bruk i logoer.
import math, sys, glob, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
# Skriftene hentes med: npm pack @fontsource/courgette @fontsource/montserrat, og pakkes ut i mappen FONTS peker på.
H = os.environ.get('FONTS', '.') + '/'
def font(name, w=400): return TTFont(glob.glob(H + f'fontsource-{name}-[0-9]*/package/files/{name}-latin-{w}-normal.woff2')[0])

def text_path(f, text, x, base, size, track=0):
    gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm; s = size / upm
    pen = SVGPathPen(gs); cx = x
    for ch in text:
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(pen, (s, 0, 0, -s, cx, base)))
        cx += gs[g].width * s + track
    return pen.getCommands(), cx - track
def text_bounds(f, text, size, track=0):
    gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm; s = size / upm
    bp = BoundsPen(gs); cx = 0
    for ch in text:
        g = cmap[ord(ch)]; gs[g].draw(TransformPen(bp, (s, 0, 0, s, cx, 0))); cx += gs[g].width * s + track
    return bp.bounds  # xmin, ymin, xmax, ymax (y opp)

def ribbon(pts, w0, w1):
    # Penselstrøk: en fylt bane som smalner fra w0 til w1 langs punktene.
    n = len(pts); L, R = [], []
    for i, (x, y) in enumerate(pts):
        a = pts[max(i - 1, 0)]; b = pts[min(i + 1, n - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1
        nx, ny = -dy / d, dx / d
        t = i / (n - 1); w = (w0 + (w1 - w0) * t) / 2 * (math.sin(math.pi * min(1, t * 6)) if t < 1 / 12 else 1)
        L.append((x + nx * w, y + ny * w)); R.append((x - nx * w, y - ny * w))
    P = L + R[::-1]
    return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in P) + 'Z'

def spiral(cx, cy, r0, r1, turns, squash, rot, start):
    pts = []; N = 400
    for i in range(N + 1):
        t = i / N; a = start + t * turns * 2 * math.pi; r = r0 + (r1 - r0) * t
        x, y = r * math.cos(a), r * squash * math.sin(a)
        c, s = math.cos(rot), math.sin(rot)
        pts.append((cx + x * c - y * s, cy + x * s + y * c))
    return pts

def logo(script, bg='#F9F5EB', ink='#2B2A2E', o1='#C2410C', o2='#E8590C', o3='#EE8A12', word=True, tile=False, letter='T', name=('TEN', 'ATA')):
    mont = font('montserrat', 800); sc = font(script)
    parts = []
    # Spiralen: én løs, avlang strek som vikler seg inn mot midten (hvile) og går over i pulsen (aktivitet).
    cx, cy = 572, 455; rot = math.radians(-12); squash = .58
    N = 420; turns = 1.6; end = math.radians(-62)
    pts = []
    for i in range(N + 1):
        t = i / N
        a = end - (1 - t) * turns * 2 * math.pi        # fra innerst (t=0) til ytterst (t=1), med klokka utover
        r = 30 + 160 * t ** 1.1
        x, y = r * math.cos(a), r * squash * math.sin(a)
        pts.append((cx + x * math.cos(rot) - y * math.sin(rot), cy + x * math.sin(rot) + y * math.cos(rot)))
    n = len(pts); L, R = [], []
    for i, (x, y) in enumerate(pts):
        p0 = pts[max(i - 1, 0)]; p1 = pts[min(i + 1, n - 1)]
        dx, dy = p1[0] - p0[0], p1[1] - p0[1]; d = math.hypot(dx, dy) or 1
        t = i / (n - 1); ww = (5 + 27 * math.sin(math.pi * min(t, .78) / 1.56)) / 2
        if t > .9: ww *= 1 - (t - .9) / .1 * .45
        L.append((x - dy / d * ww, y + dx / d * ww)); R.append((x + dy / d * ww, y - dx / d * ww))
    parts.append('<path d="M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in L + R[::-1]) + 'Z" fill="url(#g)"/>')
    # Pulsen fortsetter fra spiralens ytre ende: en myk bue, en topp og en liten dal.
    x, y = pts[-1]
    p = f'M{x:.1f} {y:.1f} H{x+22:.1f}'; x += 22
    p += f' C{x+4:.1f} {y-48:.1f} {x+34:.1f} {y-48:.1f} {x+38:.1f} {y:.1f}'
    x += 38
    p += f' L{x+22:.1f} {y-130:.1f} L{x+42:.1f} {y+40:.1f} L{x+56:.1f} {y:.1f}'
    x += 58
    p += f' Q{x+10:.1f} {y+22:.1f} {x+20:.1f} {y:.1f} H{x+66:.1f}'
    parts.append(f'<path d="{p}" fill="none" stroke="url(#g2)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>')
    # Skrevet A
    size = 430
    b = text_bounds(sc, letter, size)
    ax = 478 - b[2]; abase = 575
    d, _ = text_path(sc, letter, ax, abase, size)
    parts.append(f'<path d="{d}" fill="url(#g)"/>')
    sym = '<g transform="translate(-32 0)">' + ''.join(parts) + '</g>'; parts = [sym]
    if word:
        size = 150; tr = 6
        bb = text_bounds(mont, name[0] + name[1], size, tr); w = bb[2] - bb[0]
        x0 = 500 - w / 2 - bb[0]
        d1, x1 = text_path(mont, name[0], x0, 830, size, tr)
        d2, _ = text_path(mont, name[1], x1 + tr, 830, size, tr)
        parts.append(f'<path d="{d1}" fill="{ink}"/><path d="{d2}" fill="{o3}"/>')
    defs = f'''<defs><linearGradient id="g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="{o1}"/><stop offset="1" stop-color="{o2}"/></linearGradient>
<linearGradient id="g2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{o2}"/><stop offset="1" stop-color="{o3}"/></linearGradient></defs>'''
    rect = f'<rect width="1000" height="1000" rx="{220 if tile else 0}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">{defs}{rect}{"".join(parts)}</svg>'

if __name__ == '__main__':
    for s in sys.argv[1:]:
        open(f'tenata-{s}.svg', 'w').write(logo(s))
