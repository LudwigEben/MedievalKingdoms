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

## Rückmeldung 1 vom iPad (RUECKMELDUNG-1.md) – hat Vorrang

| Punkt | Stand |
|---|---|
| A.1 Kein Ton | Tonteil neu gebaut, siehe unten. Am iPad noch zu bestätigen |
| A.2 Fenster hinter dem Startbild | behoben, `tests/fenster.mjs` prüft alle Fenster mit echten Fingertipps |
| A.3 Absturz, Speicher | Speicherbedarf gesenkt bei gleichem Bild, sparsamer Neustart nach Absturz (`js/notlauf.js`), siehe unten. Am iPad noch zu bestätigen |
| A.4 Durch Tiere laufen | behoben (`js/leiber.js`, `tests/tiere-fest.mjs`): Pferde, Kühe, Schafe, Schweine, Hirsche und Hunde haben feste Körper, zu Fuß wie zu Pferd. Angerempelte Tiere gehen einen Schritt zur Seite |
| B.5 Filmszenen ruhiger, Antippen, Musik | umgesetzt (`js/regie.js`, `tests/film-tippen.mjs`), siehe unten |
| B.6 Handlungen sichtbar und glaubwürdig | umgesetzt: Eimer, Pferd, Kahn, Truhen, Türen, Aufheben, Werkzeuge, Essen, Übergaben, Schmieden und Brauen sind umgesetzt; Liste in HANDLUNGEN.md, Prüfung `tests/griffe.mjs` |
| C.8 Spielzeit | geschätzt in SPIELZEIT.md: rund 17½ bis 41½ Stunden |
| C.9 Neue Nebengeschichten | „In andere Länder“ (Falkenflug, `js/geschichten/falke.js`, `tests/falke.mjs`), „Das Rad, das nachts läuft“ (Mühle am Bach, `js/orte/muehle.js`, `js/muehlwerk.js`, `js/geschichten/rad.js`, `tests/rad.mjs`, Drehbuch `drehbuch/07-rad.md`), „Das Grab, das nicht einsinkt“ (Siechenhaus südlich von Lindenau, `js/orte/siechenhaus.js`, `js/geschichten/siech.js`, `tests/siech.mjs`, Drehbuch `drehbuch/08-siech.md`), „Glaubt dem Boten“ (Heppenheim und Burgsteig, `js/orte/botenfels.js`, `js/brief.js`, `js/geschichten/bote*.js`, `tests/bote.mjs`, Drehbuch `drehbuch/09-bote.md`), „Vier Schritte links“ (Lichtung über der Zeidlerhütte, Heppenheim, Klosterwald; `js/orte/baerenwald.js`, `js/baer.js`, `js/geschichten/herzog*.js`, `tests/herzog.mjs`, Drehbuch `drehbuch/10-herzog.md`) „Ein Haus geht fort“ (leerer Hausplatz östlich des Auenhofs, Wald dahinter, drei Bauplätze; `js/orte/hausplatz.js`, `js/hausbau.js`, `js/katze.js`, `js/geschichten/haus*.js`, `tests/haus.mjs`, Drehbuch `drehbuch/11-haus.md`), „Der Zug ist an Euch“ (Steg über die Lindach unter der Burg, `js/orte/schachsteg.js`, `js/schach.js` Regeln und Gegner, `js/schachbrett.js` Brett und Hände, `js/geschichten/schach*.js`, `tests/schach.mjs`, Drehbuch `drehbuch/12-schach.md`), „Wie klingt sie?“ (Glockenguss am Wiesenhang hinter Heppenheim, `js/orte/gussplatz.js`, `js/gussglocke.js`, `js/guss-spiele.js`, `js/geschichten/guss*.js`, `tests/guss.mjs`, Drehbuch `drehbuch/13-glocke.md`), „Neun Schritte“ (Brandscheune, Töpferei und Eisenprobe in Lindenau, `js/orte/toepferei.js`, `js/eisen-spiele.js`, `js/geschichten/eisen*.js`, `tests/eisen.mjs`, Drehbuch `drehbuch/14-eisen.md`) und „Zwei Zehen“ (Hürde und Rheinwiesen westlich des Klosters, `js/orte/pferch.js`, `js/kamel.js` Tier, `js/geschichten/sitti.js` Reiten und Zeltplane, `js/kamel-spiele.js`, `js/geschichten/kamel*.js`, `tests/kamel.mjs`, Drehbuch `drehbuch/15-zwei-zehen.md`) sowie „Wer klopft da?“ (Hoftag zu Mainz 1184 als spielbare Erinnerung, Karrenschuppen in Lindenau; `js/orte/hoftag.js` Festwiese auf Zeit, `js/orte/karrenschuppen.js`, `js/hoftag-spiele.js`, `js/geschichten/hoftag*.js`, `tests/hoftag.mjs`, Drehbuch `drehbuch/17-hoftag.md`) und „Wie heiße ich?“ (Hof am Bach, Klostergarten, Linde; `js/orte/bachhof.js` Hürde und Tor, `js/zeichen.js` Handzeichen, `js/handrede.js` Gespräch mit den Händen, `js/geschichten/tammo*.js`, `tests/tammo.mjs`, Drehbuch `drehbuch/19-zeichen.md`) sowie „Das beste Stück“ (Rodacker südlich von Laurissa und Kloster; `js/orte/rodacker.js`, `js/leine.js` Tier am Strick, `js/streiflicht.js` Kerzenlicht, Schaben und Schreiben, `js/federschrift.js` Buchschrift, `js/kerzenbrett.js`, `js/geschichten/wort*.js`, `tests/wort.mjs`, Drehbuch `drehbuch/20-wort.md`) und „Die Wirtin ist hinten“ (Goldener Eber, Brücke, Westtor und Gerichtsplatz; `js/schankspiele.js` Zapfen, Anstechen, Kerben, Ohren zuhalten, `js/handkarren.js` Zweiradkarren zum Ziehen, `js/geschichten/schank*.js`, `tests/schank.mjs`, Drehbuch `drehbuch/21-schank.md`) sowie „Einer fehlt noch“ (Wandmaler in der Dorfkirche von Lindenau; `js/kirchenbild.js` das Bild und seine Teile, `js/malspiele.js` Aufzug, Schlagschnur, Putz glätten, Malen, Messen, Kerze an der Wand, `js/geschichten/maler*.js`, `tests/maler.mjs`, Drehbuch `drehbuch/22-maler.md`), „Am anderen Ende“ (Brunnenbau an der Straße nördlich von Heppenheim; `js/orte/windenplatz.js`, `js/winde.js` Schacht, Winde und Unterwelt, `js/winde-spiele.js` Kurbeln, Kerze, Leintuch, Graben, Seil, `js/lehm.js` Lehm auf Figuren, `js/geschichten/winde*.js`, `tests/winde.mjs`, `tests/winde-finger.mjs`, Drehbuch `drehbuch/24-winde.md` mit den Annahmen) sind fertig; weitere folgen. Behoben: In der Nachtwache an der Mühle ließ sich der Blick nicht mit dem Finger drehen |
| C.10 Alte Spielstände | `js/vertraeglich.js` passt jeden Stand beim Laden an: fehlende Felder werden ergänzt, unbekannte Gegenstände und Aufgaben beiseitegelegt und später zurückgegeben, die Figur steht nie in neuen Mauern. Geprüft mit Ständen aus sieben früheren Fassungen (`tests/staende.mjs`, `tests/staende/`) |
| C.7 Umfang | läuft weiter mit neuen Nebengeschichten, Schätzung in SPIELZEIT.md |
| C.10 Ausbauplan | AUSBAUPLAN.md, sechs Etappen mit Regeln für alte Spielstände |

