// Die Gräfin: eine Gans, die dem gehört, der zuletzt gewonnen hat. Sie folgt, zischt, zwickt und hört Feinde früher als jeder Hund
import { WATER } from './layout.js'; import { clamp, dist2 } from './util.js';
const R = Math.random, { sin, cos, atan2 } = Math;
export class Graefin {
  constructor(G) { this.G = G; this.modus = 'folgt'; this.st = 0; this.t = 0; this.ruf = 0; this.S = G.vieh.schar('gans', G.pl.p.x - 2, G.pl.p.z, 1, 1, { stall: 0, y: WATER - .1, lenkt: (q, dt, d) => this.lenkt(q, dt, d) }); this.q = this.S.m[0]; this.q.g = .92; this.hinter(3); }
  hinter(r) { const p = this.G.pl.p, a = this.G.pl.cam.yaw; this.q.x = p.x - sin(a) * r; this.q.z = p.z - cos(a) * r; this.q.y = this.G.E.phys.ground(this.q.x, this.q.z, p.y + 1); }
  /** Fester Platz: sie sitzt dort und zischt, wer ihr zu nahe kommt */
  platz(x, z, ry = 0, eng = 1.3) { this.modus = 'platz'; this.o = { x, z, ry, eng }; return this; }
  setz(x, z) { this.q.x = x; this.q.z = z; this.q.y = this.G.E.phys.ground(x, z); return this; }
  folgt() { this.modus = 'folgt'; this.o = null; this.st = 0; return this; }
  weg() { this.S.weg = 1; } da() { this.S.weg = 0; return this; }
  zischt(v = 1) { const q = this.q, G = this.G; q.wut = 1.6; if (this.ruf > 0) return; this.ruf = 2.2; G.A.play('page', { v: .8 * v, rate: .55, x: q.x, z: q.z }); G.vieh.schnatter(q); }
  lenkt(q, dt, d) {
    const G = this.G, p = G.pl.p; this.t += dt; q.wut = Math.max(0, q.wut); q.frisst = 0; if (this.modus === 'platz') { const o = this.o, e = dist2(q.x, q.z, o.x, o.z); if (e > .35) return [e > 3 ? 2 : .8, atan2(o.x - q.x, o.z - q.z)]; if (d < o.eng + .5) { if (q.wut <= 0) this.zischt(); return [0, atan2(p.x - q.x, p.z - q.z)]; } q.frisst = sin(this.t * .8) > .55 ? .8 : 0; return [0, o.ry]; }
    /* Folgen: gern links hinter dem Besitzer; wer lange stillsteht, wird gezwickt */ const a = G.pl.ry, weit = G.pl.mount ? 3.4 : 1.7, zx = p.x - sin(a) * weit + cos(a) * .7, zz = p.z - cos(a) * weit - sin(a) * .7, e = dist2(q.x, q.z, zx, zz); if (d > 4 && G.pl.speed > 4) q.flat = .3; const ruhig = G.pl.speed < .2 && !G.talkTo && !G.beob && !G.regie.S && !G.ui.open && !G.pl.mount && !G.pl.tun && !G.pl.dead && !G.wohn?.ruht; this.st = ruhig ? this.st + dt : 0;
    if (this.st > 26) { if (d > .72) return [1.9, atan2(p.x - q.x, p.z - q.z)]; this.st = -14; q.wut = 1.2; this.zischt(); G.A.play('thud', { v: .25, rate: 1.9 }); G.pl.f.an.once?.('hit', { upper: true, fade: .08 }); this.zwick = (this.zwick || 0) + 1; if (this.zwick < 4) G.ui.note(['Die Gräfin hat Euch ins Knie gezwickt', 'Sie findet, Ihr steht zu lange herum', 'Wieder das Knie'][this.zwick - 1], ''); return [0, q.ry]; }
    if (G.talkTo && d < 5) { if (R() < dt * .12) this.zischt(.6); const s = G.talkTo.p; return e > 1.4 ? [.9, atan2(zx - q.x, zz - q.z)] : [0, atan2(s.x - q.x, s.z - q.z)]; } if (e > 1.1 || this.hat && e > .45) { this.hat = e > .45; return [clamp(e * .95, .6, G.pl.mount ? 9 : 6.6), atan2(zx - q.x, zz - q.z)]; } q.frisst = sin(this.t * .6 + 1) > .2 ? .85 : 0; return [0, q.ry];
  }
  update(dt) {
    const G = this.G, p = G.pl.p, q = this.q; this.ruf = Math.max(0, this.ruf - dt); if (this.modus !== 'folgt') return; const versteckt = p.y < -20 || G.S.fl.lucia === 1 || G.S.fl.prolog === 1 || G.winter?.an || G.pl.mount?.szene; this.S.weg = versteckt ? 1 : 0; if (versteckt) return; if (dist2(q.x, q.z, p.x, p.z) > 40) this.hinter(9);
    /* Sie hört Feinde, ehe man sie sieht */ if ((this.wt = (this.wt || 0) - dt) < 0) { this.wt = .8; let f = null; for (const e of G.foes) if (!e.dead && !e.weg && !e.duel && e.state === 'ruhe') { const d = e.p.distanceTo(p); if (d < 34 && d > 9) { f = e; break; } } if (f && this.warn !== (f.grp ?? f)) { this.warn = f.grp ?? f; this.ruf = 0; this.zischt(); q.ry = atan2(f.p.x - q.x, f.p.z - q.z); G.ui.note('Die Gräfin streckt den Hals. Da vorn ist jemand', ''); } else if (!f && this.warn && !G.foes.some(e => !e.dead && (e.grp ?? e) === this.warn && e.p.distanceTo(p) < 60)) this.warn = null; }
  }
}

