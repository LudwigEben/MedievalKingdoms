Medieval Kingdoms 3D – Mega-Auftrag 2

ZEITRAHMEN: 80 Stunden

Du hast 80 Stunden Arbeitszeit. Die Aufteilung legst du selbst fest. Erstelle zu Beginn nach Sichtung des Codes einen Zeitplan in STAND.md (Stunden je Abschnitt, zusammen 80, einschließlich Puffer für Selbstprüfung und Fehlerbehebung) und zeige ihn mir kurz; warte nicht auf eine Antwort. Der weitaus größte Teil gehört dem Programmieren, Schreiben und Entwickeln von Welt, Handlung und Geschichten. Prüfen sollst du so gründlich wie bisher; das hat ausgereicht, es gibt nur wenige Fehler. Am Ende steht ein geprüftes Spiel, aus dem die meisten Fehler entfernt sind.

Nutze die 80 Stunden wirklich aus. Miss die verstrichene Zeit mit der Uhr des Systems, statt sie zu schätzen, und gleiche den Plan regelmäßig damit ab. Bist du früher fertig, höre nicht auf, sondern vertiefe Geschichten, Orte, Figuren, Animationen und Spielgefühl.

0 Rahmen
0.1 Worum es geht

Du überarbeitest und erweiterst das vorhandene Spiel „Medieval Kingdoms 3D“, das in diesem Chat entstanden ist. Es ist mein privates Unterhaltungs- und Abenteuerspiel, kein Lernspiel. Baue nichts neu, was funktioniert. Ausdrücklich gefallen mir und bleiben: Grafik, Layout, Bedienung, Kompass mit Zielanzeige, Aufgabenliste, Filmsequenzen (z. B. der Überfall durch den Köhler), die Geschichten und der Gewinn von Waffen, Lebenspunkten und anderem durch Aufgaben (davon gern mehr), Heiltränke, der Hund als Begleiter, Bogenschießen, Kampfanimationen, Gespräche mit jeder Person, Wetter, Pferd. Keiner dieser Punkte darf schlechter werden. Liegt dir der Code nicht vor, halte an und sage es mir.

0.2 Grafik

Zielgerät ist ein iPad mit M4-Chip und viel freiem Speicher. Es wird nur für die höchste Grafikstufe gebaut, die niedrigeren Stufen bleiben bestehen und werden nur repariert, wenn etwas bricht. Heruntergerechnet wird erst, wenn Löwe Ruckeln meldet.

