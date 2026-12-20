# Tenata: design- og UX-standard

Styrende dokument for hvordan appen skal fungere for brukeren. Bygger på metoden
«Application Design and UI/UX Development Methodology» (desember 2026), anvendt på Tenata.

Prinsippet: koden viser hva appen gjør i dag. Dette dokumentet sier hva brukeren skal få til, og hvordan appen
skal støtte det. Ingen av dem godtas ukritisk som fasit for den andre.

Status: **utkast 1, 18. des. 2026.** S1–S7 (v182–v190) er godkjent. Bygger på en gjennomgang av v181 i iPhone-størrelse med demodata
(fanene Hjem, Plan, Logg, Oppfølging og Mer). Ingenting her er godtatt før brukeren har sagt ja.

---

## 1. Hvem og hva

| Bruker | Hva de prøver å få til |
|---|---|
| Utøver (mosjonist til toppidrett, også unge) | Trene riktig mengde, bli bedre, unngå skader, spise nok til treningen |
| Trener | Se hvordan utøverne har det, justere planen, gripe inn tidlig |
| Forelder | Se at barnet har det bra og ikke trener eller spiser feil, uten å overvåke alt |

Et godt utfall for utøveren er å vite **hva jeg skal gjøre i dag og hvorfor**, få gjort det, registrere det på
under ett minutt, og se over tid at det virker.

## 2. Brukerreiser (aktiviteter, ikke skjermer)

Arbeidet deles i fem slag, som metoden krever:

| Slag | Utøveren gjør | Hvor ofte |
|---|---|---|
| Daglig bruk | Sjekker dagen, trener, registrerer økt og mat, svarer på hvordan dagen var | Hver dag |
| Oppsett | Profil, normal uke, mål, skader, klokker, abonnement | Sjelden |
| Inngrep | Endrer planen ved sykdom, skade, reise, konkurranse eller dårlig dagsform | Noen ganger i måneden |
| Vurdering | Ser om uka og formen går riktig vei | Ukentlig |
| Fordypning | Graver i tester, mønstre, næringsstoffer, 3D-anatomi | Når de lurer på noe |

**R1. Morgen: hva gjør jeg i dag?**
Våkner, svarer kort på søvn og form, og får ett tydelig svar: gjennomfør planen, gjør den lettere, eller hvil,
med én setning om hvorfor. Trenger: dagens plan, dagsform, aktive skader og belastningen siste uke.
Bestemmer: følge, justere eller hoppe over.

**R2. Etter økta: registrer den.**
Én handling fra hvor som helst. Den planlagte økta er forhåndsutfylt, så brukeren bare bekrefter tid og hvor
hardt det var. Trenger: hva som var planlagt. Bestemmer: hvor tung økta faktisk var.

**R3. Måltid: registrer mat.**
Bilde, strekkode, søk eller nylig brukt. Starter på én normal porsjon, kan justeres. Trenger: hva som mangler i
dag sett mot treningen.

**R4. Søndag: legg neste uke.**
Ser normal uke og kalender (konkurranser, reiser), legger uka inn i planen, og får beskjed om hardt og lett ligger
riktig.

**R5. Noe skjer: skade, sykdom eller reise.**
Registrerer det én gang. Planen, dagens råd og treningsforslagene tar hensyn til det med en gang.

**R6. Trener følger opp.**
Ser hvem som trenger oppmerksomhet nå, åpner én utøver, justerer, sender melding.

## 3. Mønstre fra modne apper

Basert på generell kunnskap om etablerte treningsapper (TrainingPeaks, Strava, Garmin Connect, WHOOP, Oura,
MyFitnessPal, Apple Fitness). Dette er ikke en ny gjennomgang av dem. Vi lærer av samspillsmønstrene, ikke av
utseendet.

| Mønster | Eksempel | Vurdering for Tenata |
|---|---|---|
| Ett dagssvar øverst (beredskap + anbefaling) | WHOOP, Oura | **Ta i bruk.** Hjem har dagsform, men svaret er spredt over mange kort |
| Kalender som sannhet for plan mot gjennomført | TrainingPeaks | **Ta i bruk.** Plan og gjennomføring bør vises på samme økt |
| Registrering fra planlagt økt med ett trykk | TrainingPeaks, Garmin | **Tilpass.** Logg starter i dag med et tomt skjema |
| Måltidsliste med nylig brukt og strekkode | MyFitnessPal | **Har.** Behold |
| Én FAB for å legge til | mange | **Har.** «Logg» i midten. Andre veier til det samme bør bort |
| Feed og sosialt på forsiden | Strava | **Avvis på Hjem.** Hører hjemme under Oppfølging |

