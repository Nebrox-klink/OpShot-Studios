"""Text preparation for ElevenLabs eleven_v4 narration: clean each line, group lines into chunks, lint the result.

Input: a lines file, a JSON list of {"id", "voice", "text", "scene"} in film order ("voice" is "narrator" or a
character name; "scene" is any label, a new label starts a new chunk; optional "break_after": true forces a chunk end,
e.g. before a mid-roll ad).

Output (`build`): a chunks file, a JSON object with
  "rules":  the rules file it was built with,
  "chunks": [{"chunk", "voice", "voice_class", "scene", "lines": [ids], "text": the exact TTS prompt,
              "line_texts": {id: cleaned text}, "voice_settings"}],
  "report": what was changed per line (removed tags, stage directions, pauses, ellipses).

The chunk text is the only thing that may be sent to the TTS. `lint` fails (exit code 1) when a chunk text still
breaks a rule, so a generation can be gated on it.

Usage:
  python3 tts_prep.py build LINES.json CHUNKS.json [--rules narration_rules.json]
  python3 tts_prep.py lint CHUNKS.json [--rules narration_rules.json]
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_RULES = os.path.join(HERE, "narration_rules.json")

TAG_RE = re.compile(r"\[([^\[\]]*)\]")
ELLIPSIS_RE = re.compile(r"(?:\.\s*){3,}|…")
SENT_RE = re.compile(r"[^.!?…]+(?:[.!?…]+|$)")


def read_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def write_json(path, obj):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)


def load_rules(path=None):
    return read_json(path or DEFAULT_RULES)


def voice_class(voice):
    return "narrator" if voice == "narrator" else "character"


def _norm(s):
    return re.sub(r"\s+", " ", s.strip().lower())


def _has_banned(text, rules):
    t = _norm(text)
    return any(re.search(r"(?<![a-zæøå])" + re.escape(w) + r"(?![a-zæøå])", t) for w in rules["tags"]["banned_words"])


def _clean_tag(content, vclass, rules):
    """Return the tag to keep (normalised content) or None. Multi-part tags like [calm, polite] keep allowed parts."""
    rename = rules["pauses"]["rename"]
    allowed = set(rules["tags"]["allowed"][vclass])
    keep = []
    for part in [p.strip() for p in content.split(",") if p.strip()]:
        p = rename.get(_norm(part), _norm(part))
        if _has_banned(p, rules) or p not in allowed:
            continue
        keep.append(p)
    if "pause" in keep:          # a pause is its own tag
        return "pause"
    return ", ".join(keep) if keep else None


def clean_line(text, voice, rules):
    """Clean one line. Returns (text, report). Pause and ellipsis limits are applied per chunk, not here."""
    vclass = voice_class(voice)
    rep = {"removed_tags": [], "removed_directions": [], "kept_tags": []}
    t = text.replace("\u2026", "...")
    # markdown/script notes that never belong in TTS: ✍ marks
    t = t.replace("\u270d", " ")
    for pat in rules["stage_directions"]["patterns"]:
        for m in re.findall(pat, t):
            rep["removed_directions"].append(m)
        t = re.sub(pat, " ", t)

    def tag_sub(m):
        kept = _clean_tag(m.group(1), vclass, rules)
        if kept is None:
            rep["removed_tags"].append(m.group(0))
            return " "
        if _norm(m.group(1)) != kept:
            rep["removed_tags"].append(m.group(0) + " -> [" + kept + "]")
        rep["kept_tags"].append("[" + kept + "]")
        return " [" + kept + "] "

    t = TAG_RE.sub(tag_sub, t)
    # one paragraph: no line breaks inside a line
    t = re.sub(r"\s+", " ", t).strip()
    t = re.sub(r"\s+([,.;:!?])", r"\1", t)
    # collapse doubled tags
    t = re.sub(r"(\[pause\]\s*){2,}", "[pause] ", t).strip()
    return t, rep


def _limit_pauses(text, n_keep, rep):
    hits = [m.start() for m in re.finditer(r"\[pause\]", text)]
    drop = hits[:max(0, len(hits) - n_keep)]
    for pos in reversed(drop):
        text = text[:pos] + text[pos + len("[pause]"):]
        rep["removed_pauses"] += 1
    return re.sub(r"\s+", " ", text).strip()


def _limit_ellipses(text, n_keep, rep):
    ms = list(ELLIPSIS_RE.finditer(text))
    drop = ms[:max(0, len(ms) - n_keep)]
    for m in reversed(drop):
        after = text[m.end():].lstrip()
        nxt = re.sub(r"^\[[^\]]*\]\s*", "", after.lstrip("\u241e "))[:1]
        if not after:
            repl = "."
        elif nxt.islower():
            repl = ", "
        else:
            repl = ". "
        text = text[:m.start()].rstrip(" ,") + repl + after
        rep["replaced_ellipses"] += 1
    text = re.sub(r",\s*,", ",", text)
    text = re.sub(r"(?<!\.)\.\s+\.(?!\.)", ".", text)
    return re.sub(r"\s+", " ", text).strip()


def allowance(text, section):
    """How many pause tags / ellipses a chunk of this length may keep."""
    per = section.get("per_chars") or 10 ** 9
    return section["max_per_chunk"] * max(1, -(-len(TAG_RE.sub("", text)) // per))


def build(lines, rules):
    chunks, report, cur = [], {}, None
    maxc = rules["chunking"]["max_chars"]

    def close():
        if cur:
            chunks.append(cur)

    for ln in lines:
        txt, rep = clean_line(ln["text"], ln["voice"], rules)
        report[ln["id"]] = rep
        new = (cur is None or cur["voice"] != ln["voice"] or cur["scene"] != ln.get("scene")
               or cur.get("_break") or len(cur["text"]) + 1 + len(txt) > maxc)
        if new:
            close()
            cur = {"chunk": f"C{len(chunks) + 1:02d}", "voice": ln["voice"], "voice_class": voice_class(ln["voice"]),
                   "scene": ln.get("scene"), "lines": [], "text": "", "line_texts": {},
                   "voice_settings": rules["voice_settings"][voice_class(ln["voice"])]}
        cur["lines"].append(ln["id"])
        cur["line_texts"][ln["id"]] = txt
        cur["text"] = (cur["text"] + " " + txt).strip()
        cur["_break"] = bool(ln.get("break_after"))
    close()
    for c in chunks:
        c.pop("_break", None)
        crep = {"removed_pauses": 0, "replaced_ellipses": 0}
        # limits apply to the chunk; re-derive the line texts so they stay identical to the chunk text
        joined = "\u241e".join(c["line_texts"][i] for i in c["lines"])   # record separator survives the edits
        joined = _limit_pauses(joined, allowance(c["text"], rules["pauses"]), crep)
        joined = _limit_ellipses(joined, allowance(c["text"], rules["ellipses"]), crep)
        # a pause at the very start or end of a chunk does nothing useful: assembly adds the gap between chunks
        joined = re.sub(r"^\s*\[pause\]\s*", "", joined)
        joined = re.sub(r"\s*\[pause\]\s*$", "", joined)
        parts = [p.strip() for p in joined.split("\u241e")]
        c["line_texts"] = dict(zip(c["lines"], parts))
        c["text"] = " ".join(p for p in parts if p)
        c["chunk_changes"] = crep
    return {"chunks": chunks, "report": report}


def sentences(text):
    t = TAG_RE.sub(" ", text)
    # an ellipsis before a lower-case word is a pause inside the sentence, not its end
    t = re.sub(r"(?:\.\s*){3,}(?=\s*[a-zæøå])|…(?=\s*[a-zæøå])", " ", t)
    return [s.strip() for s in SENT_RE.findall(t) if s.strip(" .!?…")]


def lint_chunk(c, rules):
    """List of rule violations for one chunk (empty = passes)."""
    errs, t = [], c["text"]
    vclass = c.get("voice_class", voice_class(c["voice"]))
    allowed = set(rules["tags"]["allowed"][vclass])
    for m in TAG_RE.finditer(t):
        tag = _norm(m.group(1))
        if _has_banned(tag, rules):
            errs.append("banned tag " + m.group(0))
        elif any(p.strip() not in allowed for p in tag.split(",")):
            errs.append("tag not on the whitelist " + m.group(0))
    for pat in rules["stage_directions"]["patterns"]:
        if re.search(pat, t):
            errs.append("stage direction left in text: " + re.search(pat, t).group(0))
    if "\n" in t:
        errs.append("line break inside chunk")
    n_p, a_p = len(re.findall(r"\[pause\]", t)), allowance(t, rules["pauses"])
    if n_p > a_p:
        errs.append(f"{n_p} pause tags (max {a_p})")
    if re.match(r"\s*\[pause\]", t) or re.search(r"\[pause\]\s*$", t):
        errs.append("pause tag at chunk start or end")
    n_e, a_e = len(ELLIPSIS_RE.findall(t)), allowance(t, rules["ellipses"])
    if n_e > a_e:
        errs.append(f"{n_e} ellipses (max {a_e})")
    run, worst = 0, []
    for s in sentences(t):
        if len(s.split()) <= rules["fragments"]["max_words"]:
            run += 1
            if run > rules["fragments"]["max_run"]:
                worst.append(s)
        else:
            run = 0
    if worst:
        errs.append("fragment run (staccato): " + " | ".join(worst))
    if len(t) > rules["chunking"]["max_chars"]:
        errs.append(f"chunk longer than {rules['chunking']['max_chars']} chars")
    if " ".join(c["line_texts"][i] for i in c["lines"] if c["line_texts"][i]) != t:
        errs.append("line_texts do not add up to the chunk text (split would drift)")
    return errs


def lint(doc, rules):
    return {c["chunk"]: e for c in doc["chunks"] for e in [lint_chunk(c, rules)] if e}


def main(argv):
    rules_path = None
    if "--rules" in argv:
        i = argv.index("--rules")
        rules_path = argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    rules = load_rules(rules_path)
    cmd = argv[1] if len(argv) > 1 else ""
    if cmd == "build":
        lines = read_json(argv[2])
        doc = build(lines, rules)
        doc = {"rules": os.path.relpath(rules_path or DEFAULT_RULES, os.path.dirname(os.path.abspath(argv[3]))), **doc}
        write_json(argv[3], doc)
        bad = lint(doc, rules)
        for c in doc["chunks"]:
            print(f"{c['chunk']} {c['voice']:<9} {len(c['text']):5d} chars  {','.join(c['lines'])}"
                  + ("   FAIL: " + "; ".join(bad[c['chunk']]) if c["chunk"] in bad else ""))
        return 1 if bad else 0
    if cmd == "lint":
        bad = lint(read_json(argv[2]), rules)
        for k, v in bad.items():
            print(k, "FAIL:", "; ".join(v))
        print("lint:", "FAIL" if bad else "pass")
        return 1 if bad else 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
