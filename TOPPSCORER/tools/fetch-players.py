#!/usr/bin/env python3
"""Henter spillerlister fra Wikipedia-kategorier og lagrer server/players.json.
Kjøres for hånd ved behov: python3 tools/fetch-players.py"""
import json, re, time, urllib.parse, urllib.request

UA = "ToppscorerBuild/1.0 (football quiz data)"
CATS = {
    "chelsea": "Chelsea F.C. players",
    "real": "Real Madrid CF players",
    "liverpool": "Liverpool F.C. players",
    "united": "Manchester United F.C. players",
    "barca": "FC Barcelona players",
    "arsenal": "Arsenal F.C. players",
    "bayern": "FC Bayern Munich footballers",
    "juventus": "Juventus FC players",
    "milan": "AC Milan players",
    "city": "Manchester City F.C. players",
    "spurs": "Tottenham Hotspur F.C. players",
    "psg": "Paris Saint-Germain FC players",
    "rosenborg": "Rosenborg BK players",
    "ajax": "AFC Ajax players",
    "norway": "Norway men's international footballers",
    "norway_abroad_en": "Norwegian expatriate men's footballers",
    "pl": "Premier League players",
}

def members(cat):
    out, cont = [], None
    while True:
        q = {"action": "query", "list": "categorymembers", "cmtitle": "Category:" + cat, "cmlimit": "500", "cmtype": "page", "format": "json"}
        if cont: q["cmcontinue"] = cont
        req = urllib.request.Request("https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode(q), headers={"User-Agent": UA})
        d = None
        for attempt in range(8):
            try:
                d = json.load(urllib.request.urlopen(req, timeout=60)); break
            except urllib.error.HTTPError as e:
                if e.code != 429: raise
                time.sleep(int(e.headers.get("Retry-After", "10")) + 2 * attempt)
        if d is None: raise SystemExit("Wikipedia svarer ikke (for mange forespørsler)")
        out += [m["title"] for m in d["query"]["categorymembers"]]
        cont = d.get("continue", {}).get("cmcontinue")
        if not cont: break
        time.sleep(1.5)
    return out

def clean(t):
    t = re.sub(r"\s*\(.*?\)\s*$", "", t).strip()
    return t

import os
CACHE = "tools/.cache.json"
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
raw = {}
for k, v in CATS.items():
    if v not in cache or not cache[v]:
        cache[v] = members(v); json.dump(cache, open(CACHE, "w")); time.sleep(4)
    raw[k] = cache[v]; print(k, len(raw[k]), flush=True)
names = {k: sorted({clean(t) for t in v if not t.startswith(("List of", "Category:"))}) for k, v in raw.items()}
res = {k: v for k, v in names.items() if k not in ("norway_abroad_en", "pl")}
res["norway_pl"] = sorted(set(names["norway_abroad_en"]) & set(names["pl"]))
res["barca_chelsea"] = sorted(set(names["barca"]) & set(names["chelsea"]))
res["barca_real"] = sorted(set(names["barca"]) & set(names["real"]))
json.dump(res, open("server/players.json", "w"), ensure_ascii=False, indent=0)
for k, v in res.items(): print(k, len(v))
