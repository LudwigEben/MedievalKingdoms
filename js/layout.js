// Lageplan der Region Falkenstein. Einheiten in Metern, x = Ost, z = Süd.
export const SIZE = 480, HALF = 240, WATER = -1.15, BOUND = 210;
export const riverX = z => 10 + 22 * Math.sin(z * .016) + 8 * Math.sin(z * .043 + 1);
export const BRIDGE = { z: 38, x: riverX(38), len: 27, w: 5.6 };
export const PLACES = {
  dorf: { n: 'Lindenau', x: -64, z: 48, r: 44, icon: 'dorf' }, stadt: { n: 'Königsfurt', x: 92, z: 64, r: 44, icon: 'stadt' },
  burg: { n: 'Burg Falkenstein', x: 72, z: -122, r: 40, icon: 'burg' }, lager: { n: 'Räuberlager', x: -140, z: -130, r: 24, icon: 'lager' },
  kloster: { n: 'Klosterruine St. Wendelin', x: 172, z: -62, r: 24, icon: 'ruine' }, warte: { n: 'Alte Warte', x: 160, z: 164, r: 13, icon: 'ruine' },
  kreis: { n: 'Steinkreis', x: -186, z: -46, r: 14, icon: 'ruine' }, klause: { n: 'Einsiedelei', x: -22, z: -168, r: 12, icon: 'haus' },
  hof1: { n: 'Hof am Bach', x: -30, z: 138, r: 24, icon: 'hof' }, hof2: { n: 'Grubenhof', x: -150, z: 102, r: 26, icon: 'hof' }, hof3: { n: 'Obermüllerhof', x: 96, z: 156, r: 24, icon: 'hof' },
  wagen: { n: 'Überfallener Wagen', x: -168, z: 26, r: 10, icon: null }
};
// Ebene Bauflächen: x, z, Radius, Höhe, weicher Rand
export const PADS = [[-64, 48, 40, 2.1, 22], [92, 64, 44, 3.2, 22], [72, -122, 35, 17, 34], [-140, -130, 22, 5, 14], [172, -62, 22, 7, 16], [160, 164, 9, 9.5, 18], [-186, -46, 13, 6, 14], [-22, -168, 11, 3.4, 12], [-30, 138, 24, 2.2, 14], [-150, 102, 26, 3.4, 14], [96, 156, 24, 3.6, 14]];
const b = BRIDGE;
export const ROADS = [
  { w: 2.7, k: 'haupt', p: [[-240, 14], [-200, 18], [-168, 30], [-130, 36], [-100, 44], [-78, 46], [-64, 47], [-44, 45], [-20, 40], [b.x - 16, 38], [b.x, 38], [b.x + 16, 38], [56, 46], [74, 58], [92, 64], [120, 62], [150, 54], [190, 58], [240, 66]] },
  { w: 2.3, k: 'burgweg', p: [[62, 50], [72, 28], [86, 2], [104, -26], [112, -54], [104, -76], [86, -86], [72, -89], [72, -100]] },
  { w: 1.5, k: 'waldpfad', p: [[-66, 47], [-74, 22], [-84, -4], [-96, -34], [-104, -64], [-120, -92], [-134, -112], [-140, -122]] },
  { w: 1.3, k: 'pfad', p: [[-104, -64], [-130, -58], [-160, -50], [-186, -46]] },
  { w: 1.5, k: 'hofweg', p: [[-60, 50], [-54, 80], [-44, 108], [-34, 126]] },
  { w: 1.5, k: 'hofweg', p: [[-130, 36], [-138, 60], [-146, 84]] },
  { w: 1.5, k: 'hofweg', p: [[94, 66], [100, 96], [100, 122], [97, 140]] },
  { w: 1.3, k: 'pfad', p: [[104, -26], [128, -40], [150, -54], [166, -60]] },
  { w: 1.2, k: 'pfad', p: [[98, 142], [120, 158], [144, 164], [156, 164]] },
  { w: 1.2, k: 'pfad', p: [[-84, -4], [-62, -40], [-44, -86], [-30, -128], [-24, -160]] }];
export const FIELDS = [{ x: -62, z: 146, w: 26, d: 20, r: .1, k: 'weizen' }, { x: -182, z: 100, w: 24, d: 26, r: 0, k: 'weizen' }, { x: -150, z: 138, w: 30, d: 16, r: 0, k: 'acker' }, { x: 128, z: 146, w: 22, d: 24, r: -.1, k: 'weizen' }, { x: 66, z: 164, w: 20, d: 22, r: .05, k: 'acker' }, { x: -112, z: 74, w: 22, d: 18, r: .2, k: 'weizen' }];