**A.1 Ton.** Eine einzelne Ursache lässt sich ohne iPad nicht beweisen. Beseitigt sind alle Schwachstellen, die unter iPadOS zur Stille führen: (1) Der Tonausgang wurde beim Aufsetzen des Fingers angelegt; Safari erlaubt ihn erst beim Loslassen. (2) Reiner Web-Audio-Ton gilt als Nebengeräusch und wird vom Stummmodus oder von anderen Apps verdrängt; jetzt meldet sich das Spiel als Wiedergabe an (`audioSession`), ältere Fassungen bekommen einen stillen Dauerton als Ersatz. (3) Alle fünf Musikstücke wurden sofort vollständig entpackt (rund 300 MB); jetzt liegt nur das laufende Stück im Speicher, gesamt rund 75 MB. (4) Blieb der Ausgang nach einer Unterbrechung hängen, blieb es für immer still; jetzt prüft das Spiel alle zwei Sekunden, ob die Uhr des Ausgangs läuft, und ersetzt ihn. (5) Musik und Geräusche waren sehr leise abgemischt und sind jetzt deutlich lauter. Dazu im Menü: Tonregler, drei Prüftöne auf drei Wegen, Diagnose zum Abfotografieren.

**A.3 Speicher.** Gemessen mit `tests/speicher.mjs` (1194 × 834 Punkte bei doppelter Dichte, Stufe Qualität, Chromium):

| | vorher | nachher |
|---|---|---|
| Grafikspeicher | 685–712 MB | je nach Ort 492–593 MB, kurzzeitig 610 MB |
| Daten im Arbeitsspeicher | 367 MB | 157–194 MB |
| Höchststand des Seitenprozesses beim Laden | 1867 MB | 1074 MB |
| Seitenprozess nach dem Start | 1265 MB | 829 MB |
| Ton | rund 300 MB | höchstens 76 MB |

Gespart wurde nur an Stellen, die man nicht sieht: Bodentexturen liegen komprimiert im Grafikspeicher (ASTC, `assets/tex/boden.bin`, 39 dB Abstand zum Original), Formen verlassen nach der Übergabe an die Grafik den Arbeitsspeicher, Hilfspuffer haben nur noch die nötigen Kanäle, der Entpacker wird nach dem Laden freigegeben. Auflösung, Sichtweite, Schatten und Bewuchs der normalen Stufe sind unverändert. Im Hintergrund gibt das Spiel seine Bildpuffer frei.

**Nach einem Absturz** startet das Spiel einmalig mit weniger Bildpunkten und sagt das auf dem Startbild. Nach 25 ruhigen Minuten gilt beim nächsten Start wieder die volle Grafik. Von Hand: Einstellungen → „Speicher sparen“. Wie viel Speicher iPadOS einer Seite lässt, ist von hier aus nicht prüfbar.

**B.5 Filmszenen.** Text bleibt stehen, bis der Spieler tippt; ein goldener Pfeil zeigt, dass es weitergehen kann. Solange ruhen auch Zeitgeber und Geschichtsuhr, damit nichts davonläuft. Einstellungen ohne Text laufen von selbst weiter. Die Kamera braucht für denselben Weg 1,6-mal so lange und schwankt weniger als halb so stark. „Überspringen“ beendet weiterhin die ganze Szene. Wer es wie früher möchte: Einstellungen → „Filmtexte laufen von selbst weiter“. Zurufe im Spiel stehen nach Textlänge und verdrängen einander nicht mehr; alles Gesagte steht unter Menü → „Zuletzt gesagt“. Fast jede Szene hat jetzt ein eigenes Musikstück (dritter Parameter von `szene`), Geräusche und Schritte hört man vom Ort der Kamera aus. Sechs neue Stücke (Titel, still, Trauer, dunkel, Aufbruch, Wunder) sind für das Spiel komponiert und mit `tools/musik.py` berechnet. Tonhöhe, Lautheit und Aufbau sind gemessen; angehört hat sie hier niemand.

**Prüfumgebung.** Zusätzlich zu Chromium läuft das Spiel hier jetzt in WebKitGTK 2.52, derselben Browsertechnik wie Safari, aber ohne iPadOS, ohne Apple-Grafik und ohne dessen Tonverwaltung.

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

- **F.4**: zwei Lager mit je einer Reihe von Diensten und der Schlacht auf der Weschnitzwiese (`js/geschichten/lager.js`, `heerleute.js`, `schlacht.js`), Ende der Ordnung (`ordnung.js`), Ende der Räuber (`sturm.js`), Vorzeichen in der Welt (`vorzeichen.js`), Zuhause nach dem Ende (`js/heimstatt.js`).
- **F.5**: Gewalt und Folgen (`js/gewalt.js`, `js/namen.js`, `js/feuerlegen.js`), Wirkung des Seitenbalkens in der Welt (`js/seite.js`, `js/begegnung.js`).
- **F.6**: Festpunkte vor Herausforderungen, Überfällen und beim Einschleichen (`festAlt` in `js/game.js`).
- **F.7**: Felsenmeer im Odenwald mit Kletterfels, Seilfahrt, Kristallhöhle, See, Lichtschacht und Mithräum (`js/fels.js`, `js/klettern.js`, `js/hoehle.js`, `js/orte/felsenmeer.js`), Geschichte „Das Steinmeer“ (`js/geschichten/steinmeer.js`). Prüfung: `tests/klettern.mjs`, `tests/steinmeer.mjs`.

