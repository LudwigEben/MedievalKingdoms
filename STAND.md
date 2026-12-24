# Stand der Arbeiten – Mega-Auftrag 2

Grundlage ist [AUFTRAG.md](AUFTRAG.md). Diese Datei sagt einer späteren Sitzung, was erledigt ist, was fehlt und was entschieden wurde.

## Zeit

Gemessen mit der Systemuhr (UTC), nicht geschätzt. Pausen zählen nicht.

| Block | Beginn | Ende | Dauer |
|---|---|---|---|
| 1 | 2026-12-24 09:55 | 10:14 | 0:19 |
| 2 | 2026-12-24 14:08 | läuft | |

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
- **A**: Web-App mit Offline-Betrieb (`sw.js`, `js/offline.js`, `dateien.json`), Aktualisierungshinweis, Spielstandcode auf der Startseite, Lizenzprüfung in LIZENZEN.md. Noch nicht auf einem echten iPad und nicht über GitHub Pages geprüft (Repository ist privat).
- **B**: alle Rückmeldungen aus dem Spieltest.
  - Leichen, Beute, Gräber: `js/spuren.js`, Zustand in `S.tote`.
  - Ausdauer und Erschöpfung: `js/actors.js` (`kraft`, `matt`), Wege: `terrain.pfad`.
  - Ruckeln: Ursachen waren das Übersetzen von Shadern beim ersten Auftritt, neue Bildpuffer beim Auflösungswechsel im Kampf und die Himmelsspiegelung alle 18 Sekunden. Abhilfe: Aufwärmen beim Laden (`Game.waerme`), träge Auflösungsregelung (`config.js`), feste Puffer (`sky.js`). Messung: `tests/ruckler.mjs`.
  - Hund und Stute: `js/tiere.js`.
  - Brandruinen und Wiederaufbau: `js/ruine.js`, Zustand in `S.brand`; jedes Haus aus `World.house` hat eine Kennung und kann abbrennen.
  - Folgen (Orte, Preise, Gerede, Bemerkungen, Szenen): `js/folgen.js`.
  - Pfeile: `js/extra.js`, Zustand in `S.pfeile`.

- **C**: Können durch Üben (`js/koennen.js`), Schwimmen, Schleichen, fünf neue Geschichten (`js/geschichten/`, Drehbuch in `drehbuch/01-neue-auftraege.md`), Feuer (`js/brand.js`), begehbare Häuser (`js/wohnen.js`: Einrichtung beim Näherkommen, Türen, Läden, Truhen, Dinge, Sitzen, Schlafen, Bewohner, Diebstahl in `S.dieb`).
- **D**: Rahmen 1184. Pfennige statt Gulden, Helm mit Gesichtsblech statt Topfhelm, Langaxt statt Kriegshammer, Ritterschwert statt Langschwert, Leder statt Schulterplatten, Kräutertränke, Rauchhauben statt Schornsteinen, Pergament statt Fensterglas in Häusern, Heuschober statt Rundballen, Rocken statt Spinnrad. Belege: `drehbuch/historie.md`.

- **E**, bisher:
  - Kloster Laurissa: `js/orte/laurissa.js`, `js/geschichten/kloster.js`, `konvent.js`, `dienste.js`, `heiliger.js`. Gesang im Spiel erzeugt.
  - Königsfurt: `js/orte/koenigsfurt.js`, `js/geschichten/stadt.js`, `gaeste.js`, `stadtgeschichten.js`. Prüfung: `tests/stadt.mjs`.
  - Lindenau: `js/orte/lindenau.js`, `js/geschichten/dorf.js`, `dorfgeschichten.js`, Hühner und Gänse in `js/federvieh.js`, Tauchen in `js/schwimmen.js`. Prüfung: `tests/dorf.mjs`.

- **E, Rest**: Räuberlager im Ried, Köhlerplatz, Zeidlerhütte, Auenhof (`js/orte/wildnis.js`), Netz aus Nachfrage, Gerüchten und Wachszug.
- **F.1 bis F.3**: Heldenwahl (`js/auswahl.js`), Prolog (`js/geschichten/knappe.js`), Seitenbalken (`js/seite.js`), Ächtung mit Fahndung, Verkleidung, Asyl, Fürsprechern und Streifen (`js/acht.js`), Anpassung der Falkenstein-Handlung (`js/geschichten/aechtung.js`), „Der letzte Wille“ (`js/geschichten/wille.js`). Alte Spielstände holen den Prolog als Rückblende nach.
- **F.6, Grundlage**: `festAlt` in `js/game.js` nimmt einen ruhigen Augenblick 22 bis 130 Sekunden vor der Gefahr als Festpunkt.

## Offen

- F.4 (zwei Lager, Schlacht, zwei Enden), F.5 (Gewaltfolgen), F.6 (geskriptete Festpunkte), F.7.

## Entscheidungen

- Die Karte wächst von 480 auf 800 Meter Kantenlänge. Der alte Teil behält seine Koordinaten. Im Westen kommt Laurissa hinzu, im Osten die Bergstraße mit dem Burcheldon und dem Odenwaldhang.
- Neue Inhalte stehen in eigenen Modulen; vorhandene Module werden nur dort geändert, wo es nötig ist.

## Bewusste Abweichungen von der Geschichte

- Weißer Waffenrock mit schwarzem Kreuz und weißem Mantel (Auftrag D).
- Abstände zwischen den Orten sind stark verdichtet.
- Lindenau, Königsfurt, Falkenstein und St. Wendelin sind erfunden. Eine ummauerte Stadt dieser Größe ist hier für 1184 nicht belegt.
- Fachwerk mit Schmuckformen, Ziegeldächer in Dorf und Stadt sowie Himmelbetten wirken jünger als 1184.
- Eisenhut: als Grenzfall beibehalten, für 1184 nicht belegt.
- Die Klosterruine St. Wendelin und ihre Gruft gehören zur vorhandenen Geschichte, nicht zu Lorsch.

## Prüfen

Server: `node tools/serve.mjs . 8802`, danach die Skripte in `tests/` einzeln mit `node tests/<name>.mjs`. Prüfbetrieb im Spiel: `?test`, ohne Filmszenen: `&ohnefilm`.
