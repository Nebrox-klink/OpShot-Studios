# Voice v002: PREPARED, NOT GENERATED (26 Dec 2026)

This is the same approved script as v001 (`../../01_SCRIPT/DS_script_v001.md`), prepared under the new narration rules in `scripts/narration/README.md`. No audio has been generated yet. That is a paid step and needs approval.

- `voice_lines_v002.json`: the 20 lines (id, voice, scene, text) from `../voice_v001/voice_prompts_v001.json`.
  - Only punctuation was changed, never words, and only to break up fragment runs:
    - N04: "She did her work. The fire. The water. The floor." → "She did her work: the fire, the water, the floor."
    - N06: "…she could barely read. Circles. Signs. Names." → "…she could barely read: circles, signs, names."
    - N10: "One scoop. Then another. Then faster." → "One scoop, then another, then faster."
    - N13: "The boat came closer. And closer." → "The boat came closer, and closer."
- `voice_chunks_v002.json`: built with `python3 scripts/narration/tts_prep.py build`. Lint passes.
  - 13 chunks, 4,390 characters.
  - The narrator is voiced scene by scene, not line by line.
  - Tags removed: `[low, close]` (N00) and `[very quiet]` (N07). The second one is the line `audio_qc.py` flags as whisper-like in v001 (1.83 s).
  - `[long pause]` became `[pause]`. Pause tags and ellipses were cut to at most 1 per started 500 characters; the report in the file lists each change.
- Voice settings per chunk: narrator stability 0.7 / similarity 0.85; Old Erik and the girl 0.55 / 0.85.

**Estimated cost:**
- About 2,200 credits for one take of every chunk, or about 4,400 for two takes.
- Based on the free estimate of 38.5 credits for 77 characters, 1 take, on 26 Dec 2026.

**After generation:**
1. Run `audio_qc.py --gate` on the chunk takes.
2. Run `split_chunks.py` to get N00…N17/E01/G01 line files, `line_manifest.json` and `preview.mp3`.

**Superseded:** script v002 was approved on 26 Dec 2026 and voiced as `../voice_v003/` (same pipeline, legend-style script).
