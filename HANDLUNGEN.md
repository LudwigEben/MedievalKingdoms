# Handlungen im Spiel

Zu Rückmeldung 1, Punkt B.6. Grundsatz: Die Figur tritt heran, dreht sich zum Gegenstand, greift auf seine wahre Höhe, und erst die Berührung wirkt. Wer während einer Handlung den Laufknopf neu drückt, bricht sie ab. Im Kampf wirkt alles sofort.

Technik: `js/tun.js` (Abläufe), `js/griff.js` (Anfassen, Pferd, Kahn, Truhen, Türen), `js/arbeit.js` (Werkzeuge, Essen), `js/eimer.js` (Wasser), `js/ruhe.js` (Sitzen, Schlafen), `Halten` in `js/tun.js` (etwas festhalten und dabei beweglich bleiben). Welche Beschriftung welchen Ablauf bekommt, steht in `REIHE` in `js/griff.js`; einzelne Gegenstände können mit `griff` und `hoch` abweichen. Prüfung: `tests/griffe.mjs`.

Spalte „Bild“: ja = Ablauf Bild für Bild angesehen; nein = nur durch Prüflauf abgesichert.

| Handlung | Was man sieht | Dauer | Bild |
|---|---|---|---|
| Wasser schöpfen am Brunnen | Eimer vom Rand nehmen, ans Seil hängen, hinablassen, eintauchen, Zug um Zug heraufholen, vom Seil nehmen | 11 s | ja |
| Eimer tragen | Henkel in der geschlossenen Faust, Eimer hängt frei neben dem Bein, Arm gestreckt, Körper gleicht aus, Wasser schwappt; voll höchstens 2,6 m/s | – | ja |
| Pferd oder Kuh tränken | vor den Kopf treten, Eimer mit beiden Händen anheben, Maul taucht ein, Wasser sinkt, Eimer wird von selbst abgestellt | 12–16 s | ja |
| Laterne bei Nacht | rechte Hand nimmt sie vom Gürtel, übergibt vor dem Bauch an die linke; dort trägt sie die Faust am Ring, sie pendelt mit dem Schritt. Kampf, Reiten und jede zweihändige Arbeit: zurück an den Gürtel | 1,4 s | ja |
| Zügel halten | beide Fäuste schließen sich um die Zügel, auch bei Begleitern | – | ja |
| Eimer am Ufer oder Fass füllen, Feuer löschen | hocken und durchziehen; schwungvoll ausgießen. Bei Brand 1,8-mal so schnell | 2–4 s | ja, außer Fass |
| Aufsitzen, Absitzen | zur linken Seite gehen, Hand an Mähne und Sattel, Fuß in den Bügel, Bein über die Kruppe; umgekehrt beim Absitzen. Ist links kein Platz, dann rechts | 2–5 s | ja |
| In den Kahn steigen, aussteigen | Schritt über den Bordrand, Arme halten Gleichgewicht, Kahn schaukelt | 1–2 s | Einsteigen ja |
| Aufheben, pflücken, nehmen, stehlen, Gefallene durchsuchen | hinknien oder vorbeugen, zugreifen, Gegenstand in der Hand, zum Gürtel | 2–2,5 s | ja |
| Truhe, Lade, Kiste öffnen | von vorn, beide Hände am Deckel, Hände gehen mit; Fund in der Hand | 2–3 s | ja |
| Tür, Läden, Gitter, Schloss | Hand an den Türring, Tür schwingt | 0,6 s | Tür ja |
| Antworten mit dem Körper („[Nicken]“, „[Mit den Schultern zucken]“) | die eigene Figur macht es; Gesprächspartner spielen die Anweisungen in Klammern: nicken, abwinken, zeigen, zählen, sich die Augen wischen, Brot oder Brief reichen, das Messer einstecken und rund 80 weitere Gebärden | 1–4 s | ja |
| Mantel auf den Sattel binden (Vorspann) | beide Hände am Strick, der Mantel liegt über dem Sattel und reitet mit; danach steht man ohne Mantel da | 6 s | ja |
| Klopfen | dreimal mit den Knöcheln | 1,5 s | ja |
| Lesen, ansehen, untersuchen, horchen | herantreten, vorbeugen, bei niedrigen Dingen in die Hocke | 1 s | ja |
| Graben, Erde daraufwerfen | Spaten ansetzen, mit dem Fuß eintreten, ausheben, zur Seite werfen; Loch und Erdhaufen bleiben | 2,5 s je Stich | ja |
| Seile, Stricke, Fesseln durchschneiden | Messer in der Hand, sägende Bewegung | 1,5 s | ja |
| Grund mit der Stange prüfen | Stange in beiden Händen, Einstich, Nachfühlen | 2 s | ja |
| Kerze oder Schale anzünden | brennender Kienspan an den Docht | 2 s | ja |
| Opferstock | Münze aus dem Beutel, in den Schlitz | 1,5 s | ja |
| Glockenseil ziehen | zweimal mit dem Körpergewicht | 3 s | ja |
| Balken stemmen, Schrein anheben, Wagen stemmen | darunterfassen, aus den Knien heben | 1,6 s | ja |
| Steine hinunterwerfen | Stein aufnehmen, ausholen, werfen | 2 s | ja |
| Beten, am Grab stehen | Kopf neigen, Hände falten | 2 s | ja |
| Essen, trinken | Bissen oder Flasche geht zum Mund; die Figur bleibt beweglich | 1,1 s | ja |
| Schmieden an der Werkbank | Hammer und glühendes Werkstück, fünf Schläge mit Funken, nachdem das Fenster zu ist | 3 s | ja |
| Tränke brauen | am Kessel mit der Kelle rühren, am Tisch Kräuter im Mörser zerstoßen | 3 s | ja |
| Übergabe im Gespräch, nach dem letzten Satz und nach dem Handel | auf eine Armlänge herantreten, Griff an den Gürtel, Hände treffen sich, der andere betrachtet das Stück und steckt es ein; Kamera von der Seite, das Gesprächsfenster wartet, Antippen überspringt; wer einen Hammer hält, nimmt die linke Hand | 3 s | ja |
| Brief oder Beweisstück zeigen | beide halten das Blatt, der andere liest, danach steckt der Spieler es wieder ein; auch bei Sitzenden (Graf Wolfram) | 3,7 s | ja |
| Konrad schleift die Waffe | aus der Scheide, übergeben, Blende mit vier Zügen über den Stein, zurück in die Scheide | 8 s | ja |
| Siegel des gefundenen Briefs prüfen | Brief in beiden Händen neigen, bis das Licht streift und die Blasen im Wachs sichtbar werden; den eigenen danebenhalten und dieselbe Stelle zeigen | nach Belieben | ja |
| Codex auf dem Lesepult lesen | Wachstuch und Schnur sind vorher zu sehen; Blatt mit der Hand umlegen, auf Zeilen und Siegel zeigen, einen Abdruck dicht ins Streiflicht holen; danach ist das Pult leer | nach Belieben | ja |
| Falke: vom Reck nehmen, tragen, abwerfen | Hand unter den Fuß, er steigt über; zur Kante, Arm senken, Stoß in den Wind | 7 s | ja |
| Falke aus dem Baum lösen | Stamm hinauf, Riemen abnehmen; oder Pfeil durch den Riemen | 2 s | ja |
| Auf der Lauer liegen | ins Gras hocken, umsehen, langsam vorschieben; hastige Bewegung lässt einen Zweig knacken | beliebig | ja |
| Rohr bohren | Löffelbohrer ansetzen, mit beiden Händen am Quergriff drehen; nach zwei Gängen die Späne herausziehen | 3 s je Gang | ja |
| Stamm zu zweit tragen | jeder nimmt ein Ende auf die Schulter; Gerwig folgt hinten auf festem Abstand | nach Weg | ja |
| Sack auf die Schulter, in den Rumpf kippen | hocken, mit beiden Händen fassen, hochwuchten; höchstens 2,1 m/s; oben über den Rand legen und auslaufen lassen | 2 s, 3 s | ja |
| Schütz aufziehen | in drei Zügen mit beiden Händen, das Brett steigt mit; Wasser und Rad folgen | 3 s | ja |
| Mehl prüfen | bücken, Hand in den Kasten, zum Gesicht heben | 2 s | ja |
| Spiegel drehen, Steinplatte schieben, mit anpacken | mit beiden Armen dagegenstemmen | 2 s | ja |
| Schlamm wegwischen, im Heu wühlen, im Beet arbeiten | wischen oder mit beiden Händen graben, Halme fliegen | 2,5 s | ja |
| Verwundeten oder Gestürzten helfen | in die Hocke, Hand an die Schulter | 2 s | ja |
| Brot auslegen | aus der Tasche nehmen, ablegen; es bleibt liegen | 2 s | ja |
| Haut für Pergament schaben | an den Rahmen treten, rundes Messer rechts, linke Hand spannt die Haut; Zug nach unten, Späne fallen | laufend | ja |
| Am Glockenseil im Fluss ziehen | alle fassen das Seil und lehnen sich im Takt zurück | laufend | ja |
| Unter Wasser: Schlamm wischen, Seil an die Glocke binden | beide Hände an der Glocke | 1,3 s | ja |
| Bienenschwarm fangen, tragen, einschlagen | Korb unter die Traube heben, gegen den Ast stoßen; in beiden Armen tragen; vor dem Stock umdrehen und dreimal schütteln | 3–4 s | ja |
| Nadelprobe | Blick aus den eigenen Augen über den Tisch; die Nadel sitzt zwischen Daumen und Zeigefinger, man rückt vor, setzt sie auf Hand, Unterarm oder Ellenbogen und hört die Antwort; der Befragte zuckt oder zuckt nicht | 3 s | ja |
| Grab aufgraben, Deckel heben | graben in sechs Stufen, der Hügel sinkt, der Sarg kommt hervor; Deckel anheben und zur Seite legen, elf Steine | je Stufe 3 s | ja |
| Vom Siechenstein aus zusehen | auf den Boden setzen, Blick mit dem Finger führen; was man länger ansieht, merkt man sich | laufend | ja |
| Fundstück aus der Nähe ansehen (Band, Stab, Schnur, Striche, Schiene) | die Kamera gleitet zum Gegenstand, die Figur bleibt stehen; Zurücktreten jederzeit | beliebig | ja |
| Mantelbündel vom Absatz nehmen | hingehen, mit beiden Händen fassen, vor den Bauch heben, aufwickeln | 4 s | ja |
| Toten zudecken | in die Hocke, den Mantel über Schultern und Beine legen | Filmszene | ja |
| Stab übergeben | der andere fasst mit der Rechten zu, erst dann lässt man los; der Daumen geht über die Kerben | Filmszene | ja |
| Brief vorlesen | Blick aus den eigenen Augen auf das Blatt; der Finger führt Zeile für Zeile, das Gegenüber antwortet dazwischen; weglassen oder freundlicher sagen ist möglich | laufend | ja |
| Bahre zu zweit tragen | je eine Stange in jeder Hand, 0,9 m/s | Filmszene | ja |
| Pferd losbinden | mit beiden Händen den Knoten lösen | 1,5 s | ja |
| Bären füttern (Brot in der offenen Hand) | im Gras sitzen, Blick aus den eigenen Augen; wer hinsieht, dem bleibt er fern; mit gesenktem Blick kommen erst Tatzen, dann die Nase ins Bild, er nimmt das Brot mit den Lippen | 30–40 s | ja |
| Bären führen | er geht neben einem her, sitzt, wenn man wartet, legt sich, wenn man sich duckt; zu Pferd kommt er nicht mit | laufend | ja |
| Dem Bären Hut und Mantel anziehen | er steht auf und hält still | Filmszene | ja |
| Handtrommel schlagen | linke Hand hält den Rahmen, die rechte schlägt | Filmszene | ja |
| Nasenring aufbiegen | Zange in der Hand; man drückt nur beim Ausatmen, der Ring öffnet sich in drei Schritten sichtbar | 10–15 s | ja |
| Katze streicheln | herantreten, in die Hocke, Hand an den Kopf, zweimal über den Rücken bis zum Schwanz; sie schließt die Augen und schnurrt | 6 s | ja |
| Riegel nach Abbundzeichen aussuchen, zu zweit einsetzen | Zeichen am Pfosten ansehen, sechs Riegel im Gras durchgehen; jeder fasst ein Ende mit beiden Händen, gemeinsam absenken; der falsche steht sichtbar schief und passt nicht | je 5–10 s | ja |
| Gebinde aufrichten | zwei Reihen an zwei Seilen, Zug auf Zuruf; wer zu früh oder zu spät zieht, bringt nichts; ein Seil springt ab und muss gehalten werden | je 20–30 s | ja |
| Holznagel einschlagen | Nagel mit der Linken halten, drei Schläge mit dem Klopfholz, er rückt mit jedem Schlag tiefer | Filmszene | ja |
| Glut schöpfen, tragen, anblasen, ausschütten | hocken, dreimal vom Herd in den Topf greifen, mit beiden Händen heben; Laufen und Regen kühlen aus; zum Blasen den Topf vor den Mund heben | 7 s, dann laufend | ja |
| Türen am versetzten Haus | Blatt schwingt um die Angel, geschlossen versperrt es den Weg | 0,6 s | ja |
| Schachfigur ziehen | eigene Hand greift die Figur, hebt sie, Ringe zeigen die erlaubten Felder, absetzen mit leisem Klacken; eine geschlagene Figur wird erst vom Brett genommen und an den Rand gestellt; der Gegner zieht ebenso mit der Hand | je 1–2 s | ja |
| Turm auf dem Steg versetzen (Adelind, Meinhard) | sie kommen morgens und abends zu Fuß, greifen den Turm und stellen ihn ein Feld weiter | 6 s | ja |
| Stopfen aus dem Krug ziehen | linke Hand hält den Krug, die rechte zieht mit zweimaligem Rütteln, dreht ihn um und stellt ihn auf das Bord | 7 s | ja |
| Kastanie gegen König tauschen | Kastanie vom Brett nehmen, König auf ihren Platz stellen | 5 s | ja |
| Am Leinen schwimmen | Leinen umbinden, Adelind hält das andere Ende mit beiden Händen; es hängt durch, spannt sich nach gut zehn Metern und hält; die Strömung trägt ab, wer gerade hinüber will, treibt hinter den Pfosten | laufend | ja |
| Talgglocke abdrehen | die Form dreht sich auf der Spindel, die eigene Hand führt das Eisen von vorn heran; Späne fallen, die Form wird sichtbar schlanker, bis sie an der Rippe anliegt | 40–60 s | ja |
| Wachsbuchstaben setzen | Spruch wählen oder selbst schreiben; Buchstabe für Buchstabe wird an die Schulter der Form gedrückt | 10–20 s | ja |
| Grube füllen und ausgraben | mit der Schaufel in den Erdhaufen stechen, heben, in die Grube werfen; die Erde steigt Schicht um Schicht, Bretter kommen dazu; am Morgen umgekehrt | je Schicht 6 s | ja |
| Zinn abwiegen | Barren vom Tisch nehmen, auf die Schale legen; der Balken neigt sich nach dem Gewicht, schwingt und kommt zur Ruhe | 20–60 s | ja |
| Balg drücken | zwei Hände, zwei Bälge im Wechsel; die Flamme wächst und wechselt die Farbe, zu hastig bringt wenig Luft | je 20–30 s | ja |
| Gaben in den Ofen werfen | Gabe annehmen, zum Ofen gehen, über den Rand werfen; Funken steigen auf | 5 s | ja |
| An der Mündung liegen, Hand heben und senken | man liegt neben der Mündung auf der Erde; gehobene Hand: der Zapfen schließt, das Metall steht; gesenkte Hand: es läuft weiter | 40–60 s | ja |
| Mantel zerschlagen | mit dem Hammer von oben nach unten; Schale für Schale bricht ab und bleibt in Stücken liegen | 6 s | ja |
| Glocke läuten | am Seil ziehen, sie schwingt mit Verzögerung aus | 2 s | ja |
| In der Asche graben | hinknien, mit beiden Händen die Asche zur Seite schieben, bis etwas zum Vorschein kommt | 5 s | ja |
| Eisen prüfen | Finger in die Wasserschale, Tropfen auf das Eisen: er tanzt, dampft oder bleibt liegen, je nach Hitze; Wachs läuft auseinander oder bleibt stumpf; die Hand darüber spürt die Wärme. Die Farbe des Eisens folgt der Temperatur | je 2 s | ja |
| Eisen neun Schritte tragen | die eigene Hand schließt sich darum, jeder Schritt wird einzeln gesetzt; ist es noch zu heiß, wird das Bild rot, die Hand zittert und geht schließlich von selbst auf | 8–15 s | ja |
| Verbundene Hand | Leinenwickel mit Siegel, drei Tage sichtbar; Schläge sind schwächer, Schwimmen und Kämpfen schaden der Wunde, Honig hilft | drei Spieltage oder auf der Bank | ja |
| Stein aus der Klaue lösen | der Schafsfuß liegt in der linken Hand, das Messer in der rechten; langsames Wiegen lockert den Stein, hastiges lässt das Schaf zucken | 15–40 s | ja |
| Sich einem scheuen Tier nähern | gehen, solange es kaut, stehen, wenn es aufhört; von hinten tritt es aus, vor Laufschritt weicht es | 20–60 s | ja |
| In die Nüstern atmen | flache Hand unter das Maul, Finger halten und rechtzeitig loslassen; zu viel Luft, und es spuckt | 10–25 s | ja |
| Zeltplane losbinden | beide Hände an den Knoten; Stange und Stoffbahnen fallen und bleiben liegen, der falsche Knoten hält | je 4 s | ja |
| Wunde waschen | Eimer am Ufer füllen, abstellen, Lappen dreimal eintauchen und auswaschen | 12 s | ja |
| Kamel knien lassen, aufsitzen, absitzen | auf „ch, ch, ch“ knickt es vorn, dann hinten ein; beim Aufstehen kommt es hinten zuerst hoch, man lehnt sich zurück und dann vor, sonst fällt man ins Gras | 4–8 s | ja |
| Holznagel spalten und schnitzen | Eisen ansetzen, mit dem Schlegel treiben, bis die Eiche aufgeht; dann Bahn für Bahn mit dem Messer zur Spitze | 1–2 min | ja |
| Loch bohren, Nagel einschlagen | Bohrer im Kreis drehen, Späne fallen; der Ton des Nagels wird mit jedem Schlag heller, bis er sitzt; ein Schlag zu viel reißt das Holz | 30–60 s je Nagel | ja |
| Bohrer, Schlegel und Messer greifen | Finger schließen sich um den Stiel, das Handgelenk dreht mit; der Holznagel wird zwischen Daumen und Zeigefinger gehalten | laufend | ja |
| Pfosten abklopfen | dreimal mit der Hand; gutes Holz klingt hell, faules dumpf, Mehl rieselt heraus; Kreis und Kreuz aus Rötel bleiben am Holz | 2 s je Stelle | ja |
| Durch ein Astloch sehen | ein Auge an das Loch; mit dem Finger verschiebt man den Blick | 40 s | ja |
| Holm einer Schranke aufheben, tragen, einlegen, annageln | bücken, vor dem Bauch tragen, in die Lücke legen, vier Schläge; Reiter weichen nicht aus | 30–90 s | ja |
| Einen Pfosten im Sturm halten | Finger halten heißt drücken; das Holz neigt sich und knarrt, lässt man zu lange los, kommt es | 50 s | ja |
| Unter Trümmern graben | Brett um Brett anheben und zur Seite legen | 1,5 s je Brett | ja |
| Strebe setzen und wegnehmen | Balken an den Pfosten stellen, den letzten Nagel selbst setzen; steht sie auf der falschen Seite, fällt der Schuppen im Sturm | 1 min | ja |
| Kalb zur Welt bringen | Strick über beide Fesseln, mit der Wehe ziehen, in der Pause nachlassen; Maul auswischen, Halm in die Nase, mit Stroh abreiben | 2–4 min | ja |
| Schaf umdrehen | in die Wolle greifen, aufschaukeln, über den Rücken rollen, stützen, bis die Beine tragen; zu früh losgelassen fällt es | 20–40 s | ja |
| Grenzstein wälzen | zu zweit in die Knie gehen, unter die Kante fassen, kippen, Stück für Stück bis in die Grube; dann aufrichten, gerade halten, Erde feststampfen | 1–2 min | ja |
| Futter auslegen | hocken, ein Stück aus dem Beutel vor sich ins Gras legen | 2 s | ja |
| Stein springen lassen | Kiesel aufheben, in der Hand prüfen, aus der Hüfte werfen; Tempo, Winkel und Form entscheiden, wie oft er springt | 10 s je Wurf | ja |
| Ochsenkarren führen | auf den Bock steigen, Stecken in die Hand; die Ochsen gehen im Schritt und reagieren träge, über Steine rüttelt es, der Schläfer kippt zur Seite | 3–5 min | ja |
| Ochsen rückwärts schieben | beide Hände an die Köpfe, stemmen; der Karren rollt zurück und schwenkt, wer schief schiebt, bleibt am Geländer hängen | 20–40 s | ja |
| Topf vom Dachs ziehen | knien, den Rand mit beiden Händen fassen; halten, wenn er sich stemmt, locker lassen, wenn er schüttelt, an den Ohren drehen | 20–60 s | ja |
| Mühlestein legen, schieben, schlagen | die eigene Hand nimmt den Kiesel, setzt ihn ab, es klackt; geschlagene Steine liegen neben dem Brett; der Gegner zieht ebenso | je 1 s | ja |
| Rufen wie der Kuckuck | hinter dem Stamm die hohlen Hände vor den Mund, jeder Fingertipp ein Ruf; der Alte auf der Bank zählt mit | 10–40 s | ja |
| Als Vogelscheuche stehen | Hut, Stange über den Schultern, stillhalten; die Krähen kommen auf fünf Schritte, ein Zucken zur rechten Zeit vertreibt alle, ständiges Zucken lockt sie an | 40–90 s | ja |
| Nicken oder stillhalten | der Bauer übt drei Sätze und fragt nach jedem; der genickte Satz wird am nächsten Tag gesagt | 5 s je Satz | ja |
| Feuer schlagen | Stahl auf Feuerstein, Funken nur zwischen zwei Böen; Zunder ins Heu, blasen und Luft holen, dann dünnes, mittleres, dickes Holz | 25–60 s | ja |
| Einen Mann aus dem Fels ziehen | auf einem Knie über dem Spalt, an den Handgelenken; es geht nur, solange er redet und dabei ausatmet: etwas fragen, ziehen, beim Einatmen nachlassen | 30–70 s | ja |
| Eine Tür einhängen | zu zweit, man selbst von innen: mit dem Finger verschieben, absetzen; zwei Ösen müssen über zwei Kloben (Spiel knapp 2 cm), oft sitzt erst nur die untere; die Arme ermüden nach etwa 25 s, dann kurz abstellen | 20–80 s | ja |
| An eine Tür klopfen und warten | drei Schläge, Antwort durch die Bretter, erst dann geht sie auf; Tür schwingt in den Raum, das Hindernis verschwindet nur, solange sie offen steht | 5 s | ja |
| Eine Fußspur im Schlamm lesen | in die Hocke, mit dem Finger an der Spur entlang (Abdrücke 22 cm, Schritt 50 cm, wirklich eingetieft); einzelne Abdrücke antippen, den Wechsel von einer zu zwei Fersen selbst finden | 20–90 s | ja |
| In die hohle Weide sehen | davortreten, hineinsehen; die Frau darin beißt sichtbar von ihrem Apfel ab | 2 s | ja |
| Sich unter einem Balken bücken | Oberkörper und Knie, je nach Abstand zum Balken; beim niedrigen Balken von selbst | 1–2 s | ja |
| Einen Arm Brennholz holen | bücken, sechs Scheite auf beide Unterarme, damit gehen; mit Holz im Arm kommt man nur nach dem Klopfen herein | 10–20 s | ja |
| Bäumchen setzen und angießen | drei Stiche mit dem Spaten, das Bäumchen aufheben und einsetzen; vorbeugen, den Eimer langsam kippen, das Wasser läuft an den Fuß, die Erde wird dunkel; welke Blätter stehen erst am nächsten Tag wieder | 1–2 min | ja |
| Den Jungen vom Weg reißen | hinlaufen, unter die Arme greifen, zurückreißen; tut man es nicht, rollt er sich selbst weg | 2 s | ja |
| Den Stier führen | Tammo legt ihm die Hand auf die Stirn, geht voraus, der Stier folgt mit gesenktem Kopf; Flügel zuziehen, Riegel aus dem Gras heben, einlegen | 1 min | ja |
| Riegel heben als Sechsjähriger | beide Hände darunter; er rutscht zweimal zurück, dann über den Haken, dann fällt er ins Gras; das Tor mit dem ganzen Körper aufziehen | 12 s | ja |
| Mit den Händen reden | jedes der 36 Zeichen hat Ort, Handform und Bewegung; Spieler und Gegenüber machen sie sichtbar, auch die Mönche beim Schweigen | 1 s je Zeichen | ja |
| Kuh am Strick führen | Strick aus der Hand des Meiers nehmen; das Seil hängt durch oder spannt sich; sie folgt mit eigenem Tempo, frisst unterwegs, scheut vor der dunklen Pforte, bis man vorangeht, und zieht zurück, wenn der Junge ruft; die linke Hand fasst dann nach. Lässt man los, bleibt der Strick liegen | 2–3 min | ja |
| Kuh anbinden, losbinden | an den Pfahl treten, Strick durch den Ring, zwei Schläge, festziehen; umgekehrt beim Lösen. Auf dem Heimweg geht sie voraus | 3 s | ja |
| Kerze flach über ein Blatt führen | eigene Hand mit dem Kerzenstummel, das Licht streift und zeigt Eingedrücktes und Geschabtes; Schatten und Glanz wandern mit | frei | ja |
| Umblättern | die linke Hand nimmt den Rand und legt das Blatt um, darunter liegt das nächste | 1,3 s | ja |
| Schaben | Klinge flach über jeden Buchstaben ziehen, die Tinte wird stufenweise blasser, Fasern stellen sich auf, Späne wegblasen; ein Rest bleibt immer | 30–60 s | ja |
| Mit der Feder schreiben | eintauchen, abstreifen, jeden Zug nachziehen; die Tinte glänzt erst und trocknet dann, ein leerer Kiel schreibt blass. Die eigenen Züge bleiben im Buch stehen | 30–90 s | ja |
| Neben jemandem auf der Bank sitzen | hingehen, umdrehen, setzen; erst dann beginnt das Gespräch. Wicbert zählt dabei Kerzen von einem Haufen auf den anderen | 2 s | ja |
| Bier zapfen | Krug mit der einen Hand halten, mit der anderen den Hahn drehen; am schrägen Rand läuft es ruhig, senkrecht schäumt es, zu voll läuft es über den Rand auf den Boden | 6–12 s | ja |
| Ein Fass anstechen | Hahn ins Spundloch, drei Schläge mit dem Schlegel; zwischen den Schlägen spritzt es, und wer zögert, wird nass | 3–8 s | ja |
| Krüge tragen und hinstellen | einer rechts, einer links, höchstens zwei, langsamer Schritt; beim Rennen schwappt es; hinstellen, der Gast fasst den Henkel, trinkt, stellt ab | 2 s je Krug | ja |
| Wasser aus dem Kessel schöpfen | in die Hocke, Krug eintauchen, kippen, dampfend hochheben | 2,5 s | ja |
| Eine Kerbe schneiden | beide Holzhälften in der linken Hand aneinander, Messer in der rechten, drei Züge quer darüber | 2 s | ja |
| Handkarren ziehen | zwischen die Holme treten, anheben; er läuft nach, schwenkt träge, jedes Rad dreht seinen eigenen Weg; Steine heben ihn an, Pflaster rüttelt, Gras kaum; Tempo höchstens 1,9 m/s | 2–4 min | ja |
| Kerben zählen | der Daumen fährt den Stock entlang, jede zehnte Kerbe ist länger, jede hundertste gekreuzt | frei | ja |
| Ohren zuhalten | beide Hände an den Kopf der Schlafenden, solange gerufen wird, und wieder weg, wenn der Rufer Luft holt | 20 s | ja |
| Stillhalten für ein Bild | stehen bleiben, bis der Maler fertig ist; wer einen Schritt macht, bekommt im Bild eine zweite Nase | 9 s | ja |
| Auf die Leiter und aufs Gerüst steigen | Hand über Hand, Fuß über Fuß auf die nächste Sprosse, oben über den Rand auf die Bohle | 6 s | ja |
| Einen Eimer am Seil hochziehen | mit dem Finger ziehen, umgreifen; beim Loslassen rutscht er ein Stück, die Last pendelt | 15–25 s | ja |
| Schlagschnur | die Schnur von der Wand wegziehen und loslassen; Rötel stäubt, der Strich bleibt stehen | 5 s | ja |
| Putz glätten | mit dem Reibebrett in Bögen über die raue Fläche; wo man war, ist sie glatt, die Ecken muss man suchen | 30–60 s | ja |
| Auf nassen Putz malen | Pinsel in die Muschel tauchen, malen, Farbe wechseln, abwaschen; der Putz trocknet nach zweieinhalb bis dreieinhalb Minuten und nimmt dann nichts mehr an. Das Gemalte bleibt für immer an der Kirchenwand | 1–3,5 min | ja |
| Ein Kind messen | Brett an der Latte herunterschieben, bis es das Haar berührt; Fersen herunter; Kerbe schneiden | 10–20 s je Messung | ja |
| An der Winde kurbeln | mit dem Finger im Kreis; beide Hände am Griff, der Oberkörper geht mit; voller Eimer schwerer als leerer; Seil wickelt sich auf, Eimer pendelt; Irmhart kurbelt gegenüber, kippt den Eimer an der Rutsche aus | gut 20 s je Eimer | ja |
| Einen Menschen am Seil heraufziehen | vier Rucke am Seil, zu zweit kurbeln, Fäuste und Gesicht tauchen aus dem Schacht auf | 7 s | ja |
| Eine Kerze in den Schacht lassen | Schnur durch die Hände laufen lassen, das Licht wandert an den Bohlen hinab; wo die Luft schlecht ist, wird die Flamme klein und blau und erlischt | 10–20 s | ja |
| Mit dem Leintuch Luft wechseln | Tuch am Seil hochreißen und fallen lassen, es bläht sich, Staub steigt; vierzehn Züge genügen | 20–30 s | ja |
| In den Schacht hinabfahren | Fuß in der Schlinge, Hände am Seil, Laterne am Arm; Lehm, Sand, Kies und Ton ziehen vorbei | 15 s | ja |
| Jemanden freigraben | mit beiden Händen im Ton, Lockeres rutscht nach; Mulde und Haufen bleiben, wo man gräbt | 30–60 s | ja |
| Ein Brett halten und abstützen | Hände flach dagegen, es drückt zurück; danach klemmt ein Hackenstiel quer | 3–5 s | ja |
| Am Seil Zeichen geben | jeder Zug zählt, oben wird genau das getan, was er heißt | 5 s | ja |
| Im steigenden Wasser warten | das Wasser steigt an Hüfte und Brust, oben zwei Köpfe im Licht | 1–2 min | ja |
| Ein Seil mit den Armen messen | Arme ausbreiten, nachgreifen, weitergehen; fünf-, sechs- oder siebenmal, je nachdem, wer misst | 6–8 s | ja |
| Wolfsspur, Mulde, zertretene Stelle ansehen (Grubenhof) | hinknien, vorbeugen; die Abdrücke, die gekratzte Mulde und die Wolle liegen wirklich dort | 2–3 s | ja |
| Lappenschnur um den Pferch ziehen | loses Ende aufnehmen, 66 m von Pflock zu Pflock tragen, die Schnur hängt hinter einem durch, an jedem Pflock knoten; danach wehen 131 Lappen | 3–4 s je Knoten, 1–2 min im Ganzen | ja |
| Nachts an der Schnur rucken | Hände am Ende der Schnur, der Ruck läuft als Welle mit 15 m/s weiter; der Wolf springt erst zurück, wenn sie bei ihm ist | bis 4 s Laufzeit | ja |
| Kräuterbündel aufhängen (Walburgas Stange) | Bund aus dem Arm an die Stange heben, in die Lücke hängen; Nachbarbündel schwingen mit, das Bündel bleibt dort | 1,5 s je Bund | ja |
| Ein Bündel anfassen | näher treten, mit dem Finger über das Blatt streichen; Rand und Fläche unterscheiden sich sichtbar | 2–3 s | ja |
| Blätter blind ertasten | Augen zu, der Finger macht nur sichtbar, was er berührt, dann verblasst es | 5–15 s je Blatt | ja |
| Eisen in der Glut erhitzen (Konrads Schmiede) | Konrad hält es mit der Zange, die Farbe steigt von Dunkelrot über Orange zu Gelb; zu lange gewartet, sprüht es | 5–10 s | ja |
| Mit dem Zuschlaghammer schlagen | halten hebt ihn über die Schulter, loslassen lässt ihn fallen; das Eisen wird an der getroffenen Stelle dünner, breiter und länger, Funken, der Hammer prallt zurück | 0,7 s Ausholen, 0,25 s Fall | ja |
| Eisen spalten und rollen | auf dem Abschrot, dann am Horn; jeder leichte Schlag öffnet oder biegt es ein Stück weiter | 5–8 Schläge | ja |
| Pfefferkästchen aufheben (Verlorene Fracht) | bücken, aufnehmen, einstecken; 26 × 15 × 17 cm, gut drei Pfund. Vorher waren es große Kisten, die niemand hätte einstecken können | 2 s | ja |
| Laterne einhängen (Konrad) | beide Hände heben sie in die Rolle, dann erst brennt sie | 2 s | ja |
| Bettler eine Münze geben | aus dem Beutel in die Hand | 1,5 s | wie Opferstock |
| Feuer legen | Fackel fliegt sich überschlagend zum Dach | 0,8 s | ja |
| Hinsetzen, aufstehen | vor den Sitz treten, umdrehen, Oberkörper vor, senken; umgekehrt beim Aufstehen | 2 s | ja |
| Schlafen | ans Bett gehen, auf die Kante setzen, umlegen, zudecken; morgens über die Kante wieder auf die Füße | 5 s, morgens 3 s | ja |
| Klettern, schwimmen, tauchen, Schlitten, Eislauf, Hund kraulen, Pferd füttern | eigene Abläufe aus früheren Aufträgen | – | ja, damals |
| Handeln, Gespräche, Würfeln, Warten | Fenster oder Zeitsprung, kein Griff | – | – |

## Noch offen

- Käufe zeigen die Übergabe erst, wenn das Handelsfenster zu ist: Geldbeutel und das zuletzt gehandelte Stück wechseln dann sichtbar die Hand. Bei mehreren Käufen steht dieses eine Stück für alle.
