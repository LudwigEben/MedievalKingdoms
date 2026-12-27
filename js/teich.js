// Weiher: kleine stehende Gewässer mit demselben Wasser wie Fluss und Rhein, nur ruhig, trüb und mit eigener Spiegelebene
import * as THREE from 'three'; import { rng } from './util.js';
const N = 48, RI = [1, .97, .9, .78, .6, .35, 0];
/** Rundgewaschener Stein: abgeplattete Kugel mit Beulen, je Fläche von der passenden Seite bemalt */
export function kiesel(w, h, d, R) { const g = new THREE.SphereGeometry(1, 11, 8), p = g.attributes.position, a = R() * 6, b = R() * 6, c = R() * 6; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + .16 * Math.sin(x * 2.3 + a) * Math.cos(z * 2.1 + b) + .1 * Math.sin(y * 3.7 + c + x * 3); p.setXYZ(i, x * w * q, y * h * q, z * d * q); } g.computeVertexNormals(); const f = g.toNonIndexed(), P = f.attributes.position, U = f.attributes.uv, o = R(); for (let i = 0; i < P.count; i += 3) { let X = 0, Y = 0, Z = 0; for (let k = 0; k < 3; k++) { X += Math.abs(f.attributes.normal.getX(i + k)); Y += Math.abs(f.attributes.normal.getY(i + k)); Z += Math.abs(f.attributes.normal.getZ(i + k)); } for (let k = i; k < i + 3; k++) { const x = P.getX(k), y = P.getY(k), z = P.getZ(k); if (Y > X && Y > Z) U.setXY(k, x * .8 + o, z * .8); else U.setXY(k, (X > Z ? z : x) * .8 + o, y * .8); } } return f; }
/** Weiher anmelden: F = Rahmen, X/Z Halbachsen, y Höhe über dem Boden */
export function weiher(W, F, X, Z, y = .06) {
  const g = new THREE.CircleGeometry(1, N), B = W.B, R = rng(1184 + X * 10 | 0); g.rotateX(-Math.PI / 2); g.scale(X, 1, Z); B.add(g, 'erde', F.m(0, y - .035, 0), { noShadow: true, tint: [.3, .27, .2] }); (W.teiche = W.ph.teiche ??= []).push({ F, X, Z, x: F.x, z: F.z, y: F.m(0, y, 0).elements[13] });
  for (const u of [-1, 0, 1]) { const e = F.m(u * (X - Z), 0, 0).elements; W.t.clearGrass(e[12], e[14], Z + .15); }
  /* Steine am Rand, in Größe und Abstand ungleich, einige liegen im Wasser */ for (let a = 0; a < 6.28;) { const s = .1 + R() ** 2 * .22, q = 1 + (R() - .35) * .07; B.add(kiesel(s * (1 + R() * .5), s * (.55 + R() * .3), s * (.9 + R() * .4), R), 'sandstein', F.m(Math.cos(a) * X * q, s * .12, Math.sin(a) * Z * q, R() * 6, 1, (R() - .5) * .3, (R() - .5) * .3), { tint: R() < .3 ? [.4, .45, .47] : [.56, .6, .6], detail: true }); a += (s * 2.1 + R() ** 3 * .7) / Math.hypot(Math.sin(a) * X, Math.cos(a) * Z); }
}
/** Wasserflächen bauen; das Material folgt dem des Flusses */
export function bauTeiche(E) {
  const L = E.world.teiche || [], w = E.terrain.wmesh?.material; if (!w || !L.length) return; const p = [], d = [], ix = [], v = new THREE.Vector3(); for (const t of L) { const o = p.length / 3, m = t.F.m(0, 0, 0); for (const r of RI) for (let i = 0; i <= N; i++) { const a = i / N * 2 * Math.PI; v.set(Math.cos(a) * t.X * r, 0, Math.sin(a) * t.Z * r).applyMatrix4(m); p.push(v.x, t.y, v.z); d.push(.12 + 1.5 * (1 - r) ** .7); } for (let j = 0; j < RI.length - 1; j++) for (let i = 0; i < N; i++) { const a = o + j * (N + 1) + i, b = a + N + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(d, 1)); g.setAttribute('aS', new THREE.Float32BufferAttribute(new Float32Array(d.length), 1)); g.setIndex(ix); g.computeBoundingSphere();
  const uS = { value: 0 }, fs = w.fragmentShader.replaceAll('f*uT', 'f*uT*.16').replaceAll('f.yx*uT', 'f.yx*uT*.16').replace('vec3(n.x,3.3', 'vec3(n.x,6.5').replace('vec3(.018,.05,.05)', 'vec3(.026,.04,.024)').replace('float foam=', 'float foam=0.*'), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, uniforms: { ...w.uniforms, uS }, vertexShader: w.vertexShader, fragmentShader: fs });
  const M = new THREE.Mesh(g, m); M.renderOrder = 3; M.matrixAutoUpdate = false; E.scene.add(M); E.teich = { M, uS, L };
}
/** Weiher an dieser Stelle; rand < 1 zieht die Grenze enger */
export function imTeich(E, x, z, rand = 1) { const L = E.phys.teiche; if (L) for (const t of L) if (radius(t, x, z) < rand) return t; return null; }
/** 0 in der Mitte, 1 am Ufer */
export function radius(t, x, z) { const a = x - t.x, b = z - t.z; if (Math.abs(a) > 7 || Math.abs(b) > 7) return 9; return Math.hypot((a * t.F.c - b * t.F.s) / t.X, (a * t.F.s + b * t.F.c) / t.Z); }
/** Nächster Weiher im Blick, sonst null */
export function teichNah(E, weit) { const T = E.teich, c = E.cam.position; if (!T || !T.M.visible) return null; let b = null, bd = weit; for (const t of T.L) { const x = t.x - c.x, z = t.z - c.z, q = Math.hypot(x, z), d = q - Math.max(t.X, t.Z); if (d < bd && c.y > t.y + .1 && c.y < t.y + 14 && (d < 1 || (x * E.dir.x + z * E.dir.z) / q > .25)) { bd = d; b = t; } } return b; }
