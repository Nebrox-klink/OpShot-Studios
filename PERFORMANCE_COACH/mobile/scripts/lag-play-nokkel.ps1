# Lager signeringsnøkkelen (upload key) for Google Play på din egen PC.
# Kjør i PowerShell:
#   irm https://raw.githubusercontent.com/nebrox-klink/opshot-studios/main/PERFORMANCE_COACH/mobile/scripts/lag-play-nokkel.ps1 | iex
#
# Skriptet gjør alt selv, bortsett fra passordet. Passordet skriver du bare inn i keytool,
# aldri i chat, og det lagres ikke av skriptet.

$ErrorActionPreference = 'Stop'
$mappe = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Tenata-nokkel'
$fil = Join-Path $mappe 'upload.jks'
$secretsUrl = 'https://github.com/nebrox-klink/opshot-studios/settings/secrets/actions/new'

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

# 4. Legg inn i GitHub, én verdi om gangen
$b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($fil))
Write-Host "`n== Legg inn fire hemmeligheter i GitHub ==" -ForegroundColor Cyan
Write-Host "Nettleseren åpner siden for ny hemmelighet. For hver: skriv navnet, lim inn verdien, trykk «Add secret»,"
Write-Host 'og åpne siden igjen (eller trykk «New repository secret») for den neste.'
Start-Process $secretsUrl

Set-Clipboard -Value $b64
Write-Host "`n1) Navn: ANDROID_KEYSTORE_BASE64" -ForegroundColor White
Write-Host '   Verdien ligger nå på utklippstavlen. Lim inn med Ctrl+V.'
Read-Host '   Trykk Enter når den er lagret'

Set-Clipboard -Value 'upload'
Write-Host "`n2) Navn: ANDROID_KEY_ALIAS" -ForegroundColor White
Write-Host '   Verdi: upload (ligger på utklippstavlen)'
Read-Host '   Trykk Enter når den er lagret'

Set-Clipboard -Value ' '
Write-Host "`n3) Navn: ANDROID_KEYSTORE_PASSWORD" -ForegroundColor White
Write-Host '   Verdi: passordet du valgte. Lim det inn fra passordbehandleren.'
Read-Host '   Trykk Enter når den er lagret'

Write-Host "`n4) Navn: ANDROID_KEY_PASSWORD" -ForegroundColor White
Write-Host '   Verdi: det samme passordet.'
Read-Host '   Trykk Enter når den er lagret'

Write-Host "`nFerdig. Skriv «lagt inn» til Claude, så bygges appen for Google Play." -ForegroundColor Green
Write-Host "`nVIKTIG: Ta sikkerhetskopi av $fil og passordet (f.eks. i passordbehandleren eller på en minnepinne)." -ForegroundColor Yellow
Write-Host 'Mister du dem, må du be Google om å bytte nøkkel. Del dem aldri med noen, heller ikke i chat.'
Start-Process explorer.exe $mappe
