"""Split chunk takes back into per-line files, and build a listen-through preview.

Chunks are voiced as whole scenes (see tts_prep.py) so the read flows; the film and subtitle tools still work per
line id (N00, E01, ...). This script cuts each chunk take at the line boundaries using the word timings ElevenLabs
returns with every generation (creative_get_flow_run_status -> "words": [{"text", "type", "start", "end"}]).

A cut lies in the middle of the natural pause between the last word of one line and the first word of the next, so
no audio is removed and nothing is padded: put the line files back to back and you get the chunk take back
(apart from the fades). No silenceremove is used anywhere.

Inputs, in AUDIO_DIR: <chunk>.mp3 and <chunk>.words.json (the "words" list) for every chunk in CHUNKS.json.
Outputs, in OUT_DIR: <line id>.mp3, line_manifest.json (per line: chunk, cut points, words and sentences with times
relative to the line file, and whether the line opens/closes its chunk), and preview.mp3 if --preview is given.

Usage: python3 split_chunks.py CHUNKS.json AUDIO_DIR OUT_DIR [--preview] [--rules narration_rules.json]
"""
import difflib
import itertools
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tts_prep as TP

OVERLAP_TOLERANCE_S = 0.2   # word end times from the API can overshoot slightly
WORD_RE = re.compile(r"[0-9a-zA-ZæøåÆØÅäöüÄÖÜéèÉ']+")


def norm_tokens(text):
    """Spoken words of a text, lower case, tags removed."""
    return [w.lower() for w in WORD_RE.findall(TP.TAG_RE.sub(" ", text))]


def spoken_words(words):
    """Timing entries that are real spoken words (drops audio-tag tokens such as '[pause]' or '[low,' 'close]')."""
    out, in_tag = [], False
    for w in words:
        if w.get("type", "word") != "word":
            continue
        t = w["text"]
        starts, ends = "[" in t, "]" in t
        if starts or in_tag:
            in_tag = not ends
            # keep any real word glued after the closing bracket, e.g. "]Then"
            rest = t.split("]", 1)[1] if ends else ""
            if not WORD_RE.search(rest):
                continue
            t = rest
        toks = [x.lower() for x in WORD_RE.findall(t)]
        for tok in toks:     # "1888," -> one token; "don't" stays one token
            out.append({"tok": tok, "start": w["start"], "end": w["end"]})
    return out


def line_boundaries(chunk, words, duration):
    """Cut times (seconds) between the lines of a chunk: len(lines)+1 values from 0 to duration."""
    ids = chunk["lines"]
    toks, owner = [], []
    for k, i in enumerate(ids):
        t = norm_tokens(chunk["line_texts"][i])
        toks += t
        owner += [k] * len(t)
    sw = spoken_words(words)
    sm = difflib.SequenceMatcher(a=toks, b=[w["tok"] for w in sw], autojunk=False)
    amap = {}
    for blk in sm.get_matching_blocks():
        for d in range(blk.size):
            amap[blk.a + d] = blk.b + d
    cuts = [0.0]
    for k in range(1, len(ids)):
        first_next = owner.index(k) if k in owner else None
        if first_next is None:
            raise ValueError(f"{chunk['chunk']}: line {ids[k]} has no words")
        # last matched word of the lines before, first matched word of this line
        prev = [amap[j] for j in range(first_next) if j in amap]
        nxt = [amap[j] for j in range(first_next, len(toks)) if j in amap and owner[j] == k]
        if not prev or not nxt:
            raise ValueError(f"{chunk['chunk']}: cannot align the start of line {ids[k]} with the word timings")
        a, b = sw[max(prev)]["end"], sw[min(nxt)]["start"]
        if b < a - OVERLAP_TOLERANCE_S:
            raise ValueError(f"{chunk['chunk']}: word timings overlap at line {ids[k]} ({a} > {b})")
        # ElevenLabs end times can run a few tens of ms past the true word end; never cut after the next word starts
        cuts.append(round(min((a + b) / 2, b), 3))
    cuts.append(round(duration, 3))
    if any(y <= x for x, y in itertools.pairwise(cuts)):
        raise ValueError(f"{chunk['chunk']}: cut points are not increasing: {cuts}")
    return cuts, sw


