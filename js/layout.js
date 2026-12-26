// Lageplan der Region Falkenstein. Einheiten in Metern, x = Ost, z = Süd.
export const SIZE = 840, HALF = 420, WATER = -1.15, BOUND = 401;
export const riverX = z => 10 + 22 * Math.sin(z * .016) + 8 * Math.sin(z * .043 + 1);
export const BRIDGE = { z: 38, x: riverX(38), len: 27, w: 5.6 };
export const PLACES = {
  dorf: { n: 'Lindenau', x: -64, z: 48, r: 44, icon: 'dorf' }, stadt: { n: 'Königsfurt', x: 92, z: 64, r: 58, icon: 'stadt' },
  burg: { n: 'Burg Falkenstein', x: 72, z: -122, r: 40, icon: 'burg' }, lager: { n: 'Räuberlager', x: -140, z: -130, r: 24, icon: 'lager' },
  kloster: { n: 'Klosterruine St. Wendelin', x: 172, z: -62, r: 24, icon: 'ruine' }, warte: { n: 'Alte Warte', x: 160, z: 164, r: 13, icon: 'ruine' },
  kreis: { n: 'Steinkreis', x: -186, z: -46, r: 14, icon: 'ruine' }, klause: { n: 'Einsiedelei', x: -22, z: -168, r: 12, icon: 'haus' },
  hof1: { n: 'Hof am Bach', x: -30, z: 138, r: 24, icon: 'hof' }, hof2: { n: 'Grubenhof', x: -150, z: 102, r: 26, icon: 'hof' }, hof3: { n: 'Obermüllerhof', x: 96, z: 156, r: 24, icon: 'hof' },
  wagen: { n: 'Überfallener Wagen', x: -168, z: 26, r: 10, icon: null },
  laurissa: { n: 'Kloster Laurissa', x: -298, z: -40, r: 62, icon: 'kloster' }, burcheldon: { n: 'Burg auf dem Burcheldon', x: 350, z: -24, r: 36, icon: 'burg' }, heppenheim: { n: 'Heppenheim', x: 246, z: 20, r: 24, icon: 'dorf' }, auenhof: { n: 'Auenhof', x: -304, z: 176, r: 26, icon: 'hof' },
  schilf: { n: 'Schilflager', x: -322, z: -284, r: 18, icon: 'lager' }, eiche: { n: 'Räubereiche', x: -196, z: -200, r: 16, icon: 'lager' }, koehler: { n: 'Köhlerplatz', x: 318, z: -214, r: 14, icon: 'haus' }, zeidler: { n: 'Zeidlerhütte', x: 302, z: 188, r: 12, icon: 'haus' }, quelle: { n: 'Hirschquelle', x: 62, z: -310, r: 16, icon: 'ruine' }, wiese: { n: 'Weschnitzwiese', x: -90, z: 290, r: 60, icon: null },
  siech: { n: 'Siechenhaus', x: -128, z: 182, r: 17, icon: 'haus' },
  steinmeer: { n: 'Felsenmeer', x: 332, z: -318, r: 30, icon: 'ruine' },
  heer: { n: 'Heerlager des Vogts', x: 62, z: 300, r: 28, icon: 'lager', wenn: G => G.gesch?.lager?.steht }
};
// Ebene Bauflächen: x, z, Radius, Höhe, weicher Rand
export const PADS = [[-64, 48, 40, 2.1, 22], [100, 64, 50, 3.2, 16], [122, 62, 47, 3.2, 18], [82, 34, 32, 3.2, 14], [72, -122, 35, 17, 34], [-140, -130, 22, 5, 14], [172, -62, 22, 7, 16], [160, 164, 9, 9.5, 18], [-186, -46, 13, 6, 14], [-22, -168, 11, 3.4, 12], [-30, 138, 24, 2.2, 14], [-150, 102, 26, 3.4, 14], [96, 156, 24, 3.6, 14],
  [-298, -40, 60, 5, 26], [350, -24, 32, 56, 70], [246, 20, 20, 7.4, 16], [-304, 176, 26, 2.6, 16], [-322, -284, 14, -.3, 9], [-196, -200, 14, 4.5, 10], [-167, -211, 5, 12.4, 9], [318, -214, 13, 22, 14], [302, 188, 10, 18, 14], [68, -306, 19, 3, 15], [-90, 290, 66, 2.2, 30], [62, 300, 27, 3.6, 18], [-24, 90, 17, 3.5, 12], [-60, 96, 13, 2.4, 12], [3, 61, 6, 1.1, 8], [-108, 32, 12, 2.6, 14], [13.5, 138, 7, -.1, 11], [-126, 182, 15, 1.35, 11], [-116, 54, 5, 2.7, 6], [244, -16, 6, 7, 7], [318.4, 147.6, 4.4, 17.1, 4], [381, 173, 8.6, 42, 6], [384.4, -174.6, 4.6, 29.6, 5]];