## 4. Samspillsarkitektur

### 4.1 Slik er det i dag (v181)

```
Hjem ........ dagsform, mål, melding, logg, mat, søk mat, dagbok, søvn, puls, kosthold, koble til,
              helhetsvurdering, i dag, dagens råd, langsiktig råd, belastning, dagsform over tid, siste økter
              (21 seksjoner, rundt 9 000 px høy på iPhone)
Plan ........ uke/dag, ukestruktur, dager, maler og kopiering
Logg (+) .... Økt | Mat
Oppfølging .. innsjekk, trener, mål og skader, tester, ukestruktur, denne uka, dagens svar, vekt, venner,
              mønstre, kartlegging
Mer ......... profil, innstillinger, abonnement, venner, foreldre, konto, moderator, klokker, om appen
```

### 4.2 Slik bør det være (forslag)

| Fane | Spørsmål den svarer på | Øverst | Bak et trykk |
|---|---|---|---|
| **I dag** (Hjem) | Hva gjør jeg nå? | Dagssvaret (R1), dagens økter, hva som mangler av mat | Helhetsvurdering, belastning over tid, langsiktige råd |
| **Plan** | Hva skal skje? | Uka med plan og gjennomføring på samme rad | Ukestruktur, maler, kalender |
| **Logg** (+) | Hva skjedde? | Den planlagte økta forhåndsutfylt, ellers tomt skjema; mat | Runder og puls, detaljer |
| **Oppfølging** | Går det riktig vei? | Innsjekk-rekke, mål, tester, trener | Mønstre, anatomi, venner, kartlegging |
| **Mer** | Oppsett | Profil, abonnement, tilkoblinger | Konto, moderator |

Regler:
- **Forelderen viser betydningen, barnet viser innholdet.** Et kort på Hjem sier status og hvorfor. Tallene ligger
  ett trykk inn.
- **Én vei inn per aktivitet,** og den ligger der aktiviteten hører hjemme. Snarveier er greit, men bare der de
  sparer et trykk i en daglig reise.
- **Kontekst bevares.** Tilbake fra en detalj lander på samme sted, med samme uke, dag og filter.
- **Fullstendig er ikke det samme som samtidig.** Alt skal kunne nås. Ikke alt skal vises på én gang.

## 5. Brukerens hensikt foran implementasjonen

Hver kontroll prøves mot tre spørsmål:
1. Betyr den noe for brukeren?
2. Skal brukeren møte den i denne aktiviteten?
3. Gjør koden faktisk det brukeren tror?

Funn i dag:
- **RPE vises rått** («RPE 6», «RPE 8») i plan og lister. Fagfolk forstår det, en 14-åring gjør ikke det. Vis
  «hard», «moderat» eller «rolig», og ha tallet bak et trykk.
- **Belastningstall vises rått** («2 820 planlagt belastning», «2 375»). Tallet er RPE × minutter og sier lite
  alene. Vis det mot brukerens normale nivå: «litt over vanlig».
- **«Ukestruktur» og «Plan» er to modeller av samme uke** som ikke speiler hverandre. Ukestrukturen viser økter
  som ikke ligger i planen, og Oppfølging sier «Ingen økter planlagt ennå». Dette er et produktgap (G2), ikke et
  ordvalg.

## 6. Ordliste (styrende)

Ett begrep per ting. Nye ord krever en bevisst endring her.

