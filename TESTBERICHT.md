# Testbericht

Stand: 27.12.2026, Mega-Auftrag 2 einschließlich Rückmeldung 1. Der Bericht der früheren Ausbaustufen steht in der Versionsgeschichte dieser Datei.

**Achtung: Dieser Bericht nennt Geschichten und verrät einzelne Wendungen.**

## Womit geprüft wurde

Chromium ohne Grafikkarte (SwiftShader) unter Linux, dazu WebKitGTK 2.52 als nächster Verwandter von Safari. Ein automatischer Spieler bedient das Spiel über dieselben Schaltflächen, Tasten und Fingertipps wie ein Mensch und liest danach den Zustand der Welt aus. Bilder werden zusätzlich angesehen. **Ein echtes iPad stand nicht zur Verfügung.**

## Gesamtprüfung der letzten Fassung

- **Voller Durchgang am 27.12.** über 348 Läufe (jeder Test, die meisten in mehreren Spielverläufen): 347 bestanden. Der eine Fehlschlag (`sturm 1 baum tot`) betraf den nächtlichen Fluchtweg: Der Testspieler kam nicht rechtzeitig am Ziel an. Die Wiederholung bestand. An 5077 Stellen dieses Weges wurde danach nachgesehen, ob man irgendwo festsitzt; es gibt keine solche Stelle.
- **Danach geändert:** Hausecken, Turmtreppe, Festszene im Prolog, Springen unter Decken. Dagegen lief eine Auswahl von 110 Läufen quer durch alle Bereiche: 109 bestanden. `kloster tag` meldete einmal neun statt höchstens acht Mönche, die mittags noch unterwegs waren; drei Wiederholungen bestanden. Zuletzt wurde die Regel gegen das Durchrutschen auf die Spielfigur beschränkt und mit 13 weiteren Läufen geprüft, alle bestanden.

| Bereich | Was geprüft ist | Tests |
|---|---|---|
| Haupthandlung | Figurenwahl, Prolog, Ächtung, Fahndung, Asyl, beide Lager, Schlacht, alle Enden, Winter und Nachspiel | `knappe`, `hauptaufgabe`, `acht`, `lager`, `schlacht`, `ordnung`, `sturm`, `heim`, `loeffel`, `lucia`, `zweites-ende` |
| Nebengeschichten | jede Geschichte vom Entdecken bis zu den Folgen, jeweils mit den verschiedenen Ausgängen | je Geschichte ein Test, z. B. `rad`, `siech`, `herzog`, `guss`, `eisen`, `kamel`, `hoftag`, `wort`, `schank`, `maler`, `winde` |
| Am Wegrand | 15 stille Erlebnisse, vom ersten Anzeichen bis zum Nachspiel | `wegrand`, `apfel` |
| Jede Aufgabe in jeder Stufe | betreten, speichern, neu laden, weiterlaufen; Zustand vorher und nachher gleich | `stufen` |
| Sackgassen | Laden ohne Neustart, Tod, Abbruch zwischen zwei Teilen; dazu ein Zufallsspieler, der irgendetwas tut und meldet, wenn er nicht mehr herauskommt | `sackgassen`, `affe` |
| Handgriffe | erst Berührung, dann Wirkung; genau eine Wirkung; Abbruch jederzeit möglich | `griffe`, `uebergabe`, `ruhe`, `gebaerden` |
| Fingeraufgaben | freie Handschrift und ungeschickte Finger mit echten Zeigerereignissen. Bis zum 28.12. lösten die Prüfungen das Schreiben nur selbsttätig; deshalb blieb unbemerkt, dass eigene Handschrift nie angenommen wurde. Behoben | `schreibhand`, `handschrift`, `ungeschick` |
| Gestalt | verzerrte Gliedmaßen, schwebende Figuren, Leute in Wänden oder ineinander, in jeder Stufe jeder Aufgabe | `gestalt` |
| Tiere | niemand läuft oder reitet durch Tiere, aus vier Richtungen | `tiere-fest` |
| Wände | Zufallsläufe mit Sprüngen in Burg, Stadt, Lindenau, Laurissa, Siechenhaus und Töpferei. Am 27.12. fand diese Prüfung, dass man beim Springen in niedrigen Häusern durch die Wand geriet; behoben. Übrig sind vereinzelte Durchtritte auf Mauerkronen und an einem Torpfeiler | `kollision` |
| Fenster | jedes Fenster mit echten Fingertipps geöffnet, bedient, geschlossen; nichts liegt hinter dem Startbild | `fenster` |
| Filmszenen | Text wartet auf den Finger, Überspringen geht, die Uhr der Geschichte ruht, richtige Musik | `film-tippen` |
| Speicherstände | Stände aus früheren Fassungen laden, spielen, speichern; beschädigte und fremde Stände | `staende`, `altstand` |
| Offline und Aktualisierung | abgebrochener Download, Start ohne Netz, neue Fassung erst beim nächsten Start, Spielstand bleibt | `offline` |
| Absturz | Grafikverlust und abgestürzte Seite werden erkannt, sparsamer Neustart, später Rückkehr zur vollen Grafik | `notlauf` |

