// Ochsenkarren: zwei Räder, Deichsel, Joch. Die Ochsen ziehen, der Karren folgt dem Boden, jedes Rad rollt genau so weit, wie es muss
import * as THREE from 'three'; import { boxG, M4 } from './build.js'; import { clamp, damp, wrapA } from './util.js'; import { Rind, ochse } from './wegrand/vieh.js';
const V3 = THREE.Vector3, PI = Math.PI, { sin, cos, abs, atan2, max, min } = Math;
/** Maße in Metern: Radhalbmesser, halbe Spurweite, Achse bis Joch, Achse bis Ochsenmitte, Höhe des Jochs, Ochsen seitlich */
export const MASS = { rad: .64, spur: .76, joch: 3.2, ochs: 2.42, hoch: 1.63, seit: .47, sitz: [.0, 1.13, .74] };
const HELL = [.74, .62, .46], HOLZ = [.6, .5, .38], DUNKEL = [.42, .35, .27];
let vorlage;
/** Balken von a nach b */
const balken = (B, set) => (x0, y0, z0, x1, y1, z1, s = .08, t = s, tint = HOLZ, mat = 'beam') => { const a = new V3(x0, y0, z0), e = new V3(x1, y1, z1).sub(a), l = e.length(); B.add(boxG(s, l, t, .6, false), mat, new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), e.normalize()), new V3(1, 1, 1)), { set, tint }); };
function bauen(G) {
  if (!vorlage) {
    const B = G.E.world.B, fert = s => B.finish(new THREE.Group(), s), { rad: R, spur: W, joch: J, hoch: H, seit: Q } = MASS, set = 'karren2', b = balken(B, set);
    /* Fahrgestell: Achse, zwei Tragbäume, Deichsel mit Keil */ b(-W + .1, R, 0, W - .1, R, 0, .13, .13, DUNKEL); for (const s of [-1, 1]) b(s * .46, R + .12, -1.22, s * .46, R + .12, 1.06, .1, .12); for (const z of [-1.1, -.4, .35, 1]) b(-.58, R + .2, z, .58, R + .2, z, .07, .07); b(0, R + .03, -.5, 0, H - .1, J + .16, .095, .095, HELL);
    /* Boden aus Brettern, Leitern an den Seiten, niedrige Schütze vorn und hinten */ for (let i = 0; i < 7; i++) B.add(boxG(.15, .03, 2.26, .7, false), 'plank', M4(-.48 + i * .16, R + .235, -.06, 0, 1), { set, tint: HELL.map(c => c * (.86 + (i * 7 % 5) * .05)) });
    for (const s of [-1, 1]) { for (const [y, k] of [[.36, 0], [.74, 1]]) b(s * (.6 + k * .1), R + y, -1.3, s * (.6 + k * .1), R + y, 1.16, .06, .06); for (let i = 0; i < 8; i++) { const z = -1.18 + i * .322; b(s * .56, R + .16, z, s * .72, R + .84, z, .036, .036, i % 3 ? HELL : HOLZ); } }
    for (const z of [-1.2, 1.06]) for (const y of [.34, .52, .7]) b(-.64, R + y, z, .64, R + y, z, .11, .035, HELL, 'plank'); /* Bock */ b(-.68, R + .47, .74, .68, R + .47, .74, .04, .3, HELL, 'plank');
    /* Joch: über den Nacken geschwungen, darunter die Bügel */ const N = 26, P = []; for (let i = 0; i <= N; i++) { const x = -.86 + 1.72 * i / N; P.push(new V3(x, H + .05 * cos((abs(x) - Q) * 5.2) - .02 * (abs(x) > .7), J)); } B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 40, .058, 9), 'beam', M4(), { set, tint: HELL });
    for (const s of [-1, 1]) { const K = []; for (let i = 0; i <= 14; i++) { const a = PI * i / 14; K.push(new V3(s * Q + cos(a) * .22, H - .06 - sin(a) * .7, J)); } B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(K), 26, .017, 7), 'beam', M4(), { set, tint: DUNKEL }); } for (const q of [-1, 0, 1]) B.add(new THREE.TorusGeometry(.085, .016, 7, 16), 'heu', M4(q * .025, H - .03, J, q * .1, 1, 0, 0), { set });
    const kasten = fert(set), RS = 'karrenrad';
    { const f = new THREE.Shape(); f.absarc(0, 0, R, 0, PI * 2, false); const h = new THREE.Path(); h.absarc(0, 0, R - .095, 0, PI * 2, true); f.holes.push(h); const g = new THREE.ExtrudeGeometry(f, { depth: .075, bevelEnabled: false, curveSegments: 30 }); g.translate(0, 0, -.0375); g.rotateY(PI / 2); B.add(g, 'plank', M4(), { set: RS, tint: HOLZ }); const c = balken(B, RS); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; c(0, sin(a) * .06, cos(a) * .06, 0, sin(a) * (R - .08), cos(a) * (R - .08), .042, .056, HELL); /* Fugen der Felgen */ if (i % 2) { const q = a + .31; c(-.0385, sin(q) * (R - .094), cos(q) * (R - .094), -.0385, sin(q) * (R - .002), cos(q) * (R - .002), .006, .012, DUNKEL); c(.0385, sin(q) * (R - .094), cos(q) * (R - .094), .0385, sin(q) * (R - .002), cos(q) * (R - .002), .006, .012, DUNKEL); } }
      const n = new THREE.CylinderGeometry(.075, .075, .3, 14); n.rotateZ(PI / 2); B.add(n, 'beam', M4(), { set: RS, tint: HOLZ }); for (const x of [-.09, .09]) { const r = new THREE.TorusGeometry(.078, .009, 6, 18); r.rotateY(PI / 2); B.add(r, 'p_metal0', M4(x, 0, 0), { set: RS }); } const st = new THREE.CylinderGeometry(.04, .04, .36, 10); st.rotateZ(PI / 2); B.add(st, 'beam', M4(), { set: RS, tint: DUNKEL }); }
    vorlage = { kasten, rad: fert(RS) };
  }
  const kl = L => [...(L.children || L)].map(m => { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = c.receiveShadow = true; return c; }), g = new THREE.Group(); g.add(...kl(vorlage.kasten)); const r = [-1, 1].map(s => { const q = new THREE.Group(); q.add(...kl(vorlage.rad)); q.position.set(s * MASS.spur, MASS.rad, 0); q.rotation.x = Math.random() * 6; g.add(q); return q; }); return { g, r };
}
/** B: Bühne oder Fund; o.tint: Farben der Ochsen, o.namen */
export class Karren {
  constructor(B, x, z, ry, o = {}) {
    this.B = B; const G = this.G = B.G, b = bauen(G); this.g = b.g; this.raeder = b.r; B.mesh(this.g); this.kahn = this.wagen = this.szene = 1; this.p = new V3(x, G.E.phys.ground(x, z), z); this.ry = ry; this.v0 = this.w0 = this.wr = 0; this.soll = 0; this.lenk = 0; this.sitze = []; this.t = 0;
    this.ochsen = [1, -1].map((s, i) => { const q = B.stat('cow', x, z, ry, { tint: (o.tint || [0x9a6a3c, 0xc8a878])[i], n: (o.namen || ['Falch', 'Blass'])[i] }); ochse(q); q.f.g.scale.setScalar(1.05); q.seite = s; q.fest = { x, y: 0, z, ry }; q.h = 1.4; q.r = .4; q.rr = new Rind(q); q.geschubst = () => {}; return q; }); this.lage(1);
  }
  /** Punkt am Karren in der Welt: links (+x), hoch, vorn */
  ort(x, y, z, v = new V3()) { return this.g.localToWorld(v.set(x, y, z)); }
  /** Punkt der Welt im Karren */
  innen(x, z) { const dx = x - this.p.x, dz = z - this.p.z, s = sin(this.ry), c = cos(this.ry); return [dx * c - dz * s, dx * s + dz * c]; }
  boden(x, z) { return this.G.E.phys.ground(x, z, (this.p.y || this.G.E.terrain.height(x, z)) + 1.2); }
  lage(dt) {
    const { rad: R, spur: W, joch: J, ochs: O, hoch: H, seit: Q } = MASS, s = sin(this.ry), c = cos(this.ry), at = (x, z) => this.boden(this.p.x + c * x + s * z, this.p.z - s * x + c * z), l = at(W, 0), r = at(-W, 0), y = (l + r) / 2, yo = (at(Q, O) + at(-Q, O)) / 2, k = dt >= 1 ? 1 : 1 - Math.exp(-14 * dt); this.p.y += (y - this.p.y) * k; if (dt >= 1) this.p.y = y; const ho = this.jochHoch ?? H, ni = Math.asin(clamp((yo + ho - (this.p.y + H)) / J, -.7, .7)), ro = atan2(l - r, W * 2); this.ni = (this.ni ?? ni) + (ni - (this.ni ?? ni)) * k; this.ro = (this.ro ?? ro) + (ro - (this.ro ?? ro)) * k;
    this.g.position.copy(this.p); this.g.rotation.set(-this.ni + (this.nick || 0), this.ry, this.ro + (this.wank || 0), 'YXZ'); this.g.updateMatrixWorld(true);
    for (const q of this.ochsen) { const x = q.seite * Q, X = this.p.x + c * x + s * O, Z = this.p.z - s * x + c * O, Y = this.boden(X, Z); q.fest.y = dt >= 1 ? Y : damp(q.fest.y, Y, 12, dt); q.fest.x = X; q.fest.z = Z; q.fest.ry = this.ry + (this.w0 || 0) * .5; q.p.set(X, q.fest.y, Z); q.ry = q.fest.ry; if (dt >= 1) q.sync(); }
    for (const q of this.sitze) this.setzen(q);
  }
  /** Bewegung mit Geschwindigkeit v und Drehung w; ohne Angaben die eigenen Sollwerte */
  takt(dt, v = this.soll, w = this.lenk) {
    const G = this.G; this.t += dt; this.v0 = damp(this.v0, v, v < this.v0 ? 2.4 : 1.3, dt); this.w0 = damp(this.w0, w * clamp(abs(this.v0) / .6, 0, 1), 2.6, dt); if (abs(this.v0) < .015 && !v) this.v0 = 0; const { rad: R, spur: W, ochs: O } = MASS; this.p.x += sin(this.ry) * this.v0 * dt; this.p.z += cos(this.ry) * this.v0 * dt; this.ry = wrapA(this.ry + this.w0 * dt);
    this.raeder[1].rotation.x += (this.v0 - this.w0 * W) / R * dt; this.raeder[0].rotation.x += (this.v0 + this.w0 * W) / R * dt; const a = abs(this.v0); this.nick = sin(this.t * 7.1) * .0035 * min(1, a); this.wank = sin(this.t * 3.7) * .008 * min(1, a) + (this.stoss || 0) * sin(this.t * 13); this.stoss = damp(this.stoss || 0, 0, 2.2, dt); this.lage(dt);
    for (const q of this.ochsen) { const sp = Math.hypot(this.v0, this.w0 * O), an = q.f.an; if (sp > .1) an.base('walk', .35, clamp(sp / 1.35, .45, 1.6) * (this.v0 < -.05 ? -1 : 1)); else an.base('idle', .5); if (sp > .2) q.steps?.(sp, dt, .3); }
    /* Holz auf Holz: jede Umdrehung quietscht an derselben Stelle */ if (a > .15) { this.weg = (this.weg || 0) + a * dt; if (this.weg > R * PI * 2 / 2) { this.weg = 0; this.hin = !this.hin; if (G.pl.p.distanceTo(this.p) < 60) G.A.play('achse', { v: .3 * min(1, a + .2), rate: this.hin ? 1 : 1.13, x: this.p.x, z: this.p.z }); } } this.raum();
  }
  /** Niemand läuft durch den Karren */
  raum() { const G = this.G, pl = G.pl; if (pl.mount === this || pl.tun?.amKarren) return; const h = pl.mount && !pl.mount.kahn ? pl.mount.p : pl.p; if (abs(h.y - this.p.y) > 1.6) return; const [x, z] = this.innen(h.x, h.z), bx = 1.0 + .26, z0 = -1.55, z1 = 1.62; if (abs(x) > bx || z < z0 || z > z1) return; const dx = bx - abs(x), dv = z1 - z, dh = z - z0, s = sin(this.ry), c = cos(this.ry); let ax = 0, az = 0; if (dx < dh || z > 0) ax = dx * (x < 0 ? -1 : 1); else az = -dh; void dv; const q = { x: h.x + c * ax + s * az, y: h.y, z: h.z - s * ax + c * az }; G.E.phys.push(q, .3, 1.7); h.x = q.x; h.z = q.z; }
  /** Lenkwunsch auf einen Punkt zu */
  zu(x, z, eng = .34) { const [q, l] = this.innen(x, z), d = max(1, Math.hypot(q, l)), a = atan2(q, l); return clamp(2 * max(.4, abs(this.v0)) * sin(a) / d, -eng, eng); }
  /** Bahn [[x, z] …]; this.s ist der Weg der Achse in Metern */
  bahn(P, s = 0) { this.K = new THREE.CatmullRomCurve3(P.map(([x, z]) => new V3(x, 0, z)), false, 'centripetal'); this.K.L = this.K.getLength(); this.s = s; const a = this.auf(s), t = this.auf(s + 1); this.p.set(a.x, 0, a.z); this.p.y = this.G.E.phys.ground(a.x, a.z); this.ry = atan2(t.x - a.x, t.z - a.z); this.lage(1); return this; }
  auf(s) { return this.K.getPointAt(clamp(s / this.K.L)); }
  /** Weg der Achse auf der Bahn nachführen */
  nah() { let b = this.s, d = 1e9; for (let s = max(0, this.s - 1); s <= min(this.K.L, this.s + 3); s += .25) { const p = this.auf(s), e = (p.x - this.p.x) ** 2 + (p.z - this.p.z) ** 2; if (e < d) { d = e; b = s; } } this.s = b; return Math.sqrt(d); }
  folgt(dt, v) { this.nah(); const z = this.auf(this.s + 4.4); this.lenk = this.zu(z.x, z.z); this.soll = this.K.L - this.s < 3.4 ? 0 : v; this.takt(dt); return this.soll > 0; }
  // ---------- Mitfahren
  /** Jemand sitzt auf dem Bock: q = { s: Figur, x: seitlich, neig: Neigung zur Seite, vor: nach vorn gesunken } */
  setz(s, x) { const q = { s, x, neig: 0, vor: 0 }; this.sitze.push(q); s.karren = q; s.steh?.('sit'); s.r = 0; this.setzen(q); return q; }
  runter(s) { this.sitze = this.sitze.filter(q => q.s !== s); s.fest = null; s.karren = null; s.r = .32; }
  setzen(q) { const [, y, z] = MASS.sitz, s = q.s, h = s.f.g.scale.y, p = this.ort(q.x, y - .47 * h, z); s.p.copy(p); s.ry = this.ry + (q.dreh || 0); if (s.fest !== undefined || !s.S) s.fest = { x: p.x, y: p.y, z: p.z, ry: s.ry }; s.sync?.(); }
  /** Neigung des Karrens auf eine Figur übertragen und den Oberkörper sinken lassen; nach ihrer Bewegung aufrufen */
  haltung(f, q) { const g = f.g; g.rotation.set(-this.ni * .6, this.ry + (q.dreh || 0), this.ro * .8); g.updateMatrixWorld(true); if (abs(q.neig) > .005 || q.vor > .005) { const X = new V3(cos(this.ry), 0, -sin(this.ry)), Z = new V3(sin(this.ry), 0, cos(this.ry)); f.unlook(); for (const [n, a, b] of [['spine_01', .45, .4], ['spine_02', .3, .3], ['spine_03', .25, .2], ['neck_01', .3, .45], ['Head', .3, .5]]) f.weltDreh(f.bones[n], new THREE.Quaternion().setFromAxisAngle(Z, -q.neig * a).premultiply(new THREE.Quaternion().setFromAxisAngle(X, q.vor * b))); g.updateMatrixWorld(true); } }
  /** Der Spieler auf dem Bock; Aufruf aus reiten() */
  fahre(pl, dt, I, v, m, wa) {
    for (const k of ['sprung', 'angriff', 'schwer', 'ausweichen', 'bogen']) I.took(k); const f = pl.f; this.steuer?.(dt, m, wa); pl.mk = min(1, (pl.mk || 0) + dt * 2); pl.speed = 0; const q = this.platz; this.setzen(q); pl.ground = true; pl.vy = 0; f.g.visible = true; f.unlook(); f.an.base('sit', .2); f.an.update(dt); pl.sync(); f.g.updateMatrixWorld(true); this.haltung(f, q); this.haende?.(dt, f);
    this.landT = (this.landT || 0) - dt; if (this.landT < 0) { this.landT = .25; this.land = this.landung(); }
  }
  landung() { const P = this.G.E.phys, s = this.platz?.x < 0 ? -1 : 1; for (const [x, z] of [[1.42 * s, .7], [1.5 * s, -.3], [-1.42 * s, .7], [1.7 * s, .4]]) { const q = this.ort(x, 0, z), w = { x: q.x, y: P.ground(q.x, q.z, this.p.y + .6), z: q.z }; if (abs(w.y - this.p.y) > .7 || P.push(w, .3, 1.7) && Math.hypot(w.x - q.x, w.z - q.z) > .25) continue; return w; } return null; }
  licht() {}
  /** Alles entfernen; die Bühne räumt Netze und Statisten selbst ab */
  fort() { if (this.G.pl.mount === this) this.G.pl.absitzen(true); }
}