| Begrep | Betyr | Brukes ikke om |
|---|---|---|
| **Økt** | Én treningsøkt, planlagt eller gjennomført | Dagen som helhet |
| **Plan** | Det som er satt opp for bestemte datoer | Normaluka |
| **Normal uke** | Brukerens vanlige uke (søvn, skole/jobb, faste økter), gjentas hver uke | En bestemt uke |
| **Ukestruktur** | Visningen av en bestemt uke bygd fra normal uke + plan + kalender | Egen datamodell |
| **Mal** | Lagret uke eller økt som kan brukes igjen | Normal uke |
| **Logg** (verb) | Registrere noe som har skjedd | Å planlegge |
| **Innsjekk** | Det korte daglige svaret om søvn, form og kropp | Kartleggingen |
| **Dagsform** | Tallet 0–100 regnet ut fra innsjekk og belastning | Innsjekken selv |
| **Kartlegging** | Den lengre profilen («Hvordan har du det egentlig?») | Daglig innsjekk |
| **Belastning** | Hvor tungt det har vært, regnet fra tid og innsats | Intensitet i én økt |
| **Intensitet** | Hvor hard én økt er: rolig, moderat, hard, maks | Belastning over tid |
| **Porsjon** | Én normal servering av matvaren (se v179) | Hele pakken eller retten |
| **Trener** | Personen som følger en utøver. Abonnementet heter også Trener; skriv «abonnementet Trener» når det kan misforstås | «Coach» (bare i engelsk tekst og i koden) |
| **AI-trener** | Rådene fra Claude i appen | Treneren (personen) |
| **Forelder** | Personen som ser til et barn som trener. Også eget valg ved registrering | «Foresatt», «verge» |

Avvik å rydde i:
- ~~**«Coach» og «Trener»** brukes om hverandre.~~ Besluttet i S6: rollen heter «Trener» (v187). All norsk
  brukertekst er byttet, også «AI-coach» → «AI-trener» og visningsvalget i Mer. Koden beholder `coach`.
- **«Dagens svar»** (Oppfølging) og **«Innsjekk»** er samme ting med to navn.
- ~~**«Dagbok»** (knapp på Hjem) og **«Logg» → Mat** fører til det samme.~~ Knappen heter «Mat» fra v185.
- **«Melding / Trener»**-flisen på Hjem viser «Trener · Koble til» for en bruker uten trener. Den er et oppsettsvalg,
  ikke en melding.

## 7. Avgrensede samspillsstudier

Appen deles i aktiviteter. Hver studie følger metodens sju steg og må godtas før neste starter. Godtatte
studier bygges videre på, ikke tegnes om.

| # | Studie | Reiser | Hvorfor i denne rekkefølgen |
|---|---|---|---|
| S1 | **Dagen i dag**: dagssvar, dagens økter, hva som mangler | R1 | Størst sprik i dag (G1), og alle bruker den daglig |
| S2 | **Logg fra plan**: ett trykk fra planlagt økt til registrert | R2 | Bygger på S1; fjerner tomt skjema |
| S3 | **Én uke, én sannhet**: plan, ukestruktur og normal uke | R4 | Løser G2; trengs før S5 |
| S4 | **Mat i dag** | R3 | Porsjonslogikken (v179) og matbilde (v181) er nylig rettet; trenger helheten |
| S5 | **Noe skjer**: skade, sykdom, reise | R5 | Krever S1 og S3 |
| S6 | **Trener følger opp** | R6 | Egen bruker; tar ordlisten (Coach/Trener) først |
| S7 | **Forelder** | – | Egen bruker; bygger på dagssvaret fra S1 og sykdom/skade fra S5 |

Hver studie gir: et kjørbart eksemplar i appen bak et flagg eller på en egen gren, testet med minst tre ekte
scenarioer (ny bruker uten data, vanlig uke, uke med skade eller konkurranse). Simulert oppførsel merkes tydelig.

### 7.1 S1 Dagen i dag: levert i v182, godkjent

- **Modell:** `PC.dayDecision(S, planlagt, ekstra)` gir ett svar: `hvil`, `lettere`, `tilpass`, `plan`, `fri`, `tren`
  eller `innsjekk`. Svaret har anbefalt intensitet (lett til maks), et tak og begrunnelser.
- **Rekkefølge:**
  1. syk eller mye vondt (hvil)
  2. aktiv skade eller noe vondt (maks moderat)
  3. lav dagsform, rask økning i belastning eller slitent nervesystem (maks moderat)
  4. dagsform
  5. til slutt holdes svaret opp mot dagens plan
