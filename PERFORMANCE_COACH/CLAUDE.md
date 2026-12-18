# Tenata (PERFORMANCE_COACH)

Treningsapp (PWA + Capacitor) med Node-server. Svar brukeren på norsk.

## Regler
- Ingen emojier noe sted i appen. Bruk egne SVG-symboler (`glyph()` i `app/src/00-kjerne.js` og utover).
- Ikke bruk ugyldig CSS-shorthand som `font: 700 12px inherit`. Skriv `font-weight`, `font-size` og `font-family: inherit` hver for seg.
- Brukertekst er norsk. Nye tekster kan få oversettelse i `app/i18n-data.js` (norsk nøkkel, så en, es, sh, de).

## Struktur
- `app/src/NN-*.js`: kildekoden til klienten, delt etter område. `app/app.js` er GENERERT fra disse.
  Rediger alltid delene og kjør `npm run build`. Rediger aldri `app/app.js` direkte.
  - 00 kjerne (tilstand, synk, abonnement/`tier()`), 01 plan, 02 hjem og coachens hjem, 03 sosial,
    04 oppfølging og ukestruktur, 05 tester, 06 Mer og abonnementssiden, 07 kosthold, 08 trening og vekt,
    09 opptak og kartlegging, 10 intro, ark og AI, 11 syklus og klokker, 12 øvelser,
    13 skjemahandlere og handlinger, 14 hendelser (klikk), 15 varsler, helse, betaling, oppstart.
- `app/model.js`: beregninger og data (delt med serveren, `PC.*`). `app/ex3d.js`: 3D-figur. `app/app.css`: all stil.
- `server/server.js`: API, abonnement (`tierOf`), RevenueCat-webhook. `server/food.js`: matvaresøk.
- `tests/*.test.js`: kjøres med `npm test`.

## Abonnement
`free` Gratis (all logging lagres, ingen analyse), `pro` Utøver 20,99, `topp` Toppidrettsutøver 23,99
(videohopp, 3D-anatomi, mønstre, full AI), `coaching` Trener 37,99. Klient: `isPaid()`, `isTopp()`, `proLock(title, text, plan)`.

## Ny økt
Les `docs/FREMDRIFT.md` (siste leveranser, hva som gjenstår) og `docs/BESLUTNINGER.md` (hvorfor ting er som de er).
`docs/DESIGN.md` er design- og UX-standarden: brukerreiser, ordliste, produktgap-register (G1–G7) og rekkefølgen på studiene. Følg ordlisten i ny brukertekst.

## Slik leveres en endring
Bruk ferdigheten `lever` (`.claude/skills/lever`). Agentene `oversetter` og `skjermsjekk` (`.claude/agents`) tar rutinejobbene.
1. Bump versjonen (samme tall begge steder):
   `sed -i "s/pc-vN/pc-vN+1/" app/sw.js` og `APP_VERSION` i `app/src/00-kjerne.js`.
2. `npm run build && node --check app/app.js`
3. `npm test 2>&1 | grep -c bestått` skal gi 20.
4. Sjekk visuelt med Playwright (iPhone-størrelse) når UI endres.
5. Commit, push til arbeidsbranchen og til `main`.

## Arbeidsform
- Én sak av gangen, kort rapport etter hver. Ikke spør om lov til å starte neste sak.
- Aldri be om eller ta imot hemmeligheter i chat. Destruktive handlinger i produksjon gjør brukeren selv.
