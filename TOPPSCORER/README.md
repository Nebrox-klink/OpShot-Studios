# Frispark

Daglig fotballquiz. Fem spørsmål per dag, 25 sekunder på hvert. Skriv ett svar: jo færre andre som svarer det samme, jo flere poeng.

Seks poengtrinn: Reddet (10), Stang ut (25), Over muren (50), Lavt i hjørnet (100), Skru i krysset (175), Rabona i krysset (300).

- `server/server.js`: Node-server uten eksterne pakker. Teller svar fra alle spillere og lagrer i `DATA_DIR/state.json`.
- `server/questions.js`: fasiten. Hvert svar har en vekt som gir sjeldenhet fra første spiller. Ekte telling veier tyngre jo flere som spiller.
- `server/game.js`: matching (etternavn, alias, små skrivefeil), poengtrinn og valg av dagens spørsmål.
- `public/`: spillet i nettleseren.
- `public/shot.js`: skuddmotoren. Ball, keeper, mur, skytter og nett regnes i meter (X sideveis, Y avstand fra mål, Z høyde) og projiseres til skjermen. Banene er rene funksjoner av tid og testes i `test/shot.test.js`.
- `public/preview.html`: forhåndsvisning av alle utfallene fra begge sider, med sakte film. Åpne `/preview.html`.
- `npm test` kjører testene, `npm start` starter serveren på port 3000.
- Meldte svar («Dette burde telle») havner i `DATA_DIR/reports.jsonl`.
