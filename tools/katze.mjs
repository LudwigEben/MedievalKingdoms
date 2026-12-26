// Hauskatze aus einer Abstandsfunktion → assets/models/katze.bin. Aufruf: node tools/katze.mjs. Eigene Arbeit, keine fremden Vorlagen.
import { sm, kugel, kegel, vu, netz, schreib } from './haut.mjs';
const { max, min, hypot, exp, abs } = Math, H = .0076;
const SW = Array.from({ length: 7 }, (_, i) => ['schwanz_' + i, i ? 17 + i : 0, 0, .222 - i * .002, -.212 - i * .042]);
/** Knochen: Name, Elternteil, Gelenk in Metern am stehenden Tier (+z = vorn) */
export const KNOCHEN = [['becken', -1, 0, .212, -.14], ['lende', 0, 0, .22, -.045], ['brust', 1, 0, .218, .06], ['hals', 2, 0, .228, .135], ['kopf', 3, 0, .272, .196], ['kiefer', 4, 0, .258, .216],
  ...[['l', 1], ['r', -1]].flatMap(([n, s], i) => [['schulter_' + n, 2, s * .037, .196, .098], ['elle_' + n, 6 + i * 6, s * .04, .122, .072], ['pfote_' + n, 7 + i * 6, s * .036, .03, .094], ['huefte_' + n, 0, s * .036, .188, -.15], ['knie_' + n, 9 + i * 6, s * .046, .118, -.112], ['fuss_' + n, 10 + i * 6, s * .04, .068, -.2]]), ...SW];
