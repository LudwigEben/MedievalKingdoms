# Ausbauplan in Etappen

Stand: 26.12.2026. Verlangt in Rückmeldung 1, Punkt C.10. Jede Etappe ist für sich spielbar, wird einzeln veröffentlicht und lässt alte Spielstände heil. Die Reihenfolge ist ein Vorschlag; nur Etappe 1 sollte zuerst kommen.

## Kurzfassung

| Etappe | Inhalt | Zusätzliche Spielzeit | Größtes Risiko |
|---|---|---|---|
| 1 | Nach dem iPad-Test: Ton, Speicher, Bildrate, Schwierigkeit | keine | hängt an Messungen, die nur auf dem iPad möglich sind |
| 2 | Karte in Gebiete teilen, die einzeln geladen werden | keine | größter technischer Umbau |
| 3 | Mainz, Pfingsten 1184: der Hoftag des Kaisers | 3 bis 5 h | große Menschenmenge |
| 4 | Das Jahr auf dem Auenhof | 4 bis 8 h | Wiederholung |
| 5 | Worms und der Rhein: Handel, Schiffe, Gericht | 4 bis 7 h | braucht Etappe 2 |
| 6 | Fünf Jahre später: 1189 | 6 bis 10 h | muss beide Enden fortführen |

Die Stunden sind mit denselben Annahmen geschätzt wie in SPIELZEIT.md und ebenso unsicher.

## Etappe 1: Abgleich mit dem Gerät

- Diagnosebild vom iPad auswerten (Einstellungen → Diagnose): Tonzustand, Speicher, Bildrate, Abstürze.
- Kämpfe, Schleichstellen und Rätsel nach dem Spielgefühl nachstellen.
- Lautstärken und Musik mit dem Ohr abmischen. Das ist bisher nicht geschehen, weil in der Bauumgebung niemand hören kann.
- Zeiten je Geschichte messen und SPIELZEIT.md berichtigen.

**Fertig, wenn** zwei Stunden am Stück ohne Absturz gelingen und der Ton bestätigt ist.

## Etappe 2: Karte in Gebieten

Heute ist die ganze Welt (840 × 840 m, dazu die Nikolausinsel) auf einmal geladen. Das reicht für alles, was jetzt darin steht, aber nicht für weitere Städte.

- Je Gebiet eine eigene Datei mit Gelände, Bauten, Laufnetz und Lichtkarte, erzeugt von `tools/voraus.mjs`.
- Beim Reisen wird das alte Gebiet abgebaut und das neue geladen. Vorbild ist die Fahrt zur Nikolausinsel.
- Speicherziel: nie mehr als heute. Prüfung mit `tests/speicher.mjs` nach zehn Wechseln hin und zurück.

**Fertig, wenn** ein leeres Probegebiet zehnmal betreten und verlassen wurde und der Speicher nicht wächst.

## Etappe 3: Mainz, Pfingsten 1184

Der Hoftag wird im Spiel oft erwähnt, aber nie gezeigt. An Pfingsten 1184 (um den 20. Mai) feierte Friedrich I. die Schwertleite seiner Söhne Heinrich und Friedrich in einer Zeltstadt am Rhein. Ein Sturm warf dabei Bauten um und tötete Menschen.

- Zeltstadt mit Holzkirche, Küchen, Turnierplatz, Schiffen am Ufer.
- Hauptgeschichte: als Knappe eines Gefolges ankommen, einen Platz in der Rangordnung finden, im Sturm entscheiden, wen man herausholt.
- Drei bis vier Nebengeschichten: ein Spielmann ohne Herrn, ein Streit um den Sitzplatz (belegt ist einer zwischen dem Abt von Fulda und dem Erzbischof von Köln), ein Dieb unter 70 000 Gästen (die Zahl stammt aus den Quellen und ist sicher zu hoch).
- Folgen daheim: Wer in Mainz war, wird in Königsfurt anders empfangen.

**Einordnung in alte Stände:** Der Hoftag wird als Rückblick erzählt („Damals in Mainz“), auszulösen am Feuer im Auenhof. So passt er in jeden Stand, gleich wie weit er ist.

## Etappe 4: Das Jahr auf dem Auenhof

Nach dem Ende gibt es heute Winter und Frühjahr. Daraus wird ein Hof, um den man sich kümmert.

