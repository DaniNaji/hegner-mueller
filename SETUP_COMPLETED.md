# Setup abgeschlossen - Zusammenfassung

## Durchgeführte Schritte

### ✅ 1. Konfigurationsdateien erstellt
- `.env.example` - Vorlage für Umgebungsvariablen
- `.env` - Aktuelle Konfiguration (mit generiertem JWT_SECRET)

### ✅ 2. JWT_SECRET generiert
- JWT_SECRET wurde automatisch generiert und in `.env` gespeichert
- **WICHTIG:** Für Produktion bitte ein neues, sicheres JWT_SECRET generieren!

### ✅ 3. Frontend gebaut
- Frontend wurde erfolgreich gebaut (`npm run build`)
- Produktions-Build befindet sich im `dist/` Ordner

### ✅ 4. Abhängigkeiten installiert
- Alle npm-Pakete sind installiert (`node_modules/` vorhanden)

### ✅ 5. Setup-Skripte erstellt
- `scripts/setup-intranet.ps1` - Automatisches Setup-Skript
- `scripts/check-setup.ps1` - Prüfung der Voraussetzungen
- `scripts/setup-firewall.ps1` - Firewall-Konfiguration
- `database/create_user.sql` - MySQL Benutzer-Setup

## Nächste Schritte (manuell ausführen)

### 1. MySQL-Datenbank einrichten

```bash
# Datenbank und Tabellen erstellen
mysql -u root -p < database/setup.sql
```

### 2. MySQL Applikations-Benutzer erstellen (optional)

```bash
# Bearbeiten Sie zuerst database/create_user.sql und ändern Sie das Passwort!
mysql -u root -p < database/create_user.sql
```

### 3. .env Datei anpassen

Bearbeiten Sie die `.env` Datei und passen Sie an:
- `MYSQL_HOST` - IP-Adresse des MySQL-Servers
- `MYSQL_USER` - MySQL-Benutzername
- `MYSQL_PASSWORD` - MySQL-Passwort
- `MYSQL_DATABASE` - Datenbankname (Standard: `hegner_intranet`)
- `ADMIN_EMAIL` - E-Mail-Adresse des Administrators
- `ADMIN_PASSWORD` - Passwort des Administrators (BITTE ÄNDERN!)

### 4. Firewall konfigurieren (optional)

```powershell
# Als Administrator ausführen
powershell -ExecutionPolicy Bypass -File scripts\setup-firewall.ps1
```

### 5. Applikation starten

```bash
# Entwicklung
npm run dev:all

# Produktion
npm start
```

### 6. Erster Login

1. Öffnen Sie `http://localhost:3001` im Browser
2. Melden Sie sich mit den konfigurierten Admin-Zugangsdaten an
3. Ändern Sie das Admin-Passwort nach dem ersten Login

## Verfügbare Skripte

- `scripts/setup-intranet.ps1` - Vollständiges Setup durchführen
- `scripts/check-setup.ps1` - Voraussetzungen prüfen
- `scripts/setup-firewall.ps1` - Firewall-Regel erstellen
- `scripts/start-production.bat` - Produktions-Server starten
- `scripts/start-dev.bat` - Entwicklungsserver starten

## Wichtige Hinweise

⚠️ **Sicherheit:**
- Ändern Sie das JWT_SECRET in `.env` für Produktion!
- Verwenden Sie starke Passwörter für MySQL und Admin-Account
- Beschränken Sie MySQL-Zugriff auf das Firmennetzwerk

⚠️ **Backup:**
- Erstellen Sie regelmäßig Backups der MySQL-Datenbank
- Die `.env` Datei enthält sensible Daten - nicht in Git committen!

## Troubleshooting

Bei Problemen führen Sie aus:
```powershell
powershell -ExecutionPolicy Bypass -File scripts\check-setup.ps1
```

Dies prüft alle Voraussetzungen und zeigt eventuelle Probleme an.

