"""Tests for the narration rules (tts_prep.py), the chunk splitter (split_chunks.py) and the audio checks (audio_qc.py).

Run from the repo root:  python3 -m pytest scripts/narration/tests -q
"""
import json
import os
import subprocess
import sys

import numpy as np
import pytest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.dirname(HERE))
import audio_qc as Q
import split_chunks as S
import tts_prep as TP

RULES = TP.load_rules()
DS = os.path.join(ROOT, "DEVIL_IN_THE_STRAIT/07_AUDIO")
MM3 = os.path.join(ROOT, "MIDNIGHT_MASS/07_AUDIO/voice_v003")


def L(i, text, voice="narrator", scene="s1"):
    return {"id": i, "voice": voice, "scene": scene, "text": text}


# ---------- no whisper reaches the TTS ----------

WHISPER_INPUTS = [
    "[whispering] check the clock.",
    "[whispers] check the clock.",
    "[barely above a whisper] Every person she knows in this church... is dead.",
    "[hushed] He stands up.",
    "[slowly, hushed] She reaches the church door.",
    "[hushed, tense] At the door, she does exactly what he told her.",
    "[low, close] One Sunday afternoon.",
    "[very quiet] She had hardly finished.",
    "[quieter] As she walked, she looked around.",
    "[softly] [breathy] It was cold.",
    "(whispers) It was cold.",
    "*whispering* It was cold.",
    "(hvisker) Det var kaldt.",
    "[hviskende] Det var kaldt.",
    "[sharp, low] And something tears the cloak.",
]


@pytest.mark.parametrize("text", WHISPER_INPUTS)
def test_no_whisper_tag_or_direction_survives(text):
    doc = TP.build([L("N01", text)], RULES)
    out = doc["chunks"][0]["text"].lower()
    for w in ("whisper", "hush", "hvisk", "quiet", "low", "close", "soft", "breath", "tense", "slowly", "(", "*"):
        assert w not in out.replace("closer", ""), (text, out)
    assert TP.lint(doc, RULES) == {}


def test_story_words_are_kept():
    # "whispers" as a word of the story is narration, not a direction, and must stay
    doc = TP.build([L("N01", "And he whispers. [pause] Go home.")], RULES)
    assert "he whispers" in doc["chunks"][0]["text"]


def test_lint_rejects_whisper_tag_put_in_by_hand():
    c = {"chunk": "C01", "voice": "narrator", "lines": ["N01"], "text": "[whispers] Hello there my friend.",
         "line_texts": {"N01": "[whispers] Hello there my friend."}}
    assert any("banned tag" in e for e in TP.lint_chunk(c, RULES))


def test_unknown_tags_are_dropped_and_allowed_tags_kept():
    t, _ = TP.clean_line("[dramatically] It came. [grinning] Then it went.", "narrator", RULES)
    assert "[dramatically]" in t and "grinning" not in t
    t, _ = TP.clean_line("[calm, polite, eager] What work is there for me?", "devil", RULES)
    assert t.startswith("[calm, polite, eager]")


# ---------- flow: one paragraph, few pauses, few ellipses ----------

def test_line_breaks_are_joined_into_one_paragraph():
    doc = TP.build([L("N01", "First sentence here.\nSecond sentence here.\n\nThird one here.")], RULES)
    assert "\n" not in doc["chunks"][0]["text"]


def test_pause_tags_are_limited_and_renamed():
    text = "A long first sentence here. [pause] Another sentence now. [long pause] More words come. [beat] Last words."
    doc = TP.build([L("N01", text)], RULES)
    t = doc["chunks"][0]["text"]
    assert t.count("[pause]") == 1 and "long pause" not in t and "[beat]" not in t
    assert t.endswith("[pause] Last words.")          # the last one (the payoff) is the one kept


def test_pause_at_chunk_edges_removed():
    doc = TP.build([L("N01", "[pause] Some words are said here."), L("N02", "And more words follow. [long pause]")],
                   RULES)
    t = doc["chunks"][0]["text"]
    assert not t.startswith("[pause]") and not t.endswith("[pause]")


