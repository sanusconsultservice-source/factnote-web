# Website von FactNote

Startseite, Support, Nutzungsbedingungen, Datenschutz und Impressum in den 44 Sprachen der App. Deutsch liegt im Hauptordner, jede andere Sprache in ihrem Ordner. Reines HTML, keine Pakete, keine Skripte im Browser, nichts von fremden Servern. Aufbau nach der Website von HourNote.

- **Ändern:** Text in `scripts/texte/<sprache>.json`, danach `node scripts/bauen.mjs`. Die HTML-Seiten nicht von Hand ändern.
- **Adresse, Store-Links, Anbieter:** `scripts/angaben.mjs`. Ohne Store-Link steht nur „Für iPhone und Android“.
- **Gründer:** Rolle und Motivation unter `support.rolle` und `support.motivation`. Startseite und Support zeigen beide denselben Text.
- **Rechtstexte:** `recht/<sprache>.json`, wortgleich mit der App (`src/texte/recht/`). Maßgeblich ist Deutsch.
- **Bilder:** Aufnahmen aus der App mit erfundenen Daten. Sie entstehen im Repo der App (`proofnote`), nach `npm run build`: `node scripts/webbilder.mjs <hier> sprachen=de,en`. Das schreibt auch `img/vorschau-*.jpg`, das Bild beim Teilen eines Links.
- **Preis:** `start.preisZeile`, `start.preis` und die Frage zu den Kosten in `support.faq`, je Sprache. In den Rechtstexten steht bewusst kein Betrag.
- **Hinweis zur App auf dem iPhone:** kommt von selbst, sobald in `angaben.mjs` der Link zum App Store mit der Nummer (`/id123…`) steht.
- **Übersetzungen:** Bei Abweichungen gilt Deutsch.
