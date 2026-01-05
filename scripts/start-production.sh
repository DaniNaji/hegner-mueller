#!/bin/bash
# ============================================
# Hegner-Müller Intranet - Produktions-Start
# ============================================

echo ""
echo "============================================"
echo "  Hegner-Mueller Intranet Server"
echo "============================================"
echo ""

# Ins Projektverzeichnis wechseln
cd "$(dirname "$0")/.."

# Prüfen ob .env existiert
if [ ! -f ".env" ]; then
    echo "[FEHLER] .env Datei nicht gefunden!"
    echo "         Kopieren Sie .env.example nach .env und konfigurieren Sie die Werte."
    echo ""
    exit 1
fi

# Prüfen ob node_modules existiert
if [ ! -d "node_modules" ]; then
    echo "[INFO] Installiere Abhängigkeiten..."
    npm install --production
    echo ""
fi

# Prüfen ob dist existiert
if [ ! -d "dist" ]; then
    echo "[INFO] Baue Frontend..."
    npm run build
    echo ""
fi

echo "[INFO] Starte Server..."
echo "[INFO] Die Applikation ist erreichbar unter: http://localhost:3001"
echo "[INFO] Drücken Sie Strg+C zum Beenden"
echo ""

node server/index.js
