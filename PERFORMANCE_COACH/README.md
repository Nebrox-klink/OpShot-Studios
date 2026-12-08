# Tenata

Mobilapp for oppfølging av utøvere: dagsform, belastning, økter, tester, mål, skader, vekt (kampsport)
og ukentlig trenerdialog. Coachen ser et sammendrag og kan lage ukeplaner, etter at utøveren har godkjent tilgangen.

Appen er en progressiv web-app (PWA). Den kan legges til på hjemskjermen på iPhone og Android og
fungerer uten nett for daglig registrering. Den krever ingen app-butikk.

> **Til App Store og Google Play:** følg [STEG_FOR_STEG.md](STEG_FOR_STEG.md). Uten Mac: [IOS_UTEN_MAC.md](IOS_UTEN_MAC.md). Bakgrunn og vurderinger i [STORE_PLAN.md](STORE_PLAN.md).

## Roller og abonnement

| Abonnement | Hva | Pris |
|---|---|---|
| Gratis | All logging lagres og synkes (økter, mat, innsjekk, plan). Ingen dagsform, trender, progresjon eller AI. | 0 kr |
| Utøver (`pro`) | Alt i Gratis + dagsformscore, trafikklys, trender, progresjon, klokker og AI-vurdering. | 20,99 kr/mnd |
| Toppidrettsutøver (`topp`) | Alt i Utøver + videohopp, 3D-anatomi, mønstre, full AI-coach og dobbel AI-kvote. | 23,99 kr/mnd |
| Trener (`coaching`) | Alt + personlig oppfølging av ubegrenset antall utøvere. Utøverne får Utøver inkludert. | 37,99 kr/mnd |

Roller: **Utøver** og **Coach**. Familiemedlemmer bruker en vanlig utøverkonto (eldre «Familie»-kontoer er gjort om til utøvere).
Coacher trenger Coaching for å følge utøvere.

**Moderator:** brukernavnene i `PC_ADMINS` er faste moderatorer, og en moderator kan utnevne flere i appen. De har Coaching inkludert og kan alt en utøver og en coach kan:
logge egne data, lage invitasjonskode, følge utøvere og skrive i ukeplanen deres. Under **Mer → Visning** bytter de mellom
utøver- og coachvisning, og får nøyaktig samme faner og funksjoner som en vanlig utøver eller coach, uansett hvilken rolle kontoen ble laget med.
**Mer → Moderator** viser alle brukere med søk. For hver bruker: gi eller fjern Pro og Coaching (1 måned, 3 måneder, 1 år eller uten slutt),
bytt rolle mellom utøver og coach, gjør til moderator eller fjern, og nullstill passord. Faste moderatorer fra `PC_ADMINS` kan ikke fjernes i appen,
og ingen kan fjerne seg selv (`POST /api/admin/users/:id/role`, `POST /api/admin/users/:id/pro`, `POST /api/admin/users/:id/reset`).

Abonnementene kjøpes i mobilappen via App Store / Google Play (RevenueCat). Serveren får beskjed via webhook
og er den som bestemmer hvem som har hva. Når Coaching utløper, beholdes koblingene, men de er låst.
Admin kan gi Pro eller Coaching manuelt under Mer → Admin.

## Kjør lokalt

```bash
cd PERFORMANCE_COACH && npm ci
node server/server.js
# http://localhost:8080 – åpne i nettleseren, eller legg til på hjemskjermen
```

Tester:

```bash
cd PERFORMANCE_COACH && npm test   # modell, API og det som trengs på nett
```

## Legg den ut på nett (bruk hvor som helst)

