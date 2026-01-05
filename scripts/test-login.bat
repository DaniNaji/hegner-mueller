@echo off
REM ============================================
REM Test Login-Endpoint
REM ============================================

echo.
echo Teste Login-Endpoint...
echo.

cd /d "%~dp0.."

REM Prüfe ob Backend läuft
echo [1/3] Prüfe Backend-Server...
curl -s http://localhost:3001/api/health >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✓ Backend läuft auf Port 3001
) else (
    echo ✗ Backend läuft NICHT! Bitte starten Sie den Server zuerst.
    echo   Führen Sie aus: npm run dev:server
    pause
    exit /b 1
)

echo.
echo [2/3] Teste Login mit admin@local.dev...
echo.

REM Test Login (PowerShell)
powershell -Command "$body = @{email='admin@local.dev';password='admin123'} | ConvertTo-Json; try { $response = Invoke-WebRequest -Uri 'http://localhost:3001/api/auth/login' -Method POST -Body $body -ContentType 'application/json' -UseBasicParsing; Write-Host '✓ Login erfolgreich!'; $data = $response.Content | ConvertFrom-Json; Write-Host 'Token erhalten: ' $data.token.Substring(0,30) '...' } catch { Write-Host '✗ Login fehlgeschlagen:'; Write-Host $_.Exception.Message }"

echo.
echo [3/3] Fertig!
echo.
pause

