# OpShot Studios: standing rules for narration

Narration scripts and voiceovers in every project follow `scripts/narration/` (see its README):

- **Script style:** `scripts/narration/script_style.json`. Legend voice (fairy-tale and mysterious), no new or lost facts, no clichés.
- **Before voicing**, both must pass:
  - `python3 scripts/narration/script_check.py check NEW.md --base PREVIOUS.md --allow <source transcription> <fact ledger>`
  - `python3 scripts/narration/tts_prep.py lint CHUNKS.json`
- **TTS:** no whisper, hush or quiet delivery tags; a whole scene goes in each TTS call, not one call per line; [pause] tags and ellipses are capped (`narration_rules.json`).
- **After voicing:** `audio_qc.py --gate` on the takes, then `split_chunks.py` back into line files for the film and the subtitles.
- **Tests:** `python3 -m pytest scripts/narration/tests -q -p no:cacheprovider`.
