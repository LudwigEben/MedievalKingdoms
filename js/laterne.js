// Handlaterne: Blechgehäuse mit Hornscheiben. Die linke Faust trägt sie am Ring; wer beide Hände braucht, hängt sie an den Gürtel
import * as THREE from 'three'; import { mergeGeometries } from '../vendor/three/addons/utils/BufferGeometryUtils.js'; import { clamp, damp, smooth } from './util.js'; import { bei, rechts, umgreifen, vorn } from './tun.js';
const V3 = THREE.Vector3, PI = Math.PI, L = .27; // L: Ring bis Schwerpunkt
const teil = (g, x = 0, y = 0, z = 0) => g.translate(x, y, z);
/** Nullpunkt = oben im Ring, wo die Faust greift; Ring in der x-y-Ebene. liegt: abgestellt, der Bügel ist umgelegt. Boden .371 unter dem Nullpunkt */
export const BODEN = .371; const FORM = {};
export function laterneM(liegt = 0) {
  const F = FORM[+!!liegt] ??= form(liegt), g = new THREE.Group(), [b, k, f, h] = F.g.map((q, i) => { const m = new THREE.Mesh(q, i === 3 ? F.m[3].clone() : F.m[i]); g.add(m); return m; }); b.castShadow = true; f.position.y = F.fy; h.renderOrder = 2; void k; g.userData = { fl: f, horn: h }; return g;
}
function form(liegt) {
  const Z = THREE.CylinderGeometry, B = [], y0 = -.345, h = .145, yo = y0 + h; // Boden, Höhe der Scheiben
  B.push(teil(new Z(.066, .07, .014, 16), 0, y0 - .007, 0), teil(new Z(.05, .05, .012, 14), 0, y0 - .02, 0), teil(new Z(.066, .066, .01, 16), 0, yo, 0)); for (let i = 0; i < 6; i++) { const a = i * PI / 3; B.push(teil(new Z(.0042, .0042, h, 5), Math.sin(a) * .061, y0 + h / 2, Math.cos(a) * .061)); } B.push(teil(new THREE.TorusGeometry(.0615, .0025, 5, 20).rotateX(PI / 2), 0, y0 + h * .5, 0));
  // Kegeldach mit Rauchhals und Kappe
  B.push(teil(new Z(.024, .07, .055, 16, 1), 0, yo + .032, 0), teil(new Z(.02, .02, .022, 10), 0, yo + .068, 0), teil(new Z(.004, .031, .02, 12), 0, yo + .088, 0));
  // Bügel und Ring
  const o = yo + .098; B.push(teil(new THREE.TorusGeometry(.012, .0032, 5, 12), 0, o + .008, 0)); { const k = new THREE.CatmullRomCurve3([[0, o + .012], [-.03, o + .03], [-.043, o + .06], [-.036, -.008], [0, .002], [.036, -.008], [.043, o + .06], [.03, o + .03], [0, o + .012]].map(q => new V3(q[0], q[1], 0))); const t = new THREE.TubeGeometry(k, 34, .0048, 6); if (liegt) t.translate(0, -o - .012, 0).rotateX(2.05).translate(0, o + .012, 0); B.push(t); }
  const bild = (f, w = 8) => { const c = document.createElement('canvas'); c.width = w; c.height = 64; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  // Horn: trüb, um die Flamme hell, oben verrußt
  const schein = bild(x => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#2a1204'); g.addColorStop(.22, '#8a4a16'); g.addColorStop(.52, '#ffd08a'); g.addColorStop(.75, '#c9772c'); g.addColorStop(1, '#5a2a0c'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.globalAlpha = .16; for (let i = 0; i < 22; i++) { x.fillStyle = i % 2 ? '#fff0c8' : '#3a1804'; x.fillRect(0, (i * 37) % 64, 64, 1 + i % 3); } }, 64);
  const std = o => new THREE.MeshStandardMaterial(o); return { fy: y0 + .056, g: [mergeGeometries(B), teil(new Z(.013, .015, .055, 10), 0, y0 + .028, 0), new THREE.SphereGeometry(.0095, 10, 10).scale(1, 2.3, 1).translate(0, .02, 0), teil(new Z(.058, .058, h, 18, 1, true), 0, y0 + h / 2, 0)],
    m: [std({ color: 0x4a4038, roughness: .48, metalness: .8, emissive: 0x2a1204, emissiveIntensity: .5 }), std({ color: 0xe8d9b0, roughness: .7, emissive: 0xff9a40, emissiveIntensity: .35 }), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.1, .8) }), std({ color: 0xd9a865, roughness: .35, emissive: 0xffffff, emissiveMap: schein, emissiveIntensity: 1.5, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false })] };
}
/** Abstellen: aufrecht, mit umgelegtem Bügel; x, y, z = Ort am Boden */
export const abstellen = (g, x, y, z, ry = 0) => { g.children[0].geometry = (FORM[1] ??= form(1)).g[0]; g.position.set(x, y + BODEN, z); g.rotation.set(0, ry, 0); };
/** Pendel: Die Faust reißt die Laterne mit, sie hängt nach und schlägt nicht durch Schenkel oder Stoff */
class Pendel {
  constructor() { this.q = new V3(); this.w = new V3(); this.v = new V3(); this.o = null; }
  takt(dt, g, P, ry, f, s) {
    if (!this.o || !(this.o.distanceToSquared(P) <= 1) || !Number.isFinite(this.q.x + this.q.z + this.w.x + this.w.z)) { this.o = P.clone(); this.q.set(0, 0, 0); this.w.set(0, 0, 0); this.gv = null; } const h = clamp(dt, .004, .05), v = P.clone().sub(this.o).divideScalar(h), v1 = this.gv ? this.gv.clone().lerp(v, 1 - Math.exp(-h * 16)) : v, a = this.gv ? v1.clone().sub(this.gv).divideScalar(h).clampLength(0, 14) : new V3(); this.gv = v1; this.o.copy(P); for (const c of ['x', 'z']) for (let i = 0; i < 2; i++) { this.w[c] += (-a[c] / L * .55 - this.q[c] * 34 - this.w[c] * 3.2) * h / 2; this.q[c] = clamp(this.q[c] + this.w[c] * h / 2, -.6, .6); }
    const S = f.spec, D = .162 + (S?.robe || S?.skirt || f.sex === 'f' && S?.outfit === 'peasant' ? .06 : 0), t = f.bones['thigh_' + s].getWorldPosition(new V3()), k = f.bones['calf_' + s].getWorldPosition(new V3()).sub(t), c = new V3(P.x + this.q.x * L, P.y - L, P.z + this.q.z * L), m = clamp(c.clone().sub(t).dot(k) / k.lengthSq(), 0, 1), e = c.sub(t.addScaledVector(k, m)), x0 = Math.hypot(e.x, e.z); if (x0 < D) { const n = rechts(ry).multiplyScalar(s === 'r' ? 1 : -1), z = (D - x0) / L; this.q.addScaledVector(n, z); this.w.addScaledVector(n, z * 2); }
    const n = new V3(this.q.x, -1, this.q.z).normalize(), y = n.clone().negate(), x = vorn(ry); x.addScaledVector(y, -x.dot(y)).normalize(); g.position.copy(P); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new V3().crossVectors(x, y))); return n;
  }
}
/** Eine Figur trägt die Laterne g in der Faust. s: 'l' oder 'r', y: Höhe der Faust (sonst neben der Hüfte). Liefert den Ort des Lichts */
export function traegt(a, g, s = 'l', dt = .016, y = 0, D = {}) {
  const f = a.f, q = s === 'r' ? 1 : -1, T = g.userData.trag ??= { st: {}, p: new Pendel() }; f.g.updateMatrixWorld(true); const hy = f.bones.pelvis.getWorldPosition(new V3()).y - a.p.y, P = bei(a, q * (D.a ?? .34), y || hy - .08, D.b ?? .12), pol = rechts(a.ry).multiplyScalar(q * .7).add(new V3(0, -1, 0)).addScaledVector(vorn(a.ry), -.35);
  umgreifen(f, s, P, vorn(a.ry).addScaledVector(rechts(a.ry), -q * smooth(1, 1.25, y)).normalize(), pol, T.st, 1 - Math.exp(-dt * 12)); const n = T.p.takt(dt, g, P, a.ry, f, s); return P.clone().addScaledVector(n, .24);
}
export class Laterne {
  constructor(G) { this.G = G; this.g = laterneM(); this.g.visible = false; G.E.scene.add(this.g); this.l = { x: 0, y: 0, z: 0, int: 0, range: 13, flame: 0, night: false, mit: 1, farbe: 0xffcf9a }; G.E.world.lamps.push(this.l); this.u = 0; /* 0 am Gürtel, 1 in der Hand */ this.st = { l: {}, r: {} }; this.P = new Pendel(); }
  /** Beginn des Bildes: brennt sie? */
  update(dt) { const G = this.G, p = G.pl, n = G.E.U.uNight.value; this.an = !p.dead && !this.aus && (G.hoehle.da || p.p.y > -20 && n > .3 && G.E.indoor < .5) && p.f.g.visible && !G.heim.an && !p.nass && !p.mount?.kahn; this.k = damp(this.k || 0, this.an ? 1 : 0, 3, dt); this.l.int = this.k < .03 ? 0 : 9 * this.k * (G.hoehle.da ? 1.3 : 1); this.da = 0; }
  /** Die Hände sind frei und der Körper gehorcht dem Spieler */
  frei() { const G = this.G, p = G.pl; return this.da && !G.regie.S && p.state === 'frei' && !p.combat && !p.blocking && !p.zielt && !(p.nach > 0) && !p.traegt && !p.tun && !p.mount && !p.nachher && !p.last && !p.tauch && !p.wund && (p.f.steckt || !p.f.held.w); }
  /** Haken am Gürtel: rechte Hüfte, etwas hinten */
  haken() { const p = this.G.pl, b = p.f.bones.pelvis.getWorldPosition(new V3()); return b.addScaledVector(rechts(p.ry), .185).addScaledVector(vorn(p.ry), -.03).add(new V3(0, .075, 0)); }
  /** Ende des Bildes, nach allen Bewegungen der Figur */
  spaet(dt) {
    const G = this.G, p = G.pl, f = p.f, S = this.st, g = this.g; if (!this.an && this.k < .03 && this.u <= 0) { g.visible = false; this.P.o = null; return; } const frei = this.frei(), will = this.an && frei ? 1 : 0; this.u = frei ? clamp(this.u + (will ? 1 : -1) * dt / 1.35, 0, 1) : clamp(this.u - dt * 5, 0, 1);
    const u = this.u, B = f.bones, H = this.haken(), tempo = p.speed || 0, lauf = smooth(3, 6, tempo); let P = H, kl = 0, kr = 0;
    if (u > 0) { const hy = B.pelvis.getWorldPosition(new V3()).y - p.p.y, V = bei(p, .05, hy + .1, .32), hl = B.hand_l.getWorldPosition(new V3()), fw = hl.clone().sub(p.p).dot(vorn(p.ry)), C = bei(p, -.35 - .04 * lauf, hy - .1 + .15 * lauf, .06 + .2 * lauf + clamp(fw, -.3, .4) * (.4 - .22 * lauf)); const a = smooth(.24, .5, u), b = smooth(.62, 1, u); P = H.clone().lerp(V, a).lerp(C, b);
      if (frei) { kr = smooth(0, .22, u) * (1 - smooth(.6, .82, u)); kl = smooth(.36, .58, u); const d = vorn(p.ry).addScaledVector(rechts(p.ry), .8 * (1 - b)).normalize(), pol = s => rechts(p.ry).multiplyScalar(s * .7).add(new V3(0, -1, 0)).addScaledVector(vorn(p.ry), -.35); f.g.updateMatrixWorld(true); if (kr > .01) umgreifen(f, 'r', P.clone(), d.clone().addScaledVector(rechts(p.ry), -1.6 * (1 - b)).normalize(), pol(1), S.r, 1 - Math.exp(-dt * 14), null, kr); if (kl > .01) umgreifen(f, 'l', P.clone(), d, pol(-1), S.l, 1 - Math.exp(-dt * 14), null, kl); } }
    if (kr <= .01) S.r = {}; if (kl <= .01) S.l = {};
    const n = this.P.takt(dt, g, P, p.ry, f, u < .5 ? 'r' : 'l'); g.visible = f.g.visible && !this.aus && (this.an || this.k > .03 || u > 0);
    // Licht: sitzt vor der Laterne, damit das eigene Bein nicht überstrahlt
    const l = this.l, fl = 1 + .06 * Math.sin(p.t * 11) + .04 * Math.sin(p.t * 27 + 1); g.userData.fl.scale.set(1, fl, 1); g.userData.horn.material.emissiveIntensity = 1.5 * this.k * (.94 + .06 * fl); g.userData.fl.visible = this.k > .1; const s = p.ry, q = P.clone().addScaledVector(n, .22).addScaledVector(vorn(s), .4); q.addScaledVector(rechts(s), u > .5 ? -.32 : .32); q.y += .38; if (p.mount) q.y = p.p.y + 2; if (G.hoehle.da) { q.copy(bei(p, u > .5 ? -.6 : .6, 1.5, -.1)); } l.x = q.x; l.y = q.y; l.z = q.z;
  }
}
