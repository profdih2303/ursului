# Ursului

Rumänisch-Lern-App (PWA) für das iPhone. Läuft nach der Installation offline.

- `npm install`, dann `npm run build` und `npm run preview` (http://localhost:4173)
- `npm test` prüft Inhalte und Spiellogik
- Logik: `src/engine.js`, Schwachstellen und neu gebaute Aufgaben: `src/skills.js`, Stimme und Ohr: `src/voice.js` und `src/speech/`, KI: `src/ai.js` (Claude Sonnet 5.5)
- Inhalte: `src/content.js` (Linie 1) und `src/content/`. Listen nur hinten ergänzen, der Spielstand merkt sich Positionen.
- `dist/` auf einen HTTPS-Server legen. Ohne HTTPS gibt es auf dem iPhone weder Offline-Modus noch Mikrofon.
- Spielstand, Aufnahmen und API-Key liegen nur im Browser des Geräts. Der Key gehört nie in dieses Repo. Die Stimme verlässt das Handy nie, die KI-Gespräche schicken nur Text.

## Daten neu bauen

Nur nötig, wenn sich Wörterbuch oder feste Texte ändern. Alle Skripte brauchen einen Ordner mit Rohdaten, der nicht im Repo liegt.

1. `python scripts/dict.py <roh>` baut `public/dict` (löscht dort vorher alles), danach immer `python scripts/more.py <roh>` für den Langzeit-Stoff. Korrekturen von Hand: `scripts/hand.json`
2. `node scripts/forms.mjs` baut `src/content/forms.js`
3. `node scripts/voice.mjs <roh>` nimmt fehlende Sätze auf und packt `public/voice`. `scripts/voice-words.json` nicht umsortieren, die Reihenfolge bestimmt die Stimme.
4. `node scripts/models.mjs <roh>` zerlegt die Modelle nach `public/models`

## Quellen

- Stimme: [Supertonic 3](https://huggingface.co/Supertone/supertonic-3), BigScience Open RAIL-M, Kopie in `public/supertonic-license.txt`. Die Modelle in `public/models/voice-*` sind verkleinert, also verändert. Es gelten die Nutzungsregeln aus Absatz 5 der Lizenz. Alle Aufnahmen in `public/voice` sind damit künstlich erzeugt.
- Ohr: [whisper-ro](https://huggingface.co/readerbench/whisper-ro) von ReaderBench, Apache 2.0, nach ONNX umgewandelt ([Vorlage](https://huggingface.co/Gntz/whisper-ro-onnx)) und verkleinert
- Wörterbuch `public/dict` und `src/content/forms.js`: Wiktionary über kaikki.org, CC BY-SA 4.0. Beispielsätze: Tatoeba, CC BY 2.0. Beides gekürzt und angepasst.
