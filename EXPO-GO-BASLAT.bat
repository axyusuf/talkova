@echo off
rem Konuskan - Expo Go ile telefonda test (tunnel: ayni Wi-Fi gerekmez, Expo hesabi girisli olmali)
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File ".\scripts\expo-go.ps1"
pause
