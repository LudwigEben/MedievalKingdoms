// Am Amboss zuschlagen: Der Schmied führt die Zange und zeigt mit dem kleinen Hammer an, der Zuschläger schwingt den großen. Gesprochen wird nur, solange das Eisen im Feuer liegt
import * as THREE from 'three'; import { Sicht } from './guss-spiele.js'; import { bei, fassen, rechts, vorn } from './tun.js'; import { clamp, damp, smooth, wrapA } from './util.js'; import { abschrotM, hammerM, zangeM } from './schmiedezeug.js';
const V3 = THREE.Vector3, V = (x = 0, y = 0, z = 0) => new V3(x, y, z), PI = Math.PI, R = Math.random, { sin, cos, min, max, exp, abs } = Math, UP = V(0, 1, 0);
/** Farbe glühenden Eisens bei T Grad: dunkelrot, kirschrot, orange, dottergelb, weiß */
const glut = (T, o, i) => { const k = clamp((T - 500) / 800, 0, 1.05), I = T < 500 ? 0 : .035 + 3.6 * Math.pow(k, 1.9); o[i] = I; o[i + 1] = I * (.025 + .62 * k * k); o[i + 2] = I * (.003 + .3 * k * k * k * k); };
const N = 44, E = 8, RING = [[-1, .2], [-.72, 0], [.72, 0], [1, .2], [1, .8], [.72, 1], [-.72, 1], [-1, .8]];
/** Das Eisen: zwei Hälften nebeneinander, die erst der Keil trennt. Jede Stelle hat Breite, Dicke, Krümmung und Wärme; geschlagenes Eisen wird dünner, breiter und länger, die Menge bleibt gleich */
export class Band {
  constructor(form) {
    this.b = new Float32Array(N).fill(.027); this.d = new Float32Array(N).fill(.026); this.ds = new Float32Array(N).fill(.3 / (N - 1)); this.k = [new Float32Array(N), new Float32Array(N)]; this.T = new Float32Array(N); this.sp = N; this.ne = Float32Array.from({ length: N * E }, () => R());
    for (const n in form || {}) if (n === 'k') form.k.forEach((q, i) => this.k[i].set(q)); else if (n === 'sp') this.sp = form.sp; else this[n].set(form[n]);
    const g = this.geo = new THREE.BufferGeometry(), M = (N + 2) * E * 2; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(M * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(M * 3), 3)); const ix = []; for (let h = 0; h < 2; h++) for (let i = 0; i < N + 1; i++) for (let j = 0; j < E; j++) { const a = (h * (N + 2) + i) * E + j, b = (h * (N + 2) + i) * E + (j + 1) % E; ix.push(a, a + E, b, b, a + E, b + E); } g.setIndex(ix);
    this.m = new THREE.Mesh(g, this.mat = new THREE.MeshStandardMaterial({ color: 0x33302e, roughness: .72, metalness: .45 })); this.m.castShadow = true; this.gl = new THREE.Mesh(g, this.gmat = new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); this.gl.renderOrder = 1; this.g = new THREE.Group(); this.g.add(this.m, this.gl); for (const m of [this.m, this.gl]) m.frustumCulled = false; this.bau();
  }
  get L() { let s = 0; for (let i = 1; i < N; i++) s += this.ds[i]; return s; }
  ort(i) { let s = 0; for (let j = 1; j <= i; j++) s += this.ds[j]; return s; }
  bei(s) { let q = 0; for (let j = 1; j < N; j++) { q += this.ds[j]; if (q >= s) return j; } return N - 1; }
  heiss(T, ganz) { for (let i = 0; i < N; i++) this.T[i] = max(this.T[i], T * (ganz ? 1 : .42 + .58 * smooth(.02, .4, i / N))); }
  /** Schlag auf die Stelle s, Wucht k */
  schlag(s, k) { let q = 0; for (let i = 0; i < N; i++) { q += i ? this.ds[i] : 0; const w = exp(-(((q - s) / .042) ** 2)) * k; if (w < .004) continue; const d = max(.0085, this.d[i] * (1 - .17 * w)), f = this.d[i] / d; this.d[i] = d; this.b[i] *= Math.pow(f, .42); this.ds[i] *= Math.pow(f, .58); } this.bau(); }
  kuehl(dt, auf = 1) { for (let i = 0; i < N; i++) { const T = this.T[i]; if (T > 60) this.T[i] = T - dt * .62 * auf * Math.pow(T / 1000, 4) / (this.d[i] + .02) - dt * T * .002; } this.farbe(); }
  bau() {
    const P = this.geo.attributes.position; for (let h = 0; h < 2; h++) { const v = h ? -1 : 1, K = this.k[h]; let x = 0, z = 0, a = 0; const o = h * (N + 2) * E; for (let i = 0; i < N; i++) { if (i) { a += v * K[i] * this.ds[i]; x += cos(a) * this.ds[i]; z += sin(a) * this.ds[i]; } const br = this.b[i] / 4, sch = i > N - 5 ? 1 - .1 * (i - N + 5) : 1, zz = (i < this.sp ? 1 : 1) * v * br; for (let j = 0; j < E; j++) { const l = zz + RING[j][0] * br * sch, y = RING[j][1] * this.d[i], n = o + (i + 1) * E + j; P.setXYZ(n, x - sin(a) * l, y, z + cos(a) * l); if (!i || i === N - 1) P.setXYZ(o + (i ? N + 1 : 0) * E + j, x - sin(a) * zz + (i ? cos(a) * .003 : 0), this.d[i] / 2, z + cos(a) * zz + (i ? sin(a) * .003 : 0)); } } } P.needsUpdate = true; this.geo.computeVertexNormals(); this.farbe();
  }
  farbe() { const C = this.geo.attributes.color, c = [0, 0, 0]; let m = 0; for (let i = -1; i <= N; i++) { const q = clamp(i, 0, N - 1); for (let j = 0; j < E; j++) { glut(this.T[q] - 130 * Math.pow(this.ne[q * E + j], 5) - (j > 2 && j < 5 ? 30 : 0), c, 0); for (let h = 0; h < 2; h++) { const n = (h * (N + 2) + i + 1) * E + j; C.setXYZ(n, c[0], c[1], c[2]); } } m = max(m, this.T[q]); } C.needsUpdate = true; this.gl.visible = m > 500; this.max = m; }
  daten() { const r = a => Array.from(a, x => +x.toFixed(4)); return { b: r(this.b), d: r(this.d), ds: r(this.ds), k: this.k.map(r), sp: this.sp }; }
  weg() { this.geo.dispose(); this.mat.dispose(); this.gmat.dispose(); this.g.removeFromParent(); }
}
/** So sieht der Arm aus, wenn keiner einen Fehler gemacht hat; auch für die Prüfung */
export const ideal = () => { const b = new Band(); for (let r = 0; r < 2; r++) for (let q = .06; q < .4; q += .045) b.schlag(q, .8); b.sp = 27; rolle(b, 1); return b.daten(); };
/** Beide Zungen rollen sich nach außen, die Enden enger als der Ansatz; q 0..1 */
export const rolle = (b, q0, q1 = q0) => { [q0, q1].forEach((q, h) => { for (let i = b.sp; i < N; i++) { const u = (i - b.sp) / (N - 1 - b.sp); b.k[h][i] = q * (6 + 34 * u * u + 8 * u); } }); b.bau(); };
export const ZEICHEN = { stern: 'Einen Stern', kreuz: 'Ein Kreuz', punkte: 'Drei Punkte' };
/** Eingeschlagene Zeichen auf der Breitseite */
export function marke(art) { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0x0b0908 }), p = (geo, x = 0, z = 0, r = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, 0, z); q.rotation.y = r; g.add(q); }, st = l => new THREE.BoxGeometry(l, .0012, .0021); if (art === 'stern') for (let i = 0; i < 3; i++) p(st(.015), 0, 0, i * PI / 3); else if (art === 'kreuz') { p(st(.017)); p(st(.012), -.002, 0, PI / 2); } else if (art === 'punkte') for (let i = 0; i < 3; i++) p(new THREE.CylinderGeometry(.0021, .0021, .0012, 8), sin(i * 2.094) * .0052, cos(i * 2.094) * .0052); else if (art === 'vater') { p(new THREE.TorusGeometry(.0062, .0011, 4, 14, PI * 1.5).rotateX(PI / 2)); } else if (art === 'konrad') { p(new THREE.TorusGeometry(.0062, .0011, 4, 14, PI * 1.5).rotateX(PI / 2)); p(new THREE.CylinderGeometry(.002, .002, .0012, 8)); } return g; }
/** Was Konrad klopft: L laut, l leise, H daneben. Jede Arbeit beginnt mit einer Hitze */
const PLAN = [
  { n: 'strecken', L: 'LLLlLLHLLlLLLH' }, { n: 'spalten', L: 'lllllH' }, { n: 'rollen', L: 'lllHllllH' }, { n: 'zeichen', L: 'L' }];
