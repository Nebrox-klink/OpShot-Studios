# Steg for steg: fra kode til App Store og Google Play

Koden er ferdig for første versjon. Det som står her, er det bare du kan gjøre: kontoer, betaling,
signering og innsending. Gjør stegene i rekkefølge. Kryss av underveis.

Regn med 2–4 uker totalt, mest ventetid (D-U-N-S, Googles 14 dagers test, Apples gjennomgang).

---

## Steg 1 – Firma (1–2 uker ventetid, start nå)

- [ ] Registrer et enkeltpersonforetak (ENK) i [Brønnøysundregistrene](https://www.brreg.no) via Altinn. Gratis for ENK.
- [ ] Bestill D-U-N-S-nummer for firmaet hos Dun & Bradstreet (gratis via Apples egen side for D-U-N-S). Tar ofte noen dager til et par uker.
- [ ] Bestem appnavnet. Sjekk at det ikke er tatt i App Store og Google Play.
- [ ] Bestem en app-ID du eier, f.eks. `no.dittfirma.coach`. **Den kan aldri endres etter første publisering.**
      Sett den i `mobile/capacitor.config.json` (`appId`) og si fra, så oppdaterer jeg Android- og iOS-prosjektene.

## Steg 2 – Serveren på nett (30 min)

Følg «Legg den ut på nett» i [README.md](README.md). Kort:
- [ ] Render → New → Blueprint → dette repoet, grenen `main`.
- [ ] Fyll inn `PC_SIGNUP_CODE` (la stå tomt når appen skal være åpen for alle), `PC_ADMINS` (ditt brukernavn)
      og `PC_RC_WEBHOOK_AUTH` (lag en lang tilfeldig tekst, f.eks. `Bearer ` etterfulgt av 40 tilfeldige tegn).
- [ ] Når serveren kjører: åpne adressen og lag din egen konto med brukernavnet fra `PC_ADMINS`.
- [ ] Skriv adressen (f.eks. `https://performance-coach-xxxx.onrender.com`) inn som `apiBase` i `mobile/app.config.json`.

> Når appen ligger i butikkene, må `PC_SIGNUP_CODE` være tom. Ellers kan ikke fremmede lage konto.

## Steg 3 – Personvern og vilkår (1 time + advokat)

- [ ] Åpne `app/personvern.html` og fyll inn alt i [KLAMMER]: firmanavn, org.nr., adresse, e-post, dato, hostingland
      (velg EU-region hos Render, f.eks. Frankfurt) og hvor lenge sikkerhetskopier lagres.
- [ ] La en advokat med personvernkompetanse lese teksten. Appen behandler helsedata om ungdom.
- [ ] Siden ligger på `https://<din-server>/personvern.html`. Den adressen brukes i begge butikkene.

## Steg 4 – Utviklerkontoer

- [ ] **Apple:** [developer.apple.com](https://developer.apple.com/programs/enroll/) → meld inn som organisasjon (trenger D-U-N-S). 99 USD per år.
- [ ] Meld deg inn i **App Store Small Business Program** (15 % provisjon i stedet for 30 %).
- [ ] **Google:** [play.google.com/console](https://play.google.com/console) → organisasjonskonto. 25 USD én gang.
      Organisasjonskonto slipper kravet om 12 testere i 14 dager.
- [ ] Fyll inn bank- og skatteopplysninger i begge (App Store Connect → Agreements, Tax, and Banking; Play Console → Payments profile).
      **Uten dette kan du ikke selge abonnement.**

## Steg 5 – Opprett appen og abonnementet i butikkene

**App Store Connect**
- [ ] Certificates, Identifiers & Profiles → Identifiers → ny App ID med app-ID-en fra steg 1. Kryss av **In-App Purchase** og **HealthKit**.
- [ ] App Store Connect → Apps → ny app med samme app-ID.
- [ ] Appen → Subscriptions → ny gruppe «Performance Coach» med to abonnementer (samme gruppe, så man kan bytte mellom dem):
      - Product ID `pro_monthly`, «Pro», 1 måned, 19,90 kr (eller nærmeste prispunkt). Nivå 2.
      - Product ID `coaching_monthly`, «Coaching», 1 måned, 39,90 kr. Nivå 1 (høyest).
      Legg inn norsk navn og beskrivelse for begge.

**Google Play Console**
- [ ] Lag appen (språk norsk, app, gratis).
- [ ] Monetize → Subscriptions → to abonnementer: `pro_monthly` (19,90 kr) og `coaching_monthly` (39,90 kr), begge med base plan månedlig og auto-fornyelse.
      (Abonnement kan først opprettes etter at en byggversjon med betaling er lastet opp, se steg 7.)

## Steg 6 – RevenueCat (betalingslaget, 30 min)

RevenueCat er gratis til en viss månedlig omsetning. Sjekk gjeldende vilkår på revenuecat.com.
- [ ] Lag konto og prosjekt på [revenuecat.com](https://www.revenuecat.com).
- [ ] Legg til **App Store-app** (følg veiledningen for App Store Connect API-nøkkel / In-App Purchase-nøkkel).
- [ ] Legg til **Play Store-app** (følg veiledningen for tjenestekonto-JSON fra Google Cloud).
- [ ] Products: importer `pro_monthly` og `coaching_monthly` fra begge butikkene.
- [ ] Entitlements: lag **`pro`** (koble `pro_monthly`) og **`coaching`** (koble `coaching_monthly`). Navnene må være nøyaktig disse.
- [ ] Offerings: lag **`pro`** med én pakke «Monthly» (`pro_monthly` fra begge butikkene) og **`coaching`** med én pakke «Monthly»
      (`coaching_monthly`). Sett `pro` som current.
- [ ] Integrations → **Webhooks**: URL `https://<din-server>/api/billing/revenuecat`,
      Authorization header = nøyaktig samme verdi som `PC_RC_WEBHOOK_AUTH` på Render.
- [ ] API keys: kopier de offentlige SDK-nøklene (begynner med `appl_` og `goog_`) inn i `mobile/app.config.json`
      under `revenuecat.ios` og `revenuecat.android`.

## Steg 7 – Bygg Android-appen (1 time første gang)

**Uten Android Studio:** se Android-delene i [IOS_UTEN_MAC.md](IOS_UTEN_MAC.md). GitHub bygger både test-APK og signert `.aab`.

Med Android Studio:

På din egen PC (Windows, Mac eller Linux):
- [ ] Installer [Node.js 24 LTS](https://nodejs.org) og [Android Studio](https://developer.android.com/studio).
- [ ] Hent koden og bygg:

```bash
git clone -b main https://github.com/Nebrox-klink/OpShot-Studios.git
cd OpShot-Studios/PERFORMANCE_COACH/mobile
npm install
npm run android
```

- [ ] Android Studio åpner seg. Vent til Gradle er ferdig. Trykk ▶ for å prøve appen på telefon eller emulator.
- [ ] Build → Generate Signed App Bundle → Android App Bundle → lag ny **keystore**.
      **Ta sikkerhetskopi av keystore-filen og passordet. Mister du den, kan du ikke oppdatere appen.**
      (Velg «Play App Signing» i Play Console, så har Google en kopi.)
- [ ] Play Console → Testing → **Internal testing** → last opp `.aab`-filen. Legg til deg selv som tester.
- [ ] Nå kan du opprette abonnementet i steg 5.
- [ ] Setup → License testing → legg til din Google-konto. Da kan du teste kjøp uten å betale.

## Steg 8 – Bygg iOS-appen (1–2 timer første gang)

**Uten Mac:** følg [IOS_UTEN_MAC.md](IOS_UTEN_MAC.md). GitHub bygger, signerer og laster opp appen. Hopp da over resten av dette steget.

Med Mac:
- [ ] Installer Xcode fra App Store og Node.js 24.
- [ ] Samme kommandoer som over, men til slutt `npm run ios`.
- [ ] I Xcode: velg prosjektet App → Signing & Capabilities → velg Team (firmaet ditt).
- [ ] Trykk **+ Capability** → **In-App Purchase**. HealthKit er allerede lagt inn (`App/App.entitlements`).
- [ ] Prøv på din egen iPhone (koble til med kabel, trykk ▶).
- [ ] Product → Archive → Distribute App → App Store Connect → Upload.
- [ ] App Store Connect → TestFlight → legg til deg selv som tester.
- [ ] Users and Access → **Sandbox Testers** → lag en testbruker for å teste kjøp uten å betale.

## Steg 9 – Test alt før innsending

På både iPhone og Android:
- [ ] Lag utøverkonto, gjør innsjekk, logg økt.
- [ ] Gratis: logg en økt, endre datoen på telefonen til i morgen → økten er borte, og Hjem viser ingen score.
- [ ] Utøver: Mer → Abonnement → kjøp Pro med testbruker → scoren vises, og data lagres og synkes.
- [ ] Lag coach-konto på annen telefon, prøv å følge utøveren → appen ber om Coaching.
- [ ] Coach: Plan → legg inn en økt for utøveren. Utøver: Plan → økten står der «fra coach», kryss av og skriv en kommentar.
- [ ] Kjøp Coaching med testbruker → status blir «aktiv» innen noen sekunder, og utøveren får «Pro inkludert».
- [ ] Følg flere utøvere → teamoversikten sorterer rød øverst.
- [ ] Slett appen, installer på nytt, logg inn → «Gjenopprett kjøp» fungerer.
- [ ] Slett en testkonto under Mer → Konto og data.
- [ ] Mer → Apple Helse (iPhone) / Health Connect (Android) → Koble til. Neste morgen: innsjekken er fylt ut med søvn, HRV og hvilepuls,
      og økter fra klokken ligger under Logg.
- [ ] Sjekk i RevenueCat at kjøpet og webhooken vises (Customers og Integrations → Webhooks → Events).

## Steg 10 – Butikkinnføring

**Begge butikkene**
- [ ] Ikon 1024×1024: `mobile/assets/icon.png` (bytt gjerne til et profesjonelt ikon).
- [ ] Skjermbilder: ta fra telefonen (Hjem, Innsjekk, Plan, Oppfølging, Abonnement).
- [ ] Kort beskrivelse og lang beskrivelse. Ikke lov å forebygge skader eller stille diagnoser, beskriv det som treningsverktøy.
- [ ] Personvernadresse: `https://<din-server>/personvern.html`. Support-e-post.
- [ ] Aldersgrense: svar ærlig i spørreskjemaet. Appen samler helseinformasjon. Velg ikke «laget for barn».

**Apple – App Privacy (personvernetikett)**
- Data som samles inn og er knyttet til brukeren: *Health & Fitness* (Health, Fitness), *Identifiers* (User ID),
  *Contact Info* (Name), *Purchases* (Purchase History). Ingen sporing. Ingenting brukes til reklame.

- Apple Helse: Apple krever at appen tydelig sier at den bruker Apple Helse. Nevn det i beskrivelsen
  (f.eks. «Henter søvn, HRV og hvilepuls fra Apple Helse og Apple Watch») og ta gjerne et skjermbilde av innsjekken med Apple Helse-kortet.

**Google – Data safety**
- Samme typer: Health and fitness, Personal info (Name), App activity, Purchase history. Kryptert under overføring.
  Brukeren kan be om sletting (kontosletting i appen).

**Google – Health Connect**
- [ ] Play Console → App content → **Health apps** (Health Connect-skjemaet): oppgi at appen leser søvn, HRV, hvilepuls,
      vekt og treningsøkter, og bare til innsjekk og treningslogg for brukeren selv. Lenk til personvernsiden.
      Appen ber ikke om flere Health Connect-tillatelser enn disse fem.

**Notat til Apples gjennomgang** (App Review Information)
- [ ] Lag en demokonto for Apple: en coach med Coaching (Mer → Admin → Gi Coaching) og en utøver med demodata som følges av coachen.
      Skriv brukernavn og passord i feltet. Forklar kort: «Gratis: alle funksjoner, men ingenting lagres. Pro (19,90 kr/mnd)
      lagrer alt og gir score og resultater. Coaching (39,90 kr/mnd) gir personlig oppfølging av utøvere. Begge er auto-fornyende månedlig. Apple Helse: Mer → Apple Helse → Koble til. Appen leser søvn,
      HRV, hvilepuls, vekt og treningsøkter for å fylle ut innsjekken, og skriver ingenting.»

## Steg 11 – Send inn

- [ ] Google: Production → Create release → last opp samme `.aab` → Send til gjennomgang (vanligvis 1–7 dager).
- [ ] Apple: velg byggversjonen, legg ved begge abonnementene under «In-App Purchases and Subscriptions», Submit for Review (vanligvis 1–3 dager).
- [ ] Avvisning er vanlig første gang. Send meg teksten fra avvisningen, så retter vi det.

---

## Ved oppdateringer senere

```bash
cd PERFORMANCE_COACH/mobile
npm run sync          # kopierer nettappen inn i iOS og Android
```

Øk versjonsnummer (Android: `versionCode` i `android/app/build.gradle`, iOS: Build i Xcode), bygg og last opp som over.
Endringer i serveren og nettappen går ut automatisk når de pushes til `main`. Endringer i appen krever ny innsending.

## Før mange brukere (ikke nødvendig for første lansering)

- Bytt JSON-filen til en database (PostgreSQL) når det blir flere hundre aktive brukere.
- Glemt passord via e-post, så du slipper å nullstille manuelt.
- Push-varsler (påminnelse om innsjekk, varsel til coach ved rødt).