def duration(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                                capture_output=True, text=True, check=True).stdout)


def cut(src, dst, a, b, fade_ms):
    f = fade_ms / 1000
    length = b - a
    af = f"afade=t=in:d={f:.3f},afade=t=out:st={max(0, length - f):.3f}:d={f:.3f}"
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{length:.3f}", "-i", src,
                    "-af", af, "-c:a", "libmp3lame", "-b:a", "192k", dst], check=True)


def sentences_with_times(text, wl):
    """Sentence cues from word timings: [(sentence, start, end)] relative to the line file."""
    sents = TP.sentences(text)
    out, k = [], 0
    for s in sents:
        n = len(norm_tokens(s))
        if n == 0:
            continue
        seg = wl[k:k + n]
        if seg:
            out.append((s, seg[0]["start"], seg[-1]["end"]))
        k += n
    return out


def preview_gaps(chunks, rules):
    """Silence after each chunk in a listen-through (the last one gets none)."""
    A = rules["assembly"]
    gaps = []
    for c, d in itertools.pairwise(chunks):
        if c["voice"] != d["voice"]:
            gaps.append(A["gap_voice_change_s"])
        elif c["scene"] != d["scene"]:
            gaps.append(A["gap_scene_break_s"])
        else:
            gaps.append(A["gap_between_chunks_s"])
    return gaps + [0.0]


def main(argv):
    rules_path = None
    if "--rules" in argv:
        i = argv.index("--rules")
        rules_path = argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    rules = TP.load_rules(rules_path)
    want_preview = "--preview" in argv
    argv = [a for a in argv if a != "--preview"]
    doc = TP.read_json(argv[1])
    src_dir, out_dir = argv[2], argv[3]
    os.makedirs(out_dir, exist_ok=True)
    fade = rules["assembly"]["fade_ms"]
    manifest = []
    for c in doc["chunks"]:
        src = os.path.join(src_dir, c["chunk"] + ".mp3")
        words = TP.read_json(os.path.join(src_dir, c["chunk"] + ".words.json"))
        D = duration(src)
        cuts, sw = line_boundaries(c, words, D)
        for k, lid in enumerate(c["lines"]):
            a, b = cuts[k], cuts[k + 1]
            cut(src, os.path.join(out_dir, lid + ".mp3"), a, b, fade)
            wl = [{"tok": w["tok"], "start": round(w["start"] - a, 3), "end": round(w["end"] - a, 3)}
                  for w in sw if a <= w["start"] < b]
            manifest.append({"id": lid, "chunk": c["chunk"], "voice": c["voice"], "scene": c["scene"],
                             "chunk_start_s": a, "chunk_end_s": b, "duration_s": round(b - a, 3),
                             "opens_chunk": k == 0, "closes_chunk": k == len(c["lines"]) - 1,
                             "film_lead_tail_s": None if k == 0 or k == len(c["lines"]) - 1
                             else rules["assembly"]["film_lead_tail_inside_chunk_s"],
                             "text": c["line_texts"][lid], "words": wl,
                             "sentences": sentences_with_times(c["line_texts"][lid], wl)})
        print(f"{c['chunk']}: {len(c['lines'])} lines, cuts {cuts}")
    TP.write_json(os.path.join(out_dir, "line_manifest.json"), manifest)
    if want_preview:
        parts, flt = [], []
        gaps = preview_gaps(doc["chunks"], rules)
        for n, (c, g) in enumerate(zip(doc["chunks"], gaps)):
            parts += ["-i", os.path.join(src_dir, c["chunk"] + ".mp3")]
            flt.append(f"[{n}:a]aresample=44100,aformat=channel_layouts=mono,apad=pad_dur={g:.3f}[a{n}]")
        flt.append("".join(f"[a{n}]" for n in range(len(gaps))) + f"concat=n={len(gaps)}:v=0:a=1,"
                   "loudnorm=I=-16:TP=-1.5:LRA=11[out]")
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *parts, "-filter_complex", ";".join(flt),
                        "-map", "[out]", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "160k",
                        os.path.join(out_dir, "preview.mp3")], check=True)
        print("preview ->", os.path.join(out_dir, "preview.mp3"))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
