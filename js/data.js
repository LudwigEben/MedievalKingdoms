// Spieldaten: Gegenstände, Fertigkeiten, Rezepte, Gegner, Händler
export const ITEMS = {
  dolch: { n: 'Dolch', t: 'waffe', dmg: 9, spd: 1.2, reach: 1.45, st: 9, p: 18, look: 'dolch', d: 'Kurze Klinge. Schnell, aber geringe Reichweite.' },
  schwert: { n: 'Ritterschwert', t: 'waffe', dmg: 15, spd: 1, reach: 2, st: 13, p: 70, look: 'schwert', d: 'Ausgewogene Waffe mit guter Reichweite.' },
  axt: { n: 'Streitaxt', t: 'waffe', dmg: 18, spd: .9, reach: 1.65, st: 16, p: 95, look: 'axt', d: 'Schwerer Hieb, kurzer Stiel.' },
  kolben: { n: 'Streitkolben', t: 'waffe', dmg: 20, spd: .86, reach: 1.6, st: 17, p: 140, look: 'kolben', wucht: 1, d: 'Bringt gerüstete Gegner aus dem Gleichgewicht.' },
  hammer: { n: 'Langaxt', t: 'waffe', dmg: 25, spd: .76, reach: 1.75, st: 21, p: 210, look: 'langaxt', wucht: 1, d: 'Breites Blatt an langem Eschenstiel. Langsam und verheerend.' },
  klinge: { n: 'Falkensteiner Klinge', t: 'waffe', dmg: 27, spd: 1.06, reach: 2.1, st: 13, p: 420, look: 'klinge', d: 'Meisterarbeit aus der alten Burgschmiede.' },
  bogen: { n: 'Jagdbogen', t: 'fern', dmg: 24, p: 60, look: 'bogen', d: 'Taste halten zum Spannen, loslassen zum Schießen.' },
  langbogen: { n: 'Eibenbogen', t: 'fern', dmg: 36, p: 190, look: 'jagdbogen', d: 'Aus Eibe gearbeitet. Durchschlägt auf kurze Entfernung Leder.' },
  pfeil: { n: 'Pfeil', t: 'stoff', p: 1, d: 'Munition für den Bogen.' },
  rund: { n: 'Rundschild', t: 'schild', def: 45, p: 40, look: 'rund', d: 'Einfacher Holzschild mit Eisenbuckel.' },
  wappen: { n: 'Wappenschild', t: 'schild', def: 60, p: 110, look: 'wappen', d: 'Mit Leder bezogen, leicht gewölbt.' },
  falke: { n: 'Schild von Falkenstein', t: 'schild', def: 75, p: 260, look: 'falke', d: 'Trägt den goldenen Falken des Grafen.' },
  reise: { n: 'Reisekleidung', t: 'ruest', def: 2, p: 6, look: { outfit: 'ranger', tex: 'a' }, d: 'Fester Stoff, wettertauglich.' },
  kittel: { n: 'Knappenkleid', t: 'ruest', def: 1, p: 2, look: { outfit: 'peasant', tex: 'a', gugel: '#5a5230' }, d: 'Einmal geflickt, dreimal gewaschen. Riecht nach Stall.' }, ritter: { n: 'Waffenrock von der Aue', t: 'ruest', def: 7, p: 90, look: { outfit: 'guard', tex: 'c', surcoat: '#2c4a63' }, d: 'Gefüttert, fest genäht, in Euren Farben. Volkmar hat ihn bezahlt.' }, pilgermantel: { n: 'Pilgermantel', t: 'verkl', verkl: 'pilger', p: 12, d: 'Grobes Tuch, tiefe Kapuze, Muschel am Kragen. Wer darin langsam geht, wird selten angesehen. Bei Kampf oder Rennen fällt die Verkleidung auf.' }, leder: { n: 'Lederwams', t: 'ruest', def: 8, p: 65, look: { outfit: 'ranger', tex: 'c', pauldron: 1 }, d: 'Gehärtetes Leder mit Schulterstück.' },
  kette: { n: 'Kettenhemd', t: 'ruest', def: 16, p: 190, look: { outfit: 'guard', tex: 'c', mail: 1 }, d: 'Vernietete Ringe über gepolstertem Unterkleid.' },
  waffenrock: { n: 'Kettenhemd mit Waffenrock', t: 'ruest', def: 23, p: 380, look: { outfit: 'guard', tex: 'c', mail: 1, surcoat: '#232c3c', pauldron: 1 }, d: 'Langes Kettenhemd, darüber Tuch, auf den Schultern gehärtetes Leder.' },
  kreuzrock: { n: 'Weißer Waffenrock mit Kreuz', t: 'ruest', def: 23, p: 380, look: { outfit: 'guard', tex: 'c', mail: 1, surcoat: '#d9d4c6', kreuz: '#14120f', cloak: '#d9d4c6', pauldron: 1 }, d: 'Schwarzes Kreuz auf weißem Tuch, dazu ein weißer Mantel. Darunter ein langes Kettenhemd.' },
  pech: { n: 'Pechfackel', t: 'fackel', p: 7, d: 'Brennt eine gute Minute, auch im Regen. Man kann damit im Dunkeln gehen. Man kann damit auch etwas anderes tun.' },
  kapuze: { n: 'Kapuze', t: 'helm', def: 1, p: 10, look: { hood: 1 }, d: 'Schützt vor Regen und Blicken.' },
  nasal: { n: 'Nasalhelm', t: 'helm', def: 5, p: 60, look: { helmet: 'nasal' }, d: 'Eisenhelm mit Nasenschutz.' },
  eisenhut: { n: 'Eisenhut', t: 'helm', def: 7, p: 95, look: { helmet: 'eisenhut' }, d: 'Breite Krempe gegen Hiebe von oben.' },
  topf: { n: 'Helm mit Gesichtsblech', t: 'helm', def: 11, p: 220, look: { helmet: 'topf' }, d: 'Oben flach, vorn ein genietetes Gesichtsblech. Das Neueste vom Rhein.' },
  brot: { n: 'Brot', t: 'nahrung', hp: 14, p: 3, d: 'Stellt 14 Leben her.' }, apfel: { n: 'Apfel', t: 'nahrung', hp: 7, p: 1, d: 'Stellt 7 Leben her.' }, braten: { n: 'Wildbraten', t: 'nahrung', hp: 32, p: 9, d: 'Stellt 32 Leben her.' }, met: { n: 'Met', t: 'nahrung', st: 40, hp: 4, p: 4, d: 'Stellt 40 Ausdauer und 4 Leben her.' },
  heil: { n: 'Kräutertrank', t: 'trank', hp: 55, p: 22, d: 'Stellt 55 Leben her.' }, heil2: { n: 'Starker Kräutertrank', t: 'trank', hp: 130, p: 55, d: 'Stellt 130 Leben her.' }, ausdauer: { n: 'Stärkungstrank', t: 'trank', st: 100, buff: 'ausdauer', p: 20, d: 'Füllt die Ausdauer und beschleunigt ihre Erholung für 60 Sekunden.' }, kraft: { n: 'Würzwein', t: 'trank', buff: 'kraft', p: 34, d: 'Erhöht den Waffenschaden für 60 Sekunden um ein Viertel.' },
  kraut: { n: 'Heilkraut', t: 'stoff', p: 4, d: 'Zutat für Kräutertränke.' }, pilz: { n: 'Steinpilz', t: 'stoff', p: 5, d: 'Zutat für stärkende Tränke.' }, fell: { n: 'Wolfsfell', t: 'stoff', p: 12, d: 'Lässt sich zu Leder verarbeiten.' }, eisen: { n: 'Eisenbarren', t: 'stoff', p: 14, d: 'Zum Schmieden und Ausbessern.' }, kohle: { n: 'Holzkohle', t: 'stoff', p: 4, d: 'Brennstoff für die Esse.' }, dietrich: { n: 'Dietrich', t: 'stoff', p: 8, d: 'Öffnet einfache Schlösser.' },
  karte1: { n: 'Fettige Schatzkarte', t: 'quest', karte: [118, -36], v: '„Wo der Burgweg den Pfad nach St. Wendelin verlässt, geh zwanzig Schritt gen Morgen. Hart am Weg.“', d: 'Mit Kohle auf Leder gezeichnet. Ein Kreuz bezeichnet die Stelle.' },
  karte2: { n: 'Zerknitterte Schatzkarte', t: 'quest', karte: [-6, 166], v: '„Südlich vom Hof am Bach, dort, wo das Wasser sich krümmt.“', d: 'Jemand hat sie offenbar mehrmals verspielt.' },
  karte3: { n: 'Schatzkarte der Äbte', t: 'quest', karte: [-203, -72], v: '„Hinter dem Kreis der Steine liegt, was wir vor den Reitern verbargen.“', d: 'Feine Klosterschrift auf Pergament.' },
  grafenbogen: { n: 'Bogen des alten Grafen', t: 'fern', dmg: 46, p: 420, look: 'jagdbogen', d: 'Aus dunkler Eibe, mit Silberdraht gewickelt.' },
  sax: { n: 'Sax der Vorväter', t: 'waffe', dmg: 21, spd: 1.28, reach: 1.6, st: 8, p: 300, look: 'dolch', d: 'Eine sehr alte Klinge. Leicht, schnell und erstaunlich scharf.' },
  pokal: { n: 'Goldpokal', t: 'stoff', p: 190, d: 'Für jeden Krämer ein kleines Vermögen wert.' }, abtring: { n: 'Ring des Abtes', t: 'stoff', p: 130, d: 'Ein Amethyst in schwerem Gold.' },
  rabe: { n: 'Rüstung des schwarzen Reiters', t: 'ruest', def: 27, p: 480, look: { outfit: 'guard', tex: 'b', mail: 1, surcoat: '#0c0c10', skirt: '#0c0c10', cloak: '#070709', pauldron: 1 }, d: 'Geschwärztes Kettengeflecht unter dunklem Tuch.' }, falkenmantel: { n: 'Falkenmantel', t: 'ruest', def: 24, p: 500, look: { outfit: 'ranger', tex: 'c', pauldron: 1, cloak: '#4a3a22' }, d: 'Mit zwölf Falkenfedern besetzt. Leicht wie der Wind.' },
  jagdhorn: { n: 'Ulrichs Jagdhorn', t: 'quest', d: '„Wenn die Stunde kommt, höre ich es.“' },
  brandbrief: { n: 'Befehl zum Brand', t: 'quest', d: '„Verbrennt Lindenau, ehe der Bote des Grafen zu Kunz gelangt.“ Die Unterschrift ist abgerissen.' },
  gruftschl: { n: 'Schlüssel der Gruft', t: 'quest', d: 'Öffnet das Gitter zur Altarkammer unter St. Wendelin.' }, reliquie: { n: 'Reliquiar des heiligen Wendelin', t: 'quest', d: 'Vergoldeter Schrein aus der Gruft der Äbte.' },
  brief: { n: 'Brief mit falschem Siegel', t: 'quest', d: 'Ein Geleitbefehl, gesiegelt im Namen des Grafen. Das Wachs zeigt feine Gussfehler.' }, codex: { n: 'Codex von St. Wendelin', t: 'quest', d: 'Verzeichnet alle Siegel der Grafschaft.' }, ring: { n: 'Siegelring von Falkenstein', t: 'quest', d: 'Das echte Siegel des Grafen. Es lag bei Kunz von Rabenstein.' }, schuld: { n: 'Schuldschein Dietmars', t: 'quest', d: 'Kastellan Dietmar schuldet Kunz von Rabenstein 600 Pfennige.' }, werkzeug: { n: 'Konrads Schmiedehammer', t: 'quest', d: 'Alter Hammer mit eingeschlagenem K.' }, fracht: { n: 'Pfefferkästchen', t: 'quest', d: 'Verschnürt und versiegelt. Es gehört dem Krämer Lorenz und wiegt gut drei Pfund. Pfeffer kommt von weit her, und so kostet er auch.' }, zeche: { n: 'Gunthers Zeche', t: 'quest', d: '25 Pfennige für die Wirtin Adelheid.' }
};
export const TYPES = { waffe: 'Waffen', fern: 'Bögen', schild: 'Schilde', ruest: 'Rüstung', helm: 'Helme', trank: 'Tränke', nahrung: 'Nahrung', stoff: 'Material', verkl: 'Verkleidung', quest: 'Aufgaben' };
export const SKILLS = {
  kraft: { n: 'Kraft', d: '+8 % Waffenschaden je Rang' }, ausdauer: { n: 'Ausdauer', d: '+12 Ausdauer und schnellere Erholung je Rang' }, zaeh: { n: 'Zähigkeit', d: '+14 Leben und +2 Schutz je Rang' }, bogen: { n: 'Schießkunst', d: '+10 % Bogenschaden und schnelleres Spannen je Rang' }, rede: { n: 'Redekunst', d: 'Bessere Preise und neue Gesprächswege' }, handwerk: { n: 'Handwerk', d: 'Schaltet Rezepte frei und spart Material' }
};
export const RECIPES = [
  { id: 'schaerfen', at: 'werkbank', n: 'Waffe schärfen', d: 'Ausgerüstete Waffe: +3 Schaden (höchstens dreimal)', need: { eisen: 1, kohle: 1 }, r: 0, up: 'w' },
  { id: 'verstaerken', at: 'werkbank', n: 'Rüstung verstärken', d: 'Getragene Rüstung: +3 Schutz (höchstens dreimal)', need: { eisen: 2, fell: 1 }, r: 1, up: 'body' },
  { id: 'wams', at: 'werkbank', n: 'Lederwams', d: 'Aus Fellen gefertigt', need: { fell: 3, kohle: 1 }, r: 0, out: ['leder', 1] },
  { id: 'dietrich', at: 'werkbank', n: 'Drei Dietriche', d: 'Für verschlossene Truhen', need: { eisen: 1 }, r: 0, out: ['dietrich', 3] },
  { id: 'pfeile', at: 'werkbank', n: 'Zwölf Pfeile', d: 'Schäfte mit Eisenspitzen', need: { eisen: 1, kohle: 1 }, r: 0, out: ['pfeil', 12] },
  { id: 'pech', at: 'werkbank', n: 'Zwei Pechfackeln', d: 'Holz, Fett und Kohlenstaub', need: { kohle: 1, fell: 1 }, r: 0, out: ['pech', 2] },
  { id: 'nasal', at: 'werkbank', n: 'Nasalhelm', d: 'Getriebenes Eisen', need: { eisen: 3, kohle: 2 }, r: 2, out: ['nasal', 1] },
  { id: 'kolben', at: 'werkbank', n: 'Streitkolben', d: 'Schwere Schlagwaffe', need: { eisen: 5, kohle: 3 }, r: 3, out: ['kolben', 1] },
  { id: 'heil', at: 'kessel', n: 'Kräutertrank', d: 'Stellt 55 Leben her', need: { kraut: 2 }, r: 0, out: ['heil', 1] },
  { id: 'ausd', at: 'kessel', n: 'Stärkungstrank', d: 'Füllt die Ausdauer', need: { pilz: 1, kraut: 1 }, r: 0, out: ['ausdauer', 1] },
  { id: 'kraftt', at: 'kessel', n: 'Würzwein', d: 'Mehr Schaden für 60 Sekunden', need: { pilz: 2, met: 1 }, r: 1, out: ['kraft', 1] },
  { id: 'heil2', at: 'kessel', n: 'Starker Kräutertrank', d: 'Stellt 130 Leben her', need: { kraut: 4, pilz: 1 }, r: 2, out: ['heil2', 1] }
];
export const SHOPS = {
  fahrend: { n: 'Fahrender Händler', s: { karte2: 1, heil2: 3, kraft: 3, ausdauer: 3, pfeil: 30, topf: 1, met: 4, dietrich: 4 } },
  konrad: { n: 'Schmiede Lindenau', s: { dolch: 1, axt: 1, kolben: 1, hammer: 1, rund: 2, pfeil: 30, eisen: 8, kohle: 10, dietrich: 4 } }, lorenz: { n: 'Krämerei Königsfurt', s: { brot: 8, apfel: 10, met: 5, kohle: 6, eisen: 3, dietrich: 8, kapuze: 1, reise: 1, heil: 2, fell: 2, pech: 4 } },
  ruprecht: { n: 'Rüstschmiede Königsfurt', s: { leder: 1, kette: 1, waffenrock: 1, kreuzrock: 1, nasal: 1, eisenhut: 1, topf: 1, wappen: 1, schwert: 1, langbogen: 1, pfeil: 30 } }, veit: { n: 'Forsthaus', s: { pfeil: 40, bogen: 1, braten: 3, fell: 2 } }, walburga: { n: 'Kräuterstube', s: { heil: 5, heil2: 2, ausdauer: 4, kraft: 2, kraut: 5, pilz: 4 } }, adelheid: { n: 'Zum Goldenen Eber', s: { brot: 10, braten: 5, met: 10, apfel: 6 } }
};
export const FOES = {
  raeuber: { n: 'Räuber', hp: 52, dmg: 9, xp: 22, spd: 3.6, gold: [4, 13], cd: 1.7, def: 0, block: .2, loot: { brot: .3, dietrich: .2, kohle: .15, dolch: .06 }, look: { outfit: 'ranger', tex: 'b', weapon: 'schwert' } },
  schlaeger: { n: 'Schläger', hp: 74, dmg: 13, xp: 30, spd: 3.2, gold: [6, 18], cd: 2.1, def: 3, block: .1, loot: { eisen: .35, met: .4, axt: .08 }, look: { outfit: 'ranger', tex: 'b', weapon: 'axt', shield: 'rund', pauldron: 1 } },
  schuetze: { n: 'Schütze', hp: 44, dmg: 10, xp: 28, spd: 3.4, gold: [5, 15], cd: 2.3, def: 0, block: 0, fern: 1, loot: { pfeil: 1, brot: .3 }, look: { outfit: 'ranger', tex: 'b', hood: 1, weapon: null, bow: 'bogen' } },
  utz: { n: 'Utz, Anführer der Grabräuber', hp: 150, dmg: 15, xp: 110, spd: 3.6, gold: [40, 60], cd: 1.5, def: 5, block: .35, boss: 1, loot: { heil: 1 }, look: { outfit: 'ranger', tex: 'c', pauldron: 1, hair: 'hairbuzz', hairC: '#1b120c', beard: 1, weapon: 'axt', shield: 'rund', cloak: '#1c1712', scale: 1.05 } },
  soeldner: { n: 'Söldner', hp: 95, dmg: 14, xp: 42, spd: 3.5, gold: [12, 28], cd: 1.7, def: 7, block: .4, loot: { heil: .25, eisen: .3, nasal: .06 }, look: { outfit: 'guard', tex: 'b', mail: 1, helmet: 'eisenhut', weapon: 'schwert', shield: 'rund' } },
  koehler: { n: 'Der Köhler', hp: 210, dmg: 16, xp: 160, spd: 3.6, gold: [45, 70], cd: 1.6, def: 5, block: .25, boss: 1, loot: { heil: 1 }, look: { outfit: 'ranger', tex: 'c', pauldron: 1, hair: 'hairbuzz', hairC: '#0d0a08', beard: 1, skin: '#8a6a55', weapon: 'hammer', cloak: '#120e0a', scale: 1.1 } },
  meuchler: { n: 'Meuchler', hp: 62, dmg: 12, xp: 45, spd: 4.2, gold: [15, 30], cd: 1.2, def: 1, block: .3, loot: { dolch: .5, heil: .4 }, look: { outfit: 'ranger', tex: 'c', hood: 1, weapon: 'dolch', cloak: '#0b0b0d' } },
  dietmar2: { n: 'Dietmar, vormals Kastellan', hp: 190, dmg: 17, xp: 200, spd: 3.9, gold: [180, 220], cd: 1.35, def: 5, block: .5, boss: 1, loot: { heil2: 1 }, look: { outfit: 'guard', tex: 'c', surcoat: '#20160f', cloak: '#101010', hair: 'hairparted', hairC: '#17120e', beard: 1, weapon: 'schwert', shield: 'wappen' } },
  leitwolf: { n: 'Graumähne', beast: 'wolf', hp: 130, dmg: 14, xp: 90, spd: 5.8, gold: [0, 0], cd: 1.1, def: 2, block: 0, boss: 1, loot: { fell: 1 }, r: .6 },
  falscher: { n: 'Der falsche Verwundete', hp: 90, dmg: 12, xp: 60, spd: 3.8, gold: [20, 40], cd: 1.4, def: 2, block: .3, loot: { heil: .5 }, look: { outfit: 'peasant', tex: 'd', hair: 'hairparted', hairC: '#5a3a20', beard: 1, weapon: 'dolch' } },
  ulrich: { n: 'Der schwarze Reiter', hp: 210, dmg: 13, xp: 0, spd: 4, gold: [0, 0], cd: 1.3, def: 8, block: .5, boss: 1, loot: {}, look: null },
  kunz: { n: 'Kunz von Rabenstein', hp: 230, dmg: 19, xp: 200, spd: 3.7, gold: [110, 110], cd: 1.5, def: 9, block: .45, boss: 1, loot: {}, look: { outfit: 'guard', tex: 'c', mail: 1, surcoat: '#2b0d0c', pauldron: 1, helmet: 'topf', cloak: '#170b0a', weapon: 'kolben', shield: 'drachen', scale: 1.06 } },
  dietmar: { n: 'Kastellan Dietmar', hp: 200, dmg: 18, xp: 220, spd: 3.9, gold: [0, 0], cd: 1.35, def: 6, block: .5, boss: 1, loot: {}, look: null },
  reinmar: { n: 'Hauptmann Reinmar', hp: 150, dmg: 11, xp: 90, spd: 3.7, gold: [0, 0], cd: 1.5, def: 6, block: .5, duel: 1, loot: {}, look: null },
  rufus: { n: 'Rufus', hp: 85, dmg: 8, xp: 45, spd: 3.6, gold: [0, 0], cd: 1.3, def: 0, block: .25, duel: 1, fist: 1, loot: {}, look: null },
  gunther: { n: 'Gunther', hp: 60, dmg: 6, xp: 30, spd: 3.3, gold: [0, 0], cd: 1.6, def: 0, block: .1, duel: 1, fist: 1, loot: {}, look: null },
  wolf: { n: 'Wolf', beast: 'wolf', hp: 38, dmg: 8, xp: 16, spd: 5.4, gold: [0, 0], cd: 1.5, def: 0, block: 0, loot: { fell: 1 }, r: .45 }
};
// Gegnergruppen: Ort, Zusammensetzung; q = nur während dieser Aufgabe von Bedeutung
export const GROUPS = [
  { id: 'wagen', at: ['wegelagerer0', 'wegelagerer1', 'wegelagerer2'], k: ['raeuber', 'raeuber', 'raeuber'], when: G => G.q('siegel') === 4, once: 1 },
  { id: 'woelfe', pos: [[-176, 128], [-181, 124], [-171, 131], [-184, 131]], k: ['wolf', 'wolf', 'wolf', 'wolf'], when: G => G.q('woelfe') === 1, once: 1 },
  { id: 'kloster', at: ['kloster0', 'kloster1', 'kloster2', 'kloster3'], k: ['raeuber', 'raeuber', 'schlaeger', 'raeuber'], when: G => G.q('siegel') >= 9, once: 1 },
  { id: 'lager', at: ['raeuber0', 'raeuber1', 'raeuber2', 'raeuber3', 'raeuber4'], k: ['raeuber', 'schlaeger', 'soeldner', 'schuetze', 'raeuber'], when: () => true, days: 3 },
  { id: 'gruft', at: ['gruft0', 'gruft1', 'gruft2', 'gruft3', 'gruft4', 'gruft5'], k: ['utz', 'raeuber', 'schlaeger', 'raeuber', 'raeuber', 'schuetze'], when: G => G.q('gruft') >= 1 && G.q('gruft') < 4, once: 1 },
  { id: 'schatten', pos: [[160, 161], [156, 158]], k: ['dietmar2', 'soeldner'], when: G => G.q('schatten') === 1, once: 1 },
  { id: 'kunz', at: ['kunz'], k: ['kunz'], when: G => G.q('siegel') === 11, once: 1 },
  { id: 'wald1', pos: [[-96, -30], [-101, -26]], k: ['wolf', 'wolf'], when: () => true, days: 2 }, { id: 'wald2', pos: [[-70, -95], [-76, -99], [-66, -101]], k: ['wolf', 'wolf', 'wolf'], when: () => true, days: 2 },
  { id: 'strasse', pos: [[147, 46], [151, 44]], k: ['raeuber', 'schlaeger'], when: G => G.q('siegel') > 6, days: 2 }, { id: 'warte', pos: [[150, 158], [153, 170]], k: ['raeuber', 'schuetze'], when: G => !(G.q('falke') >= 4 && G.q('falke') < 90), days: 3 }, { id: 'ost', pos: [[190, -20], [195, -26]], k: ['wolf', 'wolf'], when: () => true, days: 2 }
];
export const CHESTS = { burg: [['heil2', 1], ['eisen', 3], 45], hof: [['apfel', 4], ['brot', 2], 8], lager: [['wappen', 1], ['heil', 2], 60], kloster: [['kraft', 1], ['eisen', 2], 25], warte: [['eisenhut', 1], ['kohle', 3], 30], kreis: [['heil2', 1], ['pilz', 3], 35], gruft: [['kraft', 1], ['heil2', 1], ['eisen', 4], 90], kammer: [['abtring', 1], ['heil2', 2], ['pokal', 1], 160] };
/** Fundstellen für Kräuter und Pilze */
export const HERBS = [[-92, 6, 'kraut'], [-101, -8, 'kraut'], [-76, -14, 'kraut'], [-88, -26, 'kraut'], [-110, 8, 'kraut'], [-68, 4, 'kraut'], [-52, -12, 'kraut'], [-118, -20, 'kraut'], [-20, 70, 'kraut'], [-8, 104, 'kraut'], [30, 90, 'kraut'], [48, 20, 'kraut'], [130, 30, 'kraut'], [-100, -52, 'pilz'], [-112, -72, 'pilz'], [-84, -60, 'pilz'], [-94, -84, 'pilz'], [-58, -70, 'pilz'], [-46, -110, 'pilz'], [-128, -96, 'pilz'], [140, -80, 'pilz'], [150, -30, 'pilz']];
export const LEVEL = l => 60 + l * 55;
