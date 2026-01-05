# Hegner-Müller Intranet - IT-Übergabedokumentation

## Übersicht

Diese Dokumentation beschreibt die Installation und Einrichtung des Hegner-Müller Intranet-Systems für das IT-Team.

**Systemanforderungen:**
- Node.js 18+ (LTS empfohlen)
- MySQL 8.0+
- Windows Server / Linux Server im Firmennetzwerk

---

## 1. MySQL-Datenbank einrichten

### 1.1 Datenbank erstellen

Führen Sie das mitgelieferte SQL-Skript aus:

```bash
mysql -u root -p < database/setup.sql
```

Oder manuell:

```sql
CREATE DATABASE hegner_intranet
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### 1.2 Applikations-Benutzer erstellen

```sql
-- Benutzer erstellen (Passwort anpassen!)
CREATE USER 'hegner_app'@'%' IDENTIFIED BY 'IHR_SICHERES_PASSWORT';

-- Berechtigungen vergeben
GRANT SELECT, INSERT, UPDATE, DELETE ON hegner_intranet.* TO 'hegner_app'@'%';

FLUSH PRIVILEGES;
```

> ⚠️ **Sicherheitshinweis:** Verwenden Sie ein starkes Passwort und beschränken Sie den Zugriff auf das Firmennetzwerk.

---

## 2. Applikation installieren

### 2.1 Node.js installieren

Download: https://nodejs.org/ (LTS Version)

### 2.2 Projektordner kopieren

Kopieren Sie den gesamten `hegner`-Ordner auf den Server.

### 2.3 Abhängigkeiten installieren

```bash
cd /pfad/zum/hegner
npm install --production
```

---

## 3. Konfiguration

### 3.1 Umgebungsvariablen einrichten

```bash
# Konfigurationsdatei erstellen
cp .env.example .env
```

Bearbeiten Sie die `.env` Datei:

```env
# MySQL-Verbindung (ANPASSEN!)
MYSQL_HOST=192.168.1.100      # IP des MySQL-Servers
MYSQL_PORT=3306
MYSQL_USER=hegner_app
MYSQL_PASSWORD=IHR_DB_PASSWORT
MYSQL_DATABASE=hegner_intranet

# Sicherheit (ANPASSEN!)
JWT_SECRET=GENERIEREN_SIE_EINEN_LANGEN_ZUFAELLIGEN_STRING

# Administrator (ANPASSEN!)
ADMIN_EMAIL=admin@hegner-mueller.de
ADMIN_PASSWORD=SICHERES_PASSWORT
ADMIN_NAME=Administrator

# Netzwerk-Beschränkung (ANPASSEN!)
ALLOWED_IP_RANGES=192.168.1.0/24   # Ihr Firmennetzwerk

# Server
PORT=3001
NODE_ENV=production
```

### 3.2 JWT-Secret generieren

**Windows (PowerShell):**
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }) -as [byte[]])
```

**Linux:**
```bash
openssl rand -base64 32
```

---

## 4. Applikation starten

### 4.1 Manueller Start (Test)

```bash
npm start
```

Die Applikation ist dann erreichbar unter: `http://SERVER_IP:3001`

### 4.2 Als Windows-Dienst (Produktion)

**Option A: PM2 (empfohlen)**

```bash
# PM2 global installieren
npm install -g pm2

# Applikation starten
pm2 start server/index.js --name "hegner-intranet"

# Beim Systemstart automatisch starten
pm2 startup
pm2 save
```

**Option B: NSSM (Windows Service)**

1. NSSM herunterladen: https://nssm.cc/
2. Service installieren:
```cmd
nssm install HegnerIntranet "C:\Program Files\nodejs\node.exe" "C:\pfad\zum\hegner\server\index.js"
nssm set HegnerIntranet AppDirectory "C:\pfad\zum\hegner"
nssm start HegnerIntranet
```

### 4.3 Als Linux-Dienst (systemd)

Erstellen Sie `/etc/systemd/system/hegner-intranet.service`:

```ini
[Unit]
Description=Hegner-Müller Intranet
After=network.target mysql.service

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/hegner
ExecStart=/usr/bin/node server/index.js
Restart=on-failure
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable hegner-intranet
sudo systemctl start hegner-intranet
```

---

## 5. Netzwerk-Konfiguration

### 5.1 Firewall

Öffnen Sie Port 3001 (oder den konfigurierten Port) für das interne Netzwerk:

**Windows Firewall:**
```powershell
New-NetFirewallRule -DisplayName "Hegner Intranet" -Direction Inbound -Protocol TCP -LocalPort 3001 -Action Allow
```

**Linux (ufw):**
```bash
sudo ufw allow from 192.168.1.0/24 to any port 3001
```

### 5.2 Reverse Proxy (optional)

Für HTTPS oder Port 80/443 kann ein Reverse Proxy verwendet werden:

**nginx Beispiel:**
```nginx
server {
    listen 80;
    server_name intranet.hegner-mueller.local;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

---

## 6. Erster Login

Nach dem Start der Applikation:

1. Öffnen Sie `http://SERVER_IP:3001` im Browser
2. Melden Sie sich mit den konfigurierten Admin-Zugangsdaten an:
   - E-Mail: (wie in ADMIN_EMAIL konfiguriert)
   - Passwort: (wie in ADMIN_PASSWORD konfiguriert)
3. Ändern Sie das Admin-Passwort nach dem ersten Login

---

## 7. Wartung

### Logs prüfen

```bash
# Mit PM2
pm2 logs hegner-intranet

# Mit systemd
journalctl -u hegner-intranet -f
```

### Neustart

```bash
# PM2
pm2 restart hegner-intranet

# systemd
sudo systemctl restart hegner-intranet
```

### Update

```bash
cd /pfad/zum/hegner
git pull  # oder neue Dateien kopieren
npm install --production
pm2 restart hegner-intranet
```

---

## 8. Troubleshooting

| Problem | Lösung |
|---------|--------|
| Verbindung zur Datenbank fehlgeschlagen | MySQL-Zugangsdaten in .env prüfen, MySQL-Server erreichbar? |
| "ZUGRIFF_NUR_IM_FIRMENNETZWERK" | IP-Adresse nicht in ALLOWED_IP_RANGES, Konfiguration anpassen |
| Port bereits belegt | Anderen PORT in .env konfigurieren |
| "JWT_SECRET is required" | JWT_SECRET in .env setzen |

---

## 9. Sicherheitshinweise

- [ ] Starke Passwörter verwenden
- [ ] .env Datei nicht in Git committen (ist bereits in .gitignore)
- [ ] MySQL nur im internen Netzwerk erreichbar machen
- [ ] Regelmäßige Backups der Datenbank
- [ ] Node.js und Abhängigkeiten aktuell halten

---

## Kontakt bei technischen Fragen

Bei Fragen zur Applikation wenden Sie sich an den Entwickler.
