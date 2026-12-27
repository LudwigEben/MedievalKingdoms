// Dachs: gedrungen, kurzbeinig, das Gesicht weiß mit zwei schwarzen Streifen. Er kann mit dem Kopf in einem Tontopf stecken
import * as THREE from 'three';
import { clamp, damp, dampA } from './util.js'; import { ei, farbe, kegel, eins } from './federvieh.js'; import { schalen, stoff } from './fell.js';
const PI = Math.PI, R = Math.random, { sin, cos, abs, max, atan2 } = Math, V3 = THREE.Vector3; let TG, NMAT, TON, HONIG;
const SCHWARZ = [.028, .023, .02], WEISS = [.62, .58, .5];
/** Rücken grau aus hellen und dunklen Haaren, Flanke gelblich, Bauch und Beine schwarz */
const pelz = (x, y, z) => { const n = .5 + .5 * sin(x * 97 + z * 61) * sin(z * 113 - y * 71), u = clamp((y + .035) / .05, 0, 1), r = [.2 + .1 * n, .175 + .09 * n, .14 + .075 * n]; return r.map((c, i) => SCHWARZ[i] + (c - SCHWARZ[i]) * u); };
/** Gesicht: Streifen von der Nase über das Auge bis hinter das Ohr */
const maske = (x, y, z) => { const a = abs(x), u = clamp(z / .19, 0, 1), m = .05 - .029 * u, b = .017 - .006 * u, s = 1 - clamp((abs(a - m) - b) / .006, 0, 1); const w = y < -.028 ? SCHWARZ : WEISS; return w.map((c, i) => c + (SCHWARZ[i] - c) * s); };
const dunkel = () => [.02, .016, .014];
function teile() {
  const fuss = eins([ei(.028, .017, .044, 0, -.012, .018, () => SCHWARZ, 12, 8), ...[-1.5, -.5, .5, 1.5].map(i => kegel(.0052, .034, i * .0115, -.014, .068 - abs(i) * .004, PI / 2 + .25, () => [.33, .28, .2]))]), hinter = eins([ei(.026, .015, .05, 0, -.012, .012, () => SCHWARZ, 12, 8), ...[-1.5, -.5, .5, 1.5].map(i => kegel(.004, .016, i * .01, -.014, .062, PI / 2, () => [.3, .25, .18]))]);
  return {
    rumpf: eins([ei(.142, .122, .235, 0, 0, -.03, pelz, 34, 24, .05), ei(.128, .115, .15, 0, -.004, -.15, pelz, 24, 16), ei(.112, .102, .15, 0, .004, .14, pelz, 24, 16, .06)]), hals: eins([ei(.078, .074, .1, 0, 0, .03, (x, y, z) => y > .02 && abs(x) < .032 ? [.36, .33, .28] : pelz(x, y + .02, z), 20, 14, .12)]),
    kopf: eins([ei(.066, .06, .088, 0, .004, .045, maske, 44, 34, .08), ei(.038, .034, .072, 0, -.012, .12, maske, 34, 24, .1)]), nase: eins([ei(.0165, .013, .012, 0, -.008, .19, dunkel, 12, 8), ...[-1, 1].map(s => ei(.0072, .0075, .0075, s * .0385, .022, .1, () => [.012, .008, .006], 10, 8))]),
    ohr: eins([-1, 1].flatMap(s => [ei(.017, .017, .009, s * .057, .047, .012, () => SCHWARZ, 12, 9, -.3), ei(.0165, .008, .0075, s * .058, .059, .009, () => WEISS, 12, 7, -.3)])), schwanz: eins([ei(.034, .03, .085, 0, 0, -.055, (x, y, z) => z < -.1 ? [.5, .47, .4] : [.24, .21, .17], 16, 12)]),
    vorn: eins([ei(.042, .078, .046, 0, -.045, 0, () => SCHWARZ, 16, 12), ei(.03, .052, .032, 0, -.092, .002, () => SCHWARZ, 14, 10)]), hint: eins([ei(.046, .074, .058, 0, -.036, 0, () => SCHWARZ, 16, 12), ei(.028, .055, .031, 0, -.09, -.004, () => SCHWARZ, 14, 10)]), fuss, hinter
  };
}
const NM = () => NMAT ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45 });
/** Bauchiger Topf mit Rand, Öffnung bei y = 0, Boden bei y = .25; innen hohl */
export function topf(G, zerbrochen) {
  TON ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, side: THREE.DoubleSide }); const f = (x, y, z) => { const a = atan2(z, x), r = .5 + .5 * sin(y * 420), ruß = clamp((y - .13) / .1, 0, 1) * (.5 + .5 * sin(a * 2 + 1)); return [.42, .235, .135].map(c => c * (.86 + .1 * r) * (1 - .55 * ruß)); };
  const P = zerbrochen ? [[.083, .034], [.079, .02], [.09, .012], [.1, .006], [.1, 0], [.094, -.002], [.084, .004], [.076, .02], [.08, .034]] : [[0, .248], [.055, .248], [.075, .24], [.105, .19], [.118, .135], [.108, .08], [.083, .034], [.079, .02], [.09, .012], [.1, .006], [.1, 0], [.094, -.002], [.084, .004], [.074, .02], [.077, .034], [.1, .08], [.11, .135], [.097, .188], [.07, .232], [0, .24]];
  const g = farbe(new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 40), f), m = new THREE.Mesh(g, TON); m.castShadow = m.receiveShadow = true; const o = new THREE.Group(); o.add(m); if (!zerbrochen) { HONIG ??= new THREE.MeshPhysicalMaterial({ color: 0xc07a14, roughness: .12, clearcoat: .8, emissive: 0x3a1c02, emissiveIntensity: .5 }); const h = new THREE.Mesh(new THREE.CircleGeometry(.092, 26).rotateX(PI / 2), HONIG); h.position.y = .2; o.add(h); } void G; return o;
}
export class Dachs {
  constructor(B, x, z, o = {}) {
    TG ??= teile(); const G = this.G = B.G, g = this.g = new THREE.Group(), T = (geo, pa, haar, x = 0, y = 0, z = 0) => { const o = new THREE.Group(); o.position.set(x, y, z); pa.add(o); const m = new THREE.Mesh(geo, haar < 0 ? NM() : stoff('dachs', null, 1, false)); m.castShadow = m.receiveShadow = true; o.add(m); if (haar > 0 && G.E.p.bloom) { const h = new THREE.Mesh(geo.userData.s ??= schalen(geo, 9), stoff('dachs', null, 1, true)); h.receiveShadow = true; o.add(h); } return o; };
    this.r = T(TG.rumpf, g, 1, 0, .205, 0); this.n = T(TG.hals, this.r, 1, 0, .02, .235); this.k = T(TG.kopf, this.n, 1, 0, .012, .085); T(TG.nase, this.k, -1); T(TG.ohr, this.k, 0); this.s = T(TG.schwanz, this.r, 1, 0, .03, -.275);
    this.b = [[1, .145], [-1, .145], [1, -.15], [-1, -.15]].map(([s, z], i) => { const q = T(i < 2 ? TG.vorn : TG.hint, this.r, 0, s * .085, -.055, z), f = T(i < 2 ? TG.fuss : TG.hinter, q, -1, 0, -.122, .012); q.f = f; return q; }); B.mesh(g); g.scale.setScalar(o.gross || 1.12);
    this.p = new V3(x, 0, z); this.p.y = G.E.phys.ground(x, z); this.ry = o.ry ?? R() * 6; this.v = 0; this.t = R() * 9; this.ph = 0; this.heb = 0; this.dreh = 0; this.duck = 0; this.stem = 0; this.ritt = 0; this.ziel = null; this.takt(0);
  }
  /** Topf über den Kopf: Öffnung am Hals, Boden vor der Nase */
  topfauf(t) { this.topf = t; this.k.add(t); t.position.set(0, .004, -.022); t.rotation.set(PI / 2 + .04, 0, 0); return this; }
  /** Ort im Tier */
  ort(x, y, z, v = new V3()) { this.g.updateMatrixWorld(true); return this.g.localToWorld(v.set(x, y, z)); }
  kopf() { return this.k.getWorldPosition(new V3()); }
  /** v: Tempo, w: Blickrichtung */
  geh(dt, v, w, eng = 4) { this.v = damp(this.v, v, 5, dt); if (w !== undefined) this.ry = dampA(this.ry, w, eng, dt); if (this.v > .02) { const x = this.p.x + sin(this.ry) * this.v * dt, z = this.p.z + cos(this.ry) * this.v * dt, q = { x, y: this.p.y, z }; this.stoss = this.G.E.phys.push(q, .19, .4); this.p.x = q.x; this.p.z = q.z; } else this.stoss = 0; }
  takt(dt) {
    this.t += dt; const t = this.t, v = this.v, lauf = clamp(abs(v) / 1.6, 0, 1), geh = clamp(abs(v) / .22, 0, 1), P = this.G.E.phys, s = sin(this.ry), c = cos(this.ry), h = (l, q = 0) => P.ground(this.p.x + s * l + c * q, this.p.z + c * l - s * q, this.p.y + .5); this.p.y = damp(this.p.y, P.ground(this.p.x, this.p.z, this.p.y + .5), 14, dt || 1); this.ph += dt * v * (13 - lauf * 5); const ph = this.ph;
    const ni = atan2(h(-.22) - h(.22), .44), ro = atan2(h(0, .15) - h(0, -.15), .3); this.ni = dt ? damp(this.ni || 0, ni, 8, dt) : ni; this.ro = dt ? damp(this.ro || 0, ro, 8, dt) : ro; this.g.position.copy(this.p); this.g.rotation.set(this.ni, this.ry, this.ro + geh * sin(ph) * .05, 'YXZ');
    /* Dachse watscheln: Der Rumpf schiebt sich bei jedem Schritt zur Seite */ this.r.position.set(geh * sin(ph) * .012, .205 - this.duck * .055 + geh * abs(cos(ph)) * .01 * (1 + lauf), -this.stem * .06); this.r.rotation.set(this.stem * -.16 + lauf * sin(ph * 1) * .06, geh * sin(ph) * .07, this.schuet ? sin(t * 34) * .16 * this.schuet : 0); this.n.rotation.set(this.duck * .25 - this.heb * .5 + geh * sin(ph * 2) * .04 + this.stem * .22, this.dreh * .5 - geh * sin(ph) * .06, 0); this.k.rotation.set(-this.heb * .35 + this.duck * .1 + (1 - geh) * sin(t * 1.3) * .03, this.dreh * .6 + (1 - geh) * sin(t * .7) * .12, this.schuet ? sin(t * 34 + 1) * .5 * this.schuet : 0);
    this.s.rotation.set(-.3 + lauf * .7 - this.heb * .2, geh * sin(ph) * .2, 0); this.b.forEach((q, i) => { const vo = i < 2, a = ph + (i === 0 || i === 3 ? 0 : PI), k = geh * (.42 + lauf * .3); q.rotation.set(-sin(a) * k + (vo ? -this.stem * .55 : this.stem * .35) + this.duck * (vo ? -.3 : .3), 0, 0); q.position.y = -.055 + max(0, cos(a)) * .03 * geh + this.duck * .035; q.f.rotation.x = sin(a) * k * .8 - (vo ? -this.stem * .5 : this.stem * .3); });
    if (this.schuet) this.schuet = max(0, this.schuet - dt * 1.4);
  }
}

