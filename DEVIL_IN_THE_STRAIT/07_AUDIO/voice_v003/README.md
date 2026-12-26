# Voice v003: PREPARED, NOT GENERATED (26 Dec 2026). Depends on script v002 being approved

Built from `../../01_SCRIPT/DS_script_v002.md`. That script is a proposal in the legend style; v001 stays the approved script until the producer says otherwise.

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