/** Mühle am Bach: Mitte des Hauses und Höhe des Mahlbodens; Gerinne zwischen Hauswand und Spundwand, der Fluss läuft nach +z */
export const MUEHLE = { x: 15.2, z: 138, y: -.05, g0: 19.75, g1: 23.4, z0: 126, z1: 150 };
/** Tiefe Stellen im Wasser zum Tauchen: x, z, Radius, zusätzliche Tiefe */
export const KOLKE = [[riverX(98), 98, 8, 2.9], [riverX(-52), -52, 7, 2.4], [riverX(214), 214, 8, 2.6], [-352, -260, 10, 2.6], [-372, -330, 10, 3], [330, 262, 8, 2.8], [76, -322, 5, 2.2]];
/** Furten: Stellen, an denen man durch den Fluss waten kann: x, z, Radius */
export const FURTEN = [[riverX(262), 262, 9]];
/** Burg auf dem Burcheldon: Mitte der Anlage; Wall und Gräben formt terrain.js danach */
export const BURG = { x: 350, z: -24, y: 56 };
/** Stehende Gewässer: Mitte, Halbachsen */
export const SEEN = [[-352, -260, 22, 13], [-292, -302, 20, 15], [-334, -322, 26, 11], [-372, -336, 14, 34], [-284, -248, 17, 11], [-256, -336, 25, 14], [-364, -204, 12, 24], [76, -322, 9, 7], [-251, -84, 9, 4.5], [-251, -71, 9, 4.5], [330, 262, 16, 9]];
/** Insel im Rhein, westlich des Geländerasters; nur mit dem Boot erreichbar: Mitte, Halbachsen */
export const INSEL = { x: -498, z: 96, rx: 27, rz: 50, x0: -560, x1: -436, z0: 20, z1: 172 };
/** Westufer: der Rhein */
export const rheinX = z => -386 + 5 * Math.sin(z * .018 + 1) + 2 * Math.sin(z * .051);
const b = BRIDGE;
export const ROADS = [
  { w: 2.7, k: 'haupt', p: [[-376, 50], [-352, 46], [-326, 42], [-290, 38], [-262, 24], [-240, 14], [-200, 18], [-168, 30], [-130, 36], [-100, 44], [-78, 46], [-64, 47], [-44, 45], [-20, 40], [b.x - 16, 38], [b.x, 38], [b.x + 16, 38], [56, 46], [74, 58], [92, 64], [120, 62], [138, 57], [152, 54.5], [166, 54.6], [190, 58], [236, 66], [262, 66]] },
  { w: 2.3, k: 'burgweg', p: [[62, 50], [71.6, 29], [78.6, 19], [80.4, 11], [84, 3], [88, -3], [104, -26], [112, -54], [104, -76], [86, -86], [72, -89], [72, -100]] },
  { w: 1.5, k: 'waldpfad', p: [[-66, 47], [-74, 22], [-84, -4], [-96, -34], [-104, -64], [-120, -92], [-134, -112], [-140, -122]] },
  { w: 1.3, k: 'pfad', p: [[-104, -64], [-130, -58], [-160, -50], [-186, -46]] },
  { w: 1.5, k: 'hofweg', p: [[-60, 50], [-54, 80], [-44, 108], [-34, 126]] }, { w: 1.3, k: 'pfad', p: [[-16, 134], [-6, 133.4], [3, 135.6], [9.4, 139.4]] },
  { w: 1.3, k: 'gasse', p: [[-55.6, 72], [-47, 77], [-41, 84], [-38.6, 90]] }, { w: 1.3, k: 'gasse', p: [[-38.6, 90], [-40, 100], [-34, 106], [-26, 107.4]] }, { w: 1.2, k: 'pfad', p: [[-20, 40], [-10, 47], [-4, 56], [1, 60]] }, { w: 1.2, k: 'pfad', p: [[-11, 90], [-2, 84], [2, 74], [2, 66]] },
  { w: 1.5, k: 'hofweg', p: [[-130, 36], [-138, 60], [-146, 84]] },
  { w: 1.5, k: 'hofweg', p: [[94, 66], [99.6, 92], [100, 122], [97, 140]] }, { w: 1.4, k: 'gasse', p: [[99.6, 100.4], [86, 101], [75, 99.4], [68, 92]] }, { w: 1.4, k: 'gasse', p: [[99.6, 98], [116, 97.4], [127, 97.4], [131, 90], [131, 82], [130, 62]] }, { w: 1.3, k: 'gasse', p: [[92, 64], [96, 46], [96, 34]] }, { w: 1.3, k: 'gasse', p: [[122, 62], [131, 52], [130, 38]] },
  { w: 1.3, k: 'pfad', p: [[104, -26], [128, -40], [150, -54], [166, -60]] },
  { w: 1.2, k: 'pfad', p: [[98, 142], [120, 158], [144, 164], [156, 164]] },
  { w: 1.2, k: 'pfad', p: [[-84, -4], [-62, -40], [-44, -86], [-30, -128], [-24, -160]] },
  { w: 2.6, k: 'bergstrasse', p: [[250, -420], [258, -340], [248, -250], [264, -160], [270, -70], [272, 10], [262, 66], [254, 140], [266, 230], [258, 330], [264, 420]] },
  { w: 2, k: 'burgsteig', p: [[272, 8], [284, 46], [306, 76], [340, 88], [374, 72], [396, 40], [400, 4], [396, -14], [393, -23], [386, -24], [372, -24]] },
  { w: 2, k: 'klosterweg', p: [[-352, 46], [-368, 24], [-371, -8], [-369, -36], [-356, -46]] }, { w: 1.4, k: 'pfad', p: [[-290, 38], [-291, 28], [-292, 18]] },
  { w: 1.6, k: 'hofweg', p: [[-326, 42], [-326, 90], [-314, 134], [-305, 154]] }, { w: 1.2, k: 'pfad', p: [[-371, -8], [-374, -88], [-346, -150], [-326, -210], [-320, -262], [-321, -272]] },
  { w: 1.3, k: 'pfad', p: [[264, -160], [288, -192], [308, -208]] }, { w: 1.3, k: 'pfad', p: [[266, 230], [284, 208], [296, 192]] }, { w: 1.2, k: 'pfad', p: [[104, -76], [128, -118], [118, -182], [94, -240], [70, -292]] },
  { w: 1.2, k: 'pfad', p: [[-146, -136], [-166, -160], [-186, -186]] }, { w: 1.8, k: 'hofweg', p: [[-34, 126], [-44, 168], [-62, 212], [-84, 250], [-150, 262], [-226, 236], [-284, 192]] },
  { w: 1.2, k: 'pfad', p: [[-46, 171], [-64, 174], [-86, 180], [-104, 179.4], [-111, 178.8], [-121, 181.4], [-133, 182]] }, { w: 2.6, k: 'pfad', p: [[-126.6, 180.4], [-124.4, 184.8]] }, { w: 1.2, k: 'pfad', p: [[-115, 41], [-116, 48]] },
  { w: 2.1, k: 'steinweg', p: [[-262, 24], [-240, 84], [-232, 160], [-220, 240], [-226, 330], [-214, 420]] }];
export const FIELDS = [{ x: -62, z: 146, w: 26, d: 20, r: .1, k: 'weizen' }, { x: -182, z: 100, w: 24, d: 26, r: 0, k: 'weizen' }, { x: -150, z: 138, w: 30, d: 16, r: 0, k: 'acker' }, { x: 128, z: 146, w: 22, d: 24, r: -.1, k: 'weizen' }, { x: 66, z: 164, w: 20, d: 22, r: .05, k: 'acker' }, { x: -112, z: 74, w: 22, d: 18, r: .2, k: 'weizen' }, { x: -86, z: 104, w: 20, d: 26, r: -.15, k: 'acker' }, { x: -112, z: 100, w: 18, d: 24, r: .1, k: 'weizen' }, { x: 216, z: 86, w: 30, d: 22, r: -.08, k: 'acker' }];