def test_ellipses_limited_with_correct_punctuation():
    text = "He waited... and waited. It was late... Then it came... from the sea."
    t = TP.build([L("N01", text)], RULES)["chunks"][0]["text"]
    assert t.count("...") == 1
    assert "He waited, and waited." in t and "It was late. Then" in t and "came... from the sea." in t


def test_fragment_runs_fail_lint():
    doc = TP.build([L("N01", "She did her work. The fire. The water. The floor.")], RULES)
    errs = TP.lint(doc, RULES)
    assert "C01" in errs and "fragment run" in errs["C01"][0]
    ok = TP.build([L("N01", "She did her work: the fire, the water, the floor.")], RULES)
    assert TP.lint(ok, RULES) == {}


def test_ellipsis_inside_sentence_is_not_a_fragment_boundary():
    assert TP.sentences("He was simply... there. Standing in the room.") == [
        "He was simply there.", "Standing in the room."]


# ---------- chunking ----------

def test_chunks_join_same_voice_and_scene_and_split_on_changes():
    lines = [L("N01", "One sentence of the story."), L("N02", "Another sentence of the story."),
             L("E01", "What work is there for me?", voice="devil"), L("N03", "And so he went to the water."),
             L("N04", "A new chapter starts here.", scene="s2")]
    doc = TP.build(lines, RULES)
    assert [c["lines"] for c in doc["chunks"]] == [["N01", "N02"], ["E01"], ["N03"], ["N04"]]
    assert doc["chunks"][1]["voice_settings"] == RULES["voice_settings"]["character"]
    assert doc["chunks"][0]["voice_settings"] == RULES["voice_settings"]["narrator"]


def test_chunk_respects_max_chars():
    rules = json.loads(json.dumps(RULES))
    rules["chunking"]["max_chars"] = 60
    doc = TP.build([L(f"N{i:02d}", "This is a sentence of about forty chars.") for i in range(4)], rules)
    assert all(len(c["text"]) <= 60 for c in doc["chunks"]) and len(doc["chunks"]) == 4


def test_line_texts_add_up_to_chunk_text():
    doc = TP.build([L("N01", "First... line here. [pause] Yes."), L("N02", "Second... line... here [pause] now."),
                    L("N03", "[long pause] Third line... ends here...")], RULES)
    for c in doc["chunks"]:
        assert " ".join(c["line_texts"][i] for i in c["lines"] if c["line_texts"][i]) == c["text"]


def test_ds_v002_chunk_file_passes_lint_and_is_up_to_date():
    lines = TP.read_json(os.path.join(DS, "voice_v002/voice_lines_v002.json"))
    saved = TP.read_json(os.path.join(DS, "voice_v002/voice_chunks_v002.json"))
    assert TP.lint(saved, RULES) == {}
    fresh = TP.build(lines, RULES)
    assert [c["text"] for c in fresh["chunks"]] == [c["text"] for c in saved["chunks"]]
    # every line id of the script is in exactly one chunk, in order
    assert [i for c in saved["chunks"] for i in c["lines"]] == [ln["id"] for ln in lines]


# ---------- splitting chunk takes back into lines ----------

def _tone(path, secs, gaps):
    """Write a test file: 220 Hz tone with silent stretches at the given (start, end) gaps."""
    sr = 44100
    t = np.arange(int(secs * sr)) / sr
    x = 0.3 * np.sin(2 * np.pi * 220 * t)
    for a, b in gaps:
        x[int(a * sr):int(b * sr)] = 0
    raw = path + ".f32"
    x.astype(np.float32).tofile(raw)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", raw, path],
                   check=True)
    os.remove(raw)


