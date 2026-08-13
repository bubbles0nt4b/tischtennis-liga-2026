# Tischtennis Liga 2026

Kleine Web-App für unsere Tischtennis-Liga: Rangliste, Match-Erfassung, Historie und Spielerübersicht.

## Live
Nach Aktivierung von GitHub Pages erreichbar unter:
`https://<dein-github-username>.github.io/tischtennis-liga-2026/`

## Datenspeicherung
Die App verbindet sich mit einem Google Apps Script, das direkt auf unsere beiden Google Sheets zugreift
("Glide Vorlage" = Matches, "Spielerliste" = Spieler). Dadurch sehen alle Geräte dieselben Daten.

Die Web-App-URL des Apps Script Deployments steht in `index.html` ganz oben im `<script>`-Block bei:

```js
var API_URL = "https://script.google.com/macros/s/XXXXX/exec";
```

Falls diese URL leer ist, läuft die App im lokalen Demo-Modus ohne gemeinsame Speicherung.

## Backend-Code
Der zugehörige Apps-Script-Code liegt in `sheets-backend.gs` (zum Einfügen unter script.google.com,
nicht Teil der gehosteten Seite).
