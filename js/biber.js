// Biber: Sie kommen in der Dämmerung aus der Burg, ziehen ihre Bahn, nagen am Ufer und schlagen bei Gefahr mit dem Schwanz aufs Wasser.
import * as THREE from 'three';
import { clamp, damp, dampA, dist2 } from './util.js'; import { WATER } from './layout.js'; import { ei, farbe, kegel, eins } from './federvieh.js'; import { schalen, stoff } from './fell.js'; import { spritz } from './schwimmen.js';
const PI = Math.PI, R = Math.random, { sin, cos, abs, min, max, atan2 } = Math, V3 = THREE.Vector3;
/** Burg und die Stellen am Ufer, an denen genagt wird: x, z, Blickrichtung zum Holz */
export const BIBER = [{ x: -511.4, z: 133.2, ufer: [[-510.2, 122.6], [-500.6, 142.2], [-513.6, 118.6]] }, { x: -357.6, z: -197, ufer: [[-353.2, -203.4], [-376.4, -201], [-373.4, -187.4], [-362.4, -178.6]] }, { id: 'muehle', x: 35.2, z: 112, ufer: [[19.6, 121], [19.4, 115.6], [39.4, 121.6]], wenn: G => !G.S.g?.rad?.leer }];
/** Uferplätze aufs Trockene rücken: von der Burg weg, bis der Boden aus dem Wasser ragt */
export const uferplatz = (t, O) => O.u ??= O.ufer.map(([x, z]) => { const a = atan2(x - O.x, z - O.z); let u = x, v = z; for (let i = 0; i < 30 && t.height(u, v) < WATER + .16; i++) { u += sin(a) * .35; v += cos(a) * .35; } return [u, v]; });
let TG, HOLZ;
const zyl = (r0, r1, l, f, n = 8) => { const g = new THREE.CylinderGeometry(r1, r0, l, n, 3); g.rotateZ(PI / 2); return farbe(g, f); };
function teile() {
  const f = (x, y, z) => { const o = clamp(.75 + y * 2.2, .5, 1.1); return y < -.09 ? [.2, .13, .07] : [.172 * o, .112 * o, .067 * o]; }, k = (x, y, z) => y < -.02 ? [.23, .165, .105] : [.185, .122, .074], dun = () => [.045, .035, .03], haut = () => [.09, .065, .05];
  const sch = new THREE.SphereGeometry(1, 20, 26); sch.scale(.078, .016, .17); { const p = sch.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), u = (z + .17) / .34; p.setX(i, p.getX(i) * (u > .72 ? 1 - (u - .72) * 1.5 : 1.08)); } } sch.translate(0, 0, -.2); sch.computeVertexNormals(); farbe(sch, (x, y, z) => { const a = Math.floor(z * 58) & 1, b = abs(((x * 58 + a * .5) % 1 + 1) % 1 - .5), c = abs((z * 58 % 1 + 1) % 1 - .5), n = b > .36 || c > .36 ? .45 : 1; return [.1 * n, .082 * n, .07 * n]; });
  const fuss = eins([ei(.032, .014, .068, 0, -.012, .035, haut, 10, 7), ...[-1.5, -.5, .5, 1.5].map(i => kegel(.007, .03, i * .013, -.014, .108 - abs(i) * .008, PI / 2, dun))]);
  return {
    rumpf: eins([ei(.142, .13, .25, 0, 0, 0, f, 22, 16, .06), ei(.105, .125, .15, .055, -.012, -.12, f, 16, 12), ei(.105, .125, .15, -.055, -.012, -.12, f, 16, 12), ei(.1, .1, .12, 0, .006, .19, f, 16, 12)]), wurzel: eins([ei(.05, .035, .08, 0, -.005, -.035, f, 12, 8)]), schwanz: sch,
    kopf: eins([ei(.074, .07, .1, 0, .015, .055, k, 18, 14, .12), ei(.052, .045, .05, 0, -.006, .128, k, 14, 10), ei(.05, .035, .045, .02, -.012, .11, k, 10, 8), ei(.05, .035, .045, -.02, -.012, .11, k, 10, 8)]),
    extra: eins([ei(.021, .015, .014, 0, .02, .172, dun, 10, 7), ...[-1, 1].map(s => ei(.0085, .0095, .0095, s * .061, .042, .088, () => [.012, .008, .006], 8, 7)), ...[-1, 1].map(s => ei(.017, .02, .008, s * .057, .07, .012, () => [.1, .06, .035], 9, 7, -.3)), ...[-1, 1].map(s => ei(.0075, .017, .005, s * .008, -.04, .158, () => [.8, .32, .05], 7, 6, -.15))]),
    arm: eins([ei(.032, .07, .034, 0, -.05, .008, f, 10, 9, -.2)]), pfote: ei(.019, .013, .03, 0, -.115, .034, haut, 8, 6), fuss };
}
function zweig() {
  const L = [zyl(.013, .009, .52, (x, y, z) => abs(x) > .235 ? [.8, .66, .4] : [.24, .19, .12])]; for (let i = 0; i < 9; i++) { const g = new THREE.CircleGeometry(.5, 7); g.scale(.03, .085, 1); g.translate(0, .045, 0); g.rotateZ(-1 + (i % 3)); g.rotateY(i * 1.9); g.translate(-.08 - i * .02, .004, 0); L.push(farbe(g, () => [.2, .32, .12])); } return eins(L);
}
const NM = () => HOLZ ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, side: THREE.DoubleSide });
export class Biber {
  constructor(G) {
    TG ??= { ...teile(), zweig: zweig() }; this.G = G; const g = this.g = new THREE.Group(), T = (geo, pa, haar, x = 0, y = 0, z = 0) => { const o = new THREE.Group(); o.position.set(x, y, z); pa.add(o); const m = new THREE.Mesh(geo, haar < 0 ? NM() : stoff('biber', null, 1, false)); m.castShadow = m.receiveShadow = true; o.add(m); if (haar > 0 && G.E.p.bloom) { const h = new THREE.Mesh(geo.userData.s ??= schalen(geo, 8), stoff('biber', null, 1, true)); h.receiveShadow = true; o.add(h); } return o; };
    this.r = T(TG.rumpf, g, 1, 0, .135, 0); this.k = T(TG.kopf, this.r, 1, 0, .035, .24); T(TG.extra, this.k, -1); this.s = T(TG.wurzel, this.r, 1, 0, -.035, -.24); this.s2 = T(TG.schwanz, this.s, -1, 0, -.008, -.03);
    this.v = [-1, 1].map(s => { const o = T(TG.arm, this.r, 0, s * .085, -.04, .19); T(TG.pfote, o, -1); return o; }); this.h = [-1, 1].map(s => T(TG.fuss, g, -1, s * .1, .026, -.1)); this.z = T(TG.zweig, g, -1); this.z.visible = false; g.visible = false; G.E.scene.add(g); this.p = new V3(); this.t = R() * 9; this.da = 0; this.auf = 0; this.sw = 0; this.v0 = 0; this.ry = 0; this.nick = 0; this.schlag = 0;
  }
  /** Haltung: auf = aufgerichtet, sw = schwimmend, na = nagend */
  haltung(auf, sw, na, ph, geh) {
    const t = this.t, s = sin(ph); this.r.rotation.x = -auf * 1.02 + sw * -.05; this.r.position.set(0, .135 + auf * .1 - sw * .02 + geh * abs(s) * .012, -auf * .07); this.r.rotation.z = geh * s * .07; this.k.rotation.x = auf * 1.0 - sw * .1 + na * (sin(t * 21) * .045 + .1); this.k.rotation.y = na ? sin(t * .9) * .12 : (1 - sw) * sin(t * .7) * .35; this.k.position.z = .24 - auf * .015;
    this.s.rotation.x = auf * .92 + sw * .04 + (1 - auf) * (1 - sw) * -.18 + this.schlag; this.s.rotation.y = sw * sin(t * 3.4) * .12 * min(1, this.v0 * 2) + geh * s * .1; this.v.forEach((o, i) => { o.rotation.x = auf * .1 + sw * .75 + geh * s * (i ? .6 : -.6); o.rotation.z = (i ? -1 : 1) * auf * -.12; o.position.z = .19 + auf * .03; }); this.h.forEach((o, i) => { const q = i ? 1 : -1; o.position.set(q * (.1 - sw * .02), .026 + geh * max(0, s * q) * .035 + sw * .03, -.1 + auf * .02 + geh * s * -q * .05 - sw * .1); o.rotation.x = sw * (1.2 + sin(t * 7 + i * PI) * .5 * min(1, this.v0 * 2)); });
    this.z.visible = this.hat > 0; if (this.hat) { if (auf > .5) { this.z.position.set(.02 + sin(t * .8) * .03, .385 + sin(t * 21) * .003, .185); this.z.rotation.set(0, .1, .06 + sin(t * .8) * .08); } else { this.z.position.set(0, .16 - sw * .03, .39); this.z.rotation.set(0, .12, .05); } }
  }
}
export class Biberschar {
  constructor(G) { this.G = G; this.L = []; this.o = null; this.T = 0; this.laut = 0; }
  nass(x, z, t = .35) { return this.G.E.terrain.height(x, z) < WATER - t; }
  leer() { for (const b of this.L) { b.da = 0; b.g.visible = false; } this.o = null; }
  wellen(W) { const p = this.G.pl.p; for (const b of this.L) if (b.da && !b.unten && b.sw > .5) W.push([dist2(b.p.x, b.p.z, p.x, p.z) - 4, b.p.x, b.p.z, b.ry, .22 + b.v0 * .9]); }
  /** Weg übers Wasser: ein Ziel, das ohne Land dazwischen erreichbar ist */
  frei(x0, z0, x1, z1) { for (let i = 1; i < 12; i++) { const u = i / 12; if (!this.nass(x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, .28)) return false; } return true; }
  see(b) { const O = this.o; for (let i = 0; i < 30; i++) { const a = R() * 6.28, r = 5 + R() * 22, x = O.x + sin(a) * r, z = O.z + cos(a) * r; if (this.nass(x, z, .7) && this.frei(b.p.x, b.p.z, x, z)) return [x, z]; } return null; }
  /** Nächste Wasserstelle vor einem Uferplatz */
  vor([x, z]) { let b = null, bd = 99; for (let i = 0; i < 24; i++) for (const r of [2.5, 4, 6, 8]) { const a = i / 24 * 6.283, u = x + sin(a) * r, v = z + cos(a) * r; if (r < bd && this.nass(u, v, .5)) { bd = r; b = [u, v]; } } return b; }
  start(O) { const G = this.G; this.o = O; O.ufer = uferplatz(G.E.terrain, O); while (this.L.length < 3) this.L.push(new Biber(G)); this.L.forEach((b, i) => { b.i = i; b.gr = [1.18, 1.08, .68][i]; b.da = 0; b.w = i * 5 + R() * 3; b.st = 'bau'; b.hat = 0; b.zi = null; b.pl = i % O.ufer.length; }); const H = O.w ??= (() => { for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, x = O.x + sin(a) * 3.6, z = O.z + cos(a) * 3.6; if (this.nass(x, z, .75)) return [x, z]; } return [O.x, O.z]; })(); this.L.forEach((b, i) => { if (R() < .75) { b.da = 1; if (i < 2) this.ansLand(b, O.ufer[b.pl]); else { b.p.set(H[0], WATER, H[1]); b.st = 'see'; b.w = 4; } } }); }
  ansLand(b, q) { b.p.set(q[0], this.G.E.terrain.height(...q), q[1]); b.st = 'nagt'; b.w = 8 + R() * 14; b.hat = 1; b.sw = 0; b.auf = 1; b.ry = R() * 6; }
  flucht(b) { if (b.st === 'taucht') return; b.hat = b.i === 0 ? b.hat : 0; b.st = b.sw > .5 ? 'klatscht' : 'rennt'; b.w = .28; const O = this.o; b.zi = b.sw > .5 ? null : this.vor([b.p.x, b.p.z]) || [O.x, O.z]; }
  update(dt) {
    const G = this.G, p = G.pl.p, t = G.E.sky.time, wach = t > 18.6 || t < 6.2; let O = null, od = 78; if (p.y > -20) for (const o of BIBER) { if (o.wenn && !o.wenn(G)) continue; const d = dist2(p.x, p.z, o.x, o.z); if (d < od) { od = d; O = o; } } if (O !== this.o) { this.leer(); if (O && wach) this.start(O); } if (!this.o) return; O = this.o; this.t = (this.t || 0) + dt; const leise = G.heim.k > .4 ? .5 : 1;
    for (const b of this.L) {
      b.t += dt; if (!b.da) { b.g.visible = false; if ((b.w -= dt) < 0 && wach) { b.da = 1; b.unten = 1; b.p.set(O.w[0], WATER - .8, O.w[1]); b.st = 'taucht'; b.w = .6; b.hat = 0; const z = this.see(b); b.zi = z || O.w; } continue; }
      const d = dist2(b.p.x, b.p.z, p.x, p.z), gefahr = !G.beob && !G.regie?.S && d < (b.sw > .5 ? 9 : 11) * leise * (G.pl.speed > 3 ? 1.35 : 1) && (G.pl.speed > .3 || d < 5 * leise); let v = 0, w = b.ry, auf = 0, sw = 1, na = 0, land = 0;
      if (gefahr && !/klatscht|taucht|rennt/.test(b.st)) { this.flucht(b); for (const c of this.L) if (c !== b && c.da) c.warn = .5 + R() * .7; } if (b.warn && (b.warn -= dt) <= 0) { b.warn = 0; if (!/klatscht|taucht/.test(b.st)) this.flucht(b); }
      if (b.st === 'nagt') { sw = 0; auf = 1; na = b.t % 7 < 5 ? 1 : 0; land = 1; if (na && (b.kn = (b.kn || 0) - dt) < 0) { b.kn = .16 + R() * .12; if (d < 22) this.knabber(b); } if ((b.w -= dt) < 0) { b.st = 'gang'; b.zi = this.vor([b.p.x, b.p.z]) || O.w; } }
      else if (b.st === 'gang' || b.st === 'rennt') { land = 1; sw = 0; v = b.st === 'rennt' ? 2.3 : .55; w = atan2(b.zi[0] - b.p.x, b.zi[1] - b.p.z); if (this.nass(b.p.x, b.p.z, .3)) { b.w = b.st === 'rennt' ? .25 : 6; b.st = b.st === 'rennt' ? 'klatscht' : 'see'; b.zi = null; spritz(G, b.p.x, b.p.z, .7); } }
      else if (b.st === 'see') { v = .85; if (!b.zi || dist2(b.p.x, b.p.z, ...b.zi) < .9) { b.zi = null; if (b.w < 0) { if (!wach || R() < .25) { b.zi = O.w; b.heim = 1; } else { b.pl = (b.pl + 1 + (R() * 2 | 0)) % O.ufer.length; const q = O.ufer[b.pl], a = this.vor(q); if (a && this.frei(b.p.x, b.p.z, ...a) && !this.L.some(c => c !== b && c.da && c.pl === b.pl && c.st !== 'see')) { b.zi = a; b.an = q; } } } b.zi ??= this.see(b); if (b.an && dist2(b.p.x, b.p.z, ...b.an) < 9.5) { b.st = 'land'; b.zi = b.an; b.an = null; } if (b.heim && dist2(b.p.x, b.p.z, ...O.w) < 1.4) { b.heim = 0; b.st = 'taucht'; b.zi = O.w; b.w = 1.2; b.weg = 1; } } b.w -= dt; if (b.zi) w = atan2(b.zi[0] - b.p.x, b.zi[1] - b.p.z); else v = .2; }
      else if (b.st === 'land') { v = .6; w = atan2(b.zi[0] - b.p.x, b.zi[1] - b.p.z); land = this.nass(b.p.x, b.p.z, .2) ? 0 : 1; sw = land ? 0 : 1; if (dist2(b.p.x, b.p.z, ...b.zi) < .35) { b.st = 'nagt'; b.hat = 1; b.w = 14 + R() * 22; b.zi = null; } }
      else if (b.st === 'klatscht') { b.schlag = damp(b.schlag, -1.15, 16, dt); if ((b.w -= dt) < 0) { b.schlag = .35; G.A.play('platsch', { v: 1, rate: .85, x: b.p.x, z: b.p.z }); G.A.play('thud', { v: .5, rate: 1.7, x: b.p.x, z: b.p.z }); for (let i = 0; i < 26; i++) spritz(G, b.p.x - sin(b.ry) * .45, b.p.z - cos(b.ry) * .45, 1.25); b.st = 'taucht'; b.w = 6 + R() * 5; b.zi = this.see(b) || O.w; } }
      else if (b.st === 'taucht') { v = 1.5; b.unten = 1; if (b.zi) { w = atan2(b.zi[0] - b.p.x, b.zi[1] - b.p.z); if (dist2(b.p.x, b.p.z, ...b.zi) < 1) v = 0; } if ((b.w -= dt) < 0) { if (b.weg || !wach) { b.weg = 0; b.da = 0; b.w = 20 + R() * 40; b.g.visible = false; continue; } if (d > 8) { b.unten = 0; b.st = 'see'; b.w = 9; b.zi = null; for (let i = 0; i < 4; i++) spritz(G, b.p.x, b.p.z, .3); } else { b.w = 2; b.zi = this.see(b) || O.w; } } }
      if (b.st !== 'klatscht') b.schlag = damp(b.schlag, 0, 6, dt); b.v0 = damp(b.v0, v, 3, dt); b.ry = dampA(b.ry, w, land ? 5 : 1.9, dt); const x = b.p.x + sin(b.ry) * b.v0 * dt, z = b.p.z + cos(b.ry) * b.v0 * dt; if (land || b.st === 'land' || this.nass(x, z, .22)) { b.p.x = x; b.p.z = z; } else { b.ry += dt * 2.4; if (b.st === 'see' && (b.fest = (b.fest || 0) + dt) > 2) { b.fest = 0; b.zi = this.see(b) || O.w; b.an = null; } }
      const bo = G.E.terrain.height(b.p.x, b.p.z), y = b.unten ? max(bo + .1, WATER - 1) : land ? bo : max(bo, WATER - .165 * b.gr + sin(b.t * 2.2) * .008); b.p.y = damp(b.p.y, y, b.unten ? 3.5 : 7, dt); b.sw = damp(b.sw, sw, 6, dt); b.auf = damp(b.auf, auf, 3.2, dt); const geh = land && b.v0 > .12 ? 1 : 0; b.ph = (b.ph || 0) + dt * (geh ? 6 + b.v0 * 6 : 0); b.nick = damp(b.nick, b.st === 'taucht' && b.p.y > WATER - .5 ? .7 : 0, 5, dt);
      b.haltung(b.auf, b.sw, na, b.ph, geh); const g = b.g; g.visible = b.p.y > WATER - .7 && d < 75; g.position.copy(b.p); g.rotation.set(b.nick, b.ry, 0, 'YXZ'); g.scale.setScalar(b.gr);
    }
  }
  /** Zähne an Holz: kurze, trockene Schaber */
  knabber(b) { this.G.vieh?.ton?.(b.p, .5 * b.gr, (C, o, t) => { const B = this.rau ??= (() => { const q = C.createBuffer(1, C.sampleRate * .06, C.sampleRate), D = q.getChannelData(0); for (let i = 0; i < D.length; i++) D[i] = (R() * 2 - 1) * (1 - i / D.length) ** 2 * (sin(i * .045) > -.2 ? 1 : .2); return q; })(), s = C.createBufferSource(), f = C.createBiquadFilter(); s.buffer = B; s.playbackRate.value = .8 + R() * .5; f.type = 'bandpass'; f.frequency.value = 1500 + R() * 700; f.Q.value = 1.4; s.connect(f).connect(o); s.start(t); }); }
}