0.3 Arbeitsweise
Sprich mich mit „Sie“ an, auf Deutsch, knapp und in Alltagssprache. Ich arbeite nur auf dem iPad und kann keine Befehle ausführen.
Arbeite den ganzen Zeitrahmen selbstständig. Wird die Sitzung unterbrochen (Kontingent, Neustart), setze nach STAND.md fort; Pausen zählen nicht als Arbeitszeit. Kleinigkeiten entscheidest du selbst und nennst sie im Bericht. Frage nur, wenn ohne meine Antwort nichts Sinnvolles möglich ist, und arbeite währenddessen an anderem weiter.
Die Teile A bis F bauen aufeinander auf; halte die Reihenfolge ein. Pflicht sind A, B und F.1 bis F.6. Wird die Zeit knapp, kürze zuerst F.7, dann den Umfang einzelner Orte (E) und Auftragsarten (C), nie die Pflichtteile. Nach jedem Abschnitt: prüfen, committen, spielbaren Stand veröffentlichen, eine Zeile melden. Lieber weniges ganz fertig als vieles halb.
Führe eine Datei STAND.md (erledigt, offen, Entscheidungen), damit eine spätere Sitzung nahtlos weiterarbeiten kann. Lege diesen Auftrag als AUFTRAG.md im Repository ab.
Prüfe mit Bildschirmaufnahmen im Headless-Browser. Behaupte nichts, was nicht getestet ist. Prüfe laufend nach jedem Abschnitt, nicht erst am Ende.
A Sichern und als App bereitstellen
Sichere den gesamten Code samt aller Dateien in ein GitHub-Repository „MedievalKingdoms“, bevor du etwas änderst (öffentlich, sonst ist GitHub Pages nicht kostenlos). Fehlt dir der Zugriff, nenne mir sofort die wenigen Schritte, die ich auf dem iPad tun muss.
Veröffentliche über GitHub Pages als installierbare Web-App (Manifest, eigenes Symbol, Vollbild, Querformat, Safe-Area). Bis Pages aktiviert ist, zeige mir Zwischenstände wie bisher.
Ein Service Worker speichert beim ersten Start alle Spieldateien. Danach läuft alles ohne Netz. Zeige den Ladefortschritt und zum Schluss „Offline bereit“; ein abgebrochener Download wird fortgesetzt.
Neue Versionen werden bei bestehender Verbindung geladen und erst beim nächsten Start aktiv. Spielstände bleiben erhalten. Sorge dafür, dass ich meinen jetzigen Spielstand per Textcode in die App übernehmen kann. Alte Spielstände bleiben ladbar und setzen hinter dem neuen Prolog an.
Die Seite ist nur für mich; ich gebe die Adresse niemandem weiter, und sie soll von Suchmaschinen nicht aufgenommen werden (noindex). Technisch ist sie dennoch öffentlich abrufbar. Verwende deshalb nur Material, dessen Lizenz die Weitergabe erlaubt: gemeinfrei, CC0, CC BY, CC BY-SA, nichtkommerzielle Lizenzen (CC BY-NC) und freie Software- und Schriftlizenzen, jeweils mit den verlangten Angaben in LIZENZEN.md. Nichts mit unklarer Herkunft, nichts „nur für den privaten Gebrauch“; Material mit Veränderungsverbot nur unverändert. Nenne mir, was du nicht an der Originalquelle prüfen konntest.
Teste den Offline-Start (laden, Netz trennen, neu starten, spielen) und erkläre mir in wenigen Schritten, wie ich Pages aktiviere und die App auf den Home-Bildschirm lege.
B Fehler und Rückmeldungen aus meinem Spieltest

Suche jeweils zuerst die Ursache im Code. Die genannten Ursachen sind Hinweise aus einer Durchsicht; prüfe sie.

Leichen verschwinden. Besiegte Räuber sind plötzlich weg (vermutlich versinken Menschen nach etwa 14 Sekunden und werden nach 19 entfernt). Sie bleiben sichtbar liegen; entfernt werden dürfen sie frühestens am nächsten Spieltag und nur außer Sicht. Ihre Beute bleibt erhalten, bis ich sie genommen habe. Gleiches gilt für Tiere. Keine blutige Darstellung.
Kampf stockt bei leerer Ausdauer. Ist die Ausdauer leer, löst der Angriffsknopf nichts aus (vermutlich spend() in der Spielfigur), und die Figur wirkt wie festgefroren. Neu: Angreifen geht immer. Erschöpft sind die Hiebe langsamer und schwächer, sichtbar und hörbar angezeigt; die Figur bleibt beweglich. Die Ausdauer erholt sich im Kampf zügig. Prüfe auch den kurzen Stillstand beim Blocken ohne Ausdauer.
Ruckeln. Unabhängig von der Ausdauer stockt das Spiel im Kampf manchmal oder friert kurz ein. Miss die Ursache (Nachladen, erstes Übersetzen von Shadern, Effekte, Speichern) und behebe sie.
Ausdauer auf Wegen. Auf Wegen, Straßen und Pflaster sinkt die Ausdauer beim Rennen etwa halb so schnell wie jetzt, auf Feldern, Wiesen und im Wald wie bisher.
Hund. Was angekündigt wird, muss zu sehen sein: hinlegen, auf den Rücken rollen, Beine in die Luft, die Spielfigur kniet und streichelt den Bauch, er steht wieder auf. Prüfe alle anderen Aktionen ebenso.
Welt reagiert auf Handlungen. Nach dem Brand sehen die gelöschten Häuser aus wie vorher. Sie müssen Brandruinen sein (verkohlte Balken, eingestürzte Dächer, Ruß, Rauch, der allmählich aufhört), und das bleibt im Spielstand. Gehe ebenso alle Aufgaben durch: Was geschehen ist, ist in der Welt zu sehen, und die Menschen sprechen davon und verhalten sich danach (Dank, Misstrauen, Trauer, Wiederaufbau, andere Preise, andere Wege und Tagesabläufe).
Pfeile lassen sich wieder einsammeln, besonders am Schießstand, auch von Boden, Zielen und besiegten Gegnern.
C Fähigkeiten, Anspruch und Spielerlebnis
C.1 Besser durch Üben

