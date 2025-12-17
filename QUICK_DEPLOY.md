# Schnelle Deployment-Anleitung

## 🚀 Vercel Deployment (5 Minuten)

### Schritt 1: Login bei Vercel
```bash
vercel login
```

### Schritt 2: Projekt deployen
```bash
vercel
```

Folge den Anweisungen:
- Set up and deploy? → **Y**
- Which scope? → Wähle deinen Account
- Link to existing project? → **N** (für neues Projekt)
- Project name? → **sop-manager** (oder beliebig)
- Directory? → **.** (aktuelles Verzeichnis)
- Override settings? → **N**

### Schritt 3: Production Deployment
```bash
vercel --prod
```

**Fertig!** Du erhältst eine URL wie: `https://sop-manager.vercel.app`

Diese URL kannst du überall öffnen - auch im Büro in Berlin! 🌍

---

## 🔄 Updates deployen

Wenn du Änderungen gemacht hast:
```bash
vercel --prod
```

---

## 🌐 Alternative: ngrok (für schnelle Demo)

Falls du nur schnell eine Demo brauchst:

```bash
# Installiere ngrok (falls noch nicht installiert)
# Download von: https://ngrok.com/download

# Starte deinen lokalen Server
npm run dev

# In einem NEUEN Terminal:
ngrok http 5173
```

Du erhältst eine URL wie: `https://abc123.ngrok.io`

⚠️ **Hinweis:** Die URL ändert sich bei jedem Start (kostenlose Version)

---

## 📦 Build für USB-Stick (Offline-Präsentation)

Falls du die App ohne Internet präsentieren möchtest:

```bash
# Erstelle Production Build
npm run build

# Der dist/ Ordner enthält alle Dateien
# Kopiere diesen Ordner auf einen USB-Stick
```

Auf dem Präsentations-Computer:
```bash
# Installiere einen lokalen Server (z.B. http-server)
npm install -g http-server

# Navigiere zum dist/ Ordner
cd dist

# Starte Server
http-server -p 8080
```

Öffne dann: `http://localhost:8080`

