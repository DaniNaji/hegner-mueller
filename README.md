# SOP Manager - Kreditvermittlung

## Projektstruktur

```
hegner/
├── src/
│   ├── components/          # React-Komponenten
│   │   ├── ui/             # Wiederverwendbare UI-Komponenten
│   │   └── Layout.js       # Haupt-Layout-Komponente
│   ├── context/             # React Context (State Management)
│   │   └── AuthContext.js  # Authentifizierungs-Context
│   ├── pages/              # Seiten-Komponenten
│   ├── hooks/              # Custom React Hooks
│   ├── utils/              # Hilfsfunktionen
│   ├── config/             # Konfigurationsdateien
│   ├── lib/                # Externe Library-Wrapper
│   ├── assets/             # Statische Assets (Bilder, Icons, etc.)
│   └── styles/             # Globale Styles
```

## Architektur

Die App ist so strukturiert, dass die Backend-Anbindung zentral in `src/context/AuthContext.js` erfolgt. Der Rest der App ist backend-agnostisch und funktioniert mit jedem Backend (Firebase, Supabase, SQL, eigene API).

## Setup

1. Installiere Dependencies: `npm install`
2. Starte den Dev-Server: `npm run dev`

## Entwicklung

- **AuthContext**: Mock-Implementierung für Entwicklung. Später hier echte API/DB-Verbindung einbauen.
- **Layout**: Backend-agnostisches Layout, das Daten nur aus dem AuthContext bezieht.