Fähigkeiten steigen durch Tun, zusätzlich zum vorhandenen Stufensystem, mit eigener Erfahrung je Fähigkeit und sichtbarer Rückmeldung:

Schwertüben an den Übungspuppen und im Kampf: mehr Schaden, ruhigere Hiebfolgen.
Bogenschießen: weniger Streuung, ruhigeres Zielen, weiterer Schuss.
Rennen und Laufen: mehr Ausdauer.
Schwimmen: mehr Ausdauer im Wasser (falls es Schwimmen noch nicht gibt, baue es ein).
Ebenso Reiten, Heilkunde, Handwerk, Handel, Rede und Heimlichkeit, soweit es Tätigkeiten dafür gibt. Stumpfes Wiederholen bringt mit der Zeit weniger; Lehrmeister (Waffenmeister, Jäger, Mönche) helfen über Schwellen.
C.2 Spannung und Abwechslung
Für Spannung, Aufbau der Geschichten und Spielgefühl darfst und sollst du dich an großen, bewährten Rollenspielen orientieren, etwa Gothic (Lagerwahl, verdienter Aufstieg), The Witcher 3 (Nebenaufgaben mit eigenen Schicksalen und zwiespältigen Entscheidungen), Kingdom Come: Deliverance (glaubwürdiges Mittelalter, Lernen durch Üben) und Red Dead Redemption 2 (Ruf, lebendige Welt). Studiere, wie sie Spannung erzeugen; übernimm Prinzipien, keine Figuren, Texte, Namen oder Handlungen.
Die Filmsequenzen gefallen mir sehr: Setze an Wendepunkten weitere ein.
Am Anfang einfach bleiben (holen, bringen, Räuber bekämpfen), dann deutlich anspruchsvoller.
Spannung entsteht nicht nur durch Kampf: verzweigte Geschichten über mehrere Orte, Geheimnisse, Verrat, schwere Entscheidungen mit späten Folgen, mehrere Lösungswege (Kampf, Rede, List, Heimlichkeit, Recht).
Schreibe größere Geschichten zuerst als kurzes Drehbuch im Repository (Figuren, Motive, Verzweigungen, Folgen), prüfe es auf Logik und Spannung und baue es dann ein.
Neue Auftragsarten, unter anderem: Bogenmissionen aus der Distanz (Wachen eines Lagers, ein Seil durchschießen, Deckung für einen Gefährten, Jagd), Fährtensuche, Beschatten, Einschleichen, Geleit, Rätsel, Gerichtsverhandlung, Belagerung, Verfolgung zu Pferd.
C.3 Begehbare Welt

In die meisten Häuser kann ich hineingehen. Innen sind sie passend und verschieden eingerichtet; Gegenstände lassen sich nehmen, benutzen und ablegen, Truhen, Türen und Läden öffnen, man kann sich setzen und schlafen. Nehmen vor Zeugen hat Folgen.

