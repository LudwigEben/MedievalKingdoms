// Heu und Stroh: Schober, Heuberge und der Heuboden in den Scheunen
import * as THREE from 'three'; import { boxG, latheG } from '../build.js'; import { rng } from '../util.js';
const PI = Math.PI;
/** Sammelt lose Halme: Fußpunkt o, Richtung d, Querrichtung q, Flächennormale n, Länge, Breite, Abstehen */
function halme(R) {
  const P = [], N = [], U = [], halm = (o, d, q, n, l, b, heb) => { const e = [0, .5, 1].map(t => [o[0] + d[0] * l * t + n[0] * heb * t * t, o[1] + d[1] * l * t + n[1] * heb * t * t - l * .22 * t * t * (heb > .03 ? 1 : 0), o[2] + d[2] * l * t + n[2] * heb * t * t]), u = R(), v = R(), v3 = (i, s) => { const w = -b * (i === 2 ? .3 : 1) * s; P.push(e[i][0] + q[0] * w, e[i][1] + q[1] * w, e[i][2] + q[2] * w); N.push(...n); U.push(u + i * .05, v + s * .004); }; for (const [i, s] of [[0, -1], [0, 1], [1, 1], [0, -1], [1, 1], [1, -1], [1, -1], [1, 1], [2, 1], [1, -1], [2, 1], [2, -1]]) v3(i, s); };
  return { halm, dazu(g) { const m = g.index ? g.toNonIndexed() : g, f = new THREE.BufferGeometry(); for (const [k, L, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) { const v = m.attributes[k].array, a = new Float32Array(v.length + L.length); a.set(v); a.set(L, v.length); f.setAttribute(k, new THREE.BufferAttribute(a, s)); } return f; } };
}
/** Heuschober: von Hand aufgesetzt, unregelmäßig, mit Stange */
let schoberG; export function schober() {
  if (schoberG) return schoberG; const R = rng(4711), prof = [[1.26, -.32], [1.13, .06], [.99, .3], [.85, .58], [.68, .88], [.48, 1.16], [.28, 1.4], [.12, 1.56], [0, 1.62]], g = latheG(prof, 30, 1.4), p = g.attributes.position, beule = (w, y) => 1 + Math.sin(w * 5 + y * 4) * .045 + Math.sin(w * 11 - y * 9) * .025 + Math.sin(w * 2 + 1) * .06 + Math.sin(w * 3 + y * 2.2 + 2) * .035;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = beule(Math.atan2(x, z), y); p.setXYZ(i, x * k, y + Math.sin(x * 7) * Math.sin(z * 6) * .025, z * k); } g.computeVertexNormals();
  const H = halme(R), { halm } = H; // hängen lose über den Mantel und liegen als Kranz am Boden
  for (let i = 0; i < 900; i++) {
    const y = 1.56 * Math.pow(R(), 1.25), w = R() * 6.2832; let j = 1; while (j < prof.length - 2 && prof[j + 1][1] < y) j++; const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0))), r = (r0 + (r1 - r0) * t) * beule(w, y), L = Math.hypot(r1 - r0, y1 - y0), nr = (y1 - y0) / L, ny = (r0 - r1) / L, sw = Math.sin(w), cw = Math.cos(w), n = [sw * nr, ny, cw * nr], ab = [sw * ny, -nr, cw * ny], qu = [cw, 0, -sw], a = (R() + R() - 1) * 1.5, ca = Math.cos(a), sa = Math.sin(a);
    halm([sw * r + n[0] * .006, y + n[1] * .006, cw * r + n[2] * .006], ab.map((v, k) => v * ca + qu[k] * sa), qu.map((v, k) => v * ca - ab[k] * sa), n, .16 + R() * .24, .004 + R() * .005, R() < .4 ? .05 + R() * .13 : .014);
  }
  for (let i = 0; i < 170; i++) { const w = R() * 6.2832, r = 1.02 + R() * R() * .6, a = R() * 6.2832; halm([Math.sin(w) * r, .02 + R() * .05, Math.cos(w) * r], [Math.sin(a), (R() - .5) * .16, Math.cos(a)], [Math.cos(a), 0, -Math.sin(a)], [0, 1, 0], .14 + R() * .22, .004 + R() * .005, .01); }
  return (schoberG = H.dazu(g));
}
/** Loser Heuberg: w × d Meter Grundfläche, h hoch */
export function heuberg(w, d, h, saat = 1, dicht = 110) {
  const R = rng(saat), A = 30, B = Math.round(30 * d / w), a = R() * 9, f = (u, v) => h * Math.pow(Math.max(0, 1 - u ** 4), .55) * Math.pow(Math.max(0, 1 - v ** 4), .55) * (.8 + .2 * Math.sin(u * 2.7 + a) * Math.sin(v * d * .9 + a * 2) + .07 * Math.sin(u * 9 + v * 5 + a) + .05 * Math.sin(v * d * 5 - u * 4)), X = (u, v) => u * w / 2 * (1 + Math.sin(v * d * 2 + a) * .05), Z = (u, v) => v * d / 2 * (1 + Math.sin(u * 5 + a) * .03), p = [], q = [], ix = [];
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const s = Math.sin((i / A - .5) * PI), t = Math.sin((j / B - .5) * PI), y = f(s, t); p.push(X(s, t), y, Z(s, t)); q.push(i / A * (w + h * 1.6) + Math.sin(t * d * 1.7) * .2, j / B * (d + h * 1.6) + Math.sin(s * w * 2.3) * .2); if (i < A && j < B) { const k = j * (A + 1) + i; ix.push(k, k + A + 1, k + 1, k + 1, k + A + 1, k + A + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q, 2)); g.setIndex(ix); g.computeVertexNormals();
  const H = halme(R), n = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), o = (u, v) => [X(u, v), f(u, v), Z(u, v)], D = (P, Q, r) => r.set(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]);
  for (let i = 0; i < w * d * dicht; i++) { const u = Math.sin((R() - .5) * PI) * .985, v = Math.sin((R() - .5) * PI) * .985, O = o(u, v); D(O, o(u + .01, v), t); D(O, o(u, v + .01), b); n.crossVectors(b, t).normalize(); t.normalize(); b.crossVectors(n, t).normalize(); const w = R() * 6.2832, c = Math.cos(w), s = Math.sin(w); H.halm([O[0] + n.x * .006, O[1] + n.y * .006, O[2] + n.z * .006], [t.x * c + b.x * s, t.y * c + b.y * s, t.z * c + b.z * s], [b.x * c - t.x * s, b.y * c - t.y * s, b.z * c - t.z * s], [n.x, n.y, n.z], .16 + R() * .26, .004 + R() * .005, R() < .4 ? .05 + R() * .14 : .014); }
  return H.dazu(g);
}
/** Lose liegende Halme auf einer Fläche w × d */
export function streu(w, d, n, saat = 1) { const R = rng(saat + 5), H = halme(R); for (let i = 0; i < n; i++) { const a = R() * 6.2832, t = (R() - .5) * .1; H.halm([(R() + R() - 1) * w * .5, R() * .012, (R() + R() - 1) * d * .5], [Math.sin(a), t, Math.cos(a)], [Math.cos(a), 0, -Math.sin(a)], [0, 1, 0], .12 + R() * .24, .004 + R() * .004, .008); } const g = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute([], s)); return H.dazu(g); }
const HEU = [.9, .85, .76], HOLZ = [.62, .52, .42];
/** Heuboden über der −x-Seite einer Scheune (halbe Maße X, Z, Wandhöhe H, Dachneigung wie im Dach), mit Stiege und Lichtritzen */
export function heuboden(W, b, X, Z, H, o = {}) {
  const F = b.F, y = o.y ?? 2.36, x1 = -X + (o.tief || 2.45), zs = o.zs ?? -Z * .56, l = 2.3, B = o.breit || .74, R = rng(o.saat || 77), xm = (-X + x1) / 2, bw = x1 + X;
  b.decke(-X + .1, -Z + .1, x1, Z - .1, y, { tint: HOLZ }); b.box(.2, .2, Z * 2 - .1, 'beam', x1 - .1, y - .3, 0, 0, { tint: HOLZ }); for (const z of [-Z + .5, .35, Z - .5]) { b.box(.18, y - .3, .18, 'beam', x1 - .1, 0, z, 0, { tint: HOLZ }); W.solid(F, x1 - .1, z, .1, .1, -1, y, 0, { cam: false }); } W.flat(F, xm, 0, bw / 2, Z - .1, y, 0, 'wood');
  // Stiege
  const w = Math.atan2(y, l), L = Math.hypot(y, l); for (const s of [-1, 1]) b.add(boxG(.06, .2, L, .5), 'beam', F.m(x1 + l / 2, y / 2 - .1, zs + s * B / 2, -PI / 2, 1, -w), { tint: HOLZ }); const n = 10; for (let i = 0; i < n; i++) { const t = (i + .5) / n; b.box(.24, .045, B, 'plank', x1 + l * (1 - t), y * t - .02, zs, 0, { tint: HOLZ }); } W.flat(F, x1 + l / 2, zs, B / 2, l / 2, 0, y, 'wood', -PI / 2);
  // Heu: oben ein Berg, ein Rest an der Traufe, unten Garben
  const z0 = zs + B / 2 + .25, z1 = Z - .2; b.add(heuberg(bw - .3, z1 - z0, o.h || 1.35, 5 + (o.saat || 0)), 'heu', F.m(xm - .02, y, (z0 + z1) / 2), { tint: HEU, uv: 1 }); W.solid(F, xm - .15, (z0 + z1) / 2 + .15, bw / 2 - .45, (z1 - z0) / 2 - .4, y + .1, y + 1.2, 0, { cam: false });
  for (let i = 0; i < 60; i++) b.add(boxG(.2 + R() * .3, .008, .009, .8), 'heu', F.m(x1 - .02 + R() * .1, y - .02 - R() * .1, z0 + R() * (z1 - z0), R() * 6, 1, 0, -.4 - R() * .7), { tint: HEU, detail: true, noShadow: true });
  b.add(streu(X * 1.8, Z * 1.8, 700, o.saat || 3), 'heu', F.m(0, .04, 0), { tint: HEU, uv: 1, detail: true, noShadow: true });
  // Ritzen zwischen den Brettern: hell von außen, davor Lichtbahnen
  const ritze = (x, yy, z, h, ry, lang) => { b.box(.022, h, .012, 'lichthaut', x, yy, z, ry, { tint: [1.15, 1.1, 1], detail: true, noShadow: true }); b.strahl(x, yy + h / 2, z, .16, h, ry, lang); }, d = (o.th || .22) / 2 + .012;
  for (const [x, yy, h] of [[-X * .3, .9, 1.5], [X * .06, .5, 2], [X * .42, 1.1, 1.4], [X * .72, .4, 1.9]]) ritze(x, yy, -Z + d, Math.min(h, H - yy - .2), PI, 7); for (const [z, h] of [[-Z * .42, 1.1], [-Z * .12, 1.5], [Z * .2, 1.3], [Z * .46, .9]]) ritze(-X + d, y + 1.05, z, h, -PI / 2, 3.4); for (const [z, yy, h] of [[-Z * .3, .7, 1.6], [Z * .35, 1, 1.4]]) ritze(X - d, yy, z, h, PI / 2, 7);
  return { x: xm, z: zs, y, x1 };
}
