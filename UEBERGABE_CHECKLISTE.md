# Übergabe-Checkliste für IT-Team

## ✅ Vor der Installation

- [ ] Node.js 18+ auf Server installiert
- [ ] MySQL 8.0+ Server verfügbar und erreichbar
- [ ] Firewall-Port 3001 (oder gewünschter Port) freigegeben
- [ ] Server-IP/Hostname bekannt

---

## ✅ Datenbank einrichten

```bash
# 1. SQL-Skript ausführen
mysql -u root -p < database/setup.sql

# 2. Applikations-Benutzer erstellen
mysql -u root -p
```

```sql
CREATE USER 'hegner_app'@'%' IDENTIFIED BY 'IHR_PASSWORT';
GRANT SELECT, INSERT, UPDATE, DELETE ON hegner_intranet.* TO 'hegner_app'@'%';
FLUSH PRIVILEGES;
```

- [ ] Datenbank `hegner_intranet` erstellt
- [ ] Benutzer `hegner_app` erstellt mit sicherem Passwort
- [ ] Berechtigungen vergeben

---

## ✅ Applikation konfigurieren

```bash
# Konfiguration erstellen
cp .env.example .env
```

Datei `.env` bearbeiten:

- [ ] `MYSQL_HOST` = IP des MySQL-Servers
- [ ] `MYSQL_USER` = hegner_app
- [ ] `MYSQL_PASSWORD` = Das vergebene Passwort
- [ ] `MYSQL_DATABASE` = hegner_intranet
- [ ] `JWT_SECRET` = Zufälliger String (mind. 32 Zeichen)
- [ ] `ADMIN_EMAIL` = E-Mail des ersten Administrators
- [ ] `ADMIN_PASSWORD` = Sicheres Initial-Passwort
- [ ] `ALLOWED_IP_RANGES` = Ihr Firmennetzwerk (z.B. 192.168.1.0/24)

---

## ✅ Applikation starten

### Option A: Einfacher Test
```bash
npm start
```

### Option B: Als Dienst (empfohlen für Produktion)
```bash
npm install -g pm2
pm2 start server/index.js --name "hegner-intranet"
pm2 startup
pm2 save
```

- [ ] Server startet ohne Fehler
- [ ] Webseite erreichbar unter http://SERVER:3001
- [ ] Login mit Admin-Zugangsdaten funktioniert

---

## ✅ Nach der Installation

- [ ] Admin-Passwort nach erstem Login ändern
- [ ] Weitere Benutzer anlegen
- [ ] Backup-Strategie für MySQL-Datenbank einrichten
- [ ] DNS-Eintrag erstellen (optional, z.B. intranet.firma.local)

---

## 📁 Projektstruktur

```
hegner/
├── .env.example          ← Vorlage für Konfiguration
├── .env                  ← IHRE Konfiguration (erstellen!)
├── database/
│   └── setup.sql         ← Datenbank-Setup-Skript
├── dist/                 ← Fertiges Frontend (bereits gebaut)
├── scripts/
│   ├── start-production.bat  ← Windows Startskript
│   └── start-production.sh   ← Linux Startskript
├── server/
│   └── index.js          ← Backend-Server
├── INTRANET_SETUP.md     ← Ausführliche Dokumentation
└── README.md             ← Kurzübersicht
```

---

## 🆘 Support

Bei Problemen siehe `INTRANET_SETUP.md` Abschnitt "Troubleshooting"
