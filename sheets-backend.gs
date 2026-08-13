/**
 * Tischtennis Liga 2026 — Google Sheets Backend
 * ================================================
 * Dieses Skript macht eure beiden bestehenden Google Sheets
 * ("Glide Vorlage" = Matches, "Spielerliste" = Spieler) über eine
 * simple Web-App-URL für die HTML-App erreichbar. Kein Datenbank-
 * Account nötig, keine Kosten, alles bleibt in eurem Drive.
 *
 * EINRICHTUNG:
 * 1. Gehe zu https://script.google.com -> "Neues Projekt"
 * 2. Lösche den Beispielcode, füge diesen hier komplett ein
 * 3. Oben rechts "Bereitstellen" -> "Neue Bereitstellung"
 *    - Typ: "Web-App"
 *    - Ausführen als: "Ich" (dein Google-Konto)
 *    - Zugriff: "Jeder" (sonst müssen sich Freunde einloggen)
 * 4. Beim ersten Mal Berechtigungen bestätigen (Warnung "nicht
 *    verifizierte App" -> Erweitert -> trotzdem fortfahren)
 * 5. Die angezeigte Web-App-URL kopieren und oben in der HTML-Datei
 *    bei API_URL einfügen
 *
 * Die Sheet-IDs unten sind bereits auf eure beiden Dateien gesetzt.
 */

var MATCHES_SHEET_ID = "111utSZtpv7jcZA1y8WiZDyxDzMA9O9GNUEEO1nB7t54"; // Tischtennis Liga 2026 - Glide Vorlage
var PLAYERS_SHEET_ID = "1ZAY1eTWG6vKEItXl5RE1Db_292er34rAkuCR8nAuYlQ"; // Tischtennis Liga 2026 - Spielerliste

function doGet(e) {
  return jsonResponse({ players: getPlayers(), matches: getMatches() });
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    var spielerA = String(body.spielerA || "").trim();
    var spielerB = String(body.spielerB || "").trim();
    var saetzeA = parseInt(body.saetzeA, 10);
    var saetzeB = parseInt(body.saetzeB, 10);
    var datum = String(body.datum || "").trim();

    // Validierung - identisch zu den Valid_If-Regeln aus dem AppSheet-Blueprint
    if (!spielerA || !spielerB || spielerA === spielerB) {
      return jsonResponse({ error: "Spieler A und B müssen unterschiedlich und gesetzt sein." });
    }
    if (isNaN(saetzeA) || isNaN(saetzeB) || saetzeA < 0 || saetzeA > 3 || saetzeB < 0 || saetzeB > 3) {
      return jsonResponse({ error: "Sätze müssen zwischen 0 und 3 liegen." });
    }
    var oneReachesThree = (saetzeA === 3 || saetzeB === 3);
    var bothThree = (saetzeA === 3 && saetzeB === 3);
    if (!oneReachesThree || bothThree) {
      return jsonResponse({ error: "Ein Spieler muss exakt 3 Gewinnsätze erreichen!" });
    }
    if (!datum) {
      datum = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
    }

    var sheet = SpreadsheetApp.openById(MATCHES_SHEET_ID).getSheets()[0];
    var existingRows = Math.max(0, sheet.getLastRow() - 1); // minus Kopfzeile
    var matchId = "E-" + String(existingRows + 1).padStart(3, "0");

    var sieger = "";
    var punkteA = 0, punkteB = 0;
    if (saetzeA > saetzeB) { sieger = spielerA; punkteA = 3; }
    else if (saetzeB > saetzeA) { sieger = spielerB; punkteB = 3; }
    var satzDiffA = saetzeA - saetzeB;

    sheet.appendRow([matchId, datum, spielerA, spielerB, saetzeA, saetzeB, sieger, satzDiffA, punkteA, punkteB]);

    return jsonResponse({ ok: true, players: getPlayers(), matches: getMatches() });
  } catch (err) {
    return jsonResponse({ error: "Serverfehler: " + err.message });
  }
}

function getPlayers() {
  var sheet = SpreadsheetApp.openById(PLAYERS_SHEET_ID).getSheets()[0];
  var values = sheet.getDataRange().getValues();
  var rows = values.slice(1); // Kopfzeile überspringen
  return rows
    .filter(function (r) { return r[0]; })
    .map(function (r) {
      return { id: String(r[0]), name: String(r[1]), kuerzel: String(r[2]), status: String(r[3]) };
    });
}

function getMatches() {
  var sheet = SpreadsheetApp.openById(MATCHES_SHEET_ID).getSheets()[0];
  var values = sheet.getDataRange().getValues();
  var rows = values.slice(1);
  return rows
    .filter(function (r) { return r[0]; })
    .map(function (r) {
      return {
        matchId: String(r[0]),
        datum: r[1] instanceof Date ? Utilities.formatDate(r[1], Session.getScriptTimeZone(), "yyyy-MM-dd") : String(r[1]),
        spielerA: String(r[2]),
        spielerB: String(r[3]),
        saetzeA: Number(r[4]),
        saetzeB: Number(r[5]),
        sieger: String(r[6]),
        satzDiffA: Number(r[7]),
        punkteA: Number(r[8]),
        punkteB: Number(r[9])
      };
    });
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
