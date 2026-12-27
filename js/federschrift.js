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
void PI; void abs;
