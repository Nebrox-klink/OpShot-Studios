#!/usr/bin/env python3
"""Visninger per spiller via Wikimedia REST (siste 3 hele måneder) -> server/views.json."""
import json, os, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
UA = "ToppscorerBuild/1.0 (football quiz data)"
players = json.load(open("server/players.json"))
names = sorted({n for v in players.values() for n in v})
OUT = "server/views.json"
views = json.load(open(OUT)) if os.path.exists(OUT) else {}
todo = [n for n in names if n not in views]
print(len(names), len(todo), flush=True)
def get(n):
    time.sleep(0.4)
    t = urllib.parse.quote(n.replace(" ", "_"), safe="")
    u = f"https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/{t}/monthly/20260901/20261130"
    for a in range(6):
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=30))
            return n, sum(i["views"] for i in d["items"]) // 3 * 2  # ~60 dager
        except urllib.error.HTTPError as e:
            if e.code == 404: return n, 0
            time.sleep(20 + 20 * a)
        except Exception:
            time.sleep(3)
    return n, None
done = 0
with ThreadPoolExecutor(1) as ex:
    for n, v in ex.map(get, todo):
        if v is not None: views[n] = v
        done += 1
        if done % 100 == 0:
            json.dump(views, open(OUT, "w"), ensure_ascii=False); print(done, flush=True)
json.dump(views, open(OUT, "w"), ensure_ascii=False)
print("ferdig", len(views))
