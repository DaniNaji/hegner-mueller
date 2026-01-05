# Start-Skripte für Hegner-Müller Intranet

## Schnellstart

### Option 1: Doppelklick auf `start-dev.bat`
- Startet Backend und Frontend in separaten Fenstern
- Öffnet automatisch den Browser
- Einfachste Methode für Entwicklung

### Option 2: Über npm
```bash
npm run start:windows
```

### Option 3: Manuell
```bash
# Terminal 1 - Backend
npm run dev:server

# Terminal 2 - Frontend  
npm run dev
```

## Server stoppen

### Option 1: Doppelklick auf `stop-servers.bat`
- Stoppt alle Node.js Prozesse

### Option 2: Über npm
```bash
npm run stop
```

### Option 3: Manuell
- Strg+C in den Server-Fenstern
- Oder: `taskkill /F /IM node.exe`

## Verfügbare Skripte

- `start-dev.bat` - Startet Entwicklungsserver (Backend + Frontend)
- `start-production.bat` - Startet Produktionsserver (nur Backend mit gebautem Frontend)
- `stop-servers.bat` - Stoppt alle Server
- `start-all.bat` - Alias für start-dev.bat

## Desktop-Verknüpfung erstellen

1. Rechtsklick auf `start-dev.bat`
2. "Senden an" > "Desktop (Verknüpfung erstellen)"
3. Optional: Verknüpfung umbenennen (z.B. "Hegner Intranet starten")
4. Optional: Icon ändern (Rechtsklick > Eigenschaften > Anderes Symbol)

## Automatischer Start beim Windows-Start

1. Windows-Taste + R
2. `shell:startup` eingeben
3. Verknüpfung von `start-dev.bat` in diesen Ordner kopieren

## Als Windows-Service (für Produktion)

Für dauerhaften Betrieb ohne Fenster:
- PM2 verwenden: `npm install -g pm2`
- Oder NSSM: https://nssm.cc/

