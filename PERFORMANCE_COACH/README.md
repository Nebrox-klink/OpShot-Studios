# Performance Coach

Personlig oppfølgingsapp for toppidrett og prestasjon. Dekker dagens beredskap, belastningsstyring,
testing, mål, skader, vektkontroll (kampsport) og ukentlig trenerdialog.

Appen er laget for idretter med høy belastning og tett oppfølging: fotball, MMA, brasiliansk jiu-jitsu,
boksing, judo og bryting.

## Kjør appen

Ingen installasjon. Åpne `index.html` i en nettleser, eller start en enkel server:

```bash
cd PERFORMANCE_COACH
python3 -m http.server 8080
```

Gå deretter til `http://localhost:8080`. Velg **Data → Last inn demodata** for å prøve appen med fiktive data.

Tester for beregningsmodellen:

```bash
node PERFORMANCE_COACH/tests/model.test.js
```

## Struktur

| Fil | Innhold |
|---|---|
| `index.html` | Skall og navigasjon |
| `app.css` | Stil |
| `app.js` | Visninger, skjemaer, lagring (localStorage), grafer |
| `model.js` | Ren beregningsmodell: belastning, beredskap, vekt, veiledning, demodata |
| `tests/model.test.js` | Enhetstester for modellen (kjører i Node) |

Modellen er uten avhengigheter og kan gjenbrukes i andre verktøy.

## Oppfølgingssyklus

1. **Daglig innsjekk.** Søvn, søvnkvalitet, energi, muskelømhet, humør, stress, valgfri HRV og kroppsvekt,
   samt smerte i aktive skader. Gir beredskapsskåre og trafikklys.
2. **Etter hver økt.** Session-RPE (CR-10) og varighet. Belastning = RPE × minutter. Sprinter eller runder registreres.
3. **Ukentlig.** Ukeoppfølging med trener: ukens data beregnes automatisk, og utøver og trener vurderer progresjon,
   søvn, helse, motivasjon og kvalitet (1–10), med høydepunkter, utfordringer, fokus og tilbakemelding.
4. **Hver 4.–6. uke.** Testbatteri med sammenligning mot forrige måling. Testene er idrettsspesifikke:
   fotball bruker bl.a. Yo-Yo IR1 og sprint 30 m, kampsport bruker bl.a. grip, plank og Nordic hamstring.
5. **Fasebevisst planlegging.** Velg aktiv fase (grunnlag, akkumulering, transmutering, realisering, taper, overgang).
   Fasen gir et veiledende ACWR-område som vises i dashbordet.

## Modell og terskler

Alle terskler er veiledende og bør tilpasses utøver og fagmiljø.

**Belastning**
- Session-RPE-belastning: RPE × varighet (Foster et al., 2001).
- Akutt og kronisk belastning: eksponentielt vektet glidende gjennomsnitt, 7 og 28 dager.
- ACWR = akutt / kronisk. Soner: under 0,8 lav, 0,8–1,3 optimal, 1,3–1,5 forhøyet, over 1,5 høy.
  ACWR-tolkning er omdiskutert (Impellizzeri et al., 2020), og den brukes derfor som ett signal blant flere.
- Monotoni = gjennomsnitt / standardavvik for 7 dager. Strain = ukebelastning × monotoni. Monotoni over 2,0 gir varsel.

**Beredskap (0–100)**
- Søvn (timer), søvnkvalitet, energi, muskelømhet, humør og stress skåres 1–5 (5 = best) og gjøres om til 0–100.
- HRV under 7-dagers baseline trekker poeng: −8 ved fall på 10–20 %, −15 ved over 20 %.

**Trafikklys**
- Rød: smerte 7/10 eller høyere, eller beredskap under 40.
- Gul: smerte 4–6/10, beredskap under 60, eller ACWR over 1,5.
- Grønn: ellers.

**Vektkontroll (kampsport)**
- Veiledende terskler: over 0,5 % kroppsvekt per dag eller over 3 % totalt gir middels risiko.
  Over 1 % per dag eller over 5 % totalt, eller passert veiedato uten måltall oppnådd, gir høy risiko.
- Appen erstatter ikke medisinsk eller ernæringsfaglig vurdering.

**Periodisering**
- Blokkmodell med akkumulering, transmutering og realisering (Issurin, 2010; Bompa & Haff, 2009).
- Taper: reduksjon av volum med ca. 40–60 % og opprettholdt intensitet (Bosquet et al., 2007).

## Kilder brukt som bakgrunn

- Issurin VB (2010). New horizons for the methodology and physiology of training periodization. *Sports Medicine*.
- Bompa TO, Haff GG (2009). *Periodization: Theory and Methodology of Training*, 5. utg.
- Haff GG, Triplett NT (red.) (2016). *Essentials of Strength Training and Conditioning*, 4. utg. NSCA.
- Foster C et al. (2001). A new approach to monitoring exercise training. *J Strength Cond Res*.
- Gabbett TJ (2016). The training–injury prevention paradox. *Br J Sports Med*.
- Impellizzeri FM et al. (2020). Acute:chronic workload ratio: conceptual issues and fundamental pitfalls. *Int J Sports Physiol Perform*.
- Hooper SL, Mackinnon LT (1995). Monitoring overtraining in athletes. *Sports Medicine*.
- Kellmann M et al. (2018). Recovery and performance in sport: consensus statement. *Int J Sports Physiol Perform*.
- Halson SL (2014). Sleep in elite athletes and nutritional interventions. *Sports Medicine*.
- Bosquet L et al. (2007). Effects of tapering on performance: a meta-analysis. *Med Sci Sports Exerc*.
- Bangsbo J, Mohr M, Krustrup P (2006). Physical and metabolic demands of training and match-play in the elite football player. *J Sports Sci*.
- Reale R et al. (2017). Acute weight loss strategies for combat sports and applications to Olympic success. *Int J Sports Physiol Perform*.

Referansene er brukt som bakgrunn for modell og terskler, og bør verifiseres før formell bruk.
Appen er ikke et klinisk verktøy.

## Personvern og begrensninger

- Helsedata er sensitive. Appen lagrer alt i nettleserens localStorage og sender ingenting til eksterne tjenester.
  Eksporter og lagre filer med varsomhet, og slett data når utøveren avslutter oppfølgingen.
- Ved bruk for flere utøvere i en organisasjon bør det vurderes behandlingsgrunnlag og rutiner etter personvernregelverket,
  for eksempel GDPR artikkel 9 for helseopplysninger.
- Appen er beslutningsstøtte. Smerte, skade og vekt skal følges opp av trener, lege, fysioterapeut og ernæringsfysiolog.
- Modellen er bygget for oversiktlig oppfølging, ikke for å erstatte fagfolk.

## Mulige neste steg

- Import av GPS- og pulsdata (CSV) for ytre og indre belastning.
- Flere utøvere med egne profiler og trenervisning.
- Automatisk generering av uke- og øktplaner ut fra fase og beredskap.
- Synkronisering mot en backend med innlogging, hvis appen skal brukes i team.