export function form(x, y, z) {
  const X = abs(x);
  let d = kugel(X, y, z, 0, .198, -.135, .046, .054, .068); d = vu(d, kugel(X, y, z, 0, .186, -.03, .048, .05, .1), .03); d = vu(d, kugel(X, y, z, 0, .185, .075, .045, .058, .07), .03); d = vu(d, kugel(X, y, z, 0, .222, .08, .02, .022, .05), .025);
  d = vu(d, kegel(X, y, z, [0, .208, .11], [0, .262, .185], .037, .029), .026);
  let k = kugel(X, y, z, 0, .281, .208, .0385, .035, .041); k = vu(k, kugel(X, y, z, .018, .264, .225, .018, .0165, .02), .012); k = vu(k, kugel(X, y, z, .0085, .2605, .2475, .0115, .009, .011), .008); k = vu(k, kegel(X, y, z, [0, .287, .235], [0, .2695, .2555], .0125, .0062), .01); k = vu(k, kugel(X, y, z, 0, .2515, .238, .0105, .0085, .013), .006); k = max(k, -kugel(X, y, z, .0185, .2805, .2455, .0098, .0085, .0075)); d = vu(d, k, .016);
  { // Ohren: hohl, spitz, leicht nach außen
    const u = X - .0245, a = kegel(u * .92, y, (z - .196) * 1.7 + .196, [0, .298, .196], [.0095, .344, .1935], .0205, .003), b = kegel(u * .92, y, (z - .205) * 1.35 + .205, [.001, .301, .2125], [.0085, .336, .2045], .0135, .002); d = vu(d, max(a, -b), .006); }
  // Vorderbein
  let v = kugel(X, y, z, .036, .178, .09, .02, .042, .032); v = vu(v, kegel(X, y, z, [.039, .15, .08], [.04, .118, .073], .021, .0165), .014); v = vu(v, kegel(X, y, z, [.04, .12, .073], [.036, .034, .092], .0155, .0105), .012); v = vu(v, kugel(X, y, z, .036, .013, .103, .0145, .0125, .0185), .01); for (const q of [-.0075, 0, .0075]) v = vu(v, kugel(X, y, z, .036 + q, .009, .1165 - abs(q) * .4, .005, .0078, .0075), .003); d = vu(d, v, .016);
  // Hinterbein: steht auf den Zehen
  let n = kugel(X, y, z, .034, .172, -.142, .026, .05, .044); n = vu(n, kegel(X, y, z, [.042, .142, -.122], [.046, .115, -.115], .027, .02), .016); n = vu(n, kegel(X, y, z, [.046, .116, -.118], [.04, .07, -.196], .019, .0098), .013); n = vu(n, kegel(X, y, z, [.04, .069, -.198], [.039, .016, -.17], .0098, .0098), .008); n = vu(n, kugel(X, y, z, .039, .0125, -.156, .0138, .0115, .021), .009); for (const q of [-.007, 0, .007]) n = vu(n, kugel(X, y, z, .039 + q, .0085, -.1395 - abs(q) * .4, .0048, .0072, .0072), .003); d = vu(d, n, .018);
  // Schwanz
  d = vu(d, kegel(X, y, z, [0, .222, -.185], [0, .209, -.47], .0155, .0098), .014); d = vu(d, kugel(X, y, z, 0, .209, -.478, .0098, .0098, .014), .006); return max(d, -y + .001);
}
const lippe = z => .2562 + .0008 * sm(.225, .26, z);
const reihe = (a, b, f) => { const L = []; for (let q = a; q <= b; q += H * f(q)) L.push(q); return L; };
const K = kegel, STRECKE = { becken: [[0, .2, -.19], [0, .2, -.1], .05], lende: [[0, .19, -.08], [0, .19, .01], .048], brust: [[0, .19, .04], [0, .2, .1], .05], hals: [[0, .222, .125], [0, .255, .178], .034], kopf: [[0, .278, .2], [0, .268, .25], .032], schulter: [[.036, .19, .097], [.04, .128, .074], .02], elle: [[.04, .115, .073], [.036, .04, .092], .0135], pfote: [[.036, .02, .098], [.036, .008, .118], .013], huefte: [[.034, .178, -.146], [.045, .125, -.116], .026], knie: [[.046, .112, -.12], [.04, .074, -.192], .015], fuss: [[.04, .064, -.196], [.039, .008, -.145], .0125] };
function gewichte(p) {
  const L = []; KNOCHEN.forEach(([n, , jx, jy, jz], i) => { if (n === 'kiefer') return; let a, e, r, v = 1, s; const [b, q] = n.split('_'); if (b === 'schwanz') { a = [jx, jy, jz]; e = [jx, jy - .002, jz - .042]; r = .014; if (p[2] > -.195) return; } else { [a, e, r] = STRECKE[b]; s = q; v = s === 'r' ? -1 : 1; if (s && p[0] * v < -.004) return; } L.push([i, K(p[0], p[1], p[2], [a[0] * v, a[1], a[2]], [e[0] * v, e[1], e[2]], 0, 0) / r]); }); L.sort((a, b) => a[1] - b[1]); const m = L[0][1], W = L.slice(0, 4).map(([i, d]) => [i, exp(-(d - m) * 3.6)]);
  if (p[2] > .225 && abs(p[0]) < .016 && p[1] < lippe(p[2]) - .0004 && p[1] > .236) { const k = sm(.222, .234, p[2]); for (const w of W) w[1] *= 1 - k; W[3] = [5, k]; }
  while (W.length < 4) W.push([0, 0]); const S = W.reduce((a, b) => a + b[1], 0) || 1; return W.map(([i, w]) => [i, w / S]);
}
/** Grundfarbe (linear): grau-braun, helle Unterseite; Blau heller als Rot heißt weißes Fell. Streifen malt der Stoff (js/fell.js) */
function farbe(p, n) {
  const [x, y, z] = p, X = abs(x); let c = [.2, .142, .088]; const mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t), WS = [.66, .665, .68];
  c = mix(c, [.3, .235, .165], sm(.18, .14, y) * sm(.03, .0, X) * sm(-.2, -.1, z)); c = mix(c, WS, sm(.205, .175, y) * sm(.028, .014, X) * sm(.09, .125, z) * (z < .2 ? 1 : 0)); c = mix(c, WS, sm(.262, .2555, y) * sm(.205, .222, z)); c = mix(c, WS, sm(.0155, .009, X) * sm(.236, .246, z) * sm(.272, .264, y)); c = mix(c, WS, sm(.034, .024, y) * (z > 0 ? 1 : sm(.026, .018, y))); if (y > .1 && z < .2 && z > .1 && y < .24 && X < .02 && n[2] > .2) c = mix(c, WS, .8);
  { const u = X - .0245, hohl = K(u * .92, y, (z - .205) * 1.35 + .205, [.001, .301, .2125], [.0085, .336, .2045], .0135, .002); if (y > .3 && hohl < .0022) c = [.012, .0062, .0052]; } // Ohrmuschel: kaum Haar
  { const a = hypot(X - .0172, y - .2805, z - .2415); c = mix(c, [.0028, .002, .0016], sm(.0135, .0105, a)); } // Augenrand
  c = mix(c, [.0034, .0016, .0015], sm(.2545, .2575, z) * sm(.2655, .268, y) * sm(.0068, .005, X)); if (abs(y - lippe(z)) < .0011 && z > .236 && X < .015) c = [.003, .0018, .0016]; if (y < .0035 && n[1] < -.4) c = [.0035, .002, .002]; return c.map(q => max(.0012, min(1, q)));
}
schreib('assets/models/katze.bin', KNOCHEN, netz(form, reihe(-.08, .08, () => .9), reihe(-.008, .356, y => y < .04 ? .6 : y > .245 ? .62 : 1), reihe(-.5, .285, z => z > .185 ? .55 : z > .06 && z < .13 || z > -.21 && z < -.13 ? .8 : 1), H), farbe, gewichte, 60000);
