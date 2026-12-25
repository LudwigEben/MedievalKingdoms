// Feuerstellen: Glutbett mit verkohlten Scheiten, gemauerter Kamin mit Rauchhaube, Krüge und Käse für den Tisch
import * as THREE from 'three';
import { boxG, latheG, wallG, M4 } from '../build.js'; import { rng } from '../util.js';
const FARBE = (g, f) => { const P = g.attributes.position, c = []; for (let i = 0; i < P.count; i++) c.push(...f(P.getX(i), P.getY(i), P.getZ(i), i)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
/** Kohlehaufen: flacher Hügel aus Brocken; das Material „glut“ glimmt in den Fugen */
const kohlen = {}; function bett(n) { if (kohlen[n]) return kohlen[n]; const R = rng(40 + n), g = new THREE.CircleGeometry(1, 26, 0).rotateX(-Math.PI / 2), h = new THREE.PlaneGeometry(2, 2, 16, 16).rotateX(-Math.PI / 2), P = h.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i), z = P.getZ(i); const m = Math.max(Math.abs(x), Math.abs(z)), r = Math.hypot(x, z) || 1; x *= m / r; z *= m / r; const y = Math.max(0, 1 - m * m) * .75 + (m < .95 ? R() * .3 : 0); P.setXYZ(i, x * (1 + (m > .9 ? (R() - .5) * .12 : 0)), y, z); } h.computeVertexNormals(); g.dispose(); return kohlen[n] = h; }
/** F: Rahmen; y: Oberkante des Herdes; b, t: halbe Breite und Tiefe */
export function glutbett(B, F, x, y, z, ry = 0, b = .4, t = .28, o = {}, scheite = 4) {
  const R = rng(((x * 97 + z * 31 + b * 700) | 0) + 9000), at = (u, v) => [x + u * Math.cos(ry) + v * Math.sin(ry), z - u * Math.sin(ry) + v * Math.cos(ry)], K = { ...o, noShadow: true };
  B.add(latheG([[0, .022], [.8, .018], [1.12, 0], [1.2, -.01]], 18), 'vc', F.M.clone().multiply(M4(x, y, z, ry)).multiply(new THREE.Matrix4().makeScale(b, 1, t)), { ...K, tint: [.2, .19, .18] });
  B.add(bett((R() * 3) | 0), 'glut', F.M.clone().multiply(M4(x, y + .004, z, ry)).multiply(new THREE.Matrix4().makeScale(b * .92, .13, t * .92)), K);
  for (let i = 0; i < scheite; i++) { const s = i % 2 ? 1 : -1, l = b * (1.25 + R() * .4), r = .036 + R() * .018, [u, w] = at((R() - .5) * b * .5, (i / Math.max(1, scheite - 1) - .5) * t * 1.1), a = ry + (R() - .5) * .7 + (i > 1 ? .5 * s : 0); B.add(latheG([[0, -l / 2], [r * .8, -l / 2], [r, -l * .3], [r * 1.05, l * .3], [r * .85, l / 2], [0, l / 2]], 7, .8), 'beam', F.m(u, y + .1 + (i > 1 ? .07 : 0) + R() * .02, w, a, 1, 0, Math.PI / 2 - .06 * s), { ...o, tint: [.16, .12, .1] }); }
}
/** Zusätzliche Flammen ohne eigenes Licht */
export function flammen(W, F, x, y, z, ry, b, f) { for (const [u, k, v] of [[-.52, .74, .05], [.5, .82, -.03], [.12, .6, .12]]) W.lamp(F, x + u * b * Math.cos(ry) + v * Math.sin(ry), y - f * (1 - k) * .55, z - u * b * Math.sin(ry) + v * Math.cos(ry), { flame: f * k, int: 0, range: .1 }); }
/** Romanischer Wandkamin mit Rundbogen und gemauerter Haube bis zur Decke; Rückseite an der Wand, Öffnung nach +z */
export function kamin(W, F, x, y, z, ry, o = {}) {
  const B = W.B, b = o.b || 2.2, h = o.h || 1.75, t = .85, H = o.decke || 2.95, S = { ...(o.set ? { set: o.set } : {}) }, at = (u, v) => [x + u * Math.cos(ry) + v * Math.sin(ry), z - u * Math.sin(ry) + v * Math.cos(ry)], K = (g, m, u, yy, v, q = {}, r = 0) => { const [a, c] = at(u, v); B.add(g, m, F.m(a, y + yy, c, ry + r), { ...S, ...q }); };
  const w = b - .74, RUSS = { tint: [.1, .09, .085] };
  K(boxG(b + .16, .2, t + .5, .5), 'stone', 0, 0, .2, { tint: [.92, .88, .82] });
  for (const s of [-1, 1]) K(boxG(.32, h, t - .24, .5), 'stone', s * (b / 2 - .16), .2, -.12, RUSS.tint ? { tint: [.5, .46, .42] } : {});
  K(boxG(w + .2, h, .06, .5), 'stone', 0, .2, -t / 2 + .03, RUSS); K(boxG(w + .2, .05, t - .2, .5, false), 'dunkel', 0, .2 + h - .1, -.1);
  K(wallG([[-b / 2, 0], [b / 2, 0], [b / 2, h], [-b / 2, h]], [{ x: 0, y: .001, w, h: h - w / 2 - .34, arch: true }], .26, .5), 'stone', 0, .2, t / 2 - .13);
  for (let i = 0, n = Math.round((w / 2 + .11) * Math.PI / .5) * 2 + 1; i < n; i++) { const a = (i + .5) / n * Math.PI, r = w / 2 + .11, [u, c] = at(Math.cos(a) * r, t / 2 + .02); B.add(boxG((w / 2 + .11) * Math.PI / n - .012, .25, .1, .9, false), 'sandstein', F.M.clone().multiply(M4(u, y + .2 + h - w / 2 - .34 + Math.sin(a) * r, c, ry)).multiply(new THREE.Matrix4().makeRotationZ(a - Math.PI / 2)).multiply(M4(0, -.12, 0)), { ...S, tint: i % 2 ? [.8, .74, .64] : [.66, .6, .52] }); }
  K(boxG(b + .24, .13, t + .2, .5, false), 'beam', 0, .2 + h, .03, { tint: [.62, .5, .4] });
  const g = new THREE.CylinderGeometry(1, 1, 1, 4, 5, true, Math.PI / 4).toNonIndexed(), P = g.attributes.position, U = g.attributes.uv, hh = H - h - .33; for (let i = 0; i < P.count; i++) { const k = P.getY(i) + .5, e = 1 - Math.pow(k, .8) * .52, sx = Math.sign(P.getX(i)), sz = Math.sign(P.getZ(i)); P.setXYZ(i, sx * b / 2 * e, k * hh, sz > 0 ? -t / 2 + t * (1 - Math.pow(k, .8) * .4) : -t / 2); U.setXY(i, (Math.abs(P.getX(i)) > 0 ? P.getX(i) + P.getZ(i) : 0) * .5, -k * hh * .5); } g.computeVertexNormals(); K(g, 'stone', 0, .33 + h, 0, { tint: [1, .95, .86] });
  const yy = y + .2; { const [u, c] = at(0, -.06); glutbett(B, F, u, yy, c, ry, w * .36, .24, S, 5); for (const s of [-1, 1]) { const [p, q] = at(s * w * .3, .06); B.add(latheG([[0, 0], [.03, 0], [.018, .04], [.016, .26], [.034, .29], [.03, .34], [0, .36]], 8), 'dunkel', F.m(p, yy, q, ry), S); B.add(boxG(.022, .022, .42), 'dunkel', F.m(...(([a, d]) => [a, yy + .08, d])(at(s * w * .3, -.14)), ry), S); } }
  const [fx, fz] = at(0, -.04); W.lamp(F, fx, yy + .34, fz, { flame: .5, int: 0, range: .1 }); flammen(W, F, fx, yy + .32, fz, ry, w * .5, .42); { const [a, c] = at(0, .8); W.lamp(F, a, yy + .55, c, { flame: 0, int: o.int || 17, range: 10, fire: true }); }
  { const [a, c] = at(0, 0); W.solid(F, a, c, b / 2 + .05, t / 2 + .02, y - 1, y + 3, ry); }
}
/** Steinzeugkrug mit Henkel statt Porzellan, angeschnittener Käselaib mit gelbem Teig */
export function geschirr(B) {
  const R = rng(3), ton = (x, y, z) => { const k = .86 + .14 * Math.sin(y * 90) * (y > .05 && y < .17 ? 1 : 0), l = y > .155 ? .62 : 1; return [.36 * k * l, .24 * k * l, .15 * k * l]; };
  const k = latheG([[0, .004], [.052, 0], [.062, .02], [.083, .07], [.085, .1], [.07, .15], [.047, .19], [.046, .215], [.056, .236], [.05, .238], [.04, .215], [.041, .19], [.06, .15], [0, .11]], 22), h = new THREE.TorusGeometry(.05, .0095, 7, 14, 3.5); h.rotateZ(-1.75); h.translate(.075, .155, 0); B.kit.w_krug = [{ mat: 'vc', ...B.plain(FARBE(k, ton)) }, { mat: 'vc', ...B.plain(FARBE(h, () => [.27, .18, .11])) }];
  const s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, .19, .38, 5.9, false); s.lineTo(0, 0); const c = new THREE.ExtrudeGeometry(s, { depth: .085, bevelEnabled: true, bevelSize: .008, bevelThickness: .012, bevelSegments: 2, curveSegments: 30 }).rotateX(-Math.PI / 2); c.translate(0, .012, 0); FARBE(c, (x, y, z) => { const r = Math.hypot(x, z), rinde = r > .185 || (y > .1 || y < .006) && r > .02; const n = .92 + R() * .12; return rinde ? [.5 * n, .27 * n, .07 * n] : [.8 * n, .62 * n, .27 * n]; }); B.kit.w_kaese = [{ mat: 'vc', ...B.plain(c) }];
}
