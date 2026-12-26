// Sitti: das Kamel in der Welt. Gehen, Knien, Reiten; Zeltplane am Sattel; Pferde in ihrer Nähe
import * as THREE from 'three';
import { Actor } from '../actors.js'; import * as KAMEL from '../kamel.js'; import { Strick, vorn } from '../tun.js'; import { WATER } from '../layout.js'; import { clamp, damp, dampA, dist2, smooth, wrapA } from '../util.js';
const V3 = THREE.Vector3, V = (x = 0, y = 0, z = 0) => new V3(x, y, z), QU = THREE.Quaternion, PI = Math.PI, { sin, cos, min, max, abs, atan2 } = Math, R = Math.random;
export const laden = KAMEL.laden, da = KAMEL.da;
const huelle = k => ({ g: k.g, obj: null, names: [], bones: k.B, an: { update() {}, base() {}, once() {}, stop() {} }, unlook() {}, look() {}, setLod() {}, nah: null });
/** Führt Sitti über den Boden und trägt Reiter; der Spieler reitet sie über pl.mount */
export class Dame extends Actor {
  constructor(S, x, z, ry = 0, o = {}) {
    const k = new KAMEL.Kamel(S.G, { sattel: 1, ...o }); super(S.G, huelle(k)); this.S = S; this.k = k; this.r = .5; this.h = 1.9; this.beast = true; this.dame = 1; this.v0 = 0; this.home = V(); this.ziel = null; this.mild = 1; this.place(x, z, ry);
  }
  place(x, z, ry = this.ry, y) { super.place(x, z, ry, y ?? this.G.E.terrain.height(x, z)); this.ziel = null; this.v0 = 0; this.home?.copy(this.p); return this; }
  boden = (x, z) => this.G.E.terrain.height(x, z);
  geh(x, z, v = 1.25, dann, o = {}) { this.ziel = { x, z, v, dann, ...o }; if (this.k.liegt) this.k.leg(0); if (/fress|trink|schlaf|tief/.test(this.k.soll)) this.k.setz('steh'); return this; }
  steh(k = 'steh') { this.ziel = null; this.k.setz(k); return this; }
  ton(n, o = {}) { this.G.A.play(n, { x: this.p.x, z: this.p.z, v: .8, ...o }); }
  /** Das Brüllen: tief, lang, am Ende ein Gurgeln */
  bruell(v = 1) { this.ton('growl', { v: v * .9, rate: .42 }); this.ton('brumm', { v: v * .8, rate: .6 }); this.S.K.nach(.5, () => this.ton('grollen', { v: v * .5, rate: 1.5 })); this.auf = 1.6; }
  get kniet() { return this.k.ck > 1.96; }
  get steht() { return this.k.ck < .04; }
  /** Höhe des Rückens in der Zählung der Pferde: Becken des Reiters = sy + .36 */
  get sy() { return this.k.sitz(V()).y - this.p.y + .1 - .36; }
  set sy(v) { void v; }
  get kam() { return max(.7, this.k.sitz(V()).y - this.p.y - .55); }
  get weit() { return 3.1; }
  gang() {} sattelSitz() {}
  /** Vor dem Absteigen kniet sie nieder */
  vorAb() { if (this.kniet) return true; if (!this.k.liegt) { this.v0 = 0; this.k.leg(1); this.nieder = 1; this.G.ui.bark?.(this.G.pl, '„Ch, ch, ch.“'); this.ton('schnauben', { v: .5, rate: .7 }); } return false; }
  update(dt) { const pl = this.G.pl; if (!dt || pl.mount === this && !this.G.regie.S) return; this.lauf(dt); if (pl.mount === this) this.traegt(pl, dt); }
  lauf(dt) {
    const p = this.p, Z = this.ziel; let v = 0; if (Z && this.steht) { const d = dist2(p.x, p.z, Z.x, Z.z); if (d < (Z.ab ?? .5) + Z.v * .12) { this.ziel = null; Z.dann?.(this); } else { const w = atan2(Z.x - p.x, Z.z - p.z), q = abs(wrapA(w - this.ry)); v = Z.v * clamp(1.2 - q / 1.4, .1, 1); this.ry = dampA(this.ry, w, 1.9, dt); } }
    this.v0 = damp(this.v0, v, 2.6, dt); if (this.v0 > .02) { const ox = p.x, oz = p.z; if (Z?.frei) { p.x += sin(this.ry) * this.v0 * dt; p.z += cos(this.ry) * this.v0 * dt; p.y = damp(p.y, this.boden(p.x, p.z), 14, dt); } else this.walk(sin(this.ry) * this.v0, cos(this.ry) * this.v0, dt); void ox; void oz; this.tritt(dt); } else p.y = damp(p.y, this.G.E.phys.ground(p.x, p.z, p.y + .4), 10, dt); this.bild(dt);
  }
  tritt(dt) { this.ft += this.v0 * dt; if (this.ft > (this.v0 > 3 ? 1.5 : .85)) { this.ft = 0; this.G.A.play(this.G.E.terrain.surface(this.p.x, this.p.z) === 'stone' ? 'stone' : 'grass', { v: .3, rate: .55, x: this.p.x, z: this.p.z }); } }
  bild(dt) {
    const k = this.k, g = k.g; g.rotation.y = this.ry; g.position.copy(this.p); k.v = this.v0; if (this.auf > 0) { this.auf -= dt; k.maul = this.auf > .25 ? .85 : 0; k.kau = 0; if (this.auf <= 0) k.kau = this.kau0 ?? 1; } const n = this.p.distanceTo(this.G.E.cam.position); g.visible = n < 190; if (g.visible) k.update(dt, this.boden); g.updateMatrixWorld(true); this.plane?.takt(dt); this.zuegelBild();
  }
  /** Leitstrick vom Halfter zur Hand: hand() liefert den Punkt */
  strick(hand) { this.hand = hand; if (!hand) { this.st?.weg(); this.st = null; } }
  zuegelBild() { if (!this.hand) return; const a = this.k.ringO?.getWorldPosition(V()), b = this.hand(); if (!a || !b) return; this.st ??= new Leine(this.G, .006, 0x5a3a28); const l = a.distanceTo(b), L = max(l * 1.012, this.lang || 2.5); this.st.setz(a, b, min(.62, Math.sqrt(.375 * l * (L - l))), this.boden); }
  // ---------- Reiter
  /** Figur in den Sattel setzen: Becken auf dem Kissen, Knie vor dem Sattelbaum, eine Hand am Knauf */
  sitzt(f, dt, o = {}) {
    const g = f.g, H = (f.sex === 'f' ? .93 : .97) * (f.spec?.scale || 1), s = this.k.sitz(V()), q = this.k.sitzdreh(new QU()), fl = new QU().setFromAxisAngle(V(0, 1, 0), this.ry), k = this.k.ck > .03 ? .8 : .55; fl.slerp(q, k); if (o.lehn) fl.multiply(new QU().setFromAxisAngle(V(1, 0, 0), o.lehn)); const auf = V(0, 1, 0).applyQuaternion(fl); g.quaternion.copy(fl); g.position.copy(s).addScaledVector(auf, .1 - H); g.updateMatrixWorld(true);
    const L = (x, y, z) => g.localToWorld(V(x, y, z)), D = (x, y, z) => V(x, y, z).applyQuaternion(fl); for (const [w, n] of [[1, 'l'], [-1, 'r']]) f.ik('thigh_' + n, 'calf_' + n, 'foot_' + n, L(w * .33, H - .6, .3), D(w * .55, .35, 1)); if (o.frei) return; f.ik('upperarm_r', 'lowerarm_r', 'hand_r', L(-.05, H + .2, .36), D(-.9, -.9, -.2)); f.ik('upperarm_l', 'lowerarm_l', 'hand_l', L(.17, H + .16, .3), D(.9, -.9, -.2));
  }
  /** Der Spieler oben, in Filmen und beim Reiten */
  traegt(pl, dt) { pl.p.copy(this.p); pl.ry = this.ry; pl.ground = true; pl.vy = 0; pl.f.unlook(); pl.f.an.base('idle', .2); pl.f.an.update(dt); pl.mk = min(1, (pl.mk || 0) + dt * 2.6); this.sitzt(pl.f, dt, { lehn: this.lehn }); if (!this.hand) this.strick(() => pl.f.bones.hand_l.getWorldPosition(V())); this.eigenstrick = 1; this.zuegelBild(); }
  /** Bewegung unter dem Spieler */
  ritt(pl, dt, I, v, m, wa) {
    const G = this.G, k = this.k; if (this.nieder) { this.v0 = damp(this.v0, 0, 5, dt); if (this.kniet) { this.nieder = 0; this.bild(dt); this.traegt(pl, dt); this.lehn = 0; this.G.griffe.absitzen(); return; } } else if (k.liegt && !this.wartet) { k.leg(0); } if (!this.steht) { this.v0 = damp(this.v0, 0, 6, dt); this.lehnen?.(dt, v); if (pl.mount !== this) return; this.bild(dt); this.traegt(pl, dt); pl.speed = 0; return; }
    this.lehn = damp(this.lehn || 0, 0, 5, dt); const run = v.run && m > .7 && pl.st > 1; let sp = m < .05 || this.halt ? 0 : m < .5 ? 1.3 : run ? 5.6 : 3.1; if (run) { pl.st -= dt * 2.4; pl.stW = .5; } this.v0 = damp(this.v0, sp, sp > this.v0 ? 1.2 : 2, dt); if (m > .05) { const w = wrapA(wa - this.ry); this.ry += clamp(w, -1, 1) * min(1, dt * (this.v0 > 4 ? 1.5 : 2)); if (abs(w) > 1.9) this.v0 = min(this.v0, 1.4); }
    const p = this.p, ox = p.x, oz = p.z; this.walk(sin(this.ry) * this.v0, cos(this.ry) * this.v0, dt); if (G.E.phys.surf === null && p.y < WATER - 1.1 && G.E.terrain.height(p.x, p.z) < G.E.terrain.height(ox, oz)) { p.x = ox; p.z = oz; this.v0 = 0; } const real = dist2(ox, oz, p.x, p.z) / (dt || 1); if (this.v0 > 1 && real < this.v0 * .35) this.v0 = damp(this.v0, real, 8, dt); if (this.v0 > .3) this.tritt(dt); this.bild(dt); this.traegt(pl, dt); pl.speed = this.v0;
  }
  weg() { const p = this.G.pl; if (p.mount === this) { p.absitzen(true); } this.strick(null); this.plane?.weg(); this.k.weg(); this.k.g.removeFromParent(); this.hin = 1; }
}
/** Nach dem Reiten: Haltung der Figur gerade richten */
export const gerade = pl => { pl.f.g.rotation.set(0, pl.ry, 0); };
// ---------- Zeltplane
/** Durchhängendes Seil aus acht Stücken */
class Leine { constructor(G, d, f) { this.S = Array.from({ length: 8 }, () => new Strick(G, d, f)); } setz(a, b, tief, boden) { let u = a; for (let i = 1; i <= 8; i++) { const t = i / 8, p = a.clone().lerp(b, t); p.y -= tief * 4 * t * (1 - t); if (boden) p.y = max(p.y, boden(p.x, p.z) + .02); this.S[i - 1].setz(u, p); u = p; } } weg() { for (const s of this.S) s.weg(); } }
/** Halber Adler in Goldstickerei, wie auf romanischen Siegeln: Kopf mit Hakenschnabel, Schwinge mit langen Schwungfedern, Fang, halber Stoß. Rechts der Körpermitte ist er abgerissen */
export const adler = g => { const gold = '#c9983a', hell = '#e3bd62', dkl = '#4a210c', F = (p, f = gold, w = 2.6) => { const q = new Path2D(p); g.fillStyle = f; g.fill(q); g.strokeStyle = dkl; g.lineWidth = w; g.stroke(q); }; g.save(); g.lineCap = g.lineJoin = 'round';
  /* Stoß */ for (const [a, l] of [[.62, 62], [.36, 74], [.1, 82]]) { g.save(); g.translate(-6, 66); g.rotate(a); F(`M-5 0 C-8 ${l * .4} -13 ${l * .8} -8 ${l} C-3 ${l + 6} 3 ${l + 6} 8 ${l} C13 ${l * .8} 8 ${l * .4} 5 0 Z`); g.beginPath(); g.moveTo(0, 8); g.lineTo(0, l - 6); g.stroke(); g.restore(); }
  /* Schwungfedern, außen lang, innen kurz */ const FE = [[-116, -58, .3, 150], [-101, -60, .22, 150], [-85, -58, .15, 138], [-69, -53, .09, 122], [-54, -47, .04, 104], [-40, -40, 0, 84]]; for (const [x, y, a, l] of FE) { g.save(); g.translate(x, y); g.rotate(a); F(`M-8 0 C-10 ${l * .5} -10 ${l * .8} -3 ${l} C4 ${l * .86} 9 ${l * .5} 8 0 Z`); g.beginPath(); g.moveTo(0, 6); g.lineTo(-1, l - 14); g.lineWidth = 1.6; g.stroke(); g.restore(); }
  /* Flügelbug mit eingerollter Spitze, darunter Deckfedern */ F('M-8 -26 C-30 -62 -62 -84 -96 -84 C-118 -84 -134 -98 -128 -112 C-124 -121 -112 -120 -112 -111 C-112 -106 -117 -104 -119 -107 C-142 -120 -154 -92 -138 -72 C-130 -62 -124 -56 -122 -42 C-96 -42 -56 -30 -20 6 Z', hell); for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(-116 + i * 13, -52 + i * 5.2, 7.5, .1, PI - .1); g.lineWidth = 2; g.stroke(); g.beginPath(); g.arc(-106 + i * 12, -64 + i * 5, 6, .1, PI - .1); g.stroke(); }
  /* Leib mit Schuppen */ F('M16 -46 C-14 -48 -30 -20 -28 14 C-26 46 -14 68 4 76 L16 74 Z'); g.lineWidth = 1.7; for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(10 - x * 10 - (y % 2) * 5, -28 + y * 12, 6, .15, PI - .15); g.stroke(); }
  /* Fang */ F('M-20 44 C-34 48 -46 60 -50 76 L-40 82 C-34 72 -24 68 -10 68 Z'); for (const [a, l] of [[2.7, 26], [2.1, 28], [1.5, 26], [.4, 18]]) { g.save(); g.translate(-46, 80); g.rotate(a - PI / 2); F(`M-4 0 C-5 ${l * .6} -5 ${l * .8} 2 ${l} C6 ${l * .7} 5 ${l * .3} 4 0 Z`, hell, 2); g.restore(); }
  /* Hals mit Zotteln, Kopf, Hakenschnabel, Zunge */ F('M16 -38 L-14 -36 L-10 -46 L-22 -50 L-12 -58 L-26 -66 L-14 -72 L-26 -82 C-26 -104 -8 -118 10 -116 C16 -114 18 -106 18 -98 Z'); F('M-24 -96 C-38 -102 -54 -96 -56 -76 C-50 -84 -42 -86 -34 -84 C-38 -78 -34 -74 -28 -74 L-18 -80 Z', hell); F('M-36 -80 C-46 -74 -50 -64 -60 -62 C-50 -58 -36 -64 -30 -75 Z', '#8a2a1c', 1.6); g.beginPath(); g.arc(-12, -97, 5.5, 0, 7); g.fillStyle = '#f2ddb0'; g.fill(); g.lineWidth = 2; g.stroke(); g.beginPath(); g.arc(-13.5, -97, 2.4, 0, 7); g.fillStyle = dkl; g.fill(); g.beginPath(); g.moveTo(-22, -106); g.lineTo(-4, -104); g.stroke(); g.lineWidth = 1.7; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(8 - (i % 3) * 9, -84 + (i / 3 | 0) * 13); g.lineTo(5 - (i % 3) * 9, -74 + (i / 3 | 0) * 13); g.stroke(); }
  /* Riss mitten durch */ g.globalCompositeOperation = 'source-over'; g.restore(); };
