// Braunbär aus einer Abstandsfunktion formen: glatte Haut, Knochengewichte, Farben → assets/models/baer.bin
// Aufruf: node tools/baer.mjs [Gitter in m]. Eigene Arbeit, keine fremden Vorlagen.
import fs from 'fs';
const { sqrt, max, min, hypot, exp, abs, sin, PI } = Math, H = +(process.argv[2] || .0235), sm = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Knochen: Name, Elternteil, Gelenk in Metern am stehenden Tier (+z = vorn) */
export const KNOCHEN = [['becken', -1, 0, .79, -.44], ['lende', 0, 0, .845, -.14], ['brust', 1, 0, .85, .2], ['hals', 2, 0, .85, .5], ['kopf', 3, 0, .875, .73], ['kiefer', 4, 0, .815, .785],
  ...[['l', 1], ['r', -1]].flatMap(([n, s], i) => [['schulter_' + n, 2, s * .165, .76, .33], ['elle_' + n, 6 + i * 6, s * .2, .47, .26], ['pfote_' + n, 7 + i * 6, s * .185, .115, .325], ['huefte_' + n, 0, s * .15, .71, -.47], ['knie_' + n, 9 + i * 6, s * .205, .425, -.335], ['fuss_' + n, 10 + i * 6, s * .185, .1, -.555]])];