- **Ukjent plan:** er planen ikke lastet, sier svaret ingenting om plan.
- **Hjem:**
  - Dagsformkortet viser «Anbefalt i dag: Moderat» når noe holder intensiteten nede, med første begrunnelse.
  - «Dagens råd» starter med samme svar i full lengde.
  - «Ingen varsler. Gjennomfør planlagt økt» er borte.
- **Scenarioer testet i nettleseren** (demodata, god dagsform 78):
  - skade og ingen plan: «Ingen økt planlagt i dag. Aktiv skade: Kne», anbefalt moderat
  - skade og hard plan: «Gjør dagens økt lettere», anbefalt moderat
  - ingen skade og hard plan: «Gjennomfør planen», klar for hard
- **Modelltest:** 13 tilfeller, blant annet syk, mye vondt, rask belastningsøkning, ingen innsjekk og ferdige økter.
- **Ikke med i S1:**
  - ~~Coachens utøverliste bruker fortsatt bare trafikklyset (S6).~~ Rettet i S6.
  - Rå tall i rådene (ACWR) hører til G4.

### 7.2 S2 Logg fra plan: levert i v183, godkjent

- **Logg (Økt):** kortet «Planlagt i dag» ligger øverst og viser dagens treningspunkter som ikke er gjort.
  - Har punktet tid og RPE: «Gjennomført som planlagt» lagrer økta med planens tid, RPE og tittel,
    krysser av planpunktet og knytter økta til det. «Juster» åpner steg 2 med planens verdier.
  - Mangler RPE: «Logg økta» åpner steg 2, så utøveren velger hvor hard den var. Appen gjetter ikke intensitet.
  - Logget økt blir stående i kortet som «Logget · 50 min · RPE 7» med «Endre» (åpner øktarket, der den kan slettes).
- **Vises ikke:** for coach, når planen ikke er lastet, når Plan står på en annen uke, eller når ingenting er planlagt.
- **Testet i nettleseren:** to planlagte økter og et notat. Notatet vises ikke. Etter ett trykk står økta i loggen
  (`Styrke underkropp, styrke, 50 min, RPE 7`, med `planId`) og planpunktet er `done`.
  Sparring uten RPE går til steg 2 med «Fra planen: Sparring».
- **Ikke med i S2:** gårsdagens planlagte økter vises ikke i kortet; de logges fortsatt fra Plan.

### 7.3 S3 Én uke, én sannhet: levert i v184, godkjent

- **Regel:** har uka minst én treningsøkt i planen, er planen sannheten for uka. Ellers viser ukestrukturen
  appens forslag bygd fra normal uke, som før. Notater i planen teller ikke.
- **Modell:** `PC.weekStructure(..., { plan })` gir `mode: 'plan'` og bruker planens økter med tid, minutter og
  intensitet (RPE 7+ hard, 4 og lavere rolig, ellers middels). Faste økter fra normal uke og egne forslag tas ikke med.
  Skole, jobb, søvn, kalender og måltider kommer fortsatt fra normal uke, og måltidene legges rundt planens økter.
  Tipsene sammenligner planen med det som passer (antall, harde økter, to harde på rad).
- **Klient:** `WeekPlans.get(mandag)` (01) er felles kilde for planen i en uke. Ukestrukturen, kapselen og
  «Denne uka» på Oppfølging og dagens råd på Hjem leser herfra, uavhengig av hvilken uke Plan-fanen står på.
  Cachen tømmes når planen endres.
- **Ukestruktur i planmodus:** merket «Viser planen», kortet «Uka følger planen din» med «Åpne Plan», dagsmerkene
  kan ikke endres (det gjøres i Plan), og knappen heter «Legg inn appens forslag» (åpner valgene fra v180).
- **Testet:** normal uke med klubbtrening tirsdag og torsdag, og en plan med tre økter og et notat.
  Oppfølging sa «0 av 3 økter fullført» uten at Plan-fanen var åpnet, kapselen «3 økter i uka», ukestrukturen
  de samme tre øktene, og Plan de samme. Neste uke (uten plan) viser forslaget med klubbtreningen.
  Modelltest for regelen.
- **Ikke med i S3:** trenerens visning av utøverens uke bruker fortsatt bare Plan. Rettet: treneren ser ukestrukturen fra v188.