D Historischer Rahmen (nur Geschichte und Rahmenvorgaben, nicht die Spielmechanik)
Zeit und Ort: Stauferzeit, Spieljahr 1184, Rheinebene um das Kloster Lorsch mit Bergstraße und Odenwaldrand. Reihenfolge der Landmarken echt, Abstände verdichtet. Keine Magie, keine Anachronismen bei Bauten, Kleidung, Waffen, Pflanzen und Technik. Wo Spielspaß und Genauigkeit sich widersprechen, gewinnt der Spielspaß; vermerke solche Abweichungen in STAND.md.
Anpassen ohne Verlust: Gulden werden Pfennige. Spätere Rüstungen und Waffen (Topfhelm, Beckenhaube, Stoßschwert und Ähnliches) werden durch zeitgemäße ersetzt, die Werte bleiben. Heiltränke bleiben als Kräutertränke. Das Wort „Raubritter“ entfällt (zu spät belegt). Der weiße Waffenrock mit schwarzem Kreuz und weißem Mantel ist als Ausrüstung wählbar (bewusste Freiheit).
Dialoge sachlich, nicht pseudoaltertümelnd. Reale Personen (Abt Sigehard von Lorsch; Vogt Pfalzgraf Konrad wirkt nur über Boten) handeln nur im Rahmen des Belegten. Keine erfundenen Quellenzitate. Prüfe historische Angaben mit Websuche und kennzeichne Ungeprüftes.
E Die Welt: Diese Orte sind festgelegt

Die vorhandenen Orte bleiben und erhalten ihren Platz; ihre Geschichten laufen weiter. Die Karte darf für die neuen Orte größer werden; Kompass und Karte führen auch dorthin.

Ort	Grundlage	Aufgabe im Spiel
Dorf Lindenau	vorhanden, erfunden, gehört dem Kloster	kleines Wirtshaus, Gerüchte, Gelegenheitsarbeit, Räuberkontakte
Dorfkirche mit Pfarrer	neu oder ausgebaut	Messe, Glocke, Rat, Aufträge
Stadt Königsfurt	vorhanden, erfunden, ausbauen	Markt, Handwerk, Gericht, großes Gasthaus, Stadtkirche
Kloster Lorsch (im Spiel „Laurissa“)	neu, real	Wissen, Heilung, Zuflucht, Grundherr
Burg Falkenstein	vorhanden, erfunden	Graf Wolfram, bisherige Haupthandlung
Burg auf dem Burcheldon über Heppenheim (heute Starkenburg)	neu, real, gehört dem Kloster	Eroberung auf Räuberseite oder Verteidigung
Klosterruine St. Wendelin und Gruft	vorhanden	bleibt
Räuberlager, mindestens zwei	vorhanden/neu	Gegenseite mit eigenen Regeln und Aufträgen
Straßen (Bergstraße, Steinerstraße), Weschnitz, Ried, Odenwaldhang	neu eingepasst	Handel, Geleit, Überfall, Köhler, Zeidler, Jäger

Jeder Hauptort ist eine kleine Welt mit eigenen Regeln, Vor- und Nachteilen, mindestens fünf festen Figuren mit Interessen und Gedächtnis, eigenem Wochenrhythmus, eigenem Aussehen und Klang, einer Hauptgeschichte, mehreren Nebenaufgaben und versteckten Funden. Alle Orte sind miteinander verflochten: Was an einem Ort geschieht, hat an anderen Folgen.

E.1 Kloster Lorsch (zuerst bauen)
Anlage: Mauer und Tor, alte Torhalle, Pforte und Almosenhof, Gästehaus, große romanische Kirche (flache Holzdecke, Wandmalerei in Erdfarben, Reliquienaltar des heiligen Nazarius, Kerzen, keine Orgel), Kreuzgang, Kapitelsaal, Refektorium, Küche, Schlafsaal (gemeinsam, keine Einzelzellen), Abort über Wasserlauf, Bücherkammer mit Wandschränken, Schreibstube, Schule der Novizen, Krankenhaus mit Apotheke, symmetrischer Kräutergarten (16 Beete), Gemüse- und Obstgarten, Wirtschaftshof, Mühle, Fischteiche, Bienenhaus. Keine Pflanzen aus der Neuen Welt.
Tageslauf: Die Glocke ordnet alles (Nachtgebet bis Komplet, Gesang, Mahl, Arbeit). Mönche in schwarzer Kutte mit Tonsur sind je nach Stunde an verschiedenen Orten.
Regeln als Spiel: Zutritt nach Ort und Stunde (Klausur nur mit Erlaubnis oder heimlich), Schweigen mit höchstens acht Handzeichen, Waffenablage am Tor, Verstöße kommen erst am nächsten Morgen im Schuldkapitel zur Sprache, Kirchenasyl für Verfolgte.
Parteien: alter Konvent (Prior Gottschalk) gegen den Reformabt Sigehard; wer der einen Seite hilft, verliert bei der anderen.
Figuren (erfunden): Bruder Hartwig (alter Mönch, früher Ritter, Mentor), Prior Gottschalk, Schreiber Odalrich (fälscht eine Urkunde), Küster Wigger, Almosner Wolfher, die Klausnerin Berthild, Pförtner, Krankenbruder, Novize Heribert.
Geschichten: Streit der zwei Regeln; Vogtleute gegen Kloster um den Wald; die gefälschte Urkunde; ein geplanter Raub der Reliquie (er scheitert immer, ich kann helfen oder verhindern); Zuflucht und Mentor; die Anzeige gegen einen Novizen.
Aufträge (Auswahl): Kräuter und Beete, Pergament bereiten, verschwundenes Buch, echte und falsche Bettler, Pilgergeleit, verdorbenes Bier (Sabotage), Waldbienen, Wachsdieb, Siegel prüfen, kranker Pilger, Flüchtling verbergen.
E.2 Stadt Königsfurt

