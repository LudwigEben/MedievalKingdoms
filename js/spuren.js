// Spuren in der Welt: Gefallene, ihre Habe, Gräber. Alles steht im Spielstand.
import * as THREE from 'three';
import { FOES, ITEMS } from './data.js'; import { clamp, dist2, wrapA } from './util.js';
const V3 = THREE.Vector3, NAH = 62, FERN = 84, GRAB = 5;
const TIER = { deer: 'Hirsch', fox: 'Fuchs' };
export class Spuren {
  constructor(G) { this.G = G; this.L = []; this.ein = 0; }
  get R() { return (this.G.S.tote ??= []); }
  /** Beim Laden: Figuren entfernen, Einträge neu verbinden */
  start() { this.leer(); this.L = this.R.map(r => this.eintrag(r)); }
  leer() { for (const e of this.L) this.ab(e); this.L = []; }
  eintrag(r) { const S = this, e = { r, type: 'beute', get x() { return r.x; }, get z() { return r.z; }, get y() { return r.y; }, r0: 2, get label() { return r.grab ? 'Habseligkeiten am Grab nehmen' : r.n + ' durchsuchen'; } }; e.weit = 2; return e; }
  /** Meldet einen Tod sofort im Spielstand an; die Figur folgt mit nimm() */
  tod(f) {
    const G = this.G, tier = !f.D, D = f.D; const lk = tier || D.beast ? null : { ...f.f.spec }; if (lk) { delete lk.scale; if (f.f.spec.scale) lk.scale = f.f.spec.scale; }
    const r = { k: tier ? f.kind : D.beast ? D.beast : 'm', a: f.kind, n: f.n || D?.n || TIER[f.kind] || 'Toter', x: +f.p.x.toFixed(2), y: +f.p.y.toFixed(2), z: +f.p.z.toFixed(2), ry: +f.ry.toFixed(2), tag: G.E.sky.day, lk, tint: tier ? f.o.tint : undefined, gr: +(f.f.g.scale.x || 1).toFixed(2) };
    this.R.push(r); const e = this.eintrag(r); e.von = f; this.L.push(e); return e;
  }
  /** Übernimmt die Figur eines Gefallenen, ohne sie neu zu bauen */
  nimm(f) { const e = f.tot; if (!e || !this.L.includes(e)) return false; if (e.fig) return true; const r = e.r; e.von = null; r.x = +f.p.x.toFixed(2); r.y = +f.p.y.toFixed(2); r.z = +f.p.z.toFixed(2); r.ry = +f.ry.toFixed(2); f.f.unlook?.(); e.fig = f.f; this.still(e, f.t > 2.6); return true; }
  /** Endhaltung einfrieren: keine Bewegungsberechnung mehr */
  still(e, fertig) { const F = e.fig; if (!fertig) { const a = F.an; a.one || a.once('death', { fade: 0, hold: true }); for (let i = 0; i < 40; i++) a.update(.1); } const r = e.r; F.g.position.set(r.x, r.y, r.z); F.g.rotation.y = r.ry; F.g.updateMatrixWorld(true); e.ruh = 1; }
  bau(e) {
    const G = this.G, r = e.r; if (r.grab) { e.fig = { g: this.grab(r) }; G.E.scene.add(e.fig.g); return; }
    const F = r.k === 'm' ? G.cast.make({ ...r.lk }) : G.cast.animal(r.k, r.tint); if (r.gr && r.k !== 'm') F.g.scale.setScalar(r.gr); G.E.scene.add(F.g); e.fig = F; F.an.base('idle', 0); F.an.once('death', { fade: 0, hold: true }); this.still(e, false);
  }
  ab(e) { const F = e.fig; if (!F) return; this.G.E.scene.remove(F.g); if (F.an) { F.an.mx.stopAllAction(); F.an.mx.uncacheRoot(F.an.mx.getRoot()); } e.fig = null; }
  /** Schlichtes Grab: Erdhügel mit Holzkreuz */
  grab(r) {
    const W = this.G.E.world, g = new THREE.Group(); if (!this.gg) { const h = new THREE.SphereGeometry(1, 18, 8, 0, 6.283, 0, 1.57), P = h.attributes.position, c = []; for (let i = 0; i < P.count; i++) { const n = 1 + Math.sin(P.getX(i) * 9 + P.getZ(i) * 7) * .06 + Math.sin(P.getZ(i) * 17) * .04; P.setXYZ(i, P.getX(i) * .46 * n, P.getY(i) * .24 * n, P.getZ(i) * .98 * n); const k = .75 + Math.sin(i * 12.9) * .2; c.push(k, k, k, 1); } h.computeVertexNormals(); h.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); const b = (w, y, d) => { const q = new THREE.BoxGeometry(w, y, d), n = q.attributes.position.count; q.setAttribute('color', new THREE.Float32BufferAttribute(Array(n * 4).fill(1), 4)); return q; }; this.gg = [h, b(.08, 1.05, .06), b(.52, .08, .05)]; }
    const M = W.mats, h = new THREE.Mesh(this.gg[0], M.get('erde')), a = new THREE.Mesh(this.gg[1], M.get('plank')), b = new THREE.Mesh(this.gg[2], M.get('plank')); a.position.set(0, .42, -1.05); a.rotation.z = .05; b.position.set(0, .66, -1.03); b.rotation.z = .08; for (const m of [h, a, b]) { m.castShadow = m.receiveShadow = true; g.add(m); } g.position.set(r.x, r.y - .02, r.z); g.rotation.y = r.ry; return g;
  }
  /** Beute anfügen (Gold g, Gegenstände L) */
  habe(f, L, g) { const e = f.tot; if (!e) return; const r = e.r; r.g = (r.g || 0) + g; r.L ??= {}; for (const i in L) r.L[i] = (r.L[i] || 0) + L[i]; }
  voll(r) { return !!(r.g || r.L && Object.keys(r.L).length); }
  /** Nächste Fundstelle für die Aktionstaste */
  such(add) { const p = this.G.pl.p; for (const e of this.L) if (this.voll(e.r) && Math.abs(e.r.x - p.x) < 2.2 && Math.abs(e.r.z - p.z) < 2.2 && !(e.von && e.von.t < 1)) add(e, 2, e.label, .3); }
  nehmen(e) { const G = this.G, r = e.r, L = r.L || {}, g = r.g || 0; r.L = {}; r.g = 0; if (g) G.gold(g); for (const i in L) G.give(i, L[i]); }
  sichtbar(r, d) { const E = this.G.E; if (d > 118) return false; if (Math.abs(r.y - this.G.pl.p.y) > 24) return false; if (d < 4) return true; const c = E.cam.position, dx = r.x - c.x, dz = r.z - c.z, l = Math.hypot(dx, dz) || 1; return (dx * E.dir.x + dz * E.dir.z) / (l * Math.hypot(E.dir.x, E.dir.z) || 1) > .3; }
  update(dt) {
    const G = this.G, p = G.pl.p, tag = G.E.sky.day; this.ein = (this.ein + 1) % 6; let neu = 0;
    for (const e of this.L) { const r = e.r; if (e.von) continue; const d = dist2(r.x, r.z, p.x, p.z), s = this.sichtbar(r, d); if (e.fig) { if (d > FERN || Math.abs(r.y - p.y) > 24) { this.ab(e); continue; } e.fig.g.visible = s; if (s) e.fig.setLod?.(d > G.E.p.npcFull * .6 ? 1 : 0); } else if (d < NAH && Math.abs(r.y - p.y) < 24 && !neu) { neu = 1; this.bau(e); } }
    if ((this.t = (this.t || 0) - dt) > 0) return; this.t = 1.5; // Aufräumen: frühestens am nächsten Spieltag und nur außer Sicht
    for (const e of [...this.L]) { const r = e.r; if (e.von || r.tag >= tag) continue; const d = dist2(r.x, r.z, p.x, p.z); if (d < 26 || d < 120 && this.sichtbar(r, d)) continue; if (r.grab) { if (tag - r.tag >= GRAB && !this.voll(r) && !r.hof) this.weg(e); continue; } if (r.k !== 'm' && !this.voll(r) || r.y < -20 && !this.voll(r)) { this.weg(e); continue; } if (r.k === 'm' && r.hof) { this.ab(e); [r.x, r.z] = r.hof; r.y = +G.E.terrain.height(r.x, r.z).toFixed(2); r.ry = 0; r.grab = 1; r.g = 0; r.L = {}; delete r.lk; } else if (r.k === 'm' && r.y > -20 && G.E.phys.ground(r.x, r.z, r.y) - G.E.terrain.height(r.x, r.z) < .12) { this.ab(e); r.grab = 1; r.y = +G.E.terrain.height(r.x, r.z).toFixed(2); delete r.lk; } else if (!this.voll(r)) this.weg(e); }
    if (this.L.length > 90) { const e = this.L.filter(e => !this.voll(e.r) && e.r.tag < tag && !e.von).sort((a, b) => a.r.tag - b.r.tag)[0]; if (e && !(e.fig && e.fig.g.visible)) this.weg(e); }
  }
  weg(e) { this.ab(e); this.L.splice(this.L.indexOf(e), 1); const i = this.R.indexOf(e.r); if (i >= 0) this.R.splice(i, 1); }
}
