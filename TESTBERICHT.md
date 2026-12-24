# Testbericht

Stand: dritte Ausbaustufe (Vorspann, inszenierte Szenen, Brandnacht, erweitertes Burgfinale, zufällige Begegnungen, Gefährte, Schatzkarten, Rätsel, Spiele und Wettkämpfe, Chronik).

**Achtung: Dieser Bericht verrät Überraschungen der Handlung.** Wer unvoreingenommen spielen möchte, liest ihn erst danach.

Prüfumgebung: Chromium (headless) unter Linux mit Software-Rendering (SwiftShader), Fenstergrößen 1180 × 820 (iPad quer), 844 × 390 (Telefon quer), 390 × 844 (Telefon hoch). Ein automatischer Testspieler steuert das Spiel über dieselben Eingaben wie ein Mensch. Für längere Wege wird er teilweise versetzt; der erste Weg ins Dorf, die Brücke, Stadttor und Markt, Burgtor und Saal wurden zu Fuß geprüft. Spielzeit wird in den Tests beschleunigt berechnet, nicht in Echtzeit.

## Erfolgreich getestet

| Bereich | Ergebnis |
|---|---|
| Spielstart, Laden der Welt | startet ohne Fehlermeldungen, auch in einem eingebetteten Rahmen mit strenger Content-Security-Policy |
| Fehlendes WebGL 2 | verständliche Fehlermeldung statt Absturz |
| Bewegung und Kamera | Laufen, Rennen, Springen, Ausweichen, Drehen der Kamera |
| Touch | simulierte Berührungen: Steuerknüppel und Kamera gleichzeitig mit zwei Fingern, Angriff, Block, Sprung, Rolle, Karte |
| Wege | Dorf, Brücke, Stadttor, Markt, Burgtor, Burghof, Palas und Saal zu Fuß erreichbar; Fluss lässt sich durchqueren |
| Kollision | rund 10 000 Zufallsläufe in sechs Gebieten der ersten Fassung, dazu rund 3 400 in Forst, Friedhof und Gruft; kein Durchbrechen einer Wand gefunden. In wenigen Läufen rutscht die Figur nach einem Sprung von der Kante eines Gegenstands (siehe Einschränkungen) |
| Kampf | Schlagfolge, Block (Verlust 5,5 statt 19,4 bei gleichem Treffer), Gegner einzeln und in Gruppen, Anführer, Zweikämpfe |
| Niederlage | Bildschirm erscheint, Rückkehr mit Verlust von 10 % der Gulden |
| Hauptaufgabe | vollständig vom Start bis zum ersten Ende durchgespielt; das zweite Ende ab dem Entscheidungsgespräch geprüft |
| Nebenaufgaben | alle zehn angenommen, erfüllt und belohnt; bei den drei neuen auch die abweichenden Entscheidungen |
| Bogen | Spannen, Zielen, Schießen; drei Scheiben mit drei Pfeilen; Hirsch erlegt; feindlicher Schütze trifft und wird besiegt; Pfeile herstellen; Bedienung per Berührung (1180 × 820 und 844 × 390) |
| Pferd | Anlocken mit Apfel, Aufsitzen, Weg zum Stall, Galopp, Sprung, Herbeirufen, Abwurf durch Treffer, Standort nach dem Laden |
| Gruft | Einstieg, sechs Gegner, alle Räume begehbar, verschlossenes Gitter, Schlüssel, Speichern und Laden unter der Erde, Rückweg |
| Texturkompression | KTX2 mit ETC2 im Testbrowser; Rückfall auf WebP, wenn die Sicherheitsrichtlinie WebAssembly verbietet |
| Älterer Spielstand | Stand ohne die neuen Felder lädt und wird ergänzt |
| Inventar, Ausrüstung | Anlegen, Ablegen, Benutzen, Heiltrank |
| Händler | fünf Sortimente öffnen; Kauf, Verkauf, zu wenig Geld, Verkaufssperre für getragene Ausrüstung |
| Handwerk | Waffe schärfen an der Werkbank, drei Tränke am Kessel |
| Truhen, Rast, Schnellreise | alle sieben Truhen, zwei Betten, elf Reiseziele |
| Wetter, Tageszeit | klar, wolkig, Regen; Tag, Dämmerung, Nacht |
| Speichern und Laden | freier Platz und automatischer Stand; Ort, Gold, Ausrüstung, Aufgaben, Truhen stimmen überein |
| Browser-Neustart | Browser beendet, neu gestartet, Stand vollständig vorhanden |
| Spielstandcode | Erzeugen und Einlesen ergibt denselben Stand; defekter Code wird abgelehnt |
| Qualitäts- und Leistungsmodus | Umschalten im laufenden Spiel, Einstellung bleibt erhalten |

### Dritte Ausbaustufe

