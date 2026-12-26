// Sitzen, Aufstehen, Schlafen: hingehen, umdrehen, sich senken. Niemand gleitet auf eine Bank, und niemand erwacht stehend
import * as THREE from 'three'; import { clamp, damp, dampA, dist2, smooth } from './util.js'; import { Tun } from './tun.js';
const V3 = THREE.Vector3, PI = Math.PI;
/** Oberkörper vorneigen. Ruhende Haltungen schreiben ihre Knochen nicht jedes Bild neu, deshalb wird die Neigung vorher zurückgenommen */
const grade = f => { if (f.neigQ) { f.bones.spine_01.quaternion.copy(f.neigQ); f.neigQ = null; } };
const neige = (f, w) => { if (w < .01) return; f.g.updateMatrixWorld(true); f.neigQ = f.bones.spine_01.quaternion.clone(); f.weltDreh(f.bones.spine_01, new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0).applyQuaternion(f.g.quaternion), w)); };
/** Freier Standplatz am Sitz oder Bett: der nächste der angegebenen Punkte, an dem man stehen kann */
export function platz(G, L, y) { const p = G.pl.p; let b = null, bd = 9; for (const [x, z, m = 0] of L) { const q = { x, y, z }; for (let i = 0; i < 4 && G.E.phys.push(q, .3, 1.6); i++); const w = dist2(q.x, q.z, x, z); if (w > .45 || Math.abs(G.E.phys.ground(q.x, q.z, y + .5) - y) > .35) continue; const d = dist2(q.x, q.z, p.x, p.z) + m + w; if (d >= bd) continue; const l = dist2(q.x, q.z, p.x, p.z); if (l > .2 && G.E.phys.ray({ x: p.x, y: p.y + 1.35, z: p.z }, { x: (q.x - p.x) / l, y: 0, z: (q.z - p.z) / l }, l) < l - .05) continue; bd = d; b = { x: q.x, z: q.z }; } return b; }
/** Hingehen und umdrehen, dann weiter; dann(ok) */
const hin = (G, v, ry, dann) => new Tun(G, function* (T) { yield* T.geh(v.x, v.z, { ry, max: 3.5, eng: 1 }); yield* T.warte(.05); }, { reiter: 0, sicht: 0, dann });
/** Auf den Platz s = {x, y, z, ry} setzen */
export function setzen(W, s) {
  const G = W.G, p = G.pl, si = Math.sin(s.ry), co = Math.cos(s.ry), v = platz(G, [.5, .62].flatMap(d => [[s.x + si * d, s.z + co * d], [s.x + co * d, s.z - si * d, .25], [s.x - co * d, s.z + si * d, .25]]), p.p.y) || { x: p.p.x, z: p.p.z };
  const los = () => { W.sitzt = { ...s, t: 0, k: 0, vor: new V3(v.x, p.p.y, v.z) }; G.A.play('cloth', { v: .5 }); p.f.an.base('sit', .45); };
  if (G.regie.auto === 1) { p.p.set(v.x, p.p.y, v.z); return los(); } return hin(G, v, s.ry, ok => { if (ok && !p.mount && !p.dead) los(); });
}
/** Lage zwischen Stehen (k = 0) und Sitzen (k = 1); der Oberkörper geht dabei vor */
export { grade };
export function lage(p, s, dt) { p.cam.tief = s.k * .3; grade(p.f); p.f.an.update(dt); const k = smooth(0, 1, s.k); p.p.lerpVectors(s.vor, s, k); p.sync(); neige(p.f, s.k < 1 ? Math.sin(s.k * PI) * .42 : 0); }
/** Zu Bett gehen und wieder aufstehen. b = {x, z, y (Liegefläche), ry} */
export class Bettruhe {
  constructor(G, b) { this.G = G; this.b = b; const p = G.pl, si = Math.sin(b.ry), co = Math.cos(b.ry), y = p.p.y; this.vor = platz(G, [.95, 1.1].flatMap(d => [-.2, .3, -.6].flatMap(l => [[b.x + co * d + si * l, b.z - si * d + co * l], [b.x - co * d + si * l, b.z + si * d + co * l]])), y); if (!this.vor) return; this.vor.y = y; const a = Math.atan2(this.vor.x - b.x, this.vor.z - b.z), l = (this.vor.x - b.x) * si + (this.vor.z - b.z) * co, r = ((this.vor.x - b.x) * co - (this.vor.z - b.z) * si) > 0 ? 1 : -1; void a; this.ryS = b.ry + r * PI / 2; this.kante = new V3(b.x + co * r * .34 + si * l, Math.max(y, b.y - .47), b.z - si * r * .34 + co * l); }
  /** Bis zum Liegen; löst auf, wenn die Augen zufallen */
  hin() { const G = this.G, p = G.pl; if (!this.vor || p.mount || p.tun) return Promise.resolve(false); return new Promise(fertig => { this.dann = fertig; hin(G, this.vor, this.ryS, ok => { if (!ok || p.dead) { this.weg(); return fertig(false); } this.ph = 'setzt'; this.t = 0; G.wohn.ruht = this; p.f.an.base('sit', .4); G.A.play('cloth', { v: .5 }); }); }); }
  /** Gleich liegend, ohne Weg dorthin */
  liegt() { if (this.ph !== 'schlaeft') return; const p = this.G.pl; p.p.set(this.b.x, this.b.y, this.b.z); p.ry = this.b.ry; }
  auf() { if (this.ph !== 'schlaeft') return Promise.resolve(); return new Promise(fertig => { this.dann = fertig; this.ph = 'wacht'; this.t = 0; }); }
  weg() { const p = this.G.pl; grade(p.f); if (this.G.wohn.ruht === this) this.G.wohn.ruht = null; this.ph = null; if (p.f.ruht) p.f.wache(); const d = this.dann; this.dann = null; d?.(false); }
  takt(dt, I, c) {
    const G = this.G, p = G.pl, b = this.b, A = p.f.an; this.t += dt; if (p.dead || p.mount) { this.weg(); return false; } if (I.enabled) { c.yaw -= I.look.x; c.pitch = clamp(c.pitch + I.look.y * (I.invert ? -1 : 1), -.3, 1); if (I.look.x || I.look.y) this.selbst = 1; } /* Blick von der Zimmerseite aufs Bett */ if (!this.selbst) { c.yaw = dampA(c.yaw, Math.atan2(b.x - this.vor.x, b.z - this.vor.z) + .5, 1.8, dt); c.pitch = damp(c.pitch, .42, 1.8, dt); } c.tief = damp(c.tief || 0, /legt|schlaeft|wacht/.test(this.ph) ? .95 : .3, 2.4, dt); I.look.x = I.look.y = 0; I.took('angriff'); I.took('schwer'); I.took('sprung'); p.speed = 0; p.ground = true; p.vy = 0; p.state = 'frei'; c.nah = Math.max(c.nah || 0, .25); p.f.g.visible = true;
    const t = this.t, L = new V3(b.x, b.y, b.z), V = new V3(this.vor.x, this.vor.y, this.vor.z); let k = 0, von = V, nach = this.kante, r0 = this.ryS, r1 = this.ryS, vor = 0;
    if (this.ph === 'setzt') { k = t / .65; vor = Math.sin(clamp(k) * PI) * .42; if (k >= 1.35) { this.ph = 'legt'; this.t = 0; p.f.schlafe(0, .9, true); A.base('sit', 0); if (p.f.decke) p.f.decke.visible = false; G.A.play('cloth', { v: .5, rate: .8 }); } }
    else if (this.ph === 'legt') { k = t / .95; von = this.kante; nach = L; r1 = b.ry; if (k > 1.3 && p.f.decke && !p.f.decke.visible) { p.f.decke.visible = true; G.A.play('cloth', { v: .35, rate: .7 }); } if (t > 1.7) { this.ph = 'schlaeft'; const d = this.dann; this.dann = null; d?.(true); } }
    else if (this.ph === 'schlaeft') { k = 1; von = nach = L; r0 = r1 = b.ry; }
    else if (this.ph === 'wacht') { k = 0; von = nach = L; r0 = r1 = b.ry; if (t > .7) { this.ph = 'erhebt'; this.t = 0; p.f.wache(); A.stop(.7); A.base('sit', .6); G.A.play('cloth', { v: .5, rate: .9 }); } }
    else if (this.ph === 'erhebt') { k = t / .9; von = L; nach = this.kante; r0 = b.ry; if (t > 1.3) { this.ph = 'steht'; this.t = 0; A.base('idle', .45); } }
    else if (this.ph === 'steht') { k = t / .6; von = this.kante; nach = V; vor = Math.sin(clamp(k) * PI) * .42; if (k >= 1) { p.p.copy(V); p.sync(); grade(p.f); this.ph = null; G.wohn.ruht = null; const d = this.dann; this.dann = null; d?.(true); return false; } }
    k = smooth(0, 1, k); p.p.lerpVectors(von, nach, k); if (von !== nach && r0 !== r1) p.p.y += Math.sin(k * PI) * .06; p.ry = r0 + Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0)) * k; grade(p.f); A.update(dt); p.sync(); neige(p.f, vor); return true;
  }
}
