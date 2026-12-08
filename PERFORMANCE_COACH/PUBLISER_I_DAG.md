# Publiser i dag: raskeste vei

Dette er den korteste veien fra koden til butikkene. Detaljene står i [STEG_FOR_STEG.md](STEG_FOR_STEG.md)
og [IOS_UTEN_MAC.md](IOS_UTEN_MAC.md). Her står bare rekkefølgen og hva som kan bli ferdig i dag.

**Hva som realistisk blir klart i dag:**

| | I dag | Ute for alle |
|---|---|---|
| Nettversjon (fungerer på alle telefoner via lenke) | ✅ Ute for alle | I dag |
| Android, intern test (opptil 100 testere) | ✅ | – |
| iPhone, TestFlight | ✅ hvis Apple godkjenner kontoen i dag | – |
| App Store | Sendt til gjennomgang | Vanligvis 1–3 dager |
| Google Play | Lukket test startet | 14 dager med personlig konto (Googles krav) |

Ingen kan få appen ut i butikkene samme dag. Apple og Google må godkjenne både kontoen og appen.
Men alt du kan gjøre, kan gjøres i dag, så resten bare er ventetid.

Bruk **personlige utviklerkontoer** (ikke firma). Da trenger du ikke D-U-N-S-nummer, som tar uker.
Navnet ditt vises som utgiver. Du kan flytte appen til et firma senere.

---

## 0. Start ventetiden først (15 min)

