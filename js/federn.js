// Federn: Daunen und kleine Deckfedern, die trudeln, sich legen und auf dem Wasser davontreiben
import * as THREE from 'three'; import { WATER } from './layout.js';
const R = Math.random, { sin, cos, max, min } = Math; let G0, M0;
function stoff() { if (M0) return; const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.lineWidth = 1.3; g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const u = i / 90, y = 10 + u * 104, b = 25 * sin(Math.PI * Math.min(1, u * 1.08 + .04)) ** .62 * (.86 + .14 * sin(i * 2.7)), d = 9 + 8 * u; for (const s of [-1, 1]) { g.strokeStyle = `rgba(${u > .72 ? '236,232,224' : '250,249,246'},${.72 + .25 * (i % 3) / 2})`; g.beginPath(); g.moveTo(32, y); g.quadraticCurveTo(32 + s * b * .55, y - d * .35, 32 + s * b, y - d); g.stroke(); } } g.strokeStyle = '#cfc7b8'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 8); g.quadraticCurveTo(34, 70, 31, 126); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; M0 = new THREE.MeshStandardMaterial({ map: t, transparent: false, alphaTest: .35, side: THREE.DoubleSide, roughness: 1, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .1 }); const q = G0 = new THREE.PlaneGeometry(.05, .1, 2, 4).rotateX(-Math.PI / 2), P = q.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, (P.getZ(i) / .05) ** 2 * .011 + (P.getX(i) / .025) ** 2 * .005); q.computeVertexNormals(); }
export class Federn {
  constructor(B, n = 420) { stoff(); this.G = B.G; const m = this.m = new THREE.InstancedMesh(G0, M0, n); m.count = 0; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; B.mesh(m); this.L = []; this.n = n; this.o = new THREE.Object3D(); this.i = 0; this.wind = [.35, .2]; }
  /** n Federn ab Punkt p, st: Streuung, v: Wucht */
  los(n, p, st = .2, v = 1) { for (let i = 0; i < n; i++) { const f = { x: p.x + (R() - .5) * st, y: p.y + (R() - .5) * st, z: p.z + (R() - .5) * st, u: (R() - .5) * 2.4 * v, w: R() * 1.8 * v, q: (R() - .5) * 2.4 * v, a: R() * 6.28, k: 1.4 + R() * 1.6, s: .55 + R() * .75, ph: R() * 6.28, g: .32 + R() * .3, t: 0, da: 0 }; if (this.L.length < this.n) this.L.push(f); else { this.L[this.i] = f; this.i = (this.i + 1) % this.n; } } }
  /** Schon gefallene Federn: Orte [x, z] */
  liegt(P) { for (const [x, z] of P) this.L.push({ x, y: this.G.E.phys.ground(x, z) + .012, z, a: R() * 6.28, s: .55 + R() * .75, ph: 0, da: 1, kx: (R() - .5) * .3, kz: (R() - .5) * .3 }); this.takt(0); }
  takt(dt) {
    const P = this.G.E.phys, o = this.o; let i = 0; for (const f of this.L) {
      if (!f.da) { f.t += dt; const l = Math.exp(-dt * 2.6); f.u *= l; f.q *= l; f.w = f.w * l - f.g * (1 - l); const s = sin(f.t * f.k * 2 + f.ph); f.x += (f.u + this.wind[0] * min(1, f.t) + s * .42) * dt; f.z += (f.q + this.wind[1] * min(1, f.t) + cos(f.t * f.k * 1.7 + f.ph) * .3) * dt; f.y += (f.w - .16 * Math.abs(s)) * dt; f.a += s * dt * 1.6; f.kx = s * .75; f.kz = cos(f.t * f.k * 2 + f.ph) * .6; const y = P.ground(f.x, f.z, f.y + .1), nass = y < WATER; if (f.y < max(y, WATER) + .012) { f.y = max(y, WATER) + .012; f.da = nass ? 2 : 1; f.kx *= .25; f.kz *= .25; } }
      else if (f.da === 2) { f.z += .42 * dt; f.x += sin(f.z * .4 + f.ph) * .06 * dt; f.a += .12 * dt; f.kx = f.kz = 0; f.y = WATER + .014; }
      o.position.set(f.x, f.y, f.z); o.rotation.set(f.kx || 0, f.a, f.kz || 0, 'YXZ'); o.scale.setScalar(f.s); o.updateMatrix(); this.m.setMatrixAt(i++, o.matrix);
    } this.m.count = i; this.m.instanceMatrix.needsUpdate = true;
  }
}
