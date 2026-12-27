// Ein Brett mit Bienenwachskerzen auf dem Schoß: wer sitzt, zählt eine nach der anderen von rechts nach links
import * as THREE from 'three'; import { fassen, rechts, vorn } from './tun.js'; import { mergeGeometries } from '../vendor/three/addons/utils/BufferGeometryUtils.js'; import { damp, smooth } from './util.js';
const V3 = THREE.Vector3, Z = 9, UP = new V3(0, 1, 0);
export class Kerzenbrett {
  constructor(G) {
    this.G = G; const g = this.g = new THREE.Group(), w = this.W = new THREE.MeshStandardMaterial({ color: 0xd9ae58, roughness: .55 }), h = this.H = new THREE.MeshStandardMaterial({ color: 0x5c4129, roughness: .9 }), box = (a, b, c, x, y, z) => new THREE.BoxGeometry(a, b, c).translate(x, y, z), kerze = () => { const k = new THREE.CylinderGeometry(.0085, .011, .2, 8), d = new THREE.CylinderGeometry(.0018, .0018, .022, 4).translate(0, .11, 0); return mergeGeometries([k, d]).rotateX(Math.PI / 2); };
    const brett = new THREE.Mesh(mergeGeometries([box(.46, .012, .25, 0, 0, 0), box(.46, .03, .012, 0, .012, .125), box(.46, .03, .012, 0, .012, -.125), box(.012, .03, .25, .23, .012, 0), box(.012, .03, .25, -.23, .012, 0)]), h); g.add(brett); this.K = Array.from({ length: Z * 2 - 1 }, () => { const m = new THREE.Mesh(this.kg ??= kerze(), w); g.add(m); return m; }); for (const m of g.children) m.castShadow = m.receiveShadow = true; this.n = 0; this.t = 0; this.dt = 0; G.E.scene.add(g); this.lege();
  }
  /** Platz der i-ten Kerze eines Haufens; Haufen −1 rechts (noch nicht gezählt), +1 links (gezählt) */
  platz(i, s) { const r = i < 5 ? 0 : i < 9 ? 1 : 2, k = r === 0 ? i : r === 1 ? i - 5 : i - 9; return new V3(s * (.075 + (k + r * .5) * .024), .018 + r * .019, ((i * 7) % 5 - 2) * .004); }
  lege() { const n = this.n % Z, G = this.K; let a = 0; for (let i = 0; i < Z - n; i++) G[a++].position.copy(this.platz(i, 1)); for (let i = 0; i < n; i++) G[a++].position.copy(this.platz(i, -1)); for (; a < G.length; a++) G[a].position.set(0, -9, 0); for (const m of G) m.visible = m.position.y > -1; this.wander = Z - n - 1; }
  /** a: sitzende Figur mit p, ry, f; still: die Hände liegen auf dem Rand. Nach der Bewegung der Figur aufrufen */
  takt(a, dt, still) {
    const B = a.f?.bones; if (!B || !a.f.g.visible) { this.g.visible = false; return; } this.g.visible = true; a.f.g.updateMatrixWorld(true); const P = B.pelvis.getWorldPosition(new V3()), k = B.calf_l.getWorldPosition(new V3()).add(B.calf_r.getWorldPosition(new V3())).multiplyScalar(.5), v = vorn(a.ry), r = rechts(a.ry), g = this.g; g.position.copy(P).lerp(k, .66); g.position.y = Math.max(P.y, k.y) + .105; g.rotation.y = a.ry + Math.PI; g.updateMatrixWorld(true);
    const D = 2.3; if (!still || this.t > .02) this.t += dt / D; if (this.t >= 1) { this.t = 0; this.n = (this.n + 1) % Z; this.lege(); } const n = this.n, t = this.t, m = this.K[this.wander], A = this.platz(Z - n - 1, 1), E = this.platz(n, -1), u = smooth(.3, .62, t), c = A.clone().lerp(E, u); c.y += Math.sin(u * Math.PI) * .07; if (m) m.position.copy(c); const zu = smooth(0, .24, t), ab = 1 - smooth(.7, 1, t), ruhe = new V3(.215, .05, .06), welt = q => g.localToWorld(q.clone()), h = t < .3 ? ruhe.clone().lerp(A, zu) : t > .7 ? ruhe.clone().lerp(E, ab) : c.clone(), H = welt(h).addScaledVector(UP, .058).addScaledVector(v, -.075).addScaledVector(r, .02), L = welt(new V3(-.225, .035, .07)).addScaledVector(v, -.05).addScaledVector(UP, .03);
    /* greift: die rechte Hand legt sich auf etwas anderes, etwa auf den Arm des Nachbarn */ this.gr = damp(this.gr || 0, a.greift ? 1 : 0, 3.2, dt || .016); if (a.greift) this.gz = a.greift(); if (this.gr > .01 && this.gz) { H.lerp(this.gz, this.gr); H.y += Math.sin(this.gr * Math.PI) * .06; }
    fassen(a, H, L, .02, .06);
  }
  weg() { this.g.removeFromParent(); this.kg.dispose(); this.g.children[0].geometry.dispose(); this.W.dispose(); this.H.dispose(); }
}
