// Freie Sicht im Gespräch: Ein winziges Prüfbild vom Kameraplatz auf den Kopf zeigt, ob etwas dazwischen steht, auch Läden, Wäsche und Hausecken, die keinen Körper zum Anstoßen haben
import * as THREE from 'three';
const V3 = THREE.Vector3, N = 12, B = new Uint8Array(N * N * 4), CO = new THREE.Color(); let rt, c;
/** Anteil des Kopfes (0 bis 1), den etwas verdeckt. p: Kameraplatz, z: Kopfmitte. Die Fernebene liegt vor dem Kopf, gezeichnet wird also nur, was davor steht. spaeter: Ergebnis als Versprechen, damit das Bild nicht auf die Grafikeinheit wartet */
export function verdeckt(E, p, z, ohne, spaeter) {
  const d = p.distanceTo(z), r = E.r; if (d < .5) return spaeter ? Promise.resolve(0) : 0; rt ??= new THREE.WebGLRenderTarget(N, N, { samples: 0, generateMipmaps: false }); c ??= new THREE.PerspectiveCamera(10, 1, .05, 3); c.fov = 2 * Math.atan(.13 / d) * 180 / Math.PI; c.near = .04; c.far = d - .2; c.layers.mask = E.cam.layers.mask; c.position.copy(p); c.lookAt(z); c.updateProjectionMatrix(); c.updateMatrixWorld();
  const W = [], aus = o => { if (o?.visible) { o.visible = false; W.push(o); } }; aus(ohne); aus(E.gras); aus(E.sky.rainM); aus(E.sky.spr); aus(E.sky.dome); aus(E.bergM); const sh = r.shadowMap.autoUpdate, ta = r.getRenderTarget(), a = r.getClearAlpha(), bg = E.scene.background; r.getClearColor(CO); r.shadowMap.autoUpdate = false; E.scene.background = null; r.setClearColor(0, 0); r.setRenderTarget(rt); r.clear(); r.render(E.scene, c); const L = spaeter ? r.readRenderTargetPixelsAsync(rt, 0, 0, N, N, new Uint8Array(N * N * 4)) : r.readRenderTargetPixels(rt, 0, 0, N, N, B); r.setRenderTarget(ta); r.setClearColor(CO, a); E.scene.background = bg; r.shadowMap.autoUpdate = sh; for (const o of W) o.visible = true;
  const teil = B => { let n = 0; for (let i = 3; i < B.length; i += 4) if (B[i] > 128) n++; return n / (N * N); }; return spaeter ? L.then(teil, () => 0) : teil(B);
}
/** Kameraplatz rund um den Sprechenden, von dem aus das Gesicht frei ist; null, wenn es keinen gibt */
export function platz(E, z, a, hut, ohne) {
  const P = E.phys, q = new V3(), d = new V3(); for (const r of [1.6, 1.2]) for (const w of [.25, -.25, .5, -.5, .8, -.8, 1.15, -1.15, 1.5, -1.5]) { q.set(z.x + Math.sin(a + w) * r, z.y + (hut ? -.08 : .1), z.z + Math.cos(a + w) * r); d.copy(q).sub(z); const l = d.length(); d.multiplyScalar(1 / l); if (P.ray(z, d, l + .2, true) < l + .15 || verdeckt(E, q, z, ohne) > .12) continue; return [q.x, q.y, q.z]; } return null;
}
