# SHE MADE THE DEVIL WORK FOR HER: film v001 (ROUGH CUT)

**Status: rough cut, first full assembly. Not publication-ready.** It needs a producer review of every shot, the mix and the music choice before any publishing step.

- **Video:** `DS_film_v001.mp4` (1280×720, 25 fps, about 5:57). Not in git (`*.mp4` is ignored); rebuild it with the command below.
- **Subtitles:** `DS_film_v001_en.srt`, one cue per sentence, timed from the voice manifest. A separate file; nothing is burned in.
- **Voice:** `../../07_AUDIO/voice_v003/lines/` (script v002, approved). Shots start on the exact sentence times in `line_manifest.json`.
- **Pictures:** all drawn in code with the MIDNIGHT MASS puppet library (`MIDNIGHT_MASS/09_DELIVERABLES/tools/mm_lib.py`, `mm_sets.py`) plus the new DS sets and characters in `../tools/ds_sets.py`. No paid generation was used.
- **Sound effects:** reused from `MIDNIGHT_MASS/07_AUDIO/sfx_v001` and `YUBA_COUNTY_FIVE/07_AUDIO/sfx_v001` (water, wind, bell, door, book, hits).
- **Music:** reused from THE MIDNIGHT MASS (`MIDNIGHT_MASS/07_AUDIO/music_v001`, cues C1, C2, C3, C5 and C6) as temporary music. The film may need its own cues; that needs the producer's approval because it costs credits.
- **Source page:** the ending shows the 1888 title page (`../../sources/Vislie1888_title.jpg`, public domain, nb.no), as the producer chose.

## Story rules kept
- It follows the source (Norske Sagn 1888, pp. 68–69). Only atmosphere and small actions are dramatised.
- The binding is not shown: the source says no one knows how it was done, so the frame goes white.
- Old Erik is calm and polite. No gore. The girl is clever, not a victim.

## Rebuild
```
cd ../tools
python3 ds_film.py plan                         # timeline
python3 ds_film.py stills OUTDIR [beat ...]     # check frames
python3 ds_film.py render ../film_v001 4        # full render + mix -> DS_film_v001.mp4
python3 ds_film.py srt ../film_v001/DS_film_v001_en.srt
```

## Known rough-cut issues to review
- Mouth movement for the girl and Old Erik is driven by the voice level; there is no proper lip sync.
- Wide shots reuse the same strait set many times; more angles would help.
- The temporary music is from another film.
- The puppets have no hands for detailed actions (taking the book, opening it), so the close-ups of the book carry those moments.
