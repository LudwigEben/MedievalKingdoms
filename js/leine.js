// Ein Tier am Strick führen: durchhängendes Seil, die Hand gibt nach, und das Tier hat einen eigenen Willen
import * as THREE from 'three'; import { Halten, bei, rechts, vorn } from './tun.js'; import { clamp, damp, dampA, dist2, smooth, wrapA } from './util.js';
const V3 = THREE.Vector3, V = (x = 0, y = 0, z = 0) => new V3(x, y, z), { sin, cos, min, max, sqrt, atan2, PI, abs, hypot } = Math, N = 16, S6 = 6;
/** Seil fester Länge zwischen zwei Punkten; hängt durch und legt sich auf den Boden */
export class Leine {
  constructor(G, { dick = .011, farbe = 0x9a8258, lang = 2.4 } = {}) {
    this.G = G; this.r = dick; this.lang = lang; const g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < N; i++) for (let k = 0; k < S6; k++) { const a = i * S6 + k, b = i * S6 + (k + 1) % S6; I.push(a, b, a + S6, b, b + S6, a + S6); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * S6 * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((N + 1) * S6 * 3), 3)); g.setIndex(I);
    const m = this.m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: farbe, roughness: 1 })); m.frustumCulled = false; m.castShadow = true; G.E.scene.add(m); this.P = Array.from({ length: N + 1 }, () => V());
  }
  setz(a, b, dt = .016) {
    const G = this.G, d = a.distanceTo(b), l = max(d * 1.002, this.lang), ho = min(1.6, sqrt(max(0, .375 * d * (l - d))) + max(0, l - d) * .12); this.ho = this.ho === undefined ? ho : damp(this.ho, ho, 7, dt); this.sw = (this.sw || 0) + dt; const q = V(b.z - a.z, 0, a.x - b.x).normalize(), P = this.P, p = this.m.geometry.attributes.position, n = this.m.geometry.attributes.normal;
    for (let i = 0; i <= N; i++) { const u = i / N, w = 4 * u * (1 - u), v = P[i].copy(a).lerp(b, u); v.y -= w * this.ho; v.addScaledVector(q, w * this.ho * .1 * sin(this.sw * 2.3)); const y = G.E.phys.ground(v.x, v.z, v.y + .6) + this.r; if (v.y < y) v.y = y; }
    const T = V(), A = V(), B = V(), o = V(); for (let i = 0; i <= N; i++) { T.copy(P[min(N, i + 1)]).sub(P[max(0, i - 1)]).normalize(); A.set(0, 1, 0).cross(T); if (A.lengthSq() < 1e-4) A.set(1, 0, 0); A.normalize(); B.crossVectors(T, A); for (let k = 0; k < S6; k++) { const w = k / S6 * 2 * PI; o.copy(A).multiplyScalar(cos(w)).addScaledVector(B, sin(w)); const j = i * S6 + k; n.setXYZ(j, o.x, o.y, o.z); p.setXYZ(j, P[i].x + o.x * this.r, P[i].y + o.y * this.r, P[i].z + o.z * this.r); } } p.needsUpdate = n.needsUpdate = true; return this;
  }
  weg() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); }
}
/** Halfter: zwei Schlingen am Kopf des Rindes; folgt den Knochen */
export class Halfter {
  constructor(G, r, farbe = 0x9a8258) { this.G = G; this.r = r; const M = this.M = new THREE.MeshStandardMaterial({ color: farbe, roughness: 1 }), g = this.g = new THREE.Group(); const ring = (a, b, y, x) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .075, 6, 26), M); m.scale.set(a, b, .16); m.position.set(0, y, x); m.castShadow = true; g.add(m); return m; }; this.maul = ring(.098, .102, -.02, .235); this.hals = ring(.15, .19, .02, .0); G.E.scene.add(g); }
  /** Punkt unter dem Kinn, an dem der Strick hängt */
  takt() { this.g.visible = this.r.s.f.g.visible; const B = this.r.z.b, h = B.Head.getWorldPosition(V()), q = B.Head.getWorldQuaternion(new THREE.Quaternion()), n = B.Neck.getWorldPosition(V()); this.vo ??= (() => { /* Blickrichtung des Kopfs im Knochenraum: einmal aus der Ruhelage */ const s = this.r.s, v = vorn(s.ry); return v.applyQuaternion(q.clone().invert()); })(); const f = this.vo.clone().applyQuaternion(q), r = rechts(this.r.s.ry), u = V().crossVectors(r, f).normalize(); if (u.y < 0) u.negate(); this.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(u, f), u, f)); this.g.position.copy(h); void n; return this.kinn = h.addScaledVector(f, .22).addScaledVector(u, -.13); }
  weg() { this.g.traverse(o => o.geometry?.dispose()); this.g.removeFromParent(); this.M.dispose(); }
}
/** o: { S (Bühne), s (Statist Rind), r (Rind), hu (Halfter), lang, voraus: [[x, z]…] | null, heim: [x, z], halt: [{ x, z, r, art, text }], sagt(name), lose() } */
export class Fuehren {
  constructor(o) { Object.assign(this, { lang: 2.5, o, S: o.S, G: o.S.G, s: o.s, r: o.r, zug: 0, st: 'folgt', t: 0, fr: 14 + Math.random() * 10 }); if (o.lang) this.lang = o.lang; this.li = new Leine(this.G, { lang: this.lang }); this.s.steh('idle'); this.nimm(); }
  /** Strick in die rechte Hand; die linke fasst nach, wenn das Tier zieht */
  nimm() { const G = this.G, p = G.pl, H = this.H = new Halten(G, 1.75), S = () => this.k_ || 0; const hin = () => { const k = this.kopf(), a = atan2(k.x - p.p.x, k.z - p.p.z) - p.ry, w = clamp(wrapA(a), -1.9, 1.9); return [sin(w), cos(w)]; }; H.hand('r', () => { const [x, z] = hin(), k = S(); return bei(p, .3 - k * .16 - x * .3 * k, 1.0 + k * .08 + sin(this.t * 5) * .012 * min(1, p.speed), .1 + z * .42 * k + .06); }, 4); this.zweit = 0; this.lose = 0; this.hin = hin; }
  kopf() { return this.o.hu ? this.o.hu.kinn || this.s.p : this.r.knochen('Head'); }
  stimmung(st, t = 0) { this.st = st; this.st0 = t; this.zieh = 0; if (st === 'frisst') { this.r.halsS = -.82; this.r.kopfS = -.12; this.s.ziel = null; } else { this.r.halsS = 0; this.r.kopfS = 0; } }
  takt(dt) {
    const G = this.G, p = G.pl, s = this.s, o = this.o; if (this.aus || !dt) return; this.t += dt; o.hu?.takt(); const K = this.kopf(), schnell = G.regie.auto === 1;
    if (this.lose) { this.r.halsS = -.8; const y = G.E.phys.ground(this.ab.x, this.ab.z, p.p.y + 1) + .02; this.li.setz(V(this.ab.x, y, this.ab.z), K, dt); return; }
    if (p.mount || p.dead || p.combat > 2 || p.schwimmt || G.regie.S && !o.film) return this.laesstLos();
    if (this.H !== p.traegt) return this.laesstLos(); const d = dist2(p.p.x, p.p.z, K.x, K.z), ds = dist2(p.p.x, p.p.z, s.p.x, s.p.z), L = this.lang - .25, straff = smooth(L - .5, L, d);
    this.k_ = damp(this.k_ || 0, straff, 7, dt); { const l = this.st === 'zieht' || this.st !== 'folgt' && straff > .7; if (l && !this.zweit) { this.zweit = 1; this.H.hand('l', () => { const [x, z] = this.hin(); return bei(p, .02 - x * .22, .98, .2 + z * .2); }, 4); this.H.beuge(.05, -.05, 4); } else if (!l && this.zweit) { this.zweit = 0; this.H.hand('l', null, 3); this.H.beuge(0, 0, 4); } }
    if (schnell && ds > 5) s.place(p.p.x - sin(p.ry) * 1.8, p.p.z - cos(p.ry) * 1.8, p.ry);
    const hm = o.halt?.find(h => !h.da && dist2(s.p.x, s.p.z, h.x, h.z) < (h.r || 2)); if (hm && this.st === 'folgt' && !schnell) { hm.da = 1; this.stimmung(hm.art, hm.t || 0); this.hm = hm; if (hm.text) G.ui.note(hm.text, ''); if (hm.art === 'zieht') { G.A.play('muh', { v: .8, x: s.p.x, z: s.p.z }); } hm.f?.(); }
    if (this.st === 'folgt') { if (o.voraus) this.geht(dt, d); else { if (ds > 2.35 || d > L - .3) { const v = clamp((ds - 1.9) * 1.5, .5, 1.9); if (s.ziel) Object.assign(s.ziel, { x: p.p.x, z: p.p.z, v }); else s.geh(p.p.x, p.p.z, v); } else if (ds < 2.1) { s.ziel = null; if (p.speed < .1) s.ry = dampA(s.ry, atan2(p.p.x - s.p.x, p.p.z - s.p.z), .8, dt); } if (!schnell && (this.fr -= dt) < 0 && p.speed > .2) { this.fr = 22 + Math.random() * 16; this.stimmung('frisst'); this.sagEinmal('frisst', 'Sie hat Gras gefunden. Haltet den Strick straff, dann kommt sie mit'); } } }
    else if (this.st === 'frisst') { this.zieh = straff > .6 ? this.zieh + dt : max(0, this.zieh - dt * .5); if (this.zieh > 1.7 || schnell) { this.stimmung('folgt'); G.A.play('cloth', { v: .3, rate: .7 }); } }
    else if (this.st === 'scheut') { /* bleibt vor einer Stelle stehen, bis man vorangeht und wartet */ s.ziel = null; this.r.kopfS = .15; const drueben = dist2(p.p.x, p.p.z, this.hm.nx, this.hm.nz) < 1.7; this.zieh = drueben ? this.zieh + dt : straff > .8 ? -1 : 0; if (this.zieh > 1.5 || schnell) this.stimmung('folgt'); }
    else if (this.st === 'zieht') { /* will zurück: man hält dagegen, bis der Ruf vorbei ist */ this.st0 += dt; const [x, z] = o.heim, gegen = p.speed > .15 && cos(atan2(x - p.p.x, z - p.p.z) - p.ry) < .2 || straff > .9; s.geh(x, z, .75 + .35 * sin(this.st0 * 2.1)); if (gegen) this.zieh += dt; if (this.zieh > 4.2 || this.st0 > 12 || schnell) { s.ziel = null; this.stimmung('folgt'); this.hm?.dann?.(); } }
    /* Seil spannt: wer schwächer zieht, gibt nach */ const e = dist2(p.p.x, p.p.z, this.kopf().x, this.kopf().z) - L; if (e > 0) { const k = this.kopf(), nx = (k.x - p.p.x) / (e + L), nz = (k.z - p.p.z) / (e + L), g = min(e, 3 * dt) + (e > .6 ? e - .6 : 0); const fx = p.p.x + nx * g, fz = p.p.z + nz * g; if (abs(fx - p.p.x) + abs(fz - p.p.z) < 3) { p.p.x = fx; p.p.z = fz; } }
    const h = this.H.faust('r'); this.li.setz(h, this.kopf(), dt); if (straff > .95 && this.st !== 'folgt' && Math.random() < dt * 1.4) G.A.play('cloth', { v: .16, rate: .8 }); this.o.je?.(dt, d);
  }
  /** Heimwärts: Das Tier kennt den Weg und zieht vor */
  geht(dt, d) { const W = this.o.voraus, s = this.s, p = this.G.pl; if (this.G.regie.auto === 1 && W.length) { const [x, z] = W.at(-1); if (dist2(p.p.x, p.p.z, x, z) < 6) { s.place(x, z, s.ry); W.length = 0; } } const w = W[0]; if (!w) { s.ziel = null; this.o.da?.(); this.o.da = null; return; } if (dist2(s.p.x, s.p.z, ...w) < 1.3) { W.shift(); s.ziel = null; return; } const v = d > this.lang - .3 ? .7 : 1.55; if (s.ziel) s.ziel.v = v; else s.geh(...w, v); }
  sagEinmal(k, t) { const m = this.ges ??= {}; if (!m[k]) { m[k] = 1; this.G.ui.note(t, ''); } }
  laesstLos() { if (this.lose) return; const G = this.G, p = G.pl; this.lose = 1; this.ab = p.p.clone(); const K = this.kopf(), d = dist2(this.ab.x, this.ab.z, K.x, K.z); if (d > 1.6) { this.ab.x = K.x + (this.ab.x - K.x) / d * 1.6; this.ab.z = K.z + (this.ab.z - K.z) / d * 1.6; } this.H.weg(); this.s.ziel = null; this.stimmung('folgt'); this.o.lose?.(); this.e = this.S.ex(this.ab.x, this.ab.z, 'Den Strick aufheben', () => { this.S.exweg(this.e); this.e = null; this.nimm(); }, { r: 2.4, wenn: () => !p.mount && !p.tun && !p.traegt }); }
  /** Strick übergeben oder anbinden: hört auf, das Seil bleibt auf Wunsch */
  ende(behalt) { if (this.aus) return this.li; this.aus = 1; if (this.e) this.S.exweg(this.e); if (!this.lose) this.H.weg(); this.s.ziel = null; this.r.halsS = this.r.kopfS = 0; if (!behalt) this.li.weg(); return this.li; }
}
void hypot;
