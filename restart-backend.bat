@echo off
echo ===============================================
echo Backend-Server Neustart
echo ===============================================
echo.
echo Stoppe alle Node-Prozesse...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul
echo.
echo Starte Backend-Server...
cd /d "%~dp0"
start "Backend-Server" cmd /k "npm run dev:server"
echo.
echo Backend-Server wird gestartet...
echo Warten Sie 3 Sekunden...
timeout /t 3 /nobreak >nul
echo.
echo ===============================================
echo FERTIG! Backend läuft in neuem Fenster.
echo ===============================================
pause