- [ ] **Apple:** [developer.apple.com/programs/enroll](https://developer.apple.com/programs/enroll/) → logg inn med Apple-ID
      (må ha totrinnsbekreftelse) → **Individual / Sole Proprietor** → betal 99 USD.
      Godkjenning tar fra noen minutter til 48 timer. Bruk Apple Developer-appen på iPhonen, det går ofte raskest.
- [ ] **Google:** [play.google.com/console](https://play.google.com/console) → **Personal** → betal 25 USD → bekreft
      identitet med legitimasjon. Tar fra minutter til noen dager.
- [x] **App-ID** er `no.restro.app`. Den kan aldri endres etter registrering.
- [x] **Appnavn:** Tenata. Søk i App Store og Google Play at det er ledig før du registrerer.

## 1. Serveren på nett (30 min) – nettversjonen er ute etter dette

- [ ] [render.com](https://render.com) → lag konto → **New → Blueprint** → velg repoet `OpShot-Studios`, gren `main`.
- [x] Region **Frankfurt** (helsedata ligger i EU).
- [ ] Fyll inn:
      - `PC_SIGNUP_CODE`: **la stå tom** (åpen for alle)
      - `PC_ADMINS`: brukernavnet du skal bruke selv
      - `PC_RC_WEBHOOK_AUTH`: `Bearer ` + 40 tilfeldige tegn (lagre teksten, du trenger den i steg 5)
- [ ] Når den kjører: åpne adressen, lag konto med admin-brukernavnet.
- [x] Adressen `https://performance-coach-eu.onrender.com` er lagt inn i appen.

> Gratisplanen hos Render sovner etter 15 minutter uten bruk og mister data ved omstart.
> Før ekte brukere: velg en betalt plan med disk (står i README).

## 2. Personvern (30 min)

- [x] Personvernsiden er fylt ut (navn, e-post, adresse, EU-lagring).
      Eller fyll ut alt i [KLAMMER] selv.
- [ ] Siden ligger da på `https://<din-server>/personvern.html`. Den lenken trenger du i begge butikkene.

## 3. Android til testere (45 min, kan gjøres mens du venter på Apple)

- [ ] Følg «Google Play: signert app uten Android Studio» i [IOS_UTEN_MAC.md](IOS_UTEN_MAC.md):
      lag keystore, legg de fire hemmelighetene inn i GitHub → Settings → Secrets → Actions.
      **Ta vare på keystore-filen og passordet. Mister du dem, kan du aldri oppdatere appen.**
- [ ] GitHub → Actions → **Mobilapp** → Run workflow → kryss av **playstore** → last ned `tenata-playstore-aab` under Artifacts.
- [ ] Play Console → Create app (norsk, app, gratis) → Testing → **Internal testing** → last opp `.aab` → legg til testere (e-post).
- [ ] **Closed testing** → lag en test og inviter **minst 12 personer** som faktisk installerer appen.
      14-dagersklokken starter først når 12 har meldt seg på. Dette er det som avgjør når Android-appen kommer ut.
- [ ] Monetize → Subscriptions → `pro_monthly` (Utøver, 20,99 kr), `topp_monthly` (Toppidrettsutøver, 23,99 kr) og `coaching_monthly` (Trener, 37,99 kr), månedlig, auto-fornyelse.
- [ ] Setup → Payments profile: bank og skatt (kreves for å selge abonnement).

## 4. iPhone til TestFlight (1 time, når Apple har godkjent kontoen)

- [ ] Følg punkt 2–5 i [IOS_UTEN_MAC.md](IOS_UTEN_MAC.md): registrer app-ID (kryss av In-App Purchase og HealthKit),
      lag appen i App Store Connect, lag API-nøkkel, legg hemmelighetene inn i GitHub, kjør **Mobilapp**-workflowen som beskrevet der.
- [ ] App Store Connect → **Agreements, Tax, and Banking** → godta **Paid Apps** og fyll inn bank og skatt.
      **Uten dette kan ingen kjøpe abonnement, og gjennomgangen stopper.**
- [ ] Appen → Subscriptions → gruppe «Tenata»:
      - `coaching_monthly` (Trener), 37,99 kr, nivå 1
      - `topp_monthly` (Toppidrettsutøver), 23,99 kr, nivå 2
      - `pro_monthly` (Utøver), 20,99 kr, nivå 3
      Norsk navn og beskrivelse på alle tre, og et skjermbilde av abonnementssiden (kreves for gjennomgang).
- [ ] TestFlight → legg til deg selv → installer på iPhonen.

## 5. RevenueCat (30 min)

- [ ] [revenuecat.com](https://www.revenuecat.com) → nytt prosjekt → legg til App Store-appen og Play Store-appen.
- [ ] Entitlements `pro`, `topp` og `coaching`. Offerings `pro` (current), `topp` og `coaching`, én «Monthly»-pakke hver.
- [ ] Integrations → Webhooks → `https://<din-server>/api/billing/revenuecat`, Authorization = verdien fra steg 1.
- [ ] Send meg de to offentlige SDK-nøklene (`appl_…` og `goog_…`). De er laget for å ligge i appen, så de kan sendes i chat.
      Jeg legger dem inn og bygger på nytt.

## 6. Test kjøp (30 min)

- [ ] iPhone (TestFlight, sandbox-bruker) og Android (lisenstester): kjøp Utøver → score vises. Kjøp Toppidrettsutøver → 3D-anatomi og videohopp åpnes. Kjøp Trener → følg en utøver.
- [ ] «Gjenopprett kjøp» etter ny installasjon.

## 7. Butikktekst og innsending (1–2 timer)

- [ ] Skjermbilder fra telefonen: Hjem, Innsjekk, Plan, Oppfølging, Abonnement.
      Apple krever 6,9" (iPhone 15/16 Pro Max-størrelse). Jeg kan lage dem for deg hvis du vil.
- [ ] Beskrivelse: si «treningsverktøy», aldri at appen forebygger skader eller stiller diagnoser. Nevn Apple Helse.
- [ ] Personvernlenke og support-e-post.
- [ ] App Privacy (Apple) og Data safety + Health apps (Google): svar som i steg 10 i [STEG_FOR_STEG.md](STEG_FOR_STEG.md).
- [ ] Demokonto til Apple: lag en coach (Mer → Admin → Gi Coaching) og en utøver med data. Skriv inn brukernavn,
      passord og forklaringen fra STEG_FOR_STEG.md steg 10.
- [ ] **Apple:** velg bygget, legg ved begge abonnementene, **Submit for Review**.
- [ ] **Google:** når 14 dager med 12 testere er over: søk om produksjonstilgang → Production → send inn.

Blir appen avvist: send meg teksten, så retter vi det.

---

## Det jeg trenger fra deg underveis

1. ~~Serveradressen fra Render (steg 1)~~ ✓
2. ~~Navn, e-post og adresse til personvernsiden (steg 2)~~ ✓
3. ~~App-ID og appnavn (steg 0)~~ ✓ Tenata, `no.restro.app`
4. RevenueCat-nøklene `appl_…` og `goog_…` (steg 5)
