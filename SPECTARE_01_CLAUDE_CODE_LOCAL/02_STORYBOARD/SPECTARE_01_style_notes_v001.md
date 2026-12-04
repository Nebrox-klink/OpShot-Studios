# SPECTARE 01: visual style notes v001

Status: proposal for the tutorial channel. Not approved.

## Look
- Clean, flat 2D illustration with soft shadows. Calm and readable, not flashy.
- Screens (SCR shots) are **recreated** as animated vector UI, not raw screen captures. That keeps text sharp at any size and lets us hide anything personal.
- One idea per shot. Text on screen is short; the narrator carries the explanation.

## Palette (tokens)
| Token | Hex | Use |
|---|---|---|
| Desk night | `#1B2230` | Backgrounds |
| Panel | `#2A3446` | Windows, cards |
| Paper | `#EDEBE6` | Text, card faces |
| Signal teal | `#3FB8AF` | Commands, "do this", success ticks |
| Warning amber | `#E0A84A` | Warnings, "watch out" |
| Error red | `#D0605E` | Errors only |

## Type
- UI and titles: **Inter** (OFL).
- Commands and terminal: **JetBrains Mono** (OFL).
- Max two families per frame. Never let AI generate text in final frames; all text is typeset.

## Rules
- Commands on screen must match the official docs at the time of recording (see narration v002 notes).
- No real logos or brand marks (Anthropic, Microsoft, Blender, etc.). Use generic icons and plain labels.
- No real account details, emails, API keys or usernames on screen. Sign-in screens are generic mock-ups.
- Readable on a phone: terminal text at least ~4% of frame height.
