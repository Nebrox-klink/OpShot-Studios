# European folklore scouting: proposals v001 (26 Dec 2026), DRAFT

**Status:** a list of proposals and a map of the repo only. No video, film, image or audio was generated or rendered for this report. No ffmpeg or render job was run, and no production files were changed. Nothing in this list is approved for production.

**Categories:**
- `historisk-kjerne`: a documented historical person or event.
- `folklore`: a traditional belief or custom.
- `gjenfortalt-legende`: a specific recorded or retold narrative.

**Source status:**
- `repo-verified`: the source text is already in this repo as an OCR of a scan.
- `needs-source-check`: the source must be found and read before scripting.

**Progress:**

| Swarm | Scope | Status |
|---|---|---|
| 1 | Repo and duplicate check | done (below) |
| 2 | Vampires and Vlad | running; added in v002 of this report |
| 3 | Krampus, julebukk and winter | running; added in v002 of this report |
| 4 | Rest of Europe | running; added in v002 of this report |
| 5 | Consolidation and rights | done for the repo leads; for the rest, after swarms 2–4 |

## Swarm 1: what already exists in the repo

| Project | Folder | Story or theme | Language |
|---|---|---|---|
| THE MIDNIGHT MASS | `MIDNIGHT_MASS/` | Norwegian ghost mass: a widow at a midnight mass of the dead. The *svartebok* appears in it. Sources: `MIDNIGHT_MASS/01_SCRIPT/sources/asbjornsen_1914_p252-253_ocr.txt` and `lister_mandal_1881_p129-141_ocr.txt` | English narration |
| SHE MADE THE DEVIL WORK FOR HER (DS) | `DEVIL_IN_THE_STRAIT/` | "Fanden i Strømmene", from Vislie, *Norske Sagn* (1888), pp. 68–69. A girl, the Black Book and the Devil bailing the strait | English narration |
| THE GLASS | `THE_GLASS/` | True-crime / documentary | English |
| D.B. COOPER | `DB_COOPER/` | True crime (1971 hijacking) | English |
| YUBA COUNTY FIVE | `YUBA_COUNTY_FIVE/` | True disappearance (1978) | English |
| NOKAS robbery | `scripts/nokas-robbery/NOKAS_Robbery_Script.md` | True crime (Stavanger 2004) | English |

- **Brand:** the channel is "The Black Book Tales", with the tagline "DARK LEGENDS, ANIMATED" (`BRANDING/blackbook_v001/README.md`).
- **No duplicates:** a search of every `.md`, `.txt`, `.json` and `.csv` file finds no vampire, Dracula, Vlad, Krampus, julebukk, Perchten, strigoi, draugr, nøkken, huldra, banshee, dullahan, leshy, rusalka, golem, oskoreia, Lussi, Pesta or werewolf material. The only "troll" hits are inside the Asbjørnsen OCR (lead 1 below); the rest are false positives such as "trolley".
- **Untracked work, left alone:** `DRAFTS/legend_batch_v001/validate_batch.py` is an untracked validator ("Worker D") for a separate legend batch. Its `KNOWN_TITLES` and `EXISTING_PREFIXES` (DS, MM, DB, YUBA, TG, NOKAS…) match this map. It was not created, edited or committed by this job.

## Leads already in the repo's own sources (`repo-verified` text, not yet used)

### Lead 1: "The Troll Who Rolled After Him" / "Trollet med trillebroka" (Christmas / winter)
- **Region / tradition:** Stadsbygden, Trøndelag, Norway. A Christmas legend.
- **Pitch:**
  - On Christmas night, a man skiing to the early-morning Christmas service (*ottesang*) passes a mountain. It opens, and a troll with a nose as long as a rake handle offers him a drink from a gilded cup.
  - He throws the drink over his shoulder, and one drop burns a hole in his ski. He flees with the cup, the troll rolling after him in its *trillebrok*, until dawn breaks ("the red gold horse on the ridge") and the troll bursts. The cup is said to stand in the Klosteret annex church to this day.