- Fünf bis sechs Entscheidungen im Jahr statt täglicher Pflichten: Saat, Schafschur, Ernte, Zins, Schlachttag, Lichtmess. Keine Arbeit zweimal gleich, sonst wird es Fleißarbeit.
- Leute aus früheren Geschichten kommen zurück: Hildrun oder ihr Nachfolger, der Bär im Winter, Adelind und Meinhard am Brett.
- Handwerk am Hof mit sichtbaren Handgriffen nach dem Maß von HANDLUNGEN.md.

## Etappe 5: Worms und der Rhein

- Neues Gebiet: Stadt mit dem 1181 geweihten Dom, Hafen, Judengasse mit der Synagoge von 1174/75, Münze.
- Frachtfahrt auf dem Rhein: laden, treideln, Zoll.
- Geschichten um Recht und Handel: ein Pfand, das niemand auslösen will; ein Zolltarif, den einer nachts geändert hat; ein Bauplan für einen Turm, der schief wird.
- Vorsicht bei der jüdischen Gemeinde: nur mit belegten Einzelheiten, Figuren mit eigenem Ziel, keine Opferrolle als einzige Rolle.

## Etappe 6: Fünf Jahre später

1189 bricht der Kaiser zum Kreuzzug auf. Ein kürzerer zweiter Teil in derselben Gegend.

- Beide Enden des Krieges werden fortgeführt: Wer herrscht im Tal, wer ist gegangen?
- Die Welt zeigt jede frühere Entscheidung nach fünf Jahren: Haus im Wald oder am Acker, neuer Steg oder zwei leere Ufer, Mühle, Siechenhaus.
- Zentrale Frage: Wer geht mit, und wer hält hier alles zusammen? Es gibt keinen Feldzug ins Heilige Land als Schlachtenspiel.

## Kleinere Bausteine, jederzeit möglich

- Weitere stille Nebengeschichten zum Entdecken, je 45 bis 90 Minuten.
- Übergabe von Ware und Geld im Handelsfenster zeigen (offener Punkt aus HANDLUNGEN.md).
- Kinderspiele, Reigen, Mühlebrett in der Schenke.
- Mehr Stimmen im Gerede, je nach dem, was man zuletzt getan hat.

## Regeln, damit alte Spielstände heil bleiben

1. **Kennungen sind für immer.** Eine Aufgabe, ein Gegenstand oder eine Figur wird nie umbenannt. Was wegfällt, bleibt als Eintrag stehen.
2. **Stufen werden angehängt, nie umnummeriert.** Zwischenstufen bekommen freie Zahlen. 99 heißt immer: abgeschlossen.
3. **Eigener Speicherplatz je Geschichte:** `G.S.g[kennung]`. Jede Geschichte muss damit umgehen, dass er leer ist.
4. **Neue Felder brauchen einen Vorgabewert** in der Vorlage; `js/vertraeglich.js` ergänzt sie beim Laden. Unbekanntes wird beiseitegelegt und kehrt zurück, sobald eine Fassung es wieder kennt.
5. **Neue Bauten nur auf freiem Grund.** Steht eine alte Figur darin, wird sie beim Laden an die nächste freie Stelle gesetzt.
6. **Vor jeder größeren Etappe** einen Satz Spielstände der laufenden Fassung ablegen (`tests/staende/`) und danach mit `tests/staende.mjs` laden.

## So kommt eine Geschichte dazu

1. Drehbuch in `drehbuch/`, mit der Trennung in belegt, angenommen, erfunden.
2. Ort in `js/orte/`, eingehängt in `js/world.js`; danach `node tools/voraus.mjs`, wenn sich Gelände oder Wege ändern.
3. Texte und Figuren in `js/geschichten/NAME.js`, Ablauf in `js/geschichten/NAME-ablauf.js`, Eintrag in `js/geschichten.js`.
4. Jede Handlung mit sichtbarem Griff, eingetragen in HANDLUNGEN.md und mit Bildern geprüft.
5. Folgen für die Welt: Gerede, Tagesablauf, etwas Sichtbares, das bleibt.
6. Test in `tests/`, dann Gesamtprüfung, `node tools/fassung.mjs`, veröffentlichen.

`js/geschichten/schach.js` und `js/geschichten/schach-ablauf.js` sind ein vollständiges Beispiel mittlerer Größe.