### 7.4 S4 Mat i dag: levert i v185, godkjent

- **Funn før S4:** dagsmålet regnet bare med planlagte økter når Plan-fanen sto på denne uka, og når én økt var
  logget i dag, ble resten av dagens plan ignorert. Mat sa ikke når man burde spise rundt økta, og det man pleier
  å spise lå bare inne i søket.
- **Dagsmålet:** bruker `WeekPlans` (S3). I dag og fremover teller loggede økter pluss planlagte som gjenstår.
- **Rundt økta** (`PC.fuelAround`): neste økt i dag med klokkeslett. Før: måltid med karbohydrater 2–3 timer før
  (konkret tid), eller noe lett når det er under to timer igjen. Etter: protein og karbohydrater innen en time
  (konkret tid). Uten tid i planen: samme råd uten klokkeslett. Forsvinner når dagens økter er over eller gjort.
- **Nylig brukt** øverst i Mat: de åtte siste matvarene som knapper. Ett trykk åpner mengden (sist brukte mengde
  eller én normal porsjon), og maten havner i måltidet som passer klokka.
- **Ordliste:** «Dagbok» på Hjem heter «Mat».
- **Testet i nettleseren:**
  - Ny bruker uten data: ingen rundt økta og ingen nylig brukt, bare «Få ditt eget dagsmål».
  - Vanlig dag med Plan-fanen på neste uke: «Planlagt treningsdag: 1 økt» og «Rundt økta: Sparring».
    Havregryn fra Nylig brukt ga 60 g i Kveldsmat med to trykk.
  - Én økt logget og én planlagt: «Treningsdag: 2 økter», rundt økta for den planlagte.
  - Modelltest for tidene.
- **Ikke med i S4:** matbildet (G7) ble bekreftet å virke i produksjon 20. des. 2026, og G7 er lukket.

### 7.5 S5 Noe skjer: levert i v186, godkjent

- **Funn før S5:** skade lå under Mål og skader og påvirket bare dagens råd. «Syk» fantes bare som merke i
  ukevurderingen, ikke som noe man registrerer når det skjer. Reise påvirket bare appens ukeforslag. Ingen av dem
  endret planen.
- **Inngang:** «Noe skjer?» på Hjem rett under dagssvaret. Arket har tre valg: skade eller vondt (skadearket),
  syk (forkjølet over halsen, eller feber og syk i kroppen) og reise (kalenderarket med reise valgt).
- **Sykdom:** `state.illness = { from, kind, until }`, registrert én gang. `PC.illnessOn` gjelder til «Frisk igjen»,
  høyst 14 dager. Feber gir hvil (sone 0), forkjølelse maks rolig. Dagens svar (S1) leser det uten innsjekk.
- **Planen:** `PC.planConflicts` finner planlagte økter som ikke passer, i dag og en uke frem:
  - syk: i dag og to dager til; feber gir RPE 1 og 20 min, forkjølelse RPE 3 og høyst 30 min
  - aktiv skade: harde økter (RPE 7+) blir moderate (RPE 5)
  - reise: harde økter på reisedager blir RPE 4 og høyst 45 min
  Hjem viser dem med «RPE 8 → 1 · 50 → 20 min». «Juster øktene» legger forslaget inn med ett trykk og skriver
  «Justert: …» i kommentaren. Trenerens økter endres ikke; brukeren får beskjed om å si fra.
- **Testet i nettleseren:**
  - Ny bruker: «Noe skjer?» vises; arket åpnes med tre valg.
  - Feber med hard økt i dag: dagssvaret går til hvil, to økter foreslås og justeres, «Frisk igjen» gir god dag tilbake.
  - Aktiv skade: to harde økter (i dag og neste tirsdag) blir RPE 5, rolig jogg står.
  - Modelltest for sykdom, skade og reise.
- **Ikke med i S5:** ukestrukturen i planmodus viser ikke konfliktene; justeringen gjøres fra Hjem. Feilen der
  bare første økt ble justert (cachen ble tømt mellom lagringene) er rettet før levering.

### 7.6 S6 Trener følger opp: levert i v187–v188, godkjent

