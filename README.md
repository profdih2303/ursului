# Ursului

Rumänisch-Lern-App (PWA) für das iPhone. Läuft nach der Installation offline.

- `npm install`, dann `npm run build` und `npm run preview` (http://localhost:4173)
- `npm test` prüft Inhalte und Spiellogik
- Inhalte: `src/content.js` (Linie 1) und `src/content/`. Listen nur hinten ergänzen. Logik: `src/engine.js`. KI: `src/ai.js` (Claude Sonnet 5.5)
- `dist/` auf einen HTTPS-Server legen. Ohne HTTPS gibt es auf dem iPhone weder Offline-Modus noch Mikrofon.
- Spielstand, Aufnahmen und API-Key liegen nur im Browser des Geräts. Der Key gehört nie in dieses Repo.
