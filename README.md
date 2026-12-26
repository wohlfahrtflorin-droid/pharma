# Pharma Kreuztrainer – 5. Semester (MLU Halle / Dellas)

Interaktive Lern- und Kreuzplattform für Pharmakologie (5. Semester, 708 Altfragen nach Dellas-Kapiteln), optimiert für Cloudflare Workers Static Assets unter `https://pharma.gartensklave.de`.

## Features

- **708 Altfragen** aus dem 5. Semester, bereinigt und strukturiert in `public/data/questions.json`
- **35 unsichere Fragen** korrekt markiert (`* Lösung unsicher`) und im Filter auswählbar
- **K-Typ-Aussagen (1–4)** als anklickbare Prüfliste (`✓` / `✗`) und **Datentabellen** (z. B. AUC-Bioverfügbarkeit) sauber formatiert
- **Exakte Dubletten (11)** optional ausblendbar & **Antwortoptionen A–E** optional mischbar
- **Klausursimulation** mit konfigurierbarer Fragenzahl, Kapitelauswahl, IMPP-Timer (1,5 Min./Frage), 60-%-Bestehensgrenze und Verlauf
- **Kapitel-Statistik** nach Dellas-Themen inkl. 1-Klick-Schwachstellen- und Fehler-Training
- **Fragenübersicht (Grid)** mit Farbstatus und Direktsprung (`G`)
- **Interaktiver Wirkstoff-Sammler** (252 Wirkstoffe) mit Direktfilterung und TXT-Export
- **Fortschritt-Backup** (JSON Export/Import), **Dark Mode** und **Offline-PWA**

## Lokal starten / Daten neu extrahieren

```bash
# Optional: JSON-Daten neu aus der ursprünglichen HTML-Datei extrahieren
node scripts/extract-data.mjs

# Optional: Anki-Deck (.apkg) aus public/data/questions.json neu bauen
node scripts/build-anki.mjs

# Lokal testen (z. B. mit npx serve oder npx wrangler dev)
npx wrangler dev
```

## Deployment auf Cloudflare

Das Repository ist für Cloudflare Workers Builds (`npx wrangler deploy`) mit `wrangler.jsonc` vorkonfiguriert (`public/` als Static Assets + Custom Domain `pharma.gartensklave.de`).
