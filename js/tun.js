// Sichtbares Handeln: die Figur geht hin, greift zu, hebt, trägt und stellt ab. Abläufe sind Generatoren, jedes yield ist ein Bild und liefert dessen Dauer
import * as THREE from 'three'; import { clamp, damp, dampA, dist2, smooth, wrapA } from './util.js';
const V3 = THREE.Vector3, Q = THREE.Quaternion, HOCH = new V3(0, 1, 0);
export const vorn = ry => new V3(Math.sin(ry), 0, Math.cos(ry)), rechts = ry => new V3(-Math.cos(ry), 0, Math.sin(ry));
/** Punkt relativ zur Figur: a nach rechts, y Höhe, b nach vorn */
export const bei = (p, a, y, b) => { const s = Math.sin(p.ry), c = Math.cos(p.ry); return new V3(p.p.x - c * a + s * b, p.p.y + y, p.p.z + s * a + c * b); };
const G0 = T => T.G.regie.S || T.G.paused;
export class Tun {
  /** fn: Generatorfunktion (T) => Ablauf; o: dann(fertig), schnell */
  constructor(G, fn, o = {}) {
    this.G = G; const p = this.p = G.pl; this.o = o; this.t = 0; this.H = { r: { k: 0, soll: 0, ziel: null, v: 5 }, l: { k: 0, soll: 0, ziel: null, v: 5 } }; this.F = { l: null, r: null }; this.tief = this.vor = this.neig = 0; this.zt = this.zv = this.zn = 0; this.tv = 5; this.dinge = []; p.tun?.ende(); p.tun = this; p.state = 'geste'; p.at = 0; p.endT = 1e9; p.speed = 0; p.blocking = false; p.zielt = 0; p.ziehT = 0; if (!p.f.steckt) p.f.steck(true); p.f.an.base('idle', .2); p.nachher = this.nh = dt => this.koerper(dt); this.g = fn(this); this.pos = p.p.clone(); G.regie.neu(this);
  }
  get lang() { return true; }
  gestoert() { const G = this.G, p = this.p; return p.tun !== this || p.dead || p.state !== 'geste' || p.combat > 2 && !this.o.kampf || p.mount && !this.o.reiter || G.regie.S && !this.o.film || p.p.distanceTo(this.pos) > 1.2; }
  /** Prüfläufe spielen dieselbe Handlung im Zeitraffer */
  update(dt) { const n = this.G.regie.auto === 1 && !this.o.film ? 14 : 1; for (let i = 0; i < n; i++) if (this.takt(dt)) return true; return false; }
  takt(dt) {
    dt *= this.o.tempo || 1; if (this.weg) return true; if (this.gestoert()) { this.ende(); return true; } this.t += dt; if (this.G.I.enabled && !G0(this)) { /* Steuern bricht ab: nach dem Loslassen sofort, bei gehaltenem Knüppel nach einer Weile */ const v = this.G.I.vec(), m = Math.hypot(v.x, v.y); if (m < .15) { this.lose = 1; this.zieh = 0; } else if (m > .5 && (this.zieh = (this.zieh || 0) + dt) > (this.los && this.o.frei ? 0 : this.lose ? .2 : 1.1)) { this.ende(); return true; } } { const c = this.p.cam, L = G0(this); c.nah = Math.max(c.nah || 0, .3); /* Kamera gleitet zur Seite, solange der Spieler sie nicht selbst führt */ if (Math.abs(wrapA(c.yaw - (this.cy ?? c.yaw))) > .004) this.frei = 1.5; this.frei = Math.max(0, (this.frei ?? .25) - dt); if (!this.frei && !L && this.o.sicht !== 0) { const w = wrapA(c.yaw - this.p.ry), z = this.p.ry + (w < 0 ? -1 : 1) * (this.o.sicht || 1.05); c.yaw = dampA(c.yaw, z, 1.5, dt); c.pitch = damp(c.pitch, .16, 1.5, dt); } this.cy = c.yaw; } const r = this.erst ? this.g.next(dt) : (this.erst = 1, this.g.next()); if (this.weg) return true; this.pos.copy(this.p.p); if (r.done) { this.fertig = 1; this.ende(); return true; } return false;
  }
  /** Eine andere Bewegung hat übernommen: loslassen, ohne an der Figur etwas zu ändern */
  still() { if (this.weg) return; this.weg = 1; const p = this.p; if (p.tun === this) p.tun = null; if (p.nachher === this.nh) p.nachher = p.traegt ? p.traegt.nh ?? (dt => p.traegt?.halt(dt)) : null; this.aus?.(true); this.o.dann?.(true); }
  /** Hände und Rücken kehren weich zurück, während die Figur schon wieder frei ist */
  klingt() { const p = this.p, H = this.H; if (p.traegt || !(H.r.k > .05 || H.l.k > .05 || this.vor > .05 || this.tief > .03)) return null; for (const s of ['r', 'l']) { const h = H[s]; if (h.k > 0 && h.ort) { const o = h.ort.clone().sub(p.p), r0 = p.ry; h.von = null; h.ziel = () => o.clone().applyAxisAngle(HOCH, p.ry - r0).add(p.p); } h.soll = 0; h.v = 7; } this.beuge(0, 0, 9); this.dinge = []; this.blick = this.fuss = null; const nh = dt => { this.koerper(dt); if (H.r.k <= 0 && H.l.k <= 0 && this.vor < .02 && this.tief < .02 && p.nachher === nh) p.nachher = null; }; return nh; }
  ende() { if (this.weg) return; this.weg = 1; const p = this.p; if (p.tun === this) { p.tun = null; p.nachher = p.traegt ? p.traegt.nh ?? (dt => p.traegt?.halt(dt)) : this.klingt(); if (p.state === 'geste') { p.state = 'frei'; p.f.an.stop(.25); } } this.aus?.(!!this.fertig); this.o.dann?.(!!this.fertig); }
  abbruch() { this.ende(); }
  // ---------- Schritte
  *warte(s) { let t = 0; while (t < s) t += yield; }
  /** f(k) über s Sekunden, k weich von 0 bis 1 */
  *lauf(s, f, linear) { let t = 0; for (;;) { t += yield; const k = clamp(t / s); f(linear ? k : smooth(0, 1, k), k); if (k >= 1) return; } }
  /** Gehen bis auf ab Meter, dann zur Blickrichtung ry drehen */
  *geh(x, z, { ry = null, v = 1.45, ab = .07, max = 5, eng = 0 } = {}) {
    const p = this.p, an = p.f.an; let t = 0, st = 0; for (;;) { const dt = yield; t += dt; const d = dist2(x, z, p.p.x, p.p.z); if (d < ab || t > max || st > (eng ? .14 : .5)) break; const a = Math.atan2(x - p.p.x, z - p.p.z), w = Math.abs(wrapA(a - p.ry)); p.ry = dampA(p.ry, a, 9, dt); const s = Math.min(v, d / Math.max(dt, .008), .5 + d * 2.6) * (w > 1.2 ? .15 : 1); const ox = p.p.x, oz = p.p.z; p.walk((x - p.p.x) / d * s, (z - p.p.z) / d * s, dt); p.speed = 0; p.steps(s, dt, .3); an.base('walk', .18, Math.max(.45, s / 1.45)); st = dist2(ox, oz, p.p.x, p.p.z) < s * dt * .2 && w < 1 ? st + dt : 0; } an.base('idle', .22); if (ry !== null) yield* this.dreh(ry);
  }
  *dreh(ry) { const p = this.p; let t = 0; while (Math.abs(wrapA(ry - p.ry)) > .05 && t < 1.2) { const dt = yield; t += dt; p.ry = dampA(p.ry, ry, 8, dt); if (Math.abs(wrapA(ry - p.ry)) > .5) p.f.an.base('walk', .15, .6); else p.f.an.base('idle', .25); } p.f.an.base('idle', .25); }
  /** Hand führen: ziel = Punkt oder Funktion; v = wie zügig */
  hand(s, ziel, v = 5, knie) { const h = this.H[s]; h.stab = null; if (ziel === null) { h.soll = 0; h.v = v; return; } if (h.k > .05 && h.ort) { h.von = h.ort.clone(); h.uw = 0; } h.ziel = typeof ziel === 'function' ? ziel : () => ziel; h.soll = 1; h.v = v; h.knie = knie; }
  /** Faust um einen Stiel: fn liefert { p: Punkt am Stiel, d: Richtung zum Daumen } */
  stab(s, fn, v = 5) { this.hand(s, () => fn().p, v); const h = this.H[s]; h.st ??= {}; h.stab = fn; }
  /** Mitte der Faust, für Dinge, die in ihr liegen */
  faust(s) { return faustHand(this.p.f, s, 1).p; }
  *reich(s, ziel, d = .5, knie) { this.hand(s, ziel, 1 / d, knie); yield* this.warte(d); }
  /** Körper: tief = Becken senken in m, vor = Rücken neigen, neig = zur Seite */
  beuge(tief, vor, v = 5, neig = 0) { this.zt = tief; this.zv = vor; this.zn = neig; this.tv = v; }
  /** nach der Bewegung der Figur, vor dem Bild */
  koerper(dt) {
    dt *= this.o.tempo || 1; const p = this.p, f = p.f; if (p.traegt && p.traegt !== this && !this.H.r.soll) p.traegt.halt(dt); for (const k of [['tief', 'zt'], ['vor', 'zv'], ['neig', 'zn']]) this[k[0]] = damp(this[k[0]], this[k[1]], this.tv, dt); f.buecken(this.tief, this.vor, this.neig); f.g.updateMatrixWorld(true); this.fuss?.(f);
    for (const s of ['r', 'l']) { const h = this.H[s]; h.k = clamp(h.k + Math.sign(h.soll - h.k) * h.v * dt * (h.soll > h.k ? 1 : .8)); if (h.k <= 0 || !h.ziel) { h.ort = null; continue; } let z = h.ziel(); if (h.von) { h.uw += dt * h.v; const u = smooth(0, 1, h.uw); if (u >= 1) h.von = null; else z = h.von.clone().lerp(z, u); } h.ort = z.clone(); const q = s === 'r' ? 1 : -1, r = rechts(p.ry), n = h.knie ? h.knie() : r.clone().multiplyScalar(.7 * q).add(new V3(0, -1, 0)).addScaledVector(vorn(p.ry), -.35); if (h.stab) { umgreifen(f, s, z, h.stab().d, n, h.st, 1 - Math.exp(-dt * 14), null, smooth(0, 1, h.k)); continue; } h.st = null; f.ik('upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, z, n, smooth(0, 1, h.k)); }
    if (this.blick) { const b = typeof this.blick === 'function' ? this.blick() : this.blick, dx = b.x - p.p.x, dz = b.z - p.p.z, d = Math.hypot(dx, dz); f.look(wrapA(Math.atan2(dx, dz) - p.ry), clamp(Math.atan2(b.y - p.p.y - 1.58 + this.tief + this.vor * .25, d), -1, .7), .8); }
    for (const d of this.dinge) d(dt);
  }
  griff(s, v = new V3()) { return this.p.f.bones['hand_' + s].getWorldPosition(v); }
}
/** Etwas über längere Zeit festhalten, während die Figur frei bleibt: Hände, Rücken und Gegenstände folgen den angegebenen Zielen */
export class Halten {
  constructor(G, tempo = 4.4) { this.G = G; const p = this.p = G.pl; this.tempo = tempo; this.o = {}; this.t = 0; this.H = { r: { k: 0, soll: 0, v: 5 }, l: { k: 0, soll: 0, v: 5 } }; this.tief = this.vor = this.neig = this.zt = this.zv = this.zn = 0; this.tv = 5; this.dinge = []; this.m = []; p.traegt = this; this.nh = dt => this.halt(dt); if (!p.tun) p.nachher = this.nh; }
  zeug(m) { this.G.E.scene.add(m); this.m.push(m); return m; }
  /** Wer reitet, stirbt oder in einer Szene steckt, behält die Hände für sich; der Gegenstand zieht mit */
  halt(dt) { this.t += dt; const p = this.p; if (p.dead || this.G.regie.S) return; if (p.mount) { for (const d of this.dinge) d(dt); return; } this.koerper(dt); }
  weg() { if (this.aus) return; this.aus = 1; const p = this.p; if (p.traegt === this) p.traegt = null; if (!p.tun && (p.nachher === this.nh || !p.nachher)) p.nachher = this.klingt(); for (const m of this.m) { m.removeFromParent(); m.traverse(q => q.geometry?.dispose()); } }
}
for (const k of ['hand', 'stab', 'faust', 'beuge', 'koerper', 'griff', 'klingt']) Halten.prototype[k] = Tun.prototype[k];
/** Hände einer anderen Figur an zwei Punkte legen, dazu Becken senken und Rücken neigen */
/** Spitzgriff: Daumen und Zeigefinger finden zueinander, die übrigen Finger rollen sich ein. Einmal berechnet, danach nur noch gesetzt; liefert den Punkt, an dem das Gehaltene sitzt */
export const spitzgriff = (f, s = 'r') => {
  const B = f.bones, w = b => B[b + '_' + s].getWorldPosition(new V3()), K = f['spitz' + s] ??= (() => {
    f.g.updateMatrixWorld(true); const h = w('hand'), F = w('middle_01').sub(h).normalize(), S = w('index_01').sub(w('pinky_01')).normalize(), N = new V3().crossVectors(F, S).normalize(); if (w('thumb_03').sub(w('index_01')).dot(N) < 0) N.negate(); const zu = (n, z) => { for (let i = 0; i < 14; i++) for (const j of ['03', '02', '01']) { const b = B[`${n}_${j}_${s}`], o = b.getWorldPosition(new V3()), a = w(n + '_04_leaf').sub(o).normalize(), c = z.clone().sub(o).normalize(), d = new Q().setFromUnitVectors(a, c); d.slerp(new Q(), j === '01' ? .45 : .6); const P = b.parent.getWorldQuaternion(new Q()); b.quaternion.premultiply(P.clone().invert().multiply(d).multiply(P)); b.updateWorldMatrix(false, true); } };
    const p = w('index_01').addScaledVector(F, .05).addScaledVector(N, .042).addScaledVector(S, .012); zu('index', p); zu('thumb', p); for (const n of ['middle', 'ring', 'pinky']) zu(n, w(n + '_01').addScaledVector(F, .026).addScaledVector(N, .04)); return Object.keys(B).filter(k => /^(index|middle|ring|pinky|thumb)_0[123]_/.test(k) && k.endsWith('_' + s)).map(k => [B[k], B[k].quaternion.clone()]); })();
  for (const [b, q] of K) b.quaternion.copy(q); B['hand_' + s].updateWorldMatrix(false, true); return w('index_04_leaf').add(w('thumb_04_leaf')).multiplyScalar(.5);
};
/** Faustgriff: Arm zum Punkt p, alle Finger um einen Stiel mit der Richtung d (dorthin zeigt der Daumen). st merkt sich die Drehung der Hand, glatt = Anteil je Bild, vorgabe = Richtung der Mittelhand statt der des Unterarms */
export const faustmass = (f, s) => f['faust' + s] ??= (() => {
    const B = f.bones, w = b => B[b + '_' + s].getWorldPosition(new V3()), H = B['hand_' + s], alt = Object.keys(B).filter(k => /^(index|middle|ring|pinky|thumb)_0[123]_/.test(k) && k.endsWith('_' + s)).map(k => [B[k], B[k].quaternion.clone()]);
    f.g.updateMatrixWorld(true); const h = w('hand'), S = w('index_01').sub(w('pinky_01')).normalize(), F0 = w('middle_01').sub(h), l = F0.length(), F = F0.addScaledVector(S, -F0.dot(S)).normalize(), N = new V3().crossVectors(F, S).normalize(); const re = w('thumb_03').sub(w('index_01')).dot(N) < 0 ? -1 : 1; N.multiplyScalar(re); const A = new V3().crossVectors(F, N).normalize(), C = h.clone().addScaledVector(F, l * .94).addScaledVector(N, .034), dr = (b, ax, x) => { const P = b.parent.getWorldQuaternion(new Q()), q = new Q().setFromAxisAngle(ax, x); b.quaternion.premultiply(P.clone().invert().multiply(q).multiply(P)); b.updateWorldMatrix(false, true); };
    for (const n of ['index', 'middle', 'ring', 'pinky']) { const g = w(n + '_02').sub(w(n + '_01')).normalize(), ist = Math.atan2(g.dot(N), g.dot(F)); [1.15 - ist, 1.35, .95].forEach((x, i) => dr(B[`${n}_0${i + 1}_${s}`], A, x)); }
    { const z = C.clone().addScaledVector(N, .03).addScaledVector(F, .012).addScaledVector(S, .03); for (let i = 0; i < 12; i++) for (const j of ['03', '02', '01']) { const b = B[`thumb_${j}_${s}`], o = b.getWorldPosition(new V3()), q = new Q().setFromUnitVectors(w('thumb_04_leaf').sub(o).normalize(), z.clone().sub(o).normalize()); q.slerp(new Q(), .6); const P = b.parent.getWorldQuaternion(new Q()); b.quaternion.premultiply(P.clone().invert().multiply(q).multiply(P)); b.updateWorldMatrix(false, true); } }
    const m = new THREE.Matrix4().makeBasis(F, S, new V3().crossVectors(F, S)); const M = { re, b: H.getWorldQuaternion(new Q()).invert().multiply(new Q().setFromRotationMatrix(m)).invert(), c: H.worldToLocal(C.clone()), L: Object.keys(B).filter(k => /^(index|middle|ring|pinky|thumb)_0[123]_/.test(k) && k.endsWith('_' + s)).map(k => [B[k], B[k].quaternion.clone()]) }; for (const [b, q] of alt) b.quaternion.copy(q); H.updateWorldMatrix(false, true); return M;
  })();
/** Finger der hängenden Hand um das schließen, was in ihr liegt (k = 0 offen bis 1). Liefert die Mitte der Faust und die Richtung eines Stiels darin, zum Daumen hin */
export const faustHand = (f, s, k = 1) => { const K = faustmass(f, s), H = f.bones['hand_' + s]; f.merk(...K.L.map(q => q[0])); for (const [b, q] of K.L) k < 1 ? b.quaternion.slerp(q, k) : b.quaternion.copy(q); H.updateWorldMatrix(true, true); return { p: H.localToWorld(K.c.clone()), d: new V3(0, 1, 0).applyQuaternion(H.getWorldQuaternion(new Q()).multiply(K.b.clone().invert())) }; };
export const umgreifen = (f, s, p, d, pol, st = {}, glatt = 1, vorgabe = null, k = 1) => {
  const B = f.bones, w = b => B[b + '_' + s].getWorldPosition(new V3()), H = B['hand_' + s], K = faustmass(f, s);
  if (k < 1) { /* unterwegs zum Griff: Handgelenk und Finger nähern sich an */ const q0 = H.getWorldQuaternion(new Q()), h0 = w('hand'); umgreifen(f, s, p, d, pol, st, glatt, vorgabe); const z = h0.lerp(w('hand'), k), q1 = H.getWorldQuaternion(new Q()), F = K.L.map(([b, x]) => { const a = f._sv.find(e => e[0] === b); return a ? a[1].clone().slerp(x, k) : x; }); f.ik('upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, z, pol, 1); f.weltDreh(H, q0.slerp(q1, k).multiply(H.getWorldQuaternion(new Q()).invert())); K.L.forEach(([b], i) => b.quaternion.copy(F[i])); H.updateWorldMatrix(false, true); return; }
  f.merk(...K.L.map(q => q[0])); const S = d.clone().normalize(), sk = H.getWorldScale(new V3()), c = K.c.clone().multiply(sk); let q = st.q || H.getWorldQuaternion(new Q());
  for (let i = 0; i < 2; i++) { const z = p.clone().sub(c.clone().applyQuaternion(q)); f.ik('upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, z, pol, 1); const F = vorgabe ? vorgabe.clone() : w('hand').sub(w('lowerarm')).normalize(); F.addScaledVector(S, -F.dot(S)); if (F.length() < .15) F.set(0, -1, 0).addScaledVector(S, S.y); F.normalize(); const n = new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(F, S, new V3().crossVectors(F, S))).multiply(K.b); q = st.q ? st.q.clone().slerp(n, i ? 1 : glatt) : n; if (i && st.q) q = st.q.clone().slerp(n, glatt); }
  st.q = q.clone(); f.ik('upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, p.clone().sub(c.clone().applyQuaternion(q)), pol, 1); { /* der Unterarm dreht sich mit, sonst schnürt es das Handgelenk ein */ const E = w('lowerarm'), a = w('hand').sub(E).normalize(), x = q.clone().multiply(H.getWorldQuaternion(new Q()).invert()); let t = 2 * Math.atan2(x.x * a.x + x.y * a.y + x.z * a.z, x.w); t = wrapA(t); st.tw = st.tw === undefined ? t : st.tw + wrapA(t - st.tw) * glatt; f.weltDreh(B['lowerarm_' + s], new Q().setFromAxisAngle(a, clamp(st.tw, -2.2, 2.2) * .6)); H.updateWorldMatrix(true, false); } f.weltDreh(H, q.clone().multiply(H.getWorldQuaternion(new Q()).invert())); for (const [b, x] of K.L) b.quaternion.copy(x); H.updateWorldMatrix(false, true);
};
/** D: je Hand die Richtung eines Stiels; dann schließt sie sich zur Faust, und der Punkt liegt in ihr statt am Handgelenk */
export const fassen = (a, r, l, tief = 0, vor = 0, D = null) => { const f = a.f, q = rechts(a.ry); f.g.updateMatrixWorld(true); f.buecken(tief, vor, 0); f.g.updateMatrixWorld(true); for (const [s, z, w] of [['r', r, 1], ['l', l, -1]]) if (z && D?.[s]) umgreifen(f, s, z, D[s], q.clone().multiplyScalar(.7 * w).add(new V3(0, -1, 0)).addScaledVector(vorn(a.ry), -.35), (f.fst ??= { l: {}, r: {} })[s], .3); else if (z) f.ik('upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, z, q.clone().multiplyScalar(.7 * w).add(new V3(0, -1, 0)).addScaledVector(vorn(a.ry), -.35), 1); };
/** Seil oder Faden zwischen zwei Punkten */
export class Strick { constructor(G, dick = .011, farbe = 0x9a8258) { this.G = G; this.m = new THREE.Mesh(Strick.g ??= new THREE.CylinderGeometry(1, 1, 1, 7), new THREE.MeshStandardMaterial({ color: farbe, roughness: 1 })); this.d = dick; this.m.castShadow = true; G.E.scene.add(this.m); } setz(a, b) { const d = b.clone().sub(a), l = d.length() || .001; this.m.position.copy(a).addScaledVector(d, .5); this.m.scale.set(this.d, l, this.d); this.m.quaternion.setFromUnitVectors(HOCH, d.multiplyScalar(1 / l)); } weg() { this.m.removeFromParent(); this.m.material.dispose(); } }
void Q;
