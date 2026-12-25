// Kähne: einsteigen, rudern, treiben, anlegen. Der Ruderer sitzt mit dem Rücken zur Fahrt, wie es sich gehört.
import * as THREE from 'three';
import { clamp, damp, lerp, smooth, wrapA, dist2 } from './util.js'; import { WATER, HALF, INSEL } from './layout.js'; import { boxG, latheG, M4 } from './build.js'; import { flussD } from './terrain.js'; import { spritz } from './schwimmen.js';
const V3 = THREE.Vector3, PI = Math.PI, R = Math.random, { sin, cos, abs, min, max, atan2, sign } = Math, L = 2.35, HOLZ = [.58, .5, .41], DUNKEL = [.4, .34, .28];
/** Liegeplätze: Mitte des Kahns und Blickrichtung */
export const LIEGE = { laurissa: { x: -390.2, z: 21.75, ry: -PI / 2, n: 'Rheinufer bei Laurissa' }, lindenau: { x: 21.2, z: 71.6, ry: 0, n: 'Fischerhaus Lindenau' }, furt: { x: 0, z: 0, ry: 0, fluss: -118, n: 'Oberlauf' } };
// ---------- Bauform
const bb = t => .45 * (1 - .6 * abs(t) ** 3.2), bo = t => bb(t) + .15 * (1 - .55 * abs(t) ** 4), yb = t => -.13 + .36 * abs(t) ** 3.2, yo = t => .35 + .22 * abs(t) ** 2.6;
function schale() {
  const p = [], u = [], ix = [], N = 26, streifen = (f, um) => { const o = p.length / 3, K = f(0).length; for (let i = 0; i <= N; i++) { const t = -1 + 2 * i / N, q = f(t); let g = 0; q.forEach(([x, y], k) => { if (k) g += Math.hypot(x - q[k - 1][0], y - q[k - 1][1]); p.push(x, y, t * L); u.push(t * L * .5, g * .5); }); } for (let i = 0; i < N; i++) for (let k = 0; k < K - 1; k++) { const a = o + i * K + k, b = a + K; um ? ix.push(a, b, a + 1, a + 1, b, b + 1) : ix.push(a, a + 1, b, a + 1, b + 1, b); } };
  const d = .04; for (const s of [-1, 1]) { streifen(t => [[s * bb(t), yb(t)], [s * lerp(bb(t), bo(t), .5), lerp(yb(t), yo(t), .5)], [s * bo(t), yo(t)]], s > 0); streifen(t => [[s * (bb(t) - d), yb(t)], [s * (bo(t) - d), yo(t)]], s < 0); streifen(t => [[s * (bo(t) - d), yo(t)], [s * (bo(t) + .012), yo(t)]], s < 0); }
  streifen(t => [[-bb(t), yb(t)], [bb(t), yb(t)]], false); streifen(t => { const y = max(yb(t) + .05, .07), k = clamp((y - yb(t)) / (yo(t) - yb(t))), w = lerp(bb(t), bo(t), k) - d; return [[-w, y], [w, y]]; }, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); const n = g.toNonIndexed(); n.computeVertexNormals(); return n;
}
/** Ruder entlang +x, Drehpunkt im Ursprung */
function ruder() { const st = latheG([[.021, 0], [.024, .16], [.026, .5], [.024, 1.7], [.022, 2.05], [0, 2.06]], 8, 1), bl = boxG(.022, .72, .13, .8, false); return [[st, M4(-.52, 0, 0, 0, 1, 0, -PI / 2)], [bl, M4(1.42, 0, 0, 0, 1, 0, -PI / 2)]]; }
let vorlage;
function bauen(G) {
  if (!vorlage) {
    const B = G.E.world.B, fert = s => B.finish(new THREE.Group(), s), A = (g, m, t, o) => B.add(g, m, t, { set: 'kahn', tint: HOLZ, ...o }); A(schale(), 'plank', M4(), { tint: v => { const a = clamp((v.y + .1) / .5); return HOLZ.map((c, i) => c * lerp(.5, 1, a) * (i ? 1 : .98)); } });
    for (const s of [-1, 1]) { A(boxG(bo(s) * 2 + .04, .05, .1, .6, false), 'beam', M4(0, yo(s) - .03, s * (L - .03), 0, 1), { tint: DUNKEL }); const h = yo(s) - yb(s); A(boxG(bb(s) * 2 + .1, h, .045, .6, false), 'plank', M4(0, yb(s), s * (L - .02), 0, 1), {}); }
    for (const [z, b] of [[-1.5, .3], [.28, .27], [1.45, .28]]) { const t = z / L, w = lerp(bb(t), bo(t), .62) * 2 - .05; A(boxG(w, .045, b, .6, false), 'plank', M4(0, .27 + (abs(t) > .5 ? .05 : 0), z), { tint: [.66, .58, .48] }); } for (const z of [-.95, -.35, .8]) { const t = z / L; for (const s of [-1, 1]) A(boxG(.05, .4, .06, .8, false), 'beam', M4(s * (lerp(bb(t), bo(t), .15) - .05), .02, z, 0, 1, 0, -s * .33), { tint: DUNKEL }); }
    for (const s of [-1, 1]) { A(latheG([[.028, 0], [.022, .15], [0, .155]], 7, 2), 'beam', M4(s * (bo(-.13) - .015), .33, -.36), { tint: DUNKEL }); A(latheG([[.028, 0], [.022, .15], [0, .155]], 7, 2), 'beam', M4(s * (bo(-.13) - .015), .33, -.23), { tint: DUNKEL }); }
    A(latheG([[.05, 0], [.05, .05], [.02, .05], [.02, 0]], 10, 1), 'p_metal0', M4(0, yo(1) + .02, L - .12, 0, 1, PI / 2)); B.part('Rope_1', M4(-.05, .12, 1.85, .6, .42), { set: 'kahn' }); { const x = .2; A(latheG([[.09, 0], [.12, .1], [.125, .16], [.11, .16], [.1, .03], [0, .03]], 14, 1), 'plank', M4(x, .08, -1.95), { tint: [.5, .42, .33] }); }
    const rumpf = fert('kahn'); for (const [g, m] of ruder()) B.add(g, 'plank', m, { set: 'kruder', tint: [.7, .62, .5] }); const rud = fert('kruder'); for (const [g, m, t] of [[latheG([[.022, 0], [.018, 1.05], [0, 1.06]], 7, 1), M4(0, .4, L - .2), DUNKEL], [boxG(.22, .03, .03, 1, false), M4(0, 1.36, L - .28, PI / 2), DUNKEL]]) B.add(g, 'beam', m, { set: 'klamp', tint: t }); for (const [r, h, y] of [[.062, .012, 1.08], [.062, .012, 1.29]]) B.add(latheG([[0, 0], [r, 0], [r, h], [0, h]], 8, 1), 'p_metal0', M4(0, y, L - .37), { set: 'klamp' }); for (let i = 0; i < 4; i++) B.add(boxG(.008, .21, .008, 1), 'p_metal0', M4(cos(i * PI / 2 + .78) * .056, 1.085, L - .37 + sin(i * PI / 2 + .78) * .056), { set: 'klamp' }); vorlage = { rumpf, rud, lamp: fert('klamp') };
  }
  const kl = L => L.map(m => { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = m.castShadow; c.receiveShadow = true; return c; }), g = new THREE.Group(); g.add(...kl(vorlage.rumpf)); const r = [1, -1].map(() => { const q = new THREE.Group(); q.add(...kl(vorlage.rud)); g.add(q); return q; }), la = new THREE.Group(); la.add(...kl(vorlage.lamp)); la.visible = false; g.add(la); return { g, r, la };
}
// ---------- Kahn
export class Kahn {
  constructor(K, id, x, z, ry) { this.K = K; this.G = K.G; this.id = id; this.kahn = 1; this.home = new V3(x, WATER, z); this.p = new V3(x, WATER, z); this.ry = ry; this.v0 = 0; this.wr = 0; this.u = .5; this.k = 0; this.dreh = 0; this.t = R() * 20; this.see = 0; this.mit = []; const b = bauen(this.G); this.g = b.g; this.rud = b.r; this.lampG = b.la; this.G.E.scene.add(this.g); this.lamp = null; this.setze(0); }
  /** Wassertiefe unter einem Punkt */
  tief(x, z) { return WATER - this.G.E.terrain.height(x, z); }
  welt(x, y, z, v = new V3()) { return this.g.localToWorld(v.set(x, y, z)); }
  /** Nächster Platz zum Aussteigen, sonst null */
  landung() {
    const G = this.G, P = G.E.phys; let b = null, bd = 1e9; for (let r = .9; r < 4.3; r += .42) for (let a = 0; a < 6.28; a += .4) { const x = this.p.x + sin(a + this.ry) * r, z = this.p.z + cos(a + this.ry) * r, l = (x - this.p.x) * sin(this.ry) + (z - this.p.z) * cos(this.ry), q = (x - this.p.x) * cos(this.ry) - (z - this.p.z) * sin(this.ry); if (abs(q) < .85 && abs(l) < 2.55) continue; const y = P.ground(x, z, WATER + 1); if (y < WATER - .28 || y > WATER + 1.7) continue; const d = max(0, abs(q) - .6) + max(0, abs(l) - 2.35) + (y < WATER + .05 ? .8 : 0); if (d > 2.6 || d >= bd || P.push({ x, y, z }, .3, 1.7)) continue; bd = d; b = { x, y, z }; } return b;
  }
  /** Freies Wasser unter dem ganzen Rumpf? */
  frei(x, z, ry) { const s = sin(ry), c = cos(ry); let g = 9; for (const [l, q] of [[2.1, 0], [-2.1, 0], [0, .5], [0, -.5], [1.2, .4], [1.2, -.4], [-1.2, .4], [-1.2, -.4]]) g = min(g, this.tief(x + s * l + c * q, z + c * l - s * q)); return g; }
  /** Ein Takt am Ruder. f: Schub −1…1, w: Drehwunsch −1…1, eil: kräftig */
  rudern(dt, f, w, eil) {
    this.t += dt; const G = this.G, akt = max(abs(f), abs(w)); this.eil = damp(this.eil || 0, eil ? 1 : 0, 3, dt); this.k = damp(this.k, akt > .08 ? 1 : 0, 4, dt); const T = lerp(2.15, 1.42, this.eil) * lerp(1.25, 1, min(1, akt)), u0 = this.u; if (akt > .08 || this.u < .46) this.u += dt / T; else this.u = damp(this.u, .72, 1.5, dt); if (this.u >= 1) this.u -= 1;
    const zug = this.u < .44 ? sin(PI * this.u / .44) : 0; if (u0 > this.u && akt > .08) { this.ein = 1; G.A.play('wood', { v: .13, rate: .62 + R() * .12, ...this.ort() }); } if (this.ein && this.u > .05) { this.ein = 0; G.A.play('platsch', { v: .13 + this.eil * .1, rate: 1.25 + R() * .3, ...this.ort() }); for (const i of [0, 1]) { const b = this.blatt(i); for (let k = 0; k < 4; k++) spritz(G, b.x, b.z, .42); } }
    this.wL = damp(this.wL || 0, w, 5, dt); this.fL = damp(this.fL || 0, f, 5, dt); const S = this.S0 || 1; this.v0 += this.fL * zug * lerp(5.2, 8.2, this.eil) * S * dt; this.v0 *= Math.exp(-dt * .47); this.wr += (this.wL * (.35 + zug * 1.6) * 1.15 - this.wr * 1.35) * dt * 1.9;
    this.treibe(dt);
  }
  /** Selbsttätig auf einen Punkt zurudern */
  zuPunkt(x, z, dt, eil, S = 1) { const d = wrapA(atan2(x - this.p.x, z - this.p.z) - this.ry); this.S0 = S; this.rudern(dt, clamp((cos(d) - .1) * 1.25, 0, 1), clamp(d * 1.5, -1, 1), eil); }
  ort() { return this.G.pl.mount === this ? {} : { x: this.p.x, z: this.p.z }; }
  /** Fahrt, Strömung und Ufer */
  treibe(dt) {
    const G = this.G; let vx = sin(this.ry) * this.v0, vz = cos(this.ry) * this.v0; const x0 = this.p.x, z0 = this.p.z, r0 = this.ry, t0 = this.frei(x0, z0, r0); if (t0 > .5) { if (x0 < -388) vz -= .16 * smooth(-392, -410, x0); else if (flussD(x0, z0) < 6) { vz += .2; } } const tx = this.stossX || 0, tz = this.stossZ || 0; vx += tx; vz += tz; this.stossX = tx * Math.exp(-dt * 2.5); this.stossZ = tz * Math.exp(-dt * 2.5);
    this.ry = wrapA(this.ry + this.wr * dt); if (this.frei(x0, z0, this.ry) < .22 && this.frei(x0, z0, this.ry) < t0) { this.ry = r0; this.wr *= -.2; }
    let nx = x0 + vx * dt, nz = z0 + vz * dt; const t1 = this.frei(nx, nz, this.ry); if (t1 < .24 && t1 < this.frei(x0, z0, this.ry)) { if (abs(this.v0) > .7) { G.A.play('stones', { v: .4, rate: .6, ...this.ort() }); if (G.pl.mount === this) G.shake?.(.12); } this.v0 *= -.08; nx = x0; nz = z0; this.auf = 1; } else this.auf = 0;
    const P = G.E.phys, s = sin(this.ry), c = cos(this.ry); for (const l of [1.75, 0, -1.75]) { const q = { x: nx + s * l, y: WATER - .25, z: nz + c * l }, a = q.x, b = q.z; if (P.push(q, .55, .7)) { const dx = clamp(q.x - a, -.3, .3), dz = clamp(q.z - b, -.3, .3); nx += dx; nz += dz; this.wr += (dx * c - dz * s) * sign(l) * .5; this.v0 *= 1 - min(1, dt * 5); if (abs(this.v0) > .8 && this.t > (this.bt || 0)) { this.bt = this.t + 1; G.A.play('wood', { v: .5, rate: .55, ...this.ort() }); } } }
    for (const o of this.K.L) if (o !== this) { const d = dist2(o.p.x, o.p.z, nx, nz); if (d < 2.1 && d > .01) { nx += (nx - o.p.x) / d * (2.1 - d) * .4; nz += (nz - o.p.z) / d * (2.1 - d) * .4; } }
    const X = clamp(nx, -604, HALF - 26), Z = clamp(nz, -388, 388); if ((X !== nx || Z !== nz) && G.pl.mount === this && this.t > (this.gt || 0)) { this.gt = this.t + 14; G.ui.note(X !== nx ? 'Das andere Ufer gehört dem Bischof von Worms. Dort legt niemand ungefragt an.' : 'Weiter hinaus trägt Euch der kleine Kahn nicht.', ''); } if (!this.auf && this.frei(X, Z, this.ry) < .1 && this.frei(x0, z0, this.ry) > .1) { nx = x0; nz = z0; } else { nx = X; nz = Z; } this.p.x = nx; this.p.z = nz;
  }
  /** Blattspitze eines Ruders in der Welt */
  blatt(i) { return this.rud[i].localToWorld(new V3(1.75, 0, 0)); }
  setze(dt, besetzt) {
    const g = this.g, S = this.see, a = this.t; this.neig = damp(this.neig || 0, clamp(-this.wr * this.v0 * .05, -.08, .08), 3, dt); g.position.set(this.p.x, WATER + sin(a * 1.35) * .012 + S * (.05 + sin(a * 1.9) * .07), this.p.z); g.rotation.set(sin(a * 1.1) * .008 + S * sin(a * 1.55 + 1) * .085 - (besetzt && this.u < .44 ? sin(PI * this.u / .44) * .012 : 0), this.ry, this.neig + sin(a * .9 + 2) * .012 + S * sin(a * 1.25) * .1, 'YXZ'); this.p.y = g.position.y;
    const k = this.k; for (const i of [0, 1]) { const s = i ? -1 : 1, q = this.rud[i]; if (!besetzt && !this.offen) { q.position.set(s * .22, .37, .3); q.rotation.set(0, -PI / 2 + s * .03, 0); continue; } const akt = clamp((this.fL || 0) - s * (this.wL || 0) * 1.1, -1, 1), am = max(.25, abs(akt)) * k, ri = akt < 0 ? -1 : 1, u = this.u, zieh = u < .44, e = zieh ? u / .44 : 1 - (u - .44) / .56, w = lerp(.62, -.58, zieh ? .5 - .5 * cos(PI * e) : .5 - .5 * cos(PI * e)) * am * ri, tauch = smooth(0, .07, u) * smooth(.47, .41, u), de = lerp(.02, lerp(-.115, -.33, tauch), k) - g.rotation.z * s * .8, fe = lerp(0, zieh ? 0 : 1.2 * sin(PI * (u - .44) / .56), k); q.position.set(s * (bo(-.13) - .01), .4, -.3); q.rotation.set(fe, i ? PI + w : -w, de, 'YZX'); }
    g.updateMatrixWorld(true);
    if (besetzt && dt && this.k > .5 && this.u > .46 && this.u < .8 && R() < dt * 14) { const b = this.blatt(R() * 2 | 0); this.G.E.fx.emit({ x: b.x, y: b.y, z: b.z, vy: -.2, g: -7, s0: .022, s1: .016, l: .3, a: .6, r: .8, gC: .9, b: .95 }); }
    if (this.lamp) { const q = this.welt(0, 1.13, L - .37); this.lamp.x = q.x; this.lamp.y = q.y; this.lamp.z = q.z; }
  }
  licht(an) { if (!!this.lamp === !!an) return; const W = this.G.E.world.lamps; this.lampG.visible = !!an; if (an) W.push(this.lamp = { x: this.p.x, y: 0, z: this.p.z, flame: .11, int: 13, range: 14, geht: 1 }); else { W.splice(W.indexOf(this.lamp), 1); this.lamp = null; } }
  /** Figur auf einen Platz setzen: 'ruder' (Blick zum Heck), 'heck' (Blick nach vorn), 'bug' */
  sitz(f, ort, dt, sc = 1) {
    const g = f.g, M = { ruder: [.3, -1, 0], heck: [-1.46, 1, 0], bug: [1.42, -1, .03] }[ort], [z, r, h] = M; f.unlook(); f.an.base('idle', .2); f.an.update(dt); const hue = (f.sex === 'f' ? .92 : .95) * sc, zug = this.u < .44 ? this.u / .44 : 1 - (this.u - .44) / .56, leh = ort === 'ruder' ? lerp(.36, -.16, .5 - .5 * cos(PI * zug)) * this.k * lerp(.75, 1.15, this.eil || 0) + .06 * (1 - this.k) : .06; const y = .33 + h + .1 - hue; this.welt(0, y, z, g.position); g.quaternion.copy(this.g.quaternion); if (r < 0) g.quaternion.multiply(HALB); g.updateMatrixWorld(true);
    const X = new V3(1, 0, 0).applyQuaternion(g.quaternion); f.weltDreh(f.bones.spine_01, new THREE.Quaternion().setFromAxisAngle(X, leh * .75)); f.weltDreh(f.bones.spine_03, new THREE.Quaternion().setFromAxisAngle(X, leh * .35 + .05)); f.weltDreh(f.bones.Head, new THREE.Quaternion().setFromAxisAngle(X, -leh * .7 - .03)); g.updateMatrixWorld(true);
    const l = (x, yy, zz) => g.localToWorld(new V3(x, yy, zz)), D = (x, yy, zz) => new V3(x, yy, zz).applyQuaternion(g.quaternion); for (const [s, n] of [[1, 'l'], [-1, 'r']]) {
      f.ik('thigh_' + n, 'calf_' + n, 'foot_' + n, l(s * .15, hue - .25, ort === 'ruder' ? .66 : .42), D(s * .25, 1, .35)); let H; if (ort === 'ruder') { const i = s > 0 ? 1 : 0; H = this.rud[i].localToWorld(new V3(-.43, .02, 0)); } else H = l(s * .14, hue + .13, .34); f.ik('upperarm_' + n, 'lowerarm_' + n, 'hand_' + n, H, D(s * .55, -1, -.25)); }
  }
  /** Mitfahrer: Statist nimmt Platz */
  nimm(s, ort = 'heck') { this.mit.push({ s, ort }); s.boot = this; s.ziel = null; const alt = s.update; s.update = (dt, d) => { if (s.hin || !s.boot) return; s.p.copy(this.p); s.ry = this.ry + (ort === 'heck' ? 0 : PI); s.v0 = 0; if (s.vis(d)) { this.sitz(s.f, ort, dt, s.f.spec?.scale || 1); if (d < 9) s.f.mimic?.(dt, this.G.talkTo === s || s.redet ? 1 : 0); s.nachSitz?.(dt); } }; s.altUp = alt; return s; }
  gib(s) { this.mit = this.mit.filter(m => m.s !== s); s.boot = null; s.f.unlook(); delete s.update; return s; }
  weg() { this.licht(0); for (const m of [...this.mit]) this.gib(m.s); this.G.E.scene.remove(this.g); this.hin = 1; }
}
const HALB = new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), PI);
/** Steuerung durch den Spieler; Aufruf aus reiten() */
export function steuern(pl, dt, I, v, m, wa) {
  const h = pl.mount, G = pl.G; let f = 0, w = 0; const eil = v.run && m > .7 && pl.st > 1; if (m > .06 && !h.sperre) { const d = wrapA(wa - h.ry); w = clamp(d * 1.5, -1, 1) * min(1, m * 1.5); f = h.aufT > 0 && abs(d) > 1.7 ? -.7 * m : abs(d) > 2.3 && h.v0 > .6 ? -.5 : clamp((cos(d) - .1) * 1.25, 0, 1) * m; } if (eil) { pl.st -= dt * 6.5 * (1 - G.kn.r('schwimmen') * .05); pl.stW = .4; if (pl.st <= 1) pl.keuch(); }
  h.aufT = h.auf ? 2.2 : max(0, (h.aufT || 0) - dt); I.took('sprung'); I.took('angriff'); I.took('schwer'); I.took('ausweichen'); I.took('bogen'); h.S0 = 1; h.rudern(dt, f, w, eil); h.setze(dt, 1); pl.mk = min(1, (pl.mk || 0) + dt * 3); pl.speed = abs(h.v0); pl.p.set(h.p.x, WATER + .1, h.p.z); pl.ry = h.ry; pl.ground = true; pl.vy = 0; pl.f.g.visible = true; h.sitz(pl.f, 'ruder', dt); h.landT = (h.landT || 0) - dt; if (h.landT < 0) { h.landT = .25; h.land = abs(h.v0) < 2.2 ? h.landung() : null; }
}
export class Kaehne {
  constructor(G) { this.G = G; this.L = []; for (const id in LIEGE) { const o = LIEGE[id]; if (o.fluss) { const [x, z, ry] = ufer(G, o.fluss); o.x = x; o.z = z; o.ry = ry; } this.L.push(new Kahn(this, id, o.x, o.z, o.ry)); } }
  /** Ferner Schein der Kapellenlaterne */
  schein(n) {
    const G = this.G, l = G.E.world.nikLampe; if (!l) return; if (!this.hof) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, 'rgba(255,240,205,1)'); for (const [q, a] of [[.05, .9], [.1, .5], [.18, .23], [.3, .1], [.46, .04], [.7, .012], [1, 0]]) v.addColorStop(q, `rgba(255,${190 - q * 80 | 0},${110 - q * 70 | 0},${a})`); g.fillStyle = v; g.fillRect(0, 0, 64, 64); this.hof = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); this.hof.position.set(l.x, l.y + .12, l.z); G.E.scene.add(this.hof); }
    const C = G.E.cam.position, d = Math.hypot(C.x - l.x, C.z - l.z), an = l.aus || C.y < -20 ? 0 : smooth(.2, .5, n) * smooth(3, 16, d); this.hof.visible = an > .01; if (this.hof.visible) { const s = (.6 + d * .042) * (1 + .05 * sin(G.S.sec * 7) + .03 * sin(G.S.sec * 13)); this.hof.scale.set(s, s, 1); this.hof.material.opacity = an * .95; }
  }
  get S() { return this.G.S.kahn ??= {}; }
  hol(id) { return this.L.find(b => b.id === id); }
  /** Zusätzlicher Kahn für eine Szene */
  neu(id, x, z, ry) { const b = new Kahn(this, id, x, z, ry); b.szene = 1; this.L.push(b); return b; }
  loesch(b) { if (this.G.pl.mount === b) this.G.pl.absitzen(true); b.weg(); this.L = this.L.filter(q => q !== b); }
  heim(b) { const o = LIEGE[b.id]; if (!o) return; b.p.set(o.x, WATER, o.z); b.ry = o.ry; b.v0 = b.wr = 0; delete this.S[b.id]; b.setze(0); }
  start() { for (const b of [...this.L]) if (b.szene) this.loesch(b); for (const b of this.L) { b.licht(0); b.v0 = b.wr = b.see = 0; b.mit = []; b.sperre = 0; const s = this.S[b.id]; this.heimS(b, s); } const d = this.S.drin && this.hol(this.S.drin); if (d) this.ein(d, true); }
  heimS(b, s) { if (!s) return this.heim(b); b.p.set(s[0], WATER, s[1]); b.ry = s[2]; b.setze(0); }
  /** Vor dem Speichern: Lage merken */
  merke() { for (const b of this.L) if (!b.szene) { const o = LIEGE[b.id]; if (dist2(b.p.x, b.p.z, o.x, o.z) > 1.2 || this.G.pl.mount === b) this.S[b.id] = [+b.p.x.toFixed(2), +b.p.z.toFixed(2), +b.ry.toFixed(3)]; else delete this.S[b.id]; } const m = this.G.pl.mount; if (m?.kahn && !m.szene) this.S.drin = m.id; else delete this.S.drin; }
  ein(b, still) { const pl = this.G.pl; if (pl.nass) pl.nass = 0; pl.aufsitzen(b); b.land = null; b.landT = .6; b.u = .72; if (!still) { b.wr += .12; this.G.A.play('wood', { v: .5, rate: .7 }); this.G.A.play('platsch', { v: .25, rate: .8 }); if (!this.G.S.fl.ruderHinweis) { this.G.S.fl.ruderHinweis = 1; this.G.ui.note('Rudert mit dem Laufknopf. Zum Aussteigen dicht ans Ufer fahren.', ''); } } }
  such(add) { for (const b of this.L) { if (b.zu || b === this.G.pl.mount) continue; const s = sin(b.ry), c = cos(b.ry), p = this.G.pl.p, l = clamp((p.x - b.p.x) * s + (p.z - b.p.z) * c, -2.1, 2.1); add({ type: 'kahn', b, x: b.p.x + s * l, y: WATER + .2, z: b.p.z + c * l }, 3.1, b.label || 'In den Kahn steigen', .3); } }
  /** Erste Landung auf der Insel; ohne Kahn in Reichweite treibt einer an */
  insel(dt) { const G = this.G, p = G.pl.p; if (p.x > -460 || G.pl.mount || G.regie.S || dist2(p.x, p.z, INSEL.x, INSEL.z) > 62) { this.inT = 0; return; } if (!G.S.fl.insel && p.y > WATER) { G.S.fl.insel = 1; G.xp(40); G.ui.banner('Nikolausinsel', 'Hierher kommt nur, wer rudert.'); G.A.play('page', { v: .5 }); } if ((this.inT = (this.inT || 0) + dt) > 8) { this.inT = 0; if (!this.L.some(b => !b.zu && dist2(b.p.x, b.p.z, INSEL.x, INSEL.z) < 75)) { const b = this.hol('laurissa'); b.p.set(-476.4, WATER, 100.6); b.ry = -PI / 2; b.v0 = b.wr = 0; b.setze(0); } } }
  update(dt) {
    const G = this.G, pl = G.pl, n = G.E.U.uNight.value; this.schein(n); this.insel(dt); for (const b of this.L) { const fahr = pl.mount === b, d = dist2(b.p.x, b.p.z, pl.p.x, pl.p.z); b.g.visible = d < 190 && pl.p.y > -20; if (fahr) { b.licht(n > .3 && !b.dunkel); continue; } if (b.selbst) { b.selbst(dt, d); continue; } b.licht(b.leuchtet && n > .25); const o = LIEGE[b.id]; if (o && d > 60 && !pl.mount && !G.regie.S && !b.bleib) { const e = dist2(pl.p.x, pl.p.z, o.x, o.z); if (e < 80 && dist2(b.p.x, b.p.z, o.x, o.z) > 30 && (e > 40 || (b.fehlt = (b.fehlt || 0) + dt) > 12)) { b.fehlt = 0; this.heim(b); } } if (d > 90) continue; b.t += dt; b.v0 *= Math.exp(-dt * .9); b.wr *= Math.exp(-dt * 1.4); b.k = 0; if (abs(b.v0) > .02 || abs(b.wr) > .01) { b.p.x += sin(b.ry) * b.v0 * dt * .5; b.p.z += cos(b.ry) * b.v0 * dt * .5; } b.setze(dt); }
  }
  /** Kielwasser der Kähne für die Wasserfläche */
  wellen(W) { const p = this.G.pl.p; for (const b of this.L) { const d = dist2(b.p.x, b.p.z, p.x, p.z); if (d > 60 || !b.g.visible) continue; const s = sin(b.ry), c = cos(b.ry); W.push([-3 + d * .01, b.p.x + s * 1.9, b.p.z + c * 1.9, b.ry, .12 + abs(b.v0) * .55]); if (abs(b.v0) > .5) W.push([-2 + d * .01, b.p.x - s * 1.7, b.p.z - c * 1.7, b.ry, abs(b.v0) * .4]); if ((this.G.pl.mount === b || b.selbst) && b.k > .3 && b.u < .5) for (const i of [0, 1]) { const q = b.blatt(i); W.push([-1 + d * .01, q.x, q.z, b.ry, .7]); } } }
}
/** Stelle dicht am Ostufer der Lindach bei Tiefe */
function ufer(G, z) { const T = G.E.terrain; let x = 0; for (let q = -20; q < 60; q += .5) if (flussD(q, z) < 1) { x = q; break; } while (T.height(x + .9, z) < WATER - .3 && x < 80) x += .2; let a = x; while (T.height(a + .9, z + 3) < WATER - .3 && a < 80) a += .2; while (T.height(a + .9, z + 3) >= WATER - .3 && a > -80) a -= .2; return [x - .25, z, atan2(a - x, 3)]; }
