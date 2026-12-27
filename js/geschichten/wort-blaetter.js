// Blätter zu „Das beste Stück“: die Urkunde von 783, der Psalter, das Totenbuch, das Übungsblatt und die neue Seite
import { ALT, NEU, ROT, Seite, nachschreiben } from '../streiflicht.js'; import { dickte, wort } from '../federschrift.js';
/** Schrift der Urkunde: x-Höhe, Zeilenabstand, erste Grundlinie, linker Rand */
export const U = { s: 30, z: 104, y: 176, x: 84, b: .31, h: .225, px: 1400 }, VOR = 'nomine Ricbertum cum uxore sua ', WORT = 'exceptis';
const ZEILEN = ['Ego in dei nomine Hildibraht dono ad sanctum', 'Nazarium martyrem qui requiescit in corpore in', 'monasterio laurissamensi in pago rinensi in uilla', 'rodachara mansum unum cum prato et seruum unum', null, 'suis stipulatione subnixa. Actum in monasterio', 'laurissamensi die kal iunii anno xu karoli regis'];
/** Lage der Stelle in Bildpunkten: Anfang, Grundlinie, Breite */
export const STELLE = (() => { const x = U.x + dickte(VOR, U.s, .1), y = U.y + 4 * U.z; return { x, y, b: dickte(WORT + ' ', U.s, .1) }; })();
/** wie: 'ganz' vor 1143 · 'leer' frisch geschabt · 'et' wie heute */
export const urkunde = wie => new Seite(U.b, U.h, U.px, 783, (g, r, S) => {
  S.linien(U.y + 3, U.z, 7, .05, .95); ZEILEN.forEach((t, i) => { const y = U.y + i * U.z; if (t) return void S.zeile(t, U.x, y, U.s); const x = S.zeile(VOR, U.x, y, U.s); if (wie === 'ganz') return void S.zeile(WORT + ' liberis', x, y, U.s); S.geschabt(x - U.s * .6, y - U.s * 1.7, STELLE.b, U.s * 2.9, WORT, x, y, U.s, wie === 'et' ? i => [.1, .12, .2, .5, .34, .56, .3, .5][i] : () => .8); if (wie === 'et') S.zeile('et', x + 6, y, U.s, { ...NEU, feder: .22 }); S.zeile('liberis', x + STELLE.b, y, U.s); });
  if (wie === 'et') S.griffel('rq ps cxlu', U.x + 830, U.y + 7.05 * U.z, U.s * 1.05); { g.fillStyle = 'rgba(70,44,20,.16)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(1180 + i * 9, 960 - i * 3, 60 - i * 8, 34 - i * 5, .3, 0, 7); g.fill(); } }
});
export const psalter = () => new Seite(.27, .36, 1080, 145, (g, r, S) => {
  const s = 27, z = 82, x = 96, L = ['auda anima mea dominum laudabo', 'dominum in uita mea psallam deo meo', 'quamdiu fuero. Nolite confidere in', 'principibus in filiis hominum in', 'quibus non est salus. Exibit spiritus', 'eius et reuertetur in terram suam', 'in illa die peribunt omnes', 'cogitationes eorum. Dominus soluit', 'compeditos dominus illuminat caecos', 'dominus erigit elisos dominus diligit', 'iustos. Dominus custodit aduenas', 'pupillum et uiduam suscipiet et uias', 'peccatorum disperdet. Regnabit', 'dominus in saecula. Amen'];
  S.linien(190, z, 15, .07, .93); S.zeile('psalmus cxlu', x + 560, 108, 22, ROT); wort(g, 'L', x - 14, 272, 112, { ...ROT, feder: .17 }); L.forEach((t, i) => S.zeile(t, x + (i < 2 ? 104 : 0), 190 + i * z, s)); S.griffel('omnes in libro mortuorum', x + 250, 190 + 14.35 * z, 30);
});
/** Ein Tag im Totenbuch. o: { tag, vor: [saubere Einträge], name, alter: 0 (feste Hand) bis 1 (fast blind) } */
export const totenblatt = (k, o) => new Seite(.27, .36, 1080, 900 + k, (g, r, S) => {
  const x = 110, z = 104; S.linien(230, z, 7, .08, .92); S.zeile(o.tag, x, 118, 34, ROT); let y = 230; for (const t of o.vor) { S.zeile(t, x, y, 27, k % 2 ? ALT : NEU); y += z; } const a = o.alter, s = 27 + a * 17; o.y = y + a * 26; if (a > .5) { for (const d of [-s * 1.15, 6]) { r.lineWidth = 3.4; r.strokeStyle = 'rgb(70,70,70)'; r.beginPath(); r.moveTo(x - 30, o.y + d); r.lineTo(980, o.y + d + 3); r.stroke(); r.lineWidth = 1.6; r.strokeStyle = 'rgb(158,158,158)'; r.beginPath(); r.moveTo(x - 30, o.y + d + 3.4); r.lineTo(980, o.y + d + 6.4); r.stroke(); } }
  let q = x; g.save(); g.translate(x, o.y); g.rotate(a * .035); for (const c of ['obiit ' + o.name]) q = wort(g, c, 0, 0, s, { R: S.R, zitter: .03 + a * .13, feder: .19 + a * .03, farbe: a > .9 ? [16, 13, 13] : a > .5 ? [38, 28, 22] : ALT.farbe, hell: a > .9 ? [30, 25, 24] : ALT.hell }); g.restore(); void q;
  if (o.wachs) { g.fillStyle = 'rgba(214,168,82,.92)'; g.beginPath(); g.ellipse(840, o.y + 92, 21, 17, .4, 0, 7); g.fill(); g.fillStyle = 'rgba(255,232,170,.7)'; g.beginPath(); g.ellipse(834, o.y + 87, 7, 4, .4, 0, 7); g.fill(); const f = r.createRadialGradient(840, o.y + 92, 2, 840, o.y + 92, 24); f.addColorStop(0, 'rgb(250,250,250)'); f.addColorStop(.7, 'rgb(215,215,215)'); f.addColorStop(1, 'rgba(128,128,128,0)'); r.fillStyle = f; r.fillRect(810, o.y + 62, 60, 60); }
});
/** Streifen zum Üben; Ü: Ort der Schreibzeile */
export const UEB = { x: 330, y: 440, s: 84 }; export const uebung = () => new Seite(.26, .16, 1240, 61, (g, r, S) => { S.linien(UEB.y + 2, 1, 1, .04, .96); S.linien(UEB.y - UEB.s, 1, 1, .04, .96); S.zeile('a b c d e', 90, 130, 44, { sp: .2 }); S.zeile('non bene', 700, 130, 44); });
/** Seite des großen Buchs mit der Lücke; wort: null oder { zuege } */
export const NEUE = { x: 120, y: 560, s: 64 }; export const codex = w => new Seite(.36, .3, 1500, 1184, (g, r, S) => {
  const { x, y, s } = NEUE, z = 146; S.linien(y - 3 * z + 4, z, 6, .05, .95); S.zeile('de uilla rodachara', x, y - 3 * z - 40, 40, ROT); ['Hildibraht dono mansum', 'et seruum unum nomine', 'Ricbertum cum uxore sua'].forEach((t, i) => S.zeile(t, x, y + (i - 2.95) * z + 2, s, NEU)); const e = x + dickte(WORT, s, .14) + s * .5; if (w) nachschreiben(g, WORT, w, x, y + 4, s); S.zeile('liberis suis', e, y + 4, s, NEU); S.zeile('stipulatione subnixa', x, y + z + 4, s, NEU);
});
