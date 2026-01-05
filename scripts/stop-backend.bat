@echo off
REM ============================================
REM Hegner-Müller Intranet - Backend stoppen
REM ============================================

echo.
echo ============================================
echo   Stoppe Backend-Server
echo ============================================
echo.

echo [INFO] Suche nach laufenden Node.js Prozessen...
tasklist /FI "IMAGENAME eq node.exe" 2>NUL | find /I /N "node.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [INFO] Node.js Prozesse gefunden, beende sie...
    taskkill /F /IM node.exe /T >NUL 2>&1
    timeout /t 2 /nobreak >NUL
    echo [OK] Alle Node.js Prozesse beendet
) else (
    echo [INFO] Keine Node.js Prozesse gefunden
)

echo.
echo ============================================
echo   Fertig!
echo ============================================
echo.

pause

