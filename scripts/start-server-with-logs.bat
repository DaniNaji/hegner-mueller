@echo off
REM ============================================
REM Hegner-Müller Intranet - Server mit Log-Datei
REM ============================================

echo.
echo ============================================
echo   Starte Backend-Server mit Log-Datei
echo ============================================
echo.

cd /d "%~dp0.."

REM Erstelle logs-Verzeichnis falls nicht vorhanden
if not exist "logs" mkdir logs

REM Starte Server und leite Ausgabe in Log-Datei um
echo [INFO] Starte Backend-Server...
echo [INFO] Logs werden in logs\backend.log geschrieben
echo.

REM Starte Server im Hintergrund und leite Ausgabe um
start "Hegner Backend (mit Logs)" cmd /k "npm run dev:server 2>&1 | tee logs\backend.log"

echo.
echo ============================================
echo   Server gestartet!
echo ============================================
echo   Backend: http://localhost:3001
echo   Logs:    logs\backend.log
echo.
echo   Zum Anzeigen der Logs:
echo   type logs\backend.log
echo   oder
echo   notepad logs\backend.log
echo.
echo   Druecken Sie eine Taste zum Beenden...
echo ============================================
echo.

pause

