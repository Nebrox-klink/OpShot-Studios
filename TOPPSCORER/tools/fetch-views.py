#!/usr/bin/env python3
"""Henter Wikipedia-visninger (siste 60 dager) per spiller -> server/views.json.
Brukes som mål på hvor kjent en spiller er (kjent = vanlig svar = færre poeng)."""
import json, os, time, urllib.error, urllib.parse, urllib.request

UA = "ToppscorerBuild/1.0 (football quiz data)"
players = json.load(open("server/players.json"))
names = sorted({n for v in players.values() for n in v})
OUT = "server/views.json"
views = json.load(open(OUT)) if os.path.exists(OUT) else {}
todo = [n for n in names if n not in views]
print(len(names), "navn,", len(todo), "igjen", flush=True)
for i in range(0, len(todo), 50):
    batch = todo[i:i + 50]
    base = {"action": "query", "prop": "pageviews", "pvipdays": "60", "redirects": "1", "titles": "|".join(batch), "format": "json"}
    cont, pages, norm = {}, {}, []
    while True:
        d = None
        for attempt in range(40):
            try:
                req = urllib.request.Request("https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode({**base, **cont}), headers={"User-Agent": UA})
                d = json.load(urllib.request.urlopen(req, timeout=60)); break
            except urllib.error.HTTPError as e:
                w = int(e.headers.get('Retry-After', '30') or 30) + 5
                print('retry', e.code, w, flush=True); time.sleep(w)
            except Exception as e:
                print('retry', repr(e)[:80], flush=True); time.sleep(20)
        if d is None: raise SystemExit("feilet")
        qq0 = d.get("query", {})
        for k in ("normalized", "redirects"): norm += [(k, x) for x in qq0.get(k, [])]
        for pid, p in qq0.get("pages", {}).items():
            pages.setdefault(pid, {"title": p["title"], "pageviews": {}})["pageviews"].update(p.get("pageviews") or {})
        cont = d.get("continue")
        if not cont: break
        cont = {k: v for k, v in cont.items()}
    qq = {"pages": pages, "normalized": [x for k, x in norm if k == "normalized"], "redirects": [x for k, x in norm if k == "redirects"]}
    mp = {n: n for n in batch}
    for k in ("normalized", "redirects"):
        for x in qq[k]:
            for a, b in list(mp.items()):
                if b == x["from"]: mp[a] = x["to"]
    tot = {p["title"]: sum(v for v in (p.get("pageviews") or {}).values() if v) for p in qq.get("pages", {}).values()}
    for n in batch:
        views[n] = tot.get(mp[n], 0)
    if (i // 50) % 4 == 0:
        json.dump(views, open(OUT, "w"), ensure_ascii=False); print(i, flush=True)
    time.sleep(4)
json.dump(views, open(OUT, "w"), ensure_ascii=False)
print("ferdig", len(views))
