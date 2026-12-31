# Pharma Kreuztrainer – MLU Halle (Dellas)

Interaktive Lern- und Kreuzplattform für Pharmakologie (MLU Halle, 1.085 Übungsfragen nach Dellas-Kapiteln inkl. Dosierungen & Wechselwirkungen) mit FSRS-/Anki-Lernplan, Sitzungen, Klausursimulation, Wirkstoff-Kurzübersichten, Fachbegriff-Glossar und Offline-PWA.

Live-URL: `https://pharma.wohlfahrt-florin.workers.dev`

## Features

- **1.085 Übungsfragen** (Hauptsammlung + Dosierungen + Wechselwirkungen) nach Klausuren & Dellas-Kapiteln in `public/data/questions.json`
- **Anki-Lernplan (FSRS)** mit Klausurdatum, Wunschnote, Puffer, Endlos-Vorauslernen & Prognose-Diagramm inkl. automatischer Zeitschätzung
- **Sitzungen & Klausursimulation** mit konfigurierbarer Fragenzahl, Kapitelauswahl, Timer und Heatmap
- **Wirkstoff-Kurzübersichten & Diagramme** (Betablocker, Adrenozeptoren, Parasympathikus, Antibiotika, Antiarrhythmika, Asthma/COPD, Antidiabetika, Analgetika, RAAS, Gerinnung, Nephron, PK-Formeln)
- **Wirkstoff- & Fachbegriff-Glossar** (Hover-/Klick-Tooltips in Lösungen und Übersichtskacheln)
- **Anki-Export (`.apkg`)** inkl. aktuellem Website-Fortschritt, **JSON-Backup**, **Dark Mode** und **Offline-PWA**

## Mitmachen & Forken

### 1. Ohne GitHub-Account (für alle im Jahrgang)
Direkt auf der Website unter jeder Lösung auf **„Erklärung verbessern“** oder **„Fehler in dieser Frage melden“** (bzw. oben auf **Feedback**) klicken — die Meldung wird automatisch mit der Fragen-ID als GitHub-Issue angelegt.

### 2. Kleine Korrekturen direkt im Browser (Pull Request)
1. Datei auf GitHub öffnen (z. B. `public/data/questions.json`, `public/diagrams.js` oder `public/term-glossary.js`).
2. Oben rechts auf das **Stift-Symbol (Edit)** klicken — GitHub erstellt automatisch einen Fork.
3. Änderung vornehmen und **Propose changes → Create pull request** klicken.
4. Der automatische GitHub-Action-Check (`.github/workflows/validate.yml`) prüft sofort, ob JSON-Syntax, JS-Dateien und Diagramm-IDs fehlerfrei sind.

### 3. Eigenen Fork für ein anderes Fach erstellen
1. Repo oben rechts über **Fork** in deinen eigenen GitHub-Account kopieren.
2. Fragenkatalog in `public/data/questions.json` anpassen.
3. Kostenlos im eigenen **Cloudflare Dashboard → Workers & Pages → Create → Connect to Git** verbinden (Deploy-Befehl: `npx wrangler deploy`).

## Lokal starten

```bash
# Lokal testen (inkl. /api/feedback Worker)
npx wrangler dev

# Optional: Anki-Deck (.apkg) aus public/data/questions.json neu bauen
node scripts/build-anki.mjs
```
