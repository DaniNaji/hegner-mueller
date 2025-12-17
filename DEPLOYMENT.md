# Deployment-Anleitung

## Option 1: Vercel (Empfohlen - Kostenlos & Einfach)

### Schritt 1: Vercel Account erstellen
1. Gehe zu https://vercel.com
2. Erstelle einen kostenlosen Account (mit GitHub, GitLab oder E-Mail)

### Schritt 2: Projekt deployen

**Methode A: Über Vercel Website (Einfachste Methode)**
1. Gehe zu https://vercel.com/new
2. Verbinde dein GitHub Repository (oder lade die Dateien hoch)
3. Vercel erkennt automatisch Vite
4. Klicke auf "Deploy"
5. Fertig! Du erhältst eine URL wie: `https://sop-manager-xyz.vercel.app`

**Methode B: Über Vercel CLI**
```bash
# Installiere Vercel CLI
npm i -g vercel

# Deploye das Projekt
vercel

# Für Produktion
vercel --prod
```

### Vorteile:
- ✅ Kostenlos
- ✅ Automatisches HTTPS
- ✅ Schnelle Deployment
- ✅ Automatische Updates bei Git Push
- ✅ Globale CDN

---

## Option 2: Netlify (Alternative)

### Schritt 1: Netlify Account erstellen
1. Gehe zu https://www.netlify.com
2. Erstelle einen kostenlosen Account

### Schritt 2: Projekt deployen
1. Gehe zu https://app.netlify.com/start
2. Verbinde dein Repository oder ziehe den `dist` Ordner per Drag & Drop
3. Build-Einstellungen:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Klicke auf "Deploy site"

### Vorteile:
- ✅ Kostenlos
- ✅ Einfaches Drag & Drop
- ✅ Automatisches HTTPS

---

## Option 3: ngrok (Für schnelle Demo ohne Deployment)

### Installation:
```bash
# Installiere ngrok
# Download von https://ngrok.com/download

# Oder mit npm
npm install -g ngrok
```

### Verwendung:
```bash
# Starte deinen lokalen Server
npm run dev

# In einem neuen Terminal, starte ngrok
ngrok http 5173
```

Du erhältst eine URL wie: `https://abc123.ngrok.io`

### Vorteile:
- ✅ Sofort verfügbar
- ✅ Kein Deployment nötig
- ⚠️ URL ändert sich bei jedem Start (kostenlose Version)
- ⚠️ Begrenzte Bandbreite (kostenlose Version)

---

## Option 4: Build für lokale Präsentation

Falls du die App ohne Internet präsentieren möchtest:

```bash
# Erstelle Production Build
npm run build

# Der dist/ Ordner enthält alle Dateien
# Diese kannst du auf einen USB-Stick kopieren
# Oder mit einem lokalen Server öffnen:
npm run preview
```

---

## Empfehlung für Präsentation

**Für eine professionelle Präsentation:**
→ **Vercel** (Option 1) - Schnell, kostenlos, professionell

**Für schnelle Demo:**
→ **ngrok** (Option 3) - Sofort verfügbar

**Für Offline-Präsentation:**
→ **Build + USB** (Option 4) - Funktioniert ohne Internet

