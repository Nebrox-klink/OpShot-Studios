# App Store og Google Play uten Mac

Appen bygges på GitHub sine maskiner (GitHub Actions). iOS bygges på en Mac i skyen, signeres med en
API-nøkkel fra Apple og lastes rett opp til App Store Connect. Du gjør alt i nettleseren og på telefonen.

Oppsettet ligger i `.github/workflows/mobile.yml`. Repoet er offentlig, og da er byggene gratis.
Hemmelighetene du legger inn i GitHub er ikke synlige for andre, selv om koden er det.

---

## Android: installer appen nå (5 minutter)

Hver gang noe i `PERFORMANCE_COACH` endres på `main`, bygges en Android-app automatisk.

1. Gå til repoet på GitHub → **Actions** → **Mobilapp** → den øverste grønne kjøringen.
2. Nederst under **Artifacts**: last ned `tenata-android-apk` (en zip med `app-debug.apk`).
3. Send apk-filen til Android-telefonen og åpne den. Tillat «installer ukjente apper» når telefonen spør.

> Appen snakker med serveren som står i `mobile/app.config.json` (`apiBase`).

---

## iOS: fra null til TestFlight

### 1. Apple Developer (én gang)
- Meld inn firmaet på [developer.apple.com/programs/enroll](https://developer.apple.com/programs/enroll/) (se steg 1 og 4 i STEG_FOR_STEG.md).

### 2. Registrer appen (i nettleseren)
1. [developer.apple.com/account](https://developer.apple.com/account) → **Certificates, Identifiers & Profiles** → **Identifiers** → **+** → App IDs → App.
   - Bundle ID (Explicit): samme som `appId` i `mobile/capacitor.config.json` (nå `no.restro.app`).
   - Kryss av **In-App Purchase** (er vanligvis på fra før) og **HealthKit** (for Apple Helse og Apple Watch).
2. [appstoreconnect.apple.com](https://appstoreconnect.apple.com) → **Apps** → **+** → New App → plattform iOS, velg Bundle ID-en over.

### 3. Lag en API-nøkkel (lar GitHub signere og laste opp)
1. App Store Connect → **Users and Access** → **Integrations** → **App Store Connect API** → **Team Keys** → **+**.
2. Navn: `GitHub`. Tilgang: **Admin** (trengs for at sertifikat kan lages automatisk).
3. Last ned `.p8`-filen. **Den kan bare lastes ned én gang.** Ta vare på den.
4. Noter **Key ID** (står ved nøkkelen) og **Issuer ID** (står øverst på siden).
5. Finn **Team ID**: [developer.apple.com/account](https://developer.apple.com/account) → Membership details.

### 4. Legg hemmelighetene inn i GitHub
Repoet → **Settings** → **Secrets and variables** → **Actions**.

Under **Secrets** → New repository secret:

| Navn | Verdi |
|---|---|
| `ASC_KEY_ID` | Key ID fra steg 3 |
| `ASC_ISSUER_ID` | Issuer ID fra steg 3 |
| `ASC_KEY_P8` | Hele innholdet i `.p8`-filen (åpne den i Notisblokk og kopier alt, også BEGIN/END-linjene) |
| `APPLE_TEAM_ID` | Team ID fra steg 3 |

Serveradressen står allerede i `mobile/app.config.json`. Variabelen `PC_API_BASE` under **Variables** trengs bare hvis du vil overstyre den.

### 5. Bygg og last opp
1. Repoet → **Actions** → **Mobilapp** → **Run workflow** → velg grenen `main` → kryss av **testflight** → **Run workflow**.
2. Vent 10–20 minutter til jobben **iOS** er grønn.
3. Etter 5–30 minutter til dukker bygget opp i App Store Connect → appen → **TestFlight**.

### 6. Installer på iPhonen
1. App Store Connect → TestFlight → **Internal Testing** → lag gruppe → legg til deg selv (din Apple-ID må være bruker i App Store Connect).
2. Installer appen **TestFlight** fra App Store på iPhonen, logg inn med samme Apple-ID og installer Tenata.

### 7. Videre mot App Store
Følg steg 5, 6 og 9–11 i [STEG_FOR_STEG.md](STEG_FOR_STEG.md). Alt der gjøres i nettleseren.
To steder står det Xcode:
- **«+ Capability → In-App Purchase»** trengs ikke. Det følger av App ID-en fra steg 2.
- **Sandbox-testbruker**: lages i App Store Connect → Users and Access → Sandbox. På iPhonen logger du inn med den under
  Innstillinger → App Store → Sandbox-konto.

Ny versjon senere: push endringene og kjør **Run workflow** med **testflight** igjen. Byggnummeret øker automatisk.

**Skjermbilder til App Store:** ta dem på iPhonen fra TestFlight-versjonen. Apple krever bilder for den største
skjermstørrelsen (6,9"). Har du ikke en slik telefon, kan jeg lage bilder i riktig størrelse fra appen.

---

## Google Play: signert app uten Android Studio

Google krever en signert `.aab`. Signeringsnøkkelen (keystore) lager du én gang.

**Raskest (Windows):** åpne PowerShell og lim inn linjen under. Skriptet installerer Java om nødvendig, lager
nøkkelen, spør deg bare om passord, og lagrer de fire hemmelighetene i GitHub selv (du logger inn på GitHub i nettleseren én gang).

```powershell
irm https://raw.githubusercontent.com/nebrox-klink/opshot-studios/main/PERFORMANCE_COACH/mobile/scripts/lag-play-nokkel.ps1 | iex
```

**Eller for hånd:**

1. Installer Java (f.eks. [Temurin 21](https://adoptium.net)).
2. Kjør i terminal / PowerShell og velg et sterkt passord når den spør:

```bash
keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

3. **Ta sikkerhetskopi av `upload.jks` og passordet** (f.eks. i en passordbehandler). Bruk Play App Signing i Play Console.
4. Gjør filen om til tekst:
   - Windows (PowerShell): `[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.jks")) | Set-Clipboard`
   - Mac/Linux: `base64 -w0 upload.jks`
5. Legg inn i GitHub Secrets: `ANDROID_KEYSTORE_BASE64` (teksten over), `ANDROID_KEYSTORE_PASSWORD`,
   `ANDROID_KEY_ALIAS` (`upload`), `ANDROID_KEY_PASSWORD` (samme passord hvis du ikke valgte et eget).
6. **Actions** → **Mobilapp** → **Run workflow** → kryss av **playstore**.
7. Last ned `tenata-playstore-aab` under Artifacts og last opp `.aab`-filen i Play Console.

> Artifacts i et offentlig repo kan lastes ned av andre med GitHub-konto. Det gjelder selve appen, ikke nøkler eller passord.
> Vil du ha repoet privat senere: Mac-bygg koster da byggeminutter (gratiskvoten holder til noen få bygg i måneden).
