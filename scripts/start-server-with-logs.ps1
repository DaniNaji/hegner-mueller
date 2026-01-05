# ============================================
# Hegner-Müller Intranet - Server mit Log-Datei
# ============================================

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Starte Backend-Server mit Log-Datei" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Wechsle ins Projektverzeichnis
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptPath
Set-Location $projectRoot

# Erstelle logs-Verzeichnis falls nicht vorhanden
if (!(Test-Path "logs")) {
    New-Item -ItemType Directory -Path "logs" | Out-Null
}

$logFile = Join-Path $projectRoot "logs\backend.log"

Write-Host "[INFO] Starte Backend-Server..." -ForegroundColor Yellow
Write-Host "[INFO] Logs werden in $logFile geschrieben" -ForegroundColor Yellow
Write-Host ""

# Starte Server und leite Ausgabe in Log-Datei um
$process = Start-Process -FilePath "node" -ArgumentList "server/start.js" -NoNewWindow -PassThru -RedirectStandardOutput $logFile -RedirectStandardError $logFile

Write-Host "[INFO] Server gestartet (PID: $($process.Id))" -ForegroundColor Green
Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Server läuft!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Backend: http://localhost:3001" -ForegroundColor White
Write-Host "Logs:    $logFile" -ForegroundColor White
Write-Host ""
Write-Host "Zum Anzeigen der Logs in Echtzeit:" -ForegroundColor Yellow
Write-Host "  Get-Content $logFile -Wait -Tail 50" -ForegroundColor Gray
Write-Host ""
Write-Host "Zum Anzeigen der letzten 100 Zeilen:" -ForegroundColor Yellow
Write-Host "  Get-Content $logFile -Tail 100" -ForegroundColor Gray
Write-Host ""

