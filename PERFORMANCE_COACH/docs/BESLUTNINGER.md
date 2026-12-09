# Beslutninger

Valg som en ny økt bør kjenne til. Hvorfor, ikke bare hva.

- **Ingen emojier.** Kun egne SVG-symboler via `glyph()`. Brukerens faste regel.
- **`app/app.js` er generert** fra `app/src/NN-*.js`. Rediger delene, kjør `npm run build`.
- **Anatomimodellen bygges fra BodyParts3D** med `scripts/build-anatomy.mjs` til `app/vendor/anatomy/anatomy4.glb`.
  Farger, glatting, skyggelegging (AO) og ansiktsfarger bakes inn i filen; klienten farger bare trente muskler oppå.
- **Muskellys** regnes ut i `model.js` (`regionProgress`, `exerciseStimulus`): effektive sett per muskelgruppe,
  vektet etter innsats og dagens kosthold. `FULL_SETS = 40` gir full farge.
- **Ingen hud på anatomifiguren.** Hud på hode, hender og føtter og egne bryst så feil ut (brukerens tilbakemelding). Kvinneversjonen skilles bare med kroppsform.
- **3D-omgivelsene er alltid mørke**, uavhengig av lyst eller mørkt tema.
- **Sosial profil er på som standard.** Oppsettet vises én gang etter introen.
- **Agenter:** rutinejobber (oversettelser, skjermbilder) kjøres med en billigere modell via `.claude/agents/`.
  Selve endringene gjøres én sak av gangen, fordi de berører de samme filene.