Ringmauer mit Toren, begehbarem Wehrgang und Wachen, enge krumme Gassen mit Wäscheleinen, Marktplatz, Werkstätten und Läden (Bäcker, Fleischer, Schmied, Gerber, Weber, Schreiner, Kaufmann), Spital, Badehaus, mehrere Brunnen, viele Menschen mit Tagesablauf, Gerichtsszenen, Hehlerei. Großes Gasthaus mit mehreren Stockwerken, Schankstube, Nebenräumen, Küche, Gästekammern, Essen und Trinken gegen Pfennige, Würfelspiel, mindestens zwölf wechselnde Gäste mit eigenen Anliegen. Große Stadtkirche mit Turm, Messe mit Gemeinde, Glocken.

E.3 Dorf und Dorfkirche

Kleines Wirtshaus (Gerüchte je nach Tageszeit, Schulden, Händel). Kleine, liebevoll ausgestattete romanische Dorfkirche mit Pfarrer (Tagesablauf, Messgewand, Messe am Sonntag, ein bis zwei Aufträge). Wege kurvig, Äcker, Vieh.

E.4 Burg auf dem Burcheldon

Höhenburg mit Vorburg, Wall, Graben, Palisade, Steinteilen und Bergfried; Burgmannen des Klosters (noch kein Burggraf). Wachordnung, Losungswort, Tor nachts zu. Auf der Ordnungsseite: verteidigen, versorgen, Verräter finden. Auf der Räuberseite: auskundschaften, Verräter gewinnen, Versorgung abschneiden, stürmen; Besetzung nur auf Zeit, dann Entsatz und Ächtung.

E.5 Netz zwischen den Orten

Gerüchte wandern mit Verzögerung und Verzerrung (aus dem Kloster verlässlich, aber langsam, aus dem Wirtshaus schnell und schief). Händlerzüge haben Ware und Ziel und können geschützt oder überfallen werden. Sicherheit der Straßen wirkt auf Preise. Kurze verbindende Geschichte, um nach dem Prolog die Orte kennenzulernen: „Der ausbleibende Wachshändler“ (Dorf: Gerücht; Straße: Fährte und umgestürzter Karren; Stadt: ein Hehler bietet Wachs an; Kloster: der verletzte Händler; Entscheidung mit Folgen an allen Orten).

E.6 Klang

Gregorianischer Choral in Kloster und Kirchen, einstimmig, mit Kirchenhall, gedämpft durch Mauern. Nur Aufnahmen, deren Lizenz die Weitergabe erlaubt (siehe A.5), mit Eintrag in LIZENZEN.md.

F Haupthandlung, Figur, Seitenwahl (Kernauftrag)

Teil F ist keine Zugabe. Plane dafür in deinem Zeitplan feste Stunden ein.

F.1 Fünf Spielfiguren zur Wahl

Zu Beginn wähle ich eine von fünf fertig gestalteten männlichen Figuren (verschieden in Gesicht, Haar, Bart, Statur und Farben). Jede hat die volle jetzige Grafikqualität; nichts wird dafür vereinfacht. Ein freier Baukasten ist nicht nötig.

