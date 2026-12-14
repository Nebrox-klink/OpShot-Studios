# Kickboxing TikTok edit v001 (14 Dec 2026)

Source: the user's gym shadow-boxing clip (480x854, 31 s). Style references: two anime fight edits (dark grade, punch-ins, flashes, slow-mo).

- The "-5°C" text was removed (`tools/clean.py`). The camera is static after 2.9 s, so a clean inpainted plate is pasted over the text area; earlier frames are inpainted per frame.
- Slow motion uses a 120 fps motion-interpolated copy (ffmpeg minterpolate).
- `tools/track.py` follows the fighter for the zoom crops.
- `tools/edit.py` builds the timeline: walk-in, then 7 strikes (13.87, 18.13, 10.68, 23.27, 20.80, 29.97 and the climax high kick at 25.43 s in the source), each with an inverted flash, a white flash, shake, RGB split, zoom punch and a slow-mo hold. Grade: desaturated, teal shadows, warm highlights, glow, vignette, grain.
- Output: 1080x1920, 30 fps, 13.3 s, **no sound** (add the sound in TikTok).
