# Voice v003: GENERATED (26 Dec 2026), rough voice track, not publication-ready

Built from `../../01_SCRIPT/DS_script_v002.md`. The producer approved script v002 on 26 Dec 2026.

```bash
python3 scripts/narration/script_check.py check DEVIL_IN_THE_STRAIT/01_SCRIPT/DS_script_v002.md \
  --base DEVIL_IN_THE_STRAIT/01_SCRIPT/DS_script_v001.md \
  --allow DEVIL_IN_THE_STRAIT/sources/source_transcription_v001.md DEVIL_IN_THE_STRAIT/DS_fact_ledger_v001.md
python3 scripts/narration/script_check.py lines DEVIL_IN_THE_STRAIT/01_SCRIPT/DS_script_v002.md voice_lines_v003.json
python3 scripts/narration/tts_prep.py build voice_lines_v003.json voice_chunks_v003.json
```

- 13 chunks and 4,612 characters, with the same chunk boundaries as v002. Scenes now come from the script headings (`cold_open`, `chapter_1`…`chapter_7`, `ending`).
- `tts_prep` changed nothing: no pause or ellipsis had to be dropped. Lint passes.
- Estimated cost: about 2,300 credits for one take of every chunk, or about 4,600 for two takes. Based on the free estimate of 38.5 credits per 77 characters on 26 Dec 2026.

## Generation (26 Dec 2026)

- **Route:** ElevenLabs flow `PndgHO2a9u3bktH8I1dC`, `eleven_v4`. One call per chunk (whole scene), with 2 takes each, so 26 generations at 4,612 credits in total.
- **Voices:** narrator George `JBFqnCBsd6RMkjVDRZzb` (stability 0.7, similarity 0.85); devil Blackwood `agL69Vji082CshT65Tcy` (0.55 / 0.85); girl Sash `cQWdyYIWaFhWoQVFHxTW` (0.55 / 0.85).
- **Failed first attempt:** an earlier run that day failed on all 26 generations with `charging_failed`, because the subscription payment was past due. The producer paid the invoice, and the run was then started once.
- **Folders:**
  - `takes/` holds every take, as `<chunk>_t1/t2.mp3` plus `.words.json` (generation id, voice, prompt and word timings).
  - `chunks/` holds the chosen take per chunk: `<chunk>.mp3`, `<chunk>.words.json` (the input for `split_chunks.py`) and `<chunk>.take.json` (which take, plus any edit).
  - `lines/` holds the line files N00…N17, E01 and G01, plus `line_manifest.json` and `preview.mp3` (5:36).

### Take choice (`audio_qc.py --gate`)

| Chunk | Pick | Why |
|---|---|---|
| C01 | t1 | longest pause 1.29 s; t2 failed at 1.55 s |
| C02 | t2 | less whisper-like time (0.22 s vs 0.39 s) |
| C03 | t2, edited | both takes break the 1.3 s pause cap at the scripted `[pause]` after "stay at home." (t1 1.73 s, t2 1.44 s); see below |
| C04 | t2 | fewer pauses per minute |
| C05 | t2 | fewer pauses per minute |
| C06 | t1 | identical scores |
| C07 | t1 | t2 has 0.36 s whisper-like |
| C08 | t2 | fewer pauses per minute |
| C09 | t1 | t2 has 0.17 s whisper-like |
| C10 | t1 | fewer pauses per minute |
| C11 | t1 | t2 has 0.34 s whisper-like at the end |
| C12 | t2 | shorter longest pause |
| C13 | t2 | no whisper-like frames |

**C03 edit:** removed 0.30 s of digital silence (−87 dB) at 11.75–12.05 s inside that pause, taking the gap from 1.44 s to 1.14 s. Word timings after the cut were shifted by the same amount. No speech was touched, and the original take is kept in `takes/C03_t2.mp3`.

### Checks run

```bash
python3 scripts/narration/audio_qc.py DEVIL_IN_THE_STRAIT/07_AUDIO/voice_v003/chunks/*.mp3 --gate    # pass
python3 scripts/narration/split_chunks.py voice_chunks_v003.json chunks lines --preview              # 13 chunks -> 20 lines
python3 scripts/narration/audio_qc.py DEVIL_IN_THE_STRAIT/07_AUDIO/voice_v003/lines/[NEG]*.mp3 --gate # pass
```

- The word timings of every chosen chunk match the chunk text token for token. They are aligned to the input text, though, so this does not prove the words were pronounced correctly.
- **Still open:**
  - a listening pass for pronunciation of Sunnmøre, Strømmen/Strømmene, Borgund and Skodje;
  - "three hundred years ago" is still marked TO VERIFY in the fact ledger;
  - length: the preview runs 5:36 of voice before any music or picture beats.
