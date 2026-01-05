@echo off
REM ============================================
REM Hegner-Müller Intranet - Server stoppen
REM ============================================

echo.
echo [INFO] Stoppe alle Node.js Prozesse...
echo.

REM Stoppe alle Node.js Prozesse
taskkill /F /IM node.exe 2>nul

if %ERRORLEVEL% EQU 0 (
    echo [OK] Alle Server wurden gestoppt.
) else (
    echo [INFO] Keine laufenden Server gefunden.
)

echo.
pause

