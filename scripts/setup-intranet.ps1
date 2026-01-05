# ============================================
# Hegner-Müller Intranet - Setup-Skript
# ============================================
# Dieses Skript führt die grundlegenden Setup-Schritte aus
# ============================================

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Hegner-Müller Intranet - Setup" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# 1. Prüfe Node.js
Write-Host "[1/6] Prüfe Node.js Installation..." -ForegroundColor Yellow
$nodeVersion = node --version
if ($LASTEXITCODE -ne 0) {
    Write-Host "FEHLER: Node.js ist nicht installiert!" -ForegroundColor Red
    Write-Host "Bitte installieren Sie Node.js von https://nodejs.org/" -ForegroundColor Red
    exit 1
}
Write-Host "  ✓ Node.js $nodeVersion gefunden" -ForegroundColor Green

# 2. Prüfe npm
Write-Host "[2/6] Prüfe npm Installation..." -ForegroundColor Yellow
$npmVersion = npm --version
if ($LASTEXITCODE -ne 0) {
    Write-Host "FEHLER: npm ist nicht installiert!" -ForegroundColor Red
    exit 1
}
Write-Host "  ✓ npm $npmVersion gefunden" -ForegroundColor Green

# 3. Installiere Abhängigkeiten
Write-Host "[3/6] Installiere Abhängigkeiten..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "FEHLER: npm install fehlgeschlagen!" -ForegroundColor Red
    exit 1
}
Write-Host "  ✓ Abhängigkeiten installiert" -ForegroundColor Green

# 4. Prüfe .env Datei
Write-Host "[4/6] Prüfe Konfiguration..." -ForegroundColor Yellow
if (!(Test-Path .env)) {
    Write-Host "  ⚠ .env Datei nicht gefunden" -ForegroundColor Yellow
    if (Test-Path .env.example) {
        Copy-Item .env.example .env
        Write-Host "  ✓ .env.example wurde nach .env kopiert" -ForegroundColor Green
        Write-Host "  ⚠ BITTE BEARBEITEN SIE .env MIT IHREN DATENBANK-ZUGANGSDATEN!" -ForegroundColor Yellow
    } else {
        Write-Host "  ⚠ Erstelle .env mit Standardwerten..." -ForegroundColor Yellow
        # Erstelle .env mit Standardwerten
        @"
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=hegner_intranet
JWT_SECRET=$([Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }) -as [byte[]]))
ADMIN_EMAIL=admin@hegner-mueller.de
ADMIN_PASSWORD=admin123
ADMIN_NAME=Administrator
PORT=3001
NODE_ENV=development
SEED_SAMPLE_DATA=false
"@ | Out-File -FilePath .env -Encoding utf8
        Write-Host "  ✓ .env Datei erstellt" -ForegroundColor Green
        Write-Host "  ⚠ BITTE BEARBEITEN SIE .env MIT IHREN DATENBANK-ZUGANGSDATEN!" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ✓ .env Datei gefunden" -ForegroundColor Green
}

# 5. Baue Frontend
Write-Host "[5/6] Baue Frontend..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "FEHLER: Frontend-Build fehlgeschlagen!" -ForegroundColor Red
    exit 1
}
Write-Host "  ✓ Frontend gebaut" -ForegroundColor Green

# 6. MySQL Setup-Hinweise
Write-Host "[6/6] MySQL Setup-Hinweise..." -ForegroundColor Yellow
Write-Host ""
Write-Host "  ⚠ WICHTIG: MySQL-Datenbank muss noch eingerichtet werden!" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Führen Sie folgende Schritte aus:" -ForegroundColor Cyan
Write-Host "  1. Erstellen Sie die Datenbank:" -ForegroundColor White
Write-Host "     mysql -u root -p < database\setup.sql" -ForegroundColor Gray
Write-Host ""
Write-Host "  2. Erstellen Sie einen Applikations-Benutzer (optional):" -ForegroundColor White
Write-Host "     mysql -u root -p < database\create_user.sql" -ForegroundColor Gray
Write-Host "     (Passen Sie das Passwort in create_user.sql an!)" -ForegroundColor Gray
Write-Host ""
Write-Host "  3. Bearbeiten Sie .env mit Ihren MySQL-Zugangsdaten" -ForegroundColor White
Write-Host ""

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Setup abgeschlossen!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Nächste Schritte:" -ForegroundColor Yellow
Write-Host "  1. MySQL-Datenbank einrichten (siehe oben)" -ForegroundColor White
Write-Host "  2. .env Datei mit Datenbank-Zugangsdaten bearbeiten" -ForegroundColor White
Write-Host "  3. Applikation starten: npm start" -ForegroundColor White
Write-Host "  4. Im Browser öffnen: http://localhost:3001" -ForegroundColor White
Write-Host ""

