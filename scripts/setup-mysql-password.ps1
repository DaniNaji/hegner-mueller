# ============================================
# MySQL Passwort in .env setzen
# ============================================

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "MySQL Passwort konfigurieren" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$envFile = ".env"
if (!(Test-Path $envFile)) {
    Write-Host "[FEHLER] .env Datei nicht gefunden!" -ForegroundColor Red
    exit 1
}

Write-Host "Aktuelle .env Konfiguration:" -ForegroundColor Yellow
Get-Content $envFile | Select-String "MYSQL_" | ForEach-Object {
    if ($_ -match "PASSWORD") {
        Write-Host "  $($_.Line.Split('=')[0])=***" -ForegroundColor Gray
    } else {
        Write-Host "  $_" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "Optionen:" -ForegroundColor Cyan
Write-Host "  1. Passwort in .env setzen (empfohlen)" -ForegroundColor White
Write-Host "  2. MySQL ohne Passwort konfigurieren" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Waehlen Sie eine Option (1 oder 2)"

if ($choice -eq "1") {
    Write-Host ""
    Write-Host "Geben Sie das MySQL root-Passwort ein:" -ForegroundColor Yellow
    Write-Host "(Wenn Sie kein Passwort haben, druecken Sie Enter)" -ForegroundColor Gray
    $password = Read-Host "Passwort" -AsSecureString
    $plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
    )
    
    # Aktualisiere .env
    $content = Get-Content $envFile
    $updated = $false
    $newContent = $content | ForEach-Object {
        if ($_ -match "^MYSQL_PASSWORD=") {
            $updated = $true
            "MYSQL_PASSWORD=$plainPassword"
        } else {
            $_
        }
    }
    
    if (!$updated) {
        # Füge MYSQL_PASSWORD hinzu, falls nicht vorhanden
        $newContent += "MYSQL_PASSWORD=$plainPassword"
    }
    
    $newContent | Set-Content $envFile
    Write-Host ""
    Write-Host "[OK] .env Datei aktualisiert!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Starten Sie den Backend-Server neu:" -ForegroundColor Yellow
    Write-Host "  .\scripts\stop-backend.bat" -ForegroundColor Gray
    Write-Host "  npm run dev:server" -ForegroundColor Gray
    
} elseif ($choice -eq "2") {
    Write-Host ""
    Write-Host "Um MySQL ohne Passwort zu konfigurieren:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "1. Oeffnen Sie MySQL Command Line Client" -ForegroundColor White
    Write-Host "2. Fuehren Sie aus:" -ForegroundColor White
    Write-Host "   ALTER USER 'root'@'localhost' IDENTIFIED BY '';" -ForegroundColor Gray
    Write-Host "   FLUSH PRIVILEGES;" -ForegroundColor Gray
    Write-Host ""
    Write-Host "3. Stellen Sie sicher, dass MYSQL_PASSWORD in .env leer ist:" -ForegroundColor White
    Write-Host "   MYSQL_PASSWORD=" -ForegroundColor Gray
    Write-Host ""
} else {
    Write-Host "[FEHLER] Ungueltige Auswahl" -ForegroundColor Red
    exit 1
}

Write-Host ""

