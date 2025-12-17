# Projektstruktur - SOP Manager

## 📁 Verzeichnisstruktur

```
hegner/
├── src/
│   ├── components/              # React-Komponenten
│   │   ├── ui/                  # Wiederverwendbare UI-Komponenten
│   │   │   └── README.md        # Dokumentation der UI-Komponenten
│   │   ├── Layout.js            # Haupt-Layout-Komponente
│   │   └── README.md            # Komponenten-Dokumentation
│   │
│   ├── context/                  # React Context (State Management)
│   │   ├── AuthContext.js       # Authentifizierungs-Context
│   │   └── README.md            # Context-Dokumentation
│   │
│   ├── pages/                    # Seiten-Komponenten
│   │   └── .gitkeep             # Ordner-Platzhalter
│   │
│   ├── hooks/                    # Custom React Hooks
│   │   └── .gitkeep             # Ordner-Platzhalter
│   │
│   ├── utils/                    # Hilfsfunktionen
│   │   └── .gitkeep             # Ordner-Platzhalter
│   │
│   ├── config/                   # Konfigurationsdateien
│   │   └── .gitkeep             # Ordner-Platzhalter
│   │
│   ├── lib/                      # Externe Library-Wrapper
│   │   └── .gitkeep             # Ordner-Platzhalter
│   │
│   ├── assets/                   # Statische Assets
│   │   └── .gitkeep             # Ordner-Platzhalter
│   │
│   └── styles/                   # Globale Styles
│       └── .gitkeep             # Ordner-Platzhalter
│
├── README.md                     # Haupt-README
└── PROJECT_STRUCTURE.md          # Diese Datei
```

## 🎯 Architektur-Prinzipien

### 1. Backend-Agnostisch
- Die gesamte App (außer `AuthContext.js`) ist unabhängig vom Backend
- Später nur `AuthContext.js` ändern, um echte API/DB-Verbindung einzubauen

### 2. Klare Trennung
- **Components**: UI-Komponenten
- **Context**: Globaler State
- **Pages**: Seiten-Komponenten
- **Hooks**: Wiederverwendbare Logik
- **Utils**: Hilfsfunktionen

### 3. Skalierbarkeit
- Jeder Ordner hat einen klaren Zweck
- Neue Features können einfach hinzugefügt werden
- Wiederverwendbare Komponenten in `components/ui/`

## 📝 Nächste Schritte

1. **UI-Komponenten implementieren** (`src/components/ui/`)
   - Button, Avatar, Badge, DropdownMenu

2. **Seiten erstellen** (`src/pages/`)
   - Dashboard, Settings, Users, etc.

3. **Backend-Anbindung** (`src/context/AuthContext.js`)
   - Mock-Daten durch echte API/DB-Verbindung ersetzen

4. **Custom Hooks** (`src/hooks/`)
   - Wiederverwendbare Logik extrahieren

5. **Utilities** (`src/utils/`)
   - Formatter, Validatoren, etc.

