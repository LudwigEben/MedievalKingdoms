// Abgebrannte Häuser: verkohlte Mauern und Balken, Asche, Rauch, später der Wiederaufbau. Zustand in S.brand
import * as THREE from 'three';
import { boxG, latheG, wallG } from './build.js'; import { rng, clamp, dist2 } from './util.js';
import { felder, grosse } from './feuerlegen.js';
const PI = Math.PI, KOHLE = [.1, .092, .088], TAG = 1440;
export const BAU = 5, FERTIG = 12; // Spieltage bis zum neuen Balkengerüst und bis zum fertigen Haus
export class Ruinen {
  constructor(G) { this.G = G; this.L = {}; }
  get S() { return (this.G.S.brand ??= {}); }
  start() { for (const id in this.L) this.ab(id); for (const id in this.S) this.zeig(id); this.grosse(); }
  /** Großbauten bekommen Rußfelder und Rauch statt eines eigenen Ruinenmodells */
  grosse() { const n = felder(this.G); if (n) this.G.E.world.mats.brand(1); this.gr = n; }
  steht(id) { return !this.S[id]; }
  /** Haus gilt ab sofort als abgebrannt. grad 1 = Dach verloren, 2 = Grundmauern */
  brenn(id, grad = 2) { if (!this.G.glut.haus(id)) return; const o = this.S[id]; if (o && !this.neu(o)) { o.grad = Math.max(o.grad, grad); } else this.S[id] = { tag: this.G.E.sky.day, sec: this.G.S.sec, grad }; if (!this.G.leiseLaden) this.zeig(id); }
  alter(o) { return this.G.E.sky.day - o.tag; }
  neu(o) { return this.alter(o) >= FERTIG; }
  stufe(o) { const a = this.alter(o); return a >= FERTIG ? 'neu' : a >= BAU ? 'bau' : 'asche'; }
  ab(id) { const r = this.L[id]; if (!r) return; const W = this.G.E.world, P = W.ph; this.G.E.scene.remove(r.g); for (const m of r.g.children) { m.geometry.dispose(); } for (const s of r.sol) s.on = false; for (const l of r.l) this.G.regie.loesch(l); for (const m of r.ms) { const i = W.meshes.indexOf(m); if (i >= 0) W.meshes.splice(i, 1); } delete this.L[id]; W.zeige(id, true); }
  zeig(id) {
    const o = this.S[id], W = this.G.E.world, h = W.haeuser[id]; if (!h) return; const st = this.stufe(o); if (this.L[id]?.st === st && this.L[id].grad === o.grad) return; this.ab(id); if (st === 'neu') return; W.zeige(id, false);
    const g = new THREE.Group(), P = W.ph, a = P.all.length, set = 'r_' + id; g.name = set; this.baue(h, o, st, set); this.G.E.terrain.clearGrass(h.F.x, h.F.z, Math.hypot(h.w, h.d) / 2 + 2.5); this.G.E.terrain.HT.needsUpdate = true; const ms = W.B.finish(g, set); for (const m of ms) W.meshes.push(m); g.add(this.russ(h, st)); this.G.E.scene.add(g); this.L[id] = { g, ms, sol: P.all.slice(a), l: [], st, grad: o.grad, h };
  }
  baue(h, o, st, set) {
    const W = this.G.E.world, B = W.B, F = h.F, R = rng(h.id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)), { w, d } = h, stein = h.st[0] === 'stone', ein = o.grad < 2;
    const russ = y0 => v => { const y = v.y - F.y, k = clamp(.62 - y / y0 * .5, .1, 1) * (.8 + .2 * Math.sin(v.x * 5.1 + v.z * 3.7)); return [k * .72, k * .68, k * .64]; };
    for (const [sd, L, ry, ox, oz] of [['f', w, 0, 0, d / 2], ['b', w, PI, 0, -d / 2], ['r', d, PI / 2, w / 2, 0], ['l', d, -PI / 2, -w / 2, 0]]) {
      const top = ein ? 3 : stein ? 1.9 : .95, tx = sd === h.tor.side ? -L / 2 + 1 + h.tor.at * 2 : null, pts = [], n = Math.round(L / .4), H = []; for (let i = 0; i <= n; i++) { const u = -L / 2 + L * i / n, eck = Math.min(1, Math.min(u + L / 2, L / 2 - u) / 1.1); let y = top * (1 - eck * .4 * (1 - (ein ? .6 : 0))) + (R() - .5) * (ein ? .5 : .75) * (stein ? 1 : .5); y = Math.max(.25, Math.min(3.3, y)); H.push(y); if (i) pts.push([u - L / n * .45, H[i - 1]]); pts.push([u, y]); }
      const holes = []; if (tx !== null) { for (const p of pts) if (Math.abs(p[0] - tx) < .72) p[1] = .04; } const um = [[-L / 2, -.4], ...pts.slice().reverse().reverse(), [L / 2, -.4]]; const g = wallG(um.reverse(), holes, stein ? .42 : .34); B.add(g, 'stone', F.m(ox, 0, oz, ry), { set, tint: russ(top + .5) });
      const c = Math.cos(ry), s = Math.sin(ry); const seg = (a, b) => b - a > .2 && W.solid(F, ox + (a + b) / 2 * c, oz - (a + b) / 2 * s, (b - a) / 2, .24, -1, top * .8, ry); if (tx === null) seg(-L / 2, L / 2); else { seg(-L / 2, tx - .7); seg(tx + .7, L / 2); }
      for (let i = 0; i <= L / 2; i++) { const u = -L / 2 + i * 2; if (R() < (ein ? .15 : .3) && i && i < L / 2) continue; const y = st === 'bau' ? h.H : (ein ? 3.1 : i === 0 ? 3.4 + R() * 1.4 : 1.3 + R() * 1.9); if (st === 'asche') B.add(boxG(.2 + R() * .05, y, .2, .6), 'beam', F.m(ox + u * c * .985, 0, oz - u * s * .985, ry + R() * .2, 1, (R() - .5) * .12, (R() - .5) * .12), { set, tint: KOHLE }); }
    }
    if (st === 'bau') return this.geruest(h, set, B, R);
    // Aschehaufen und eingestürztes Dach
    const dom = new THREE.SphereGeometry(1, 26, 9, 0, PI * 2, 0, PI / 2), q = dom.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), k = 1 + Math.sin(x * 9 + z * 4) * .12 + Math.sin(z * 11 - x * 3) * .1; q.setXYZ(i, x * (w / 2 - .25), q.getY(i) * .5 * k - .06, z * (d / 2 - .25)); } dom.computeVertexNormals(); B.add(dom, 'erde', F.m(0, 0, 0), { set, tint: v => { const k = .22 + .5 * Math.max(0, Math.sin(v.x * 3.1) * Math.sin(v.z * 2.7)); return [k, k * .98, k * .95]; } });
    for (let i = 0; i < 15 + w * d * .28; i++) { const l = 1.3 + R() * 2.6; B.add(boxG(.13 + R() * .1, l, .13 + R() * .08, .6, false), 'beam', F.m((R() - .5) * (w - 1.4), .22 + R() * .5, (R() - .5) * (d - 1.4), R() * 6.28, 1, PI / 2 - .5 + R() * .75, R() * .4), { set, tint: R() < .15 ? [.3, .27, .25] : KOHLE }); }
    for (let i = 0; i < 26 + w * d * .5; i++) { const t = .16 + R() * .22; B.add(boxG(.3 + R() * .5, .05, .25 + R() * .35, .8, false), 'v_tiles', F.m((R() - .5) * (w + .6), .15 + R() * .55, (R() - .5) * (d + .6), R() * 6, 1, (R() - .5) * 1.3, (R() - .5) * 1.3), { set, tint: [t * 1.25, t, t] }); }
    for (let i = 0; i < (ein ? 6 : 4); i++) { const s = i % 2 ? 1 : -1, z = -d / 2 + .8 + (d - 1.6) * R(), l = Math.hypot(w * .55, 2.9); B.add(boxG(.17, l, .17, .6, false), 'beam', F.m(-s * w * .12, .3, z, 0, 1, (R() - .5) * .2, -s * (.92 + R() * .2)), { set, tint: KOHLE }); }
    if (ein) for (let i = 0; i < 3; i++) B.add(boxG(.2, w + .3, .2, .6, false), 'beam', F.m(w / 2 + .1, 3, -d / 2 + 1 + i * (d - 2) / 2, 0, 1, 0, PI / 2 + (R() - .5) * .1), { set, tint: KOHLE });
    W.solid(F, 0, -d * .12, w * .2, d * .22, -1, .75); if (h.kamin) { B.add(boxG(1.5, .55, 1, .5), 'stone', F.m(w * .24, 0, -d * .22, .1), { set, tint: russ(1.2) }); W.solid(F, w * .24, -d * .22, .8, .55, -1, .6); }
  }
  /** Neues Fachwerk auf den alten Grundmauern */
  geruest(h, set, B, R) {
    const F = h.F, { w, d, H } = h, T = [1.25, 1.08, .82], bal = (x0, y0, z0, x1, y1, z1, s = .19) => { const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), l = a.distanceTo(b), m = new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize()), new THREE.Vector3(1, 1, 1)); B.add(boxG(s, l, s, .6, false), 'plank', F.M.clone().multiply(m), { set, tint: T }); };
    const X = w / 2, Z = d / 2; for (let f = 3; f <= H; f += 3) { for (const s of [-1, 1]) { bal(s * X, f, -Z, s * X, f, Z); bal(-X, f, s * Z, X, f, s * Z); for (let i = 0; i <= d / 2; i++) bal(s * X, f - 3, -Z + i * 2, s * X, f, -Z + i * 2); for (let i = 1; i < w / 2; i++) bal(-X + i * 2, f - 3, s * Z, -X + i * 2, f, s * Z); bal(s * X, f - 3, -Z + .1, s * X, f, -Z + 1.9, .14); bal(s * X, f - 3, Z - .1, s * X, f, Z - 1.9, .14); } for (let i = 1; i < d / 2; i++) bal(-X, f, -Z + i * 2, X, f, -Z + i * 2, .16); } for (let i = 0; i <= d / 2 - 1; i++) { const z = -Z + i * 2; bal(-X, H, z, 0, H + w * .52, z, .15); bal(X, H, z, 0, H + w * .52, z, .15); } bal(0, H + w * .52, -Z, 0, H + w * .52, Z - 2, .16);
    for (let i = 0; i < 9; i++) B.add(boxG(.22, 3.4, .22, .6, false), 'plank', F.m(-X - 2.2 + (i % 4) * .26 + (i > 3 ? .13 : 0), .12 + (i / 4 | 0) * .23, -1.7, 0, 1, PI / 2, 0), { set, tint: T }); bal(X + .1, 0, Z + 1, X + .1, 4.4, Z - .2, .07); bal(X - .4, 0, Z + 1, X - .4, 4.4, Z - .2, .07); for (let i = 1; i < 12; i++) bal(X - .4, i * .37, Z + 1 - i * .1, X + .1, i * .37, Z + 1 - i * .1, .045);
  }
  /** Rußfleck, der sich dem Gelände anpasst */
  russ(h, st) {
    const T = this.G.E.terrain, F = h.F, X = h.w / 2 + 5.2, Z = h.d / 2 + 5.2, n = 14, p = [], c = [], ix = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = (i / n * 2 - 1), v = (j / n * 2 - 1), [x, z] = F.p(u * X, v * Z), r = Math.hypot(u, v) + Math.sin(i * 2.3 + j * 1.7) * .09; p.push(x, T.height(x, z) + .14, z); c.push(.018, .016, .015, clamp((1.04 - r) * 2.6) * (st === 'bau' ? .4 : .88)); if (i < n && j < n) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, this.rm ??= new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.renderOrder = 1; return m;
  }
  update(dt) {
    const G = this.G, c = G.E.cam.position, R = Math.random; if ((this.t = (this.t || 0) - dt) > 0) return; this.t = .5; this.grosse(); if (this.gr) for (const id in this.S) { const h = grosse(G.E.world)[id], o = this.S[id]; if (!h) continue; const k = clamp(1 - (G.S.sec - o.sec) / TAG / 2.2); if (k <= 0 || dist2(h.F.x, h.F.z, c.x, c.z) > 200) continue; for (let i = 0; i < 2; i++) { const [x, z] = h.F.p((R() - .5) * h.w * .7, (R() - .5) * h.d * .7); G.E.fx.emit({ x, y: h.F.y + h.H * .8, z, vx: .5, vy: 1 + k, vz: .2, s0: 1, s1: 4 + k * 4, l: 8, a: .12 + k * .22, r: .13, gC: .125, b: .12, drag: .03 }); } }
    for (const id in this.S) { const o = this.S[id], h = G.E.world.haeuser[id]; if (!h) continue; const D = dist2(h.F.x, h.F.z, c.x, c.z), st = this.stufe(o), L = this.L[id]; if ((L ? L.st : 'neu') !== st && D > 90) { this.zeig(id); continue; } if (!L || L.st !== 'asche' || D > 130) continue;
      const a = (G.S.sec - o.sec) / TAG, k = clamp(1 - a / 2.2); if (k <= 0) { for (const l of L.l) G.regie.loesch(l); L.l = []; continue; } // Rauch über gut zwei Tage, Glut einen halben Tag
      if (a < .5 && !L.l.length && D < 60) for (let i = 0; i < 3; i++) { const [x, z] = h.F.p((R() - .5) * h.w * .6, (R() - .5) * h.d * .6); L.l.push(G.regie.feuer(x, h.F.y + .45, z, { flame: .16, int: i ? 0 : 9, range: 7, fire: true })); } if (a >= .5 && L.l.length) { for (const l of L.l) G.regie.loesch(l); L.l = []; } for (const l of L.l) l.flame = .2 * (1 - a * 2);
      if (R() < .35 + k * .65) { const [x, z] = h.F.p((R() - .5) * h.w * .7, (R() - .5) * h.d * .7); G.E.fx.emit({ x, y: h.F.y + .6 + R() * .8, z, vx: .35, vy: .5 + k * .5, vz: .12, s0: .5, s1: 2 + k * 3.4, l: 6 + k * 2, a: .1 + k * .2, r: .16, gC: .155, b: .15, drag: .03 }); } }
  }
}