- **Funn før S6:** rollen het «Coach» noen steder og «Trener» andre steder, også på samme skjerm. Trenerens
  utøverliste sorterte bare på trafikklyset, så en utøver som hadde meldt seg syk eller hadde en hard økt i dag
  med aktiv skade, kunne stå som «Klar». Treneren så ikke utøverens dagssvar.
- **Navn (G6):** «Trener» i all norsk brukertekst, i oversettelsesnøklene og på serveren. Engelsk beholder «coach».
- **Hvem trenger deg nå:** serveren regner `attention` i utøversammendraget med samme regler som utøverens Hjem
  (`dayDecision`, `illnessOn`, `planConflicts`):
  - 0 Trenger deg nå: syk med feber, mye vondt, rødt
  - 1 Følg med: forkjølet, økter som bør justeres, planen er hardere enn dagsformen, aktiv skade, gult
  - 2 Ikke sjekket inn i dag
  - 3 Ser bra ut
  Oversikten sorterer etter nivået, fargen på ruten følger det, og teksten under navnet er første grunn.
- **Én utøver:** kortet øverst viser grunnene, dagens svar og øktene som bør justeres («RPE 8 → RPE 1 · 20 min»).
  «Juster øktene» legger forslaget inn på øktene treneren selv har lagt inn. Utøverens egne økter kan bare
  utøveren endre; kortet sier det og peker på Melding.
- **Testet i nettleseren** med tre utøvere: syk med to treneroppsatte økter (rød, «Syk», justert til RPE 1 og
  20 min med ett trykk), kneskade med egne harde økter (gul, «Økter bør justeres (2)», ingen knapp, beskjed om
  melding) og en uten noe (grønn, «Klar»). Oversikten sier «2 trenger deg nå».
- **Ukestruktur hos treneren (v188, etter tilbakemelding):** valgt utøver har «Plan | Ukestruktur». Ukestrukturen
  hentes fra `GET /api/athletes/:id/week?mon=` og regnes på serveren med samme `weekStructure` som utøveren ser:
  utøverens normale uke eller tilpasning for uka, kalender og plan. Søvn, økter, harde økter, hviledager, tidslinje
  per dag og advarslene. Trykk på en dag viser hele dagen. Bare lesing; mangler normal uke, står det.
- **Testet i nettleseren (v188):** syk utøver uten normal uke: «Viser planen», merket om manglende normal uke,
  økta i dag som Rolig etter justeringen, og dagsvisningen åpnes.

### 7.7 S7 Forelder: levert i v190, godkjent

- **Funn før S7:** en forelder måtte registrere seg som utøver, gå gjennom oppstart og kartlegging, og finne
  barna under Mer → Foreldre. Barnesiden startet med dagsformtallet og belastningsforholdet, som en forelder ikke
  vet hva betyr. Den sa ingenting om sykdom eller hva som kom denne uka.
- **Eget valg ved registrering:** «Forelder» er det tredje valget. Kontoen er en utøverkonto med `parentMode`, uten
  oppstart, kartlegging eller sosialt oppsett. Faner: Hjem og Mer. «Vil du logge din egen trening?» i Mer slår på hele
  appen (og starter introen). En utøver med barn og ingen egne økter kan gå andre veien med «Bare vis barna mine».
- **Hjem viser barna:** ett kort per barn med status i dag og hvorfor, neste hendelse og «Har spist lite» ved behov.
  Venter et barn på å godkjenne, står det. Uten barn står koble-til-skjemaet med stegene.
- **Status med samme regler som barnet ser** (`parentStatusOf` på serveren, fra `dayDecision`, sykdom og skade):
  Syk, Forkjølet, Mye vondt i dag, Hviledag, Trener rundt en skade, Roligere enn planlagt, Litt sliten, Ikke sjekket
  inn, Klar for trening, Fridag. Feltet heter `today` i listen, så det ikke krasjer med lenkens egen `status`.
- **Barnesiden:** status og hvorfor øverst, så «Denne uka» (dagstripe med harde og rolige økter, antall, dager uten
  planlagt økt, hendelser de neste 14 dagene; på søndager «Neste uke»), så belastning med ord. Tallene ligger bak «Se tallene». Innholdet i
  øktene, notater, vekt, syklus, meldinger og hva som er spist er fortsatt private.
