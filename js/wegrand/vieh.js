// Liegendes, aufstehendes und neugeborenes Vieh: zusätzliche Haltungen über der mitgelieferten Bewegung
import * as THREE from 'three'; import { Zusatz } from '../tiere.js'; import { clamp, damp, dist2, smooth } from '../util.js'; import { Tun, rechts } from '../tun.js'; import { stoff } from '../fell.js';
const { sin, atan } = Math;
/** Das Kalb hat keine Hörner und einen größeren Kopf */
export function kalbForm(s, gross = .42) { const f = s.f; f.g.scale.setScalar(gross); f.obj.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && o.castShadow && o.parent?.name === 'Head') o.visible = false; if (o.isBone && o.name === 'Head') o.scale.setScalar(1.2); if (o.isBone && o.name === 'Neck') o.scale.setScalar(.92); }); s.r = .55 * gross / .8; return s; }
/** Haltungen eines Rindes. l: liegt 0–1, hals/kopf: Neigung (positiv hebt), rolle: Seitenlage im Liegen, press: Wehe 0–1, streck: Vorderbeine und Kopf nach vorn wie bei der Geburt */
export class Rind {
  constructor(s, o = {}) {
    this.s = s; const z = this.z = s.zusatz ??= new Zusatz(s.f.obj); Object.assign(this, { l: o.l || 0, ls: o.l || 0, tempo: 1.1, hals: 0, halsS: 0, kopf: 0, kopfS: 0, rolle: o.rolle ?? .3, press: 0, streck: 0, tief: .5, t: Math.random() * 9 }); const alt = s.update;
    s.update = (dt, d) => { z.zurueck(); const q = s.f.obj; if (this.ls > .02 || this.l > .02) s.ziel = null; alt.call(s, dt, d); if (s.hin) return; this.t += dt; this.haltung(dt, q); this.nach?.(dt); };
  }
  /** Klaue als Punkt am Unterbein; der mitgelieferte Fußknochen steht am Boden fest */
  klaue(n, v = new THREE.Vector3()) { const b = this.z.b['FrontLowLeg' + n], K = this.kl ??= {}; if (!K[n]) { this.z.zurueck(); this.s.f.g.updateMatrixWorld(true); K[n] = b.worldToLocal(this.z.b['FrontFoot' + n].getWorldPosition(new THREE.Vector3())); } b.updateWorldMatrix(true, false); return v.copy(K[n]).applyMatrix4(b.matrixWorld); }
  sofort(l) { this.l = this.ls = l; return this; }
  haltung(dt, q) {
    const z = this.z, u = 1 - (this.l += clamp(this.ls - this.l, -dt * .55 * this.tempo, dt * .55 * this.tempo)); /* Rinder stehen hinten zuerst auf und gehen vorn zuerst nieder */ const h = 1 - smooth(0, .55, u), f = 1 - smooth(.42, 1, u); this.hals = damp(this.hals, this.halsS, 2.6, dt); this.kopf = damp(this.kopf, this.kopfS, 3.4, dt);
    q.position.y = -this.tief * (h + f) / 2 + (this.hoch || 0); q.rotation.set(atan(this.tief * (f - h) / 1.35), 0, this.rolle * Math.min(h, f)); if (this.streck) { for (const s of ['L', 'R']) { z.dreh('FrontUpLeg' + s, -1.2 * this.streck); z.dreh('FrontLowLeg' + s, -.8 * this.streck); z.b['FrontUpLeg' + s].scale.setScalar(1 + .8 * this.streck); z.dreh('BackUpLeg' + s, .9 * this.streck); z.dreh('BackLowLeg' + s, .3 * this.streck); } z.b.Neck.scale.setScalar(.92 - .3 * this.streck); } else if (h + f > .01) for (const s of ['L', 'R']) { z.dreh('FrontUpLeg' + s, -1.3 * f); z.dreh('FrontLowLeg' + s, 2.2 * f); z.dreh('BackUpLeg' + s, -1.2 * h); z.dreh('BackLowLeg' + s, 1.8 * h); }
    z.dreh('Neck', this.hals); z.dreh('Head', this.kopf); const T = z.b.Torso; if (T) T.scale.setScalar(1 + .008 * sin(this.t * 1.9) * (this.atem ?? 1) + .035 * this.press); if (this.seit) { z.dreh('Tail1', 0, 0, this.seit); z.dreh('Tail2', 0, 0, this.seit * .5); } if (this.wedel) for (let i = 1; i < 5; i++) z.dreh('Tail' + i, 0, 0, sin(this.t * this.wedel - i * .5) * .22);
  }
  knochen(n, v = new THREE.Vector3()) { return this.z.b[n].getWorldPosition(v); }
}
/** Nasses Fell trocknet: eigener Stoff nur für dieses Tier */
export function nass(s, tint, k) { for (const h of [false, true]) { const m = stoff('cow', tint, s.f.haarmass || 1, h); m.userData.trocken ??= m.color.clone(); m.color.copy(m.userData.trocken).multiplyScalar(1 - .5 * k); m.roughness = .88 - .55 * k; } }
/** Nur zeigen, was schon draußen ist: x ab der Kruppe; null hebt es auf */
export function schnitt(G, s, x) { const P = x === null ? null : [new THREE.Plane(new THREE.Vector3(1, 0, 0), -x)]; if (P) G.E.r.localClippingEnabled = true; s.f.obj.traverse(o => { if (!o.isMesh) return; if (o.isSkinnedMesh) { o.material.clippingPlanes = P; o.material.needsUpdate = true; } else if (o.material.type !== 'ShaderMaterial' && !o.castShadow) o.visible = !P; }); }
/** Hinter den Ohren kraulen: s Statist, r seine Haltung mit knochen() und kopfS */
export function streicheln(S, s, r, dann, hoch = .12) {
  const G = S.G; new Tun(G, function* (T) {
    const p = T.p, tief = Math.max(0, 1.05 - (r.knochen('Head').y - p.p.y)); T.blick = () => r.knochen('Head'); yield* T.dreh(p.face(s.p)); T.beuge(.12 + tief * .1, .42 + tief * .12, 4); let w = 0; const H = () => { const h = r.knochen('Head'), a = p.face(h), d = dist2(h.x, h.z, p.p.x, p.p.z), e = Math.min(.62, d); return new THREE.Vector3(p.p.x + sin(a) * e, h.y + hoch + .012 * sin(w * 2), p.p.z + Math.cos(a) * e).addScaledVector(rechts(p.ry), .05 * sin(w)); };
    T.hand('r', H, 3); S.halt = 1; yield* T.warte(.4); r.kopfS = .3; let t = 0; while (t < 2.8) { const dt = yield; t += dt; w += dt * 7; } dann?.(); T.los = 1; T.hand('r', null, 4); T.beuge(0, 0, 4); yield* T.warte(.3);
  }, { sicht: .9, frei: 1, dann: () => { S.halt = 0; r.kopfS = 0; } });
}
