@echo off
REM ============================================
REM Hegner-Müller Intranet - Logs anzeigen
REM ============================================

cd /d "%~dp0.."

if exist "logs\backend.log" (
    echo.
    echo ============================================
    echo   Backend-Logs (letzte 100 Zeilen)
    echo ============================================
    echo.
    powershell -Command "Get-Content logs\backend.log -Tail 100"
    echo.
    echo ============================================
    echo   Ende der Logs
    echo ============================================
    echo.
) else (
    echo.
    echo [WARNUNG] Log-Datei nicht gefunden: logs\backend.log
    echo.
    echo Die Logs werden in der Konsole des Backend-Servers ausgegeben.
    echo Oeffnen Sie das Backend-Server-Fenster, um die Logs zu sehen.
    echo.
    echo Um Logs in eine Datei zu schreiben, starten Sie den Server mit:
    echo   .\scripts\start-server-with-logs.bat
    echo.
)

pause

