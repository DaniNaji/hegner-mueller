@echo off
REM ============================================
REM Hegner-Müller Intranet - Produktions-Start
REM ============================================

echo.
echo ============================================
echo   Hegner-Mueller Intranet Server
echo ============================================
echo.

REM Ins Projektverzeichnis wechseln
cd /d "%~dp0.."

REM Prüfen ob .env existiert
if not exist ".env" (
    echo [FEHLER] .env Datei nicht gefunden!
    echo          Kopieren Sie .env.example nach .env und konfigurieren Sie die Werte.
    echo.
    pause
    exit /b 1
)

REM Prüfen ob node_modules existiert
if not exist "node_modules" (
    echo [INFO] Installiere Abhängigkeiten...
    npm install --production
    echo.
)

REM Prüfen ob dist existiert
if not exist "dist" (
    echo [INFO] Baue Frontend...
    npm run build
    echo.
)

echo [INFO] Starte Server...
echo [INFO] Die Applikation ist erreichbar unter: http://localhost:3001
echo [INFO] Druecken Sie Strg+C zum Beenden
echo.

node server\index.js

pause