- **F.7, kleine Spiele und Funde**: Mühle mit sechs Gegnern (`js/muehle.js`) und die Geschichte „Der neunte Stein“ (`js/geschichten/muehle.js`). Prüfung: `tests/neunstein.mjs`.
- **Himmelszeichen** (`js/himmelszeichen.js`, Zeichnung in `js/sky.js`): Nebensonnen, Nordlicht, Sonnenfinsternis, Komet vor der Schlacht, Sternschnuppen mit Laurentiusnacht auf der Schafweide, Mondhof, Gewitter mit sichtbaren Blitzen. Bewohner bleiben stehen, sehen hinauf, beten oder ducken sich und reden später davon. Zustand in `S.himmel`. Prüfung: `tests/himmel.mjs`.
- **Ladezeit** (`js/voraus.js`, `tools/voraus.mjs`): Gelände, Fels und Kultbild sind vorausberechnet (`assets/voraus.bin`, `assets/tex/kultbild.webp`). Nach Änderungen an `terrain.js`, `layout.js`, `util.js`, `fels.js`, `orte/felsenmeer.js` oder `tools/kultbild.js` zuerst `node tools/voraus.mjs`, dann `node tools/fassung.mjs`. Mit `?neu` rechnet das Spiel selbst.
- **Kleines Leben** (`js/kleinleben.js`): Störche mit Nest, Reiher, Hasen, Eichhörnchen, Falter, Libellen, Fledermäuse, springende Fische und abendliche Starenschwärme mit Habicht. Prüfung: `tests/tiere-klein.mjs`.
- **„Das Buch der Tiere“** (`js/geschichten/tierbuch.js`, `js/tierbuch.js`): Folrad in Laurissa malt Tiere, die der Spieler für ihn beobachtet. Neun Tiere mit Nahsicht, Wahrheit oder Erfindung verändert Bild und Text der Buchseite, Schluss am Ufer unter dem Starenschwarm. Die Miniaturen entstehen im Spiel aus den Tiermodellen. Prüfung: `tests/tierbuch.mjs`.
- **Boden, Wiesen, Wasser, Licht**: Bodenschichten werden nach Steilheit projiziert (keine gestreckten Ufer mehr), Nahdetail bis 13 m, dichtes Gras um die Figur und in Filmen um die Kamera (`uGN`), kein Gras in Räumen (`clearRaum`). Große Mauern ohne sichtbare Kachelung (`kachelfrei`), Erde mit Krume und Halmen (`krume`). Echte Spiegelung auf Fluss, Weihern und Rhein (`js/spiegel.js`: halbe Auflösung, jedes zweite Bild, bei Last jedes vierte, ab Laststufe 2 aus). Augen gewöhnen sich an dunkle Räume (`hell` in `js/engine.js`). Waldboden mit Moos, Laubstreu, fallenden Blättern und lichtem Gras; wer hindurchläuft, wirbelt das Laub auf (`laub`). Äcker mit Furchen. Neues Gemüse in allen Beeten, Fuchs mit richtigen Fellfarben.
- **Enten und Schwäne** (`js/wasservoegel.js`): zwölf Plätze an Fluss, Weihern und Rhein. Enten gründeln, fliehen, fliegen als Schwarm auf, kreisen und landen; Schwäne stellen die Flügel auf. Kielwasser (auch hinter dem Schwimmer) und Regenringe liegen im Wasser-Shader. Prüfung: `tests/wasservoegel.mjs`.
- **Kähne und Nikolausinsel** (`js/kahn.js`, `js/orte/rheinufer.js`): drei Kähne (Rheinufer bei Laurissa, Fischerhaus Lindenau, Oberlauf), Rudern auf Rhein und Lindach auch unter der Brücke hindurch, Laterne bei Nacht mit Lichtbahnen auf dem Wasser. Insel im Rhein mit Kapelle, nur im Kahn erreichbar, eigene Karte am Westrand. Prüfung: `tests/kahn.mjs`.
- **„Das Licht auf dem Wasser“** (`js/geschichten/hort.js`): Schatzgräber, Fischer und ein Licht auf der Insel; Rettung im Sturm, bei der einer nicht ruft; Lichterabend auf dem Rhein, danach jeden Samstag; Wettrudern gegen Gisla. Prüfung: `tests/hort.mjs`.
- **Wald und Fernsicht**: Buchen und Tannen aus eigener Erzeugung (`js/baeume.js`, Zeichnungen mit `tools/laub.mjs`) ersetzen die Kiefern, Birken sind sommergrün. Laub mit weichen Kanten (`alphaToCoverage`) und gleichbleibender Dichte in der Ferne (`laubTafel`). Dunst von Gelände, Bäumen und Bergen folgt derselben Formel. Streifen in der Umgebungsverdeckung beseitigt (`js/post.js`).
- **Tiere neu gebündelt**: `tools/animals.mjs` rundete Punkte zu grob, dadurch fehlten bis zu ein Viertel der Flächen (Löcher an Köpfen). Behoben. Fell kürzer an Kopf und Beinen, Farbgrenzen verlaufen, Wolf und Schwein in passenden Farben. Augen, Nüstern und Hörner ergänzt `js/fell.js` (`gesicht`).
- **Sattel und Zaum** (`js/zaum.js`): Form aus Strahlen auf die Haut des Pferdes, Zügel folgen den Händen. Gilt für Alma und alle Pferde mit Reiter.
- **Haar und Bart** (`js/haarpracht.js`): Strähnen vom Scheitel abwärts, dünne Schalen für den Umriss, Glanzband. Kragen wird beim Laden neu auf die Kleidung gelegt.
- **Lockerer Stand** (`Cast.ruhe` in js/characters.js): Die mitgelieferte Ruhehaltung ist eine Kampfstellung mit breiten Beinen. Sie wird beim ersten Aufruf einmal umgerechnet: Füße nah beieinander, Knie fast gestreckt, Arme am Körper; das Atmen bleibt.
- **Kettenhemd**: Ringe liegen nach der Lage im Stoff statt nach Bildkoordinaten, dadurch überall gleich groß und ohne Streifen.
- **Hofgeflügel** (js/federvieh.js): Gänse, Hühner und Hähne haben durchgehend geformte Körper (`leib`), angelegte Flügel, Schwimmfüße, Kämme, Sichelfedern und ein Federmuster (`gefieder`).
- **Burcheldon**: Brüstung unter den äußeren Zinnen des inneren Tors ergänzt.
- **Räumliche Wolken** (`js/wolken.js`, Rauschen aus `tools/wolken.mjs` in `assets/wolken.bin`): Die Wolkenschicht wird mit Eigenschatten in ein Himmelsbild gerechnet, je Bild nur eine von 60 Kacheln, dann weich überblendet. Bewölkung wechselt über die Tage (`Sky.laune`). In den Prüfläufen klein (`&wolken=384`), Bilder mit `WOLKEN=1024`. Stufe Leistung behält die alten Wolken.
- **Wolkenschatten** ziehen über Gelände, Bauten, Bäume und Leute. Sie hängen zentral im Sonnenlicht aller Stoffe (`js/sky.js`, `wolkS`); Versatz und Stärke stehen in `sun.shadow.intensity`.
- Wer durch die Kamera läuft, wird dort nicht gezeichnet (`vis` in js/actors.js).
- **Regen und Nässe**: Pfützen auf Wegen, Plätzen und Höfen (`js/terrain.js`, `gP`) mit Tropfenringen, dichter schräger Regen und Aufschläge (`Sky.spritzer`). Bei Nässe auf Pflaster spiegelt `js/spiegel.js` in der Höhe der Pfützen statt am Fluss, dadurch stehen Häuser, Leute und Fackeln im Wasser. Dunst, Berge und Wolken passen bei Regen zusammen. Licht dicht an Lampen ist gedeckelt.
- **Banner** im Burgsaal und an den Toren: gewebt, mit Borte, Fransen, Falke oder Kreuz (`banner_b`, `banner_r` in `js/malerei.js`).
- **Kampf an der Lindachbrücke**: Steht einer oben und der andere im Fluss, geht der Gegner über das Ufer (`Foe.bruecke`). Prüfung: `tests/begegnungen.mjs bruecke`.
- **Kleidung** (`js/kluft.js`): Räuber, Schläger, Schützen und Söldner sind zusammengewürfelt gekleidet; Männer in Bauernkleidung tragen meist einen gegürteten Kittel; Kettenhemden reichen bis zum Knie; Stoffe werfen Falten, Gürtel mit Schnalle (`LEDER` in `js/characters.js`).
- **Umhang der Spielfigur** (`js/umhang.js`): Stoffphysik mit Punktgitter 17×16, Wind, Körper, Pferd, Boden, Wasser. Reisekleidung hat einen Umhang in der Farbe der Figur, das Knappenkleid einen Kittel (`kittel`, `mantel` in `js/held.js`). Andere Figuren behalten den einfachen Umhang.
- **Bogen und Köcher** (`js/bogen.js`): Eibenbogen mit Ledergriff, Hornkerben und Sehne, biegt sich beim Spannen; Köcher an der Hüfte.
- **Haar**: runde Kopfform in der Beleuchtung statt einzelner Kerben (`js/haarpracht.js`).
- **Mäntel anderer Personen**: Bis zu drei Männer in der Nähe tragen ihren Mantel ebenfalls als bewegten Stoff (`maentel` in `js/umhang.js`), Sitzende nicht.
- **Hochsitz** im Burgsaal: gedrechselt, Brokat und Falkentuch; der Graf sitzt jetzt wirklich darauf.
- **Fenster**: geölte Haut mit Flecken und Adern; nachts Kerzenschein, Flackern und wandernde Schattenrisse der Bewohner (Material `pergament`).
- **Blumen** (`js/orte/blumen.js`): Fensterkästen, Rosenstöcke und Rundbeete im Kreuzgang. Eigene Zufallsfolgen, damit die übrige Welt unverändert bleibt.
- **Wind**: Böen laufen als Wellen über Gras, Korn und Wiesenboden (gleiches Rauschfeld in `js/terrain.js` und `js/vegetation.js`).
- **Regen** (`js/schauer.js`): Volk rennt mit der Hand über dem Kopf unter die nächste Hauswand, wartet dort und kommt danach wieder hervor. Leute mit festem Weg eilen. Test: `tests/schauer.mjs`.
- **Feuerstellen** (`js/orte/feuerstelle.js`): gemauerte Wandkamine mit Rauchhaube in Schenke, Gasthof und Burgsaal, Glutbetten mit Scheiten in Häusern, Schmiede, Kloster und Spital. Das Material `glut` atmet. Steinzeugkrug statt Porzellan, angeschnittener Käselaib.
- **Flammen**: Keine Flamme schwebt mehr. `halter()` gibt freien Flammen beim Bau eine Hängeschale, einen Wandarm mit Feuerkorb oder einen Pfahl; `kerzen()` setzt Kerzenflammen auf den Docht, mehrarmige Leuchter bekommen je Docht eine.
- **Schlafen** (`js/schlaf.js`): Rücken- und Seitenlage mit Atembewegung, eine Decke, die sich als gespanntes Höhenfeld über den Körper legt, geschlossene Augen, Schlafmütze statt Helm, Waffen abgelegt. Ist ein Bett belegt, legt `Tagwerk.lager()` einen Strohsack daneben.
- **Putz und Baugruben**: Putzflächen tragen ein berechnetes Relief (`putzrelief()`), Spitalbetten Vorhänge mit Falten (`tuchG()`). `GRUBEN` in `js/terrain.js` senkt das Gelände unter elf Häusern am Hang, damit kein Erdreich durch die Dielen ragt; `js/actors.js` hält die Kamera unter Deckenbalken.
- **Klosterkirche und Türen**: Querhaus verputzt innen statt außen, der Chor hat Dach, Decke und Triumphbogen. `js/bauhof.js` merkt sich jede Türöffnung in `W.oeffnung`; damit lässt sich prüfen, ob Möbel oder Balken einen Durchgang versperren.
- **Dächer**: Material `reet` (Halmlagen) für gedeckte Dächer und Schilfhallen, `dachalt()` in `js/materials.js` gibt Schindel- und Schieferdächern Moos, Laufspuren und Tonunterschiede.
- **Ferne Bäume**: Die Fernbilder in `js/vegetation.js` sind farblich an die nahen Bäume angeglichen (Vergleich derselben Bäume nah und fern).
- **Kammern im Salm**: Verkleidung, Wandbehang, Waschgeschirr. `js/geschichten/gepaeck.js` stellt in jede der sechs Kammern das Gepäck des Gastes, der gerade dort wohnt (vierzehn verschiedene). Wer es ansieht, kann elf der Gäste darauf ansprechen; Test `stadt kammern`.
- **Lichtkarte der Nacht** (`js/lichtkarte.js`): Beim Laden wird für alle Fackeln im Freien und alle hellen Fenster eine Karte der ganzen Welt gerechnet (1024 × 1024, rund 0,25 s im Testbrowser), Mauern werfen dabei Schatten. Alle Materialien lesen sie; ab 15 bis 25 m Abstand löst sie die echten Lichtquellen ab, die dadurch für die Nähe frei bleiben. Neue feste Lampen im Freien kommen von selbst hinein, bewegliche und später entzündete (`dyn`, `mit`, `geht`) nicht.
- **Oranger Schleier behoben**: `fog.density` trägt im Ganzzahlanteil die Stärke des Bodennebels; `js/post.js` nahm den ganzen Wert als Nebeldichte und legte morgens und abends eine Farbfläche über das Bild. Jetzt zählt nur der Bruchteil; Sonnenstrahlen wirken in der Nähe schwächer als in der Ferne.
- **Wiesenblumen**: `grass()` in `js/terrain.js` formt je Fleck Margeriten, Mohn, Kornblumen oder Butterblumen (acht Blätter und Mitte, Gestalt im Shader), 2600 statt 1700 Stück.
- **Lichthöfe** (`js/fx.js`): Um jede Flamme liegt nachts ein weicher Schein, dessen Größe und Stärke mit Bodennebel und Regen wachsen; Regennächte haben etwas mehr Himmelslicht.
- **Biber** (`js/biber.js`): Zwei Burgen, am stillen Weiher nordwestlich des Klosters (−358, −197) und auf der Rheininsel. Von 18.36 bis 6.12 Uhr sind bis zu drei Tiere draußen: schwimmen mit Kielwasser, tragen Zweige, nagen aufgerichtet am Ufer, schlagen bei Gefahr mit dem Schwanz aufs Wasser und tauchen ab. Fraßplätze mit angespitzten Stümpfen und Spänen (`nagespur` in `js/orte/rheinufer.js`, freie Stellen über `W.licht`). Zehntes Blatt im Buch der Tiere. Test: `tiere-klein biber`, `tierbuch erlaubt tiere biber`.
- **Licht in Innenräumen** (`js/engine.js`, `js/post.js`): Umgebungsverdeckung nach Winkel statt nach Abstand gewichtet, dadurch keine dunklen Höfe um Figuren vor Wänden. Drinnen gewöhnt sich das Bild an Kerzenlicht (`wb`), das Restlicht ist neutral statt vom Abendrot gefärbt, Fenster zeigen von innen die Himmelsfarbe.
- **Schlafplätze** (`Bau.lager` in `js/bauhof.js`): Strohsack, Wolldecke und Kissen mit Falten statt flacher Kästen, eingesetzt in Laurissa, Burcheldon und im Schilflager.
- **Lagerplatz des Heeres** (`Terrain.zertreten`, `heerteil.wiese`): Ohne Lager wächst dort Wiese mit Blumen, mit Lager ist der Boden zwischen den Zelten zertreten.
- **Fensterläden** (`v_laden` in `js/materials.js`): lösen sich auf, sobald sie zwischen Kamera und Figur stehen.
- **Heu** (`js/orte/heu.js`): Heuschober mit Halmen und Stange statt glatter Haufen; Heuboden mit Stiege in den Scheunen von Lindenau und im Auenhof, Licht fällt durch die Bretterritzen, oben kann man schlafen. Probelauf aller 144 Prüfungen (Stand Biber/Innenlicht): drei Meldungen, zwei davon im Prüfprogramm `tierbuch` (kannte die zehnte Seite nicht, ergänzt), eine nicht wiederholbar (Eichhörnchen lief weg).
- **Beim Durchsehen aller Räume und zufälliger Spielerblicke behoben:** Mohn unter den Füßen wurde zur roten Scheibe (Wegdrücken rechnet jetzt je Blüte); Regenbogen blieb nach Zeitsprung bei Nacht stehen; ein Fassmodell hatte kaputte Texturkoordinaten (ersetzt); Lichtbahnen überstrahlten bei tiefer Sonne; Brunnengestell verdeckte die Figur (`_nah`-Stoffe in `js/materials.js` lösen sich vor der Kamera auf); leere Bücher- und Warenregale gefüllt; Schinken, Würste, Häute, Strohlager und Zeltseile neu.
- **Holz**: Maserung läuft an Balken und schmalen Brettern immer längs (`faser` in `js/build.js`).
- **Freie Sicht**: Gras direkt vor der Kamera duckt sich, Stämme direkt an der Kamera verschwinden ganz.
- **Bögen**: Steinlagen laufen in Tor- und Fensterleibungen am Bogen entlang (`leibung` in `js/build.js`).
- **Alle Aufgabenstufen** lassen sich einzeln betreten, speichern und laden: `tests/stufen.mjs`.
- **Winter** (`js/winter.js`, dazu Himmel, Bäume, Boden, Kleidung, Klang): Schnee auf allen Flächen nach Neigung und Deckung, kahle und verschneite Bäume, Schneefall bis zum Sturm mit Sicht unter zehn Metern, Fuß- und Hufspuren, die wieder zuschneien, zugefrorene Gewässer mit Rutschen, Atemwolken, Frost am Bildrand, Winterkleidung.
- **Wintergeschichte „Die längste Nacht“** (`js/geschichten/lucia*.js`, Drehbuch `drehbuch/04-winter.md`): eigener Eintrag im Startmenü, etwa 20 Minuten, 13. Dezember 1183, 14 Stufen von der Schneeballschlacht bis zu den Nebensonnen. Eigener Spielstand. Der Ausgang wirkt in der Haupthandlung nach: Mila und Walpurg im Schilflager, Emicho bei der Schwertleite, zwei zusätzliche Beweise auf dem Bergfried. Prüfung: `tests/lucia.mjs`, `tests/schilf.mjs winter`.
- **Kinderfiguren** (`kindlich` in `js/characters.js`): Mädchen tragen einen geraden Kittel statt der verkleinerten Frauenfigur.

