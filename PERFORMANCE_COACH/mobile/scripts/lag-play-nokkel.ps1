# Lager signeringsnøkkelen (upload key) for Google Play på din egen PC.
# Kjør i PowerShell:
#   irm https://raw.githubusercontent.com/nebrox-klink/opshot-studios/main/PERFORMANCE_COACH/mobile/scripts/lag-play-nokkel.ps1 | iex
#
# Skriptet gjør alt selv, bortsett fra passordet: lager nøkkelen og lagrer de fire hemmelighetene i GitHub
# med GitHub CLI. Passordet skriver du bare inn på din egen PC, aldri i chat, og det lagres ikke på disk.
# Kan kjøres på nytt: en nøkkel som finnes blir ikke overskrevet.

$ErrorActionPreference = 'Continue'  # feil fra keytool og gh sjekkes med $LASTEXITCODE
$OutputEncoding = [Text.UTF8Encoding]::new($false)  # æøå i passord skal sendes riktig til gh
$mappe = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Tenata-nokkel'
$fil = Join-Path $mappe 'upload.jks'

function Finn-Keytool {
  $k = Get-Command keytool -ErrorAction SilentlyContinue
  if ($k) { return $k.Source }
  $steder = @(
    "$env:ProgramFiles\Eclipse Adoptium\*\bin\keytool.exe",
    "$env:ProgramFiles\Java\*\bin\keytool.exe",
    "$env:ProgramFiles\Microsoft\jdk-*\bin\keytool.exe",
    "$env:ProgramFiles\Android\Android Studio\jbr\bin\keytool.exe"
  )
  foreach ($s in $steder) {
    $treff = Get-ChildItem $s -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1
    if ($treff) { return $treff.FullName }
  }
  return $null
}

Write-Host "`n== Tenata: signeringsnøkkel for Google Play ==`n" -ForegroundColor Cyan

# 1. Java (keytool)
$keytool = Finn-Keytool
if (-not $keytool) {
  Write-Host 'Java mangler. Installerer Temurin 21 (gratis Java) med winget ...' -ForegroundColor Yellow
  winget install --id EclipseAdoptium.Temurin.21.JDK -e --accept-source-agreements --accept-package-agreements
  $keytool = Finn-Keytool
  if (-not $keytool) {
    Write-Host 'Fant ikke Java etter installasjonen. Last ned Temurin 21 fra https://adoptium.net, installer og kjør skriptet på nytt.' -ForegroundColor Red
    return
  }
}
Write-Host "Java funnet: $keytool" -ForegroundColor Green

# 2. Mappe for nøkkelen
New-Item -ItemType Directory -Force -Path $mappe | Out-Null
if (Test-Path $fil) {
  Write-Host "`nDet finnes allerede en nøkkel i $fil." -ForegroundColor Yellow
  Write-Host 'Den blir ikke overskrevet. Har Google Play allerede fått en app signert med den, må du bruke den videre.'
} else {
  # 3. Lag nøkkelen. Navn og land er fylt inn, så keytool spør bare om passord.
  Write-Host "`nNå spør keytool om passord to ganger." -ForegroundColor Cyan
  Write-Host 'Velg et sterkt passord (minst 12 tegn) og lagre det i en passordbehandler FØR du skriver det inn.'
  Write-Host 'Det vises ikke på skjermen mens du skriver.' -ForegroundColor DarkGray
  & $keytool -genkeypair -v -keystore $fil -storetype PKCS12 -alias upload -keyalg RSA -keysize 2048 `
    -validity 10000 -dname 'CN=Tenata, O=Tenata, C=NO'
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path $fil)) {
    Write-Host 'Nøkkelen ble ikke laget. Kjør skriptet på nytt.' -ForegroundColor Red
    return
  }
  Write-Host "`nNøkkelen er laget: $fil" -ForegroundColor Green
}

# 4. Lagre hemmelighetene i GitHub automatisk (med GitHub CLI)
$repo = 'nebrox-klink/opshot-studios'
function Finn-Gh {
  $g = Get-Command gh -ErrorAction SilentlyContinue
  if ($g) { return $g.Source }
  $p = "$env:ProgramFiles\GitHub CLI\gh.exe"
  if (Test-Path $p) { return $p }
  return $null
}
$gh = Finn-Gh
if (-not $gh) {
  Write-Host "`nInstallerer GitHub CLI med winget ..." -ForegroundColor Yellow
  winget install --id GitHub.cli -e --accept-source-agreements --accept-package-agreements
  $gh = Finn-Gh
  if (-not $gh) { Write-Host 'Fant ikke GitHub CLI. Last ned fra https://cli.github.com og kjør skriptet på nytt.' -ForegroundColor Red; return }
}

& $gh auth status -h github.com *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host "`nLogg inn på GitHub. Nettleseren åpnes; lim inn koden som vises her og godkjenn." -ForegroundColor Cyan
  & $gh auth login -h github.com --web --git-protocol https
  if ($LASTEXITCODE -ne 0) { Write-Host 'Innloggingen ble ikke fullført. Kjør skriptet på nytt.' -ForegroundColor Red; return }
}

# Passordet: spør én gang (skjult) og sjekk at det åpner nøkkelen.
for ($forsok = 1; $forsok -le 3; $forsok++) {
  $sikkert = Read-Host "`nSkriv passordet til nøkkelen én gang til (vises ikke)" -AsSecureString
  $env:TENATA_KS_PASS = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sikkert))
  & $keytool -list -keystore $fil -storepass:env TENATA_KS_PASS -alias upload *> $null
  if ($LASTEXITCODE -eq 0) { break }
  Write-Host 'Feil passord, prøv igjen.' -ForegroundColor Red
  if ($forsok -eq 3) { Remove-Item Env:TENATA_KS_PASS; return }
}

$b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($fil))
$verdier = [ordered]@{
  ANDROID_KEYSTORE_BASE64   = $b64
  ANDROID_KEY_ALIAS         = 'upload'
  ANDROID_KEYSTORE_PASSWORD = $env:TENATA_KS_PASS
  ANDROID_KEY_PASSWORD      = $env:TENATA_KS_PASS
}
$ok = $true
foreach ($navn in $verdier.Keys) {
  $verdier[$navn] | & $gh secret set $navn --repo $repo --app actions
  if ($LASTEXITCODE -eq 0) { Write-Host "  Lagret $navn" -ForegroundColor Green } else { $ok = $false; Write-Host "  Klarte ikke å lagre $navn" -ForegroundColor Red }
}
Remove-Item Env:TENATA_KS_PASS
$verdier = $null

if ($ok) {
  Write-Host "`nSjekk: disse hemmelighetene finnes nå i $repo (bare navnene vises):" -ForegroundColor Cyan
  & $gh secret list --repo $repo --app actions
  Write-Host "`nFerdig. Skriv «lagt inn» til Claude, så bygges appen for Google Play." -ForegroundColor Green
} else {
  Write-Host "`nNoe gikk galt. Har kontoen du logget inn med admin-tilgang til $repo? Send feilmeldingen over til Claude (aldri passordet)." -ForegroundColor Red
}
Write-Host "`nVIKTIG: Ta sikkerhetskopi av $fil og passordet (f.eks. i passordbehandleren eller på en minnepinne)." -ForegroundColor Yellow
Write-Host 'Mister du dem, må du be Google om å bytte nøkkel. Del dem aldri med noen, heller ikke i chat.'
