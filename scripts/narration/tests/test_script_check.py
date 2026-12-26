"""Tests for script_check.py: legend style without losing facts, TTS rules, format, length and caption limits."""
import os
import re
import sys

import pytest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import script_check as SC
import tts_prep as TP

DS = os.path.abspath(os.path.join(HERE, "../../../DEVIL_IN_THE_STRAIT"))


def _read(*p):
    with open(os.path.join(DS, *p), encoding="utf-8") as f:
        return f.read()


V1 = _read("01_SCRIPT", "DS_script_v001.md")
V2 = _read("01_SCRIPT", "DS_script_v002.md")
ALLOW = [_read("sources", "source_transcription_v001.md"), _read("DS_fact_ledger_v001.md")]


def run(md, base=V1):
    return SC.check(md, base, ALLOW)


def line_text(md, lid):
    return {p["id"]: SC.spoken(p["raw"]) for p in SC.parse(md)}[lid]


def edit(old, new, md=V2):
    assert old in md, old
    return md.replace(old, new, 1)


def has(errs, prefix, needle=""):
    return any(e.startswith(prefix) and needle in e for e in errs)


# ---------- parsing ----------
def test_parse_reads_every_line_with_voice_and_scene():
    p = SC.parse(V1)
    assert [x["id"] for x in p] == ["N00", "N01", "N02", "N03", "N04", "N05", "N06", "N07", "E01", "N08", "N09",
                                    "G01", "N10", "N11", "N12", "N13", "N14", "N15", "N16", "N17"]
    v = {x["id"]: (x["voice"], x["scene"]) for x in p}
    assert v["N00"] == ("narrator", "cold_open") and v["N01"] == ("narrator", "chapter_1")
    assert v["E01"] == ("devil", "chapter_4") and v["G01"] == ("girl", "chapter_5") and v["N17"][1] == "ending"


def test_spoken_text_drops_marks_notes_and_tags():
    t = line_text(V1, "N01")
    assert "✍" not in t and "snl.no" not in t and "[pause]" not in t and t.endswith("Don't touch it.")
    assert "\n" not in SC.tts_text(SC.parse(V1)[0]["raw"])


# ---------- the proposed v002 ----------
def test_v002_passes_against_v001():
    r = run(V2)
    assert r["errors"] == [], r["errors"]


@pytest.mark.parametrize("lid, before, after", [
    ("N00", "One Sunday afternoon", "On a Sunday afternoon"),
    ("N01", "And people said that", "And it was said that"),
    ("N01", "It held prayers for healing... and other things.",
     "It held prayers on healing... and other things, darker things."),
])
def test_the_three_style_examples(lid, before, after):
    assert before in line_text(V1, lid) and after in line_text(V2, lid)


def test_flat_phrasings_warn_on_v001_and_are_gone_in_v002():
    w1 = SC.check(V1, None, ALLOW)["warnings"]
    for needle in ("One Sunday afternoon", "people said", "and other things"):
        assert has(w1, "style:", needle), needle
    assert not any(w.startswith("style:") for w in run(V2)["warnings"])


def test_v002_keeps_ids_voices_scenes_and_length_budget():
    a, b = SC.parse(V1), SC.parse(V2)
    assert [(x["id"], x["voice"], x["scene"]) for x in a] == [(x["id"], x["voice"], x["scene"]) for x in b]
    w1 = sum(len(SC.words(SC.spoken(x["raw"]))) for x in a)
    w2 = sum(len(SC.words(SC.spoken(x["raw"]))) for x in b)
    assert abs(w2 - w1) / w1 <= SC.load_style()["length"]["total_change_max"]


def test_v002_has_no_whisper_tags_and_fewer_pauses_and_ellipses():
    for p in SC.parse(V2):
        for tag in TP.TAG_RE.findall(p["raw"]):
            assert not TP._has_banned(tag, TP.load_rules()), (p["id"], tag)

    def count(md, rx):
        return sum(len(re.findall(rx, SC.tts_text(p["raw"]))) for p in SC.parse(md))
    assert count(V2, r"\[(?:long )?pause\]") < count(V1, r"\[(?:long )?pause\]")
    assert count(V2, r"\.\.\.") < count(V1, r"\.\.\.")


def test_v001_is_rejected_for_whisper_tags_and_staccato():
    e = SC.check(V1, None, ALLOW)["errors"]
    assert has(e, "tts:", "[low, close]") and has(e, "tts:", "[very quiet]")
    assert has(e, "tts:", "fragment run") and has(e, "tts:", "too many pauses/ellipses")


