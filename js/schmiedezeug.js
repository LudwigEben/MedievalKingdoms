// Werkzeug aus der Schmiede: kleiner und großer Hammer, Zange, Abschrot
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI;
let stoffe; const S_ = () => stoffe ??= { eisen: new THREE.MeshStandardMaterial({ color: 0x4c4a4a, roughness: .52, metalness: .7 }), blank: new THREE.MeshStandardMaterial({ color: 0x8d8b88, roughness: .32, metalness: .85 }), esche: new THREE.MeshStandardMaterial({ color: 0x9c7a4c, roughness: .8 }), dunkel: new THREE.MeshStandardMaterial({ color: 0x5a3f26, roughness: .7 }) };
const teil = (g, geo, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; g.add(q); return q; };
/** Hammer: Stiel entlang −y vom Kopf weg, Kopf quer (z). Nullpunkt: Mitte des Kopfes. Bahn zeigt nach +z */
export function hammerM(gross) {
  const g = new THREE.Group(), s = S_(), l = gross ? .84 : .33, k = gross ? 1 : .56, b = .058 * k, h = .15 * k; const q = new THREE.CylinderGeometry(gross ? .0165 : .0125, gross ? .0185 : .0155, l, 10); teil(g, q, gross ? s.esche : s.dunkel, 0, -l / 2 + .02 * k, 0).scale.z = 1.3;
  teil(g, new THREE.BoxGeometry(b, b, h * .52), s.eisen); for (const v of [1, -1]) { const c = teil(g, new THREE.CylinderGeometry(b * .56, b * .7, h * .24, 8).rotateX(PI / 2 * v), s.eisen, 0, 0, v * h * .37); c.rotation.z = PI / 8; teil(g, new THREE.CylinderGeometry(b * .53, b * .56, .004, 8).rotateX(PI / 2 * v), s.blank, 0, 0, v * h * .495).rotation.z = PI / 8; } teil(g, new THREE.BoxGeometry(b * .5, .006, b * .22), s.blank, 0, b * .5 + .002, 0); g.userData = { l, h: h / 2 }; return g;
}
/** Zange: Maul im Nullpunkt, Schenkel nach +x; der Griffpunkt liegt bei x = .4 */
export function zangeM() { const g = new THREE.Group(), s = S_(); for (const v of [1, -1]) { const c = new THREE.CatmullRomCurve3([V(-.05, 0, v * .012), V(-.01, 0, v * .02), V(.05, 0, v * .012), V(.085, 0, 0), V(.16, 0, -v * .012), V(.3, 0, -v * .017), V(.46, 0, -v * .02)]); teil(g, new THREE.TubeGeometry(c, 20, .0062, 6), s.eisen); } teil(g, new THREE.CylinderGeometry(.011, .011, .02, 10), s.blank, .085, 0, 0); return g; }
/** Abschrot: der Keil, der im Amboss steckt und das Eisen von unten spaltet */
export function abschrotM() { const g = new THREE.Group(), s = S_(), k = new THREE.CylinderGeometry(.002, .021, .05, 4, 1).rotateY(PI / 4).scale(1, 1, 1.5); teil(g, k, s.eisen, 0, .025, 0); return g; }
