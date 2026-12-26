// Ein Haus, das man mitnehmen kann: Steine, drei Gebinde, Rähme und First, Dach, Wände, Hausrat. Jedes Stück entsteht zur Laufzeit aus den Stoffen der Welt
import * as THREE from 'three'; import { boxG, latheG } from './build.js'; import { Bau } from './bauhof.js'; import { flammen, glutbett } from './orte/feuerstelle.js';
const V3 = THREE.Vector3, PI = Math.PI, HOLZ = [.72, .6, .46], ALT = [.5, .42, .34], LEHM = [.86, .76, .6], REET = [.5, .46, .36];
/** Halbe Länge, halbe Tiefe, Wandhöhe, Firsthöhe; Tür in der Südwand (+z) */
export const X = 3.05, Z = 2.15, H = 2.1, STEIL = 1.02, FIRST = H + .12 + (Z + .1) * STEIL, TUER = .9, HERD = [-1.15, -.15];
export const STEINE = [...[-X, -1.02, 1.02, X].flatMap(x => [[x, -Z], [x, Z]]), [-X, 0], [X, 0], [TUER - .62, Z + .06], [TUER + .62, Z + .06]];
let nr = 0;
/** Gruppe mit Ursprung auf dem Boden in der Hausmitte; f(b, balken) baut mit dem Baukasten der Steinbauten */
export function stueck(G, f) {
  const W = G.E.world, set = 'hs' + nr++, F = W.frame(0, 0, 0, 0), b = new Bau(W, F, { set, mat: 'putz', tint: LEHM, th: .2 }), g = new THREE.Group();
  const bal = (x0, y0, z0, x1, y1, z1, s = .19, o = {}) => { const a = new V3(x0, y0, z0), e = new V3(x1, y1, z1).sub(a), l = e.length(); b.add(boxG(s, l, o.t || s, .6, false), o.mat || 'beam', new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), e.normalize()), new V3(1, 1, 1)), { tint: o.tint || HOLZ }); };
  f(b, bal, W.B); W.B.finish(g, set); for (const m of g.children) { m.matrixAutoUpdate = true; m.castShadow = m.receiveShadow = true; } return g;
}
const stein = (s = 1) => latheG([[.2 * s, -.7], [.25 * s, -.12], [.24 * s, .05], [.17 * s, .1], [0, .11]], 9, .6);
export const TEILE = {
  /** Unterlegsteine mit den hellen Kreisen, wo ein Pfosten stand */
  steine: b => { STEINE.forEach(([x, z], i) => b.add(stein(i > 9 ? .8 : 1), 'stone', b.F.m(x, 0, z, i * 1.7), { tint: [.78 + i % 3 * .05, .74 + i % 3 * .05, .66] })); b.box(1.12, .13, .42, 'stone', TUER, 0, Z + .16, .02, { tint: [.86, .82, .74] }); },
  /** Ein Gebinde in der Ebene x = 0: zwei Pfosten, Ankerbalken, Sparren, Kehlbalken, Kopfbänder */
  gebinde: (b, bal) => { const y = H + .06, zs = Z + .5; for (const s of [-1, 1]) { bal(0, .1, s * Z, 0, y, s * Z, .2); bal(0, H + .12 - .5 * STEIL + .06, s * zs, 0, FIRST - .08, s * .03, .15); bal(0, H - .75, s * (Z - .02), 0, H - .06, s * (Z - .72), .12); bal(.1, H - .12, s * Z, -.16, H - .12, s * Z, .045, { tint: ALT }); } bal(0, H - .02, -Z - .22, 0, H - .02, Z + .22, .2); bal(0, H + 1.15, -1.13, 0, H + 1.15, 1.13, .13); },
  /** Rähme über den Pfosten, First, Kopfbänder in Längsrichtung */
  verband: (b, bal) => { for (const s of [-1, 1]) { bal(-X - .35, H + .14, s * Z, X + .35, H + .14, s * Z, .18); for (const [x, d] of [[-X, .7], [0, .7], [0, -.7], [X, -.7]]) bal(x, H - .66, s * Z, x + d, H + .08, s * Z, .11); } bal(-X - .4, FIRST - .1, 0, X + .4, FIRST - .1, 0, .16); },
  sparren: (b, bal) => { for (const x of [-2.05, -1.02, 1.02, 2.05]) for (const s of [-1, 1]) bal(x, H + .12 - .5 * STEIL + .06, s * (Z + .5), x, FIRST - .08, s * .03, .12); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const k = (i + .4) / 6; bal(-X - .4, H - .2 + (FIRST - H + .16) * k, s * (Z + .52) * (1 - k), X + .4, H - .2 + (FIRST - H + .16) * k, s * (Z + .52) * (1 - k), .05); } },
  dach: b => { b.dach(-X, -Z - .1, X, Z + .1, H + .12, { achse: 'x', mat: 'reet', steil: STEIL, tint: REET, ueber: .5, gu: .5, giebel: false, s: .6, fest: false }); for (let i = 0; i < 9; i++) { const x = -X - .2 + i * .81; for (const s of [-1, 1]) b.add(boxG(.06, 1.1, .06, .6, false), 'beam', b.F.m(x, FIRST + .24, s * .02, 0, 1, s * -(PI / 2 + Math.atan(STEIL)) + PI * 0), { tint: ALT }); } },
  giebel: b => { const f = H + .1, w = Z + .06, hh = w * STEIL; for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const z = -w + (i + .5) / 15 * w * 2, h = Math.max(.12, hh * (1 - Math.abs(z) / w) - .02), loch = Math.abs(z) < .2; b.box(.05, loch ? h - .55 : h, w * 2 / 15 - .008, 'plank', s * (X + .02), f, z, 0, { tint: [.6 + i % 3 * .05, .52 + i % 3 * .05, .42] }); } },
  /** Lehmwände zwischen den Pfosten, zwei Luken, Türrahmen */
  waende: (b, bal) => { b.raum(-X, -Z, X, Z, H + .05, { s: { loch: [{ u: X + TUER, w: 1, h: 1.86, tuer: 1 }, { u: 1.35, w: .55, h: .45, y: 1.05, glas: false }] }, n: { loch: [{ u: 4.4, w: .55, h: .45, y: 1.05, glas: false }] } }, { fest: false, unten: .5 }); for (const x of [-X, 0, X]) for (const s of [-1, 1]) bal(x, -.05, s * (Z + .035), x, H + .1, s * (Z + .035), .2); for (const s of [-1, 1]) { bal(TUER + s * .57, 0, Z + .075, TUER + s * .57, 1.94, Z + .075, .16, { tint: ALT }); bal(-X - .1, H + .14, s * (Z + .03), X + .1, H + .14, s * (Z + .03), .2); } bal(TUER - .7, 1.94, Z + .075, TUER + .7, 1.94, Z + .075, .165, { tint: ALT }); for (const [x, s] of [[1.35 - X, 1], [4.4 - X, -1]]) { b.box(.68, .06, .3, 'beam', x, 1.0, s * Z, 0, { tint: ALT }); b.box(.68, .06, .3, 'beam', x, 1.5, s * Z, 0, { tint: ALT }); b.box(.3, .5, .035, 'plank', x - .5, 1.02, s * (Z + .13), 0, { tint: HOLZ }); } },
  /** Türblatt; Ursprung an der Angel */
  tuer: b => { for (let i = 0; i < 4; i++) b.box(.236, 1.82, .05, 'plank', .125 + i * .24, .05, 0, 0, { tint: [.6 + i % 2 * .07, .52 + i % 2 * .06, .42] }); for (const y of [.3, 1.45]) b.box(.9, .1, .04, 'beam', .48, y, -.04, 0, { tint: ALT }); b.box(.04, .16, .06, 'beam', .86, .92, .045, 0, { tint: ALT }); },
  boden: b => b.box(X * 2 - .1, .12, Z * 2 - .1, 'estrich', 0, -.08, 0, 0, { tint: [.85, .82, .77], s: .5 }),
  herd: (b, bal, B) => { herd(B, b.F, { set: b.set }); },
  herdkalt: (b, bal, B) => herd(B, b.F, { set: b.set, kalt: 1 }),
  /** Über Nacht und während der Arbeit liegt Asche über der Glut */
  asche: b => b.add(latheG([[0, -.05], [.44, -.05], [.4, .1], [.27, .27], [.12, .36], [0, .385]], 18, .5), 'estrich', b.F.m(HERD[0], .02, HERD[1], .4), { tint: [.62, .64, .68] }),
  /** Hausrat: Tisch, Bank, zwei Lager, Truhe, Brett mit Schalen, Besen */
  hausrat: b => { const p = (n, x, z, r = 0, o = {}) => b.prop(n, x, z, r, { y: .04, solid: false, ...o }); b.box(1.05, .3, 1.95, 'plank', 2.4, .04, -.9, 0, { tint: HOLZ }); b.lager(2.4, .34, -.9, 0, { deck: [.42, .3, .26] }); b.box(1.5, .26, .95, 'plank', 2.05, .04, 1.45, 0, { tint: HOLZ }); b.lager(2.05, .3, 1.45, PI / 2, { l: 1.45, w: .85, deck: [.34, .42, .36] }); b.box(1.2, .06, .62, 'plank', -.9, .74, 1.45, 0, { tint: HOLZ }); for (const [x, z] of [[-1.4, 1.24], [-.4, 1.24], [-1.4, 1.66], [-.4, 1.66]]) b.box(.08, .7, .08, 'beam', x, .04, z, 0, { tint: ALT }); p('Stool', -1.65, .95, .4, { s: .8 }); p('Chest_Wood', -2.6, 1.5, PI / 2, { s: .62 }); b.box(1.6, .05, .28, 'plank', -.5, 1.4, -Z + .26, 0, { tint: HOLZ }); for (let i = 0; i < 4; i++) b.add(latheG([[0, 0], [.07, .01], [.11, .07], [.1, .07], [.06, .02], [0, .02]], 12), 'plank', b.F.m(-1.1 + i * .38, 1.45, -Z + .26), { tint: [.66, .52, .38] }); for (const [i, x] of [-1.1, -.75].entries()) b.add(latheG([[0, 0], [.09, .01], [.06, .05], [.04, .05], [0, .025]], 12), 'plank', b.F.m(x, .8, 1.42 + i * .1), { tint: [.6, .46, .32] }); b.add(latheG([[0, 0], [.016, 0], [.016, 1.1], [0, 1.1]], 6), 'beam', b.F.m(-2.8, .5, -1.7, 0, 1, .12, .1), {}); b.add(latheG([[0, 0], [.13, .02], [.05, .42], [0, .44]], 9), 'heu', b.F.m(-2.8, .06, -1.7), {}); }
};
/** Herdstelle: Steinkranz, Glut, eine Platte auf zwei Steinen gegen Regen */
export function herd(B, F, o = {}) { const [x, z] = HERD, R = [.9, .5, .8, .3, .7, .4, .6, .9, .5, .7, .4]; for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2; B.add(latheG([[.12, -.12], [.16, .04], [.1, .15], [0, .17]], 8, .6), 'stone', F.m(x + Math.sin(a) * .56, .02, z + Math.cos(a) * .5, a * 3, .85 + R[i] * .3), { ...o, tint: [.5 + R[i] * .16, .47 + R[i] * .14, .42 + R[i] * .12] }); } if (!o.kalt) glutbett(B, F, x, .06, z, .3, .36, .3, o, 3); }
/** Das ganze Haus an seinem Platz; w: 1 = Herd und Boden sind schon da */
export class Haus {
  constructor(G, o, w = 0) { this.G = G; const W = G.E.world; this.o = o; this.F = W.frame(o.x, o.z, o.ry, o.y); this.g = new THREE.Group(); this.g.position.set(o.x, o.y, o.z); this.g.rotation.y = o.ry; G.E.scene.add(this.g); this.T = {}; this.alt = w; this.L = []; }
  /** Bauteil zeigen; Gebinde heißen g0, g1, g2 */
  zeig(...L) { for (const k of L) { if (this.T[k]) { this.T[k].visible = true; continue; } const m = /^g(\d)$/.exec(k), g = this.T[k] = stueck(this.G, TEILE[m ? 'gebinde' : k]); if (m) g.position.x = (m[1] - 1) * X; if (k === 'tuer') { g.position.set(TUER - .5, .02, Z + .02); g.rotation.y = 0; } this.g.add(g); } return this; }
  verbirg(...L) { for (const k of L) if (this.T[k]) this.T[k].visible = false; return this; }
  /** Eines nach dem anderen, ein Stück je Bild, damit nichts stockt */
  nacheinander(...L) { this.Q = [...(this.Q || []), ...L]; return this; }
  eile() { if (this.Q?.length) this.zeig(...this.Q); this.Q = null; return this; }
  ganz() { return this.zeig(...(this.alt ? [] : ['steine', 'boden', 'herd']), 'g0', 'g1', 'g2', 'verband', 'sparren', 'dach', 'giebel', 'waende', 'tuer', 'hausrat'); }
  p(x, y, z) { const [a, b] = this.F.p(x, z); return new V3(a, this.o.y + y, b); }
  /** Wo gebaut wird, wächst kein Gras mehr; vor der Tür ist es zertreten */
  kahl() { const T = this.G.E.terrain, F = this.F; T.clearRaum({ x: this.o.x, z: this.o.z, c: F.c, s: F.s, hw: X, hd: Z }, .5); for (const [x, z, r] of [[TUER, Z + .7, 1], [TUER - .2, Z + 1.7, .75], [TUER + .6, Z + 2.6, .6]]) T.clearGrass(...F.p(x, z), r); T.HT.needsUpdate = true; this.G.E.veg.frisch(this.o.x, this.o.z, 6); return this; }
  /** Wände, Hausrat, Raum, Rauch und Feuer gelten; an = false nimmt sie wieder heraus */
  fest(an = true, kalt = false) {
    const G = this.G, W = G.E.world, F = this.F, P = W.ph, S = (W.hausFest ??= {}), k = `${this.o.x},${this.o.z}`; let s = S[k]; if (!s) { if (!an) return this; const a = P.all.length, f = P.fl.length, t = .1, u = TUER - .5, v = TUER + .5; for (const [x, z, hw, hd] of [[0, -Z, X + t, t], [-X, 0, t, Z], [X, 0, t, Z], [(-X + u) / 2, Z, (u + X) / 2, t], [(X + v) / 2, Z, (X - v) / 2, t]]) W.solid(F, x, z, hw, hd, -1, H); W.solid(F, 0, 0, X, Z, H + .3, H + 1.6); W.solid(F, 2.4, -.9, .52, .98, -1, .5, 0, { cam: false }); W.solid(F, 2.05, 1.45, .75, .47, -1, .45, 0, { cam: false }); W.solid(F, -.9, 1.45, .6, .31, -1, .8, 0, { cam: false }); W.flat(F, 0, .1, X, Z + .2, .04, 0, 'dirt'); const [x, z] = F.p(0, 0); s = S[k] = { sol: P.all.slice(a), fl: P.fl.slice(f), raum: { x, z, c: F.c, s: F.s, hw: X, hd: Z, y0: F.y - .5, y1: F.y + FIRST, name: 'hildrunhaus', huette: 1 }, rauch: [...F.p(HERD[0], 0), F.y + FIRST + .5] }; { const [q, r] = F.p(TUER, Z); s.tuer = P.box(q, r, .5, .06, F.r, F.y - .5, F.y + 1.9); } }
    for (const c of [...s.sol, ...s.fl]) c.on = an; s.tuer.on = an && !this.auf; for (const [Q, e, a] of [[W.rooms, s.raum, an], [W.smoke, s.rauch, an && !kalt]]) { const i = Q.indexOf(e); if (a && i < 0) Q.push(e); else if (!a && i >= 0) Q.splice(i, 1); } this.s = s; this.an = an;
    if (an) { G.E.terrain.clearRaum(s.raum, .5); G.E.terrain.HT.needsUpdate = true; if (!this.L.length && !kalt) { const q = this.p(HERD[0], .34, HERD[1]); this.L.push(G.regie.feuer(q.x, q.y, q.z, { flame: .42, int: 15, range: 9 })); } } else { for (const l of this.L) G.regie.loesch(l); this.L = []; } return this;
  }
  tuer(auf, gleich) { if (auf !== !!this.auf) this.G.A?.play('door', { v: .4, x: this.o.x, z: this.o.z }); this.auf = auf; if (this.s) this.s.tuer.on = this.an && !auf; if (gleich) this.tw = auf ? 1 : 0; }
  update(dt) { if (this.Q?.length) this.zeig(this.Q.shift()); const t = this.T.tuer, z = this.auf ? 1 : 0; if (t) { this.tw ??= z; this.tw += Math.sign(z - this.tw) * Math.min(Math.abs(z - this.tw), dt * 1.4); t.rotation.y = this.tw * 1.75; } this.g.visible = this.g.position.distanceTo(this.G.E.cam.position) < 230; }
  weg() { this.fest(false); this.G.E.scene.remove(this.g); this.g.traverse(m => m.geometry?.dispose()); }
}
void flammen;
