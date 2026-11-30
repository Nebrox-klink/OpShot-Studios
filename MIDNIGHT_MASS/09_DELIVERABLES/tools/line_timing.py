"""Sentence timing inside each voice line (pause-based, as in YUBA narration_timing.py)."""
import json
import os
import re
import subprocess

VO = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../07_AUDIO", os.environ.get("MM_VO", "voice_v001")))
PROMPTS = {p["id"]: p["text"] for p in json.load(open(os.path.join(VO, os.environ.get("MM_PROMPTS", "voice_prompts_v001.json"))))}


def clean(t):
    return re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]", " ", t)).strip()


def sentences(t):
    return [p for p in re.split(r'(?:(?<=[.?!])|(?<=\.\.\.))\s+', clean(t)) if p]


def dur(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                                capture_output=True, text=True).stdout)


def silences(path):
    out = subprocess.run(["ffmpeg", "-nostdin", "-i", path, "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    D = dur(path)
    return list(zip(st, en + [D] * (len(st) - len(en)))), D


def timing(lid):
    path = os.path.join(VO, lid + ".mp3")
    sil, D = silences(path)
    sents = sentences(PROMPTS[lid])
    v0 = sil[0][1] if sil and sil[0][0] < .05 else 0.0
    v1 = sil[-1][0] if sil and sil[-1][1] >= D - .05 else D
    gaps = [(a, b) for a, b in sil if a > v0 + .1 and b < v1 - .1]
    n = len(sents) - 1
    if n <= 0:
        return [(sents[0], v0, v1)], D
    lens = [len(s) for s in sents]
    exp, c = [], 0
    for L in lens[:-1]:
        c += L
        exp.append(v0 + (v1 - v0) * c / sum(lens))
    span = max(v1 - v0, 1)
    G = len(gaps)
    if G < n:
        # not enough pauses: fall back to character proportions
        b = [v0] + exp + [v1]
        return [(sents[i], b[i], b[i + 1]) for i in range(len(sents))], D
    INF = 1e9
    cost = [[INF] * G for _ in range(n)]
    back = [[-1] * G for _ in range(n)]
    for i in range(n):
        for j in range(G):
            a, b = gaps[j]
            loc = abs((a + b) / 2 - exp[i]) / span * 10 - 4 * (b - a)
            if i == 0:
                cost[i][j] = loc
            else:
                k = min(range(j), key=lambda q: cost[i - 1][q], default=None)
                if k is not None and cost[i - 1][k] < INF:
                    cost[i][j], back[i][j] = cost[i - 1][k] + loc, k
    j = min(range(G), key=lambda q: cost[n - 1][q])
    picks = []
    for i in range(n - 1, -1, -1):
        picks.append(j); j = back[i][j]
    picks.reverse()
    bounds = [v0] + [x for p in picks for x in gaps[p]] + [v1]
    return [(sents[i], bounds[2 * i], bounds[2 * i + 1]) for i in range(len(sents))], D


if __name__ == "__main__":
    for lid in PROMPTS:
        ts, D = timing(lid)
        print(f"== {lid} ({D:.2f}s)")
        for s, a, b in ts:
            print(f"   {a:6.2f}-{b:6.2f}  {s[:70]}")
