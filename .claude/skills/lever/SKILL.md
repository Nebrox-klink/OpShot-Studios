---
name: lever
description: Lever en ferdig endring i Tenata (PERFORMANCE_COACH): bump versjon, bygg, test, logg, commit og push til arbeidsbranchen og main. Bruk når en sak er ferdig.
---
# Levering av en endring i Tenata

Kjør fra `PERFORMANCE_COACH/`. Stopp og meld fra hvis et steg feiler.

1. **Versjon.** Les nåværende N: `grep -o "pc-v[0-9]*" app/sw.js`. Sett N+1 begge steder:
   `sed -i "s/pc-vN/pc-vN+1/" app/sw.js` og `APP_VERSION = 'N+1'` i `app/src/00-kjerne.js`.
2. **Bygg.** `npm run build && node --check app/app.js`
3. **Test.** `npm test 2>&1 | grep -c bestått` skal gi 20. Ved feil: `npm test` og rett opp.
4. **Oversettelser.** Har endringen ny brukertekst uten rad i `app/i18n-data.js`, la agenten `oversetter` legge dem inn
   og kjør steg 2 og 3 på nytt.
5. **Visuelt.** Ved UI-endringer: la agenten `skjermsjekk` ta bilder av de berørte skjermene, og se på dem selv.
6. **Logg.** Legg én linje øverst under «Leveranser» i `docs/FREMDRIFT.md`: `- vN+1 (dato): hva som er endret`.
   Har du tatt et valg en senere økt bør kjenne til, legg det i `docs/BESLUTNINGER.md`.
   Har du lært noe som gjør neste levering lettere, rett denne filen eller `CLAUDE.md`.
7. **Commit og push.** Norsk commit-melding som slutter med `(vN+1)`. Så
   `git push -u origin <arbeidsbranch>` og `git push origin HEAD:main`.
8. **Rapport.** Kort på norsk: hva som er endret, versjon, tester, og hva brukeren eventuelt må gjøre selv.
