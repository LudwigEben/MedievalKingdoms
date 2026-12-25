// Was die Leute tun, wenn es regnet: eilen, sich unterstellen, die Hand über den Kopf halten, schimpfen
import * as THREE from 'three'; import { dist2, dampA, wrapA, damp } from './util.js';
const V3 = THREE.Vector3, R = Math.random;
const RUFE = {
  los: ['Es fängt an! Rein, rein!', 'Da kommt was herunter!', 'Meine gute Haube!', 'Ich habe es im Knie gespürt. Seit gestern.', 'Schnell, unter das Dach!'],
  steh: ['Das hört gleich auf.', 'Das hört nicht mehr auf.', 'Rückt ein Stück, hier ist es trocken.', 'Der Acker freut sich. Ich nicht.', 'Einmal hat es vierzig Tage geregnet. Das steht geschrieben.', 'Stellt Euch dazu. Nass werdet Ihr von allein.', 'Bis zum Brunnen sind es dreißig Schritt. Ich warte.', 'Die Enten haben es gut.'],
  aus: ['Na also. Es hat aufgehört.', 'Riecht Ihr das? So riecht nur Erde nach dem Regen.', 'Weiter geht es.', 'Jetzt ist alles sauber. Bis auf den Weg.']
};
export class Schauer {
  constructor(G) { this.G = G; this.leer(); }
  leer() { this.nass = 0; this.zeit = 0; this.ruf = 3; this.platz = new Map(); this.nach = 0; for (const p of this.G.people) { p.unter = 0; p.us = null; p.uv = p.uw = undefined; } }
  get regen() { return this.G.E.sky.rain; }
  update(dt) {
    const r = this.regen, G = this.G; if (r > .3 && !this.nass) { this.nass = 1; this.ruf = 1 + R() * 2; } else if (r < .12 && this.nass) { this.nass = 0; this.ruf = 1.5 + R() * 2; this.nach = 1; }
    if (!this.nass && !this.nach || (this.ruf -= dt) > 0) return; this.ruf = this.nach ? 6 : 16 + R() * 14; if (G.talkTo || G.regie.S || G.pl.combat > 0) return;
    const L = G.people.filter(p => p.folk && !p.off && !p.schlaeft && p._f?.g.visible && (this.nach ? p.war : p.unter) && dist2(p.p.x, p.p.z, G.pl.p.x, G.pl.p.z) < 14), p = L[R() * L.length | 0]; if (!p) { if (this.nach && this.ruf > 5) { this.nach++; if (this.nach > 4) this.nach = 0; } return; }
    const k = this.nach ? 'aus' : p.unter === 2 ? 'steh' : 'los', W = RUFE[k]; this.i = (this.i ?? R() * 9 | 0) + 1; G.ui.bark(p, W[this.i % W.length], 1); if (this.nach) this.nach = 0;
  }
  /** Trockene Stellen an den Hauswänden, dicht am Sockel unter dem Vorsprung */
  stellen() { if (this.S) return this.S; const S = this.S = [], W = this.G.E.world, P = this.G.E.phys; for (const id in W.haeuser) { const h = W.haeuser[id]; for (const s of [1, -1]) for (let x = -h.w / 2 + .9; x < h.w / 2 - .6; x += 1.15) S.push({ h, x, z: s * (h.d / 2 + .42), ry: h.F.r + (s > 0 ? 0 : Math.PI) }); for (const s of [1, -1]) for (let z = -h.d / 2 + .9; z < h.d / 2 - .6; z += 1.15) S.push({ h, x: s * (h.w / 2 + .42), z, ry: h.F.r + s * Math.PI / 2 }); } for (const s of S) { const [x, z] = s.h.F.p(s.x, s.z); s.x = x; s.z = z; } return S; }
  gut(s) { if (s.ok !== undefined) return s.ok; const E = this.G.E, y = E.phys.ground(s.x, s.z, s.h.F.y + .8); s.y = y; return s.ok = Math.abs(y - s.h.F.y) < .9 && !E.phys.push({ x: s.x, y, z: s.z }, .26, 1.6) && !E.room(s.x, y + .6, s.z); }
  suche(p) { const q = p.p; let b = null, D = 34; for (const s of this.stellen()) { if (this.platz.has(s) || s.h.weg || p.nie?.has(s)) continue; const d = dist2(q.x, q.z, s.x, s.z) + (R() * 1.5); if (d < D && this.gut(s)) { D = d; b = s; } } return b; }
  /** Volk ohne festen Platz; liefert wahr, wenn die Bewegung hier erledigt ist */
  volk(p, dt, d) {
    const G = this.G; if (!this.nass) { if (p.unter) { if (p.unter === 2 && (p.uw = (p.uw ?? 1 + R() * 5) - dt) > 0) return this.steh(p, dt, d); this.platz.delete(p.us); p.unter = 0; p.us = null; p.uw = undefined; p.war = 1; p.go = null; p.wait = 0; p.t = 1; p.f.an.base('idle', .3); setTimeout(() => p.war = 0, 9000); } return false; }
    if (!p.unter) { if ((p.uv = (p.uv ?? R() * 2.5) - dt) > 0) return false; p.uv = undefined; if (p.innen0 ??= !!G.E.room(p.p.x, p.p.y + .6, p.p.z)) return false; const s = this.suche(p); if (!s) { p.uv = 5; return false; } p.unter = 1; p.us = s; p.ut = 0; p.umw = 0; this.platz.set(s, p); }
    if (p.unter === 2) return this.steh(p, dt, d);
    const s = p.us, D = dist2(p.p.x, p.p.z, s.x, s.z); p.ut += dt; if (D < .28) { p.p.x = s.x; p.p.z = s.z; p.unter = 2; p.uo = R() * 6; p.uk = R() < .6 ? 'fold' : 'idle'; return this.steh(p, dt, d); }
    let a = Math.atan2(s.x - p.p.x, s.z - p.p.z); if (p.umw > 0) { p.umw -= dt; a += p.ums * 1.25; } p.ry = dampA(p.ry, a, 8, dt); const ox = p.p.x, oz = p.p.z, v = Math.min(3.4, 1.2 + D * 1.6); if (dist2(G.pl.p.x, G.pl.p.z, p.p.x, p.p.z) > .8) p.walk(Math.sin(p.ry) * v, Math.cos(p.ry) * v, dt); const mv = dist2(ox, oz, p.p.x, p.p.z) / (dt || 1); if (mv < v * .35 && p.ut > .5) { if (p.umw <= 0) { p.umw = .9; p.ums = p.ums ? -p.ums : R() < .5 ? 1 : -1; p.uh = (p.uh || 0) + 1; if (p.uh > 5) { (p.nie ??= new Set()).add(s); this.platz.delete(s); p.unter = 0; p.uv = .2; p.uh = 0; } } }
    p.f.an.base(v > 2.2 ? 'jog' : 'walk', .2, v > 2.2 ? v / 4.1 * 1.1 : 1.1); p.steps(v, dt, .22); return this.zeig(p, dt, d, v > 1.6 ? 1 : 0);
  }
  steh(p, dt, d) { const s = p.us, G = this.G; p.ry = dampA(p.ry, s.ry, 5, dt); p.uo += dt; p.f.an.base(p.uk, .4); return this.zeig(p, dt, d, 0, 1); }
  zeig(p, dt, d, arm, blick) { const v = p.vis(d); if (v) { p.anim(dt, d); this.hand(p, dt, d, arm); if (blick && d < 26) { const G = this.G, nah = d < 4, a = nah ? wrapA(Math.atan2(G.pl.p.x - p.p.x, G.pl.p.z - p.p.z) - p.ry) : Math.sin(p.uo * .31) * .55; p.sync(); p.f.look(a, nah ? 0 : Math.max(0, Math.sin(p.uo * .47)) * .5, .6); } if (d < 9) p.f.mimic(dt, 0); } p.sync(); return true; }
  /** Rechte Hand schützend über die Stirn, Kopf eingezogen */
  hand(p, dt, d, an) { p.hk = damp(p.hk || 0, an, an ? 5 : 3, dt); if (p.hk < .03 || d > 32) return; const f = p.f, s = Math.sin(p.ry), c = Math.cos(p.ry); p.sync(); if (d < 20) f.look(0, -.3, p.hk); const K = f.bones.Head.getWorldPosition(new V3()); f.ik('upperarm_r', 'lowerarm_r', 'hand_r', new V3(K.x - c * .1 + s * .17, K.y + .17, K.z + s * .1 + c * .17), new V3(-c, -.35, s), p.hk); }
  /** Unterwegs im Freien? Dann eilt auch, wer einen festen Weg hat */
  eilt(p) { if (!this.nass) return false; if ((p.et = (p.et ?? 0) - 1) < 0) { p.et = 40; p.frei = !this.G.E.room(p.p.x, p.p.y + .6, p.p.z) && p.p.y > -20; } return p.frei; }
}
