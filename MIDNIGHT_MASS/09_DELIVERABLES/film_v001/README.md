# THE MIDNIGHT MASS: film v001 (30 Nov 2026)

Spectare's first film in the new character-animation format. `MM_film_v001.mp4` (720p, local only, gitignored) is rendered by `../tools/mm_film.py render`. Subtitles: `MM_film_v001_en.srt` (separate file, not burned in).

- **About 3:17, 48 shots, every frame drawn.** The characters are rigged 2D puppets: walk cycles, blinks, expressions, mouth flaps on the spoken lines, and the cloak lagging and flying. Sets and light are drawn in code: candles, moonbeams, dust, fog, snow, grain.
- **Story:** script v001, built on the 1881 source (`../../01_SCRIPT/MM_fact_ledger_v001.md`).
- **Voices** (ElevenLabs `eleven_v4`, flow `M9WdNaGE7UbvObE5upbi`, first take of each line): `../../07_AUDIO/voice_v001/`, about 5,000 credits.
  - narrator: George (warm British storyteller);
  - the widow: Grandma Muffins;
  - the husband: a gravelly whisper voice.
- **Sound effects:** 11 new cues in `../../07_AUDIO/sfx_v001/` (about 150 credits), plus wind, whoosh and low hits reused from YUBA.
- **Music:** a quiet procedural drone made in the mix (free). There is no composed score yet.
- **Timing:** every shot starts on its own sentence (`../tools/line_timing.py`, pause-based).

## Shots by chapter
| Time | Chapter | Shots |
|---|---|---|
| 0:00 | Hook | Church at night → full pews → a dead face → the whisper (tease) → the old book |
| 0:18 | Title | "THE MIDNIGHT MASS" |
| 0:22 | The widow at Briseid | Farm and church → widow and hens → the Sunday walk → the churchyard at night → the priest with the Black Book |
| 0:52 | The light | She wakes → the bright window → "Church time" → "Oh! I've overslept!" |
| 1:04 | Dressing | Dress → the light-blue cloak drops on → close |
| 1:13 | The road | Hurrying → the empty road → "Where is everyone?" → the lit church |
| 1:26 | The church | The door → the full church → the priest → "She was late" → up the aisle |
| 1:40 | The faces | Looking around → strangers → a known face → fear → her husband |
| 1:55 | The whisper | He comes → the whisper (his exact words from the source) |
| 2:12 | The door | She walks out → the cloak is torn away → the night sky → home → awake in bed |
| 2:31 | Morning | The parish → a scrap on a grave → a scrap on every grave |
| 2:45 | Ending | The book closes → churches across Europe → a Christmas window → the clock |
| 3:12 | End card | SPECTARE |

## Known limits of v001
- About 3:17 long, against the 6 minutes estimated in the script. Lengthening it would mean more story content, not slower pacing.
- No composed music; only a low drone.
- Backgrounds are drawn in code. Painted backgrounds (about 2 credits each) would look richer.

## v002 (30 Nov 2026): music
- Five Higgsfield `elevenlabs_music_v2_5` cues (`../../07_AUDIO/music_v001/`, 158 s, about 23 credits):
  - C1 opening, music box and strings (hook + title);
  - C2 a Scandinavian folk fiddle (the farm);
  - C3 a ticking night pulse (wake → road);
  - C4 a dark church drone, looped (the church → the door);
  - C5 celesta and music box, wintery (the ending).
- The procedural drone now plays only under the morning. Music is ducked 8 dB under speech.
- `MM_film_v002.mp4` = v001 picture + the new mix (`mm_film.py remix`).
