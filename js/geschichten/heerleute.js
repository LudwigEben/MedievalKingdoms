// Aussehen der Truppen, Heerhaufen für Filme und Schlacht, Rundgänge von Wachen
import * as THREE from 'three';
import { Heer } from '../heer.js'; import { LOOK as KN } from './knappe.js'; import { LOOK as SCH } from './schilf.js';
const R = Math.random, A = new THREE.Vector3(), Z = new THREE.Vector3(), VOR = new THREE.Vector3(0, 0, 1), EINS = new THREE.Vector3(1, 1, 1), NULL = new THREE.Vector3(.001, .001, .001), q = new THREE.Quaternion(), M = new THREE.Matrix4();
const K = ['c', 'a', 'b', 'd'], HA = ['#4a3422', '#8a5a2a', '#2a2018', '#6a6258', '#b08a4a'];
export const ROT = '#5a1c14', GELB = '#6b5314';
/** Volkmars Knechte: roter Rock; i wechselt Helm, Waffe und Gesicht */
export const KNECHT = (i = 0, o = {}) => ({ outfit: 'guard', tex: K[i % 4], mail: i % 3 !== 1 ? 1 : 0, surcoat: i % 2 ? GELB : ROT, skirt: i % 2 ? GELB : ROT, helmet: ['nasal', 'eisenhut', 'kappe'][i % 3], weapon: ['speer', 'schwert', 'kolben', 'speer', 'axt'][i % 5], shield: [null, 'rund', 'wappen', null, 'rund'][i % 5], beard: (i >> 1) % 2, hair: 'hairbuzz', hairC: HA[i % 5], form: [[.3, .4, -.2], [-.6, -.2, .5], [.8, .6, .1], [-.2, .9, -.6], [.1, -.7, .7]][i % 5], ...o });
/** Leute aus dem Ried: geflickt, bunt, jeder anders */
export const RIED = (i = 0, o = {}) => ({ outfit: i % 3 === 1 ? 'peasant' : 'ranger', tex: 'dabc'[i % 4], hood: i % 4 === 0 ? 1 : 0, hair: ['hairlong', 'hairparted', 'hairbuzz'][i % 3], hairC: HA[(i + 2) % 5], beard: i % 2, weapon: ['axt', 'speer', 'schwert', 'langaxt', 'kolben'][i % 5], shield: ['rund', null, 'rund', null, null][i % 5], form: [[-.4, .5, .2], [.6, -.3, .4], [-.8, .2, -.5], [.2, .8, .6], [.9, .1, -.4]][i % 5], ...o });
export const BAUER = (i = 0, o = {}) => ({ outfit: 'peasant', tex: 'eabd'[i % 4], hair: ['hairparted', 'hairlong', 'hairbuzz'][i % 3], hairC: HA[(i + 1) % 5], beard: (i + 1) % 2, weapon: i % 3 === 1 ? 'gabel' : 'sense', gugel: ['#4a3a28', '#3a4030', '#5a3a26'][i % 3], form: [[.5, .7, -.3], [-.4, .1, .8], [.9, -.4, .2]][i % 3], ...o });
export const VOGTH = { outfit: 'guard', tex: 'b', mail: 1, surcoat: '#7a5c12', skirt: '#7a5c12', cloak: '#3a0f0c', hair: 'hairparted', hairC: '#9a948a', beard: 1, weapon: 'schwert', form: [.2, 1, -.9], zuege: [.4, .7, -.5, .2] };
const SPEC = {
  k1: KNECHT(0, { mail: 1, shield: 'rund' }), k2: KNECHT(1, { shield: 'wappen' }), k3: KNECHT(2, { weapon: 'schwert', shield: 'rund' }), r1: RIED(0), r2: RIED(1), r3: RIED(3), b1: BAUER(0), b2: BAUER(1), ritter: { tier: 'horse', tint: 0x5a4030, reiter: KNECHT(0, { weapon: 'schwert', shield: 'wappen' }) }
};
/** Heer mit den gewünschten Arten: { k1: 40, … } */
export function heer(G, A) { const H = new Heer(G); for (const k in A) H.art(k, SPEC[k], A[k]); return H; }
/** Wache mit Laterne auf fester Runde; entdeckt() bei Alarm */
export class Rundgang {
  constructor(B, spec, P, o = {}) { this.B = B; this.G = B.G; this.P = P; this.o = o; this.i = 0; this.w = 0; const [x, z] = P[0]; this.s = B.stat(spec, x, z, 0, { n: o.n || 'Wache', D: { r: '' } }); this.s.arg = 0; if (o.licht !== 0) this.l = B.licht(x, z, 1.1, { flame: .1, int: 12, range: 10, fire: false }); B.ablauf(this); this.weiter(); }
  weiter() { if (this.aus) return; const q = this.P[this.i++ % this.P.length]; this.s.geh(q[0], q[1], 1.15, () => { this.w = q[2] ?? 1.5; }); }
  update(dt) {
    const G = this.G, s = this.s; if (this.aus) return; if (s.hin) { this.abbruch(); return; } if (this.w > 0 && (this.w -= dt) <= 0) this.weiter(); if (this.l) { this.l.x = s.p.x + Math.sin(s.ry + .5) * .42; this.l.z = s.p.z + Math.cos(s.ry + .5) * .42; this.l.y = s.p.y + 1; }
    if (G.talkTo || G.regie.S || G.pl.dead || this.o.blind?.()) { s.arg = 0; return; } const p = G.pl.p, d = s.p.distanceTo(p), a = Math.abs(Math.atan2(Math.sin(Math.atan2(p.x - s.p.x, p.z - s.p.z) - s.ry), Math.cos(Math.atan2(p.x - s.p.x, p.z - s.p.z) - s.ry))); if (d > 30) { s.arg = 0; return; } const da = G.heim.merkt(s, d, a, dt, this.o.weit || (G.heim.an ? 9 : 14)); G.heim.fremd = Math.max(G.heim.fremd || 0, s.arg); if (da) { s.arg = 0; this.o.entdeckt?.(s); }
  }
  abbruch() { this.aus = 1; }
}
export { KN, SCH };
/** Pfeilhagel: n Geschosse von einer Linie auf eine Fläche; bleiben im Boden stecken. treffer(x, z) je Einschlag */
export class Pfeilhagel {
  constructor(B, von, auf, o = {}) {
    this.B = B; this.G = B.G; const n = this.n = o.n || 70; this.o = o; this.t = 0; const g = Pfeilhagel.geo ??= (() => { const p = [], c = [], s = (a, b, w, f, w2 = w) => { p.push(-w, 0, a, w, 0, a, w2, 0, b, -w, 0, a, w2, 0, b, -w2, 0, b, 0, -w, a, 0, w, a, 0, w2, b, 0, -w, a, 0, w2, b, 0, -w2, b); for (let i = 0; i < 12; i++) c.push(...f); }; s(-.4, .34, .0055, [.5, .36, .2]); s(.34, .41, .011, [.13, .13, .14], .001); s(-.38, -.25, .021, [.62, .59, .53], .01); s(-.385, -.375, .007, [.42, .1, .07]); const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); b.computeVertexNormals(); return b; })();
    this.m = new THREE.InstancedMesh(g, Pfeilhagel.mat ??= new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 1 }), n); this.m.frustumCulled = false; this.P = []; for (let i = 0; i < n; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * (o.r || 13), x = auf[0] + Math.sin(a) * r, z = auf[1] + Math.cos(a) * r, vx = von[0] + (R() - .5) * 5, vz = von[1] + (R() - .5) * (o.breit || 34); this.P.push({ a: [vx, B.h(vx, vz) + 1.7, vz], b: [x, B.h(x, z) + .22, z], t0: R() * (o.streu || .9), d: (o.d || 2.3) * (.92 + R() * .16) }); } B.mesh(this.m); B.ablauf(this); if (o.steckt) { this.t = 99; for (const p of this.P) p.da = 1; } else { B.G.A.play('swing', { v: .8, rate: .55 }); B.G.A.play('belt', { v: .8, rate: 1.4 }); } this.update(0);
  }
  update(dt) {
    if (this.aus) return; this.t += dt; let fertig = 1; this.P.forEach((p, i) => { const u = Math.min(1, Math.max(0, (this.t - p.t0) / p.d)); if (u < 1) fertig = 0; const w = Math.min(u, .995), h = 13, f = k => A.set(p.a[0] + (p.b[0] - p.a[0]) * k, p.a[1] + (p.b[1] - p.a[1]) * k + 4 * h * k * (1 - k), p.a[2] + (p.b[2] - p.a[2]) * k); f(w + .005); Z.copy(A); f(w); q.setFromUnitVectors(VOR, Z.sub(A).normalize()); if (u >= 1) A.set(...p.b); this.m.setMatrixAt(i, M.compose(A, q, this.t < p.t0 ? NULL : EINS)); if (u >= 1 && !p.da) { p.da = 1; if (R() < .3) this.G.A.play('thud', { v: .3, rate: 1.5 + R() * .6, x: p.b[0], z: p.b[2] }); this.o.treffer?.(p.b[0], p.b[2]); } }); this.m.instanceMatrix.needsUpdate = true; if (fertig) { this.aus = 1; this.o.fertig?.(); }
  }
}
