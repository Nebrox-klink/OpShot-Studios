# Frispark

Daglig fotballquiz. Fem spørsmål per dag, 25 sekunder på hvert. Skriv ett svar: jo færre andre som svarer det samme, jo flere poeng.

Seks poengtrinn: Reddet (10), Stang ut (25), Over muren (50), Lavt i hjørnet (100), Skru i krysset (175), Rabona i krysset (300).

- `server/server.js`: Node-server uten eksterne pakker. Teller svar fra alle spillere og lagrer i `DATA_DIR/state.json`.
- `server/questions.js`: fasiten. Hvert svar har en vekt som gir sjeldenhet fra første spiller. Ekte telling veier tyngre jo flere som spiller.
- `server/game.js`: matching (etternavn, alias, små skrivefeil), poengtrinn og valg av dagens spørsmål.
- `public/`: spillet i nettleseren.
- `public/scene.js`: frisparkscenen som stilisert vektorgrafikk (SVG), animert med GSAP og MotionPathPlugin. Ett tidslinjeoppsett per poengtrinn: ballens bakkespor går langs en MotionPath, høyden tweenes for seg, og skygge og ballstørrelse følger høyde og dybde. Siden (venstre/høyre) følger svaret.
- `public/assets.js`: laster grafikk og biblioteker i bakgrunnen før første runde (`core`: GSAP og stadion, `fx`: effekter, `ui`: Motion). Hver fil lastes én gang, prøves på nytt én gang ved nettfeil, og spillet venter maks 2,5 sekunder før skuddet spilles (uten grafikkfilene om de ikke rakk frem). Mens noe lastes vises et skjelett, aldri en halvferdig animasjon.
- `public/ui.js`: overganger i grensesnittet med Motion (fjær, stagger, høydeoverganger, opptelling). Respekterer `prefers-reduced-motion`.
- `public/vendor/`: GSAP 3.15.1 og Motion 15.0.3, sjekket inn fordi Render ikke kjører `npm install`. Oppdater med `npm install` og `npm run vendor`. Filene i `vendor/` og `scene/` caches i ett år; endre `V` i `assets.js` når de byttes.
- `public/scene/`: stadion og effekter som SVG.
- `public/preview.html`: testside for utviklere. Spill alle seks utfall på begge sider, i sakte film, og simuler tregt nett (2,5 s per fil, eller 9 s per fil for å teste tidsgrensen). `?slow=2500` på en hvilken som helst side gir samme forsinkelse.
- `npm test` kjører testene, `npm start` starter serveren på port 3000.
- Sluttskjermen viser dagens rangering fra 1. til sist (`/api/ranking`), uten navn: bare plass, sum og trinnene per skudd.
- Meldte svar («Dette burde telle») havner i `DATA_DIR/reports.jsonl`.