- **Jahreszeiten nach dem Ende** (`js/jahreszeit.js`): Wer eines der beiden Enden erreicht hat, kann in jedem Bett den Winter abwarten und später bis zum Frühjahr schlafen. Beide Wechsel haben einen kurzen Film: Herbstlaub am Auenhof, ein Zeitraffer, in dem Lindenau zuschneit, Tauwetter am Schilf. Im Winter ruht die Acht.
- **„Der zweite Löffel“** (`js/geschichten/loeffel.js`, Drehbuch `drehbuch/05-loeffel.md`): Nachspiel am Christabend 1184 in sieben Stufen. Bertha verteilt zwölf geschnitzte Löffel; Schlittenfahrt, Schneeballschlacht, Rodelrennen, Lichterzug nach Laurissa, Messe, der Bruder (drei Fassungen nach dem Ausgang der Haupthandlung) und die lange Tafel unter der Linde.
- **Rodeln** (`js/schlitten.js`, `js/rodelhang.js`): 206 Meter Bahn vom Tor des Burcheldon ins Tal, drei Schanzen, Stürze. Im Winter jederzeit frei: gegen Lutz, gegen den eigenen besten Lauf als Schatten oder nachts bei Fackeln.
- **Eislauf** (`js/eislauf.js`): Knochenkufen und eine Stange mit Eisenspitze auf dem Weiher beim Schilflager. Freies Laufen, eine Runde auf Zeit, Wettlauf gegen Rik und das Stechen gegen Kuno.
- **Weinberg am Burcheldon** (`rebstock` in `js/orte/burcheldon.js`): Rebzeilen mit Laub und Trauben im Sommer, kahl im Winter. Wasservögel sitzen im Winter auf dem Eis.
- **Durchsicht der Filmszenen**: neuer Anfang auf dem Rhein (Fischer, auffliegende Reiher, Hof hinter dem Ufer), Gewitterabend mit Wolfsaugen, das Messer als sichtbares Beweisstück in der Anklage, Hartwigs Abschied auf dem Grabstein.
- **Gewitterlicht** (`js/sky.js`, `js/himmelszeichen.js`): Jeder Blitz hat eine sichtbare Ader, lässt die Wolken in seiner Richtung aufleuchten und wirft für einen Augenblick hartes Licht mit Schatten auf die Landschaft.
- **Augenschein** (`schein` in `js/fell.js`): Augen von Wolf, Fuchs, Reh, Pferd, Rind und Schaf leuchten nachts, wenn sie herüberblicken. Schweine nicht, ihnen fehlt die spiegelnde Schicht.
- **Weite Filmbilder** (`js/engine.js`): Wiese und Schatten folgen der Kamera, wenn sie weit von der Figur entfernt steht.