- **Category:** `gjenfortalt-legende`. A storyteller inside the book tells it as something that happened to his aunt's home village.
- **Source:** Asbjørnsen, printed 1914, pp. 252–253. The full text of the tale is in `MIDNIGHT_MASS/01_SCRIPT/sources/asbjornsen_1914_p252-253_ocr.txt` (lines 28–66 of the OCR).
  - Public domain: Asbjørnsen died in 1885.
  - `needs-source-check`:
    - the exact book and story title of the 1914 edition;
    - whether the "pokal" still exists at Klosteret (Stadsbygden), which the source only claims.
- **Rights / risk:** none known. Keep the narrator's frame (the old man telling it to children) or mark it as dramatised.

### Lead 2: "The Devil's Book in Vanse Church Tower" / "Fandens bok i Vanse kirketårn" (Midsummer Night)
- **Region / tradition:** Vanse, Lista (Agder), Norway. Witch legends (*Troldkjerringsagn*).
- **Pitch:**
  - Every Midsummer Night (*Jonsoknat*), it was said, the witches held a feast with the Devil in Vanse church, and new witches signed his book in the tower.
  - Some 50–60 years before the book was written, a priest's son hid on a beam above the bells. When the Devil handed him the book, he drew a cross in it and threw it behind him, and the Devil could not take it back.
- **Category:** `gjenfortalt-legende`. Built on `folklore`: the source itself says several varying versions were told.
- **Source:** *Lister og Mandal* (1881), pp. 133–135, section "B. Troldkjerringsagn". The text is in `MIDNIGHT_MASS/01_SCRIPT/sources/lister_mandal_1881_p129-141_ocr.txt` (lines 196–260 of the OCR). Public domain because of its age.
  - `needs-source-check`: the OCR stops in the middle of the story on p. 135 ("Men saasom der ikke skulde være saa faa hæve …"), so the ending must be read on p. 136 before scripting.
- **Rights / risk:**
  - Victim rule: the same section opens with a witch, "Barbro i Poddeloftet", said to have been burned on Engø about 200 years earlier. Leave this out, or at most mention it in one line; do not show it.
  - Bad taste: one version in the source has sexual content ("Samleie"); leave it out.
  - Fit: the story suits the channel brand (the Devil's book against the priest's black book).

## Commands run (swarm 1)

| Command | Result |
|---|---|
| `git status --short`, `git log --oneline -3` | only `DRAFTS/` untracked; HEAD f3bc1da |
| `ls` of every project folder; `git ls-files \| grep -iE "script.*\.md$\|ledger\|source"` | projects and sources listed above |
| `grep -rhoiE "vampyr\w*\|vampire\w*\|dracula\|vlad\|krampus\|julebukk\|perchte\w*\|strigoi\|draug\w*\|nøkk\w*\|huldr\w*\|banshee\|dullahan\|leshy\|rusalka\|golem\|troll\w*\|svartebok\w*\|black book\|oskorei\w*\|werewolf\|varulv" --include=*.md --include=*.txt --include=*.json --include=*.csv .` | only "black book" (×120), "svartebok" (×2), and "troll" words (Asbjørnsen OCR plus false positives) |
| `grep -rnwiE "troll\|trollet\|draug\|nøkken\|huldra\|julebukk\|oskoreia\|lussi\|pesta\|vampire" … \| grep -v DRAFTS` | 7 hits, all in `asbjornsen_1914_p252-253_ocr.txt` |
| `sed -n 28,75p …asbjornsen…ocr.txt`, `sed -n 196,260p …lister_mandal…ocr.txt` | read in full for leads 1 and 2 |
| `DRAFTS/legend_batch_v001/validate_batch.py` | not run: it is not part of this job and needs a `batch_manifest.json` that does not exist |
