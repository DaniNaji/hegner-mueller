# ============================================
# Hegner-Müller Intranet - Setup-Prüfung
# ============================================
# Prüft ob alle Voraussetzungen erfüllt sind
# ============================================

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Setup-Prüfung" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$allOk = $true

# 1. Node.js
Write-Host "[1/7] Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "  ✓ Node.js $nodeVersion installiert" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Node.js nicht gefunden" -ForegroundColor Red
    $allOk = $false
}

# 2. npm
Write-Host "[2/7] npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "  ✓ npm $npmVersion installiert" -ForegroundColor Green
} catch {
    Write-Host "  ✗ npm nicht gefunden" -ForegroundColor Red
    $allOk = $false
}

# 3. node_modules
Write-Host "[3/7] Abhängigkeiten..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Write-Host "  ✓ node_modules vorhanden" -ForegroundColor Green
} else {
    Write-Host "  ✗ node_modules nicht gefunden - führen Sie 'npm install' aus" -ForegroundColor Red
    $allOk = $false
}

# 4. .env Datei
Write-Host "[4/7] Konfiguration (.env)..." -ForegroundColor Yellow
if (Test-Path ".env") {
    Write-Host "  ✓ .env Datei vorhanden" -ForegroundColor Green
    
    # Prüfe wichtige Variablen
    $envContent = Get-Content .env -Raw
    if ($envContent -notmatch "JWT_SECRET=") {
        Write-Host "  ⚠ JWT_SECRET nicht gefunden" -ForegroundColor Yellow
    }
    if ($envContent -notmatch "MYSQL_DATABASE=") {
        Write-Host "  ⚠ MYSQL_DATABASE nicht gefunden" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ✗ .env Datei nicht gefunden" -ForegroundColor Red
    $allOk = $false
}

# 5. Frontend Build
Write-Host "[5/7] Frontend Build..." -ForegroundColor Yellow
if (Test-Path "dist\index.html") {
    Write-Host "  OK: Frontend gebaut (dist vorhanden)" -ForegroundColor Green
} else {
    Write-Host "  WARNUNG: Frontend nicht gebaut - fuehren Sie 'npm run build' aus" -ForegroundColor Yellow
}

# 6. MySQL Setup-Skript
Write-Host "[6/7] MySQL Setup-Skript..." -ForegroundColor Yellow
if (Test-Path "database\setup.sql") {
    Write-Host "  OK: setup.sql vorhanden" -ForegroundColor Green
} else {
    Write-Host "  FEHLER: setup.sql nicht gefunden" -ForegroundColor Red
    $allOk = $false
}

# 7. MySQL Verbindung (optional)
Write-Host "[7/7] MySQL Verbindung (optional)..." -ForegroundColor Yellow
try {
    # Lade .env Variablen
    if (Test-Path ".env") {
        Get-Content .env | ForEach-Object {
            if ($_ -match "^([^#][^=]+)=(.*)$") {
                $key = $matches[1].Trim()
                $value = $matches[2].Trim()
                [Environment]::SetEnvironmentVariable($key, $value, "Process")
            }
        }
    }
    
    $mysqlHost = [Environment]::GetEnvironmentVariable("MYSQL_HOST", "Process")
    $mysqlPort = [Environment]::GetEnvironmentVariable("MYSQL_PORT", "Process")
    
    if ($mysqlHost) {
        Write-Host "  INFO: MySQL Host: $mysqlHost`:$mysqlPort" -ForegroundColor Cyan
        Write-Host "  INFO: Verbindungstest wird nicht durchgefuehrt (optional)" -ForegroundColor Cyan
    } else {
        Write-Host "  WARNUNG: MySQL Host nicht konfiguriert" -ForegroundColor Yellow
    }
} catch {
    Write-Host "  WARNUNG: Konnte MySQL-Konfiguration nicht pruefen" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
if ($allOk) {
    Write-Host "OK: Alle grundlegenden Voraussetzungen erfüllt!" -ForegroundColor Green
} else {
    Write-Host "FEHLER: Einige Voraussetzungen fehlen" -ForegroundColor Red
    Write-Host "  Fuehren Sie '.\scripts\setup-intranet.ps1' aus" -ForegroundColor Yellow
}
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