- **Reisebuch** (`js/reisebuch.js`, `js/reisebuch-text.js`): Die Aufgaben stehen in einem aufgeschlagenen Buch. Links das Verzeichnis, rechts, was bisher geschah (71 Aufgaben, 347 Einträge), in roter Tinte der nächste Schritt. Es hält nur fest, was wirklich durchlaufen wurde (`S.tb`), und endet mit dem Satz, mit dem die Geschichte ausging (`S.te`). Karte und Taten haben dieselbe Gestalt. Auf dem Startbild steht unter „Fortsetzen“, was zuletzt geschah. Neue Geschichten brauchen je Stufe einen Eintrag in `TEXT`.
- **Keine neue Aufgabe mitten in der Not** (`G.notlage`, `tests/notlage.mjs`): In Brandnacht, Schlacht und Sturm wird eine neue Aufgabe still eingetragen und erst danach gemeldet.
- **Sackgassen** (`tests/sackgassen.mjs`): Alle 71 Aufgaben sind im Code auf Stellen durchgesehen, an denen es nicht mehr weitergeht, rund 35 davon behoben. Regeln daraus: Merker einer Geschichte verfallen beim Laden (`Geschichten.frisch`), nach einem Tod in einer Kampfstufe baut `Geschichten.neu` sie neu auf, und wer im Film zwischen zwei Teilen der Hauptgeschichte aufhört, bekommt ihn beim nächsten Start noch einmal (`start()` in wille, lager, ordnung, sturm). Nach der Schlacht schließen sich offene Dienste (`lager.vorbei`).

