# ============================================
# Hegner-Müller Intranet - Firewall Setup
# ============================================
# Erstellt eine Firewall-Regel für Port 3001
# ============================================

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Firewall-Regel erstellen" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$port = 3001
$ruleName = "Hegner Intranet - Port $port"

# Prüfe ob Regel bereits existiert
$existingRule = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue

if ($existingRule) {
    Write-Host "  ⚠ Firewall-Regel '$ruleName' existiert bereits" -ForegroundColor Yellow
    $response = Read-Host "  Möchten Sie sie neu erstellen? (j/n)"
    if ($response -ne "j" -and $response -ne "J") {
        Write-Host "  Abgebrochen." -ForegroundColor Yellow
        exit 0
    }
    Remove-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue
}

try {
    # Erstelle Firewall-Regel
    New-NetFirewallRule `
        -DisplayName $ruleName `
        -Direction Inbound `
        -Protocol TCP `
        -LocalPort $port `
        -Action Allow `
        -Description "Hegner-Müller Intranet - Erlaubt Zugriff auf Port $port" `
        -ErrorAction Stop
    
    Write-Host "  ✓ Firewall-Regel '$ruleName' erfolgreich erstellt" -ForegroundColor Green
    Write-Host "  Port $port ist jetzt für eingehende Verbindungen geöffnet" -ForegroundColor Green
} catch {
    Write-Host "  ✗ FEHLER beim Erstellen der Firewall-Regel:" -ForegroundColor Red
    Write-Host "    $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "  Mögliche Lösungen:" -ForegroundColor Yellow
    Write-Host "    - Führen Sie PowerShell als Administrator aus" -ForegroundColor White
    Write-Host "    - Erstellen Sie die Regel manuell in der Windows-Firewall" -ForegroundColor White
    exit 1
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Fertig!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan

