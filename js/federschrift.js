// Federschrift: Buchstaben als Züge einer breiten Feder, nach dem Vorbild der karolingischen Minuskel. Dieselbe Feder führt der Spieler
const { sin, cos, min, max, PI, floor, hypot, abs } = Math;
/** Züge je Buchstabe: Punkte mit x-Höhe 1, Grundlinie 0, Oberlängen bis 1.9. b: Dickte; '|' am Zeichen: Schluss-s, sonst langes s */
export const LETTER = {
  a: { b: .84, z: [[.14, .88, .32, 1, .5, .9, .55, .6, .55, .14, .66, .01, .78, .1], [.54, .58, .32, .5, .12, .3, .14, .06, .34, .02, .54, .2]] },
  b: { b: .8, z: [[.08, 1.84, .15, 1.9, .15, 1, .15, .16, .34, 0, .58, .14, .66, .5, .56, .86, .36, .96, .16, .74]] },
  c: { b: .66, z: [[.6, .82, .46, 1, .2, .84, .1, .46, .2, .1, .42, 0, .62, .14]] },
  d: { b: .84, z: [[.6, .8, .4, 1, .17, .8, .1, .4, .22, .04, .42, .04, .6, .28], [.55, 1.84, .62, 1.9, .62, 1, .62, .14, .74, .01, .84, .08]] },
  e: { b: .7, z: [[.13, .5, .4, .56, .58, .72, .48, .97, .28, .95, .11, .62, .14, .2, .36, 0, .63, .15]] },
  f: { b: .54, z: [[.62, 1.76, .46, 1.92, .3, 1.7, .26, 1.2, .26, .5, .25, 0], [.04, .98, .54, .98]] },
  g: { b: .74, z: [[.56, .86, .36, 1, .14, .84, .16, .58, .36, .48, .54, .6, .57, .86], [.34, .48, .2, .34, .36, .2, .6, .06, .62, -.26, .42, -.54, .18, -.5, .06, -.3], [.52, .94, .74, 1]] },
  h: { b: .82, z: [[.08, 1.84, .15, 1.9, .15, 1, .15, 0], [.15, .72, .36, .98, .56, .86, .6, .5, .58, .16, .68, .01, .78, .08]] },
  i: { b: .4, z: [[.05, .88, .16, .98, .16, .5, .16, .1, .28, .01, .38, .1]] },
  l: { b: .4, z: [[.07, 1.84, .15, 1.9, .15, 1, .15, .12, .27, .01, .37, .1]] },
  m: { b: 1.14, z: [[.04, .88, .14, .98, .14, .5, .14, 0], [.14, .74, .32, .98, .47, .84, .48, .5, .48, 0], [.48, .74, .66, .98, .81, .84, .82, .5, .82, .12, .93, .01, 1.03, .09]] },
  n: { b: .84, z: [[.05, .88, .15, .98, .15, .5, .15, 0], [.15, .74, .36, .98, .54, .84, .56, .5, .56, .12, .67, .01, .78, .09]] },
  o: { b: .76, z: [[.38, .99, .16, .82, .09, .46, .2, .08, .4, .01, .6, .2, .65, .56, .54, .9, .36, .98]] },
  p: { b: .8, z: [[.05, .88, .16, .98, .16, .4, .16, -.72], [.16, .74, .38, .99, .6, .82, .65, .46, .52, .08, .34, .01, .17, .16]] },
  q: { b: .82, z: [[.58, .84, .38, 1, .16, .82, .1, .42, .22, .05, .42, .04, .58, .26], [.6, .96, .6, .4, .6, -.72]] },
  r: { b: .56, z: [[.05, .88, .16, .98, .16, .5, .16, 0], [.16, .68, .34, .97, .54, .88]] },
  s: { b: .5, z: [[.54, 1.74, .4, 1.9, .25, 1.72, .2, 1.2, .2, .5, .19, 0], [.05, .9, .2, .99]] },
  '|': { b: .64, z: [[.54, .85, .36, .99, .15, .84, .24, .6, .46, .42, .54, .18, .36, .01, .09, .12]] },
  t: { b: .6, z: [[.03, .97, .56, .97], [.26, .97, .16, .62, .17, .16, .34, .01, .54, .13]] },
  u: { b: .84, z: [[.05, .88, .14, .98, .14, .5, .17, .12, .34, .01, .56, .24], [.57, .98, .57, .5, .57, .12, .68, .01, .79, .09]] },
  x: { b: .7, z: [[.03, .9, .16, .97, .32, .6, .5, .1, .66, .03], [.62, .96, .44, .72, .2, .18, .02, -.06]] },
  y: { b: .76, z: [[.05, .9, .16, .97, .24, .6, .36, .1], [.66, .98, .5, .5, .34, -.1, .16, -.56, .02, -.6]] },
  z: { b: .64, z: [[.08, .8, .14, .95, .56, .93, .3, .5, .06, .05, .3, .1, .6, .04]] },
  '.': { b: .3, z: [[.1, .06, .16, .02]] }, '·': { b: .34, z: [[.12, .5, .18, .46]] }, '-': { b: .5, z: [[.06, .5, .42, .54]] },
  A: { b: 1.1, z: [[.08, .06, .3, .9, .56, 1.6, .62, 1.62, .78, .8, .98, 0], [.24, .56, .82, .56]] },
  B: { b: .96, z: [[.16, 1.6, .16, .8, .16, 0], [.06, 1.56, .5, 1.6, .7, 1.24, .52, .88, .2, .84], [.2, .84, .62, .82, .82, .44, .6, .04, .1, .02]] },
  C: { b: .9, z: [[.78, 1.38, .52, 1.6, .22, 1.32, .1, .8, .22, .22, .52, 0, .82, .22]] },
  D: { b: 1.02, z: [[.18, 1.56, .18, .8, .18, .04], [.04, 1.54, .46, 1.6, .82, 1.2, .88, .72, .74, .2, .42, 0, .06, .04]] },
  F: { b: .86, z: [[.2, 1.56, .2, .8, .2, -.1], [.04, 1.5, .4, 1.62, .82, 1.54], [.2, .86, .62, .9]] },
  I: { b: .5, z: [[.05, 1.48, .22, 1.6, .24, 1.1, .24, .5, .22, .02, .06, -.12]] },
  M: { b: 1.3, z: [[.12, 0, .2, .8, .24, 1.56], [.24, 1.5, .44, .7, .6, .3], [.6, .3, .82, .9, 1, 1.58], [1, 1.58, 1.02, .8, 1.06, 0]] },
  O: { b: 1, z: [[.5, 1.6, .2, 1.34, .1, .8, .22, .22, .5, 0, .8, .26, .88, .84, .76, 1.36, .48, 1.6]] },
  P: { b: .9, z: [[.18, 1.56, .18, .8, .18, -.1], [.04, 1.52, .48, 1.62, .78, 1.3, .7, .9, .42, .72, .2, .78]] },
  T: { b: .94, z: [[.04, 1.44, .22, 1.58, .56, 1.52, .9, 1.6], [.46, 1.52, .4, .9, .44, .2, .62, .01, .8, .14]] },
  U: { b: 1.04, z: [[.06, 1.48, .2, 1.58, .2, .8, .26, .16, .5, 0, .78, .3], [.8, 1.58, .8, .7, .82, .1, .98, .06]] },
  E: { b: .9, z: [[.76, 1.4, .5, 1.6, .2, 1.3, .1, .8, .22, .24, .5, 0, .8, .22], [.12, .82, .66, .86]] },
  G: { b: 1.02, z: [[.8, 1.36, .54, 1.6, .22, 1.32, .1, .8, .22, .22, .52, 0, .8, .2], [.56, .66, .82, .68, .82, .3, .78, -.3]] },
  H: { b: 1, z: [[.16, 1.6, .16, .8, .16, 0], [.16, .7, .5, 1, .78, .76, .8, .3, .72, -.2]] },
  K: { b: .96, z: [[.16, 1.6, .16, .8, .16, 0], [.78, 1.54, .5, 1.1, .2, .8, .52, .5, .9, .02]] },
  L: { b: .82, z: [[.16, 1.6, .16, .8, .16, .06, .5, .02, .8, .14]] },
  N: { b: 1.06, z: [[.14, 0, .14, .8, .14, 1.56], [.14, 1.5, .5, .8, .84, .06], [.86, 1.6, .86, .8, .86, 0]] },
  R: { b: .96, z: [[.16, 1.6, .16, .8, .16, 0], [.06, 1.54, .5, 1.6, .74, 1.22, .54, .82, .2, .8], [.4, .8, .62, .4, .92, .02]] },
  W: { b: 1.3, z: [[.06, 1.52, .2, 1.58, .24, .7, .4, .04, .6, .5, .64, 1.5], [.64, 1.5, .66, .7, .84, .04, 1.06, .5, 1.12, 1.56]] },
  S: { b: .84, z: [[.72, 1.36, .48, 1.6, .18, 1.38, .26, 1, .58, .7, .72, .34, .46, 0, .1, .2]] }
};
/** Glatte Kurve durch die Punkte eines Zugs */
export function kurve(P, n = 9) { const o = [], m = P.length / 2, g = i => { i = max(0, min(m - 1, i)); return [P[i * 2], P[i * 2 + 1]]; }; for (let i = 0; i < m - 1; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let k = 0; k < n; k++) { const t = k / n, u = t * t, v = u * t, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * v); o.push([f(0), f(1)]); } } o.push(g(m - 1)); return o; }
const FERTIG = {}; export const zuege = b => FERTIG[b] ??= (LETTER[b] || LETTER['.']).z.map(z => kurve(z));
/** Buchstabenfolge eines Worts: langes s im Wort, rundes am Ende */
export const buchstaben = w => [...w].map((c, i, L) => c === 's' && (i === L.length - 1 || !/[a-z]/.test(L[i + 1])) ? '|' : c === 'v' ? 'u' : c === 'k' ? 'c' : c);
export const dickte = (w, s, sp = .1) => buchstaben(w).reduce((a, c) => a + (c === ' ' ? .5 : (LETTER[c] || LETTER['.']).b + sp) * s, 0);
/** Breite Feder: Fläche zwischen zwei Lagen der Schneide. b: Federbreite, w: Winkel der Schneide zur Zeile */
export function strich(g, L, b, w = .62) { const nx = cos(w) * b / 2, ny = -sin(w) * b / 2; g.beginPath(); for (let i = 0; i < L.length - 1; i++) { const [x0, y0] = L[i], [x1, y1] = L[i + 1]; g.moveTo(x0 - nx, y0 - ny); g.lineTo(x0 + nx, y0 + ny); g.lineTo(x1 + nx, y1 + ny); g.lineTo(x1 - nx, y1 - ny); g.closePath(); } g.fill('nonzero'); g.lineWidth = max(.7, b * .2); g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (const [x, y] of L) g.lineTo(x, y); g.stroke(); }
/** Einen Buchstaben setzen; s: x-Höhe in Bildpunkten, (x, y): Anfang auf der Grundlinie */
export function setze(g, c, x, y, s, o = {}) { const R = o.R, j = o.zitter || 0; for (const z of zuege(c)) { const dx = R ? (R() - .5) * j : 0, dy = R ? (R() - .5) * j : 0; strich(g, z.map(([a, b], i) => [x + (a + dx + (j ? sin(i * .35 + dx * 40) * j * .3 : 0)) * s, y - (b + dy + (j ? cos(i * .3 + dy * 40) * j * .3 : 0)) * s]), (o.feder || .19) * s, o.w); } }
/** Ein Wort schreiben, liefert die x-Stelle danach; o: { R, zitter, feder, sp, farbe: [r, g, b], hell: Farbe bei wenig Tinte, stark(i), je(c, i, x) } */
export function wort(g, w, x, y, s, o = {}) { const F = o.farbe || [43, 27, 16], H = o.hell || F; buchstaben(w).forEach((c, i) => { if (c === ' ') { x += .5 * s; return; } const k = (o.R ? o.R() * .7 : 0) + (o.stark ? 1 - o.stark(i) : 0); g.fillStyle = g.strokeStyle = `rgb(${F.map((q, j) => q + (H[j] - q) * min(1, k) | 0)})`; o.je?.(c, i, x); setze(g, c, x, y, s, o); x += ((LETTER[c] || LETTER['.']).b + (o.sp ?? .1)) * s; }); return x; }
/** Züge des Spielers als kurze Zeichenkette sichern: je Punkt zwei Zeichen, Züge durch Leerzeichen getrennt; Feld −.5 bis 2.5 */
const AB = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', q6 = v => AB[max(0, min(63, floor((v + 1) / 3.2 * 64)))], v6 = c => (AB.indexOf(c) + .5) / 64 * 3.2 - 1;
export const packe = Z => Z.map(z => { let o = '', l = null; z.forEach((p, i) => { if (l && i < z.length - 1 && hypot(p[0] - l[0], p[1] - l[1]) < .075) return; l = p; o += q6(p[0]) + q6(p[1]); }); return o; }).join(' ');
export const entpacke = t => !t ? [] : t.split(' ').filter(Boolean).map(z => { const P = []; for (let i = 0; i + 1 < z.length; i += 2) P.push(v6(z[i]), v6(z[i + 1])); return P.length > 2 ? kurve(P, 5) : [[P[0], P[1]], [P[0] + .02, P[1]]]; });
// ---------------------------------------------------------------- Freie Handschrift erkennen
export const lang = P => { let l = 0; for (let i = 1; i < P.length; i++) l += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };
/** Abstand des Punkts p von der Strecke a–b */
export const abstand = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = x * x + y * y, t = l ? max(0, min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / l)) : 0; return hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
/** Wie man heute schreibt: andere Formen neben der karolingischen */
const HEUTE = {
  a: [[[.62, .85, .4, 1, .12, .75, .1, .3, .3, 0, .55, .2, .62, .9, .62, .3, .7, 0]], [[.6, .85, .38, 1, .1, .5, .3, 0, .6, .3], [.62, 1, .62, .5, .66, 0]]],
  c: [[[.62, .85, .36, 1, .1, .5, .34, 0, .64, .12]]], d: [[[.6, .8, .36, 1, .1, .5, .3, 0, .6, .25], [.62, 1.9, .62, 1, .62, 0]]],
  e: [[[.1, .5, .35, .5, .62, .55, .58, .85, .36, 1, .1, .6, .16, .15, .4, 0, .66, .12]], [[.62, .8, .36, 1, .1, .5, .36, 0, .64, .14], [.12, .5, .56, .5]]],
  f: [[[.6, 1.8, .4, 1.9, .28, 1.5, .28, .7, .28, 0], [.05, 1, .55, 1]]], i: [[[.15, 1, .15, .5, .15, 0]], [[.15, 1, .15, .5, .15, 0], [.15, 1.4, .17, 1.42]]],
  l: [[[.15, 1.9, .15, 1, .15, 0]], [[.05, .3, .4, 1.3, .3, 1.9, .14, 1.4, .14, .3, .3, 0, .45, .15]]], r: [[[.1, 1, .1, .5, .1, 0], [.1, .6, .3, .95, .5, .95]]],
  s: [[[.54, .85, .36, 1, .12, .8, .3, .55, .52, .3, .36, 0, .08, .12]]], '|': [[[.56, .88, .34, 1, .12, .8, .3, .55, .54, .28, .34, 0, .08, .12]]],
  t: [[[.28, 1.6, .26, .9, .28, .15, .42, 0, .58, .12], [.02, 1.05, .56, 1.05]], [[.28, 1.9, .28, 1, .28, 0], [0, 1.2, .56, 1.2]], [[.45, 1.9, .3, 1, .24, .2, .4, 0, .62, .08], [.02, 1.15, .6, 1.12]]],
  u: [[[.1, 1, .1, .4, .3, 0, .56, .3, .6, 1, .6, .4, .66, 0]]], n: [[[.1, 1, .1, .5, .1, 0, .12, .6, .35, 1, .56, .7, .58, 0]]], x: [[[.05, 1, .35, .5, .62, 0], [.62, 1, .35, .5, .05, 0]]], p: [[[.1, 1, .1, .2, .1, -.8], [.1, .7, .35, 1, .62, .6, .4, 0, .12, .2]]]
};
const FORM = {}; const formen = c => FORM[c] ??= [zuege(c), ...(HEUTE[c] || []).map(F => F.map(z => kurve(z)))];
const kasten = P => { let a = 9e9, b = 9e9, c = -9e9, d = -9e9; for (const [x, y] of P) { a = min(a, x); c = max(c, x); b = min(b, y); d = max(d, y); } return [a, b, c - a, d - b]; };
/** Gleichmäßig dichte Punkte auf einem Zug, dazu die Strichrichtung (sin, cos des doppelten Winkels: hin und zurück ist dasselbe) */
const dicht = (P, w) => { const o = [[...P[0]]]; let r = w; for (let i = 1; i < P.length; i++) { let a = P[i - 1]; const b = P[i]; let l = hypot(b[0] - a[0], b[1] - a[1]); while (l >= r && l > 0) { const t = r / l; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; o.push(a); l -= r; r = w; } r -= l; } return o.map((p, i) => { const u = o[max(0, i - 1)], v = o[min(o.length - 1, i + 1)], w = 2 * Math.atan2(v[1] - u[1], v[0] - u[0]); return [p[0], p[1], cos(w), sin(w)]; }); };
/** Deckt sich die Schrift Z mit der Vorlage V, wenn beide auf dieselbe Größe gebracht sind? Lage und Größe sind frei, das Seitenverhältnis in Grenzen */
function deckt(V, Z) {
  const A = V.flat(), k = kasten(A), B = Z.flat(), m = kasten(B); if (m[3] < .3 && m[2] < .3) return 9; let sx = k[2] / max(m[2], .05), sy = k[3] / max(m[3], .05); const g = Math.sqrt(sx * sy); sx = max(g * .68, min(g * 1.47, sx)); sy = max(g * .68, min(g * 1.47, sy));
  const mx = m[0] + m[2] / 2, my = m[1] + m[3] / 2, kx = k[0] + k[2] / 2, ky = k[1] + k[3] / 2, Y = Z.flatMap(z => dicht(z.map(([x, y]) => [(x - mx) * sx + kx, (y - my) * sy + ky]), .07)), W = V.flatMap(z => dicht(z, .07)), nah = (P, Q) => { let s = 0, w = 0; for (const p of P) { let d = 9; for (const q of Q) { const e = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + .035 * (1 - p[2] * q[2] - p[3] * q[3]); if (e < d) d = e; } d = Math.sqrt(d); s += min(.6, d); if (d > .27) w++; } return [s / P.length, w / P.length]; }, [a, u] = nah(W, Y), [b, v] = nah(Y, W); return max(a, b) + max(0, u - .1) + max(0, v - .14);
}
/** L: Buchstaben mit c und x, Z: Züge in x-Höhen. Jede Schreibweise der Buchstaben wird probiert */
export function gleicht(L, Z, grenze = .15) {
  if (!Z.length) return false; let W = [[]]; for (const q of L) { const F = formen(q.c); W = W.length * F.length > 24 ? W.map(w => [...w, ...F[0].map(z => z.map(([a, b]) => [a + q.x, b]))]) : W.flatMap(w => F.map(f => [...w, ...f.map(z => z.map(([a, b]) => [a + q.x, b]))])); }
  return min(...W.map(w => deckt(w, Z))) < grenze;
}
export const guete = (L, Z) => { for (let i = 0; i < 40; i++) if (gleicht(L, Z, i / 40)) return i / 40; return 1; };
void PI; void abs; void floor;
