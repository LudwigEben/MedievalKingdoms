# Medieval Kingdoms 3D – Das Siegel von Falkenstein

3D-Mittelalter-Rollenspiel für den Browser. Eine zusammenhängende Region mit Dorf, Marktstadt, Burg, Höfen, Wald, Fluss, Räuberlager und Ruinen, dazu eine unterirdische Gruft, eine Hauptaufgabe mit mehreren Ausgängen, zehn Nebenaufgaben und weitere, die sich erst unterwegs ergeben. Gekämpft wird mit Klingen, Schild und Bogen; ein Pferd lässt sich erwerben und reiten.

Dazu kommen ein Vorspann in Spielgrafik, inszenierte Szenen an Wendepunkten, zufällige Begegnungen auf den Straßen und im Wald, ein tierischer Gefährte, Schatzkarten, ein Rätsel, ein Würfelspiel, ein Wettschießen, ein Pferderennen und eine Chronik mit 24 Taten. Wo und wann das alles geschieht, verrät erst der Testbericht.

Im Startmenü steht außerdem „Die längste Nacht“, eine abgeschlossene Wintergeschichte von etwa 20 Minuten. Sie spielt fünf Monate vor der Haupthandlung und hinterlässt dort Spuren.

Nach dem Ende der Haupthandlung lässt sich in jedem Bett der Winter abwarten. Dann beginnt das Nachspiel „Der zweite Löffel“, am Burcheldon wird gerodelt und auf dem Weiher beim Schilflager auf Knochenkufen gelaufen.

## Starten auf dem iPad

Voraussetzung ist, dass GitHub Pages für dieses Repository eingeschaltet ist (Settings → Pages → Deploy from a branch → `main`, Ordner `/ (root)`). Im kostenlosen Tarif geht das nur bei öffentlichen Repositorys.

1. Die Pages-Adresse in Safari öffnen.
2. Teilen → „Zum Home-Bildschirm“.
3. Das Spiel über das neue Symbol starten und warten, bis „Offline bereit“ erscheint. Danach läuft es ohne Internet.

Die App auf dem Home-Bildschirm hat einen eigenen Speicher. Ein Spielstand aus dem Browser kommt per Code hinüber: im alten Spiel Menü → Speichern → Code kopieren, in der App auf der Startseite „Spielstandcode einfügen“.

Liegt eine neue Fassung bereit, meldet das Spiel sie auf der Startseite. Spielstände bleiben dabei erhalten.

## Starten auf einem Rechner

Das Spiel braucht keinen Build, aber einen Webserver:

```bash
node tools/serve.mjs . 8802
```

Danach `http://localhost:8802` öffnen. Vor jeder Veröffentlichung `node tools/fassung.mjs` ausführen; das Skript schreibt die Dateiliste für den Offline-Betrieb neu.

## Voraussetzungen

- Browser mit WebGL 2 und Hardwarebeschleunigung, z. B. Safari ab iPadOS 15 oder ein aktueller Chrome, Edge oder Firefox. Fehlt WebGL 2, erscheint eine Fehlermeldung statt des Spiels.
- Etwa 50 MB Download beim ersten Start, danach nur noch geänderte Dateien.

## Steuerung

| Aktion | Touch | Tastatur und Maus | Gamepad |
|---|---|---|---|
| Laufen, rennen | linke Bildhälfte ziehen, weit ziehen = rennen | WASD, Umschalt | linker Stick |
| Kamera | rechte Bildhälfte ziehen | Maus | rechter Stick |
| Angriff | Angriff tippen (Schlagfolge) | linke Maustaste, F | R1 |
| Schwerer Hieb | Angriff halten | mittlere Maustaste, R | R2 |
| Block, Parade | Block halten; kurz vor dem Treffer = Parade | rechte Maustaste, Q | L2 |
| Bogen | Bogenknopf halten und ziehen = zielen, loslassen = schießen | V halten, loslassen | L1 |
| Pferd rufen | Pferdeknopf (sobald Ihnen eines gehört) | P | Steuerkreuz oben |
| Auf- und absitzen | eingeblendeter Knopf | E | X |
| Ausweichen | Rolle | Strg, C | B |
| Springen | Sprung | Leertaste | A |
| Handeln, sprechen | eingeblendeter Knopf | E | X |
| Heilmittel | Flasche | H | Y |
| Szene überspringen | Knopf „Überspringen“ | Esc oder Knopf | Start |
| Inventar, Aufgaben, Charakter, Karte, Menü | Knöpfe oben | I, J, K, M, Esc | Select = Karte, Start = Menü |

## Speichern

- Automatisch bei Ortswechsel, Rast und Aufgabenfortschritt, dazu drei freie Plätze im Menü. Im Kampf wird nicht gespeichert.
- Die Stände liegen in der IndexedDB des Browsers und überstehen einen Neustart. Sie gelten nur für dieses Gerät, diesen Browser und diese Adresse. Privates Surfen und das Löschen von Websitedaten entfernen sie; Safari kann Daten lange nicht besuchter Seiten selbst löschen.
- Zur Sicherung und zum Gerätewechsel gibt es unter „Speichern“ einen kopierbaren Spielstandcode.

## Grafik

Beim Start werden Gerät und Browser geprüft und der Modus „Qualität“ oder „Leistung“ gewählt. Umschalten unter Menü → Einstellungen. Unterstützt die Grafikeinheit komprimierte Texturen (ETC2, S3TC oder ASTC), wird das KTX2-Paket `assets/tex/gpu.bin` geladen. Das senkt den Texturspeicher deutlich. Andernfalls lädt das Spiel die WebP-Fassungen; mit `?webp` in der Adresse lässt sich das erzwingen. Während des Spiels passt sich die Auflösung an die Bildrate an; reicht das nicht, sinken Schattenrate, Detailweiten, Gras und Nachbearbeitung stufenweise.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `js/` | Spielcode als ES-Module, Einstieg `main.js` |
| `assets/` | Modelle (GLB), Texturen (WebP und KTX2), Ton (MP3), Schriften |
| `vendor/` | three.js, Basis-Universal-Transcoder |
| `tools/` | lokaler Server und Skripte, mit denen die Assets aus den Quellpaketen erzeugt wurden (nur zur Nachvollziehbarkeit, zum Spielen unnötig) |
| `tests/` | automatisierte Spieltests (Playwright, Server auf Port 8802 erforderlich) |

Weitere Dateien: [LIZENZEN.md](LIZENZEN.md), [TESTBERICHT.md](TESTBERICHT.md).
