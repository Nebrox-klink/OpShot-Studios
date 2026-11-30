"""Subtitles for THE MIDNIGHT MASS (separate .srt, never burned in): one cue per sentence, from the voice timing."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import line_timing as LT  # noqa: E402
import mm_film as F  # noqa: E402


def ts(x):
    h, r = divmod(x, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"


shots, total = F.plan()
seen, cues = set(), []
for s in shots:
    if not s["line"] or s["beat"] in seen:
        continue
    seen.add(s["beat"])
    sents, _ = LT.timing(s["line"])
    who = {"W": "WIDOW: ", "H": "HUSBAND: "}.get(s["line"][0], "")
    for k, (txt, a, b) in enumerate(sents):
        st = s["bt"] + s["lead"] + a
        en = s["bt"] + s["lead"] + b + .25
        cues.append((st, en, (who if k == 0 else "") + txt))
out = sys.argv[1]
with open(out, "w") as f:
    for i, (a, b, txt) in enumerate(cues, 1):
        f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{txt}\n\n")
print(len(cues), "cues ->", out)