## Offen

- Vertiefung bis zum Ende der Frist: weitere kleine Spiele und Funde, Tiere, Stimmung, Leistung.
- Prüfung auf einem echten iPad. Die Seite läuft über GitHub Pages; ob Leistung, Speicher und Ton dort stimmen, lässt sich hier nicht messen.
- Alle im Spiel erzeugten Tierstimmen (Kuh, Kalb, Schaf, Schwein, `js/klang.js`) sind nur gemessen, nicht gehört.

## Entscheidungen

- Grasdichte und Spiegelung sinken unter Last automatisch, die Grafikstufe bleibt die höchste.
- Die Karte wächst von 480 auf 800 Meter Kantenlänge. Der alte Teil behält seine Koordinaten. Im Westen kommt Laurissa hinzu, im Osten die Bergstraße mit dem Burcheldon und dem Odenwaldhang.
- Neue Inhalte stehen in eigenen Modulen; vorhandene Module werden nur dort geändert, wo es nötig ist.

- Volkmar und der Vogt können im Lager nicht getötet werden, weil beide Enden sie brauchen.
- Getötete Handwerker und Händler bekommen nach einigen Tagen einen namentlich anderen Nachfolger.
- Ein Festpunkt gehört zu genau einem Durchgang (`S.lauf`) und überlebt das Neuladen.
- Das Felsenmeer liegt als Hohlraum unter der Karte (y unter −20). Fels und Höhle sind ein Abstandsfeld; Netz, Kollision und Griffe entstehen daraus.
- Kähne kehren an ihren Liegeplatz zurück, wenn der Spieler ohne sie dort ankommt. Auf der Insel treibt immer einer an.
- Wer Folrad hilft, darf die Klausur von Laurissa dauerhaft betreten.

## Bewusste Abweichungen von der Geschichte

