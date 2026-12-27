// Handkarren: zwei Räder, zwei Holme. Man geht zwischen den Holmen und zieht; jedes Rad rollt so weit, wie es muss, und hüpft über Steine
import * as THREE from 'three'; import { STOFF, teil } from './gussglocke.js'; import { Halten, Tun, rechts, vorn } from './tun.js'; import { roadAt } from './terrain.js'; import { clamp, damp, dist2, smooth, wrapA } from './util.js';
const V3 = THREE.Vector3, V = (x = 0, y = 0, z = 0) => new V3(x, y, z), PI = Math.PI, { sin, cos, min, max, abs, atan2, hypot } = Math, HOCH = V(0, 1, 0);
/** Maße in Metern: Radhalbmesser, halbe Spurweite, Boden der Ladefläche, Abstand Achse–Ziehender, Griffhöhe, halber Abstand der Holme */
export const KM = { rad: .4, spur: .5, flur: .53, zug: 1.72, griff: .92, holm: .33 };
let RADG; const radG = () => RADG ??= (() => { const R = KM.rad, f = new THREE.Shape(); f.absarc(0, 0, R, 0, PI * 2, false); const h = new THREE.Path(); h.absarc(0, 0, R - .07, 0, PI * 2, true); f.holes.push(h); const g = new THREE.ExtrudeGeometry(f, { depth: .055, bevelEnabled: false, curveSegments: 26 }); g.translate(0, 0, -.0275); g.rotateY(PI / 2); return g; })();
const stab = (g, m, a, b, r, r2 = r) => { const d = b.clone().sub(a), l = d.length(), q = teil(g, new THREE.CylinderGeometry(r2, r, l, 9), m); q.position.copy(a).addScaledVector(d, .5); q.quaternion.setFromUnitVectors(HOCH, d.normalize()); return q; };
export class Handkarren {
  constructor(S, x, z, ry) {
    this.S = S; const G = this.G = S.G; this.p = V(x, G.E.phys.ground(x, z, S.h(x, z) + 1.2), z); this.ry = ry; this.ni = this.ro = 0; this.hub = 0; this.vh = 0; this.v = 0; this.ruck = 0; this.steine = []; const g = this.g = new THREE.Group(), H = STOFF.holz(), D = STOFF.dunkel(), F = KM.flur, k = (a, b, c, m, ...o) => teil(g, new THREE.BoxGeometry(a, b, c), m, ...o);
    k(KM.spur * 2 - .06, .08, .08, D, 0, KM.rad, 0); for (const s of [-1, 1]) { k(.07, .07, 1.92, D, s * .3, F - .055, -.12); stab(g, H, V(s * .31, F - .04, .74), V(s * KM.holm, KM.griff, KM.zug + .1), .03, .021); k(.05, .5, .05, D, s * .3, .27, .72); /* Rungen und Seitenbretter */ for (const z of [-1, -.34, .32, .8]) k(.035, .3, .035, D, s * .43, F + .12, z); for (const y of [.09, .2]) k(.02, .085, 1.92, H, s * .41, F + y, -.1); }
    for (let i = 0; i < 6; i++) k(.128, .022, 1.94, H, -.335 + i * .134, F - .008, -.1); k(.8, .16, .022, H, 0, F + .1, .87);
    this.raeder = [-1, 1].map(s => { const r = new THREE.Group(); teil(r, radG(), H); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; stab(r, H, V(0, sin(a) * .04, cos(a) * .04), V(0, sin(a) * (KM.rad - .06), cos(a) * (KM.rad - .06)), .017); } teil(r, new THREE.CylinderGeometry(.055, .055, .17, 12), D, 0, 0, 0, 0, 0, PI / 2); teil(r, new THREE.TorusGeometry(KM.rad - .002, .008, 6, 34), STOFF.eisen(), 0, 0, 0, 0, PI / 2); r.position.set(s * KM.spur, KM.rad, 0); r.rotation.x = s; g.add(r); return r; });
    S.mesh(g); this.stell(x, z, ry);
  }
  /** Punkt am Karren: nach links, Höhe über Boden, nach vorn */
  ort(x, y, z) { return this.g.localToWorld(V(x, y, z)); }
  stell(x, z, ry) { this.p.set(x, this.G.E.phys.ground(x, z, this.p.y + .8), z); this.ry = ry; this.lage(1); }
  boden(x, z) { return this.G.E.phys.ground(x, z, this.p.y + .7); }
  lage(dt) {
    const s = sin(this.ry), c = cos(this.ry), W = KM.spur, h = (a, b) => this.boden(this.p.x + c * a + s * b, this.p.z - s * a + c * b), l = h(W, 0), r = h(-W, 0), v = h(0, 1.1), y = max((l + r) / 2, h(0, 0) - .05); this.p.y = dt === 1 ? y : damp(this.p.y, y, 16, dt); const m = (l + r) / 2; this.ni = damp(this.ni, clamp(-atan2(v - m, 1.1), -.3, .3), dt === 1 ? 999 : 8, dt); this.ro = damp(this.ro, clamp(atan2(l - r, W * 2), -.22, .22), dt === 1 ? 999 : 10, dt);
    /* Hüpfen über einen Stein */ if (dt !== 1) { this.vh -= 9 * dt; this.hub = max(0, this.hub + this.vh * dt); if (!this.hub) this.vh = 0; } this.g.position.copy(this.p); this.g.position.y += this.hub; this.g.rotation.set(this.ni - this.hub * .5, this.ry, this.ro + this.hub * (this.hs || 0) * 1.2, 'YXZ'); this.g.updateMatrixWorld(true);
  }
  /** Wo man steht, um zu ziehen */
  get platz() { return this.ort(0, 0, KM.zug - .12); }
  /** Zwischen die Holme treten und anheben */
  nimm(dann) {
    const S = this, G = this.G, q = this.platz; new Tun(G, function* (T) { const p = T.p, a = S.innen(p.p.x, p.p.z); if (abs(a.x) > .5 || a.z < KM.zug - .5) { const v = S.ort(a.x < 0 ? -.75 : .75, 0, KM.zug + .55); if (a.z < KM.zug) yield* T.geh(v.x, v.z, { v: 2, max: 3.4, ab: .3 }); const w = S.ort(0, 0, KM.zug + .5); yield* T.geh(w.x, w.z, { v: 1.8, max: 2, ab: .2 }); } yield* T.geh(q.x, q.z, { v: 1.2, max: 1.6, ab: .1, ry: S.ry }); T.beuge(.12, .4, 5); T.stab('l', () => S.griffe(1), 3); T.stab('r', () => S.griffe(-1), 3); yield* T.warte(.5); G.A.play('wood', { v: .35, rate: .7 }); T.beuge(0, .05, 5); yield* T.warte(.3); }, { reiter: 0, sicht: 0, frei: 1, dann: ok => { if (!ok && G.regie.auto !== 1 && dist2(G.pl.p.x, G.pl.p.z, q.x, q.z) > .7) return; S.fass(); dann?.(); } });
  }
  innen(x, z) { return this.g.worldToLocal(V(x, this.p.y, z)); }
  griffe(s) { const a = this.ort(s * KM.holm, KM.griff - .035, KM.zug - .02), b = this.ort(s * .31, KM.flur, .74); return { p: a, d: a.clone().sub(b).normalize() }; }
  fass() { const p = this.G.pl, q = this.platz; this.G.pl.place?.(q.x, q.z, this.ry, this.p.y); p.speed = 0; const H = this.H = new Halten(this.G, this.last ? 1.9 : 2.6); H.stab('l', () => this.griffe(1), 9); H.stab('r', () => this.griffe(-1), 9); this.zieht = 1; }
  lass() { if (!this.zieht) return; this.zieht = 0; this.H?.weg(); this.H = null; this.v = 0; this.G.A.play('wood', { v: .3, rate: .6 }); }
  /** Rüttelt je nach Grund: Pflaster stark, Weg mittel, Wiese kaum. Liefert den Stoß dieses Bildes, 0 bis 1 */
  takt(dt) {
    this.ruck = 0; if (!dt) return 0; const G = this.G, p = G.pl; if (this.zieht) {
      if (p.traegt !== this.H || p.dead || p.mount || p.combat > 2) { this.lass(); return 0; } const L = KM.zug - .12, ax = this.p.x, az = this.p.z; let dx = p.p.x - ax, dz = p.p.z - az; let a = atan2(dx, dz); /* Der Karren schwenkt träge nach */ const w = clamp(wrapA(a - this.ry), -1.5 * dt - .002, 1.5 * dt + .002); this.ry += w; if (abs(wrapA(p.ry - this.ry)) > 1.15 && p.speed > .1) p.ry = this.ry + clamp(wrapA(p.ry - this.ry), -1.15, 1.15);
      let nx = p.p.x - sin(this.ry) * L, nz = p.p.z - cos(this.ry) * L; const q = V(nx, this.p.y, nz); if (G.E.phys.push(q, .44, 1) && hypot(q.x - nx, q.z - nz) > .01) { p.p.x += q.x - nx; p.p.z += q.z - nz; nx = q.x; nz = q.z; } const weg = (nx - ax) * sin(this.ry) + (nz - az) * cos(this.ry), v = weg / dt; this.v = damp(this.v, clamp(v, -3, 3), 14, dt); this.p.x = nx; this.p.z = nz; const dreh = w * KM.spur; this.raeder[0].rotation.x += (weg - dreh) / KM.rad; this.raeder[1].rotation.x += (weg + dreh) / KM.rad;
      const s = abs(this.v), G0 = G.E.phys, y = G0.ground(nx, nz, this.p.y + .7), art = this.grund = G0.surf === 'wood' ? 'wood' : G0.surf === 'stone' || y > G.E.terrain.height(nx, nz) + .2 ? 'stone' : G.E.terrain.surface(nx, nz) === 'stone' ? 'stone' : roadAt(nx, nz).d < 1.6 ? 'weg' : 'gras', rauh = { stone: 1, wood: .8, weg: .36, gras: .1 }[art]; this.ruck = rauh * smooth(.45, 1.9, s) * .55; if (s > .2 && (this.kt = (this.kt ?? .2) - dt * s) < 0) { this.kt = .34 + Math.random() * .3; G.A.play(art === 'gras' ? 'grass' : 'stones', { v: .08 + rauh * .2 * min(1.4, s), rate: .7 + Math.random() * .3, x: nx, z: nz }); if (rauh > .3 && s > .9) this.stoss(rauh * .05 * s, Math.random() < .5 ? 1 : -1); }
      /* Steine auf dem Weg */ for (const e of this.steine) { if (e.zu > 0) { e.zu -= dt; continue; } for (const r of [-1, 1]) { const o = this.ort(r * KM.spur, 0, 0); if (dist2(o.x, o.z, e.x, e.z) < e.r + .05 && s > .15) { e.zu = 1.2; const k = clamp(.45 + s * .4) * (e.r / .15); this.stoss(.05 + k * .07, r); this.ruck = max(this.ruck, k); G.A.play('wood', { v: .6 * k + .2, rate: .55, x: nx, z: nz }); G.A.play('stones', { v: .5 * k, x: nx, z: nz }); this.je?.(e, k); } } }
    } this.lage(dt); return this.ruck;
  }
  stoss(h, s) { this.vh = Math.sqrt(2 * 9 * h); this.hs = s; }
  weg() { this.lass(); this.S.meshweg(this.g); }
}
/** Feldstein, halb im Weg */
export const feldstein = (r, k) => { const g = new THREE.SphereGeometry(r, 12, 9), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const n = 1 + sin(P.getX(i) * 23 + k) * cos(P.getZ(i) * 27 + k * 2) * .16 + sin(P.getY(i) * 31 + k) * .06; P.setXYZ(i, P.getX(i) * n * 1.2, P.getY(i) * n * .72, P.getZ(i) * n); } g.computeVertexNormals(); return g; };
void rechts; void vorn;