- **Testet i nettleseren:** forelder registrert som Forelder (ingen oppstart, to faner), ett barn syk med feber (rød,
  «Syk»), ett klar med plan og regionsmesterskap (grønn, «Klar for trening», hendelsen som merke), barnesiden for
  begge, og «Vil du logge din egen trening?» som gir fem faner og intro.

### 7.8 G4 Råtall: levert i v192, godkjent

- **Funn:** RPE-tallet sto på planpunkter, logget økt, siste økter, forslag til økter, ukestruktur og øvelser.
  Belastningskortet på Hjem viste «RPE × minutter», to belastningssummer og forholdet 1,05, og fasemålet som
  «mål 0,8–1,3». Logg-skjemaet viste belastningen som et tall.
- **Ord først:** intensitet vises med de samme ordene som i skjemaet (Lett, Rolig, Hardt, Veldig hardt, Maks) via
  `intWord`. Justeringer sier «Hardt → Lett». Belastningskortet sier hvordan uka er mot ditt vanlige nivå
  («Som vanlig», «Litt mer enn vanlig» … «Mye mer enn vanlig»), med en setning om hva det betyr og en skala med
  Mindre, Som vanlig og Mer. Fasemålet står i ord. Logg sier om økta er lettere, som eller tyngre enn en vanlig økt.
- **Tall bak et trykk:** summene, forholdet og forklaringen av RPE ligger under «Se tallene». Skjemaene beholder
  RPE-skalaen, og treneren ser fortsatt tallene.
- **Testet i nettleseren:** Hjem, Plan, Logg og Oppfølging med demodata har ingen RPE, «×» eller belastningsforhold
  i synlig tekst.

### 7.9 G5 Hjem svarer på «hva nå»: levert i v193, godkjent

- **Funn:** Hjem var 4,9 skjermhøyder på iPhone med full data. Under dagens råd lå langsiktig råd, belastningskortet,
  dagsform over tid, helhetsvurderingen og siste økter, og dagens plan sto under helhetsvurderingen.
- **Rekkefølge etter «hva nå»:** dagsform og dagens anbefaling, «noe skjer» (sykdom, skade, økter som bør justeres),
  dagens plan, dagens råd. Så mat, rutene, fokusområder og Koble til.
- **Flyttet til Oppfølging** under «Uka di og trendene»: langsiktig råd, belastning, dagsform over tid,
  helhetsvurdering og siste økter. Hjem har et kort som peker dit.
- **Bak et trykk:** Hjem viser det viktigste rådet. Resten ligger under «N råd til».
- **Målt i nettleseren (iPhone 13):** vanlig uke 2,5 skjermhøyder, uke med sykdom og to økter som må justeres
  2,9 (før: 4,9).
- **Rettet samtidig:** `.card.tap` overstyrte flex-oppsettet på kortene fra S7 («Vil du logge din egen trening?»).

### 7.10 Forkjølet er ikke syk: levert i v194

- **Funn (under G5):** med forkjølelse sa kortet riktig «Forkjølet», mens dagens råd sa «krysset av for syk … feberfri
  et døgn», og toppen sa «Du er registrert som syk» ved siden av «Veldig god · Grønn».
- **Rettet:** `dayDecision` merker forkjølelse (`cold`). Toppen viser «Forkjølet · Gul» eller «Syk · Rød» i stedet for
  dagsformnivået, rådet sier «Rolig i dag» med rolig aktivitet ved forkjølelse og «Hvil i dag» med feberfri et døgn
  ved sykdom. Signal- og mønsterrådene følger samme skille.
- **Testet i nettleseren:** begge tilfellene gir samme budskap i toppen, kortet og dagens råd.

## 8. Sannferdig visning

Appen skal skille mellom:
- **Planlagt og gjennomført.** En plan er ikke en økt.
- **Målt og anslått.** Matbilde, porsjoner og kalorier er anslag og skal se ut som anslag.
- **Mangler data og dårlig resultat.** «For lite data» er riktig i dag. Behold det.
- **Bedt om og ferdig.** AI-kall viser fremdrift og en ærlig feil med kode (v181).

