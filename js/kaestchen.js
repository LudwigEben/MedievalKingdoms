// Pfefferkästchen des Krämers: eine Handbreit hoch, verschnürt, das Siegel auf dem Knoten. Gut drei Pfund schwer
import * as THREE from 'three';
let F; const form = () => F ??= (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#8a6238'; g.fillRect(0, 0, 128, 64); let n = 7; const r = () => (n = n * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(${r() > .4 ? '52,30,12' : '190,146,92'},${.1 + r() * .28})`; g.lineWidth = .6 + r() * 1.4; const y = r() * 64; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + r() * 5 - 2.5, 84, y + r() * 5 - 2.5, 128, y + r() * 4 - 2); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = (o) => new THREE.MeshStandardMaterial({ roughness: .85, ...o });
  return { holz: m({ map: t }), deckel: m({ map: t, color: 0xd9c3a0 }), schnur: m({ color: 0xb49a68, roughness: 1 }), wachs: m({ color: 0x8c1a14, roughness: .42 }), eisen: m({ color: 0x4a4744, roughness: .5, metalness: .7 }) };
})();
/** Nullpunkt: Mitte des Bodens; 26 × 15 × 17 cm */
export function kaestchen() {
  const g = new THREE.Group(), M = form(), t = (geo, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; g.add(q); return q; }, B = (a, b, c) => new THREE.BoxGeometry(a, b, c); t(B(.25, .115, .16), M.holz, 0, .0575); t(B(.262, .03, .172), M.deckel, 0, .13); for (const s of [-1, 1]) { t(B(.012, .118, .164), M.eisen, s * .1, .06); t(B(.0125, .034, .176), M.eisen, s * .1, .13); }
  const h = .1475; t(B(.007, .006, .178), M.schnur, 0, h); t(B(.268, .006, .007), M.schnur, 0, h); for (const s of [-1, 1]) { t(B(.007, h, .005), M.schnur, 0, h / 2, s * .0885); t(B(.005, h, .007), M.schnur, s * .1335, h / 2); } t(new THREE.TorusGeometry(.011, .0035, 6, 12).rotateX(Math.PI / 2), M.schnur, .012, h + .003, .004); const w = t(new THREE.CylinderGeometry(.019, .0215, .007, 18), M.wachs, 0, h + .005); w.scale.z = .92; t(new THREE.TorusGeometry(.0125, .0016, 5, 20).rotateX(Math.PI / 2), M.wachs, 0, h + .009); return g;
}