**Alte Spielstände:** Stände aus zehn früheren Fassungen (24. bis 27.12.) laden, laufen weiter und lassen sich speichern.

**WebKit:** Start, Laden eines Standes, vier Gespräche mit der neuen Kamera und ein Fenster laufen ohne Fehlermeldung.

## Sichtprüfung

- Rundgang mit der Spielkamera an 180 Orten zu vier Tageszeiten. Behoben danach: weinrote Schatten in der Dämmerung, überstrahlte Altartücher, eine Töpferei ohne Tür, klobiges Leinen, ein kantiger Weidenstamm, helle Pixellinien an Hausecken, eine Turmtreppe ohne tragende Wangen.
- 109 Personen im Gespräch bei 1180 × 820 Punkten. Behoben danach: verdeckte Gesichter, ein Mann in der Wand, eine unsichtbare Klausnerin.
- Alle 345 ansprechbaren Personen und Knöpfe um 11 und um 21 Uhr sind erreichbar; Ausnahmen sind gewollt (verschlossen, abwesend).

## Messwerte

Speicher bei 1194 × 834 Punkten und doppelter Dichte, Stufe Qualität, Chromium:

| Ort | Grafikspeicher | davon Texturen / Bildpuffer / Formen |
|---|---|---|
| Startbild | 578 MB | 237 / 145 / 195 |
| Lindenau | 588 MB | 243 / 145 / 199 |
| Königsfurt | 588 MB, kurzzeitig 614 | 249 / 120 / 218 |
| Burg | 589 MB | 249 / 120 / 219 |
| Laurissa | 557 MB | 240 / 96 / 220 |

Dazu 220 bis 260 MB für das Programm und 157 bis 210 MB Daten im Arbeitsspeicher.

**Bildrate:** Hier gibt es keine Grafikkarte. Bildraten aus dieser Umgebung sagen nichts über ein iPad aus und werden deshalb nicht genannt.

## Nicht geprüft

- **iPad und Safari unter iPadOS:** Bildrate, Wärme, Akku, Speichergrenze, Tonausgabe, Verhalten nach Stunden.
- **Klang nach Gehör:** Geprüft sind Lautstärke, Tonhöhe und Ablauf aus den Daten, nicht der Eindruck. In der Bauumgebung kann niemand hören.
- **Schwierigkeit und Spielzeit durch Menschen:** Kämpfe, Schleichen und die kleinen Spiele sind nach Rechnung und Testspieler eingestellt. Niemand hat das Spiel bisher ganz durchgespielt.
- **Gamepad.**

## Bekannte Einschränkungen

- Figuren und Häuser sind gezeichnet-stilisiert, Boden und Stoffe fotografiert. Das Spiel ist nicht fotorealistisch.
- Volk im Hintergrund geht vereinzelt durch andere Leute hindurch.
- Kein Kampf vom Pferd aus, keine Sprachausgabe.
