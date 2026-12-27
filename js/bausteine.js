// Bausteine für Geschichten: Bühne je Auftrag, Seil als Ziel, Fährte, Beschatten, Geleitzug, Verfolgung zu Pferd
import * as THREE from 'three';
import { clamp, damp, dampA, dist2, lerp, rng, smooth, wrapA } from './util.js'; import { WATER } from './layout.js'; import { riverD } from './terrain.js'; import { M4 } from './build.js';
const V3 = THREE.Vector3, R = Math.random;
/** Lagerfeuer am Boden: Steinring, Aschefleck, angelehnte Scheite; eine Form für alle Feuer der Geschichten */
let lfG, lfM; function lagerfeuer(f = 1) {
  if (!lfG) {
    const q = rng(77), T = [], farb = (g, c, t = .12) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = 1 + (q() - .5) * t * 2; for (let i = 0; i < n; i++) { const kohle = g.kohle ? smooth(.12, .42, g.attributes.position.getY(i)) : 0; for (let j = 0; j < 3; j++) a[i * 3 + j] = lerp(c[j] * k * (1 + (q() - .5) * t), .018, kohle); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); T.push(g.index ? g.toNonIndexed() : g); };
    const asche = new THREE.CircleGeometry(.62, 22).rotateX(-Math.PI / 2); asche.translate(0, .035, 0); farb(asche, [.03, .027, .025], .6);
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + (q() - .5) * .2, r = .1 + q() * .055, g = new THREE.SphereGeometry(r, 11, 8), P = g.attributes.position; for (let j = 0; j < P.count; j++) { const n = 1 + Math.sin(P.getX(j) * 41 + i) * Math.cos(P.getZ(j) * 37 + i * 2) * .13; P.setXYZ(j, P.getX(j) * n * 1.15, P.getY(j) * n * .72, P.getZ(j) * n); } g.rotateY(q() * 6); g.translate(Math.sin(a) * .66, .045, Math.cos(a) * .66); g.computeVertexNormals(); const h = .1 + q() * .06; farb(g, [h, h * .95, h * .86], .2); }
    for (let i = 0; i < 7; i++) { const a = i * .9 + q() * .3, l = .6 + q() * .16, g = new THREE.CylinderGeometry(.034 + q() * .014, .05 + q() * .014, l, 7, 5); g.translate(0, l / 2, 0); g.rotateX(-.82 - q() * .16); g.rotateY(a); g.translate(Math.sin(a) * .47, .02, Math.cos(a) * .47); g.kohle = 1; farb(g, [.15, .095, .055], .22); }
    for (let i = 0; i < 3; i++) { const g = new THREE.CylinderGeometry(.05, .058, .74, 7, 1); g.rotateZ(Math.PI / 2); g.rotateY(i * 1.1 + .3); g.translate(0, .07 + i * .035, 0); g.kohle = 1; farb(g, [.03, .025, .022], .4); }
    let n = 0; for (const g of T) n += g.attributes.position.count; lfG = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(n * 3); let o = 0; for (const g of T) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } lfG.setAttribute(k, new THREE.BufferAttribute(a, 3)); } for (const g of T) g.dispose(); lfM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
  }
  const m = new THREE.Mesh(lfG, lfM); m.castShadow = m.receiveShadow = true; m.scale.setScalar(clamp(.62 + f * .3, .7, 1.15)); m.rotation.y = f * 7; return m;
}
/** Bühne: sammelt alles, was ein Auftrag in die Welt stellt, und räumt es wieder ab */
export class Buehne {
  constructor(G) { this.G = G; this.K = G.regie; this.leerstand(); }
  leerstand() { this.fig = []; this.exs = []; this.feu = []; this.hel = []; this.fo = []; this.obj = []; this.zie = []; this.abl = []; this.uhr = 0; }
  h(x, z, y = 0) { return this.G.E.terrain.height(x, z) + y; }
  d(x, z) { const p = this.G.pl.p; x = x.p ?? x; return dist2(x.x ?? x, x.z ?? z, p.x, p.z); }
  stat(...a) { const s = this.K.statist(...a); this.fig.push(s); return s; }
  ex(x, z, label, f, o = {}) { const e = { x, z, y: o.y ?? this.h(x, z), r: 2, label, f, ...o }; this.exs.push(e); this.G.extra.push(e); return e; }
  exweg(e) { this.exs = this.exs.filter(x => x !== e); this.G.extra = this.G.extra.filter(x => x !== e); }
  licht(x, z, y = 1, o) { const l = this.K.feuer(x, o?.abs ? y : this.h(x, z, y), z, o); this.feu.push(l); if (!o?.abs && !o?.kahl && y <= .3 && (o?.flame ?? 1) >= .4) { l.holz = this.mesh(lagerfeuer(o.flame ?? 1)); l.holz.position.set(x, this.h(x, z), z); l.y = this.h(x, z) + .16; } return l; }
  lichtweg(l) { this.K.loesch(l); if (l.holz) this.meshweg(l.holz); this.feu = this.feu.filter(q => q !== l); }
  helfer(spec, x, z, o) { const h = this.K.helfer(spec, x, z, o); this.hel.push(h); return h; }
  /** Gegner außerhalb der Gruppen; o: runde, wach, ry, look */
  feind(kind, x, z, o = {}) { const G = this.G, f = new G.foeKlasse(G, kind, x, z, { grp: o.grp || this.id, idx: this.fo.length, ry: o.ry, look: o.look, y: o.y }); f.frei = 1; Object.assign(f, o); f.f0 = [x, z]; G.foes.push(f); this.fo.push(f); return f; }
  get lebend() { return this.fo.filter(f => !f.dead); }
  mesh(m) { this.G.E.scene.add(m); this.obj.push(m); return m; }
  meshweg(m) { this.G.E.scene.remove(m); this.obj = this.obj.filter(o => o !== m); }
  /** Einzelnes Bauteil für die Dauer des Auftrags */
  prop(n, x, z, ry = 0, s = 1, y = 0) { const g = new THREE.Group(); for (const m of karrenteil(this.G, n, s)) { m.matrixAutoUpdate = true; g.add(m); } g.position.set(x, this.h(x, z, y), z); g.rotation.y = ry; return this.mesh(g); }
  /** Pfahl mit Fackel und Licht, y: Standhöhe */
  pfahl(x, z, y = this.h(x, z), o = {}) { const m = new THREE.Mesh(Buehne.pg ??= new THREE.CylinderGeometry(.035, .05, 1.7, 7), Buehne.pm ??= new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 1 })); m.position.set(x, y + .6, z); m.castShadow = true; this.mesh(m); this.prop('Torch_Metal', x, z, 0, 1, y - this.h(x, z) + 1.25); return this.licht(x, z, y + 2.05, { abs: 1, flame: .42, int: 17, range: 15, ...o }); }
  ziel(z) { (this.G.ziele ??= []).push(z); this.zie.push(z); return z; }
  ablauf(a) { this.abl.push(a); return a; }
  /** Beschriftung an einer Figur zum Ansprechen */
  rede(s, label, f, o = {}) { const e = { get x() { return s.p.x; }, get z() { return s.p.z; }, get y() { return s.p.y; }, r: 2.6, label, f, pr: .9, ...o }; this.exs.push(e); this.G.extra.push(e); return e; }
  /** Gespräch mit einer Bühnenfigur: K = { knoten: { t, o:[{l, to, if, do}] } } */
  sprich(s, K, start = 'a', ende) {
    const G = this.G; G.talkTo = s; G.I.reset(); G.I.enabled = false; G.pl.speed = 0; if (!G.pl.mount && !G.wohn.sitzt) { G.pl.f.an.base('idle', .2); G.pl.ry = Math.atan2(s.p.x - G.pl.p.x, s.p.z - G.pl.p.z); }
    const zeig = id => { const N = K[id], t = typeof N.t === 'function' ? N.t(G) : N.t; N.an?.(G); if (G.talkTo !== s) return; G.talkT = Math.min(7, .4 + t.length * .042); const W = N.o.filter(o => !o.if || o.if(G)); if (!(G.S.gehoert ??= {})[this.id + '/' + id]) { G.S.gehoert[this.id + '/' + id] = 1; G.kn.ueben('rede', 5, 'rede', 18); } G.ui.dialog({ n: s.n, D: s.D || { r: '' } }, N.luegt && G.kn.kniff('rede') ? t + ' (Etwas an dieser Antwort stimmt nicht.)' : t, W, o => { o.do?.(G); if (o.to) zeig(o.to); else { G.talkEnd(); ende?.(); o.dann?.(G); } }); }; zeig(start);
  }
  fort() { const G = this.G; for (const s of this.fig) s.weg(); G.extra = G.extra.filter(e => !this.exs.includes(e)); for (const l of this.feu) this.K.loesch(l); for (const h of this.hel) h.weggehen(); for (const f of this.fo) { f.free?.(); if (!f.gone) f.remove(); } G.foes = G.foes.filter(f => !this.fo.includes(f)); for (const m of this.obj) { G.E.scene.remove(m); } if (G.ziele) { G.ziele = G.ziele.filter(z => !this.zie.includes(z)); if (!G.ziele.length) G.ziele = null; } for (const a of this.abl) a.abbruch?.(); this.leerstand(); }
}
/** Gespanntes Seil zwischen zwei Punkten; ein Pfeil durchtrennt es */
export class Seil {
  constructor(B, a, b, o = {}) { this.B = B; this.a = a; this.b = b; this.o = o; const m = this.m = new THREE.Mesh(new THREE.CylinderGeometry(o.dick || .028, o.dick || .028, 1, 7), new THREE.MeshStandardMaterial({ color: o.farbe || 0x8a744c, roughness: 1, emissive: o.farbe || 0, emissiveIntensity: .12 })); m.castShadow = true; B.mesh(m); this.setze(); const n = o.n || 5; for (let i = 0; i < n; i++) { const z = { kugel: o.r || .17, p: new V3(), beast: true, get dead() { return this.weg; }, hurt: () => { this.reiss(); return 'weg'; } }; z.i = (i + .5) / n; B.ziel(z); (this.Z ??= []).push(z); } this.setze(); }
  setze() { const d = new V3().subVectors(this.b, this.a), l = d.length(); this.m.position.copy(this.a).addScaledVector(d, .5); this.m.scale.set(1, l, 1); this.m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); for (const z of this.Z || []) z.p.copy(this.a).addScaledVector(d, l * z.i); }
  reiss() { if (this.ab) return; this.ab = 1; for (const z of this.Z) z.weg = 1; this.m.visible = false; const G = this.B.G; G.A.play('swing', { v: .8, rate: .6 }); G.E.fx.burst(this.b.x, this.b.y, this.b.z, 'staub'); this.o.f?.(); }
}
// ---------- Fährte
const bild = (() => { const C = {}; return art => C[art] ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#000'; const e = (x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); }; if (art === 'schale') { e(24, 30, 8, 19, .16); e(40, 30, 8, 19, -.16); e(23, 56, 3, 4); e(41, 56, 3, 4); } else if (art === 'pfote') { e(32, 40, 11, 9); e(17, 25, 5, 7); e(27, 16, 5, 7); e(38, 16, 5, 7); e(47, 25, 5, 7); } else if (art === 'barfuss') { e(31, 51, 7, 8); e(36, 38, 5, 13); e(32, 25, 10, 8); for (const [x, y, r] of [[23, 11, 4], [29.5, 9.5, 2.7], [34.5, 11, 2.5], [38.6, 13.6, 2.4], [42, 17, 2.2]]) e(x, y, r, r * 1.15); } else if (art === 'baer') { e(32, 27, 14, 9); e(32, 43, 10, 14); for (const [x, y] of [[17, 15], [24, 10.5], [32, 9], [40, 10.5], [47, 15]]) e(x, y, 3.2, 4.6); } else if (art === 'kamel') { /* zwei Zehen, vorn gespreizt, mit kurzen Nägeln; hinten ein gemeinsames Polster ohne Rand */ g.filter = 'blur(1.6px)'; e(22.5, 29, 10.5, 19, .13); e(41.5, 29, 10.5, 19, -.13); e(32, 45, 17, 11); g.filter = 'blur(.7px)'; e(23, 7.5, 3, 3.6, .1); e(41, 7.5, 3, 3.6, -.1); g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(1.4px)'; e(32, 17, 1.6, 15); g.filter = 'none'; g.globalCompositeOperation = 'source-over'; } else if (art === 'rinne') { g.filter = 'blur(2px)'; g.fillRect(27, 0, 9, 64); g.globalAlpha = .4; g.fillRect(20, 0, 4, 64); g.fillRect(41, 0, 3, 64); } else if (art === 'delle') { g.save(); g.translate(32, 32); g.scale(1, 1.2); const q = g.createRadialGradient(0, 0, 2, 0, 0, 26); q.addColorStop(0, 'rgba(0,0,0,.95)'); q.addColorStop(.6, 'rgba(0,0,0,.7)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-32, -27, 64, 54); g.restore(); } else { e(32, 20, 10, 15); e(32, 50, 8, 9); g.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[27, 13], [37, 13], [32, 20], [27, 27], [37, 27], [32, 49]]) e(x, y, 1.7, 1.7); g.globalCompositeOperation = 'source-over'; } const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; })(); })();
/** Abdrücke entlang eines Streckenzugs; art: schale, pfote, schuh */
export class Faehrte {
  constructor(B, pts, art = 'schale', o = {}) {
    this.B = B; const G = B.G, T = G.E.terrain, schritt = o.schritt || (art === 'schuh' || art === 'baer' ? .62 : art === 'rinne' ? .3 : .5), L = []; let seite = 1; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = dist2(ax, az, bx, bz), n = Math.max(1, Math.floor(l / schritt)), w = Math.atan2(bx - ax, bz - az); for (let k = 0; k < n; k++) { const u = k / n, s = Math.sin((i * 13 + u * 7)) * .35; seite = -seite; if (o.luecke && Math.sin(i * 7.3 + k * .31) > .72) continue; L.push([lerp(ax, bx, u) + Math.cos(w) * (seite * (o.spur ?? .11) + s * (o.wackel ?? 1)), lerp(az, bz, u) - Math.sin(w) * (seite * (o.spur ?? .11) + s * (o.wackel ?? 1)), w + (R() - .5) * (art === 'rinne' ? 0 : .25)]); } }
    const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const M = this.mat = new THREE.MeshBasicMaterial({ map: bild(art), color: o.farbe || 0x1a120a, transparent: true, opacity: o.stark || .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: true }); const m = this.m = new THREE.InstancedMesh(g, M, L.length), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), n = new V3(), Y = new V3(0, 1, 0), s = o.gross || (art === 'schuh' ? .3 : art === 'baer' ? .3 : .17), MM = new THREE.Matrix4(); L.forEach(([x, z, w], i) => { const e = .3, y = T.height(x, z); n.set(T.height(x - e, z) - T.height(x + e, z), 2 * e, T.height(x, z - e) - T.height(x, z + e)).normalize(); q.setFromUnitVectors(Y, n).multiply(q2.setFromAxisAngle(Y, w + Math.PI)); m.setMatrixAt(i, MM.compose(new V3(x, y + .03, z), q, new V3(s, 1, s))); }); m.frustumCulled = false; m.renderOrder = 1; B.mesh(m); this.L = L;
    if (!o.gras) { let vor = null; for (const [x, z] of L) if (!vor || dist2(x, z, ...vor) > 1.1) { T.clearGrass?.(x, z, .55); vor = [x, z]; } if (T.HT) T.HT.needsUpdate = true; }
  }
}
// ---------- Beschatten
/** ziel: Statist; weg: [[x, z, halt?, blick?]…]; meldet entdeckt(), verloren(), da() */
export class Beschatten {
  constructor(B, s, weg, o) { this.B = B; this.G = B.G; this.s = s; this.w = weg; this.o = o; this.i = 0; this.h = 0; this.arg = 0; this.t = 0; this.fern = 0; this.nx = 3; B.ablauf(this); }
  update(dt) {
    const G = this.G, s = this.s, p = G.pl.p; if (this.aus) return; this.t += dt; const W = this.w[this.i]; if (!W) { this.fertig('da'); return; } const d = s.p.distanceTo(p);
    if (this.h > 0) { this.h -= dt; if (W[3] !== undefined) s.ry = dampA(s.ry, W[3], 4, dt); if (this.h <= 0) { this.i++; s.ziel = null; } } else if (this.um > 0) { this.um -= dt; s.ry = dampA(s.ry, this.umr, 5, dt); if (this.um <= 0) { s.haltung = 'idle'; } } else { if (!s.ziel) s.geh(W[0], W[1], this.o.v || 1.35, () => { this.h = W[2] || .05; }); if ((this.nx -= dt) < 0 && !W[2]) { this.nx = 5 + R() * 5; s.steh('idle'); this.um = 2.1; this.umr = s.ry + Math.PI * (R() < .5 ? .85 : -.85); if (d < 26) { G.ui.zeichen(s, '?'); G.A.play('stones', { v: .3, x: s.p.x, z: s.p.z }); } } }
    const w = Math.abs(wrapA(Math.atan2(p.x - s.p.x, p.z - s.p.z) - s.ry)), sicht = w < 1 && d < 30 && G.E.phys.sees({ x: s.p.x, y: s.p.y + 1.6, z: s.p.z }, { x: p.x, y: p.y + 1.2, z: p.z }), sp = G.pl.speed, gut = G.kn.r('heimlich') * .05; let zu = -.12; if (d < 4.5) zu = .6; else if (sicht) zu = (d < 9 ? 1.1 : d < 17 ? .5 : .16) * (sp > 3 ? 2 : sp > .3 ? 1.15 : .4) * (G.heim.an ? 1.25 : 1) * (1 - gut); else if (d < 8 && sp > 3) zu = .45; this.arg = clamp(this.arg + zu * dt);
    this.fern = d > (this.o.weit || 46) ? this.fern + dt : 0; G.ui.lage(this.arg > .55 ? 'Er wird misstrauisch' : d > 34 ? 'Ihr verliert ihn' : sicht ? 'Stillstehen!' : 'Unauffällig folgen', this.arg, d > 34 ? `${Math.round(d)} m Abstand` : `${Math.round(d)} m`); if (this.arg >= 1) this.fertig('entdeckt'); else if (this.fern > 7) this.fertig('verloren');
  }
  fertig(k) { this.aus = 1; this.G.ui.lage(null); this.G.kn.ueben('heimlich', k === 'da' ? 40 : 10, 'beschatten', 80); this.o[k]?.(); }
  abbruch() { if (!this.aus) this.G.ui.lage(null); this.aus = 1; }
}
// ---------- Wagen mit Pferd und Kutscher
const TEILE = {}; export const karrenteil = (G, n, s) => { const W = G.E.world; W.B.part(n, M4(0, 0, 0, 0, s), { set: 'karren' }); return W.B.finish(new THREE.Group(), 'karren'); };
export class Wagen {
  constructor(B, x, z, ry, o = {}) { this.B = B; const G = this.G = B.G; this.g = new THREE.Group(); this.p = new V3(x, B.h(x, z), z); this.ry = ry; for (const m of karrenteil(G, 'Prop_Wagon', 1)) { m.matrixAutoUpdate = true; this.g.add(m); } const b = G.E.world.bbox('Prop_Wagon'); this.lx = b[3] - b[0] > b[5] - b[2]; this.in = new THREE.Group(); this.in.add(...this.g.children.splice(0)); if (this.lx) this.in.rotation.y = Math.PI / 2; this.g.add(this.in); this.len = Math.max(b[3] - b[0], b[5] - b[2]); for (const [n, px, py, pz, r, s = 1] of o.last || []) for (const m of karrenteil(G, n, s)) { m.matrixAutoUpdate = true; m.position.set(px, py, pz); m.rotation.y = r; this.g.add(m); } B.mesh(this.g); this.ross = B.stat('horse', x, z, ry, { tint: o.tint || 0x8a6a4a }); this.ross.r = .3; this.v = 0; this.weg = o.weg || []; this.i = 0; this.halt = true; this.tempo = o.tempo || 1.9; this.setze(); }
  /** Wagen folgt dem Zugpferd an einer Deichsel */
  setze() { const q = this.ross, L = this.len * .5 + 1.5, dx = q.p.x - this.p.x, dz = q.p.z - this.p.z, d = Math.hypot(dx, dz) || 1; if (d > L || d < L * .6) { this.p.x = q.p.x - (d < .3 ? Math.sin(q.ry) : dx / d) * L; this.p.z = q.p.z - (d < .3 ? Math.cos(q.ry) : dz / d) * L; } this.ry = Math.atan2(q.p.x - this.p.x, q.p.z - this.p.z); const T = this.G.E.phys, s = Math.sin(this.ry), c = Math.cos(this.ry), y = T.ground(this.p.x, this.p.z, q.p.y + 1), yv = T.ground(this.p.x + s, this.p.z + c, q.p.y + 1), yh = T.ground(this.p.x - s, this.p.z - c, q.p.y + 1); this.p.y = damp(this.p.y || y, y, 12, .033); this.g.position.copy(this.p); this.g.rotation.set(-Math.atan2(yv - yh, 2), this.ry, 0, 'YXZ'); }
  update(dt) { const q = this.ross, W = this.weg[this.i]; if (!this.halt && W) { if (dist2(q.p.x, q.p.z, W[0], W[1]) < 1.6) { this.i++; if (this.i >= this.weg.length) { this.halt = true; q.steh('idle'); this.da?.(); } } else q.geh(W[0], W[1], this.tempo); } else if (q.ziel && this.halt) q.steh('idle'); this.setze(); if (q.v0 > .4 && (this.kt = (this.kt || 0) - dt) < 0) { this.kt = .55; this.G.A.play('latch', { v: .12, rate: .7 + R() * .2, x: this.p.x, z: this.p.z }); } }
  /** Sitzplatz auf dem Bock */
  sitz(s) { const a = this.ry; s.p.set(this.p.x + Math.sin(a) * this.len * .14, this.p.y + .62, this.p.z + Math.cos(a) * this.len * .14); s.ry = a; s.sync(); }
}
// ---------- Verfolgung zu Pferd
/** Flüchtender Reiter entlang einer Bahn; nah(k) meldet Annäherung 0–1, gefasst(), entkommen() */
export class Reiterjagd {
  constructor(B, ross, bahn, o) { this.B = B; this.G = B.G; this.h = ross; this.bahn = bahn; this.o = o; this.i = 0; this.greif = 0; this.t = 0; this.weit = 0; B.ablauf(this); }
  get lang() { return true; }
  update(dt) {
    if (this.aus) return; const G = this.G, h = this.h, p = G.pl.p, d = h.p.distanceTo(p); this.t += dt; const W = this.bahn[this.i]; if (!W) return this.fertig('entkommen'); if (dist2(h.p.x, h.p.z, W[0], W[1]) < 3.4) this.i++; else { const zug = this.o.v || 9, v = this.t < 1.5 ? 6 : clamp(zug + (d > 26 ? -2.4 : d > 14 ? -.9 : d < 6 ? .9 : 0) - this.t * .018 - (this.lahm || 0), 5, 13); h.geh(W[0], W[1], v); }
    if (this.fe && dist2(this.fe[0], this.fe[1], h.p.x, h.p.z) < .25) { if ((this.ft += dt) > 1) { h.place(W[0], W[1], h.ry); this.ft = 0; } } else { this.fe = [h.p.x, h.p.z]; this.ft = 0; }
    this.greif = clamp(this.greif + (d < 5.2 ? dt * .42 : -dt * .12)); this.weit = d > 62 ? this.weit + dt : 0; G.ui.lage(d < 5.2 ? 'Dranbleiben!' : 'Holt den Reiter ein', this.greif, `${Math.round(d)} m`); if (d < 9 && (this.at = (this.at || 0) - dt) < 0) { this.at = 1.4; G.A.play('herz', { v: .5 }); } if (this.greif >= 1) this.fertig('gefasst'); else if (this.weit > 6) this.fertig('entkommen');
  }
  fertig(k) { this.aus = 1; this.G.ui.lage(null); if (k === 'gefasst') { this.h.steh('idle'); this.G.kn.ueben('reiten', 40, 'jagd', 80); } this.o[k]?.(); }
  abbruch() { if (!this.aus) this.G.ui.lage(null); this.aus = 1; }
}
/** Einfaches Reittier für eine Szene, falls die Figur kein eigenes Pferd hat */
export const leihpferd = (G, x, z, ry) => { const h = G.ross; h.place(x, z, ry); h.home.copy(h.p); h.v0 = 0; return h; };
