// Zutrauliche Tiere: den Hund kraulen, die Stute füttern
import * as THREE from 'three';
import { clamp, dampA, damp, smooth, dist2 } from './util.js';
const V3 = THREE.Vector3, PI = Math.PI, Q = new THREE.Quaternion(), E3 = new THREE.Euler();
/** Knochen nach der Bewegung zusätzlich drehen; vor der nächsten Bewegung zurück() */
export class Zusatz {
  constructor(obj) { this.b = {}; obj.traverse(o => { if (o.isBone) this.b[o.name.replace(/\./g, '')] = o; }); this.s = []; }
  zurueck() { for (const [b, q] of this.s) b.quaternion.copy(q); this.s.length = 0; }
  dreh(n, x, y = 0, z = 0) { const b = this.b[n]; if (!b) return; if (!this.s.some(s => s[0] === b)) this.s.push([b, b.quaternion.clone()]); b.quaternion.multiply(Q.setFromEuler(E3.set(x, y, z))); }
}
/** Greif legt sich hin, rollt auf den Rücken und lässt sich den Bauch kraulen */
export class Kraulen {
  constructor(G, h) {
    this.G = G; this.h = h; this.t = 0; this.st = 0; const p = G.pl; this.z = h.zusatz ??= new Zusatz(h.f.obj); this.ry0 = p.face(h.p); const a = this.ry0; this.ort = { x: p.p.x + Math.sin(a) * .8, z: p.p.z + Math.cos(a) * .8 }; if (G.E.phys.push({ x: this.ort.x, y: h.p.y, z: this.ort.z }, .3, .8)) this.ort = { x: h.p.x, z: h.p.z };
    this.dr = a - PI / 2; p.speed = 0; p.state = 'geste'; p.at = 0; p.endT = 99; p.f.an.base('idle', .2); this.hand = 0; this.roll = 0; h.starr = dt => this.hund(dt); p.nachher = dt => this.held(dt); G.S.fl.gestreichelt = (G.S.fl.gestreichelt || 0) + 1; h.hp = h.max; G.A.play('whine', { v: .3, rate: 1.35 });
  }
  hund(dt) {
    const h = this.h, G = this.G, t = this.t, z = this.z, an = h.f.an, T = G.S.sec; z.zurueck(); if (this.st === 0) { h.p.x = damp(h.p.x, this.ort.x, 5, dt); h.p.z = damp(h.p.z, this.ort.z, 5, dt); h.ry = dampA(h.ry, this.dr, 6, dt); const v = dist2(h.p.x, h.p.z, this.ort.x, this.ort.z); an.base(v > .12 ? 'walk' : 'idle', .2, 1); } h.p.y = G.E.phys.ground(h.p.x, h.p.z, h.p.y + .3); an.update(dt);
    const k = this.roll, o = h.f.obj; o.rotation.z = -PI / 2 * k + (k > .9 ? Math.sin(T * 4.2) * .16 : 0); o.position.y = smooth(0, .8, k) * .4; if (k > .5) { const w = Math.sin(T * 7.5), u = Math.sin(T * 6.1 + 1); z.dreh('FrontLowerLegL', w * .35); z.dreh('FrontLowerLegR', -u * .35); z.dreh('FrontUpperLegL', u * .2); z.dreh('FrontUpperLegR', -w * .2); z.dreh('BackLowerLegL', u * .3); z.dreh('BackLowerLegR', w * .3); z.dreh('Head', 0, Math.sin(T * 1.7) * .3); } for (let i = 1; i < 6; i++) z.dreh('Tail' + i, 0, 0, Math.sin(T * 13 - i * .5) * .16);
    h.sync(); h.f.g.visible = true;
  }
  held(dt) {
    const p = this.G.pl, f = p.f; p.ry = dampA(p.ry, this.ry0, 8, dt); if (this.hand < .02) return; f.g.updateMatrixWorld(true); this.h.f.g.updateMatrixWorld(true); const b = this.z.b.Torso.getWorldPosition(new V3()), T = this.G.S.sec, s = Math.sin(this.dr), c = Math.cos(this.dr), q = Math.sin(T * 4.6) * .15; const ziel = new V3(b.x + s * (q + .06), b.y + .13 + Math.cos(T * 9.2) * .015, b.z + c * (q + .06)); f.weltDreh(f.bones.spine_01, new THREE.Quaternion().setFromAxisAngle(new V3(Math.cos(p.ry), 0, -Math.sin(p.ry)), .62 * this.hand)); f.ik('upperarm_r', 'lowerarm_r', 'hand_r', ziel, new V3(-Math.cos(p.ry), -.4, Math.sin(p.ry)), this.hand);
  }
  update(dt) {
    const G = this.G, p = G.pl, h = this.h, A = G.A; if (this.weg) return true; this.t += dt; const t = this.t, v = G.I.enabled ? G.I.vec() : { x: 0, y: 0 }; p.cam.nah = .3; if (p.state !== 'geste' || p.combat > 2 || p.dead || h.weg) { this.ende(); return true; }
    if (this.st === 0 && t > .75) { this.st = 1; h.f.an.once('death', { fade: .25, hold: true, speed: .8 }); p.f.an.once('plant', { fade: .45, hold: true, halt: .84, speed: .8 }); A.play('cloth', { v: .35 }); }
    if (this.st === 1 && t > 1.9) { this.st = 2; A.play('whine', { v: .28, rate: 1.5 }); } if (this.st === 2) { this.roll = smooth(1.9, 2.7, t); this.hand = smooth(2.5, 3.2, t); if ((this.kl = (this.kl || 0) - dt) < 0) { this.kl = .9 + Math.random() * .8; A.play('cloth', { v: .14, rate: 1.4 }); } if (t > 4.6 && !this.g) { this.g = 1; A.play('whine', { v: .3, rate: 1.7 }); G.ui.note(['Greif strampelt vor Vergnügen', 'Greif schnauft zufrieden', 'Greif schließt die Augen'][Math.random() * 3 | 0], 'gut'); } if (t > 8 || t > 3 && Math.hypot(v.x, v.y) > .4) { this.st = 3; this.t3 = 0; } }
    if (this.st === 3) { const q = this.t3 += dt; this.hand = Math.max(0, this.hand - dt * 4); this.roll = Math.min(this.roll, 1 - smooth(.1, .75, q)); if (q > .15 && !this.auf) { this.auf = 1; p.f.an.stop(.55); } if (q > .6 && !this.a2) { this.a2 = 1; h.f.an.base('idle', .3); h.f.an.stop(.7); } if (q > 1.5) { this.ende(); return true; } } return false;
  }
  ende() { const p = this.G.pl, h = this.h; this.z.zurueck(); h.f.obj.rotation.z = 0; h.f.obj.position.y = 0; h.starr = null; h.f.an.stop(.3); p.nachher = null; if (p.state === 'geste') { p.state = 'frei'; p.f.an.stop(.3); } this.weg = 1; }
  abbruch() { if (!this.weg) this.ende(); }
}
/** Alma senkt den Kopf und frisst den Apfel aus der Hand */
export class Fuettern {
  constructor(G, h, dann) {
    this.G = G; this.h = h; this.dann = dann; this.t = 0; const p = G.pl; this.z = h.zusatz ??= new Zusatz(h.f.obj); this.k = 0; p.speed = 0; p.state = 'geste'; p.at = 0; p.endT = 99; p.f.an.base('idle', .2); p.f.an.once('interact', { fade: .3, hold: true, to: .55, speed: .8 }); const m = this.m = new THREE.Mesh(new THREE.SphereGeometry(.043, 14, 10), new THREE.MeshStandardMaterial({ color: 0xa8241a, roughness: .45 })); m.castShadow = true; G.E.scene.add(m); h.ruhig = 3.6; h.nachher = dt => this.pferd(dt); p.nachher = dt => this.held(dt); this.ry0 = p.face({ x: h.p.x + Math.sin(h.ry) * .8, z: h.p.z + Math.cos(h.ry) * .8 });
  }
  pferd() { const h = this.h, z = this.z, k = this.k, kau = this.t > 1.5 ? Math.sin(this.t * 11) * .05 : 0; z.dreh('Neck', -k * .62); z.dreh('Head', -k * .2 + kau); }
  held(dt) { const p = this.G.pl, f = p.f; p.ry = dampA(p.ry, this.ry0, 8, dt); f.g.updateMatrixWorld(true); const s = Math.sin(p.ry), c = Math.cos(p.ry), k = smooth(0, .5, this.t) * (1 - smooth(2.6, 3.1, this.t)), z = new V3(p.p.x + s * .55 - c * .12, p.p.y + 1.12, p.p.z + c * .55 + s * .12); f.ik('upperarm_r', 'lowerarm_r', 'hand_r', z, new V3(-c * .6, -1, s * .6), k); const h = f.bones.hand_r.getWorldPosition(new V3()); this.m.position.set(h.x + s * .08, h.y + .05, h.z + c * .08); this.m.visible = this.t < 1.55; }
  update(dt) { const G = this.G, h = this.h; if (this.weg) return true; this.t += dt; const t = this.t; G.pl.cam.nah = .3; h.ry = dampA(h.ry, Math.atan2(G.pl.p.x - h.p.x, G.pl.p.z - h.p.z), 3, dt); this.k = smooth(.3, 1.2, t) * (1 - smooth(2.4, 3.2, t)); if (t > 1.5 && !this.b) { this.b = 1; G.A.play('chop', { v: .3, rate: 1.7 }); G.regie.nach(.4, () => G.A.play('chop', { v: .2, rate: 1.9 })); G.regie.nach(.8, () => G.A.play('wiehern', { v: .25, rate: .9 })); } if (t > 3.3) { this.ende(); this.dann?.(); return true; } return false; }
  ende() { const p = this.G.pl; this.z.zurueck(); this.h.nachher = null; p.nachher = null; this.G.E.scene.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); if (p.state === 'geste') { p.state = 'frei'; p.f.an.stop(.3); } this.weg = 1; }
  abbruch() { if (!this.weg) this.ende(); }
}
