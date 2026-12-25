// Schlafhaltungen (Rücken- und Seitenlage) und Decken, die sich über den Körper legen. Kopf liegt bei -z, Körpermitte im Ursprung.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = (x, y, z, a) => new THREE.Quaternion().setFromAxisAngle(V(x, y, z), a), PI = Math.PI;
/** Bewegungen „schlaf0“ (Rücken) und „schlaf1“ (Seite) aus der Standhaltung ableiten; der Brustkorb hebt und senkt sich */
export function schlafClips(cast, Figure) {
  for (const s of ['m', 'f']) for (const k of [0, 1]) {
    const f = new Figure(cast, { sex: s, outfit: 'peasant' }), B = f.bones, a = f.an.act('idle'); f.an.mx.stopAllAction(); a.reset().play(); a.setEffectiveWeight(1); a.time = 0; f.an.mx.update(0); f.g.updateMatrixWorld(true);
    const up = () => f.g.updateMatrixWorld(true), dreh = (n, q) => { const b = B[n], p = b.parent.getWorldQuaternion(new THREE.Quaternion()); b.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p)); up(); };
    const p = B.pelvis.getWorldPosition(V()), lage = Q(1, 0, 0, -PI / 2), mitte = s === 'f' ? .84 : .86; p.set(p.x, p.z, -(p.y - mitte)); if (k) lage.premultiply(Q(0, 0, 1, -1.36)); p.set(0, k ? .175 : .135, p.z); const pw = B.pelvis.parent; dreh('pelvis', lage); B.pelvis.position.copy(pw.worldToLocal(p)); up();
    const S = (n, x, y, z, hx, hy, hz) => { const [A, C, D] = n[0] === 'b' ? ['thigh_', 'calf_', 'foot_'] : ['upperarm_', 'lowerarm_', 'hand_'], e = n[1]; f.ik(A + e, C + e, D + e, V(x, y, z), V(hx, hy, hz)); up(); };
    if (!k) { S('bl', .12, .1, .78, .5, 1, .1); S('br', -.15, .1, .76, -.7, 1, .1); dreh('foot_l', Q(1, 0, 0, .5)); dreh('foot_r', Q(1, 0, 0, .5)); S('al', .07, .27, -.17, 1, -.2, .3); S('ar', -.05, .255, -.07, -1, -.2, .3); dreh('neck_01', Q(1, 0, 0, .16)); dreh('Head', Q(1, 0, 0, .1).multiply(Q(0, 0, 1, .3))); }
    else { dreh('spine_01', Q(0, 1, 0, -.1)); dreh('spine_02', Q(0, 1, 0, -.12)); S('bl', -.02, .09, .66, 1, 0, -.2); S('br', .1, .17, .56, 1, .1, -.3); S('al', .36, .07, -.62, .3, -.4, 1); S('ar', .3, .1, -.42, .6, .5, 1); dreh('neck_01', Q(0, 0, 1, .06).multiply(Q(0, 1, 0, -.08))); dreh('Head', Q(1, 0, 0, .1).multiply(Q(0, 1, 0, -.12))); }
    const T = [0, 1.7, 2.3, 4.4], tr = []; for (const n in B) if (n !== 'root') { const q = B[n].quaternion.clone(), w = []; for (const t of [0, 1, 1, 0]) { const z = q.clone(); if (t && /spine_0[23]|neck/.test(n)) { const pq = B[n].parent.getWorldQuaternion(new THREE.Quaternion()), ax = k ? Q(0, 1, 0, n === 'neck_01' ? .035 : -.022) : Q(1, 0, 0, n === 'neck_01' ? -.035 : .022); z.premultiply(pq.clone().invert().multiply(ax).multiply(pq)); } w.push(...z.toArray()); } tr.push(new THREE.QuaternionKeyframeTrack(n + '.quaternion', T, w)); }
    const pp = B.pelvis.position.toArray(); tr.push(new THREE.VectorKeyframeTrack('pelvis.position', T, [...pp, ...pp, ...pp, ...pp])); cast.clips[s]['schlaf' + k] = new THREE.AnimationClip('schlaf' + k, 4.4, tr); f.an.mx.stopAllAction();
  }
}
const FARBE = [[.3, .17, .1], [.16, .2, .27], [.27, .27, .15], [.34, .29, .21], [.27, .1, .08]], DECK = new Map();
/** Decke für eine liegende Figur: Höhenfeld über dem Körper, wie ein Tuch gespannt und mit Falten versehen */
export function decke(f, k, farbe) {
  const s = f.sex, key = `${s}${k}${f.meshes[0].map(m => m.geometry.id)}`, NX = 26, NZ = 40, X = .47, Z0 = -.47, Z1 = .97; let H = DECK.get(key);
  if (!H) {
    H = new Float32Array(NX * NZ).fill(.012); const v = V(), alt = []; for (const n in f.bones) alt.push([f.bones[n], f.bones[n].quaternion.clone(), f.bones[n].position.clone()]);
    for (const t of f.an.clips['schlaf' + k].tracks) { const [n, e] = t.name.split('.'); f.bones[n][e].fromArray(t.values, e === 'position' ? 3 : 4); } f.g.updateMatrixWorld(true); const inv = f.g.matrixWorld.clone().invert(); f.skel.update();
    for (const m of f.meshes[0]) { if (!m.isSkinnedMesh || m.material.name === 'pelz') continue; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld).applyMatrix4(inv); if (v.z < Z0 - .02) continue; const x = Math.round((v.x / X / 2 + .5) * (NX - 1)), z = Math.round((v.z - Z0) / (Z1 - Z0) * (NZ - 1)); if (x < 0 || z < 0 || x >= NX || z >= NZ) continue; const j = z * NX + x; if (v.y > H[j] && v.y < .62) H[j] = v.y; } }
    for (const [b, q, p] of alt) { b.quaternion.copy(q); b.position.copy(p); } f.g.updateMatrixWorld(true);
    { const G = H.slice(); for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) for (let c = -1; c < 2; c++) for (let d = -1; d < 2; d++) if (z + c >= 0 && z + c < NZ && x + d >= 0 && x + d < NX) H[z * NX + x] = Math.max(H[z * NX + x], G[(z + c) * NX + x + d] - (c || d ? .012 : 0)); }
    const F = H.slice(), at = (x, z) => H[Math.min(NZ - 1, Math.max(0, z)) * NX + Math.min(NX - 1, Math.max(0, x))]; for (let n = 0; n < 90; n++) for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { const j = z * NX + x; H[j] = Math.max(F[j], (at(x - 1, z) + at(x + 1, z) + at(x, z - 1) + at(x, z + 1)) / 4 - .0035, .012); }
    for (let n = 0; n < 2; n++) { const G = H.slice(); for (let z = 1; z < NZ - 1; z++) for (let x = 1; x < NX - 1; x++) { const j = z * NX + x; H[j] = Math.max(G[j], (G[j - 1] + G[j + 1] + G[j - NX] + G[j + NX] + G[j] * 2) / 6 + .004); } } DECK.set(key, H);
  }
  const gk = key + '|' + farbe; let g = DECK.get(gk); if (!g) {
    const P = [], U = [], C = [], I = [], c = FARBE[farbe % FARBE.length], M = NX + 2; for (let z = 0; z < NZ; z++) for (let i = 0; i < M; i++) { const x = Math.min(NX - 1, Math.max(0, i - 1)), rand = i === 0 || i === M - 1, h = H[z * NX + x], a = x / (NX - 1) * 2 - 1, t = z / (NZ - 1), fa = Math.sin(t * 34 + a * 5 + farbe) * .004 + Math.sin(a * 13 + t * 9) * .005 + Math.sin((a * 1.6 + t * 2.2) * 9 + farbe * 2) * .004, saum = z < 4; P.push(a * X * (rand ? 1.01 : 1) + Math.sin(t * 21 + farbe) * .012 * Math.abs(a) ** 6, rand ? -.02 : h + .024 + fa * (h > .03 ? 1 : .4) + (saum && z ? .012 : z ? 0 : -.012), Z0 + (Z1 - Z0) * t + Math.sin(a * 6 + farbe) * .012); U.push(a * X * 2.4, t * 3.4); const ao = .72 + .28 * Math.min(1, h * 5); C.push(...(saum ? [.74, .68, .55] : c.map((q, n) => q * (z > 35 && z < 38 ? 1.7 : 1))).map(q => q * ao), 1); }
    for (let z = 0; z < NZ - 1; z++) for (let i = 0; i < M - 1; i++) { const j = z * M + i; I.push(j, j + M, j + 1, j + 1, j + M, j + M + 1); } g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeVertexNormals(); DECK.set(gk, g);
  }
  return g;
}
let sack; /** Strohsack auf dem Boden, Oberseite in Liegehöhe */
export function strohsack() { if (!sack) { sack = new THREE.BoxGeometry(.98, .14, 1.98, 8, 1, 14).translate(0, -.065, .04); const p = sack.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (p.getY(i) > -.05) p.setY(i, p.getY(i) - Math.max(0, Math.abs(x) - .36) * .5 + Math.sin(x * 23 + z * 17) * .006); p.setX(i, x + Math.sin(z * 9) * .015); } const n = p.count, c = new Float32Array(n * 4); for (let i = 0; i < n; i++) c.set([.62, .55, .4, 1], i * 4); sack.setAttribute('color', new THREE.BufferAttribute(c, 4)); sack.computeVertexNormals(); } return sack; }
