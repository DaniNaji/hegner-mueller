@echo off
echo ===============================================
echo VOLLSTÄNDIGER NEUSTART - Backend + Frontend
echo ===============================================
echo.
echo Stoppe alle Node-Prozesse...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul
echo.
echo Starte Backend-Server (Port 3001)...
cd /d "%~dp0"
start "Backend-Server" cmd /k "npm run dev:server"
timeout /t 3 /nobreak >nul
echo.
echo Starte Frontend-Server (Port 5173)...
start "Frontend-Server" cmd /k "npm run dev"
timeout /t 2 /nobreak >nul
echo.
echo ===============================================
echo FERTIG!
echo.
echo Backend:  http://localhost:3001
echo Frontend: http://localhost:5173
echo.
echo Login-Zugangsdaten:
echo Email:    admin@local.dev
echo Passwort: admin123
echo ===============================================
echo.
pause