def test_split_cuts_in_the_gap_and_covers_the_whole_take(tmp_path):
    lines = [L("N01", "[low, close] Alpha beta gamma."), L("N02", "Delta [pause] epsilon."), L("N03", "Zeta eta.")]
    doc = TP.build(lines, RULES)
    words = [{"text": "Alpha", "start": .1, "end": .5}, {"text": "beta", "start": .6, "end": .9},
             {"text": "gamma.", "start": 1.0, "end": 1.4}, {"text": "Delta", "start": 2.0, "end": 2.4},
             {"text": "[pause]", "start": 2.4, "end": 2.5}, {"text": "epsilon.", "start": 2.9, "end": 3.3},
             {"text": "Zeta", "start": 4.0, "end": 4.3}, {"text": "eta.", "start": 4.4, "end": 4.8}]
    src = tmp_path / "src"
    src.mkdir()
    _tone(str(src / "C01.mp3"), 5.0, [(1.4, 2.0), (3.3, 4.0)])
    TP.write_json(src / "C01.words.json", words)
    TP.write_json(tmp_path / "chunks.json", doc)
    out = tmp_path / "out"
    assert S.main(["x", str(tmp_path / "chunks.json"), str(src), str(out), "--preview"]) == 0
    man = TP.read_json(out / "line_manifest.json")
    assert [m["chunk_start_s"] for m in man] == [0.0, 1.7, 3.65]
    total = sum(S.duration(str(out / (m["id"] + ".mp3"))) for m in man)
    assert abs(total - S.duration(str(src / "C01.mp3"))) < 0.15      # nothing trimmed, nothing padded
    assert man[1]["sentences"][0][0].startswith("Delta")
    assert os.path.exists(out / "preview.mp3")


def test_split_on_real_elevenlabs_word_timings(tmp_path):
    """Two real v001 takes (N01, N02) joined with 0.4 s of silence, the way sentences sit inside one chunk take.
    The cut, found from the real ElevenLabs word timings, must fall in that silence."""
    v1 = os.path.join(DS, "voice_v001")
    fx = TP.read_json(os.path.join(HERE, "fixture_ds_v001_N01_N02_words.json"))
    P = {p["id"]: p["text"] for p in TP.read_json(os.path.join(v1, "voice_prompts_v001.json"))}
    d1 = S.duration(os.path.join(v1, "N01.mp3"))
    gap = 0.4
    words = fx["N01"] + [dict(w, start=w["start"] + d1 + gap, end=w["end"] + d1 + gap) for w in fx["N02"]]
    src = tmp_path / "src"
    src.mkdir()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", str(gap),
                    "-c:a", "libmp3lame", str(tmp_path / "gap.mp3")], check=True)
    lst = tmp_path / "l.txt"
    lst.write_text(f"file '{v1}/N01.mp3'\nfile '{tmp_path}/gap.mp3'\nfile '{v1}/N02.mp3'\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst),
                    "-c:a", "libmp3lame", "-b:a", "192k", str(src / "C01.mp3")], check=True)
    TP.write_json(src / "C01.words.json", words)
    doc = TP.build([L("N01", P["N01"]), L("N02", P["N02"])], RULES)
    cuts, _ = S.line_boundaries(doc["chunks"][0], words, S.duration(str(src / "C01.mp3")))
    x = Q.load(str(src / "C01.mp3"))
    i = int(cuts[1] * Q.SR)
    win = x[i - int(.03 * Q.SR): i + int(.03 * Q.SR)]
    assert 20 * np.log10(np.sqrt((win ** 2).mean()) + 1e-9) < Q.SPEECH_DB, cuts


def test_preview_gaps_follow_rules():
    ch = [{"voice": "narrator", "scene": "a"}, {"voice": "devil", "scene": "a"},
          {"voice": "narrator", "scene": "a"}, {"voice": "narrator", "scene": "b"}]
    A = RULES["assembly"]
    assert S.preview_gaps(ch, RULES) == [A["gap_voice_change_s"], A["gap_voice_change_s"], A["gap_scene_break_s"], 0]


# ---------- the whisper detector itself ----------

@pytest.mark.skipif(not os.path.exists(os.path.join(MM3, "N14.mp3")), reason="Midnight Mass v003 audio not present")
def test_whisper_detector_separates_hushed_from_normal_lines():
    lim = RULES["qc"]["max_whisper_s_per_line"]
    for lid in ("N12", "N14", "N16", "N19", "N20"):        # tagged [hushed] / [barely above a whisper] / [sharp, low]
        assert Q.analyse(os.path.join(MM3, lid + ".mp3"))["whisper_s"] > lim, lid
    for lid in ("N01", "N02", "N06", "N07", "N21"):        # untagged, normal read
        assert Q.analyse(os.path.join(MM3, lid + ".mp3"))["whisper_s"] <= lim, lid
