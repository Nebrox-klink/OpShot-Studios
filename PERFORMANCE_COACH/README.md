# Performance Coach

Mobilapp for oppfølging av utøvere: beredskap, belastning, økter, tester, mål, skader, vekt (kampsport)
og ukentlig trenerdialog. Den som følger med (f.eks. en forelder eller eldre søsken) ser et sammendrag,
etter at utøveren har godkjent tilgangen.

Appen er en progressiv web-app (PWA). Den kan legges til på hjemskjermen på iPhone og Android og
fungerer uten nett for daglig registrering. Den krever ingen app-butikk.

## Kjør lokalt

```bash
node PERFORMANCE_COACH/server/server.js
# http://localhost:8080 – åpne i nettleseren, eller legg til på hjemskjermen
```

Tester:

```bash
node PERFORMANCE_COACH/tests/model.test.js   # beregningsmodellen
node PERFORMANCE_COACH/tests/api.test.js     # konto, synk, invitasjon, tilgang, filserving
```

## Hva som finnes

| Fane | Innhold |
|---|---|
| **Hjem** | Beredskapsring, trafikklys, streak, belastningsforhold, dagens råd, 14-dagers graf, siste økter. Følgere ser kort per utøver. |
| **Innsjekk** | Ett spørsmål om gangen: søvn, energi, ømhet, humør, stress, smerte i aktive skader. Valgfri HRV og vekt. |
| **Logg** (+) | Økttype, varighet, RPE-slider med live belastning, sprinter (fotball) eller runder (kampsport). |
| **Progresjon** | Tester per idrett med graf og endring. Ny måling via ark. |
| **Mer** | Følgere og tilgang, mål og skader, vekt og vektkutt, ukeoppfølging, profil og plan, konto og data, kilder. |

## Følgere og tilgang

1. Utøveren går til **Mer → Følgere og tilgang** og trykker **Lag kode**. Koden gjelder i 7 dager og kan brukes én gang.
2. Følgeren lager konto med rollen **Følger en utøver** og skriver inn koden.
3. Utøveren ser forespørselen og trykker **Godkjenn**. Først da ser følgeren noe.
4. Følgeren ser bare sammendrag: trafikklys, beredskap, belastningsforhold, skader, råd og siste økter.
   Notater, rådata og vekthistorikk vises ikke.
5. Utøveren kan fjerne tilgangen når som helst.

## Arkitektur

```
PERFORMANCE_COACH/
├── app/                  Mobilappen (statisk, serveres av serveren)
│   ├── index.html        Skall og viewport for mobil
│   ├── app.css           Mørkt, mobil-først design
│   ├── app.js            Visninger, innsjekk-wizard, skjemaer, synk, ark
│   ├── model.js          Beregningsmodell (ren JS, deles med serveren)
│   ├── manifest.webmanifest, sw.js, icon*.png/svg   PWA og offline-skall
├── server/
│   └── server.js         HTTP-server uten avhengigheter: konto, synk, invitasjon, sammendrag
├── tests/
│   ├── model.test.js
│   └── api.test.js
└── README.md
```

**Lagring:** serveren lagrer i `server/data/db.json` (ignorert av git). Passord lagres med scrypt.
Innlogging gir en token som er lagret som SHA-256-hash. Appen lagrer også lokalt og synker i bakgrunnen,
slik at den fungerer offline. Ved konflikt vinner den nyeste endringen.

**API (utdrag):**
`POST /api/register`, `POST /api/login`, `GET /api/me`, `GET|PUT /api/data`,
`POST /api/invites`, `POST /api/links/accept`, `GET /api/links`,
`POST /api/links/:id/approve`, `DELETE /api/links/:id`, `GET /api/athletes/:id/summary`.

## Hva er gjort for sikkerhet og personvern

- Passord: minst 8 tegn, scrypt-hashet. Innlogging er begrenset til 10 forsøk per 15 minutter per brukernavn.
- Tilgang til data er bare for eieren. Følgere får kun et sammendrag, og bare etter godkjenning.
- Invitasjonskoder er engangs og utløper etter 7 dager.
- Statisk filserving er sikret mot path-traversering (testet).
- Ingen tredjepartstjenester, ingen sporing og ingen e-post.

## Må gjøres før bruk utenfor eget nettverk

- **HTTPS.** Installasjon som app og service worker krever HTTPS. Legg serveren bak Caddy, nginx eller en PaaS med TLS.
- **Persistent disk.** Sett `PC_DATA` til en sti som ligger på varig lagring, og ta sikkerhetskopi av `db.json`.
- **Glemt passord.** Det finnes ikke ennå. Hvis passordet glemmes, må kontoen slettes eller tilbakestilles manuelt.
  Det bør bygges en løsning før bruk for flere familiemedlemmer.
- **Rate limit og logging.** Login har enkel begrensning. For offentlig drift bør det legges til proxy-begrensning og logging.
- **Mindreårige og samtykke.** Helsedata om barn og unge er sensitive. Foresatte bør være med på kontooppretting og samtykke.
  Vurder behandlingsgrunnlag etter personvernregelverket, f.eks. GDPR artikkel 8 og 9, og dokumenter hvem som har tilgang.
- **Ansvar.** Appen er beslutningsstøtte. Smerte, skade og vekt skal følges opp av lege, fysioterapeut og ernæringsfysiolog.

## Designgrunnlag

Designet er basert på mønstre som går igjen i de mest brukte trenings- og restitusjonsappene: beredskapsring
(WHOOP, Oura), én-spørsmål-om-gangen-innsjekk, streaks og rolig mørkt tema (Strava, Nike Training Club),
bunnmeny med sentral handling, og delt tilgang med godkjenning (TrainingPeaks-stil coaching).

Rangering på Trustpilot ble ikke brukt som grunnlag. Scorene er svært ulike fra app til app,
antall anmeldelser varierer mye, og dataene er ikke sammenlignbare. For eksempel har Strava 1,5 av 5 på Trustpilot
med klager om betaling og support, mens GPS og brukervennlighet får ros. WHOOP har 3,2 fra rundt 5 000 anmeldelser,
og Nike Training Club har ingen Trustpilot-side.

## Modell og kilder

Beregningene er dokumentert i koden og følger samme prinsipper som tidligere versjon:

- **Belastning:** session-RPE × minutter (Foster et al., 2001).
- **Belastningsforhold (ACWR):** akutt 7 dager / kronisk 28 dager, med EWMA. Vises først etter 21 dager med data.
  ACWR-tolkning er omdiskutert (Gabbett, 2016; Impellizzeri et al., 2020).
- **Beredskap:** søvn, energi, ømhet, humør og stress, med trekk for HRV-fall under baseline (Hooper & Mackinnon, 1995).
- **Periodisering:** blokkmodell (Issurin, 2010; Bompa & Haff, 2009), taper (Bosquet et al., 2007).
- **Vektkutt:** veiledende terskler, se Reale et al. (2017) og Haff & Triplett (2016).

Referansene er bakgrunn for modellen. De bør verifiseres før formell bruk.

## Mulige neste steg

- Glemt-passord-flyt og e-postbekreftelse for voksne brukere.
- Import av GPS- og pulsdata.
- Native app via PWA-wrapper for App Store og Google Play, hvis det blir aktuelt.
- Trenervisning for flere utøvere i ett team.
