// Gelände: Höhenfeld, Oberflächenmischung, Gras und Fluss
import * as THREE from 'three';
import { clamp, lerp, smooth, fbm, noise, rng } from './util.js'; import { VORAUS } from './voraus.js';
import { SIZE, HALF, WATER, riverX, BRIDGE, PADS, ROADS, FIELDS, PLACES, SEEN, rheinX, KOLKE, FURTEN, BURG, INSEL } from './layout.js';
const N = 560, CELL = SIZE / N, S = 896;
const base = (x, z) => {
  let h = 2.6 + fbm(x * .007 + 3, z * .007 + 8, 4) * 7 + fbm(x * .03, z * .03, 3) * 1.1;
  const west = smooth(-212, -262, x), berg = smooth(282, 400, x); h += smooth(-20, -140, z) * smooth(-30, -120, x) * (1 - west) * (3 + fbm(x * .02 + 40, z * .02, 3) * 7);
  h += smooth(120, 200, x) * 4; if (west > 0) h = lerp(h, 1.7 + fbm(x * .011, z * .011 + 5, 3) * 2.4 - smooth(-150, -240, z) * 1.6, west); if (berg > 0) h += berg * (34 + fbm(x * .012 + 2, z * .012, 4) * 34) + smooth(268, 300, x) * fbm(x * .04, z * .04, 3) * 3;
  h += smooth(-230, -330, z) * smooth(-150, -60, x) * (1 + fbm(x * .015, z * .015 + 9, 3) * 9) * (1 - berg);
  return Math.max(h, .4);
};
const rim = (x, z) => { const d = Math.max(Math.abs(x), Math.abs(z)); const e = smooth(384, 420, d) * smooth(-352, -300, x); return e * (11 + 15 * (fbm(x * .018 + 9, z * .018 + 2, 4) + .5)); };
const pads = (x, z, h) => { for (const [px, pz, r, ph, b] of PADS) { const m = r + b; if (x - px > m || px - x > m || z - pz > m || pz - z > m) continue; const d = Math.hypot(x - px, z - pz); if (d < m) h = lerp(h, ph, 1 - smooth(r, r + b, d)); } return h; };
// Höhenprofil der Wege glätten
const roads = ROADS.map(r => {
  const pts = []; for (let i = 0; i < r.p.length - 1; i++) { const [a, b] = [r.p[i], r.p[i + 1]]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(1, Math.round(L / 4)); for (let k = 0; k < n; k++) { const u = k / n; pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); } } pts.push(r.p.at(-1));
  // leichte Rundung der Kurven
  for (let it = 0; it < 3; it++) for (let i = 1; i < pts.length - 1; i++) { pts[i] = [(pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4, (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4]; }
  let y = pts.map(p => pads(p[0], p[1], base(p[0], p[1]))); const y0 = y[0], y1 = y.at(-1);
  for (let it = 0; it < 26; it++) y = y.map((v, i) => i === 0 ? y0 : i === y.length - 1 ? y1 : (y[i - 1] + v * 2 + y[i + 1]) / 4);
  const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]); return { ...r, pts, y, bb: [Math.min(...xs) - 14, Math.max(...xs) + 14, Math.min(...zs) - 14, Math.max(...zs) + 14] };
});
export const roadList = roads;
// Wegstücke im 12-m-Raster: Nur wer näher als etwa 14 m liegt, zählt
const RG = 12, RN = Math.ceil(SIZE / RG), RZ = Array.from({ length: RN * RN }, () => null);
roads.forEach(r => { for (let i = 0; i < r.pts.length - 1; i++) { const [a, b] = [r.pts[i], r.pts[i + 1]], q = v => clamp(Math.floor((v + HALF) / RG), 0, RN - 1); for (let j = q(Math.min(a[1], b[1]) - 15); j <= q(Math.max(a[1], b[1]) + 15); j++) for (let k = q(Math.min(a[0], b[0]) - 15); k <= q(Math.max(a[0], b[0]) + 15); k++) (RZ[j * RN + k] ??= []).push(r, i); } });
export function roadAt(x, z) {
  const c = RZ[clamp(Math.floor((z + HALF) / RG), 0, RN - 1) * RN + clamp(Math.floor((x + HALF) / RG), 0, RN - 1)]; let b = { d: 1e9 }; if (!c) return b; let be = 1e9;
  for (let k = 0; k < c.length; k += 2) { const r = c[k], i = c[k + 1], [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], dx = bx - ax, dz = bz - az, u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)), d = Math.hypot(x - ax - dx * u, z - az - dz * u), e = d - r.w; if (e < be) { be = e; b = { d, e, r, y: lerp(r.y[i], r.y[i + 1], u) }; } }
  return b;
}
export const flussD = (x, z) => { if (x > 95 || x < -75) return 60; const s = (riverX(z + 1) - riverX(z - 1)) / 2; return Math.abs(x - riverX(z)) / Math.hypot(1, s); };
/** Abstand zum Wasser im Maß des Flusses: unter 4,6 tiefes Wasser, ab 8 trocken */
const riverD = (x, z) => { let d = Math.min(flussD(x, z), x < -330 ? Math.max(0, 7 + (x - rheinX(z)) * .8) : 99); if (x < -220 || x > 50) for (const [a, b, u, v] of SEEN) { if (Math.abs(x - a) > u + 14 || Math.abs(z - b) > v + 14) continue; const q = Math.hypot((x - a) / u, (z - b) / v), m = Math.min(u, v); d = Math.min(d, q < 1 ? 7.4 * Math.min(1, 1 - (1 - q) * m / 7.4) : 7.4 + (q - 1) * m); } return Math.max(0, d); };
export { riverD };
function raw(x, z) {
  let h = pads(x, z, base(x, z)); h += rim(x, z) * smooth(8, 34, roadAt(x, z).d ?? 99);
  const r = roadAt(x, z); if (r.d < 14) h = lerp(h, r.y - .06, 1 - smooth(r.r.w + .6, r.r.w + 8, r.d));
  const d = riverD(x, z); const bank = 15; if (d < bank) { const bed = WATER - 1.7 + smooth(0, 5.5, d) * .9; h = lerp(h, bed, 1 - smooth(4.6, bank, d) ** .8); for (const [a, b, r, t] of KOLKE) { const q = Math.hypot(x - a, z - b); if (q < r) h -= t * smooth(r, r * .3, q) * smooth(7.6, 5, d); } }
  for (const [a, b, r] of FURTEN) { const u = Math.abs(z - b - Math.sin(d * .12) * 2), w = r + d * .16; if (d < 34 && u < w) { const z1 = Math.max(Math.min(h, WATER - .3 + Math.max(0, d - 4.4) * .24), WATER - .42); h = lerp(h, z1, smooth(w, w * .35, u)); } }
  h += wall(x - BURG.x, z - BURG.z); { /* Rampe zum Brückenkopf */ const dx = x - BURG.x - 42.6, dz = z - BURG.z, k = smooth(11, 2.2, Math.hypot(dx, dz)) * smooth(-4.4, -3, dx); if (k > 0) h = lerp(h, BURG.y - .03, k); }
  return h;
}
/** Wall der Vorburg, Ringgraben und Halsgraben auf dem Burcheldon */
const buckel = (d, w) => smooth(w, w * .3, Math.abs(d));
function wall(x, z) { const q = Math.hypot(x, z); if (q > 42) return 0; const tor = x > 0 ? smooth(5.4, 9, Math.abs(z)) : 1; return 1.8 * buckel(q - 27, 3.6) * tor * smooth(0, 6, x) - 4.2 * buckel(q - 34.5, 4.6) - (q < 30 ? 3.8 * buckel(x - 4, 3.4) * smooth(29, 25, q) : 0); }
const fieldAt = (x, z) => { for (const f of FIELDS) { const c = Math.cos(f.r), s = Math.sin(f.r), dx = x - f.x, dz = z - f.z; const u = dx * c - dz * s, v = dx * s + dz * c; const e = Math.max(Math.abs(u) - f.w / 2, Math.abs(v) - f.d / 2); if (e < 2) return { f, e }; } return null; };
export { fieldAt };
const open = (x, z, m = 6) => { let k = 1; for (const [px, pz, r] of PADS) { const w = r + m; if (x - px > w || px - x > w || z - pz > w || pz - z > w) continue; k = Math.min(k, smooth(r - 3, w, Math.hypot(x - px, z - pz))); if (!k) return 0; } const rd = roadAt(x, z); k = Math.min(k, smooth(.6, 4, rd.e ?? 99)); k = Math.min(k, smooth(8.5, 13, riverD(x, z))); const f = fieldAt(x, z); if (f) k *= smooth(0, 2, f.e); return k; };
export function forestAt(x, z) {
  const nw = smooth(-14, -62, z) * smooth(-24, -70, x) * (1 - .86 * smooth(-206, -240, x)), ne = smooth(120, 150, x) * smooth(-20, -70, z) * .55, n = smooth(-120, -170, z) * .6 * smooth(-236, -200, x), sw = smooth(-120, -190, x) * smooth(120, 190, z) * .7 * smooth(-270, -210, x) * smooth(300, 220, z), e = Math.max(smooth(362, 392, Math.max(x, Math.abs(z))) * .8 * smooth(-330, -250, x), smooth(276, 306, x) * .72, smooth(-215, -262, z) * smooth(-226, -190, x) * smooth(250, 226, x) * .55);
  const bq = Math.hypot(x - BURG.x, z - BURG.z), frei = bq < 74 ? smooth(44, 74, bq) : 1; const v = fbm(x * .016 + 5, z * .016 + 1, 3) + Math.max(nw * .75, ne, n, sw, e) - .16 - .16 * smooth(-215, -260, x); return smooth(.02, .3, v) * open(x, z) * frei;
}
const BODEN = [['schilf', 13, 6, 3, .8], ['eiche', 14, 6, 3, .85], ['koehler', 13, 5, 3, .95], ['zeidler', 9, 4, 3, .7], ['auenhof', 16, 5, 3, .85], ['heppenheim', 18, 8, 3, .7], ['burcheldon', 29, 18, 3, .8]];
/** Höhe der Rheininsel: flacher Rücken mit Kiesbank im Norden und einer kleinen Bucht im Osten */
export function inselH(x, z, bett = -2.85) {
  const u = (x - INSEL.x) / INSEL.rx, v = (z - INSEL.z) / INSEL.rz, e = Math.hypot(u, v) + fbm(x * .045 + 3, z * .045 + 9, 3) * .22, bucht = smooth(9, 2.5, Math.hypot(x - INSEL.x - 25, (z - INSEL.z - 6) * .8)); if (e > 1.5) return bett;
  let h = lerp(bett, .25 + fbm(x * .06, z * .06 + 4, 3) * .5 + smooth(.75, .1, e) * 1.25, smooth(1.34, .74, e)); const bank = smooth(1.5, .4, Math.hypot(u * 1.5, (z - INSEL.z + INSEL.rz * .98) / 17)); h = Math.max(h, lerp(bett, WATER + .42, bank)); return lerp(h, Math.min(h, WATER - 1.1), bucht);
}
// Mitte x, z, halbe Breite, halbe Tiefe, Drehung, höchste Geländehöhe
const GRUBEN = [[-85, 29, 3, 4, 0, 2.12], [-96, 18, 2, 3, .7, 2.42], [-41, 150, 4, 6, 1.57, 2.08], [-43, 64, 3, 4, -3.02, 2.08], [-21, 112.4, 3, 4, -3.04, 3.04], [-66, 111, 2, 3, 1.87, 2.18], [3, 60, 2, 3, 1.67, 1.02], [364.6, -40.4, 5, 2.4, .22, 55.95], [364.8, -7.4, 4.6, 2.7, 2.94, 55.95], [371.6, -33.4, 2.1, 1.7, -.45, 55.98], [-323, -301.4, 1.5, .95, 0, -.02]];
export class Terrain {
  constructor() {
    this.bau = new Uint8Array(S * S); this.S = S;
    const V = VORAUS.nimm('gelaende', v => { for (let q = 0; q < 260; q++) { const i = q * 7919 % (N + 1), j = q * 5881 % (N + 1); if (Math.abs(v.H[j * (N + 1) + i] - raw(i * CELL - HALF, j * CELL - HALF)) > .004) return false; } return true; });
    if (V) { this.H = V.H.slice(); this.stoffe(V.A.slice(), V.B.slice(), V.D); this.senken(); return; }
    const H = this.H = new Float32Array((N + 1) ** 2); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = raw(i * CELL - HALF, j * CELL - HALF);
    this.splat(); this.senken();
  }
  /** Baugruben: Unter Dielen am Hang oder im Burgwall wird das Erdreich abgetragen, sonst wüchse es durch den Boden */
  senken() { for (const [x, z, hw, hd, r, y] of GRUBEN) { const c = Math.cos(r), s = Math.sin(r), R = Math.hypot(hw, hd) + 2, f = v => Math.floor((v + HALF) / CELL); for (let j = f(z - R); j <= f(z + R) + 1; j++) for (let i = f(x - R); i <= f(x + R) + 1; i++) { const dx = i * CELL - HALF - x, dz = j * CELL - HALF - z; if (Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - hw), Math.max(0, Math.abs(dx * s + dz * c) - hd)) < 1.45) { const k = j * (N + 1) + i; this.H[k] = Math.min(this.H[k], y); } } } }
  height(x, z) { if (x < -HALF) return inselH(x, z); let u = clamp((x + HALF) / CELL, 0, N - .001), v = clamp((z + HALF) / CELL, 0, N - .001); const i = u | 0, j = v | 0; u -= i; v -= j; const H = this.H, W = N + 1, a = H[j * W + i], b = H[j * W + i + 1], c = H[(j + 1) * W + i], d = H[(j + 1) * W + i + 1]; return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); }
  slope(x, z) { const e = 1.2; return Math.hypot(this.height(x + e, z) - this.height(x - e, z), this.height(x, z + e) - this.height(x, z - e)) / (2 * e); }
  splat() {
    // A: Gras, Moos, Waldboden, Weg · B: Fels, Pflaster, Acker, Kies
    const A = new Uint8Array(S * S * 4), B = new Uint8Array(S * S * 4), D = this.density = new Uint16Array(S * S), toH = THREE.DataUtils.toHalfFloat; const P = PLACES, w = new Float64Array(8), cover = (l, a) => { if (!(a > 0)) return; if (a > 1) a = 1; for (let q = 0; q < 8; q++) w[q] *= 1 - a; w[l] += a; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + .5) / S * SIZE - HALF, z = (j + .5) / S * SIZE - HALF, n = fbm(x * .11, z * .11, 3), n2 = noise(x * .5, z * .5), k = j * S + i;
      const f = forestAt(x, z), sl = this.slope(x, z), rd = roadAt(x, z), dr = riverD(x, z), h = this.height(x, z);
      w[0] = 1; w[1] = smooth(-.1, .5, fbm(x * .03 + 7, z * .03, 3) + f * .35) * .8; w[2] = f * 3.4 * smooth(-.7, .1, n + .3); w[3] = 0; { const o = smooth(270, 300, x) * .42; w[4] = smooth(.8 + o * .75, 1.35 + o * .9, sl + n * (.25 + o * .7)) * 3; if (o) { w[1] += smooth(.3, .8, sl) * 1.3 * o; w[2] += smooth(.45, .9, sl) * 1.6 * o; } } w[5] = w[6] = w[7] = 0;
      const vd = Math.hypot(x - P.dorf.x, z - P.dorf.z), sd = Math.hypot(x - P.stadt.x, z - P.stadt.z), bd = Math.hypot(x - P.burg.x, z - P.burg.z);
      cover(3, smooth(30, 8, vd + n * 14) * .75); for (const q of ['hof1', 'hof2', 'hof3']) cover(3, smooth(15, 5, Math.hypot(x - P[q].x, z - P[q].z) + n * 7) * .85);
      cover(1, smooth(24, 14, Math.hypot(x - P.kloster.x, z - P.kloster.z) + n * 6) * .8); cover(3, smooth(19, 9, Math.hypot(x - P.lager.x, z - P.lager.z) + n * 8) * .9); cover(2, smooth(12, 6, Math.hypot(x - P.kreis.x, z - P.kreis.z) + n * 5) * .5);
      if (x > 44 && x < 160 && z > 0 && z < 124) cover(3, smooth(60, 47, Math.hypot((x - 101) * .97, z - 63) + n * 10) * .82);
      if (rd.d < 9) cover(3, smooth(rd.r.w + .9, rd.r.w - .7, rd.d + n * 1.5 + n2 * .35)); if (rd.r?.k === 'steinweg') cover(5, smooth(2.2, 1.2, rd.d + n * 1.4) * .7);
      cover(5, smooth(29, 22, sd + n * 9)); if (rd.r?.k === 'haupt' && sd < 50) cover(5, smooth(3.6, 2.4, rd.d + n));
      cover(3, Math.max(smooth(33, 27, bd + n * 5) * .82, smooth(52, 36, bd + n * 16 + n2 * 4) * .7)); cover(5, smooth(31, 25, bd + n * 7 + n2 * 3) * .35 + smooth(12, 6, Math.hypot(x - P.burg.x, z - (P.burg.z + 14)) + n * 5) * .5);
      const fd = fieldAt(x, z); if (fd) cover(6, smooth(.6, -.6, fd.e + n));
      cover(7, smooth(8.4, 6.2, dr + n * 1.6)); if (x < -230 && z < -170) cover(1, smooth(3, 0, h) * .55); for (const [q, r0, r1, l, k] of BODEN) { const P2 = P[q], e = Math.hypot(x - P2.x, z - P2.z) + n * 7; if (e < r0) cover(l, smooth(r0, r1, e) * k); } cover(3, smooth(10.5, 8, dr + n * 2.5) * smooth(5, 7, dr) * .6);
      const s = w[0] + w[1] + w[2] + w[3] + w[4] + w[5] + w[6] + w[7]; for (let q = 0; q < 4; q++) { A[k * 4 + q] = Math.round(w[q] / s * 255); B[k * 4 + q] = Math.round(w[q + 4] / s * 255); }
      D[k] = toH(clamp((w[0] + w[1] * .9) / s * 1.25 - w[2] / s * .24) * (h > WATER + .35 ? 1 : 0) * smooth(1.45, .85, sl) * clamp(.85 + n));
    }
    this.stoffe(A, B, D);
  }
  stoffe(A, B, D) {
    const mk = d => { const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }; this.A = mk(A); this.B = mk(B); this.sA = A; this.sB = B;
    // Höhe + Grasdichte für den Grasshader (halbe Genauigkeit, linear filterbar)
    const hf = new Uint16Array(S * S * 2), toH = THREE.DataUtils.toHalfFloat; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i; hf[k * 2] = toH(this.height((i + .5) / S * SIZE - HALF, (j + .5) / S * SIZE - HALF)); hf[k * 2 + 1] = D[k]; }
    this.HT = new THREE.DataTexture(hf, S, S, THREE.RGFormat, THREE.HalfFloatType); this.HT.magFilter = this.HT.minFilter = THREE.LinearFilter; this.HT.needsUpdate = true;
  }
  /** Befestigter oder ausgetretener Boden: Weg, Pflaster, Kies */
  pfad(x, z) { const i = clamp(((x + HALF) / SIZE * S) | 0, 0, S - 1), j = clamp(((z + HALF) / SIZE * S) | 0, 0, S - 1), k = (j * S + i) * 4; return this.sA[k + 3] + this.sB[k + 1] > 120; }
  /** Oberflächentyp für Schritte und Karte */
  surface(x, z) { const i = clamp(((x + HALF) / SIZE * S) | 0, 0, S - 1), j = clamp(((z + HALF) / SIZE * S) | 0, 0, S - 1), k = (j * S + i) * 4; if (this.sB[k + 1] > 110 || this.sB[k] > 140) return 'stone'; return 'grass'; }
  clearRect(x0, z0, x1, z1) { const c = SIZE / S; for (let j = Math.max(0, Math.floor((z0 + HALF) / c)); j <= Math.min(S - 1, (z1 + HALF) / c); j++) for (let i = Math.max(0, Math.floor((x0 + HALF) / c)); i <= Math.min(S - 1, (x1 + HALF) / c); i++) { this.HT.image.data[(j * S + i) * 2 + 1] = 0; this.bau[j * S + i] = 1; } }
  /** Kein Gras in Räumen: gedrehtes Rechteck mit Rand m */
  clearRaum(r, m = .45) { if (r.x < -HALF) return this.inselKahl((x, z) => { const dx = x - r.x, dz = z - r.z; return Math.abs(dx * r.c - dz * r.s) < r.hw + m && Math.abs(dx * r.s + dz * r.c) < r.hd + m; }); const c = SIZE / S, R = Math.hypot(r.hw, r.hd) + m; for (let j = Math.max(0, Math.floor((r.z - R + HALF) / c)); j <= Math.min(S - 1, (r.z + R + HALF) / c); j++) for (let i = Math.max(0, Math.floor((r.x - R + HALF) / c)); i <= Math.min(S - 1, (r.x + R + HALF) / c); i++) { const dx = (i + .5) * c - HALF - r.x, dz = (j + .5) * c - HALF - r.z; if (Math.abs(dx * r.c - dz * r.s) < r.hw + m && Math.abs(dx * r.s + dz * r.c) < r.hd + m) { this.HT.image.data[(j * S + i) * 2 + 1] = 0; this.bau[j * S + i] = 1; } } }
  /** Dasselbe auf der Rheininsel */
  inselKahl(f) { const q = this.inselD, N = 256; if (!q) return; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (f(lerp(INSEL.x0, INSEL.x1, (i + .5) / N), lerp(INSEL.z0, INSEL.z1, (j + .5) / N))) q[(j * N + i) * 2 + 1] = 0; this.HI.needsUpdate = true; }
  clearGrass(x, z, r) { if (x < -HALF) return this.inselKahl((a, b) => Math.hypot(a - x, b - z) < r + noise(a * .8, b * .8) * .5); const c = SIZE / S; for (let j = Math.floor((z - r + HALF) / c); j <= (z + r + HALF) / c; j++) for (let i = Math.floor((x - r + HALF) / c); i <= (x + r + HALF) / c; i++) if (i >= 0 && j >= 0 && i < S && j < S && Math.hypot((i + .5) * c - HALF - x, (j + .5) * c - HALF - z) < r) { const px = (i + .5) * c - HALF, pz = (j + .5) * c - HALF, k = r < 2 ? 0 : smooth(r * .62, r * .98, Math.hypot(px - x, pz - z) + noise(px * .45, pz * .45) * r * .22); /* weicher, unregelmäßiger Rand */ const D = this.HT.image.data, o = (j * S + i) * 2 + 1; D[o] = k ? THREE.DataUtils.toHalfFloat(THREE.DataUtils.fromHalfFloat(D[o]) * k) : 0; this.bau[j * S + i] = 1; } }
  idx(x, z) { return clamp(((z + HALF) / SIZE * S) | 0, 0, S - 1) * S + clamp(((x + HALF) / SIZE * S) | 0, 0, S - 1); }
  build(assets, U) {
    const g = new THREE.Group(), L = ['grass', 'moss', 'forest', 'path', 'rock', 'cobble', 'soil', 'pebble'], sz = assets.p.tex;
    const mat = this.mat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }); const alb = assets.array(L.map(n => 't_' + n), sz, true), nor = assets.array(L.map(n => 't_' + n + '_n'), sz, false);
    this.pf = { tP: { value: null }, uPk: { value: 0 }, uPy: { value: 0 }, uPM: { value: this.spM = new THREE.Matrix4() } };
    mat.onBeforeCompile = s => { Object.assign(s.uniforms, { uF: { value: FIELDS.map(f => new THREE.Vector4(f.x, f.z, f.r, Math.hypot(f.w, f.d) / 2 + 2)) }, tAlb: { value: alb }, tNor: { value: nor }, wA: { value: this.A }, wB: { value: this.B }, uWet: U.uWet, uRain: U.uRain, uTime: U.uTime, uWind: U.uWind, ...this.pf });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vWN=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray;uniform sampler2DArray tAlb,tNor;uniform sampler2D wA,wB;uniform float uWet,uRain,uTime,uPk,uPy,uWind;uniform sampler2D tP;uniform mat4 uPM;float gP=0.;uniform vec4 uF[${FIELDS.length}];varying vec3 vW;varying vec3 vWN;vec3 gN;float gR;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec2 tropf(vec2 p){vec2 s=vec2(0.);for(int k=0;k<3;k++){vec2 q=p*(2.6+float(k)*1.3)+float(k)*7.31,i=floor(q);float T=uTime*1.25+h21(i+3.)*9.,c=floor(T),u=T-c;vec2 e=fract(q)-.5-(vec2(h21(i+c+3.),h21(i+c+8.))-.5)*.4;float d=length(e),w=(d-u*.34)*30.;s+=e/max(d,.02)*exp(-w*w*.35)*cos(w*1.6)*(1.-u)*(1.-u);}return s;}`)
        .replace('#include <map_fragment>', `{vec2 su=(vW.xz+${HALF}.)/${SIZE}.;vec4 a=texture2D(wA,su),b=texture2D(wB,su);if(vW.x<-${HALF}.){float h=vW.y+vn(vW.xz*.35)*.5-.25,g=smoothstep(-.75,-.2,h);a=vec4(g*.75,g*.35*vn(vW.xz*.12),g*smoothstep(.55,.8,vn(vW.xz*.09+4.))*.8,(1.-g)*.2);b=vec4(0.,0.,0.,1.-g);}float w[8];w[0]=a.r;w[1]=a.g;w[2]=a.b;w[3]=a.a;w[4]=b.r;w[5]=b.g;w[6]=b.b;w[7]=b.a;
vec3 an=abs(vWN);vec2 fu=an.y>.7?vW.xz:an.x>an.z?vW.zy:vW.xy,fx=dFdx(vW.xz),fy=dFdy(vW.xz);{vec3 ax=dFdx(vW),ay=dFdy(vW);if(an.y<=.7){fx=an.x>an.z?ax.zy:ax.xy;fy=an.x>an.z?ay.zy:ay.xy;}}
float sc[8];sc[0]=.42;sc[1]=.3;sc[2]=.4;sc[3]=.36;sc[4]=.27;sc[5]=.36;sc[6]=.4;sc[7]=.45;vec2 uv=vW.xz,dx=dFdx(uv),dy=dFdy(uv);vec3 c=vec3(0.),n=vec3(0.);float t=0.,kb=0.;int ib=0;
float macro=vn(uv*.045)*.6+vn(uv*.17)*.4;
for(int i=0;i<8;i++){if(w[i]<.015)continue;float s=sc[i];vec2 U=fu,DX=fx,DY=fy;vec3 q=textureGrad(tAlb,vec3(U*s,float(i)),DX*s,DY*s).rgb;vec3 m=textureGrad(tNor,vec3(U*s,float(i)),DX*s,DY*s).rgb;
if(i<3){vec2 u2=mat2(.8,.6,-.6,.8)*fu*s*.31;q=mix(q,textureGrad(tAlb,vec3(u2,float(i)),fx*s*.31,fy*s*.31).rgb,.42);}
float lum=dot(q,vec3(.33));float k=pow(w[i],1.4)*(.35+lum*1.6);if(k>kb){kb=k;ib=i;}c+=q*k;n+=vec3(m.rg*2.-1.,m.b)*k;t+=k;}
c/=t;n/=t;{float nah=1.-smoothstep(3.,13.,length(vViewPosition));if(nah>0.){float s=sc[ib]*3.7,li=ib==5?4.:float(ib);vec2 ud=mat2(.6,-.8,.8,.6)*fu*s;mat2 M=mat2(.6,-.8,.8,.6);vec3 q=textureGrad(tAlb,vec3(ud,li),M*fx*s,M*fy*s).rgb,m=textureGrad(tNor,vec3(ud,li),M*fx*s,M*fy*s).rgb*2.-1.;float l=dot(q,vec3(.33)),g=dot(c,vec3(.33));c*=mix(1.,clamp(l/max(g,.03),.45,1.9),nah*.55);n.xy+=m.rg*.55*nah;}}
if(a.b>.06){float f1=vn(uv*.6+31.),f2=vn(uv*2.3+11.),f3=vn(uv*7.);float mo=smoothstep(.56,.74,vn(uv*.24+3.)*.7+f2*.3)*smoothstep(.1,.5,a.b);vec3 la=mix(vec3(.17,.085,.03),vec3(.3,.19,.07),f2);la=mix(la,vec3(.085,.05,.028),smoothstep(.5,.8,f1));c=mix(c,la*(.45+dot(c,vec3(.33))*4.2)*(.75+.5*f3),smoothstep(.12,.6,a.b)*.8);c=mix(c,vec3(.075,.125,.02)*(.6+.8*f3)*(.7+dot(c,vec3(.33))*3.4),mo*.85);}
if(b.b>.05){for(int i=0;i<${FIELDS.length};i++){vec2 r=vW.xz-uF[i].xy;if(dot(r,r)>uF[i].w*uF[i].w)continue;vec2 d=vec2(cos(uF[i].z),-sin(uF[i].z));float x=dot(r,d)*6.2832/.82+vn(uv*.5)*1.2,k=smoothstep(.1,.6,b.b)*(1.-smoothstep(30.,75.,length(vViewPosition)));float fu2=sin(x);c*=mix(vec3(1.),mix(vec3(.42,.44,.46),vec3(.98,.95,.86),smoothstep(-.8,.7,fu2)),k);n.xy+=vec2(-d.x,d.y)*cos(x)*.8*k;break;}c*=vec3(.82,.93,1.02);}
c*=mix(.74,1.22,macro);float gr=a.r+a.g;if(gr>.1)c*=1.+gr*.3*min(uWind,1.6)*smoothstep(6.,30.,length(vViewPosition))*(smoothstep(.46,.78,vn(vec2(dot(uv,vec2(.078,.044))-uTime*.55,dot(uv,vec2(-.0147,.0261)))))-.3);c=mix(c,c*vec3(1.07,1.02,.8),gr*smoothstep(.5,.85,vn(uv*.021+7.)));
float wet=uWet*(1.-.4*n.b);diffuseColor.rgb=c*mix(1.,.62,wet);gN=vec3(n.x,0.,-n.y);gR=mix(clamp(n.b*1.1+.2,.72,1.),.32,wet*.75);
float ds=length(vViewPosition);if(uWet>.05&&ds<90.){float pf=clamp(a.a*1.1+b.g+b.b*.7+a.b*.35+(a.r+a.g)*.22,0.,1.)*smoothstep(.965,.992,normalize(vWN).y),pn=vn(uv*.27+17.)*.6+vn(uv*.9+5.)*.27+(1.-smoothstep(.02,.3,dot(c,vec3(.33))))*.17;float th=mix(.95,.57,uWet)+(1.-pf)*.3,P=smoothstep(th,th+.05,pn)*(1.-smoothstep(60.,90.,ds)),ra=smoothstep(th-.09,th,pn)*pf;diffuseColor.rgb*=mix(1.,.8,ra)*mix(1.,.42,P);gR=mix(gR,.2,ra*.6);gR=mix(gR,.045,P);vec2 r=uRain>.05&&ds<24.?tropf(uv)*uRain*(1.-ds/24.):vec2(0.);r+=(vec2(vn(uv*2.+uTime*.6),vn(uv*2.3-uTime*.5))-.5)*.035;gN=mix(gN,vec3(r.x,0.,r.y)*.32,P);gP=P;}}`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
if(gP>.01){float ds=length(vViewPosition),k=uPk>.5?smoothstep(.45,.2,abs(vW.y-uPy)):0.;reflectedLight.indirectSpecular*=1.-gP*mix(.35+.5*smoothstep(10.,40.,ds),1.,k);if(k>.01){vec4 q=uPM*vec4(vW.x,uPy,vW.z,1.);vec2 w=q.xy/q.w+gN.xz*vec2(.22,.4);float F=.04+.96*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.);reflectedLight.indirectSpecular+=min(texture2D(tP,clamp(w,.002,.998)).rgb,vec3(6.))*min(F*1.15+.1,1.)*gP*k;}}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
        .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(normalize(normalize(vWN)+gN*1.15),0.)).xyz);'); };
    const W = N + 1, C = 14, Q = N / C; const nor3 = (i, j) => { const h = (a, b) => this.H[clamp(b, 0, N) * W + clamp(a, 0, N)]; const v = [h(i - 1, j) - h(i + 1, j), 2 * CELL, h(i, j - 1) - h(i, j + 1)], l = Math.hypot(...v); return v.map(q => q / l); };
    this.chunks = [];
    for (let cj = 0; cj < C; cj++) for (let ci = 0; ci < C; ci++) { const lods = [1, 2, 4].map(st => { const p = [], n = [], ix = [], q = Q / st, R = q + 1; for (let j = 0; j <= q; j++) for (let i = 0; i <= q; i++) { const gi = ci * Q + i * st, gj = cj * Q + j * st; p.push(gi * CELL - HALF, this.H[gj * W + gi], gj * CELL - HALF); n.push(...nor3(gi, gj)); }
        for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) { const a = j * R + i; ix.push(a, a + R, a + 1, a + 1, a + R, a + R + 1); }
        const edge = (f) => { for (let i = 0; i < q; i++) { const a = f(i), b = f(i + 1), o = p.length / 3; p.push(p[a * 3], p[a * 3 + 1] - 1.2, p[a * 3 + 2], p[b * 3], p[b * 3 + 1] - 1.2, p[b * 3 + 2]); n.push(...n.slice(a * 3, a * 3 + 3), ...n.slice(b * 3, b * 3 + 3)); ix.push(a, b, o, b, o + 1, o); } };
        edge(i => q - i); edge(i => q * R + i); edge(i => i * R); edge(i => (q - i) * R + q);
        const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); ge.setIndex(ix); ge.computeBoundingSphere(); return ge; });
      const m = new THREE.Mesh(lods[0], mat); m.receiveShadow = true; m.matrixAutoUpdate = false; g.add(m); this.chunks.push({ m, lods, x: (ci + .5) * Q * CELL - HALF, z: (cj + .5) * Q * CELL - HALF }); }
    { // Insel im Rhein, eigenes Netz mit demselben Boden
      const p = [], n = [], ix = [], d = 1.55, nx = Math.ceil((INSEL.x1 - INSEL.x0) / d), nz = Math.ceil((INSEL.z1 - INSEL.z0) / d); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = INSEL.x0 + i * d, z = INSEL.z0 + j * d, a = inselH(x - .7, z) - inselH(x + .7, z), b = inselH(x, z - .7) - inselH(x, z + .7), l = Math.hypot(a, 1.4, b); p.push(x, inselH(x, z), z); n.push(a / l, 1.4 / l, b / l); if (i < nx && j < nz) { const k = j * (nx + 1) + i; ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } }
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); ge.setIndex(ix); const m = this.inselM = new THREE.Mesh(ge, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; g.add(m);
      const IN = 256, q = this.inselD = new Uint16Array(IN * IN * 2), toH = THREE.DataUtils.toHalfFloat; for (let j = 0; j < IN; j++) for (let i = 0; i < IN; i++) { const x = lerp(INSEL.x0, INSEL.x1, (i + .5) / IN), z = lerp(INSEL.z0, INSEL.z1, (j + .5) / IN), h = inselH(x, z); q[(j * IN + i) * 2] = toH(h); q[(j * IN + i) * 2 + 1] = toH(smooth(WATER + .3, WATER + .95, h) * clamp(.8 + noise(x * .13, z * .13) * .6)); } const t = this.HI = new THREE.DataTexture(q, IN, IN, THREE.RGFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    }
    this.group = g; g.add(this.water(U)); return g;
  }
  update(cx, cz, far) { for (const c of this.chunks) { const d = Math.hypot(c.x - cx, c.z - cz); c.m.visible = d < far + 40; c.m.geometry = c.lods[d < 75 ? 0 : d < 170 ? 1 : 2];  } }
  water(U) {
    const p = [], a = [], ix = [], X = 12; let r = 0; for (let z = -HALF; z <= HALF; z += 3, r++) for (let i = 0; i <= X; i++) { const x = riverX(z) + (i / X * 2 - 1) * 12.5; p.push(x, WATER, z); a.push(WATER - this.height(x, z)); }
    for (let j = 0; j < r - 1; j++) for (let i = 0; i < X; i++) { const k = j * (X + 1) + i; ix.push(k, k + X + 1, k + 1, k + 1, k + X + 1, k + X + 2); }
    const netz = (x0, x1, z0, z1, nx, nz, tief) => { const o = p.length / 3; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = lerp(x0, x1, i / nx), z = lerp(z0, z1, j / nz); p.push(x, WATER, z); a.push(x < -HALF + 1 || Math.abs(z) > HALF - 1 ? tief : WATER - this.height(x, z) + smooth(-390, -413, x) * 2.6); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = o + j * (nx + 1) + i; ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } };
    for (const [x, z, u, v] of SEEN) netz(x - u - 5, x + u + 5, z - v - 5, z + v + 5, Math.ceil(u / 1.1), Math.ceil(v / 1.1), 1); netz(-HALF, -366, -HALF, HALF, 27, 280, 4.3); { const X = [-760, -700, -640, -590], Z = [-900, -700, -500, -350, -220, -120, -50]; for (let x = INSEL.x0; x < INSEL.x1; x += 2) X.push(x); X.push(INSEL.x1, -HALF); for (let z = INSEL.z0; z < INSEL.z1; z += 2.4) Z.push(z); Z.push(INSEL.z1, 230, 320, 420, 560, 720, 900); const tiefe = d => d + smooth(.45, 1.7, d) * 2.6, o = p.length / 3, nx = X.length; for (const z of Z) for (const x of X) { p.push(x, WATER, z); a.push(x > INSEL.x0 && x < INSEL.x1 && z > INSEL.z0 && z < INSEL.z1 ? tiefe(WATER - inselH(x, z)) : 4.3); } for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < nx - 1; i++) { const k = o + j * nx + i; ix.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(a, 1)); g.setIndex(ix); g.computeBoundingSphere();
    // kachelbare Wellennormalen
    const T = 256, d = new Uint8Array(T * T * 4), R = rng(5), W = Array.from({ length: 26 }, () => { const fx = Math.round((R() - .5) * 16), fy = Math.round((R() - .5) * 16) || 1; return [fx, fy, R() * 6.28, 1 / Math.hypot(fx, fy)]; }); for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { let nx = 0, ny = 0; for (const [fx, fy, ph, am] of W) { const c = Math.cos((x * fx + y * fy) / T * 6.2832 + ph) * am; nx += c * fx; ny += c * fy; } const l = Math.hypot(nx * .13, ny * .13, 1), k = (y * T + x) * 4; d[k] = 127.5 - nx * .13 / l * 127; d[k + 1] = 127.5 - ny * .13 / l * 127; d[k + 2] = 127.5 + 127 / l; d[k + 3] = 255; }
    const nt = new THREE.DataTexture(d, T, T); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.magFilter = THREE.LinearFilter; nt.minFilter = THREE.LinearMipmapLinearFilter; nt.generateMipmaps = true; nt.needsUpdate = true;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), tN: { value: nt }, tS: { value: null }, uSM: { value: this.spM }, uS: { value: 0 }, uWe: { value: Array.from({ length: 10 }, () => new THREE.Vector4()) }, uWn: { value: 0 }, uRg: { value: 0 }, uLa: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, uLn: { value: 0 }, uT: U.uTime, uSun: U.uSun, uSunC: U.uSunC, uZen: U.uZen, uHor: U.uHor, uWet: U.uWet },
      vertexShader: `attribute float aD;varying float vD;varying vec3 vP;\n#include <fog_pars_vertex>\nvoid main(){vD=aD;vP=position;vec4 mvPosition=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
      fragmentShader: `uniform sampler2D tN,tS;uniform mat4 uSM;uniform float uT,uWet,uS,uRg;uniform vec4 uWe[10],uLa[8];uniform int uWn,uLn;uniform vec3 uSun,uSunC,uZen,uHor;varying float vD;varying vec3 vP;\n#include <common>\n#include <fog_pars_fragment>
float wh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 ring(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float h=wh(i),T=uT*1.5+h*9.,n=floor(T),u=T-n;vec2 r=f-(vec2(wh(i+n*.71),wh(i+n*1.37+5.))-.5)*.5;float l=length(r),e=l-u*.36;return r/max(l,.01)*sin(e*52.)*exp(-e*e*170.)*(1.-u);}
vec2 kiel(vec2 p){vec2 g=vec2(0.);for(int i=0;i<10;i++){if(i>=uWn)break;vec4 w=uWe[i];vec2 r=p-w.xy;float l=length(r);if(l>8.)continue;vec2 d=vec2(sin(w.z),cos(w.z)),s=vec2(d.y,-d.x);float a=-dot(r,d),b=dot(r,s),v=w.w,k=smoothstep(-.15,.35,a)*exp(-max(a,0.)*.42)*min(v,1.6),q=abs(b)-a*.34-.06;g+=s*sign(b)*sin(q*17.)*exp(-q*q*(16./(1.+max(a,0.)*.5)))*k*1.5;g+=r/max(l,.05)*sin(l*15.-uT*6.5)*exp(-l*1.7)*min(.75,.2+.5*v);}return g;}
void main(){if(vD<-.02)discard;vec2 f=vec2(.0,-1.);vec2 u=vP.xz;vec3 n=texture2D(tN,u*.11+f*uT*.06).xyz+texture2D(tN,u.yx*.23+f.yx*uT*.09).xyz+texture2D(tN,u*.51+f*uT*.17).xyz*(.5+uWet)-vec3(1.25+.5*uWet);float ds=distance(cameraPosition,vP);if(uRg>.02&&ds<26.)n.xy+=(ring(u*2.4)+ring(u*3.7+7.)+ring(u*5.3+3.))*1.5*uRg*(1.-ds/26.);if(uWn>0&&ds<48.)n.xy+=kiel(u)*(1.+ds*.03);n=normalize(vec3(n.x,3.3+min(7.,ds*.09)-1.2*uWet,n.y));
vec3 V=normalize(cameraPosition-vP);float F=.03+.97*pow(1.-max(dot(V,n),0.),4.);vec3 R=reflect(-V,n);vec3 sky=mix(uHor,uZen,pow(clamp(R.y,0.,1.),.55));if(uS>.5){vec4 q=uSM*vec4(vP,1.);vec2 w=q.xy/q.w+n.xz*vec2(.16,.3)*(.35+.65*smoothstep(0.,1.,vD));sky=texture2D(tS,clamp(w,.002,.998)).rgb;}
float sp=pow(max(dot(R,uSun),0.),220.);vec3 deep=mix(vec3(.018,.05,.05),vec3(.012,.031,.034),smoothstep(1.6,4.,vD)),shal=vec3(.11,.13,.085);float light=dot(uHor,vec3(.33))*1.1+.02;vec3 c=mix(shal,deep,smoothstep(0.,1.5,vD))*light*2.2;c=mix(c,sky*.92,F);c+=uSunC*sp*2.2;for(int i=0;i<8;i++){if(i>=uLn)break;vec3 q=uLa[i].xyz-vP;float d2=dot(q,q);q*=inversesqrt(d2);float g=max(dot(R,q),0.);c+=vec3(1.,.55,.22)*uLa[i].w*(pow(g,420.)*2.6+pow(g,60.)*.16)/(1.+d2*.0016)+vec3(1.,.6,.3)*uLa[i].w*.05*max(q.y,0.)/(.6+d2*.12);}
float e=texture2D(tN,u*.35+f*uT*.12).x;float foam=smoothstep(.2,.0,vD+(e-.5)*.46)*(.16+.84*smoothstep(.42,.66,texture2D(tN,u*.045+f*uT*.013).x*.6+e*.4));c=mix(c,vec3(.8)*light*1.6,foam*.5);float al=clamp(smoothstep(0.,.9,vD)*.82+F*.5+foam*.4,0.,.97);al=mix(al,1.,smoothstep(1.7,3.9,vD));gl_FragColor=vec4(c,al);\n#include <fog_fragment>\n}` });
    const w = this.wmesh = new THREE.Mesh(g, m); w.renderOrder = 3; return w;
  }
  grass(preset, U, assets) {
    const R = rng(11), group = new THREE.Group();
    const make = (count, rad, blades, seg, h, w, flower, nah = 0) => {
      const p = [], n = [], c = [], ix = [], y = []; for (let b = 0; b < blades; b++) { const a = R() * 6.28, ox = (R() - .5) * .5, oz = (R() - .5) * .5, H = h * (.55 + R() * .6), lean = (.15 + R() * .4) * H, W = w * (.7 + R() * .5), ca = Math.cos(a), sa = Math.sin(a), o = p.length / 3; for (let s = 0; s <= seg; s++) { const t = s / seg, bw = W * (1 - t ** 1.6), l = lean * t * t; const yy = H * t * (1 - .12 * t); if (s < seg) { p.push(ox + ca * bw - sa * l, yy, oz + sa * bw + ca * l, ox - ca * bw - sa * l, yy, oz - sa * bw + ca * l); y.push(t, t); n.push(-sa * .3, 1, ca * .3, -sa * .3, 1, ca * .3); c.push(0, 0); } else { p.push(ox - sa * l, yy, oz + ca * l); y.push(1); n.push(-sa * .3, 1, ca * .3); c.push(0); } if (s < seg - 1) { const q = o + s * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } else if (s === seg - 1) { const q = o + s * 2; ix.push(q, q + 1, q + 2); } }
        if (flower) { const fx = ox - sa * lean, fz = oz + ca * lean, fy = H * .88, k = p.length / 3; p.push(fx, fy, fz); n.push(0, 1, 0); y.push(1); c.push(2); for (let i = 0; i < 10; i++) { const q = i / 10 * 6.28, r = i % 2 ? .022 : .062; p.push(fx + Math.cos(q) * r, fy + (i % 2 ? 0 : .022), fz + Math.sin(q) * r); n.push(0, 1, 0); y.push(1); c.push(1); } for (let i = 0; i < 10; i++) ix.push(k, k + 1 + (i + 1) % 10, k + 1 + i); } }
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('aY', new THREE.Float32BufferAttribute(y, 1)); g.setAttribute('aC', new THREE.Float32BufferAttribute(c, 1)); g.setIndex(ix);
      const o = new Float32Array(count * 4); for (let i = 0; i < count; i++) o.set([R(), R(), R(), R()], i * 4); g.setAttribute('aI', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = count;
      const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, color: 0xffffff }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { tH: { value: this.HT }, tHI: { value: this.HI }, uT: U.uTime, uC: nah ? U.uGN : U.uGC, uPl: U.uPl, uWind: U.uWind, uR: { value: rad } });
        s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aI;attribute float aY,aC;uniform sampler2D tH,tHI;uniform float uT,uR,uWind;uniform vec2 uC;uniform vec3 uPl;varying vec3 vCol;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float v1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`)
          .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(normal.x,1.6,normal.z));')
          .replace('#include <begin_vertex>', `vec2 sp=aI.xy*uR*2.;vec2 w=mod(sp-uC+uR,uR*2.)-uR+uC;vec4 hd=w.x<-${HALF}.?texture2D(tHI,(w-vec2(${INSEL.x0}.,${INSEL.z0}.))/vec2(${INSEL.x1 - INSEL.x0}.,${INSEL.z1 - INSEL.z0}.)):texture2D(tH,(w+${HALF}.)/${SIZE}.);float dd=distance(w,uC)/uR;float cl=v1(w*.22+3.);float s=smoothstep(.02,.24,hd.g-aI.w*.26)*(1.-smoothstep(.72,1.,dd))*(.55+.75*cl)*(.75+.5*aI.z);
float a=aI.z*6.28;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 q=position*s;q.xz=r*q.xz;float bend=aY*aY*s,bo=smoothstep(.46,.78,v1(vec2(dot(w,vec2(.078,.044))-uT*.55,dot(w,vec2(-.0147,.0261)))))*min(uWind,1.6);float wv=sin(uT*1.7+w.x*.35+w.y*.22)+.5*sin(uT*3.9+w.x*.9-w.y*.6);q.xz+=vec2(.09,.05)*wv*bend*uWind+vec2(.27,.15)*bo*bend*(1.+.25*sin(uT*7.+aI.z*30.));q.y*=1.-.13*bo*aY;
vec2 pd=w+q.xz-uPl.xz;float pl=length(pd);q.xz+=pd/max(pl,.05)*smoothstep(.9,.1,pl)*aY*.4;q.y*=1.-.5*smoothstep(.7,.1,pl);
{float ck=length(w+q.xz-cameraPosition.xz);q.y=min(q.y,max(.05,cameraPosition.y-hd.r-.5+ck*.3));}
if(s<.06)q=vec3(0.,-9.,0.);vec3 transformed=vec3(w.x+q.x,hd.r+q.y-.03,w.y+q.z);
vec3 g1=vec3(.085,.115,.03),g2=vec3(.34,.4,.11),dry=vec3(.5,.42,.19);${nah ? 's*=1.15-.5*cl;' : ''}vCol=mix(g1,mix(g2,dry,smoothstep(.45,.9,v1(w*.06))*.7+aI.w*.15),aY)*(.8+.4*cl)*(1.+.55*bo*aY);
if(aC>1.5)vCol=vec3(.75,.5,.05);else if(aC>.5){float k=v1(w*.09+20.);vCol=k<.42?vec3(.82,.82,.78):k<.56?vec3(.62,.12,.1):k<.68?vec3(.22,.22,.6):vec3(.85,.68,.08);}`);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCol;').replace('#include <map_fragment>', 'diffuseColor.rgb=vCol;').replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
      const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.receiveShadow = true; me.matrixAutoUpdate = false; group.add(me); return me; };
    this.gMesh = make(preset.grass, preset.grassR, 6, 3, .56, .016, false); this.fMesh = make(preset.flowers, preset.grassR * .9, 2, 2, .4, .009, true); 
    this.nMesh = make(preset.grass2, preset.grassN, 9, 3, .36, .0075, false, 1); group.add(this.laub(U, preset.grass2 ? 20000 : 0, preset.grassN * 1.15)); this.gras = [this.gMesh, this.fMesh, this.nMesh, this.lMesh].map(m => [m.geometry, m.geometry.instanceCount]); return group;
  }
  /** Laubstreu im Wald: gewölbte Blätter um die Figur; wer hindurchläuft, wirbelt sie auf */
  laub(U, n, rad) {
    const R = rng(77), g = new THREE.InstancedBufferGeometry(), P = [], ix = []; const L = [[0, -.5], [.17, -.28], [.27, .02], [.16, .3], [0, .52]]; L.forEach(([w, z], i) => { const y = .1 * Math.cos(z * 3); P.push(-w, y + w * .45, z, 0, y, z, w, y + w * .45, z); if (i) { const o = i * 3; ix.push(o - 3, o, o - 2, o, o + 1, o - 2, o - 2, o + 1, o - 1, o + 1, o + 2, o - 1); } });
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); const a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = R(); g.setAttribute('aI', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; this.lauf = { value: 0 };
    const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { tH: { value: this.HT }, wA: { value: this.A }, uT: U.uTime, uC: U.uGN, uPl: U.uPl, uLau: this.lauf });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aI;uniform sampler2D tH,wA;uniform float uT,uLau;uniform vec2 uC;uniform vec3 uPl;varying vec3 vCol;mat3 dre;`).replace('#include <beginnormal_vertex>', `float a=aI.z*6.283,ne=(aI.w-.5)*1.1,ca=cos(a),sa=sin(a),cn=cos(ne),sn=sin(ne);dre=mat3(ca,0.,-sa,0.,1.,0.,sa,0.,ca)*mat3(1.,0.,0.,0.,cn,sn,0.,-sn,cn);vec3 objectNormal=normalize(dre*normal+vec3(0.,.6,0.));`)
        .replace('#include <begin_vertex>', `const float RR=${rad.toFixed(2)};vec2 sp=aI.xy*RR*2.,w=mod(sp-uC+RR,RR*2.)-RR+uC;vec2 su=(w+${HALF}.)/${SIZE}.;float wa=texture2D(wA,su).b,h=texture2D(tH,su).r,dd=distance(w,uC)/RR;float da=step(.1+fract(aI.z*7.3)*.55,wa)*(1.-smoothstep(.75,1.,dd));vec2 hq=floor(w*.9);float haufen=fract(sin(dot(hq,vec2(12.9,78.2)))*43758.5);float fa=step(.995,aI.w);da*=max(fa,step(aI.w,.35+.65*haufen));float s=(.06+.065*fract(aI.w*13.7))*da;vec3 q=dre*position*s;float pd=distance(w,uPl.xz),k=smoothstep(.95,.15,pd)*uLau;float hu=k*abs(sin(uT*(4.+3.*aI.z)+aI.w*20.))*(.1+.32*fract(aI.z*3.1));q.xz+=normalize(w-uPl.xz+.001)*k*.25;if(fa>.5){float fz=fract(aI.z*7.7-uT*(.07+.03*aI.x)),sw=uT*(1.3+aI.y)+aI.z*40.;hu=fz*7.5;q.xz+=vec2(sin(sw),cos(sw*.8))*.35*min(1.,fz*9.);}
vec3 transformed=da<.01?vec3(0.,-90.,0.):vec3(w.x+q.x,h+q.y+.006+hu,w.y+q.z);float f=fract(aI.w*5.3);vCol=f<.42?vec3(.2,.105,.04):f<.68?vec3(.34,.2,.06):f<.84?vec3(.38,.13,.03):f<.95?vec3(.5,.37,.08):vec3(.2,.24,.06);vCol*=.7+.6*fract(aI.z*9.7);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCol;').replace('#include <map_fragment>', 'diffuseColor.rgb=vCol;'); };
    const o = this.lMesh = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; o.matrixAutoUpdate = false; return o;
  }
  /** Ferne Bergkette: Ring um die Region mit eigener Luftperspektive */
  berge(U) {
    const A = 320, Q = 52, p = [], n = [], ix = [], rg = (x, z, o) => { let s = 0, a = .55, f = 1; for (let i = 0; i < o; i++) { const v = 1 - Math.abs(noise(x * f + i * 7.3, z * f + i * 3.1)); s += a * v * v; a *= .5; f *= 2.07; } return s; };
    const hf = (x, z) => { const m = Math.max(Math.abs(x), Math.abs(z)), r = Math.hypot(x, z); if (m < 410 || x < -400 && x > -760) return -14; const rand = x < 0 && Math.abs(z) < 900 && x < -760 ? smooth(-760, -900, x) : smooth(410, 500, m); const k = smooth(300, 900, r), t = smooth(-.35, .35, noise(x * .0011 + 4, z * .0011 + 2)); const w = smooth(-.25, -.8, x / r), ost = smooth(.2, .7, x / r); const hill = (14 + 16 * smooth(420, 640, r) + fbm(x * .008, z * .008, 4) * 22) * (1 - w * .92) + ost * 46 * smooth(418, 560, r); return lerp(-14, hill + k * (rg(x * .0026 + 11, z * .0026 + 5, 5) ** 1.75 * (130 + 120 * t)) * (1 - w * .72) * (1 - .35 * ost) * (.34 + .66 * smooth(-.1, .6, x / r)), rand); };
    for (let j = 0; j <= Q; j++) { const r = 418 * Math.pow(1700 / 418, j / Q); for (let i = 0; i <= A; i++) { const a = i / A * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, e = r * .012; p.push(x, hf(x, z), z); const v = new THREE.Vector3(hf(x - e, z) - hf(x + e, z), 2 * e, hf(x, z - e) - hf(x, z + e)).normalize(); n.push(v.x, v.y, v.z); } }
    for (let j = Q - 1; j >= 0; j--) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix);
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthWrite: false, fog: false, uniforms: { uSun: U.uSun, uSunC: U.uSunC, uHor: U.uHor, uZen: U.uZen, uNight: U.uNight, uD: U.uDunst, uWs: U.uWs, uUn: { value: -99 } },
      vertexShader: 'uniform float uUn;varying vec3 vP,vN;void main(){vP=position;vN=normal;vec4 q=projectionMatrix*viewMatrix*vec4(position,1.);if(uUn>-90.)q.z=q.w*.9999;else q.z=min(q.z,q.w*.99996);gl_Position=q;}',
      fragmentShader: `uniform vec3 uSun,uSunC,uHor,uZen;uniform float uNight,uD,uUn;uniform vec2 uWs;varying vec3 vP,vN;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){if(vP.y<uUn)discard;float a=n(vP.xz*.05)*.6+n(vP.xz*.21)*.4,b=n(vP.xz*.013+vP.y*.02);vec3 N=normalize(vN+vec3(a-.5,0.,n(vP.zx*.06)-.5)*.55);float s=N.y;vec3 c=mix(vec3(.045,.07,.025),vec3(.1,.13,.045),a);c=mix(c,vec3(.23,.22,.2)*(.7+.6*a),smoothstep(.0,30.,vP.y-80.-50.*b+(1.-s)*80.));c=mix(c,vec3(.86,.89,.95),smoothstep(0.,40.,vP.y-150.-50.*b)*smoothstep(.3,.62,s));
vec3 L=uSunC*max(dot(N,uSun),0.)*2.6*(1.-uNight*.7)+mix(uHor,uZen,.4)*(.55+.3*s);{vec2 q=(vP.xz+vec2(1.,.5)*uWs.x-uSun.xz/max(uSun.y,.25)*vP.y)*.0034;L*=1.-uWs.y*.8*smoothstep(.44,.62,n(q)*.65+n(q*2.7+3.)*.35);}c*=L*.62;vec3 v=vP-cameraPosition;float d=length(v);vec3 V=v/d;float f=1.-exp(-(d*.0011+.28)*uD)*(1.-.35*exp(-max(vP.y,0.)*.02)*min(uD,1.));vec3 at=mix(uHor,uZen,.18+.5*max(V.y,0.))*.94+uSunC*pow(max(dot(V,uSun),0.),6.)*.14*(1.-uNight);gl_FragColor=vec4(mix(c,at,clamp(f,0.,1.)),1.);}` });
    const w = new THREE.Mesh(g, m); w.frustumCulled = false; w.matrixAutoUpdate = false; w.renderOrder = 2.5; return w;
  }
}
