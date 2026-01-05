# MySQL Setup-Anleitung

## Problem
Der Backend-Server kann keine Verbindung zu MySQL herstellen. Der Fehler `ECONNREFUSED` bedeutet, dass der MySQL-Server nicht läuft oder nicht erreichbar ist.

## Lösung

### Option 1: MySQL installieren und starten (empfohlen für Produktion)

1. **MySQL herunterladen und installieren:**
   - Download: https://dev.mysql.com/downloads/mysql/
   - Wählen Sie "MySQL Installer for Windows"
   - Installieren Sie "MySQL Server" (nicht nur Client)

2. **MySQL-Service starten:**
   ```powershell
   # Als Administrator ausführen
   net start MySQL80
   # oder
   Get-Service MySQL80 | Start-Service
   ```

3. **MySQL konfigurieren:**
   - Öffnen Sie MySQL Command Line Client
   - Erstellen Sie die Datenbank:
     ```sql
     CREATE DATABASE hegner_intranet CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
     ```
   - Erstellen Sie einen Benutzer (optional):
     ```sql
     CREATE USER 'hegner_app'@'localhost' IDENTIFIED BY 'IHR_PASSWORT';
     GRANT ALL PRIVILEGES ON hegner_intranet.* TO 'hegner_app'@'localhost';
     FLUSH PRIVILEGES;
     ```

4. **.env Datei anpassen:**
   - Öffnen Sie `.env`
   - Setzen Sie `MYSQL_PASSWORD` (falls Sie ein Passwort für root gesetzt haben)
   - Falls Sie einen separaten Benutzer erstellt haben, ändern Sie `MYSQL_USER`

### Option 2: Fallback-Modus verwenden (nur für Entwicklung)

Der Server verwendet aktuell den **Fallback-Modus** (In-Memory-Datenbank). Das bedeutet:
- ✅ Die App funktioniert
- ❌ Daten werden **NICHT** gespeichert (verloren nach Neustart)
- ❌ Keine Persistenz

**Für Entwicklung ist das OK, für Produktion müssen Sie MySQL installieren!**

### Option 3: XAMPP/WAMP verwenden (einfacher für Entwicklung)

1. **XAMPP herunterladen:** https://www.apachefriends.org/
2. **Installieren und starten**
3. **MySQL starten** über XAMPP Control Panel
4. **phpMyAdmin öffnen** und Datenbank `hegner_intranet` erstellen
5. **.env anpassen:**
   ```
   MYSQL_HOST=localhost
   MYSQL_PORT=3306
   MYSQL_USER=root
   MYSQL_PASSWORD=          # Leer lassen, wenn kein Passwort gesetzt
   MYSQL_DATABASE=hegner_intranet
   ```

## Prüfen ob MySQL läuft

```powershell
# Service-Status prüfen
Get-Service | Where-Object { $_.Name -like "*mysql*" }

# Port prüfen
Test-NetConnection -ComputerName localhost -Port 3306

# Verbindung testen
mysql -u root -p -e "SELECT 1"
```

## Nach MySQL-Start

1. Backend-Server neu starten:
   ```powershell
   .\scripts\stop-backend.bat
   npm run dev:server
   ```

2. Prüfen Sie die Logs - Sie sollten sehen:
   ```
   MySQL-Verbindung erfolgreich hergestellt
   ```
   Statt:
   ```
   MySQL-Verbindungsfehler: ECONNREFUSED
   ```

