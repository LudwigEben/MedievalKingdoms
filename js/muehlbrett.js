// Mühlebrett: drei Vierecke, in ein Brett geschnitten, helle und dunkle Kiesel. Dazu die Partie mit sichtbaren Händen
import * as THREE from 'three'; import { AmBrett } from './schachbrett.js'; import { anfang, denke, inMuehle, nehmbar, phase, sieger, zahl, ziele, zieh } from './muehlespiel.js';
const V3 = THREE.Vector3, V = (x = 0, y = 0, z = 0) => new V3(x, y, z), PI = Math.PI, { sin, cos } = Math;
export const SEITE = .42, HOCH = .026, STEIN = .0115; const RING = [.17, .1133, .0567], P8 = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
const bild = () => {
  const n = 1024, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); let r = 11; const R = () => (r = (r * 16807 + 11) % 2147483647) / 2147483647; g.fillStyle = '#9c7348'; g.fillRect(0, 0, n, n); for (let i = 0; i < 260; i++) { const y = R() * n, d = (R() - .5) * 18; g.strokeStyle = R() < .5 ? `rgba(52,28,10,${.3 * R()})` : `rgba(240,206,150,${.22 * R()})`; g.lineWidth = .8 + R() * 3; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(n * .3, y + d, n * .7, y - d, n, y + d * .4); g.stroke(); }
  for (let i = 0; i < 9; i++) { const x = R() * n, y = R() * n, q = 40 + R() * 60; g.strokeStyle = `rgba(60,30,14,${.1 + R() * .14})`; g.lineWidth = 5 + R() * 6; g.beginPath(); g.arc(x, y, q, 0, 7); g.stroke(); } /* Ringe von Bechern */
  const m = v => n / 2 + v / SEITE * n, linie = (a, b, d, e) => { for (const [w, s, o] of [[13, 'rgba(38,20,8,.85)', 0], [4, 'rgba(12,6,2,.9)', -2], [3, 'rgba(230,190,130,.55)', 6]]) { g.strokeStyle = s; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(m(a) + (R() - .5) * 4, m(b) + o + (R() - .5) * 4); g.lineTo(m(d) + (R() - .5) * 4, m(e) + o + (R() - .5) * 4); g.stroke(); } };
  for (const a of RING) { linie(-a, -a, a, -a); linie(a, -a, a, a); linie(a, a, -a, a); linie(-a, a, -a, -a); } for (const [x, z] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) linie(x * RING[2], z * RING[2], x * RING[0], z * RING[0]);
  for (const a of RING) for (const [x, z] of P8) { g.fillStyle = 'rgba(24,12,4,.9)'; g.beginPath(); g.arc(m(x * a), m(z * a), 12, 0, 7); g.fill(); g.strokeStyle = 'rgba(226,188,132,.4)'; g.lineWidth = 2; g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
let GEO; const ST = {}; const stoff = w => ST[w] ??= new THREE.MeshStandardMaterial({ color: w ? 0xd9d2c2 : 0x2c2a2b, roughness: w ? .5 : .38 });
/** Flachgeschliffener Kiesel, keiner wie der andere */
export function kiesel(w, i = 0) { GEO ??= (() => { const g = new THREE.SphereGeometry(1, 22, 14); g.scale(.0142, STEIN / 2, .0128); g.translate(0, STEIN / 2, 0); return g; })(); const m = new THREE.Mesh(GEO, stoff(w)); m.scale.set(1 + .12 * sin(i * 2.7), 1 + .1 * cos(i * 1.9), 1 + .13 * cos(i * 3.3)); m.castShadow = m.receiveShadow = true; m.w = !!w; m.nr = i; return m; }
export class Muehlbrett {
  constructor() {
    const g = this.g = new THREE.Group(), T = this.t = bild(), h = this.hm = new THREE.MeshStandardMaterial({ color: 0x8a6440, roughness: .85 }), b = new THREE.Mesh(new THREE.BoxGeometry(SEITE, HOCH, SEITE), h), p = this.flaeche = new THREE.Mesh(new THREE.PlaneGeometry(SEITE, SEITE), new THREE.MeshStandardMaterial({ map: T, roughness: .74 })); b.position.y = -HOCH / 2 - .0004; p.rotation.x = -PI / 2; b.castShadow = b.receiveShadow = p.receiveShadow = true; g.add(b, p); this.kasten = b; this.M = {}; this.vor = { w: [], s: [] }; this.neben = { w: [], s: [] }; this.o = {};
    const rg = new THREE.RingGeometry(.0165, .0205, 26); rg.rotateX(-PI / 2); this.ringe = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(rg, ST.ring ??= new THREE.MeshBasicMaterial({ color: 0xffd36a, transparent: true, opacity: .85, depthWrite: false })); m.visible = false; m.renderOrder = 3; g.add(m); return m; });
  }
  ort(i, y = 0) { const [x, z] = P8[i & 7], a = RING[i >> 3]; return V(x * a, y, z * a); }
  welt(v) { this.g.updateMatrixWorld(true); return this.g.localToWorld(v.clone()); }
  setz(m, i) { const o = this.ort(i); m.position.set(o.x + sin(m.nr * 5 + i) * .0022, 0, o.z + cos(m.nr * 3 + i) * .0022); m.rotation.set(0, m.nr * 1.7 + i, 0); }
  /** Vorrat neben dem Brett, auf der rechten Seite dessen, dem er gehört; Geschlagene links */
  platz(w, i, links) { const s = w ? 1 : -1; return V(s * (links ? -1 : 1) * (SEITE / 2 + .026 + (i % 3) * .03 + sin(i * 4.1) * .003), -HOCH, s * (.12 - (i / 3 | 0) * .034 + cos(i * 2.3) * .003)); }
  stelle(S) { for (const f in this.M) this.g.remove(this.M[f]); for (const k of ['w', 's']) for (const L of [this.vor, this.neben]) { for (const m of L[k]) this.g.remove(m); L[k] = []; } this.M = {}; let n = 0; for (let i = 0; i < 24; i++) if (S.b[i] !== '.') { const m = this.M[i] = kiesel(S.b[i] === 'w', n++); this.g.add(m); this.setz(m, i); } for (const k of ['w', 's']) for (let i = 0; i < S[k]; i++) { const m = kiesel(k === 'w', n++); m.position.copy(this.platz(k === 'w', i)); m.rotation.y = i * 2.1; this.g.add(m); this.vor[k].push(m); } return this; }
  zeig(L) { this.ringe.forEach((r, i) => { r.visible = i < L.length; if (r.visible) r.position.copy(this.ort(L[i], .0012)); }); }
  weg() { this.g.removeFromParent(); this.t.dispose(); this.hm.dispose(); this.flaeche.material.dispose(); }
}
/** Partie: Der Spieler hat die hellen Steine. o: wie AmBrett, dazu tiefe, laune, art (Spielweise des Gegners), am (wer beginnt), nach(S, z, wer): nach jedem Zug, fertig(sieger) */
export class AmMuehle extends AmBrett {
  constructor(o) { super(o); this.st = { ...anfang(), am: o.am ?? 1 }; this.br.stelle(this.st); this.v = -1; this.pau = 1; this.hinweis(); this.knoepfe(['Aufstehen', () => this.ende(0)]); }
  griffh() { return STEIN * .8; }
  pkt(f, h = 0) { const m = this.br.M[f], o = m ? m.position.clone() : this.br.ort(f); return this.br.welt(o.setY(STEIN * .8 + h)); }
  strahl(x, y) { const c = this.G.E.cam, d = V(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, .5).unproject(c).sub(c.position).normalize(), g = this.br.g, o = g.worldToLocal(c.position.clone()), e = g.worldToLocal(c.position.clone().add(d)).sub(o); if (e.y >= -.01) return null; const t = -o.y / e.y, u = o.x + e.x * t, w = o.z + e.z * t; let b = null, bd = .034; for (let i = 0; i < 24; i++) { const q = this.br.ort(i), l = Math.hypot(q.x - u, q.z - w); if (l < bd) { bd = l; b = i; } } return b; }
  hinweis() { if (this.stumm) return; const S = this.st, p = phase(S); if (S.am !== 1) return; this.sag(this.neh ? 'Drei in einer Reihe, eine Mühle. Nehmt ihm einen Stein.' : p === 'setzen' ? `Legt einen Stein auf einen freien Punkt. Noch ${S.w}.` : p === 'springen' ? 'Drei Steine: Ihr dürft springen, wohin Ihr wollt.' : 'Schiebt einen Stein auf den nächsten freien Punkt.'); }
  tipp(f) {
    const S = this.st, br = this.br; if (this.zu || this.L.length || S.am !== 1 || this.aus2 || this.hoch) return;
    if (this.neh) { if (!nehmbar(this.b1, -1).includes(f)) { this.sag(this.b1[f] === 's' ? 'Der liegt in einer Mühle. Den dürft Ihr nicht nehmen.' : 'Nehmt einen dunklen Stein.'); return; } const [v, n] = this.neh; this.neh = null; br.zeig([]); this.nimmt(f, 'r', () => this.fest([v, n, f])); return; }
    if (phase(S) === 'setzen') { if (S.b[f] !== '.') return; this.legt(f, 'r', () => this.meiner(-1, f)); return; }
    if (S.b[f] === 'w') { const Z = ziele(S, f); if (!Z.length) return this.sag('Der Stein ist eingeklemmt.'); this.v = f; br.zeig(Z); return; } if (this.v >= 0 && S.b[f] === '.') { if (!ziele(S, this.v).includes(f)) return this.sag('So weit darf er nicht. Nur bis zum nächsten Punkt.'); const v = this.v; this.v = -1; br.zeig([]); this.schiebt(v, f, 'r', () => this.meiner(v, f)); }
  }
  meiner(v, n) { const S = this.st; let b = S.b; if (v >= 0) b = b.slice(0, v) + '.' + b.slice(v + 1); b = b.slice(0, n) + 'w' + b.slice(n + 1); if (inMuehle(b, n) && b.includes('s')) { this.b1 = b; this.neh = [v, n]; this.br.zeig(nehmbar(b, -1)); this.G.A.play('latch', { v: .25 }); this.hinweis(); } else this.fest([v, n, -1]); }
  fest(z) { const wer = this.st.am; this.st = zieh(this.st, z); this.v = -1; this.o.nach?.(this.st, z, wer, this); const s = sieger(this.st) || (this.n = (this.n || 0) + 1) > 160 && 2; if (s) { this.aus2 = 1; this.br.zeig([]); return this.o.fertig?.(s === 2 ? 0 : s, this); } this.pau = .5 + Math.random() * .7; this.hinweis(); }
  legt(f, wer, dann) { const br = this.br, m = br.vor[wer === 'r' ? 'w' : 's'].pop(); this.trag(m, f, wer, () => m.position.clone(), dann); }
  schiebt(v, f, wer, dann) { const m = this.br.M[v]; this.trag(m, f, wer, () => m.position.clone(), () => { dann(); }, v); }
  trag(m, f, wer, von, dann, v = -1) { const br = this.br, S = q => this.schritt({ wer, ...q }), auf = h => br.welt(von().setY(von().y + STEIN * .8 + h)); this.zu = 1; S({ d: .32, e: () => auf(0) }); S({ d: .13, m, e: () => auf(.03) }); S({ d: .36, m, e: () => br.welt(br.ort(f, STEIN * .8 + .026)) }); S({ d: .13, m, e: () => br.welt(br.ort(f, STEIN * .8)), end: () => { if (v >= 0) delete br.M[v]; br.M[f] = m; br.setz(m, f); this.klack(.55); this.zu = 0; dann(); } }); S({ d: .34, e: () => wer === 'r' ? this.ruhe('r') : this.ruheG() }); }
  nimmt(f, wer, dann) { const br = this.br, x = br.M[f], N = br.neben[wer === 'r' ? 'w' : 's'], r = br.platz(wer === 'r', N.length, 1), S = q => this.schritt({ wer, ...q }); N.push(x); this.zu = 1; S({ d: .3, e: () => this.pkt(f) }); S({ d: .42, m: x, bogen: .05, e: () => br.welt(r.clone().setY(r.y + STEIN * .8)), end: () => { x.position.copy(r); delete br.M[f]; this.klack(.4); this.zu = 0; dann(); } }); S({ d: .34, e: () => wer === 'r' ? this.ruhe('r') : this.ruheG() }); }
  klack(v) { this.G.A.play('stone', { v: v * .5, rate: 2.2 + Math.random() * .5, x: this.mitte.x, z: this.mitte.z }); }
  /** Gegner am Zug; im Testlauf spielt auch der Spieler von selbst */
  laeuft(dt) {
    this.o.laeuft?.(dt, this); if (this.aus2 || this.zu || this.L.length || this.hoch || this.neh && !this.selbst) return; if ((this.pau -= dt) > 0) return; const S = this.st; if (S.am === 1) { if (!this.selbst) return; const z = this.selbst === 1 ? denke(S, 2, .6, this.o.meine || '') : this.selbst(S); if (!z) return; return this.fuehrt(z, 'r'); } const z = this.o.denkt?.(S) || denke(S, this.o.tiefe || 2, this.o.laune ?? .6, this.o.art || ''); if (z) this.fuehrt(z, 'g');
  }
  fuehrt([v, n, w], wer) { const dann = () => { if (w >= 0) this.nimmt(w, wer, () => this.fest([v, n, w])); else this.fest([v, n, w]); }; if (v < 0) this.legt(n, wer, dann); else this.schiebt(v, n, wer, dann); }
  steine(c) { return zahl(this.st.b, c) + this.st[c]; }
}