Appen må ligge på en server med HTTPS og varig lagring: enten en Postgres-database (`DATABASE_URL`, gratis hos
Neon) eller en varig disk (`PC_DATA`). Oppsettet for [Render](https://render.com) ligger i
`render.yaml` i rotmappen. En `Dockerfile` ligger i denne mappen for Railway, Fly.io eller egen server.

**Render, steg for steg**

1. Lag konto på render.com og koble til GitHub-kontoen som eier repoet.
2. Velg **New → Blueprint**, velg repoet og grenen `main`.
3. Render spør om to verdier:
   - `PC_SIGNUP_CODE`: familiekoden. Den må oppgis for å lage konto. Velg noe som ikke er lett å gjette.
   - `PC_ADMINS`: brukernavnet du selv skal registrere deg med i appen. Admin kan nullstille glemte passord.
4. Godkjenn. Render bygger, kjører testene og starter appen på en adresse som `https://performance-coach-xxxx.onrender.com`.
5. Åpne adressen, lag din egen konto først med brukernavnet du skrev i `PC_ADMINS`.
6. Send adressen og familiekoden til søsknene. De lager konto og legger appen til på hjemskjermen.

**Gratis med varig lagring (Render Free + Neon):** Render Free har ingen varig disk, så dataene lagres i Postgres.
1. Lag gratis konto på [neon.tech](https://neon.tech) → **New project** → region **AWS Europe Central 1 (Frankfurt)**,
   så helsedata ligger i EU.
2. Trykk **Connect** og kopier tilkoblingsadressen (`postgresql://…`). Den er hemmelig.
3. Render → tjenesten → **Environment** → legg til `DATABASE_URL` med adressen → **Save, rebuild and deploy**.
4. Sjekk `https://<adressen>/api/health`: der skal det stå `"storage":"varig"`.

Render Free sover etter 15 minutter uten bruk. Første åpning etter det tar opptil et minutt. Ved lansering bør
serveren flyttes til betalt plan, slik at den ikke sover.

**Andre tjenester (Docker):** bygg med `docker build -t coach PERFORMANCE_COACH`, monter et varig volum på `/data`
og sett `PC_SIGNUP_CODE` og `PC_ADMINS`. Tjenesten må gi HTTPS.

| Miljøvariabel | Betydning |
|---|---|
| `PORT` | Port serveren lytter på (standard 8080). Settes av de fleste tjenester. |
| `DATABASE_URL` | Postgres-adresse (f.eks. fra Neon). Når den er satt, lagres databasen der og hentes ved oppstart. |
| `PC_DATA` | Sti til datafilen. Uten `DATABASE_URL` må den ligge på varig disk. |
| `PC_SIGNUP_CODE` | Registreringskode for å lage konto. Uten den kan hvem som helst registrere seg. |
| `PC_ADMINS` | Brukernavn (kommaseparert) som er moderatorer: alle funksjoner, Coaching inkludert, nullstille passord og gi Pro/Coaching. |
| `PC_RC_WEBHOOK_AUTH` | Hemmelig verdi RevenueCat sender i Authorization-headeren. Uten den virker ikke kjøp. |
| `PC_CORS_ORIGINS` | Ekstra opprinnelser som får kalle API-et (mobilappen er tillatt som standard). |

**Slett konto:** under **Mer → Konto og data**. Sletter bruker, data og alle koblinger.

**Glemt passord:** admin går til **Mer → Admin: brukere og passord** og trykker **Nullstill passord**.
Appen viser et midlertidig passord som gis videre. Personen blir bedt om å velge nytt passord etter innlogging.
Alle kan bytte eget passord under **Mer → Konto og data**.

**Sikkerhetskopi:** hver utøver kan eksportere egne data under Konto og data. Ta i tillegg vare på `db.json`
jevnlig. Neon tar vare på historikk og kan gjenopprette til et tidligere tidspunkt; Render tar øyeblikksbilder av disken.

## Hva som finnes

| Fane | Innhold |
|---|---|
| **Hjem** | Dagsformring, trafikklys, streak, belastningsforhold, dagens plan, dagens råd, 14-dagers graf, siste økter. Coacher ser kort per utøver (fanen heter Oppfølging). |
| **Plan** | Trykk på ukenummeret for en månedskalender som på iPhone: bla med piler eller sveip, velg måned og år fra hjul og trykk en dato for å gå dit. Ukekalender med treningsøkter, måltider, restitusjon og kommentarer. Kryss av når det er gjort, logg en planlagt økt med ett trykk, gjenta punkter ukentlig, kopier hele uken, eller lagre uken som **ukesmal** og legg den inn i valgfrie uker fremover (opptil 12 uker frem, 30 maler per bruker). Coachen kan legge inn i utøverens plan; utøveren krysser av og kommenterer. |
| **Innsjekk** | Ett spørsmål om gangen: søvn, energi, ømhet, humør, stress, smerte i aktive skader. Valgfri HRV, hvilepuls og vekt. |
| **Apple Helse / Health Connect** | I mobilappen: søvn, HRV, hvilepuls og vekt (også fra Apple Watch) fyller ut innsjekken. Treningsøkter fra klokken kan legges til i Logg med ett trykk. Bare lesing. |
| **Logg** (+) | **Økt:** økttype, varighet, RPE-slider med live belastning, sprinter (lagidrett, racket, utholdenhet) eller runder (kampsport). **Mat:** matdagbok per måltid. Søk på navn eller skann strekkode/QR-kode, velg mengde eller porsjon, og appen regner ut kalorier, protein, karbo, fett, fiber, vitaminer og mineraler. Dagsmål med personlig forslag ut fra alder, høyde, vekt, hverdagsaktivitet, trening, søvn og idrett. |
| **Idrett og mål** | Under Profil og plan: ca. 45 idretter i åtte typer (lagidrett, kampsport, styrke, funksjonell trening som Hyrox og CrossFit, utholdenhet, racketsport, teknikk og presisjon, mosjon og helse). De vanligste vises som knapper, og søk gir forslag (også på engelske navn). «Annen» med eget navn finnes for hver type. Målet (prestere, styrke, utholdenhet, vektnedgang, helse) styrer ernæringsforslaget, og tester følger idretten. |
| **Mer** | Tester og progresjon (graf per test), følgere og tilgang, mål og skader, vekt og vektkutt, ukeoppfølging, profil og plan, konto og data, kilder. |
| **Utseende** | Under Mer: System (følger telefonen), Lys eller Mørk. Lagres på enheten (`app/theme.js`), settes før appen tegnes, og styrer også statuslinjen i mobilappen. |
| **Språk** | Norsk, English, Español, Srpskohrvatski og Deutsch, under Mer → Språk og på innloggingssiden. Første gang velges språket fra telefonen (norsk hvis norsk står i telefonens språkliste). Tall og datoer følger språket. Matnavn fra Matvaretabellen og personvernsiden er på norsk. |
| **Trykk** | Knapper, rader, kort, faner og valg får tydelig farge og krymper litt mens man trykker (minst 0,2 s), og mobilappen gir en lett vibrasjon. |

## Kosthold og matvaresøk

**Gratis og Pro:** alle kan søke, skanne og se vurderingen av en matvare: én kort setning per makronæringsstoff
(energi, protein, karbohydrater, fett, salt og vitaminer/mineraler, f.eks. «Høyt proteininnhold» eller «mye umettet fett»),
med en pil som åpner alle mikronæringsstoffer. Hver setning har én av fire farger: grønn (svært bra), lysegrønn (bra), gul (moderat) og rød (lite gunstig).
Vurderingen er **personlig**: energi vurderes for mengden du spiser som andel av ditt dagsbehov (≤ 5 % grønn, ≤ 12 % lysegrønn, ≤ 25 % gul, ellers rød),
og fett vurderes på fettkvaliteten (andel mettet fett) og mettet fett i mengden mot maks 10 % av energien. Fargene oppdateres når du endrer mengden.
En spiseskje olivenolje er grønn for en aktiv utøver, mens 100 g er rødt for alle. Uten profil brukes et vanlig dagsbehov på 2000 kcal.
Sukker, salt, fiber og protein følger EUs ernæringspåstander og britisk trafikklysmerking (se `foodInsights` i `model.js`).

**Bearbeiding** (merkevarer fra Open Food Facts): ultraprosessert er ikke automatisk usunt, så kommentaren nevner bare det som er verdt å vite.
Serveren leser NOVA-gruppe, tilsetningsstoffer og ingredienslisten (`processing` i `server/food.js`), og `processingInsight` i `model.js` lager én kort setning:
konserveringsmidler (nitritt/nitrat, benzoater, sulfitter), syntetiske antioksidanter (BHA, BHT, TBHQ) og omstridte fargestoffer (azofarger, titandioksid) gir rødt;
kunstige søtstoffer, emulgatorer (karragenan, polysorbater, CMC), tilsatte fosfater, palmeolje og raffinerte frøoljer (solsikke, soya, mais m.fl.) tidlig i ingredienslisten gir gult.
Herdet fett gir rødt. Rapsolje, olivenolje og soyalecitin flagges ikke. Ultraprosessert uten noe av dette får «Ultraprosessert, men uten ugunstige tilsetningsstoffer eller mye frøoljer».
Mengden tilsetningsstoffer oppgis ikke, så teksten sier «inneholder»; for oljer betyr «høyt innhold» at de står blant de første 40 % av ingrediensene.

**Dagsbehov** (`energyNeeds` i `model.js`), vist med utregning under «Sett mål»:

| Del | Hvordan |
|---|---|
| Hvilestoffskifte | Mifflin-St Jeor ut fra vekt (siste innsjekk), høyde, alder og kjønn (Profil og plan) |
| Hverdagsaktivitet | × 1,4 sitter mye, × 1,55 går og står en del, × 1,75 fysisk jobb (NNR 2023) |
| Trening | Loggede økter siste 28 dager: minutter × MET ut fra RPE (4–10 MET, Compendium of Physical Activities) |
| Karbohydrater | Etter treningstimer per dag: 4 / 5 / 6,5 / 8 / 10 g/kg (IOC/ACSM 2016). +1 g/kg for glykogenkrevende idrett eller mål (utholdenhet, Hyrox/CrossFit, kampsport med utholdenhetsmål). −1 g/kg (3–6) for styrke. Høyst 5 g/kg ved vektnedgang |
| Protein | 1,6 g/kg; 2,0 for styrke og vektnedgang; 1,4 for helse; minst 1,8 fra 50 år; 2,0 for kampsport over vektmålet |
| Mål | Styrke: +10 % energi. Vektnedgang: −15 % (aldri under hvilestoffskifte × 1,2, ikke under 18 år) |
| Fett | Resten, minst 20 % og høyst 35 % av energien. Trenger karbohydratene mer, økes energien i stedet for å kutte fett |
| Søvn og alder | Under 7 t søvn i snitt eller under 18 år: råd om å unngå kaloriunderskudd |
Matdagboken, dagsmål og summen for dagen krever Pro. På Gratis lagres ingenting.

Søket går via serveren (`GET /api/food/search?q=`, `GET /api/food/barcode/:kode`), som er åpne uten innlogging, maks 90 kall per minutt per IP.

| Kilde | Hva | Lisens |
|---|---|---|
| [Matvaretabellen](https://www.matvaretabellen.no) (Mattilsynet) | Ca. 2100 rene matvarer og retter med fullt næringsinnhold og porsjonsstørrelser. Hele tabellen lastes ned og lagres som `matvaretabellen.json` ved siden av databasen, fornyes hver 30. dag og søkes lokalt. | CC BY 4.0 |
| [Livsmedelsverket](https://www.livsmedelsverket.se/en/about-us/open-data/food-composition-data/) (Sverige) | Ca. 2600 matvarer med fullt næringsinnhold, svenske og engelske navn. Lagret i `server/sources/livsmedelsverket.json`; lag på nytt med `node server/tools/build-slv.js`. | CC BY 4.0 |
| [USDA FoodData Central](https://fdc.nal.usda.gov) (USA) | Generelle matvarer (Foundation, SR Legacy) og ca. 430 000 merkevarer med strekkode fra produsentene. Brukes først ved skanning. Krever gratis nøkkel i `FDC_API_KEY` ([registrering](https://fdc.nal.usda.gov/api-key-signup)); uten nøkkel hoppes kilden over. Nøkkelen sendes i headeren `X-Api-Key`. | Offentlig eiendom (CC0) |
| [Kassalapp](https://kassal.app) (Norge) | Varer fra alle de store norske dagligvarekjedene med næringsinnhold fra varedeklarasjonen. Vises før Open Food Facts i søk, og prøves først ved skanning. Krever gratis nøkkel i `KASSAL_API_KEY` ([registrering](https://kassal.app/api)); uten nøkkel hoppes kilden over. Butikknavn som «aromasopp» og «lompe» er også koblet til riktig matvare i Matvaretabellen (`server/aliases.js`). | Kassalapp sine vilkår |
| [Open Food Facts](https://world.openfoodfacts.org) | Reserve for strekkoder som ikke finnes hos USDA (særlig norske og europeiske varer). Ikke offisiell: legges inn av frivillige. Slås opp ved behov og mellomlagres i minnet. Legges inn av frivillige, så vitaminer mangler ofte. | ODbL |

**Egne retter:** lim inn en ingrediensliste, eller ta bilde eller skjermbilde av den (under Logg → Mat → Mine retter, eller i søket).
Serveren (`POST /api/food/recipe`, `server/recipe.js`) tolker hver linje (mengde, enhet og ingrediens, også brøker som ½ og 1 1/2,
«ss», «ts», «dl», «fedd», «boks», «stk», «cm» og engelske enheter), finner matvaren i Matvaretabellen (med synonymer for vanlige
oppskriftsord, sammensatte ord og flertall, og Open Food Facts for det som ikke finnes) og regner om til gram etter porsjonene i
Matvaretabellen. Første linje uten mengde blir navnet, og «4 porsjoner» blir antall porsjoner. Man ser over, bytter matvare eller gram,
og retten lagres (Pro) med næringsinnhold per 100 g og per porsjon. Den vises under «Mine retter» i søket og logges med ett trykk.
På Gratis kan man se vurderingen av en rett, men ikke lagre den. Tekst i bilder leses på telefonen med Tesseract
(`app/vendor/ocr/`, Apache 2.0, norsk språkmodell, ca. 10 MB som lastes først når man velger «Fra bilde»).

**Øvelser i planen:** en treningsøkt i ukeplanen kan ha en liste med øvelser. Øvelsesbanken (`app/exercises.js`) har 146 øvelser,
intervaller og teknikker i elleve kategorier (bein, overkropp, kjerne, styrketrening, kraft, intervall, kondisjon, Hyrox og CrossFit, løping/racket/golf/svømming, kamp og mobilitet), med navn på
fem språk, instruksjon og forslag til dosering. Her er 4x4, 30/15, Tabata, terskel, pyramide, boksing (jab, cross, krok, uppercut),
spark (front, rundspark, kne), sprawl og takedown. Man kan endre sett, reps, belastning, pause og tempo, eller arbeid, pause og drag
for intervaller, og lage egne øvelser med navn, instruksjon og et bevegelsesmønster som animeres. Egne øvelser huskes på enheten.
Serveren lagrer øvelsene i planpunktet (`exercises`, maks 40) og renser hvert felt.

Hver øvelse kan vises i 3D med tidslinje: dra for å se fasene, spill av i 0,25–1,5× fart, velg forfra, side, bak eller ovenfra,
og dra i figuren for å snu den. Musklene som jobber er markert i rødt. Visningen bruker three.js (`app/vendor/three/`, MIT) og en
rigget figur (`app/vendor/body/body.glb`, Mixamo-figuren «Xbot» fra three.js-eksemplene, se `LICENSE.md` der). Alt lastes først
når en øvelse åpnes (ca. 1 MB komprimert). Får ikke enheten lastet figuren, vises en enklere leddfigur.

Skanneren bruker kameraet i nettleseren eller appen: `BarcodeDetector` der den finnes (Android), ellers ZXing
(`app/vendor/zxing.min.js`, Apache 2.0, lastes først når skanneren åpnes). Den leser EAN-13, EAN-8, UPC og QR-koder.
QR-koder med GS1 Digital Link (`…/01/<GTIN>`) gir strekkoden. Bildene lagres ikke og sendes ikke noe sted.

Hver loggført matvare lagrer navn, mengde og næringsinnhold per 100 g i `state.foods`, så dagboken og summene virker uten nett.
Dagsbehov for vitaminer og mineraler er omtrentlige verdier for voksne fra nordiske anbefalinger (NNR 2023).
Forslaget til dagsmål er ca. 33 kcal og 1,6 g protein per kg kroppsvekt, med 30 % av energien fra fett.

## Koble til (Whoop, Strava, Apple Helse og syklus)

Under Mer → Koble til, og som et kort på hjemskjermen, vises data fra andre apper som en del av appen. Brukeren velger
hvilke fem tall som vises på hjemskjermen (HRV, hvilepuls, søvn, dyp søvn, oksygenmetning, hudtemperatur,
pustefrekvens, trening og distanse siste 7 dager, siste økt, skritt, syklusdag og neste mens).

- **Whoop** (OAuth, API v2): søvn med faser, HRV, hvilepuls, SpO₂, hudtemperatur, pustefrekvens og økter.
  Whoops egne poeng (strain, recovery) hentes ikke. Whoop-API-et har ikke vitaminer eller blodprøver.
- **Strava** (OAuth): økter med type, tid, distanse, høydemeter og puls. Strava sitt «suffer score» hentes ikke.
  Nye Strava-apper tillater én utøver til Strava har godkjent appen.
- **Apple Helse / Health Connect**: i mobilappen (søvn, HRV, hvilepuls, SpO₂, pustefrekvens, skritt, økter).
- **Syklus**: kvinner kan slå på syklus under Profil og plan. Flo og Stardust har ikke åpent API, så mensen logges i appen.

Økter fra flere kilder slås sammen (Strava først, så Whoop, så helseappen) og kan legges i loggen med ett trykk.
Tilgangsnøkler lagres bare på serveren (`db.connections`), fornyes automatisk og sendes aldri til klienten.

Oppsett på Render:

1. Whoop: lag en app på developer.whoop.com med scopes `read:recovery read:sleep read:workout offline` og
   redirect-URI `https://<din-url>/api/connect/whoop/callback`. Sett `WHOOP_CLIENT_ID` og `WHOOP_CLIENT_SECRET`.
2. Strava: lag en app på strava.com/settings/api med «Authorization Callback Domain» lik domenet ditt
   (callback er `https://<din-url>/api/connect/strava/callback`). Sett `STRAVA_CLIENT_ID` og `STRAVA_CLIENT_SECRET`.
3. Valgfritt: `PC_PUBLIC_URL` hvis serveren står bak en proxy som ikke sender riktig vertsnavn.

Uten nøklene vises kildene som «Ikke satt opp», og resten av appen virker som før.

## Helhetsvurdering og AI-coach

På hjemskjermen vurderes utøveren helhetlig ut fra alt som er logget de siste 7 dagene (`PC.assessAthlete` i model.js):
energi og forbrenning (inntak mot beregnet behov), makronæring (protein og karbohydrater per kg), vitaminer og mineraler
(under 70 % av dagsbehovet), fordøyelse (fiber, ultraprosessert mat og magefølelse fra innsjekken), søvn og restitusjon
(søvn, HRV mot snittet, dagsform) og treningsbelastning (ACWR sammen med restitusjonen: øk, senk eller optimal).
Med syklus på tas fasen med, f.eks. jern og kalsium under mens.

AI-coachen (`server/ai.js`) bruker Claude fra Anthropic oppå denne vurderingen:

| Abonnement | AI |
|---|---|
| Gratis | Ingen (vurderingen vises ikke, siden ingenting lagres) |
| Pro | Personlige AI-råd per markør (restitusjon, kosthold og aktivitet), automatisk høyst hver 6. time |
| Coaching, og utøvere som følges av en coach med Coaching | Alt i Pro, pluss AI-søk etter øvelser og mat og spørsmål til AI-coachen |

Oppsett: lag en API-nøkkel på platform.claude.com og sett `ANTHROPIC_API_KEY` på Render. Modellen er `claude-opus-5-5`
med lav «effort» og strukturert JSON-svar; den kan byttes med `PC_AI_MODEL`. Grense: 12 vurderinger og 60 søk per bruker
og døgn. Bare et sammendrag med tall sendes, aldri navn eller brukernavn. Uten nøkkel vises appens egne råd.

## Varsler

Bjellen øverst til høyre på Hjem viser uleste varsler. Nye varsler dukker også opp som et banner øverst på skjermen.
Trykk på et varsel for å gå dit det gjelder. Appen henter varsler hvert 30. sekund mens den er åpen.

| Hvem får varsel | Når |
|---|---|
| Utøver | En coach ber om å følge deg, eller legger inn eller endrer noe i planen din |
| Coach | En utøver godkjenner deg, krysser av eller kommenterer et punkt du la inn, eller får rødt lys (én gang per dag) |
| Alle | Pro eller Coaching blir aktiv eller utløper, eller admin gir deg et abonnement |

Varslene vises mens appen er åpen. Push-varsler når appen er lukket krever Apple- og Google-kontoene og kommer senere.

## Følgere og tilgang

1. Utøveren går til **Mer → Følgere og tilgang** og trykker **Lag kode**. Koden gjelder i 7 dager og kan brukes én gang.
2. Coachen (med Coaching) skriver inn koden under **Mer → Følgere og tilgang**.
3. Utøveren ser forespørselen og trykker **Godkjenn**. Først da ser coachen noe.
4. Coachen ser bare sammendrag: trafikklys, dagsform, belastningsforhold, skader, råd og siste økter.
   Notater, rådata og vekthistorikk vises ikke.
5. Utøveren kan fjerne tilgangen når som helst.

## Arkitektur

**Språk.** Appen er skrevet på norsk. `app/i18n.js` oversetter teksten på skjermen etter at den er tegnet: tekstnoder og
`placeholder`, `title`, `aria-label` og `alt`, pluss `confirm()`. Ordlisten `app/i18n-data.js` har én rad per tekst:
`[norsk, engelsk, spansk, serbokroatisk, tysk]`. `{}` i den norske teksten er en verdi som settes inn (navn, tall, datoer),
og verdien oversettes også hvis den finnes i ordlisten. En oversettelse kan bruke `{0}`, `{1}` … for å velge rekkefølge eller
utelate en verdi. Ordlisten lastes bare når et annet språk enn norsk er valgt. Ny tekst i appen: legg til en rad nederst i
`i18n-data.js`; `tests/i18n.test.js` sjekker at radene er komplette. Feilmeldinger og varsler fra serveren oversettes på samme
måte i appen. Elementer med `translate="no"` røres ikke.

```
PERFORMANCE_COACH/
├── app/                  Mobilappen (statisk, serveres av serveren)
│   ├── index.html        Skall og viewport for mobil
│   ├── app.css           Mørkt, mobil-først design
│   ├── app.js            Visninger, innsjekk-wizard, skjemaer, synk, ark
│   ├── model.js          Beregningsmodell (ren JS, deles med serveren)
│   ├── i18n.js, i18n-data.js   Språkvalg og ordliste (engelsk, spansk, serbokroatisk, tysk)
│   ├── manifest.webmanifest, sw.js, icon*.png/svg   PWA og offline-skall
├── server/
│   ├── server.js         HTTP-server (eneste avhengighet: Anthropic-SDK for AI): konto, synk, invitasjon, sammendrag
│   └── food.js           Matvaresøk: Matvaretabellen og Open Food Facts
├── mobile/               Mobilappen (Capacitor): android/, ios/, app.config.json, assets/
├── tests/
│   ├── model.test.js
│   ├── api.test.js
│   ├── deploy.test.js    Familiekode, admin-nullstilling, passordbytte, sikkerhetshoder
│   └── coach.test.js     Gratis/Pro/Coaching, grenser, webhook, CORS
├── package.json, Dockerfile
└── README.md             (render.yaml ligger i rotmappen til repoet)
```

**Lagring:** serveren lagrer i `server/data/db.json` (ignorert av git). Passord lagres med scrypt.
Innlogging gir en token som er lagret som SHA-256-hash. Appen lagrer også lokalt og synker i bakgrunnen,
slik at den fungerer offline. Ved konflikt vinner den nyeste endringen.

**API (utdrag):**
`GET /api/health`, `POST /api/register`, `POST /api/login`, `GET /api/me`, `POST /api/password`, `GET|PUT /api/data`,
`POST /api/invites`, `POST /api/links/accept`, `GET /api/links`,
`POST /api/links/:id/approve`, `DELETE /api/links/:id`, `GET /api/athletes/:id/summary`,
`DELETE /api/account`, `POST /api/password`, `POST /api/billing/revenuecat`,
`GET /api/admin/users`, `POST /api/admin/users/:id/reset`, `POST /api/admin/users/:id/pro`,
`GET /api/food/search?q=`, `GET /api/food/barcode/:kode`.

## Hva er gjort for sikkerhet og personvern

- Passord: minst 8 tegn, scrypt-hashet. Innlogging er begrenset til 10 forsøk per 15 minutter per brukernavn.
- Familiekode for å lage konto, med begrensning på feilforsøk per IP.
- Admin kan nullstille passord. Midlertidig passord avslutter alle innlogginger og må byttes.
- Sikkerhetshoder (CSP, nosniff, HSTS bak HTTPS). En ødelagt datafil stopper oppstart i stedet for å bli overskrevet.
- Tilgang til data er bare for eieren. Følgere får kun et sammendrag, og bare etter godkjenning.
- Invitasjonskoder er engangs og utløper etter 7 dager.
- Statisk filserving er sikret mot path-traversering (testet).
- Ingen tredjepartstjenester, ingen sporing og ingen e-post.

## Verdt å vite ved drift

- **HTTPS og varig disk** er påkrevd, se «Legg den ut på nett».
- **Én serverinstans.** Dataene ligger i én fil. Ikke skaler til flere instanser.
- **Rate limit** ligger i minnet og nullstilles ved omstart. Det holder for en familie, ikke for en åpen tjeneste.
- **Mindreårige og samtykke.** Helsedata om barn og unge er sensitive. Foresatte bør være med på kontooppretting og samtykke.
  Vurder behandlingsgrunnlag etter personvernregelverket, f.eks. GDPR artikkel 8 og 9, og dokumenter hvem som har tilgang.
- **Ansvar.** Appen er beslutningsstøtte. Smerte, skade og vekt skal følges opp av lege, fysioterapeut og ernæringsfysiolog.

## Designgrunnlag

Designet er basert på mønstre som går igjen i de mest brukte trenings- og restitusjonsappene: dagsformring (readiness)
(WHOOP, Oura), én-spørsmål-om-gangen-innsjekk, streaks og rolig mørkt tema (Strava, Nike Training Club),
bunnmeny med sentral handling, og delt tilgang med godkjenning (TrainingPeaks-stil coaching).

Rangering på Trustpilot ble ikke brukt som grunnlag. Scorene varierer mye fra app til app, antall anmeldelser
er ulikt, og mange anmeldelser handler om betaling og support fremfor selve funksjonene. Derfor er ikke
Trustpilot-tall sammenlignbare. Nike Training Club har ingen egen Trustpilot-side. Designvalgene er
vurdert ut fra hva appene gjør i bruk, ikke ut fra score.

## Modell og kilder

Beregningene er dokumentert i koden og følger samme prinsipper som tidligere versjon:

- **Belastning:** session-RPE × minutter (Foster et al., 2001).
- **Belastningsforhold (ACWR):** akutt 7 dager / kronisk 28 dager, med EWMA. Vises først etter 21 dager med data.
  ACWR-tolkning er omdiskutert (Gabbett, 2016; Impellizzeri et al., 2020).
- **Dagsform (readiness):** søvn, energi, ømhet, humør og stress, med trekk for HRV-fall under baseline og hvilepuls 5+ slag over 7-dagers snitt (Hooper & Mackinnon, 1995).
- **Periodisering:** blokkmodell (Issurin, 2010; Bompa & Haff, 2009), taper (Bosquet et al., 2007).
- **Vektkutt:** veiledende terskler, se Reale et al. (2017) og Haff & Triplett (2016).
- **Kosthold:** næringsinnhold fra Matvaretabellen (Mattilsynet) og Open Food Facts. Dagsbehov fra Nordic Nutrition Recommendations 2023. Proteinforslag 1,6 g/kg (Morton et al., 2018).

Referansene er bakgrunn for modellen. De bør verifiseres før formell bruk.

## Mulige neste steg

- Glemt passord via e-post, så admin ikke trenger å gjøre det.
- Import av GPS- og pulsdata.
- Push-varsler, e-post for glemt passord og database når det blir mange brukere.
- Trenervisning for flere utøvere i ett team.
