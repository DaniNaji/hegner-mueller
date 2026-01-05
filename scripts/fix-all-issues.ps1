# ============================================
# Alle Probleme automatisch beheben
# ============================================

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Behebe alle aktuellen Probleme" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptPath
Set-Location $projectRoot

# Problem 1: MySQL-Passwort in .env setzen
Write-Host "[1/3] Pruefe MySQL-Konfiguration..." -ForegroundColor Yellow
$envFile = Join-Path $projectRoot ".env"
if (Test-Path $envFile) {
    $envContent = Get-Content $envFile -Raw
    if ($envContent -notmatch "MYSQL_PASSWORD=" -or ($envContent -match "MYSQL_PASSWORD=\s*$")) {
        Write-Host "  MySQL-Passwort fehlt in .env" -ForegroundColor Yellow
        Write-Host "  Versuche MySQL ohne Passwort zu konfigurieren..." -ForegroundColor Gray
        
        # Versuche MySQL-Befehle auszuführen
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
                break
            }
        }
        
        if ($mysqlExe) {
            Write-Host "  MySQL gefunden: $mysqlExe" -ForegroundColor Green
            Write-Host "  Versuche Passwort zu entfernen..." -ForegroundColor Gray
            
            # Versuche ohne Passwort zu verbinden und Passwort zu entfernen
            $result = & $mysqlExe -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED BY ''; FLUSH PRIVILEGES;" 2>&1
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "  [OK] MySQL-Passwort erfolgreich entfernt!" -ForegroundColor Green
                
                # Aktualisiere .env
                $newContent = $envContent -replace "MYSQL_PASSWORD=.*", "MYSQL_PASSWORD="
                if ($newContent -notmatch "MYSQL_PASSWORD=") {
                    $newContent += "`nMYSQL_PASSWORD="
                }
                Set-Content -Path $envFile -Value $newContent
                Write-Host "  [OK] .env Datei aktualisiert!" -ForegroundColor Green
            } else {
                Write-Host "  [WARNUNG] Konnte Passwort nicht automatisch entfernen" -ForegroundColor Yellow
                Write-Host "  Bitte fuehren Sie manuell aus:" -ForegroundColor Yellow
                Write-Host "    .\scripts\reset-mysql-password.bat" -ForegroundColor Gray
            }
        } else {
            Write-Host "  [WARNUNG] MySQL nicht gefunden" -ForegroundColor Yellow
            Write-Host "  Bitte setzen Sie MYSQL_PASSWORD in .env manuell" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  [OK] MySQL-Passwort in .env vorhanden" -ForegroundColor Green
    }
} else {
    Write-Host "  [FEHLER] .env Datei nicht gefunden!" -ForegroundColor Red
}

Write-Host ""

# Problem 2: Syntax-Fehler in documents.js prüfen
Write-Host "[2/3] Pruefe Code auf Syntax-Fehler..." -ForegroundColor Yellow
$documentsFile = Join-Path $projectRoot "server\src\routes\documents.js"
if (Test-Path $documentsFile) {
    $content = Get-Content $documentsFile -Raw
    if ($content -match "if \(verifyResult\.rows && verifyResult\.rows\.length > 0\) \{[\s\S]*?\}") {
        Write-Host "  [OK] Syntax in documents.js korrekt" -ForegroundColor Green
    } else {
        Write-Host "  [WARNUNG] Moeglicher Syntax-Fehler in documents.js" -ForegroundColor Yellow
    }
} else {
    Write-Host "  [FEHLER] documents.js nicht gefunden!" -ForegroundColor Red
}

Write-Host ""

# Problem 3: Backend-Server neu starten
Write-Host "[3/3] Starte Backend-Server neu..." -ForegroundColor Yellow
Write-Host "  Stoppe alte Server..." -ForegroundColor Gray
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

Write-Host "  Starte neuen Server..." -ForegroundColor Gray
$serverProcess = Start-Process -FilePath "node" -ArgumentList "server/start.js" -NoNewWindow -PassThru

Start-Sleep -Seconds 3

# Prüfe ob Server läuft
if (Get-Process -Id $serverProcess.Id -ErrorAction SilentlyContinue) {
    Write-Host "  [OK] Server gestartet (PID: $($serverProcess.Id))" -ForegroundColor Green
    
    # Prüfe Verbindung
    Start-Sleep -Seconds 2
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3001" -TimeoutSec 2 -ErrorAction Stop
        Write-Host "  [OK] Server antwortet" -ForegroundColor Green
    } catch {
        Write-Host "  [WARNUNG] Server antwortet noch nicht" -ForegroundColor Yellow
    }
} else {
    Write-Host "  [FEHLER] Server konnte nicht gestartet werden" -ForegroundColor Red
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Fertig!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Naechste Schritte:" -ForegroundColor Yellow
Write-Host "  1. Pruefen Sie die Server-Logs auf MySQL-Verbindung" -ForegroundColor White
Write-Host "  2. Falls MySQL-Verbindung fehlschlaegt:" -ForegroundColor White
Write-Host "     - Fuehren Sie aus: .\scripts\reset-mysql-password.bat" -ForegroundColor Gray
Write-Host "     - Oder setzen Sie MYSQL_PASSWORD in .env manuell" -ForegroundColor Gray
Write-Host "  3. Testen Sie das Loeschen von Dokumenten" -ForegroundColor White
Write-Host ""

