// Spiegelung auf Fluss, Weihern und Rhein: Die Welt wird von unterhalb des Wasserspiegels noch einmal klein gezeichnet
import * as THREE from 'three'; import { WATER, HALF } from './layout.js';
const V3 = THREE.Vector3, EB = new THREE.Plane(), CP = new THREE.Vector4(), Q4 = new THREE.Vector4(), z = new V3(), t = new V3(), up = new V3();
export class Spiegel {
  constructor(E) {
    this.E = E; this.k = 0; this.n = 0; this.cam = new THREE.PerspectiveCamera(); this.M = E.terrain.wmesh.material.uniforms; this.rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, generateMipmaps: false }); this.M.tS.value = this.rt.texture; this.weg = [];
  }
  /** Liegt Wasser im Blickfeld? */
  wasser() { const E = this.E, c = E.cam.position, d = E.dir, T = E.terrain, a0 = Math.atan2(d.x, d.z), w = E.cam.fov * E.cam.aspect * Math.PI / 360 * 1.1 + .1; if (c.y < WATER + .05) return false; for (let i = -4; i <= 4; i++) { const a = a0 + i / 4 * w, s = Math.sin(a), k = Math.cos(a); for (const r of [1.5, 4, 8, 14, 22, 33, 50, 75, 110]) { const x = c.x + s * r, y = c.z + k * r; if (x < -HALF || Math.abs(x) < HALF && Math.abs(y) < HALF && T.height(x, y) < WATER - .04) return true; } } return false; }
  zeichne() {
    const E = this.E, r = E.r, U = this.M; if (E.unten || E.indoor > .6 || E.unterW > .01) { this.k = 0; U.uS.value = 0; return; }
    const p = E.cam.position, m = this.mo ??= { p: new V3(1e9, 0, 0), d: new V3() }; if (this.n++ % 10 === 0 || m.p.distanceToSquared(p) > 9 || m.d.dot(E.dir) < .97) { this.da = this.wasser(); m.p.copy(p); m.d.copy(E.dir); } if (!this.da) { this.k = 0; U.uS.value = 0; return; } const l = this.letzt ??= { p: new V3(1e9, 0, 0), d: new V3() }; E.cam.getWorldDirection(z); /* nach einem Schnitt sofort neu zeichnen */ if (this.k && this.n % (E.scale < .75 ? 4 : 2) && l.p.distanceToSquared(p) < .25 && l.d.dot(z) > .996) return; l.p.copy(p); l.d.copy(z);
    const s = r.getDrawingBufferSize(this.g ??= new THREE.Vector2()), w = Math.min(960, Math.round(s.x * .5)), h = Math.round(w * s.y / s.x); if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    const c = E.cam, v = this.cam; v.fov = c.fov; v.aspect = c.aspect; v.near = c.near; v.far = c.far; c.getWorldDirection(z); t.copy(c.position).add(z); up.set(0, 1, 0).applyQuaternion(c.quaternion); v.position.set(c.position.x, 2 * WATER - c.position.y, c.position.z); t.y = 2 * WATER - t.y; up.y *= -1; v.up.copy(up).negate(); v.lookAt(t); v.updateProjectionMatrix(); v.updateMatrixWorld(); v.matrixWorldInverse.copy(v.matrixWorld).invert();
    U.uSM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    // Schräge Nahebene: alles unter dem Wasserspiegel fällt weg
    EB.setComponents(0, 1, 0, -(WATER - .03)).applyMatrix4(v.matrixWorldInverse); CP.set(EB.normal.x, EB.normal.y, EB.normal.z, EB.constant); const e = v.projectionMatrix.elements; Q4.set((Math.sign(CP.x) + e[8]) / e[0], (Math.sign(CP.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); CP.multiplyScalar(2 / CP.dot(Q4)); e[2] = CP.x; e[6] = CP.y; e[10] = CP.z + 1; e[14] = CP.w; v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
    const W = this.weg; W.length = 0; const aus = o => { if (o && o.visible) { o.visible = false; W.push(o); } }; aus(E.terrain.wmesh); aus(E.gras); aus(E.sky.rainM); for (const T of this.K ??= Object.values(E.veg.types).filter(T => T.klein && !/schilf/.test(T.n))) for (const L of T.lods) aus(L[0]); for (const m of E.world.meshes) { const u = m.userData; if (m.visible && (u.detail || Math.hypot(u.c.x - c.position.x, u.c.z - c.position.z) - u.r > 150)) aus(m); }
    const sh = r.shadowMap.autoUpdate, ta = r.getRenderTarget(), se = E.scene.matrixWorldAutoUpdate; r.shadowMap.autoUpdate = false; const B = E.bergM.material.uniforms.uUn; B.value = WATER; r.setRenderTarget(this.rt); r.clear(); r.render(E.scene, v); B.value = -99; r.setRenderTarget(ta); r.shadowMap.autoUpdate = sh; for (const o of W) o.visible = true; this.k = 1; U.uS.value = 1;
  }
}