const FEUER = [
  '„Solange es im Feuer liegt, dürfen wir reden“, sagt Konrad. „Danach nicht mehr. So hat es mein Vater gehalten. Wie Eidotter soll es werden, nicht wie Milch.“',
  '„Neunzehn Jahre habe ich hier gestanden, wo Ihr steht. Am Amboss hat er kein Wort gesagt. Abends dafür umso mehr, da war er kaum zu halten.“',
  '„Als er krank lag, hat er mit dem Finger auf die Bettkante geklopft. Laut hieß Wasser. Leise hieß: Bleib noch.“',
  '„Am letzten Abend hat er daneben geklopft.“ Konrad sieht ins Feuer. „Da habe ich aufgehört.“'];
const MEHR = ['„Zu kalt. Kaltes Eisen reißt. Noch einmal hinein.“', '„Wir haben Kohle, und das Eisen hat Zeit.“', '„Er hat auch bei mir keine Hitzen gezählt. Jedenfalls nicht laut.“'];
/** o: S, k (Statist Konrad), oben (Höhe der Bahn), P, achse, esse, ph, form, ende(ok, form, zeichen, hitzen) */
export class Zuschlag extends Sicht {
  constructor(o) {
    super({ nah: .06, ...o }); this.kn = o.k; this.P = V(o.P[0], o.oben, o.P[1]); this.ax = V(...o.achse).normalize(); this.ph = o.ph || 0; this.bd = new Band(o.form); this.G.E.scene.add(this.bd.g); const d = (m) => { this.G.E.scene.add(m); this.weltdinge.push(m); return m; }; this.vh = d(hammerM(1)); this.kh = d(hammerM(0)); this.zg = d(zangeM()); this.sch = d(abschrotM()); this.sch.visible = false; this.lt = this.licht(this.P.x, this.P.y + .22, this.P.z, 0, 3.2); this.lt.farbe = 0xff8a3c;
    this.heb = .14; this.kheb = .7; this.wo = 0; this.stelle = .24; this.hitzen = o.hitzen || 0; this.fehl = 0; this.i = 0; this.bp = null; this.sh = 0; this.gelernt = o.gelernt || {}; this.ins();
  }
  // ---------- im Feuer
  ins(wieder) { this.mo = 'feuer'; this.ft = 0; this.hitzen++; this.erw = null; this.kz = null; const t = wieder ? MEHR[(this.nm = (this.nm || 0) + 1) % 3] : FEUER[this.ph]; this.sag(t); this.zeit = max(4.6, 1.5 + t.length * .056); this.T0 = max(560, this.bd.max * .8); this.knoepfe(...(this.ph === 3 && !this.zei ? [] : [['Später weiter', () => this.ende(0, this.bd.daten())]])); this.ton_ = 0; }
  heraus() { const T = this.bd.T[N - 2]; if (this.ft < 1.6) return; if (T < 960) { this.sag('Er sieht die Farbe an, dann Euch, und legt es zurück.'); this.ft = max(1, this.ft - .6); return; } this.mo = 'weg'; this.wt = 0; this.knoepfe(); this.sag(''); if (T > 1290) { this.fehl++; } this.G.A.play('stones', { v: .35, rate: 1.3 }); }
  druck() { if (this.mo === 'feuer') { this.heraus(); this.dr = 0; } }
  // ---------- am Amboss
  start() { this.mo = 'amboss'; this.i = this.i0 || 0; this.pause = .7; const s = PLAN[this.ph]; this.sch.visible = s.n === 'spalten'; this.L = s.L; this.nst(); if (!this.gelernt.a) { this.gelernt.a = 1; this.sag('Halten hebt den Hammer, Loslassen lässt ihn fallen. Mehr sagt Euch keiner. Konrad klopft.'); } if (s.n === 'zeichen') { this.pause = 1e9; this.sag('Er hält Euch drei Punzen hin. „Neben meine“, sagt er, obwohl das Eisen draußen ist.').knoepfe(...Object.entries(ZEICHEN).map(([k, t]) => [t, () => { this.zei = k; this.knoepfe(); this.sag(''); this.pause = .5; }])); } }
  /** Welche Stelle liegt auf der Bahn? */
  nst() { const l = this.bd.L, n = PLAN[this.ph].n, u = (this.i % 7) / 6; this.zst = n === 'strecken' ? .07 + (l - .1) * (this.i > 6 ? 1 - u : u) : n === 'spalten' ? this.bd.ort(27) + (l - this.bd.ort(27)) * .55 : n === 'rollen' ? l - .045 : .1; }
  klopf(z) { this.kz = { z, t: 0, d: z === 'L' ? .62 : z === 'l' ? .5 : .74 }; }
  /** Konrads Hammer hat aufgesetzt */
  sagt(z) { const p = z === 'H' ? this.neben() : this.pt(); this.erw = { z, t: 0 }; this.G.A.play('anvil', z === 'L' ? { v: .5, rate: 1.32, vary: .03 } : z === 'l' ? { v: .15, rate: 1.42, vary: .03 } : { v: .42, rate: 1.95, vary: .02 }); if (z !== 'H') this.funken(p, z === 'L' ? 5 : 2, .6); }
  pt() { return this.P.clone().add(V(0, this.bd.d[this.bd.bei(this.stelle)], 0)); }
  neben() { return this.P.clone().addScaledVector(this.ax, PLAN[this.ph].n === 'rollen' ? -.3 : .19); }
  /** Der große Hammer trifft */
  trifft(k) {
    const e = this.erw, A = this.G.A, p = this.pt(), z = e?.z, s = PLAN[this.ph].n; this.sh = .012 + .03 * k;
    if (z === 'H') { this.fehl++; A.play('anvil', { v: .95, rate: .8 }); this.prall = 1; this.sh = .05; this.sag(this.gelernt.h ? 'Der Hammer springt Euch fast aus den Händen. Er hatte daneben geklopft.' : 'Der Hammer trifft den blanken Amboss und springt Euch fast aus den Händen. Konrad hatte das Eisen schon weggezogen. Er klopft noch einmal: nicht auf das Eisen, daneben.'); this.gelernt.h = 1; this.blick = 1.4; this.erw = null; this.pause = 1.5; this.nochmal = 1; return; }
    A.play('anvil', { v: .35 + .5 * k, rate: .62 + .1 * (1 - k), vary: .04 }); A.play('chop', { v: .3 + .5 * k, rate: .6 }); this.funken(p, 6 + 26 * k * k, 1 + 1.4 * k); this.prall = .3 * k;
    if (!e) { this.fehl++; this.bd.schlag(this.stelle, k * .3); this.sag('Er hatte noch nicht geklopft.'); this.blick = 1.1; return; }
    const laut = k >= .56, gut = z === 'L' ? laut : !laut; this.erw = null; if (!gut) { this.fehl++; this.blick = 1.1; if (z === 'L') { this.bd.schlag(this.stelle, k * .5); this.sag(this.gelernt.l ? 'Zu zaghaft. Er klopft noch einmal, lauter.' : 'Das Eisen gibt kaum nach. Konrad klopft noch einmal, an dieselbe Stelle, so laut wie zuvor.'); this.gelernt.l = 1; } else { this.bd.schlag(this.stelle, s === 'strecken' ? .5 : .12); this.sag(this.gelernt.s ? 'Zu fest. Er hatte leise geklopft.' : 'Zu fest. Er richtet das Eisen mit zwei eigenen Schlägen und klopft noch einmal. Leise.'); this.gelernt.s = 1; } this.pause = .9; this.nochmal = 1; return; }
    if (this.p.textContent && this.t - (this.st_ || 0) > 2) this.sag(''); this.ser = (this.ser || 0) + 1; if (s === 'strecken') this.bd.schlag(this.stelle, z === 'L' ? .95 : .3); else if (s === 'spalten') { const n = this.L.slice(0, this.i + 1).split('l').length - 1; this.bd.sp = 27; this.auf = n / 5; rolle(this.bd, .05 * this.auf); } else if (s === 'rollen') { this.ro ??= [.05, .05]; const h = this.i % 2; this.ro[h] = min(1, this.ro[h] + .24); if (this.i > 6) this.ro = [1, 1]; rolle(this.bd, ...this.ro); } else { this.fertig_ = 1; this.setzMarke(); }
    this.weiter_();
  }
  setzMarke() { for (const [a, x] of [['vater', .055], ['konrad', .085], [this.zei, .115]]) { const m = marke(a); m.position.set(x, this.bd.d[this.bd.bei(x)] + .0005, 0); this.bd.g.add(m); } }
  /** nächstes Zeichen, oder die Arbeit ist getan */
  weiter_() { this.nochmal = 0; this.i++; this.i0 = this.i; if (this.i >= this.L.length) { this.fertigP = 1; this.pause = .8; return; } this.pause = this.L[this.i] === 'H' ? .32 : max(.24, .52 - .02 * (this.ser || 0)); this.nst(); }
  naechsteArbeit() { this.fertigP = 0; this.i0 = 0; this.sch.visible = false; this.ph++; this.o.fertig?.(this.ph, this.bd.daten(), this.gelernt, this.hitzen); if (this.ph >= PLAN.length) { this.mo = 'aus'; this.sag('Er dreht es um, sieht es von beiden Seiten an und legt den Hammer flach auf den Amboss.'); this.ae = 0; return; } this.mo = 'hin'; this.wt = 0; }
  arbeit(dt) {
    const G = this.G, b = this.bd, auto = G.regie.auto === 1; if (this.p.textContent !== this.lt_) { this.lt_ = this.p.textContent; this.st_ = this.t; } this.sh = max(0, this.sh - dt * .12); this.blick = max(0, (this.blick || 0) - dt); this.prall = damp(this.prall || 0, 0, 7, dt);
    if (this.mo === 'feuer') { this.ft += dt; const T = this.T0 + (1110 - this.T0) * min(1.6, this.ft / this.zeit); this.bd.heiss(T); b.farbe(); if (T > 1270 && R() < dt * 30) this.funken(this.bpos.clone(), 1, 1.4, 1); if (T > 1345) { this.fehl++; this.sag('Es spuckt Sterne: Das Eisen verbrennt. Konrad reißt es heraus und wartet, bis es wieder gelb ist.'); b.T.fill(0); b.heiss(1130); this.mo = 'weg'; this.wt = -1; this.knoepfe(); } if (auto && T > 1090) this.heraus(); return; }
    b.kuehl(dt, this.mo === 'amboss' ? 1 : .5);
    if (this.mo === 'weg') { if ((this.wt += dt) > 1.7) { if (this.p.textContent.startsWith('Es spuckt')) this.sag(''); this.start(); } return; }
    if (this.mo === 'hin') { if ((this.wt += dt) > 1.5) this.ins(this.nurKalt); this.nurKalt = this.mo === 'feuer' ? 0 : this.nurKalt; return; }
    if (this.mo === 'aus') { if ((this.ae += dt) > 3.4) this.ende(1, b.daten(), this.zei, this.hitzen); return; }
    // eigener Hammer
    if (this.fall) { const f = this.fall; f.t += dt / f.d; this.heb = f.von * (1 - f.t * f.t); if (f.t >= 1) { this.fall = null; this.heb = 0; this.trifft(f.k); } } else if (this.auf_) { this.heb += dt / .5; if (this.heb >= this.auf_) { const k = this.auf_; this.auf_ = 0; this.los_(k); } } else if (this.dr) { this.hielt = 1; this.heb = min(1, this.heb + dt / .72); } else if (this.hielt) { this.hielt = 0; if (this.heb < .3) this.auf_ = .3; else this.los_(this.heb); } else this.heb = damp(this.heb, .14 + .25 * this.prall, 6, dt);
    this.stelle = damp(this.stelle, this.zst, 9, dt);
    // Konrad
    if (this.kz) { const q = this.kz; q.t += dt / q.d; if (q.t >= 1) { this.kz = null; this.sagt(q.z); } return; }
    if (this.erw) { const e = this.erw; e.t += dt; if (e.z === 'H') { if (e.t > 1.25 && !this.fall) { this.erw = null; this.gelernt.h = 1; this.dreh = (this.dreh || 0) + 1; this.weiter_(); } } else { if (auto && !this.fall && !this.auf_ && e.t > .1) { if (e.z === 'L') { this.heb = .8; this.los_(.8); } else this.auf_ = .3; } if (e.t > 2.1 && !this.dr && !this.fall && !this.auf_) { this.erw = null; this.pause = .1; } } return; }
    if (this.fall || (this.pause -= dt) > 0) return; if (this.fertigP) return this.naechsteArbeit(); if (b.T[b.bei(this.stelle)] < 790 && PLAN[this.ph].n !== 'zeichen') { this.nurKalt = 1; this.mo = 'hin'; this.wt = 0; this.sch.visible = false; return; } this.klopf(this.L[this.i]);
  }
  los_(k) { this.fall = { t: 0, von: this.heb, k, d: .12 + .15 * k }; if (k > .5) this.G.A.play('swing1', { v: .2 * k, rate: .7 }); }
  funken(p, n, v, stern) { const F = this.G.E.fx; for (let i = 0; i < n; i++) { const a = R() * 2 * PI, s = (.5 + R() * 1.6) * v; F.emit({ x: p.x, y: p.y + .01, z: p.z, vx: cos(a) * s, vy: (stern ? 1 : .3 + R() * .9) * v * .8, vz: sin(a) * s, g: -8, s0: .012 + R() * .012, s1: .004, l: .25 + R() * .4, a: 1, r: 7, gC: 3.2, b: .9, glow: 1 }); } }
  // ---------- Bild
  /** Wo Konrad steht, wo das Eisen liegt */
  bild_(dt) {
    const o = this.o, k = this.kn, es = this.mo === 'feuer' || this.mo === 'hin' || this.mo === 'weg' && this.wt < .35, Z = es ? o.steht[1] : o.steht[0]; const dx = Z[0] - k.p.x, dz = Z[1] - k.p.z, d = Math.hypot(dx, dz), v = min(d, dt * 1.7); if (d > .02) { k.p.x += dx / d * v; k.p.z += dz / d * v; } const ry = d > .25 ? Math.atan2(dx, dz) * .6 : es ? .1 : 0; k.ry += wrapA(ry - k.ry) * (1 - exp(-dt * 8)); k.f.an.base(d > .06 ? 'walk' : 'idle', .15, 1); k.f.g.position.copy(k.p); k.f.g.rotation.y = k.ry; k.f.unlook?.();
    // Eisen: auf der Bahn, unterwegs vor seinem Leib, oder in der Glut
    const n = PLAN[min(this.ph, 3)].n, b = this.bd, q = { p: V(), a: 0 }; const am = this.mo === 'amboss' || this.mo === 'aus'; if (am) { const weg = this.erw?.z === 'H' ? smooth(0, .3, this.erw.t) : 0; q.p.copy(this.P).addScaledVector(this.ax, -this.stelle + (n === 'rollen' ? .3 : 0) - weg * .16).add(V(0, weg * .06 + (n === 'spalten' ? .03 : n === 'rollen' ? -.012 : 0) + (this.mo === 'aus' ? .3 * smooth(.3, 1.4, this.ae) : 0), -weg * .05)); q.a = Math.atan2(-this.ax.z, this.ax.x); } else if (es && d < .7) { q.p.set(o.esse[0] - .1, o.esse[1], o.esse[2] - .32); q.a = -PI / 2 - .2; } else { q.p.copy(bei(k, -.2, 1.3, .5)); q.a = k.ry - PI / 2 - .5; }
    const g = b.g, w = 1 - exp(-dt * (am ? 14 : 7)); if (!this.bp) { this.bp = q.p.clone(); this.ba = q.a; } this.bp.lerp(q.p, w); this.ba += wrapA(q.a - this.ba) * w; g.position.copy(this.bp); g.rotation.set(0, this.ba, 0); g.updateMatrixWorld(true); this.bpos = g.localToWorld(V(b.L * .8, .02, 0)); const l = this.lt, he = clamp((b.max - 650) / 500); l.x = this.bpos.x; l.y = this.bpos.y + .2; l.z = this.bpos.z; l.int = 5 * he * he;
    // Zange am kalten Ende, zu ihm hin
    const z0 = g.localToWorld(V(.02, .008, 0)), hp = this.zg; hp.position.copy(z0); const li = bei(k, -.24, 1.02, .36), r = li.clone().sub(z0); hp.quaternion.setFromUnitVectors(V(1, 0, 0), r.clone().normalize()); hp.updateMatrixWorld(true); const lh = hp.localToWorld(V(min(.4, r.length()), 0, 0));
    // Kleiner Hammer
    let kz = this.kz, hoch = .62, ziel = this.pt(); if (kz) { const t = kz.t, au = kz.z === 'L' ? .95 : kz.z === 'l' ? .3 : .55; hoch = t < .66 ? au * smooth(0, .5, t) + .12 : (au + .12) * (1 - ((t - .66) / .34) ** 2); if (kz.z === 'H') ziel = this.neben(); } else if (this.erw && this.erw.t < .12) { hoch = .05; if (this.erw.z === 'H') ziel = this.neben(); }
    this.kheb = kz || this.erw?.t < .12 ? hoch : damp(this.kheb, .5, 8, dt); this.kzl = this.kzl ? this.kzl.lerp(am ? ziel : bei(k, .26, .95, .5), 1 - exp(-dt * 16)) : ziel.clone(); const kr = kz || this.erw?.t < .12 ? 0 : 1; this.kr = damp(this.kr || 0, kr, 9, dt); const K0 = this.kzl.clone().addScaledVector(rechts(k.ry), .2 * this.kr).addScaledVector(vorn(k.ry), -.16 * this.kr), h = this.kheb, a = .1 + 1.35 * h, vo = vorn(k.ry).addScaledVector(rechts(k.ry), -.35).normalize(); let kd = vo.clone().multiplyScalar(cos(a)).addScaledVector(UP, sin(a)); const piv = K0.clone().add(V(0, this.kh.userData.h + .02 + .1 * h, 0)).addScaledVector(vo, -.3), ko = piv.clone().addScaledVector(kd, .3); if (this.mo === 'aus' && this.ae > 1.2) { const u = smooth(1.2, 1.9, this.ae); ko.lerp(this.P.clone().add(V(-.05, .02, -.02)), u); }
    this.setz(this.kh, ko, kd, vo.clone().multiplyScalar(-sin(a)).addScaledVector(UP, cos(a)).negate());
    fassen(k, this.mo === 'aus' && this.ae > 2 ? bei(k, .3, .95, .25) : ko.clone().addScaledVector(kd, -.27), lh, .02, am ? .34 - .16 * this.blickK() + .12 * (1 - this.kr) : .2, { r: this.mo === 'aus' && this.ae > 2 ? null : kd, l: r.clone().normalize() }); k.f.look?.(am ? 0 : 0, am ? .34 * (1 - this.blickK()) : .3, 1); k.f.mimic?.(dt, this.mo === 'feuer' && this.ft < this.zeit * .8 ? 1 : 0); k.f.g.updateMatrixWorld(true);
  }
  blickK() { return smooth(0, .3, this.blick || 0); }
  /** Hammer m mit dem Kopf nach ko, Stiel gegen d, Bahn nach f */
  setz(m, ko, d, f) { const x = V().crossVectors(d, f).normalize(); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d, V().crossVectors(x, d))); m.position.copy(ko); }
  haende(dt, f) {
    this.bild_(dt); const p = this.G.pl, ru = this.ru = damp(this.ru ?? 1, this.dr || this.fall || this.auf_ || this.prall > .06 ? 0 : 1, this.fall ? 30 : 7, dt), h = this.heb + .1 * this.prall, vo = vorn(p.ry), re = rechts(p.ry), am = this.mo === 'amboss' || this.mo === 'aus' || this.mo === 'weg' && this.wt > .6; this.am = damp(this.am ?? 0, am ? 1 : 0, 5, dt); const Z = this.erw?.z === 'H' && this.fall ? this.P.clone() : this.pt(), kopf0 = Z.add(V(0, this.vh.userData.h, 0)), A0 = bei(p, -.03, 1.0, .4), l = kopf0.distanceTo(A0), hu = h * .26, A = A0.clone().add(V(0, hu, 0)).addScaledVector(vo, -.04 * h), d0 = kopf0.clone().sub(A0).normalize(), w = 1.95 * h, hz = V(d0.x, 0, d0.z).normalize(), ph = Math.asin(d0.y) + w, d = hz.clone().multiplyScalar(cos(ph)).addScaledVector(UP, sin(ph)).addScaledVector(re, .16 * h).normalize(); const L = l;
    if (this.am < .98) { A.add(V(0, -.16 * (1 - this.am), 0)); d.lerp(UP, .5 * (1 - this.am)).normalize(); } if (ru > .01) { A.addScaledVector(re, .1 * ru).add(V(0, -.05 * ru, 0)); d.addScaledVector(re, .42 * ru).add(V(0, -.2 * ru, 0)).normalize(); } const ko = A.clone().addScaledVector(d, L), fz = d.clone().multiplyScalar(-d.y).add(UP).normalize().negate(); if (h > .8) fz.lerp(vo, (h - .8) * 2).normalize(); this.setz(this.vh, ko, d, fz); const r = A.clone().addScaledVector(d, .33 + .2 * h); fassen({ f, ry: p.ry }, r, A.clone().addScaledVector(d, .02), .02, .16 - .06 * h, { r: d, l: d }); f.g.updateMatrixWorld(true);
  }
  auge(hoch, dt = .016) { const p = this.G.pl, e = this.o.esse, fe = this.mo === 'feuer' || this.mo === 'hin' && this.wt > .5 ? 1 : 0; this.fk = damp(this.fk ?? 1, fe, 3.4, dt); const k = smooth(0, 1, this.fk), pos = V(p.p.x, p.p.y + 1.66, p.p.z).addScaledVector(vorn(p.ry), .1 - .15 * k).add(V((R() - .5) * this.sh, (R() - .5) * this.sh, 0)), a = this.P.clone().add(V(.03, hoch ? .13 : .15, -.1)).lerp(V(e[0] - .15, e[1] + (hoch ? .3 : .12), e[2] - (hoch ? .82 : .5)), k); this.o.nah = .06; return { pos, ziel: a, fov: (hoch ? 68 : 50) - (hoch ? 0 : 4) * k }; }
  raeum() { this.bd.weg(); }
}