| Bereich | Ergebnis |
|---|---|
| Vorspann | läuft bis zum Ende, lässt sich überspringen; das Spiel beginnt danach ohne Fehler |
| Brandnacht von Lindenau | Löschen, Rettung, zwei Angriffswellen, Anführer, Abschluss; ebenso Scheitern der Rettung sowie Niederlage mit Neubeginn |
| Burgfinale | Zweikampf, Verrat, Verbündete, Entscheidung über Gnade oder Tod; mit und ohne Hilfe des schwarzen Reiters |
| Folge des Schweigegelds | nächtlicher Überfall in der Schenke und anschließende Aufgabe |
| Schwarzer Reiter | drei Erscheinungen, Treffen um Mitternacht; Sieg, Niederlage und Gesprächslösung führen jeweils weiter |
| Zufällige Begegnungen | falscher und echter Verwundeter, verfolgter Kaufmann, Wolfsnacht mit Leitwolf, Blitzeinschlag mit brennendem Baum, fahrender Händler |
| Wolfshund | Befreien, Folgen, Mitkommen bei Schnellreise, Speichern und Laden |
| Sammeln und Suchen | alle zwölf Falkenfedern erreichbar, alle drei Schatzkarten ergeben den richtigen Fund |
| Rätsel der Gruft | falsche Reihenfolge setzt zurück, richtige öffnet die Kammer; Truhe und Figur dahinter erreichbar |
| Würfelspiel | verlorene und gewonnene Partien, Einsatz und Gewinn, Entlarven des Mitspielers, Faustkampf |
| Wettschießen | zwölf Scheiben, Wertung, Preise, Pfeilvorrat danach unverändert |
| Pferderennen | Sieg und Niederlage, Aufräumen danach |
| Chronik der Taten | 24 Einträge, Freischaltung, verborgene Einträge |
| Handlaterne | brennt nur nachts im Freien |
| Freies Umherziehen | zwölf Läufe mit unterschiedlichen Zufallsfolgen, zusammen rund 500 beschleunigt gerechnete Spielminuten; keine Fehlermeldung, kein Sturz aus der Welt. Zwei weitere Läufe blieben wegen eines Fehlers im Testspieler selbst stehen und wurden nach dessen Korrektur wiederholt |

Bei diesen Prüfungen wurden drei Fehler gefunden und behoben: Das Durchsuchen besiegter Gegner brach mit einer Fehlermeldung ab; ein Sprung in einer Ecke der Gruft konnte die Figur hinter die Mauer versetzen; die Steine des Steinkreises zeigten ein leeres Band in der Textur.

## Messwerte

| | Leistung | Qualität |
|---|---|---|
| Zeichenaufrufe je Bild (Dorf / Stadt) | etwa 420 / 490 | etwa 520 / 580 |
| Dreiecke je Bild (Dorf / Stadt) | etwa 980 000 / 1 130 000 | etwa 1 600 000 / 1 660 000 |
| Texturspeicher mit GPU-Kompression (berechnet, samt Gelände) | etwa 75 MB | etwa 140 MB |
| Texturspeicher ohne GPU-Kompression, erste Fassung | etwa 175 MB | etwa 415 MB |

Die zweite Fassung zeichnet mehr Dreiecke als die erste (Pflanzen, Marktwaren). Auf schwächeren Geräten ist der Leistungsmodus die sichere Wahl. Bildraten lassen sich aus dieser Umgebung nicht auf echte Geräte übertragen: Ohne Grafikkarte lief die Echtzeitschleife mit etwa 2 Bildern je Sekunde.

## Nicht getestet

- Echtes iPad oder iPhone, Safari und Firefox. Das Ziel von 30 bis 60 Bildern je Sekunde ist daher nicht nachgewiesen.
- Die gehostete Seite auf claude.ai selbst. Geprüft wurde dieselbe Dateifassung lokal in einem Rahmen mit nachgebildeter Sicherheitsrichtlinie.
- Klang nach Gehör (geprüft ist nur, dass alle 61 Tondateien lesbar sind, die berechneten Klänge erzeugt werden und die Tonausgabe startet).
- Gamepad.
- GPU-Texturkompression mit S3TC oder ASTC sowie auf der gehosteten Seite. Ob deren Sicherheitsrichtlinie WebAssembly zulässt, war nicht prüfbar; andernfalls greift die WebP-Fassung.
- Lange Spielsitzungen, Akkulaufzeit, Verhalten bei sehr wenig Speicher.
- Spielbalance durch menschliche Spieler. Der Testspieler blockt mit gutem Zeitgefühl; für Einsteiger können die Kämpfe schwerer sein. Das gilt auch für Würfelspiel, Wettschießen und Rennen, deren Schwierigkeit nur rechnerisch abgestimmt ist.

## Noch nicht implementiert

- Kampf vom Pferd aus.
- Die Geländetexturen (Textur-Array) sind nicht GPU-komprimiert.
- Feste Tagesabläufe der Bewohner. Dorf- und Stadtbewohner verlassen nachts die Straßen, benannte Personen bleiben an ihrem Platz.
- Sprachausgabe, weitere Sprachen.

## Bekannte Einschränkungen

- Die Darstellung verbindet stilisierte Figuren und Häuser mit fotografierten Materialien. Sie ist nicht fotorealistisch.
- Springt die Figur auf niedrige Gegenstände, kann sie seitlich herunterrutschen oder kurz darin stehen; an den fünf dabei aufgefallenen Stellen kam sie im Test durch Weitergehen wieder frei.
- Die Zurück-Geste am linken Bildschirmrand lässt sich auf dem iPad nicht vollständig sperren. Das Spiel fängt sie ab, soweit der Browser es erlaubt. Als Homescreen-Symbol gestartet, entfällt sie weitgehend.
- Spielstände sind an Gerät, Browser und Adresse gebunden.