- Weißer Waffenrock mit schwarzem Kreuz und weißem Mantel (Auftrag D).
- Abstände zwischen den Orten sind stark verdichtet.
- Lindenau, Königsfurt, Falkenstein und St. Wendelin sind erfunden. Eine ummauerte Stadt dieser Größe ist hier für 1184 nicht belegt.
- Fachwerk mit Schmuckformen, Ziegeldächer in Dorf und Stadt sowie Himmelbetten wirken jünger als 1184.
- Mithräum unter dem Felsenmeer: Steinbruch und Riesensäule sind römisch und echt, das Heiligtum ist erfunden. Mithräen gab es in der Gegend, etwa in Dieburg und Ladenburg.
- Sonnenfinsternis, Komet und Nordlicht sind für den Sommer 1184 nicht belegt, sondern erfunden.
- Nikolausinsel, Kapelle und Lichterabend sind erfunden. Der Rhein fließt in Wirklichkeit einige Kilometer westlich von Lorsch.
- „Die längste Nacht“: Figuren und Ereignisse sind erfunden. Belegt ist, dass der Lucientag (13. Dezember) im julianischen Kalender des 12. Jahrhunderts dicht an der Wintersonnenwende lag; 1183 fiel er auf einen Dienstag. Das Läuten für Verirrte ist als Brauch bekannt, für Lorsch und 1183 aber nicht belegt. Wie streng dieser Winter war, ist nicht geprüft.
- „Der zweite Löffel“: Figuren, Löffel und Lichterzug sind erfunden. Belegt sind die drei Messen des Weihnachtsfestes, das Fasten bis zur Messe und befriedete Zeiten vom Advent bis nach Dreikönig in den Gottesfrieden; ob ein solcher Friede 1184 genau hier galt, ist nicht geprüft.
- Eislauf und Stechen: William FitzStephen beschreibt um 1174 für London junge Leute, die sich Tierknochen unter die Füße binden, sich mit eisenbeschlagenen Stangen abstoßen und gegeneinander anrennen, bis einer oder beide fallen. Für den Oberrhein ist das hier nicht belegt, Knochenkufen selbst sind in Nord- und Mitteleuropa häufige Bodenfunde. Fähnchen und Zeitmessung sind erfunden.
- „Das Rad, das nachts läuft“: Figuren und Mühle sind erfunden. Belegt sind unterschlächtige Wassermühlen mit Kammrad und Stockgetriebe, hölzerne Deichelrohre, Bibergeil als Heilmittel und der Biberschwanz als Fastenspeise. Dass Biber auf das Geräusch fließenden Wassers hin bauen, ist heute gut untersucht; dass jemand 1184 deshalb ein stilles Rohr in den Damm legte, ist erfunden.
- „Das Grab, das nicht einsinkt“: Figuren und Siechenhaus sind erfunden. Belegt sind Siechenhäuser vor den Orten, eigene Kirche und eigener Friedhof für Aussätzige (Drittes Laterankonzil 1179) und der aussätzige König Balduin IV. Nadel- und Singprobe sind erst später sicher belegt. Umstritten ist, ob Aussätzige im 12. Jahrhundert feierlich „begraben“ wurden; das Spiel behauptet es nicht.
- „Vier Schritte links“: Tilo, der Bär, Eckart, Dankwart und Egbert sind erfunden. Belegt sind Bärenführer im Mittelalter und kirchliche Kritik an Spielen mit Bären. Die Abrichtung auf heißem Blech ist erst aus der Neuzeit überliefert, für 1184 ist sie eine Annahme.
- „Ein Haus geht fort“: Figuren und Fall sind erfunden. Belegt ist im Sachsenspiegel (um 1225), dass jemand, was er auf fremdem Boden gegen Zins gebaut hat, beim Abzug abbrechen und mitnehmen darf; für 1184 und die Gegend von Lorsch ist das angenommen. Gespaltene Kerbhölzer als Abrechnung und Zeichen auf zusammengehörigen Hölzern sind belegt; die Form der Zeichen, die Schätzung durch Nachbarn und das Tragen der Glut in das neue Haus sind für 1184 angenommen.
- „Der Zug ist an Euch“: Figuren, Steg und Partie sind erfunden. Belegt sind Schach im Reich seit dem 11. Jahrhundert und die alten Regeln (Königin ein Feld schräg, Alter springt zwei, beraubter König verliert) sowie Friedrichs Züge gegen Tortona 1155 und Mailand 1158 bis 1162. Dass einfache Leute spielten, ist für 1184 angenommen. Remis nach dreimal gleicher Stellung oder 80 Zügen ohne Schlagen ist eine Spielregel dieses Programms.
- „Glaubt dem Boten“: Figuren, Briefe und Zeichen sind erfunden, ebenso die Knotenschnur als Merkhilfe. Belegt ist, dass Boten den eigentlichen Auftrag oft mündlich überbrachten und der Brief sie nur beglaubigte. Der Satz „Stadtluft macht frei nach Jahr und Tag“ ist erst später geprägt; der Rechtsgedanke steht in Stadtrechten des 12. Jahrhunderts, für das erfundene Königsfurt ist er angenommen. Privatbriefe einfacher Leute sind für 1181 nicht belegt und hier eine Freiheit; deshalb schreiben im Spiel überall Geistliche und Schreiber.
- „Wie klingt sie?“: Tanko, Gerhild, Alheid und der Glockenstuhl sind erfunden. Belegt ist der Glockenguss nach Theophilus Presbyter (frühes 12. Jahrhundert, Buch III, Kapitel 85): geschichteter Lehmkern, ausschmelzbare Form, Lehmmantel, Grube, dreieckige Schalllöcher in der Schulter. Aus dem Gedächtnis und bei der Suche nicht bestätigt: dass sich einer an die Mündung legt und auf ein Murmeln achtet, sowie das Verhältnis vier zu eins. Die Gaben ins Metall sind als Brauch erst später überliefert. Peterskirche und Pfarrei des wirklichen Heppenheim kommen nicht vor.
- „Neun Schritte“: Hadelind, Gunzelin, Sindolf und der Brand sind erfunden. Belegt sind die Probe mit dem glühenden Eisen, der versiegelte Verband und das Nachsehen nach drei Tagen; 1215 verbot das Vierte Laterankonzil Geistlichen die Mitwirkung. Dass Priester das Eisen abkühlen ließen, ist eine Vermutung aus der Forschung (Peter Leeson, „Ordeals“, 2012): In einem ungarischen Verzeichnis des 13. Jahrhunderts bestanden rund zwei Drittel. Angenommen und nicht belegt sind hier die neun Schritte und das eine Pfund.
- „Zwei Zehen“: Hasan, Gepa, Volbert und das Kamel des Kaisers sind erfunden. Belegt sind der Sturm auf dem Mainzer Hoftag 1184 und Kamele als Geschenk eines Sultans an Heinrich den Löwen 1172. Für Barbarossa ist kein Kamel belegt. Das Anblasen als Gruß ist unter Kamelen beschrieben, zwischen Mensch und Tier nicht.
- „Wer klopft da?“: Gerlach, Dudo, Lanfrid, Wendela, der Nagel und der Junge im Krankensaal sind erfunden, ebenso alles, was Kaiser und Erzbischof im Spiel sagen und tun, soweit es hier nicht genannt ist. Belegt sind der Hoftag ab dem 20. Mai 1184, die hölzerne Pfalz und die Behelfskirche auf den Rheinwiesen, die Messe mit dem gekrönten Kaiserpaar, die Schwertleite der Söhne am 21. Mai und der Sturm, der Bauten umwarf. Aus dem Gedächtnis (Chroniken Arnolds von Lübeck und Giselberts von Mons) und bei der Suche nicht bestätigt: der Sitzstreit zwischen dem Abt von Fulda und dem Erzbischof von Köln, die Umarmung durch den jungen König, die Reiterspiele ohne scharfe Waffen, die Zahl von 20 000 Rittern und die beiden Häuser voller Hühner. Dass das Zelt des Kaisers auf die Kirche fiel, ist erfunden. Die Kirche steht im Spiel auf dem linken Rheinufer der verkleinerten Karte, nicht an ihrem wirklichen Ort. Klopfen zum Finden fauler Stellen ist Zimmermannsbrauch; für 1184 ist es angenommen.
- „Wie heiße ich?“: Tammo, Hille, Rutpert, Odilo und der Fall sind erfunden. Belegt ist im Sachsenspiegel (um 1225), dass stumm, blind oder ohne Hände geborene Kinder nach Landrecht erben, Lehen aber nicht; belegt sind auch klösterliche Verzeichnisse von Handzeichen (Monasteriales Indicia, Cluny, Hirsau). Aus dem Gedächtnis: die Form der meisten Zeichen, die Grenze von zwölf Jahren und die Sätze über Kinder und Vatertötung. Dass dieses Recht 1184 am Mittelrhein galt, ist angenommen. Tammos Hauszeichen und die Zeichen für Schuld, Angst, wollen und gestern sind erfunden; keine heutige Gebärdensprache ist nachgebildet.
- „Das beste Stück“: Der Rodacker, seine Leute, Hildibraht, Ricbert, Wicbert, Luitfrid, Volkwin, Adalhard, die Fälschung und die Kuh sind erfunden. Belegt sind der Codex Laureshamensis (Abschrift der Lorscher Urkunden etwa 1170 bis 1195) und seine Schenkungsformel, ohne Tinte eingedrückte Griffelglossen, Totenbücher, die Haftung der Eisengallustinte in der Haut und der Doppelsinn von „liberi“ (Freie, Kinder). Angenommen: das Besthaupt in Lorsch für 1184 und das Randzeichen „rq“.
- Pultansichten (`js/streiflicht.js`): `Seite` malt ein Blatt aus Farbe und Relief und beleuchtet es mit einer Kerze; `Kerzenlicht`, `Schaben` und `Schreiben` arbeiten darauf. Die Buchstaben stehen als Züge in `js/federschrift.js` (`LETTER`); fehlt einer, erscheint ein Punkt. Wer etwas auf ein Lesepult legt, nimmt `ortPult` aus `wort-ablauf.js`, das ist an der Platte gemessen.
- Tiere führen (`js/leine.js`): `Fuehren` kann ziehen lassen, scheuen, fressen und heimführen; brauchbar für jedes Rind mit `Halfter`.
- Solange eine Geschichte den Spieler festhält (`get sperrt()`), beginnt nebenher keine zweite: `setQ(id, 1)` wirkt dann nicht und wird von der wartenden Geschichte später wiederholt; Aufgaben aus anderer Quelle werden still eingetragen und danach gemeldet.
- `legHand(figur, seite, punkt, finger, handfläche, form, ellbogen)` in `js/zeichen.js` legt eine Hand mit offener Fläche an eine Stelle in der Welt (Ohren zuhalten); `fassen(…, { r, l })` schließt sie zur Faust.
- `tests/gestalt.mjs` sucht in der ganzen Welt nach Figuren, die einsinken, schweben oder ineinander stehen. In Räumen und auf Stegen meldet es auch richtige Haltungen; jede Meldung braucht einen Blick.
- Handzeichen (`js/zeichen.js`): `ZEICHEN` beschreibt je Zeichen Ort am Körper, Fingerrichtung, Handfläche und Fingerform; `zeigen(figur, ['ich', 'riegel'], dann)` macht sie mit jeder Figur und Größe. `HandRede` (`js/handrede.js`) ist das Gespräch dazu: Karten mit Wort oder Fragezeichen, eigene Vermutungen bleiben im Spielstand (`S.hand`) auch dann stehen, wenn sie falsch sind. Die Mönche in Laurissa benutzen dieselben Zeichen.
- Gebärden (`js/gebaerden.js`): Was in Gesprächen, Zurufen und Filmzeilen in Klammern steht, geschieht auch. „(Er zuckt mit den Schultern.)“ wird zerlegt (Satz, Satzglied, Verneinung, wer gemeint ist) und über `REGELN` einer von rund 85 Gebärden in `TAFEL` zugeordnet; von 1324 Anweisungen werden rund 900 gespielt, der Rest beschreibt meist Handlungen, die die Geschichte selbst zeigt, oder den Ton der Stimme. Hände, die schon etwas tun (`fasst`, `hebt`, `haendeZ`, Waffe), bleiben dabei; dann bewegen sich nur Kopf und Rücken. Neue Texte brauchen nichts weiter als die Klammer. Von Hand: `G.geb.mach(figur, 'nickt', { z: 'hin', ding: 'brot' })`. Antworten des Spielers in eckigen Klammern („[Nicken]“) macht seine Figur ebenfalls. Prüfung: `tests/gebaerden.mjs mann|frau|kind|sitz`.
- Dinge in der Hand (`js/handding.js`): Nennt eine Anweisung Brief, Messer, Brot, Pfennig, Schlüssel und Ähnliches, holt die Hand es aus der Gürteltasche, zeigt oder reicht es und steckt es wieder ein (`DING`, `WORT`). `G.geb.gib(figur, 'messer')` gibt etwas dauerhaft in die Hand. Dort liegen auch Verband, zerrissener Ärmel, Bienenstiche, Satteltasche, Mantel auf dem Sattel und Baumstamm.
- Gesprächskamera (`schulter` in `js/actors.js`): weicht Wänden und Umstehenden aus, bleibt auf der Seite, auf der sie schon steht, und blendet die eigene Figur aus, wenn in einer engen Tür keine Schulter frei ist.
- `tools/fassung.mjs` prüft jedes geänderte Skript auf Schreibfehler und bricht ab, statt eine kaputte Fassung zu schreiben.
- Gepäck und Können (`js/gepaeck.js`) sind Buchseiten wie das Reisebuch. Links steht die eigene Figur in der Kleidung, die sie gerade trägt; Ziehen dreht sie. Das Bild wird nur beim Öffnen, Umkleiden und Drehen gezeichnet (400 × 640 Punkte), der Puffer beim Zuklappen freigegeben.
- „Am Wegrand“ (`js/wegrand/`, `drehbuch/16-wegrand.md`, `drehbuch/18-wegrand-zwei.md`, `drehbuch/23-wegrand-drei.md`, `tests/wegrand.mjs`): vierzehn Erlebnisse ohne Auftrag und ohne Hinweis auf der Karte. Neu in der zweiten Reihe: Ochsenkarren (`js/karren.js`), Dachs (`js/dachs.js`), Mühle mit Gegner (`js/muehlespiel.js`, `js/muehlbrett.js`), die Gans als Begleiterin (`js/graefin.js`, Zustand `S.fl.graefin`), Federn (`js/federn.js`), sachtes Angießen (`angiessen` in `js/eimer.js`). Alle Personen sind erfunden; was belegt und was angenommen ist, steht im Drehbuch. Dritte Reihe: Vogelscheuche (`scheuche.js`), Dach im Regen (`dach.js`, Unterstand in `js/orte/unterstand.js`; Folgen in Gerede, Brotpreis und Wolfsbegegnungen über `kaiserrat`), der Berg, der antwortet (`berg.js`, Fels mit Spalt in `js/orte/spalt.js`).
- „Wer ist da?“ (`js/wegrand/tuer.js`, Platz in `js/orte/tuerplatz.js`): Das Haus hinter der Tür wächst über sechs Tage und steht dann als begehbarer Raum mit Dach, Rauch und Hindernissen da; `fort()` räumt alles wieder ab. Dafür nimmt `phys.weg(c)` ein Hindernis heraus. Was gebaut ist, folgt allein aus dem Tag des Abschlusses und den zwei Entscheidungen im Spielstand.
- Trockene Dächer: `Bau.dach` und `Bau.pult` melden sich in `W.daecher`; darunter fällt kein Regen und steht keine Pfütze (`engine.js` `trocken`, Uniformen `uDa`, `uDb`).
- Erinnerungen (`js/geschichten/hoftag-ablauf.js`): `tag()` baut die Festwiese auf und kleidet die Figur um (`G.als`), `heim()` stellt Ort, Zeit, Wetter, Kleidung und Gelände zurück. Der Ausgangspunkt steht im Spielstand (`g.hoftag.alt`), deshalb lässt sich jede Stufe laden. Was der Erzähler nicht erlebt hat, nimmt er zurück („Nein. So war es nicht.“), statt den Spieler sterben zu lassen.
- Faustgriff (`umgreifen` in `js/tun.js`): schließt die Finger um einen Stiel und dreht den Unterarm mit; `Hand.greif` in `js/hoftag-spiele.js` wählt je Hand zwischen Faust, Spitzgriff und flacher Hand. In Abläufen `T.stab(hand, () => ({ p, d }))` (p = Mitte der Faust, d = Stielrichtung zum Daumen), bei anderen Figuren `fassen(…, { r: d, l: d })`; `faustHand` liefert den Ort in der Faust. Für neue Werkzeuge verwenden.
- Handlaterne (`js/laterne.js`): `laterneM(liegt)` für alle Laternen, `traegt(figur, laterne, 'l' | 'r', dt)` für Nebenfiguren, `abstellen` für den Boden. Das Licht sitzt etwas vor der Laterne, damit das eigene Bein nicht überstrahlt.
- Hauben und Schleier werden beim Laden in Form gebracht (`tuchfall` in `js/characters.js`): Vorher klebte der Stoff am Schädel, und am Scheitel sah Haut durch.
- Weidevieh (`js/viehruhe.js`): Rinder und Schafe legen sich nachts und mittags nieder, stehen auf, wenn man auf 2,6 m herankommt, und melden sich tagsüber selten. Das Wolfsrudel am Waldpfad liegt jetzt 40 m weiter östlich, damit es Meginhelms Baum nicht belagert.
- Schafe und Schweine hatten bisher keinen Gang und standen immer am Fleck. Schritt und Lauf sind jetzt vom Rind übertragen (gleiches Gerippe, `js/characters.js`).
- Rodeln: Lastschlitten sind belegt, ein Wettrennen den Burgweg hinunter ist erfunden.
- Der Hort im Rhein: Die Sage war 1184 mündlich verbreitet, das Nibelungenlied wurde erst um 1200 aufgeschrieben. Ladewig bringt Einzelheiten des Liedes durcheinander.
- Eisenhut: als Grenzfall beibehalten, für 1184 nicht belegt.
- Die Klosterruine St. Wendelin und ihre Gruft gehören zur vorhandenen Geschichte, nicht zu Lorsch.

## Prüfen

Server: `node tools/serve.mjs . 8802`, danach die Skripte in `tests/` einzeln mit `node tests/<name>.mjs`. Prüfbetrieb im Spiel: `?test`, ohne Filmszenen: `&ohnefilm`.
