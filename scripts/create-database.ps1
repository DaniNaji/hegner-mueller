# ============================================
# MySQL Datenbank erstellen
# ============================================

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Erstelle MySQL-Datenbank" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$mysqlExe = $null
$mysqlPaths = @(
    "C:\Program Files\MySQL\MySQL Server 9.5\bin\mysql.exe",
    "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe",
    "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe",
    "C:\xampp\mysql\bin\mysql.exe"
)

foreach ($path in $mysqlPaths) {
    if (Test-Path $path) {
        $mysqlExe = $path
        Write-Host "[OK] MySQL gefunden: $path" -ForegroundColor Green
        break
    }
}

if (!$mysqlExe) {
    Write-Host "[FEHLER] MySQL nicht gefunden!" -ForegroundColor Red
    Write-Host "Bitte erstellen Sie die Datenbank manuell:" -ForegroundColor Yellow
    Write-Host "  1. Oeffnen Sie MySQL Command Line Client" -ForegroundColor White
    Write-Host "  2. Fuehren Sie aus:" -ForegroundColor White
    Write-Host "     CREATE DATABASE hegner_intranet CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" -ForegroundColor Gray
    exit 1
}

Write-Host ""
Write-Host "Erstelle Datenbank 'hegner_intranet'..." -ForegroundColor Yellow

# Versuche Datenbank zu erstellen
$createDbQuery = "CREATE DATABASE IF NOT EXISTS hegner_intranet CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
$result = & $mysqlExe -u root -e $createDbQuery 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Datenbank erfolgreich erstellt!" -ForegroundColor Green
    
    # Prüfe ob Datenbank existiert
    $checkQuery = "SHOW DATABASES LIKE 'hegner_intranet';"
    $checkResult = & $mysqlExe -u root -e $checkQuery 2>&1
    
    if ($checkResult -match "hegner_intranet") {
        Write-Host "[OK] Datenbank-Verifizierung erfolgreich!" -ForegroundColor Green
    }
} else {
    Write-Host "[FEHLER] Konnte Datenbank nicht erstellen" -ForegroundColor Red
    Write-Host "Fehler: $result" -ForegroundColor Red
    Write-Host ""
    Write-Host "Versuchen Sie es manuell:" -ForegroundColor Yellow
    Write-Host "  mysql -u root -e `"CREATE DATABASE hegner_intranet CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`"" -ForegroundColor Gray
    exit 1
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Fertig!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Starten Sie den Backend-Server neu:" -ForegroundColor Yellow
Write-Host "  .\scripts\stop-backend.bat" -ForegroundColor Gray
Write-Host "  npm run dev:server" -ForegroundColor Gray
Write-Host ""

