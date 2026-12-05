# Plan: App Store og Google Play med coach-abonnement

Mål: Performance Coach i App Store og Google Play. Tre nivåer: Gratis (alle funksjoner, ingenting lagres),
Pro 19,90 kr/mnd (lagrer alt, gir score og resultater) og Coaching 39,90 kr/mnd (personlig oppfølging av utøvere).

Status 4. desember 2026: fase A (coach-modell), C (abonnement via RevenueCat) og D (Capacitor-prosjekt for iOS og Android)
er bygget og testet. Fase B (database, e-post) er utsatt til det blir mange brukere. Det som gjenstår, er stegene i
[STEG_FOR_STEG.md](STEG_FOR_STEG.md): kontoer, butikkoppsett, signering og innsending.

## 1. Regler som styrer valgene

**Betaling i appen.** Abonnement som låser opp funksjoner i appen er en digital tjeneste.
Apple (retningslinje 3.1.1) og Google krever at det kan kjøpes med deres eget betalingssystem i appen.
Det er mulig å selge på egen nettside i tillegg, men appen må også tilby kjøp i appen.
Apple åpner for lenke til ekstern betaling i noen land, men det krever egen tillatelse og gir likevel provisjon.
Kontroller gjeldende regler for Norge på Apples egne sider før dere velger dette.

**Provisjon.** Apple (Small Business Program) og Google tar 15 % av abonnementsinntekt for små utviklere.
Begge trekker MVA før utbetaling.

| Per abonnent per måned | Kroner |
|---|---|
| | Pro | Coaching |
|---|---|---|
| Pris til kunde | 19,90 | 39,90 |
| Minus 25 % MVA | ca. 15,92 | ca. 31,92 |
| Minus 15 % provisjon | **ca. 13,53 til dere** | **ca. 27,13 til dere** |

Apple har faste prispunkter i NOK. Sjekk at 19,90 og 39,90 finnes, ellers velg nærmeste.

**Utviklerkontoer.**
- Apple Developer: 99 USD per år. For å publisere som firma kreves organisasjonsnummer og D-U-N-S-nummer.
- Google Play: 25 USD én gang. Nye personlige kontoer må kjøre lukket test med minst 12 testere i 14 dager
  før appen kan publiseres. Organisasjonskontoer slipper dette.
- Anbefaling: opprett ENK eller AS først, og registrer begge kontoer på firmaet.

**Krav fra butikkene som appen allerede oppfyller:** sletting av konto i appen, eksport av data, innlogging uten tredjepart.

**Krav som gjenstår:**
- Personvernerklæring på en offentlig adresse, lenket fra appen og butikkene.
- Utfylt personvernskjema i begge butikkene (Apple «App Privacy», Google «Data safety»). Helsedata må oppgis.
- Aldersgrense. Appen samler helsedata om ungdom, se punkt 3.
- Testkonto til Apples gjennomgang, og demo som fungerer uten coach-abonnement.
- Gjenopprett kjøp-knapp (krav fra Apple).

## 2. Det som må bygges

### Fase A – Coach-modell (kan gjøres nå)
- Rollen **Coach** som erstatter eller utvider «Følger». Gratis: f.eks. 1 utøver. Abonnement: ubegrenset.
- Teamoversikt: alle utøvere sortert etter trafikklys, filtre, siste innsjekk, varsel ved rødt.
- Coach kan gi kommentar på ukeoppfølging (utøveren ser den).
- Familiebruk: familiemedlemmer bruker vanlig utøverkonto. Egen «Følger»-rolle er fjernet.

### Fase B – Server for åpen drift
- Bytt JSON-fil til database (PostgreSQL). JSON-filen tåler ikke mange brukere eller flere serverinstanser.
- E-post for verifisering og glemt passord. Admin-nullstilling holder ikke for fremmede brukere.
- Rate limit og logging som tåler omstart. Overvåking og automatisk sikkerhetskopi.
- Hosting i EU/EØS (helsedata).

### Fase C – Abonnement
- Kjøp i appen via StoreKit (Apple) og Google Play Billing. Anbefalt: RevenueCat som felles lag,
  som også gir én kilde til sannhet for hvem som har aktivt abonnement.
- Serveren lagrer «aktiv coach til dato» og oppdateres via webhook. Appen sjekker aldri dette alene.
- Prøveperiode (f.eks. 14 dager) og gjenopprett kjøp.

### Fase D – Native app
- Pakk PWA-en med Capacitor. Samme kode, ekte app med ikon, varsler og butikkbetaling.
- Push-varsel for innsjekk-påminnelse (utøver) og rødt trafikklys (coach).
- iOS må bygges på en Mac med Xcode. Android kan bygges på Linux, Mac eller Windows.
- Apple avviser apper som bare er en nettside i ramme (retningslinje 4.2). Offline, varsler og
  kjøp i appen er det som gjør at den regnes som en app.

### Fase E – Lansering
- Lukket test (TestFlight og Google lukket test) med egne utøvere og noen coacher.
- Butikktekster, skjermbilder, personvernerklæring, brukervilkår, support-adresse.

## 3. Juss og personvern (avklar før lansering)
- **Helsedata** (smerte, skader, søvn, HRV, vekt) er særlige kategorier etter GDPR artikkel 9.
  Krever uttrykkelig samtykke, databehandleravtaler med hosting og RevenueCat, og trolig en DPIA (vurdering av personvernkonsekvenser).
- **Barn og ungdom.** I Norge er aldersgrensen for eget samtykke til digitale tjenester 13 år. For helsedata om
  mindreårige bør foresatte samtykke. Bestem aldersgrense og hvordan samtykke hentes inn.
- **Medisinsk utstyr.** Appen må markedsføres som treningsverktøy. Påstander om å forebygge, diagnostisere eller
  behandle skader kan gjøre den til medisinsk utstyr etter MDR, med helt andre krav.
- **Coach ser data om andre.** Coachen blir behandlingsansvarlig eller databehandler for sine utøvere. Vilkårene må si hvem som er hva.
- Snakk med en advokat med personvernkompetanse før lansering. Dette dokumentet er ikke juridisk rådgivning.

## 4. Beslutninger som trengs
1. Firma: ENK eller AS, og navn på appen.
2. Hva gratis coach kan (antall utøvere) og om det skal være prøveperiode.
3. Laveste alder for egen konto.
4. ~~Om familiebruk («Følger») skal forbli gratis.~~ Avgjort: fjernet, familie bruker utøverkonto.
5. Mac tilgjengelig for iOS-bygg, eller bygging i skyen (f.eks. en byggetjeneste med macOS).

## 5. Anbefalt rekkefølge
Fase A → B → C → D → E. A og B kan testes med familien på nettversjonen. C og D trenger utviklerkontoene.
