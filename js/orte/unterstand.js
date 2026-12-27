// Unterstand an der Bergstraße: vier Pfosten, ein Pultdach, eine Bretterwand gegen den Westwind, Bank und Feuerstelle. Offen zur Straße
import { boxG, latheG } from '../build.js'; import { Bau } from '../bauhof.js';
const PI = Math.PI, { sin, cos } = Math, GRAU = [.62, .57, .5], DUNKEL = [.46, .4, .34];
/** Eigene Maße: +z zeigt zur Straße (nach Osten), x läuft nach Süden … Norden; hinten die Wand */
export const US = { x: 262, z: -95, ry: PI / 2, b: 2.3, t: 1.35, hv: 2.55, hh: 1.95, feuer: [.35, .72], bank: .45, bz: -.95 };
export function bauUnterstand(W) {
  const F = W.frame(US.x, US.z, US.ry), B = W.B, T = W.t, b = new Bau(W, F, { mat: 'plank', tint: GRAU, th: .12 }), { b: X, t: Z, hv, hh } = US;
  W.avoid.push([US.x, US.z, 6.5], [US.x + 6, US.z, 5, true]); T.clearRaum?.({ x: US.x, z: US.z, c: F.c, s: F.s, hw: X + .3, hd: Z + .3 }, .5); for (const [u, v, r] of [[0, 2.6, 1.8], [.4, 4.6, 1.7], [3.4, .6, 1.7]]) T.zertreten(...F.p(u, v), r)(true); T.clearGrass(...F.p(US.feuer[0], US.feuer[1] + .3), 1.1);
  const lehn = [.02, -.015, .01, -.02]; [[-X, -Z], [X, -Z], [-X, Z], [X, Z]].forEach(([x, z], i) => { b.box(.15, (z < 0 ? hh : hv) + .5, .15, 'beam', x, -.5, z, lehn[i], { tint: DUNKEL }); W.solid(F, x, z, .09, .09, -1, 2.4, 0, { cam: false }); });
  for (const [z, h] of [[-Z, hh], [Z, hv]]) b.box(X * 2 + .5, .14, .13, 'beam', 0, h - .02, z, 0, { tint: DUNKEL }); b.pult(-X, -Z, X, Z, hh + .1, hv + .1, 's', { mat: 'shingle', gu: .35, ueber: .75, tint: [.66, .62, .56] });
  for (let i = 0; i < 16; i++) if (i !== 11) b.box(.27, 1.72 + (i * 7 % 5) * .03, .03, 'plank', -X + .16 + i * .286, .08, -Z - .09, 0, { tint: [.6 + i % 3 * .05, .55 + i % 3 * .05, .48] }); b.box(X * 2, .09, .07, 'beam', 0, .5, -Z - .03, 0, { tint: DUNKEL }); W.solid(F, 0, -Z - .08, X, .07, -1, 1.9, 0, { cam: false });
  b.box(X * 2 - .3, .06, .36, 'plank', 0, US.bank - .06, US.bz, 0, { tint: [.72, .65, .55] }); for (const x of [-1.8, 0, 1.8]) b.box(.12, US.bank - .06, .3, 'beam', x, 0, US.bz, 0, { tint: DUNKEL }); W.solid(F, 0, US.bz, X - .15, .18, -1, US.bank, 0, { cam: false });
  const [fx, fz] = US.feuer; for (let i = 0; i < 9; i++) { const w = i / 9 * PI * 2; B.add(boxG(.17, .13, .13, 1, false), 'stone', F.m(fx + sin(w) * .33, -.03, fz + cos(w) * .33, w + i), { tint: [.56 + i % 3 * .05, .52 + i % 3 * .04, .48], detail: true }); } B.add(latheG([[.3, 0], [.16, .03], [0, .035]], 12, 1), 'dunkel', F.m(fx, .005, fz), { tint: [.2, .18, .17] });
  void cos;
}
