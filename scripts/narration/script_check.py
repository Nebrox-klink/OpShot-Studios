"""Check a narration script (Markdown, the format of DEVIL_IN_THE_STRAIT/01_SCRIPT/DS_script_v001.md) before voicing.

Script format (as used in this repo):
  ### <time> · <scene title>             a scene; "### TITLE: ..." is a title card, not a scene
  **N (N00):** first sentence  ...       a voice line: speaker code, line id, then text. The text runs on over the
  next sentence                          following lines until a blank line.
  ✍ marks dramatised text and *(...)* is a production note; neither is spoken.

Checks (errors make `check` exit 1; warnings are printed only):
  format   every line has a known speaker and a unique id; with --base, the same ids in the same order, each with
           the same voice and scene, so the animation beats, line files and captions keyed on line ids still map.
  facts    no line loses a name, place or number it had in --base; no name or number appears that is in none of the
           allowed texts (--base and every --allow file: the source transcription, the fact ledger).
  tts      no delivery tag outside the whitelist and none with a whisper word (narration_rules.json); the lines,
           chunked by tts_prep, pass its lint without tts_prep having to drop any [pause] or ellipsis.
  style    no cliche or parody phrase, at most one hearsay marker per line (script_style.json); flat phrasings
           are warnings with a suggestion.
  length   the total spoken word count stays within the allowed change from --base; big per-line changes warn.
  captions every sentence fits one cue or can be split at a comma, colon, semicolon, dash or
           ellipsis into parts that do.

Limitation: a new name is only caught when it is capitalised somewhere other than at the start of a sentence.

Usage:
  python3 script_check.py check NEW.md [--base OLD.md] [--allow FILE ...]
  python3 script_check.py lines NEW.md LINES.json      # the lines file tts_prep.py build takes
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tts_prep as TP

HERE = os.path.dirname(os.path.abspath(__file__))
SPEAKERS = {"N": "narrator", "DEVIL": "devil", "GIRL": "girl", "WIDOW": "widow", "HUSBAND": "husband"}
LINE_RE = re.compile(r"^\*\*([A-Z]+) \(([A-Z]\d{2})\):\*\*\s*(.*)$")
HEAD_RE = re.compile(r"^###\s+(?:[\d:]+\s*·\s*)?(.+?)\s*$")
NOTE_RE = re.compile(r"\*\([^)]*\)\*")
WORD_RE = re.compile(r"[A-Za-zÆØÅæøåÉé][A-Za-zÆØÅæøåÉé'’-]*|\d[\d,.]*\d|\d")


def load_style(path=None):
    return TP.read_json(path or os.path.join(HERE, "script_style.json"))


def scene_slug(title):
    head = title.split(":")[0].strip().lower()
    return re.sub(r"[^a-z0-9]+", "_", head).strip("_")


def parse(md):
    """[{id, speaker, voice, scene, raw}] in script order. raw keeps tags, ✍ and notes, lines joined by newlines."""
    out, cur, scene = [], None, None
    for row in md.splitlines():
        s = row.rstrip()
        h = HEAD_RE.match(s)
        if h:
            cur = None
            if not h.group(1).upper().startswith("TITLE"):
                scene = scene_slug(h.group(1))
            continue
        m = LINE_RE.match(s)
        if m:
            cur = {"id": m.group(2), "speaker": m.group(1), "voice": SPEAKERS.get(m.group(1), m.group(1).lower()),
                   "scene": scene, "raw": m.group(3).strip()}
            out.append(cur)
        elif not s.strip() or s.startswith(("---", "## ", "*(")):
            cur = None
        elif cur is not None:
            cur["raw"] += "\n" + s.strip()
    return out


def tts_text(raw):
    """What goes to tts_prep: no ✍, no production notes, one paragraph."""
    return re.sub(r"\s+", " ", NOTE_RE.sub(" ", raw).replace("✍", " ")).strip()


def spoken(raw):
    """What the listener hears and the captions show: tts_text without tags."""
    return re.sub(r"\s+", " ", TP.TAG_RE.sub(" ", tts_text(raw))).strip()


def to_lines(parsed):
    return [{"id": p["id"], "voice": p["voice"], "scene": p["scene"], "text": tts_text(p["raw"])} for p in parsed]


def words(text):
    return [w for w in WORD_RE.findall(text) if re.search(r"[A-Za-zÆØÅæøå\d]", w)]


def _sentence_initial(text):
    """Positions of words that start a sentence (start of text, or after . ! ? : ... )."""
    starts = {0}
    for m in re.finditer(r"[.!?:…]\s+|^\s*", text):
        starts.add(m.end())
    return starts


def proper_nouns(texts, style):
    """Capitalised words seen at least once away from the start of a sentence."""
    skip, found = set(style["facts"]["not_entities"]), set()
    for t in texts:
        starts = _sentence_initial(t)
        for m in WORD_RE.finditer(t):
            w = m.group(0)
            if w[0].isupper() and m.start() not in starts and w not in skip:
                found.add(w)
    return found


def entities(text, proper, style):
    nums = set(style["facts"]["number_words"])
    out = set()
    for w in WORD_RE.findall(text):
        if w in proper or w[0].isdigit() or w.lower() in nums:
            out.add(w.lower() if w.lower() in nums else w)
    return out


def _in_corpus(ent, corpus):
    return re.search(r"(?<![\wæøåÆØÅ])" + re.escape(ent) + r"(?![\wæøåÆØÅ])", corpus, re.IGNORECASE if ent.islower()
                     else 0) is not None


def check(md, base_md=None, allow_texts=(), rules=None, style=None):
    rules, style = rules or TP.load_rules(), style or load_style()
    errs, warns = [], []
    new = parse(md)
    base = parse(base_md) if base_md else None

    # format
    ids = [p["id"] for p in new]
    if not new:
        errs.append("format: no voice lines found")
    for d in sorted({i for i in ids if ids.count(i) > 1}):
        errs.append(f"format: line id {d} appears more than once")
    for p in new:
        if p["speaker"] not in SPEAKERS:
            errs.append(f"format: {p['id']} has unknown speaker code {p['speaker']}")
        if not spoken(p["raw"]):
            errs.append(f"format: {p['id']} has no spoken text")
    if base is not None:
        bmap = {p["id"]: p for p in base}
        if ids != [p["id"] for p in base]:
            errs.append(f"format: line ids/order differ from base: {ids} vs {[p['id'] for p in base]}")
        for p in new:
            b = bmap.get(p["id"])
            if b and (b["voice"], b["scene"]) != (p["voice"], p["scene"]):
                errs.append(f"format: {p['id']} moved from {b['voice']}/{b['scene']} to {p['voice']}/{p['scene']}")

    # facts
    corpus = "\n".join(list(allow_texts) + ([base_md] if base_md else []))
    proper = proper_nouns([spoken(p["raw"]) for p in new] + ([spoken(p["raw"]) for p in base] if base else [])
                          + list(allow_texts), style)
    for p in new:
        for e in sorted(entities(spoken(p["raw"]), proper, style)):
            if not _in_corpus(e, corpus):
                errs.append(f"facts: {p['id']} brings in '{e}', which is in none of the allowed texts")
    if base is not None:
        for p in new:
            b = {q["id"]: q for q in base}.get(p["id"])
            if b:
                lost = entities(spoken(b["raw"]), proper, style) - entities(spoken(p["raw"]), proper, style)
                for e in sorted(lost):
                    errs.append(f"facts: {p['id']} lost '{e}' (it was in the base version of this line)")

    # tts: tags as written in the script
    for p in new:
        vclass = TP.voice_class(p["voice"])
        allowed = set(rules["tags"]["allowed"][vclass])
        for tag in TP.TAG_RE.findall(p["raw"]):
            if TP._has_banned(tag, rules):
                errs.append(f"tts: {p['id']} has whisper/hush tag [{tag}]")
            for part in (x.strip().lower() for x in tag.split(",")):
                if part and part not in allowed and rules["pauses"]["rename"].get(part) != "pause":
                    errs.append(f"tts: {p['id']} tag part '{part}' is not on the {vclass} whitelist")
        for pat in rules["stage_directions"]["patterns"]:
            for m in re.finditer(pat, NOTE_RE.sub(" ", p["raw"])):
                errs.append(f"tts: {p['id']} has a stage direction {m.group(0)!r} (write notes as *(...)*)")
    # tts: chunked as it will be voiced
    doc = TP.build(to_lines(new), rules)
    for cid, problems in TP.lint(doc, rules).items():
        errs += [f"tts: chunk {cid}: {x}" for x in problems]
    for c in doc["chunks"]:
        ch = c["chunk_changes"]
        if ch["removed_pauses"] or ch["replaced_ellipses"]:
            errs.append(f"tts: chunk {c['chunk']} ({'+'.join(c['lines'])}) has too many pauses/ellipses for its "
                        f"length: tts_prep would drop {ch['removed_pauses']} [pause] and {ch['replaced_ellipses']} "
                        f"ellipses; cut them in the script")

    # style
    for p in new:
        t = spoken(p["raw"])
        for c in style["cliches"]:
            m = re.search(c, t, re.IGNORECASE)
            if m:
                errs.append(f"style: {p['id']} uses cliche '{m.group(0)}'")
        n = sum(len(re.findall(r"\b" + re.escape(h) + r"\b", t.lower())) for h in style["hearsay_markers"])
        if n > style["max_hearsay_per_line"]:
            errs.append(f"style: {p['id']} has {n} hearsay markers (max {style['max_hearsay_per_line']})")
        for fp in style["flat_patterns"]["patterns"]:
            m = re.search(fp["re"], t)
            if m:
                warns.append(f"style: {p['id']} '{m.group(0)}' is flat; consider "
                             f"'{fp['suggest'].format(m.group(0).split(' ', 1)[-1])}'")

    # length
    L = style["length"]
    if base is not None:
        bw = {p["id"]: len(words(spoken(p["raw"]))) for p in base}
        nw = {p["id"]: len(words(spoken(p["raw"]))) for p in new}
        tb, tn = sum(bw.values()), sum(nw.values())
        change = (tn - tb) / tb if tb else 0.0
        msg = f"length: {tb} -> {tn} words ({change:+.1%}, about {(tn - tb) / L['words_per_s']:+.0f} s of voice)"
        (errs if abs(change) > L["total_change_max"] else warns).append(msg)
        for i, n in nw.items():
            if i in bw and bw[i] and abs(n - bw[i]) / bw[i] > L["line_change_max"]:
                warns.append(f"length: {i} {bw[i]} -> {n} words; re-time its beat")

    # captions
    C = style["captions"]
    for c in doc["chunks"]:
        for i in c["lines"]:
            # keep a mid-sentence ellipsis (tts_prep.sentences drops it) as a marker: it is a split point
            marked = re.sub(r"(?:\.\s*){3,}(?=\s*[a-zæøå])|…(?=\s*[a-zæøå])", "\u22ef ",
                            TP.TAG_RE.sub(" ", c["line_texts"][i]))
            for s in TP.sentences(marked):
                s = re.sub(r"\s+", " ", s.replace("\u22ef", "...")).strip()
                if len(s) <= C["max_cue_chars"]:
                    continue
                parts = [x for x in re.split(r"(?<=[,;:—–…])\s+|(?<=\.\.\.)\s+(?=[a-zæøå])|\s+-\s+", s) if x]
                if max(len(x) for x in parts) > C["max_cue_chars"]:
                    errs.append(f"captions: {i} sentence of {len(s)} chars has no split point for an "
                                f"{C['max_cue_chars']}-char cue: {s[:60]}...")
                elif len(words(s)) / L["words_per_s"] > C["max_cue_s"]:
                    warns.append(f"captions: {i} sentence runs about {len(words(s)) / L['words_per_s']:.1f} s; it "
                                 f"will be split into several cues")
    return {"errors": errs, "warnings": warns, "lines": to_lines(new), "chunks": doc}


def _read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def main(argv):
    if len(argv) >= 3 and argv[1] == "lines":
        TP.write_json(argv[3], to_lines(parse(_read(argv[2]))))
        print("wrote", argv[3])
        return 0
    if len(argv) < 3 or argv[1] != "check":
        print(__doc__)
        return 2
    args, base, allow, k = argv[3:], None, [], 0
    while k < len(args):
        if args[k] == "--base":
            base, k = _read(args[k + 1]), k + 2
        elif args[k] == "--allow":
            k += 1
            while k < len(args) and not args[k].startswith("--"):
                allow.append(_read(args[k]))
                k += 1
        else:
            print("unknown argument", args[k])
            return 2
    r = check(_read(argv[2]), base, allow)
    for w in r["warnings"]:
        print("WARN ", w)
    for e in r["errors"]:
        print("ERROR", e)
    verdict = "FAIL" if r["errors"] else "pass"
    print("script check:", verdict, f"({len(r['errors'])} errors, {len(r['warnings'])} warnings)")
    return 1 if r["errors"] else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
