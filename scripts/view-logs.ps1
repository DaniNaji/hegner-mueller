# ============================================
# Hegner-Müller Intranet - Log Viewer
# ============================================
# Zeigt Backend-Logs an
# ============================================

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Backend-Logs" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Prüfe ob Backend läuft
$backendProcess = Get-Process -Name node -ErrorAction SilentlyContinue | Where-Object {
    $cmdLine = (Get-WmiObject Win32_Process -Filter "ProcessId = $($_.Id)").CommandLine
    $cmdLine -like "*server/start.js*" -or $cmdLine -like "*server\start.js*"
}

if ($backendProcess) {
    Write-Host "Backend-Server läuft (PID: $($backendProcess.Id))" -ForegroundColor Green
    Write-Host "Startzeit: $($backendProcess.StartTime)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "HINWEIS: Die Logs werden in der Konsole des Backend-Servers ausgegeben." -ForegroundColor Yellow
    Write-Host "Um die Logs zu sehen:" -ForegroundColor Yellow
    Write-Host "  1. Öffnen Sie das Backend-Server-Fenster (wurde beim Start geöffnet)" -ForegroundColor White
    Write-Host "  2. Oder starten Sie den Server neu mit: npm run dev:server" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host "Backend-Server läuft NICHT!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Starten Sie den Server mit:" -ForegroundColor Yellow
    Write-Host "  npm run dev:server" -ForegroundColor White
    Write-Host "  oder" -ForegroundColor White
    Write-Host "  .\scripts\start-dev.bat" -ForegroundColor White
    Write-Host ""
}

# Prüfe Server-Status
Write-Host "Prüfe Server-Status..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/api/auth/me" -Method GET -ErrorAction Stop -TimeoutSec 2
    Write-Host "  Server antwortet (Status: $($response.StatusCode))" -ForegroundColor Green
} catch {
    if ($_.Exception.Response.StatusCode -eq 401) {
        Write-Host "  Server antwortet (401 Unauthorized - erwartet, da nicht eingeloggt)" -ForegroundColor Green
    } else {
        Write-Host "  Server antwortet NICHT oder ist nicht erreichbar" -ForegroundColor Red
        Write-Host "  Fehler: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Aktuelle Backend-Logs (letzte 50 Zeilen)" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "HINWEIS: Da die Logs in der Konsole ausgegeben werden," -ForegroundColor Yellow
Write-Host "können wir sie hier nicht direkt anzeigen." -ForegroundColor Yellow
Write-Host ""
Write-Host "Um die Logs zu sehen:" -ForegroundColor Cyan
Write-Host "  1. Öffnen Sie das Terminal/Fenster, in dem der Backend-Server läuft" -ForegroundColor White
Write-Host "  2. Die Logs werden dort in Echtzeit angezeigt" -ForegroundColor White
Write-Host ""
Write-Host "Typische Log-Meldungen:" -ForegroundColor Cyan
Write-Host "  - [CREATE Document] Erstelle Dokument: ..." -ForegroundColor Gray
Write-Host "  - [DELETE] Versuche Dokument mit ID ... zu löschen..." -ForegroundColor Gray
Write-Host "  - [DELETE] Dokument erfolgreich gelöscht und verifiziert" -ForegroundColor Gray
Write-Host "  - MySQL-Verbindung erfolgreich hergestellt" -ForegroundColor Gray
Write-Host "  - Server listening on port 3001" -ForegroundColor Gray
Write-Host ""

