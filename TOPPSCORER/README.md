# Toppscorer

Daglig fotballquiz. Fem spørsmål per dag, 25 sekunder på hvert. Skriv ett svar: jo færre andre som svarer det samme, jo flere poeng.

Seks poengtrinn: Innkast (10), Corner (25), Frispark (50), Straffe (100), Kråkesparket (175), Saksespark (300).

- `server/server.js`: Node-server uten eksterne pakker. Teller svar fra alle spillere og lagrer i `DATA_DIR/state.json`.
- `server/questions.js`: fasiten. Hvert svar har en vekt som gir sjeldenhet fra første spiller. Ekte telling veier tyngre jo flere som spiller.
- `server/game.js`: matching (etternavn, alias, små skrivefeil), poengtrinn og valg av dagens spørsmål.
- `public/`: spillet i nettleseren.
- `npm test` kjører testene, `npm start` starter serveren på port 3000.
- Meldte svar («Dette burde telle») havner i `DATA_DIR/reports.jsonl`.