def test_voice_v003_files_are_built_from_v002_and_up_to_date():
    lines = TP.read_json(os.path.join(DS, "07_AUDIO/voice_v003/voice_lines_v003.json"))
    chunks = TP.read_json(os.path.join(DS, "07_AUDIO/voice_v003/voice_chunks_v003.json"))
    assert lines == SC.to_lines(SC.parse(V2))
    fresh = TP.build(lines, TP.load_rules())
    assert chunks["chunks"] == fresh["chunks"] and TP.lint(chunks, TP.load_rules()) == {}
    assert all(c["chunk_changes"] == {"removed_pauses": 0, "replaced_ellipses": 0} for c in chunks["chunks"])


# ---------- facts ----------
@pytest.mark.parametrize("old, new, needle", [
    ("along the coast of Sunnmøre", "along the coast of Sunnmøre, near Bergen", "'Bergen'"),
    ("some three hundred years ago", "some three hundred years ago, in 1702", "'1702'"),
    ("Peder Strøm was the priest", "Peder Strøm and his wife Anna were the priest", "'Anna'"),
])
def test_new_names_and_dates_are_rejected(old, new, needle):
    assert has(run(edit(old, new))["errors"], "facts:", needle)


@pytest.mark.parametrize("old, new, needle", [
    ("along the coast of Sunnmøre, in western Norway", "along the coast", "'Sunnmøre'"),
    ("some three hundred years ago", "long ago", "'hundred'"),
    ("in Skodje church", "in a church", "'Skodje'"),
    ("in a book of Norwegian legends in 1888", "in a book of Norwegian legends", "'1888'"),
])
def test_dropped_names_and_numbers_are_rejected(old, new, needle):
    assert has(run(edit(old, new))["errors"], "facts:", "lost " + needle)


def test_changed_number_is_both_new_and_lost():
    e = run(edit("some three hundred years ago", "some four hundred years ago"))["errors"]
    assert has(e, "facts:", "'four'") and has(e, "facts:", "lost 'three'")


# ---------- tts ----------
@pytest.mark.parametrize("bad", ["[whispers]", "[hushed]", "[low, close]", "[softly]", "[barely above a whisper]",
                                 "[very quiet]", "[slowly, tense]", "[hvisker]"])
def test_whisper_tags_in_the_script_are_errors(bad):
    assert has(run(edit("On a Sunday afternoon", bad + " On a Sunday afternoon"))["errors"], "tts:")


def test_stage_direction_is_an_error_but_a_note_is_not():
    assert has(run(edit("Don't touch it.", "(whispering) Don't touch it."))["errors"], "tts:", "stage direction")
    assert run(edit("Don't touch it.", "Don't touch it. *(hold on the book)*"))["errors"] == []


def test_mystery_by_pauses_is_capped():
    md = edit("Then they stopped.", "[pause] Then... they stopped... [pause]")
    assert has(run(md)["errors"], "tts:", "too many pauses/ellipses")


def test_fragment_runs_are_errors():
    assert has(run(edit("the fire, the water, the floor.", "the fire. The water. The floor."))["errors"],
               "tts:", "fragment run")


# ---------- style ----------
@pytest.mark.parametrize("phrase", ["Little did she know, ", "Once upon a time, ", "Her blood ran cold. ",
                                    "An ancient evil stirred. ", "Lo, "])
def test_cliches_are_errors(phrase):
    assert has(run(edit("How it came to pass, no one knows.", phrase + "How it came to pass, no one knows."))["errors"],
               "style:", "cliche")


def test_more_than_one_hearsay_marker_per_line_is_an_error():
    md = edit("The old folk had one rule", "It is said the old folk had one rule")
    assert has(run(md)["errors"], "style:", "hearsay")


# ---------- format / length / captions ----------
def test_moved_or_duplicated_ids_are_errors():
    assert has(run(edit("**N (N04):**", "**N (N03):**"))["errors"], "format:", "more than once")
    md = edit("### 3:00 · Chapter 3: The book\n**N (N05):**", "**N (N05):**")
    assert has(run(md)["errors"], "format:", "moved from")


def test_length_budget():
    filler = " The wind was cold and the sea was grey and the sky was low over the water that day." * 8
    assert has(run(edit("No one would be home for hours.", "No one would be home for hours." + filler))["errors"],
               "length:")


def test_caption_unsplittable_sentence_is_an_error():
    long = ("And it was said that some of those priests kept a book that no one else in the whole of the land was "
            "ever meant to open or even to see.")
    md = edit("And it was said that some of those priests kept a book, one that no one else was ever meant to open.",
              long)
    assert has(run(md)["errors"], "captions:")
