// Felskante über der Bergstraße, unter der Zeidlerhütte: eine flache Platte, davor ein stehender Block, dazwischen ein Spalt, so breit wie ein Gehilfe
import { brocken } from './botenfels.js'; const PI = Math.PI;
/** x wächst nach Osten (Platte und Pfad), die Straße liegt westlich. top: Höhe der Platte; spalt: Mitte des Spalts; stand: Platz der Zuhörer unten */
export const SP = { x: 285.24, z: 199.2, spalt: 283.7, top: 0, sitz: [286.3, 200.7], stand: [264.6, 199.4] };
export function bauSpalt(W) {
  const H = (x, z) => W.t.height(x, z), top = SP.top = H(288, SP.z) + .06, F = W.frame(SP.x, SP.z, 0, top), B = W.B; let nr = 40;
  const st = (x, y, z, a, w, h, d, o, rx = 0, rz = 0) => B.add(brocken(w, h, d, ++nr), 'fels', F.m(x, y + h / 2, z, a, 1, rx, rz), { tint: [1.24, 1.18, 1.06], ao: [F.y - 3.4, 1, .75], ...o }), fest = (x, z, hw, hd, a, y0, y1) => W.solid(F, x, z, hw, hd, y0, y1, a, { cam: false });
  W.avoid.push([SP.x - 1, SP.z, 5], [SP.stand[0], SP.stand[1], 4.5]); (W.roden ??= []).push([SP.x - 6, SP.z, 7]); for (const [u, v, r] of [[.6, 0, 1.6], [.5, 1.5, 1.2], [.5, -1.5, 1.2], [-2.6, 0, 1.5], [-2.6, 1.4, 1.2], [-2.6, -1.4, 1.2]]) W.t.clearGrass(SP.x + u, SP.z + v, r);
  // Jeder Stein reicht bis unter den Boden an seiner tiefsten Seite. Platte und stehender Block; die Enden des Spalts sind mit Geröll gefüllt
  const tief = (x, z, w, d) => Math.min(...[[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0]].map(([a, b]) => H(SP.x + x + a * w / 2, SP.z + z + b * d / 2))) - top - 1.1, stein = (x, oben, z, a, w, d, o, rx, rz) => { oben ??= H(SP.x + x, SP.z + z) - top + .5; const y = Math.min(oben - .5, tief(x, z, w, d)); st(x, y, z, a, w, oben - y, d, o, rx, rz); };
  stein(.78, .1, 0, 0, 4.1, 4.3); stein(-2.72, .32, .15, .04, 1.95, 3.7); stein(-2.5, -.95, 2.5, .5, 2.1, 2, {}, -.2, .12); stein(-2.6, -.7, -2.35, -.4, 2, 1.9, {}, .16, .1); for (const [z, h, a] of [[1.4, -1.25, .3], [-1.4, -1.05, -.5]]) stein(-1.54, h, z, a, .62, .8); stein(-1.54, -2.28, 0, 0, .8, 3, { tint: [.5, .46, .4] });
  /* scharfe Kante, auf der man steht */ st(-.62, -.53, 0, .03, 1.3, .68, 2); st(-.55, -.62, 1.5, -.1, 1.2, .72, 1.2); st(-.5, -.64, -1.45, .12, 1.25, .75, 1.2);
  /* Schutt am Fuß */ stein(-4.1, -2.4, .5, .6, 2.6, 2.7, {}, .1, .34); stein(-3.9, null, 3.1, 1.3, 1.9, 2.4, {}, -.2, .3); stein(-4.2, null, -2.4, .2, 2.1, 2.3, {}, .15, .36);
  stein(-1.3, -.7, 2.95, 1, 1.5, 1.3); stein(-1.2, -.4, -2.85, .4, 1.4, 1.2); stein(-5.6, null, -.9, .9, 1.7, 1.4, {}, .2, .3); stein(-6.3, null, 1.7, 2, 1.2, .9, {}, .1, .2); stein(-7.4, null, .2, .5, .8, .7, {}, -.1, .2); st(SP.sitz[0] - SP.x, -.12, SP.sitz[1] - SP.z, .4, .72, .56, .58);
  W.flat(F, .8, 0, 2, 2.1, 0, 0, 'stone'); fest(-2.72, .1, .95, 2.6, 0, -4, .3); fest(-1.54, 0, .3, 2, 0, -3, .02); fest(SP.sitz[0] - SP.x, SP.sitz[1] - SP.z, .28, .24, .4, 0, .42); void PI;
}
