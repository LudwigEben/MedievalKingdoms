# Stand der Arbeiten – Mega-Auftrag 2

Grundlage ist [AUFTRAG.md](AUFTRAG.md). Diese Datei sagt einer späteren Sitzung, was erledigt ist, was fehlt und was entschieden wurde.

## Zeit

Gemessen mit der Systemuhr (UTC), nicht geschätzt. Pausen zählen nicht.

| Block | Beginn | Ende | Dauer |
|---|---|---|---|
| 1 | 2026-12-24 09:55 | läuft | |

## Zeitplan (80 Stunden)

| Abschnitt | Inhalt | Stunden |
|---|---|---|
| Sichtung | Code lesen, Plan | 1 |
| A | Sichern, Web-App, Offline-Betrieb, Aktualisierung, Lizenzen | 4 |
| B | Sieben Rückmeldungen aus dem Spieltest | 8 |
| C | Üben, Schwimmen, neue Auftragsarten, begehbare Häuser | 12 |
| D | Rahmen 1184: Währung, Ausrüstung, Begriffe, Prüfung | 3 |
| E | Größere Karte, Laurissa, Stadt, Dorfkirche, Burcheldon, Räuberlager, Netz, Klang | 21 |
| F | Figurenwahl, Prolog, Anklage, Seitenwahl, Schlacht, Enden, Gewaltfolgen, Festpunkte | 21 |
| Puffer | Gesamtprüfung, Fehlerbehebung, Abschlussbericht | 10 |

## Erledigt

- Ausgangsstand unverändert gesichert (erster Commit nach „Initial commit“).

## Offen

- A bis F, siehe Zeitplan.

## Entscheidungen

- Die Karte wächst von 480 auf 800 Meter Kantenlänge. Der alte Teil behält seine Koordinaten. Im Westen kommt Laurissa hinzu, im Osten die Bergstraße mit dem Burcheldon und dem Odenwaldhang.
- Neue Inhalte stehen in eigenen Modulen; vorhandene Module werden nur dort geändert, wo es nötig ist.

## Bewusste Abweichungen von der Geschichte

- Weißer Waffenrock mit schwarzem Kreuz und weißem Mantel (Auftrag D).
- Abstände zwischen den Orten sind stark verdichtet.

## Prüfen

Server: `node tools/serve.mjs . 8802`, danach die Skripte in `tests/` einzeln mit `node tests/<name>.mjs`. Prüfbetrieb im Spiel: `?test`, ohne Filmszenen: `&ohnefilm`.
