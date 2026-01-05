@echo off
REM ============================================
REM Hegner-Müller Intranet - Entwicklung Start
REM ============================================

echo.
echo ============================================
echo   Hegner-Mueller Intranet - Entwicklung
echo ============================================
echo.

REM Ins Projektverzeichnis wechseln
cd /d "%~dp0.."

REM Prüfen ob .env existiert
if not exist ".env" (
    echo [WARNUNG] .env Datei nicht gefunden!
    echo          Erstelle Standard .env Datei...
    echo MYSQL_HOST=localhost > .env
    echo MYSQL_PORT=3306 >> .env
    echo MYSQL_USER=root >> .env
    echo MYSQL_PASSWORD= >> .env
    echo MYSQL_DATABASE=hegner_intranet >> .env
    echo JWT_SECRET=dev-jwt-secret-32-characters-min >> .env
    echo ADMIN_EMAIL=admin@local.dev >> .env
    echo ADMIN_PASSWORD=admin123 >> .env
    echo ADMIN_NAME=Administrator >> .env
    echo NODE_ENV=development >> .env
    echo PORT=3001 >> .env
    echo SEED_SAMPLE_DATA=true >> .env
    echo.
)

echo [INFO] Starte Backend-Server auf Port 3001...
start "Hegner Backend" cmd /k "npm run dev:server"

echo [INFO] Warte 3 Sekunden...
timeout /t 3 /nobreak >nul

echo [INFO] Starte Frontend-Server auf Port 5173...
start "Hegner Frontend" cmd /k "npm run dev"

echo.
echo ============================================
echo   Server gestartet!
echo ============================================
echo   Backend:  http://localhost:3001
echo   Frontend: http://localhost:5173
echo.
echo   Druecken Sie eine Taste zum Beenden...
echo   (Die Server-Fenster bleiben geoeffnet)
echo ============================================
echo.

pause

