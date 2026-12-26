// Dromedar aus einer Abstandsfunktion formen: glatte Haut, Knochengewichte, Farben → assets/models/kamel.bin
// Aufruf: node tools/kamel.mjs [Gitter in m]. Eigene Arbeit, keine fremden Vorlagen. Maße einer erwachsenen Stute: Widerrist 1,85 m, Höcker 2,15 m, Kopf bis 2,8 m.
import { sm, kugel, kegel, vu, netz, schreib } from './haut.mjs';
const { max, min, hypot, exp, abs, sin, PI } = Math, H = +(process.argv[2] || .036);
/** Knochen: Name, Elternteil, Gelenk in Metern am stehenden Tier (+z = vorn) */
export const KNOCHEN = [['becken', -1, 0, 1.52, -.62], ['lende', 0, 0, 1.6, -.22], ['brust', 1, 0, 1.58, .28], ['hals1', 2, 0, 1.4, .72], ['hals2', 3, 0, 1.42, 1.14], ['hals3', 4, 0, 1.9, 1.42], ['kopf', 5, 0, 2.42, 1.44], ['kiefer', 6, 0, 2.36, 1.5],
  ...[['l', 1], ['r', -1]].flatMap(([n, s], i) => [['schulter_' + n, 2, s * .19, 1.42, .5], ['elle_' + n, 8 + i * 8, s * .2, 1.13, .42], ['knie_' + n, 9 + i * 8, s * .185, .62, .47], ['fuss_' + n, 10 + i * 8, s * .185, .15, .44], ['huefte_' + n, 0, s * .17, 1.38, -.72], ['pfanne_' + n, 12 + i * 8, s * .2, 1.0, -.6], ['sprung_' + n, 13 + i * 8, s * .18, .66, -.84], ['huf_' + n, 14 + i * 8, s * .18, .15, -.74]]), ['schweif', 0, 0, 1.5, -.96]];