const faeden = (g, w, h, Z) => { for (let i = 0; i < w; i += 2) { g.fillStyle = `rgba(${i % 4 ? '30,4,4' : '190,70,50'},${.05 + Z() * .07})`; g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1); } };
const saat = r => () => (r = r * 16807 % 2147483647) / 2147483647, alsTextur = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }, seide = (k = 1) => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), Z = saat(7 * k); g.fillStyle = '#7d1a18'; g.fillRect(0, 0, 512, 512); return [c, g, Z]; };
/** Das ganze Muster für die Bahnen am Sattel */
const stoffbild = () => { const [c, g, Z] = seide(); g.fillStyle = '#c79a3c'; g.fillRect(0, 26, 512, 13); g.fillRect(0, 46, 512, 4); g.save(); g.translate(290, 262); g.scale(1.3, 1.3); adler(g); g.restore(); faeden(g, 512, 512, Z); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(40,24,14,${.05 + Z() * .12})`; g.beginPath(); g.ellipse(Z() * 512, 300 + Z() * 240, 10 + Z() * 50, 6 + Z() * 26, Z() * 3, 0, 7); g.fill(); } return alsTextur(c); };
/** Der Fetzen vom Ast: rechts und unten ausgefranst, einzelne Fäden hängen heraus */
const fetzenbild = () => { const [c, g, Z] = seide(3); g.save(); g.translate(330, 236); g.scale(1.62, 1.62); adler(g); g.restore(); faeden(g, 512, 512, Z); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(40,24,14,${.04 + Z() * .09})`; g.beginPath(); g.ellipse(Z() * 512, 330 + Z() * 200, 10 + Z() * 60, 6 + Z() * 26, Z() * 3, 0, 7); g.fill(); } const Rr = y => 334 + 30 * sin(y * .013 + 2) + 16 * sin(y * .047) + 9 * sin(y * .19), Ru = x => 440 + 34 * sin(x * .017) + 24 * sin(x * .041 + 2) - (x > 250 ? (x - 250) * .22 : 0); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (let y = 0; y < 512; y += 2) { const e = Rr(y) + (Z() < .3 ? Z() * 44 : Z() * 9); g.fillRect(e, y, 512, 2); } for (let x = 0; x < 512; x += 2) { const e = Ru(x) + (Z() < .34 ? Z() * 60 : Z() * 10); g.fillRect(x, e, 2, 512); } for (const [x, y, l] of [[90, 512, 190], [214, 512, 130]]) { g.beginPath(); g.moveTo(x - 11, y); g.lineTo(x + 5, y - l); g.lineTo(x + 13, y); g.fill(); } return alsTextur(c); };
let FETZEN = null; export const fetzen = () => FETZEN ??= new THREE.MeshStandardMaterial({ map: fetzenbild(), side: THREE.DoubleSide, roughness: .85, alphaTest: .4 });
let STOFF = null; export const tuch = () => STOFF ??= new THREE.MeshStandardMaterial({ map: stoffbild(), side: THREE.DoubleSide, roughness: .92, alphaTest: .4 });
/** Zwei zerrissene Bahnen des kaiserlichen Zeltes, die links und rechts am Sattel hängen, dazu eine gebrochene Zeltstange. Jede Bahn ist ein Netz aus Punkten mit Fäden */
export class Plane {
  constructor(D) { this.D = D; this.G = D.G; this.B = []; for (const s of [1, -1]) this.B.push(this.bahn(s)); const m = this.st = new THREE.Mesh(new THREE.CylinderGeometry(.028, .034, 2.7, 9), new THREE.MeshStandardMaterial({ color: 0x8a744c, roughness: .9 })); m.castShadow = true; this.G.E.scene.add(m); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 1.2) p.setY(i, p.getY(i) + .16 * sin(i * 2.3)); m.geometry.computeVertexNormals(); this.stange = 1; this.t = 0; this.w = 1; }
  /** Punkt am Sattel, Raum des Tieres */
  an(s, u) { const k = this.D.k, R0 = k.R.lende; return k.B.lende.localToWorld(V(s * (.2 + .03 * sin(u * 9)), 1.99 - .03 * sin(u * PI) - R0.y, .3 - u * .78 - R0.z)); }
  bahn(s) { const nx = 9, ny = 12, P = [], O = [], g = new THREE.BufferGeometry(), I = [], U = [], L = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, a = this.an(s, u); a.x += 0; const q = a.clone().add(V(0, -v * 1.7, 0)); P.push(q); O.push(q.clone()); U.push(s > 0 ? u : 1 - u, 1 - v); const riss = ny - 1.5 - 3.2 * abs(sin(i * 1.9 + s)) - (s < 0 ? 2.4 : 0); if (i < nx && j < ny && j < riss) { const c = j * (nx + 1) + i; I.push(c, c + nx + 1, c + 1, c + 1, c + nx + 1, c + nx + 2); } } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P.length * 3), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.Mesh(g, tuch()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; this.G.E.scene.add(m); const id = (i, j) => j * (nx + 1) + i; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { if (i < nx) L.push([id(i, j), id(i + 1, j), .095]); if (j < ny) L.push([id(i, j), id(i, j + 1), .142]); if (j < ny - 1) L.push([id(i, j), id(i, j + 2), .284, .3]); } return { s, nx, ny, P, O, L, m, fest: 1 }; }
  takt(dt) {
    this.t += dt; const D = this.D, G = this.G, t = this.t, w = this.wind ?? (.8 + .9 * (G.E.U.uWind?.value ?? .5)), n = min(3, Math.ceil(dt / .017)), h = min(.05, dt) / n, seite = V(cos(D.ry), 0, -sin(D.ry)), vor = V(sin(D.ry), 0, cos(D.ry)), M = D.p, sicht = D.k.g.visible; for (const b of this.B) { b.m.visible = sicht; if (!sicht) continue; const { nx, ny, P, O, L, s } = b; if (b.fest && P[0].distanceTo(this.an(s, 0)) > 3) { for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const q = this.an(s, i / nx).add(V(0, -j * .142, 0)); P[j * (nx + 1) + i].copy(q); O[j * (nx + 1) + i].copy(q); } }
      for (let e = 0; e < n; e++) { const heb = this.fluegel || 0; for (let i = 0; i < P.length; i++) { const p = P[i], o = O[i], j = i / (nx + 1) | 0; if (!j && b.fest) { o.copy(p); p.copy(this.an(s, i / nx)); continue; } const vx = (p.x - o.x) * .982, vy = (p.y - o.y) * .982, vz = (p.z - o.z) * .982; o.copy(p); const bo = sin(t * 2.6 + i * .21 + s) * .5 + sin(t * 4.3 + j * .6) * .3 + .5, k = w * 4.2 * bo, he = heb * j / ny; p.x += vx + (.55 * k * seite.x * s + .3 * k * -vor.x + he * 30 * seite.x * s) * h * h; p.y += vy + (-9.8 + k * .5 + he * 26) * h * h; p.z += vz + (.55 * k * seite.z * s + .3 * k * -vor.z + he * 30 * seite.z * s) * h * h; }
        for (let r = 0; r < 4; r++) for (const [a, c, l, st = 1] of L) { const A = P[a], C = P[c], dx = C.x - A.x, dy = C.y - A.y, dz = C.z - A.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-5, f = (d - l) / d * .5 * st; const fa = a <= nx && b.fest ? 0 : 1, fc = c <= nx && b.fest ? 0 : 1, q = fa + fc ? 2 / (fa + fc) : 0; A.x += dx * f * fa * q; A.y += dy * f * fa * q; A.z += dz * f * fa * q; C.x -= dx * f * fc * q; C.y -= dy * f * fc * q; C.z -= dz * f * fc * q; }
        /* nicht durch den Leib und nicht durch den Boden */ for (let i = nx + 1; i < P.length; i++) { const p = P[i], dx = p.x - M.x, dz = p.z - M.z, q = dx * seite.x + dz * seite.z, l = dx * vor.x + dz * vor.z, y = p.y - M.y; if (abs(l) < 1.1 && y > .7 && y < 2.1) { const r0 = .4 * Math.sqrt(max(0, 1 - ((y - 1.4) / .75) ** 2)) + .02; if (q * s < r0) { const z = (r0 - q * s) * s; p.x += seite.x * z; p.z += seite.z * z; } } const bo = D.boden(p.x, p.z) + .02; if (p.y < bo) { p.y = bo; O[i].x += (p.x - O[i].x) * .6; O[i].z += (p.z - O[i].z) * .6; } } }
      const a = b.m.geometry.attributes.position; for (let i = 0; i < P.length; i++) a.setXYZ(i, P[i].x, P[i].y, P[i].z); a.needsUpdate = true; b.m.geometry.computeVertexNormals(); }
    if (this.stange) { const a = this.an(1, .85).add(V(0, -.12, 0)).addScaledVector(seite, .06), b = a.clone().addScaledVector(vor, -1.25).addScaledVector(seite, .35); b.y = D.boden(b.x, b.z) + .03; const d = b.clone().sub(a).normalize(); this.st.visible = sicht; this.st.position.copy(a).addScaledVector(d, 1.02); this.st.quaternion.setFromUnitVectors(V(0, -1, 0), d); }
  }
  /** Strick lösen: 0 Stange, 1 linke Bahn, 2 rechte Bahn */
  los(i) { if (i === 0) { this.stange = 0; const m = this.st, b = this.D.boden(m.position.x, m.position.z); this.fall = 1; m.position.y = b + .04; m.quaternion.setFromUnitVectors(V(0, 1, 0), V(sin(this.D.ry + .3), 0, cos(this.D.ry + .3))); } else this.B[i - 1].fest = 0; }
  weg() { for (const b of this.B) { b.m.removeFromParent(); b.m.geometry.dispose(); } this.st.removeFromParent(); }
}
// ---------- Pferde
/** Das eigene Pferd scheut vor ihr: bleibt stehen, weicht zurück, geht nicht näher */
export function scheuen(S, D, dt, weit = 13) {
  const G = S.G, h = G.pl.mount; if (!h || h !== G.ross || G.regie.S) return; const d = dist2(h.p.x, h.p.z, D.p.x, D.p.z); if (d > weit) return; const w = atan2(D.p.x - h.p.x, D.p.z - h.p.z), auf = Math.cos(w - h.ry); if (auf > -.2) { h.v0 = min(h.v0, max(0, (d - weit * .6) * .5)); const k = (weit - d) * .5 * dt; const x = h.p.x - sin(w) * k, z = h.p.z - cos(w) * k; h.p.x = x; h.p.z = z; h.ry += wrapA(w + PI - h.ry) * dt * .35; } if ((S.schT = (S.schT ?? 0) - dt) < 0) { S.schT = 5; G.A.play('wiehern', { v: .7, x: h.p.x, z: h.p.z }); G.A.play('schnauben', { v: .7 }); if (!S.D.scheuT) { S.D.scheuT = 1; G.ui.note('Euer Pferd geht keinen Schritt näher an sie heran', ''); } }
}
void smooth; void R; void vorn;