Funn i dag (demodata, Hjem):
- Dagsform sier **«Veldig god, tren som planlagt»** og **«Klar for HARD trening»**, mens «I dag» sier
  **«Ingenting planlagt i dag»** og «Langsiktig råd» sier **«Du har en aktiv skade. Tilpass øktene.»** Tre kort
  gir tre ulike svar på samme spørsmål. Se G1.

## 9. Produktgap-register

| ID | Gap | Riktig oppførsel | Reiser | Eier i koden | Avhenger av | Lukket når |
|---|---|---|---|---|---|---|
| **G1** (lukket i v182) | Ingen samlet dagsbeslutning. Dagsform, dagens råd, langsiktig råd og plan regnes hver for seg og kan motsi hverandre | Én funksjon gir dagens svar (følg, lettere, hvil) med én begrunnelse, og tar hensyn til plan, skade, sykdom, dagsform og belastning. Alle kort leser det samme svaret | R1, R5 | `model.js` (`readiness`, `recommendations`, `trainingAdvice`), 02 | – | Modelltest: aktiv skade + god dagsform gir aldri «HARD»; ingen plan gir aldri «som planlagt». Hjem viser ett svar |
| **G2** (lukket i v184) | Plan og ukestruktur er to modeller av uka | Ukestrukturen viser planen når den finnes, normal uke ellers, og sier tydelig hvilket den viser. «Denne uka» på Oppfølging bruker samme kilde | R4 | `model.js` `weekStructure`, 01, 04 | – | Samme uke gir samme økter i Plan, Ukestruktur og Oppfølging (test) |
| **G3** (lukket i v183) | Logg starter tomt selv når økta er planlagt | Logg foreslår dagens planlagte økt(er) først; ett trykk bekrefter, med tid og intensitet fra planen | R2 | 04 `viewOkter`, 01 | G2 | Planlagt økt registreres med to trykk; planpunktet krysses av |
| **G4** (lukket i v192) | Råtall uten mening for vanlige brukere (RPE, belastning) | Ord først, tall bak et trykk; belastning sett mot brukerens eget normalnivå | R1, R4 | 01, 02, 04 | Ordlisten | Ingen rå RPE eller belastningstall på hovedflater |
| **G5** (lukket i v193) | Hjem har 21 seksjoner og flere veier til det samme | Hjem svarer på «hva nå». Det andre flyttes til Oppfølging eller bak et trykk | R1 | 02 | G1 | Hjem er under tre skjermhøyder på iPhone med full data |
| **G6** (lukket i v187) | Rolle- og abonnementsnavn blandes (Coach/Trener) | Ett navn per rolle, ett per plan. Besluttet: «Trener» | R6 | 06, server `tierOf` | – | Ordlisten er fulgt i all brukertekst (sjekkes med grep) |
| **G7** | Matbilde kunne feile uten forklaring | Fremdrift, ærlig feil med kode, nytt forsøk | R3 | `server/ai.js` | – | **Lukket.** Rettet i v181, bekreftet i produksjon av brukeren 20. des. 2026 |

## 10. Visuell disiplin

Dagens designsystem beholdes: mørkt grunntema, oransje aksent, egne SVG-symboler og ingen emojier.

Rydding:
- færre kort i kort (Hjem og Oppfølging har kort inni kort)
- ingen gjentatte overskrifter
- «Foreslå økt» står åtte ganger på Plan, én gang per dag; den bør stå én gang
- statusfarger bare der de betyr noe

Sjekkes alltid i iPhone-størrelse og på 320 px, i lys og mørk modus, med tom konto og med full konto.

## 11. Kvalifisering

Hver studie godkjennes når:
- reisen kan fullføres med de tre scenarioene
- tilbake-knapp og fanebytte bevarer uke, dag og valg
- ordlisten er fulgt
- manglende, ugyldige og utdaterte data vises ærlig
- feil kan rettes opp av brukeren
- tidligere godtatt oppførsel er uendret (npm test 20/20 og modelltester)

Et eksemplar som består nettlesertester, beviser ikke at produktet gjør det riktige. Modellen bak skal ha egne tester.

## 12. Samlede styrende dokumenter

Når studiene er godtatt, oppdateres dette dokumentet til gjeldende standard:
- arkitektur
- ordliste
- gap-register med lukkede saker
- kvalifiseringskrav

Deretter leser noen dokumentet med friske øyne før det tas i bruk som fasit.
