// Tagwerk: feste Figuren gehen nach Stunde und Wochentag ihren Geschäften nach und benutzen dabei Türen und Treppen
import { dist2, dampA } from './util.js'; import { Netz } from './wegnetz.js';
export const TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
export const wochentag = d => (d % 7 + 7) % 7;
export class Tagwerk {
  constructor(G) { this.G = G; this.N = (G.E.world.netze || []).map(o => new Netz(G, o)); this.L = []; this.rechnet = 0; }
  start() { this.L = this.G.people.filter(p => p.D.tag); for (const p of this.L) { p.soll = undefined; p.route = null; p.statt = null; } this.h = null; }
  netz(p) { return this.N.find(n => n.drin(p.x, p.z)); }
  /** Plan: [Stunde, Ort, Haltung]; statt() hat Vorrang */
  eintrag(p) { const G = this.G, s = p.statt || p.D.statt?.(G); if (s) return [0, ...s]; const T = typeof p.D.tag === 'function' ? p.D.tag(G, wochentag(G.E.sky.day)) : p.D.tag, h = G.E.sky.time; let e = T[T.length - 1]; for (const q of T) if (q[0] <= h) e = q; return e; }
  update(dt) {
    const G = this.G; this.rechnet = 0; const q = G.ort; for (const n of this.N) if (!n.fertig && q.x > n.x0 - 90 && q.x < n.x1 + 90 && q.z > n.z0 - 90 && q.z < n.z1 + 90) { n.baue(6); break; }
    const t = G.E.sky.day * 24 + G.E.sky.time, sprung = this.h !== null && Math.abs(t - this.h) > .34 + dt / 30; this.h = t; /* Nach einem Zeitsprung zählt nur, wer schon umgesetzt ist, als anwesend */ if (sprung) for (const p of this.L) { const e = this.eintrag(p); p.alt = e[1] + '|' + e[2] !== p.soll; } for (const p of this.L) { this.fuehre(p, dt, sprung); p.alt = false; }
    for (const n of this.N) for (const d of n.T || []) if (d.zuT && (d.zuT -= dt) <= 0) { d.zuT = 0; if (this.L.some(p => p.route && dist2(p.p.x, p.p.z, d.mx ?? d.x, d.mz ?? d.z) < 1.8) || dist2(q.x, q.z, d.mx ?? d.x, d.mz ?? d.z) < 1.1) d.zuT = 1; else this.tuer(d, false); }
  }
  tuer(d, an) { const G = this.G, L = d.sol && G.pforten.L.includes(d) ? G.pforten : null; if (L) { if (L.offen(d) !== an) L.schalte(d, an); } else if (!!G.wohn.offen(d) !== an) G.wohn.schalte?.(d, an); }
  fuehre(p, dt, sprung) {
    const G = this.G; if (p.tot) return; if ((p.tq = (p.tq ?? Math.random() * .7) - dt) < 0 || sprung) { p.tq = .6; const e = this.eintrag(p), k = e[1] + '|' + e[2]; if (k !== p.soll) { const neu = p.soll === undefined; if (neu || sprung) { p.soll = k; this.stelle(p, e); } else if ((p.warte = (p.warte ?? Math.random() * (e[3]?.eile ? .5 : 5)) - .6) <= 0 && this.schick(p, e)) { p.soll = k; p.warte = undefined; } } }
    if (p.route && G.talkTo !== p) this.lauf(p, dt);
  }
  ort(s, p) { const k = G => typeof s === 'string' ? G.E.world.spots[s] : { x: s[0], z: s[1], ry: s[2] || 0, y: s[3] ?? G.E.phys.ground(s[0], s[1], p.p.y + 1) }; const o = k(this.G); if (!o) throw new Error('Ort fehlt: ' + s); return o; }
  haltung(p, an) { p.drin = an === 'heim'; p.liegt = 0; if (p.drin) { p.mode = 'idle'; p.seat = false; p.schlaeft = false; if (p._f) p.pose('idle'); return; } p.mode = an; p.seat = /sit/.test(an); p.schlaeft = an === 'schlaf'; p.stroh = 0; if (p.schlaeft) this.lager(p); if (p._f) p.pose(an); }
  /** Ist das Bett schon belegt, kommt ein Strohsack auf den Boden daneben: seitlich, notfalls ans Fußende */
  lager(p) {
    const P = this.G.E.phys, frei = (x, z, d) => !this.L.some(q => q !== p && q.schlaeft && !q.off && !q.hidden && !q.tot && Math.abs(q.p.y - p.p.y) < 1 && dist2(q.p.x, q.p.z, x, z) < d); if (frei(p.p.x, p.p.z, .6)) return; const s = Math.sin(p.ry), c = Math.cos(p.ry), y0 = p.p.y;
    for (const [u, v] of [[1.05, 0], [-1.05, 0], [0, 2.05], [2.1, 0], [-2.1, 0], [1.05, 2.05], [-1.05, 2.05], [2.1, 2.05], [-2.1, 2.05], [0, 3.2], [1.05, 3.2], [-1.05, 3.2]]) {
      const x = p.p.x + u * c + v * s, z = p.p.z - u * s + v * c; if (!frei(x, z, 1)) continue; const g = P.ground(x, z, y0 + .3); if (Math.abs(g - y0) > .75 || [-.85, 0, .85].some(k => { const a = x + k * s, b = z + k * c; return Math.abs(P.ground(a, b, y0 + .3) - g) > .07 || P.deep({ x: a, y: g, z: b }, .36, .9) > 0; }) || !P.sees({ x: p.p.x, y: y0 + 1.1, z: p.p.z }, { x, y: g + 1, z })) continue;
      p.p.set(x, g + .13, z); p.home = { x, y: g + .13, z, ry: p.ry }; p.stroh = 1; if (p._f) p.sync(); return;
    }
  }
  /** sofort an den Ort setzen */
  stelle(p, e) { const s = this.frei(p, this.ort(e[1], p), e[2], e[1]); p.neben = null; if (p.schlaeft && p._f) p._f.an.stop(.05); p.route = null; p.p.set(s.x, s.y, s.z); p.ry = s.ry; p.home = { x: s.x, y: s.y, z: s.z, ry: s.ry }; if (p._f) p.sync(); this.haltung(p, s.an || e[2]); }
  /** Steht dort schon jemand, daneben treten: Zwei Leute auf demselben Fleck gibt es nicht */
  frei(p, s, an, name) {
    if (an === 'heim') return s; const fest = an === 'schlaf' || /sit/.test(an), eng = fest ? .55 : .72, P = this.G.E.phys, voll = (x, z) => this.L.some(q => q !== p && !q.alt && q.soll !== undefined && !q.off && !q.hidden && !q.tot && !q.drin && (q.route ? q.neben && dist2(q.neben.x, q.neben.z, x, z) < eng : Math.abs(q.p.y - s.y) < 1 && dist2(q.p.x, q.p.z, x, z) < eng)); if (!voll(s.x, s.z)) return s;
    /* Sitz oder Bett besetzt: den nächsten freien gleicher Art nehmen; ist keiner frei, bleibt man daneben stehen */
    if (fest && typeof name === 'string' && /\d$/.test(name)) { const S = this.G.E.world.spots, a = name.replace(/\d+$/, ''), L = (this.arten ??= {})[a] ??= Object.keys(S).filter(k => k.startsWith(a) && /^\d+$/.test(k.slice(a.length))), b = L.map(k => S[k]).filter(q => Math.abs(q.y - s.y) < 1.2 && dist2(q.x, q.z, s.x, s.z) < 16 && !voll(q.x, q.z)).sort((q, r) => dist2(q.x, q.z, s.x, s.z) - dist2(r.x, r.z, s.x, s.z))[0]; if (b) return b; }
    if (an === 'schlaf') return s; const c = Math.cos(s.ry), n = Math.sin(s.ry);
    for (const [u, v] of [[.95, .1], [-.95, .1], [1.05, -.7], [-1.05, -.7], [0, 1.2], [1.8, 0], [-1.8, 0], [0, -1.2], [1.9, 1], [-1.9, 1], [0, 2.2], [2.7, 0], [-2.7, 0]]) { const x = s.x + u * c + v * n, z = s.z - u * n + v * c, g = P.ground(x, z, s.y + .3); if (voll(x, z) || Math.abs(g - s.y) > .35 || P.deep({ x, y: g, z }, .34, 1.7) > 0 || !P.sees({ x: s.x, y: s.y + 1.1, z: s.z }, { x, y: g + 1.1, z })) continue; return { x, y: g, z, an: fest ? 'idle' : undefined, ry: s.ry + (Math.abs(u) > .5 ? -Math.sign(u) * .35 : v > 0 ? Math.PI : 0) }; } return s;
  }
  schick(p, e) {
    const G = this.G, fest = e[2] === 'schlaf' || /sit/.test(e[2]), s = fest ? this.frei(p, this.ort(e[1], p), e[2], e[1]) : this.ort(e[1], p), q = G.ort, d = Math.min(dist2(p.p.x, p.p.z, q.x, q.z), dist2(s.x, s.z, q.x, q.z)); if (dist2(p.p.x, p.p.z, s.x, s.z) < .1) { this.stelle(p, e); return true; } if (d > 95) { this.stelle(p, e); return true; } if (this.rechnet++) return false; const n = this.netz(p.p); if (n && !n.fertig) { if (!p._f?.g.visible) { this.stelle(p, e); return true; } return false; } const L = n?.drin(s.x, s.z) ? n.weg(p.p, s) : null;
    if (!L) { if (!p._f?.g.visible || dist2(p.p.x, p.p.z, q.x, q.z) > 30) { this.stelle(p, e); return true; } if (!n) { p.route = [[s.x, s.y, s.z]]; } else { this.fehl = (this.fehl || 0) + 1; (this.fehlt ??= []).push([p.id, ...p.p.toArray().map(v => +v.toFixed(1)), e[1]]); this.stelle(p, e); return true; } } else p.route = [...L, [s.x, s.y, s.z]];
    if (p.schlaeft && p._f) p._f.an.stop(.5); p.ri = 0; p.neu = e; p.neben = fest ? s : null; p.tempo = (e[3]?.eile ? 1.9 : p.D.kl ? 1.58 : 1.32) + (p.lauf ??= Math.random() * .16); this.haltung(p, 'geh'); return true;
  }
  lauf(p, dt) {
    if (p.gz > 0) return; const G = this.G, R = p.route, q = G.ort; let z = R[p.ri]; const sicht = p._f?.g.visible; p.nassT = G.schauer.eilt(p) ? 1.3 : 1; let w = p.tempo * p.nassT * dt * (sicht || dist2(p.p.x, p.p.z, q.x, q.z) < 40 ? 1 : 2.2); const vx = Math.sin(p.ry), vz = Math.cos(p.ry), dx = q.x - p.p.x, dz = q.z - p.p.z, dq = Math.hypot(dx, dz); p.steht = dq < .95 && (dx * vx + dz * vz) / (dq || 1) > .3 && Math.abs(q.y - p.p.y) < 1.2 && (p.gw = (p.gw || 0) + dt) < 2.5; if (sicht) { /* Zwei auf demselben Weg gehen hintereinander, nicht ineinander: Der Hintere lässt den Abstand wachsen */ if ((p.vt = (p.vt || 0) - dt) < 0) { p.vt = .2; const i = this.L.indexOf(p); const vor = this.L.some((o, j) => { if (o === p || !o.route || o.steht || o.off || o.hidden || o.tot || Math.abs(o.p.y - p.p.y) > 1.2) return false; const a = o.p.x - p.p.x, b = o.p.z - p.p.z, e = Math.hypot(a, b); return e < .35 ? j < i : e < 1.05 && (a * vx + b * vz) / e > .35 && Math.cos(o.ry - p.ry) > .3; }); p.wz = vor ? (p.wz || 0) + .2 : Math.max(0, (p.wz || 0) - .05); p.wartet = vor && p.wz < 3; } if (p.wartet) p.steht = true; } if (!p.steht) { if (dq > 1.6) p.gw = 0; const letzt = p.ri === R.length - 1; if (letzt && !p.neben && dist2(p.p.x, p.p.z, z[0], z[2]) < 1.7) { const n = p.neben = this.frei(p, this.ort(p.neu[1], p), p.neu[2], p.neu[1]); z = R[p.ri] = [n.x, n.y, n.z]; } for (let i = 0; i < 6 && w > 0; i++) { const ax = z[0] - p.p.x, az = z[2] - p.p.z, l = Math.hypot(ax, az); if (l > .02) p.ry = dampA(p.ry, Math.atan2(ax, az), 7, dt); if (l <= w) { p.p.x = z[0]; p.p.z = z[2]; w -= l; if (++p.ri >= R.length) { const e = p.neu; p.route = null; const s = p.neben || this.ort(e[1], p); p.neben = null; p.p.y = s.y; p.home = { x: s.x, y: s.y, z: s.z, ry: s.ry }; this.haltung(p, s.an || e[2]); return; } z = R[p.ri]; } else { p.p.x += ax / l * w; p.p.z += az / l * w; w = 0; } } const g = G.E.phys.ground(p.p.x, p.p.z, p.p.y + .1); if (Math.abs(g - p.p.y) < 1) p.p.y += (g - p.p.y) * Math.min(1, dt * 14); if (sicht) p.steps?.(p.tempo, dt, .1); }
    if ((p.tt = (p.tt || 0) - dt) < 0) { p.tt = .25; const n = this.netz(p.p); if (n) for (const d of n.tueren()) { const x = d.mx ?? d.x, y = d.mz ?? d.z; if (Math.abs(d.y - p.p.y) < 1.5 && dist2(x, y, p.p.x + vx * .8, p.p.z + vz * .8) < Math.max(1.3, d.w * .6 || 0)) { if (d.sol.on) { this.tuer(d, true); d.zuT = 3.2; } else if (d.zuT) d.zuT = 3.2; } } }
  }
}