F.2 Prolog: Der Knappe

Ein neues Spiel beginnt mit der Figur als Knappe im Dienst eines passenden Herrn: etwa 15 bis 25 Minuten, spielerisch, mit kleinem Spannungsbogen, führt nebenbei in die Bedienung ein, endet mit der Schwertleite und der Wahl der Ausrüstung. Der Prolog ist überspringbar; dann wähle ich die Ausrüstung direkt.

F.3 Die falsche Anklage

Gleich nach der Schwertleite wird die Figur zu Unrecht angeklagt. Sie wurde hereingelegt, wird verfolgt und geächtet. Der Gegenspieler ist ein naher Verwandter. Bruder Hartwig steht ihr bei und stirbt später durch die Handlung; danach ist sie auf sich gestellt. Die vorhandene Falkenstein-Geschichte bleibt und wird Teil des Wegs, den eigenen Namen reinzuwaschen; passe Anfang, Dialoge und Übergänge daran an. Auch geächtet bleiben alle Orte spielbar: heimlich, verkleidet, im Kirchenasyl oder mit Fürsprechern.

F.4 Seitenwahl
Ein im Spiel sichtbarer Balken von −10 (Räuber) bis +10 (Dorfbewohner, Wachen und Soldaten des Fürsten). Nach der Anklage steht er bei 0. Die Ächtung ist davon getrennt und gilt, bis mein Name rein ist.
Je nach meinem Verhalten wird die eine Seite Stufe für Stufe hilfsbereiter, die andere aggressiver. So werde ich allmählich in eine Richtung gedrängt, kann aber lange schwanken.
Alles baut nach und nach auf ein großes Ereignis zu: die entscheidende Schlacht zwischen den Truppen des Fürsten und den Räubern. Dort muss ich mich endgültig für eine Seite entscheiden. Kündige die Schlacht über viele Aufträge und Gerüchte an; was ich vorher getan habe, wirkt auf Stärke, Verbündete und Verlauf.
Jede Seite hat ein eigenes, ausgearbeitetes Ende; in beiden wird mit dem Gegenspieler abgerechnet.
F.5 Gewalt und Folgen

Jeder erwachsene Mensch und jedes Tier kann getötet, jedes Gebäude zerstört werden, mit schweren Folgen für Ruf, Welt und Menschen (Zeugen, Verfolgung, Trauer, Feindschaft). Feuer kann übergreifen; Bewohner laufen zusammen und löschen mit einer Eimerkette. Unverwundbar sind Kinder, mein Hund, mein Pferd und belegte Personen (Abt Sigehard). Keine blutige Darstellung. Stirbt ein Auftraggeber, darf die Handlung nicht in einer Sackgasse enden: Sorge für andere Wege oder sichtbare Folgen.

F.6 Tod und Festpunkte

Vor jeder Herausforderung (Kampf, Überfall, Einschleichen, Schlacht) setzt das Spiel selbst einen Festpunkt. Sterbe ich, beginne ich dort. Er liegt weit genug davor, dass ich eine andere Strategie wählen oder die Sache ganz lassen kann, aber nicht so weit, dass viel verloren geht.

F.7 Danach, soweit Zeit bleibt

Höhlen mit Klettern, Klettersteige, weitere kleine Funde und Spiele.

Abschlussbericht

Kurz: was umgesetzt und wie geprüft ist, was offen ist (nach A bis F), deine Entscheidungen, was ich auf dem iPad testen soll. Bildraten aus dem Headless-Browser gelten nicht als Nachweis für iPad 

Gebe alles, was du kannst. Mach eine unglaubliche Atmosphäre. Atmosphäre ist sehr, sehr, sehr wichtig. Mit spektakulären Himmeln, coolen Szenen, tollen Atmosphäre, wie gesagt, realistische Tiere, Bilder, Grafik und so weiter und so fort. Also das Auge muss richtig geflasht werden. Du musst mich überzeugen, so gut es überhaupt geht. Streng dich richtig an, leg dich ins Zeug, es geht um alles.