const kugel = (x, y, z, cx, cy, cz, rx, ry, rz) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k = hypot(a, b, c), q = hypot(a / rx, b / ry, c / rz); return q ? k * (k - 1) / q : -min(rx, ry, rz); };
const kegel = (x, y, z, a, b, r0, r1) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = max(0, min(1, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz))); return hypot(px - dx * t, py - dy * t, pz - dz * t) - (r0 + (r1 - r0) * t); };
const vu = (a, b, k) => { const h = max(0, min(1, .5 + .5 * (b - a) / k)); return b + (a - b) * h - k * h * (1 - h); };
export function form(x, y, z) {
  const s = x < 0 ? -1 : 1, X = abs(x); void s;
  // Rumpf: Kruppe, Bauch, Brust, Widerrist
  let d = kugel(X, y, z, 0, .755, -.45, .235, .25, .3); d = vu(d, kugel(X, y, z, 0, .74, -.1, .245, .265, .42), .1); d = vu(d, kugel(X, y, z, 0, .755, .25, .22, .275, .29), .1); d = vu(d, kugel(X, y, z, 0, .94, .25, .1, .115, .2), .11);
  // Hals und Kopf
  let h = kegel(X, y, z, [0, .84, .4], [0, .865, .7], .2, .142); d = vu(d, h, .1); let k = kugel(X, y, z, 0, .885, .765, .137, .128, .15); k = vu(k, kugel(X, y, z, .078, .845, .765, .066, .075, .09), .045); k = vu(k, kegel(X, y, z, [0, .868, .86], [0, .845, 1.045], .076, .05), .05); k = vu(k, kugel(X, y, z, .026, .84, 1.035, .036, .034, .04), .03); k = vu(k, kugel(X, y, z, 0, .935, .84, .075, .04, .06), .05); d = vu(d, k, .055);
  // Unterkiefer liegt an, der Spalt wird unten gerechnet
  const kf = kegel(X, y, z, [0, .8, .82], [0, .802, .995], .05, .03); d = vu(d, kf, .012);
  // Ohren
  const o = max(kugel(X, y, z, .112, .995, .728, .052, .055, .034), -kugel(X, y, z, .121, 1.0, .766, .033, .037, .03)); d = vu(d, o, .02);
  // Vorderbein
  let v = kugel(X, y, z, .165, .72, .32, .105, .185, .155); v = vu(v, kegel(X, y, z, [.185, .62, .3], [.2, .45, .27], .1, .082), .06); v = vu(v, kegel(X, y, z, [.2, .45, .27], [.187, .15, .32], .082, .062), .05); v = vu(v, kugel(X, y, z, .188, .07, .37, .074, .056, .112), .05); for (const q of [-.048, -.016, .016, .048]) v = vu(v, kugel(X, y, z, .19 + q, .043, .463 - abs(q) * .35, .019, .031, .034), .014); d = vu(d, v, .055);
  // Hinterbein: ganze Sohle am Boden
  let n = kugel(X, y, z, .15, .64, -.43, .125, .215, .2); n = vu(n, kegel(X, y, z, [.185, .5, -.38], [.205, .41, -.36], .115, .095), .06); n = vu(n, kegel(X, y, z, [.205, .41, -.37], [.187, .13, -.53], .09, .058), .05); n = vu(n, kegel(X, y, z, [.186, .062, -.565], [.19, .052, -.37], .052, .05), .045); n = vu(n, kugel(X, y, z, .19, .055, -.37, .07, .046, .075), .04); for (const q of [-.045, -.015, .015, .045]) n = vu(n, kugel(X, y, z, .19 + q, .038, -.292 - abs(q) * .35, .018, .028, .032), .013); d = vu(d, n, .055);
  // Stummelschwanz
  d = vu(d, kegel(X, y, z, [0, .8, -.72], [0, .735, -.79], .045, .03), .04); return max(d, -y + .004);
}
/** Maulspalt: Punkt über (+) oder unter (−) der Lippenlinie */
const lippe = (z) => .822 - .012 * sm(.84, 1.06, z);
function gitter() {
  const X = [], Y = [], Z = []; for (let x = -.38; x <= .38; x += H * .95) X.push(x); for (let y = -.03; y <= 1.1;) { Y.push(y); y += H * (y < .13 ? .62 : y > .75 ? .8 : 1.15); } for (let z = -.86; z <= 1.13;) { Z.push(z); z += H * (z > .62 ? .56 : z > .3 && z < .52 || z > -.42 && z < -.24 ? .8 : 1.15); } return [X, Y, Z];
}
export function haut() {
  const [X, Y, Z] = gitter(), nx = X.length, ny = Y.length, nz = Z.length, F = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k); for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[id(i, j, k)] = form(X[i], Y[j], Z[k]);
  const V = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const c = [], w = []; let m = 0; for (let q = 0; q < 8; q++) { const a = i + (q & 1), b = j + (q >> 1 & 1), e = k + (q >> 2); c.push(F[id(a, b, e)]); w.push([X[a], Y[b], Z[e]]); if (c[q] < 0) m |= 1 << q; } if (!m || m === 255) continue; let n = 0; const p = [0, 0, 0]; for (const [a, b] of E) if (c[a] < 0 !== c[b] < 0) { const t = c[a] / (c[a] - c[b]); for (let q = 0; q < 3; q++) p[q] += w[a][q] + (w[b][q] - w[a][q]) * t; n++; } V[id(i, j, k)] = P.length; P.push(p.map(q => q / n)); }
  const vier = (a, b, c, d, um) => { if (min(a, b, c, d) < 0) return; um ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); }; for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const f = F[id(i, j, k)] < 0; if (f !== F[id(i + 1, j, k)] < 0) vier(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], !f); if (f !== F[id(i, j + 1, k)] < 0) vier(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], !f); if (f !== F[id(i, j, k + 1)] < 0) vier(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], !f); }
  const grad = (x, y, z, e = .002) => { const a = form(x + e, y, z) - form(x - e, y, z), b = form(x, y + e, z) - form(x, y - e, z), c = form(x, y, z + e) - form(x, y, z - e), l = hypot(a, b, c) || 1; return [a / l, b / l, c / l, l / (2 * e)]; }; const N = []; P.forEach((p, i) => { for (let q = 0; q < 3; q++) { const g = grad(...p), f = form(...p) / max(.35, g[3]); for (let c = 0; c < 3; c++) p[c] -= g[c] * max(-.012, min(.012, f)) * .85; } N[i] = grad(...p, .006).slice(0, 3); }); return { P, N, I };
}
/** Knochengewichte: Nähe zur Strecke des Knochens, gemessen in dessen Dicke */
const STRECKE = { becken: [[0, .76, -.62], [0, .77, -.3], .2], lende: [[0, .77, -.26], [0, .78, .02], .21], brust: [[0, .8, .1], [0, .84, .38], .2], hals: [[0, .85, .47], [0, .87, .66], .15], kopf: [[0, .89, .76], [0, .86, 1.04], .1], schulter: [[.17, .74, .33], [.2, .49, .27], .085], elle: [[.2, .45, .26], [.187, .16, .31], .06], pfote: [[.187, .09, .34], [.19, .045, .47], .05], huefte: [[.155, .66, -.45], [.2, .45, -.35], .1], knie: [[.205, .4, -.36], [.187, .14, -.53], .06], fuss: [[.186, .07, -.57], [.19, .045, -.3], .045] };
function gewichte(p) {
  const L = []; KNOCHEN.forEach(([n], i) => { if (n === 'kiefer') return; const [b, s] = n.split('_'), [a, e, r] = STRECKE[b], v = s === 'r' ? -1 : 1, d = kegel(p[0], p[1], p[2], [a[0] * v, a[1], a[2]], [e[0] * v, e[1], e[2]], 0, 0) / r; if (s && p[0] * v < -.02) return; L.push([i, d]); }); L.sort((a, b) => a[1] - b[1]); const m = L[0][1], W = L.slice(0, 4).map(([i, d]) => [i, exp(-(d - m) * 3.4)]); // Unterkiefer
  if (p[2] > .8 && abs(p[0]) < .075) { const u = (p[1] - lippe(p[2])), k = sm(.8, .85, p[2]) * sm(.004, -.006, u) * sm(.735, .755, p[1]); if (k > 0) { for (const w of W) w[1] *= 1 - k; W[3] = [5, k * (W[0][1] + W[1][1] + W[2][1]) / max(1e-6, 1 - k) || 1]; if (k > .999) { W.splice(0, 4, [5, 1], [4, 0], [3, 0], [2, 0]); } } }
  while (W.length < 4) W.push([0, 0]); const S = W.reduce((a, b) => a + b[1], 0); return W.map(([i, w]) => [i, w / S]);
}
/** Haarfarbe (linear); ganz dunkel heißt: kein Haar */
function farbe(p, n) {
  const [x, y, z] = p, X = abs(x), r = .5 + .5 * sin(x * 31 + z * 17) * sin(y * 27 - z * 13); let c = [.074, .04, .021]; const mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t); c = mix(c, [.118, .07, .037], sm(.75, 1.02, y) * .8 * sm(-.7, .1, z)); c = mix(c, [.036, .021, .013], sm(.5, .2, y)); c = mix(c, [.05, .027, .015], sm(.72, .5, y) * .5); c = c.map(q => q * (.86 + .28 * r));
  if (z > .84) c = mix(c, [.092, .062, .038], sm(.87, .96, z) * sm(.12, .04, X)); /* Ohren dunkler und kurz */ if (y > .955 && z < .79 && X > .06) c = mix(c, [.022, .013, .008], sm(.955, .985, y)); /* Augenrand ohne Haar */ { const a = hypot(X - .071, y - .905, z - .878); c = mix(c, [.0032, .002, .0015], sm(.034, .021, a)); } /* Nasenspiegel und Lippen */ c = mix(c, [.0035, .0026, .0024], sm(1.062, 1.076, z) * sm(.835, .845, y)); c = mix(c, [.0034, .0022, .002], sm(.009, .003, abs(y - lippe(z) + .004)) * sm(.86, .88, z) * sm(.075, .06, X)); if (y < .02 && n[1] < -.5) c = [.0025, .002, .0018]; return c;
}
if (process.argv[1]?.endsWith('baer.mjs')) {
  const { P, N, I } = haut(), n = P.length, m = I.length, kopf = { n, m, knochen: KNOCHEN.map(k => [k[0], k[1], ...k.slice(2)]) }, J = Buffer.from(JSON.stringify(kopf)), pad = (4 - J.length % 4) % 4, B = [Buffer.alloc(4), J, Buffer.alloc(pad, 32)]; B[0].writeUInt32LE(J.length + pad);
  const pos = new Int16Array(n * 3), nor = new Int8Array(n * 4), col = new Uint8Array(n * 4), ji = new Uint8Array(n * 4), jw = new Uint8Array(n * 4), ix = new Uint16Array(m + m % 2); if (n > 65535) throw new Error('zu viele Punkte'); P.forEach((p, i) => { for (let c = 0; c < 3; c++) { pos[i * 3 + c] = Math.round(p[c] * 20000); nor[i * 4 + c] = Math.round(N[i][c] * 127); } farbe(p, N[i]).forEach((q, c) => { col[i * 4 + c] = Math.round(sqrt(q) * 255); }); const W = gewichte(p); W.forEach(([a, w], c) => { ji[i * 4 + c] = a; jw[i * 4 + c] = Math.round(w * 255); }); }); ix.set(I); const po = new Int16Array(n * 3 + (n * 3) % 2); po.set(pos);
  for (const a of [po, nor, col, ji, jw, ix]) B.push(Buffer.from(a.buffer)); const o = Buffer.concat(B); fs.writeFileSync('assets/models/baer.bin', o); console.log(n, 'Punkte', m / 3, 'Dreiecke', (o.length / 1024).toFixed(0), 'KB');
}
