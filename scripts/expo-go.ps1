# Konuskan - Expo Go ile telefonda test, TUNNEL modu (2026-12-09).
# Ev modemi Wi-Fi'daki cihazlarin birbirini gormesini engelliyor; telefon --lan adresine
# (192.168.x.x) ulasamiyordu. --tunnel internet uzerinden baglar: ayni Wi-Fi sart degil,
# mobil veride de olur. Gereken tek sey Expo hesabina giris (npx expo login).
# QR bu pencerede cikar + "QR - <uygulama adi>.png" otomatik acilir. Adres her acilista degisir.
# Kapatmak icin pencereyi kapat (veya Ctrl+C).
Set-Location (Split-Path -Parent $PSScriptRoot)
. .\scripts\dev-env.ps1
$port = 8087
Remove-Item ".\QR - *.png", ".\expo-go-qr.png" -ErrorAction SilentlyContinue
# Arka planda: tunnel hazir olunca adresi okuyup QR resmini uretir ve acar.
Start-Process -FilePath (Get-Command node).Source -ArgumentList @(".\scripts\tunnel-qr.mjs", "$port") -WorkingDirectory (Get-Location) -WindowStyle Hidden
# --clear YOK: Metro onbellegi kalsin, sonraki acilislar hizli olur (gerekirse elle: npx expo start --clear).
npx expo start --tunnel --port $port