export function form(x, y, z) {
  const X = abs(x);
  // Rumpf: tiefe Brust, hochgezogener Bauch, schmale Kruppe
  let d = kugel(X, y, z, 0, 1.42, .3, .285, .4, .48); d = vu(d, kugel(X, y, z, 0, 1.44, -.2, .3, .345, .46), .14); d = vu(d, kugel(X, y, z, 0, 1.45, -.68, .235, .27, .33), .14);
  // Höcker
  d = vu(d, kugel(X, y, z, 0, 1.86, -.1, .17, .3, .34), .2); d = vu(d, kugel(X, y, z, 0, 1.76, .34, .1, .12, .22), .14);
  // Brustschwiele
  d = vu(d, kugel(X, y, z, 0, 1.03, .42, .1, .06, .14), .04);
  // Hals: erst nach vorn unten, dann steil hoch
  const HA = [[[0, 1.42, .6], [0, 1.31, .92], .235, .165], [[0, 1.31, .92], [0, 1.43, 1.2], .165, .135], [[0, 1.43, 1.2], [0, 1.78, 1.41], .135, .11], [[0, 1.78, 1.41], [0, 2.3, 1.42], .11, .098]]; let h = 9; for (const q of HA) h = vu(h, kegel(X, y, z, ...q), .07); d = vu(d, h, .12);
  // Kopf: langes Profil, gewölbte Augenbögen, gespaltene Oberlippe
  let k = kugel(X, y, z, 0, 2.43, 1.45, .105, .115, .14); k = vu(k, kegel(X, y, z, [0, 2.42, 1.52], [0, 2.335, 1.79], .092, .062), .05); k = vu(k, kugel(X, y, z, .07, 2.492, 1.53, .038, .03, .062), .025); k = vu(k, kugel(X, y, z, .066, 2.432, 1.56, .03, .02, .05), .025); /* Augenhöhle */ { const e = -kugel(X, y, z, .112, 2.462, 1.553, .03, .021, .036); k = -vu(-k, -e, .012); } k = vu(k, kugel(X, y, z, .026, 2.312, 1.842, .04, .048, .056), .014); /* Nüstern: schräge Schlitze */ { const e = -kugel(X, (y - 2.345) * .8 - (z - 1.862) * .62, (z - 1.862) * .8 + (y - 2.345) * .62, .058, 0, 0, .02, .0075, .024); k = -vu(-k, -e, .008); } k = vu(k, kugel(X, y, z, 0, 2.35, 1.82, .045, .04, .05), .02); d = vu(d, k, .06);
  // Unterkiefer mit hängender Lippe
  let u = kegel(X, y, z, [0, 2.345, 1.5], [0, 2.262, 1.79], .058, .036); u = vu(u, kugel(X, y, z, 0, 2.245, 1.82, .036, .03, .04), .03); d = vu(d, u, .014);
  // Ohren klein, rund, weit hinten
  const o = max(kugel(X, y, z, .102, 2.55, 1.41, .034, .055, .026), -kugel(X, y, z, .108, 2.558, 1.432, .02, .04, .02)); d = vu(d, o, .018);
  // Vorderbein: knotiges Knie, breite Sohle
  let v = kugel(X, y, z, .19, 1.33, .46, .1, .26, .17); v = vu(v, kegel(X, y, z, [.2, 1.18, .42], [.188, .68, .47], .098, .062), .06); v = vu(v, kugel(X, y, z, .186, .62, .48, .072, .092, .075), .04); v = vu(v, kegel(X, y, z, [.186, .56, .47], [.185, .2, .44], .05, .044), .03); v = vu(v, kugel(X, y, z, .185, .165, .445, .056, .06, .062), .04); v = vu(v, fuss(X, y, z, .185, .5), .05); d = vu(d, v, .07);
  // Hinterbein: Schenkel, freies Knie, Sprunggelenk
  let n = kugel(X, y, z, .165, 1.28, -.66, .115, .28, .2); n = vu(n, kegel(X, y, z, [.185, 1.16, -.62], [.2, 1.0, -.6], .115, .088), .06); n = vu(n, kegel(X, y, z, [.2, .99, -.61], [.18, .68, -.83], .085, .05), .05); n = vu(n, kugel(X, y, z, .18, .66, -.845, .05, .075, .06), .03); n = vu(n, kegel(X, y, z, [.18, .62, -.84], [.18, .2, -.745], .044, .04), .03); n = vu(n, kugel(X, y, z, .18, .16, -.735, .052, .056, .058), .04); n = vu(n, fuss(X, y, z, .18, -.68, .92), .05); d = vu(d, n, .07);
  // Schweif: dünn, mit Quaste
  d = vu(d, kegel(X, y, z, [0, 1.52, -.93], [0, 1.24, -1.06], .036, .022), .04); d = vu(d, kegel(X, y, z, [0, 1.24, -1.06], [0, .96, -1.08], .024, .038), .03); return max(d, -y + .004);
}
/** Schwielenfuß: ein runder Ballen, vorn eine Kerbe zwischen zwei Zehen mit kleinen Nägeln */
function fuss(X, y, z, cx, cz, m = 1) { let f = kugel(X, y, z, cx, .035, cz - .01, .1 * m, .058, .115 * m); for (const s of [-1, 1]) f = vu(f, kugel(X, y, z, cx + s * .046 * m, .045, cz + .072 * m, .042 * m, .05, .055 * m), .022); return max(f, -kugel(X, y, z, cx, .07, cz + .128 * m, .012, .07, .05 * m)); }
const MUND = z => 2.312 - .052 * sm(1.58, 1.86, z);
function gitter() {
  const X = [], Y = [], Z = []; for (let x = -.4; x <= .4; x += H * (abs(x) < .125 ? .42 : .72)) X.push(x); for (let y = -.03; y <= 2.66;) { Y.push(y); y += H * (y < .16 ? .62 : y > 2.16 ? .42 : 1); } for (let z = -1.2; z <= 1.94;) { Z.push(z); z += H * (z > 1.34 ? .5 : z > .3 && z < .64 || z > -.95 && z < -.52 ? .72 : 1); } return [X, Y, Z];
}
/** Knochengewichte: Nähe zur Strecke des Knochens, gemessen in dessen Dicke */
const S = { becken: [[0, 1.44, -.82], [0, 1.46, -.5], .22], lende: [[0, 1.46, -.42], [0, 1.5, .02], .3], brust: [[0, 1.44, .12], [0, 1.44, .55], .29], hals1: [[0, 1.38, .74], [0, 1.32, .98], .17], hals2: [[0, 1.42, 1.16], [0, 1.76, 1.4], .12], hals3: [[0, 1.92, 1.42], [0, 2.28, 1.42], .1], kopf: [[0, 2.42, 1.45], [0, 2.34, 1.82], .09], schulter: [[.19, 1.4, .49], [.2, 1.18, .42], .1], elle: [[.2, 1.1, .42], [.186, .68, .465], .075], knie: [[.186, .58, .47], [.185, .2, .44], .055], fuss: [[.185, .12, .45], [.185, .05, .56], .08], huefte: [[.17, 1.34, -.7], [.2, 1.05, -.6], .12], pfanne: [[.2, .97, -.62], [.18, .71, -.82], .075], sprung: [[.18, .62, -.84], [.18, .2, -.745], .05], huf: [[.18, .12, -.73], [.18, .05, -.62], .075], schweif: [[0, 1.46, -.97], [0, .96, -1.08], .05] };
function gewichte(p) {
  const L = []; KNOCHEN.forEach(([n], i) => { if (n === 'kiefer') return; const [b, s] = n.split('_'), [a, e, r] = S[b], v = s === 'r' ? -1 : 1, d = kegel(p[0], p[1], p[2], [a[0] * v, a[1], a[2]], [e[0] * v, e[1], e[2]], 0, 0) / r; if (s && p[0] * v < -.02) return; L.push([i, d]); }); L.sort((a, b) => a[1] - b[1]); const m = L[0][1]; let W = L.slice(0, 4).map(([i, d]) => [i, exp(-(d - m) * 3.2)]);
  if (p[1] > 2.2 && p[2] > 1.5) { const u = p[1] - MUND(p[2]), k = sm(1.52, 1.6, p[2]) * sm(.004, -.008, u); if (k > .001) { const s = W.reduce((a, b) => a + b[1], 0); W = [...W.slice(0, 3).map(([i, w]) => [i, w / s * (1 - k)]), [7, k]]; } else W = [[6, 1]]; }
  while (W.length < 4) W.push([0, 0]); const s = W.reduce((a, b) => a + b[1], 0); return W.map(([i, w]) => [i, w / s]);
}
/** Haarfarbe (linear): Sand, dunkler am Höcker, an Hals und Schopf; ganz dunkel heißt kein Haar */
function farbe(p, n) {
  const [x, y, z] = p, X = abs(x), r = .5 + .5 * sin(x * 23 + z * 11) * sin(y * 19 - z * 9); let c = [.37, .225, .115]; const mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t); c = mix(c, [.2, .105, .047], sm(1.78, 2.1, y) * sm(.5, .2, abs(z + .1)) * .75); c = mix(c, [.47, .32, .185], sm(1.4, 1.1, y) * sm(.2, .05, X) * .6); c = mix(c, [.45, .3, .17], sm(.9, .3, y) * .5); /* Mähne unter dem Hals und auf dem Schopf */ c = mix(c, [.17, .088, .04], sm(.93, 1.0, z) * sm(1.9, 1.3, y) * sm(.2, -.4, n[1] - n[2] * .2) * .7); c = mix(c, [.2, .1, .045], sm(2.5, 2.55, y) * sm(1.5, 1.42, z) * .8); c = c.map(q => q * (.86 + .28 * r));
  /* Schwielen: Brust, Knie, Ellbogen, Hinterknie */ const sch = max(sm(1.03, .985, y) * sm(.2, .1, hypot(X, z - .42)), sm(.09, .06, hypot(X - .186, (y - .62) * .8, z - .54)), sm(.085, .05, hypot(X - .2, y - .98, z + .53))); c = mix(c, [.07, .045, .032], sch); if (y < .03 && n[1] < -.4) c = [.03, .021, .016]; /* Zehennägel */ c = mix(c, [.012, .009, .008], sm(.022, .012, hypot(X - (z > 0 ? .185 : .18) - (X > (z > 0 ? .185 : .18) ? .046 : -.046), y - .05, z - (z > 0 ? .622 : -.565))));
  /* Lidrand, Nüstern, Lippen */ c = mix(c, [.012, .008, .006], sm(.034, .02, hypot(X - .094, y - 2.462, (z - 1.553) * .8))); c = mix(c, [.0075, .005, .004], sm(.022, .01, hypot((X - .046) * .8, (y - 2.345 - (z - 1.862) * .6) * 1.7, (z - 1.862) * .7))); c = mix(c, [.05, .03, .022], sm(.012, .003, abs(y - MUND(z))) * sm(1.62, 1.68, z)); if (y < 2.3 && z > 1.6 && y > 2.1) c = mix(c, [.43, .3, .19], .5); if (y < 1.2 && z < -1.0) c = mix(c, [.11, .06, .03], sm(1.15, 1.0, y)); return c;
}
/** Von einem Punkt in Richtung r nach außen gehen, bis die Haut d Meter zurückliegt */
const hinaus = (o, r, d) => { let t = .01; for (let i = 0; i < 90; i++) { const p = [o[0] + r[0] * t, o[1] + r[1] * t, o[2] + r[2] * t], f = form(...p) - d; if (abs(f) < .0006) return p; t += f < 0 ? max(.002, -f * .7) : -f * .7; } return [o[0] + r[0] * t, o[1] + r[1] * t, o[2] + r[2] * t]; };
/** Schlinge um den Körper: Mitte, zwei Richtungen quer dazu, Abstand zur Haut */
const schlinge = (o, a, b, d, n = 28) => [...Array(n)].map((_, i) => { const w = i / n * PI * 2; return hinaus(o, [0, 1, 2].map(k => a[k] * Math.cos(w) + b[k] * sin(w)), d); }), rund = L => L.map(p => p.map(q => +q.toFixed(3)));
/** Satteldecke: Reihen von vorn nach hinten, quer über den Höcker */
const decke = () => { const R = []; for (let i = 0; i <= 16; i++) { const z = .42 - i * .06; R.push(rund([...Array(19)].map((_, j) => { const w = (j / 18 - .5) * 3.5; return hinaus([0, 1.45, z], [sin(w), Math.cos(w), 0], .031); }))); } return R; };
const geschirr = () => { const q = (y, z) => { const l = hypot(y, z); return [0, y / l, z / l]; }; return { decke: decke(), gurt1: rund(schlinge([0, 1.42, .16], [1, 0, 0], [0, 1, 0], .034, 40)), gurt2: rund(schlinge([0, 1.46, -.36], [1, 0, 0], [0, 1, 0], .034, 40)), nase: rund(schlinge([0, 2.335, 1.7], [1, 0, 0], q(1, .3), .006)), genick: rund(schlinge([0, 2.4, 1.47], [1, 0, 0], q(1, -.55), .006)), hals: rund(schlinge([0, 2.1, 1.42], [1, 0, 0], [0, 0, 1], .012)) }; };
schreib('assets/models/kamel.bin', KNOCHEN, netz(form, ...gitter(), .024), farbe, gewichte, 10000, geschirr());
