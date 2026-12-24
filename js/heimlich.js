// Schleichen: Sicht und Gehör der Wachen, Verdacht, Überwältigen, stille Schüsse
import { tauchen } from './schwimmen.js';
import { clamp, dist2, wrapA } from './util.js';
export class Heimlich {
  constructor(G) { this.G = G; this.an = false; this.v = 0; this.zeig = 0; this.weg = 0; }
  start() { this.an = false; this.v = 0; this.anzeige(0, true); }
  um() { const p = this.G.pl; if (this.an) return this.aus(); if (p.mount || p.nass || p.dead || p.p.y > 900) return; this.an = true; this.G.A.play('cloth', { v: .3 }); this.knopf(); if (this.G.foes.some(f => !f.dead && !f.friedlich && f.state === 'ruhe' && f.p.distanceTo(p.p) < 45)) this.G.festAlt?.('Vor dem Einschleichen'); }
  aus() { if (!this.an) return; this.an = false; this.knopf(); }
  knopf() { document.querySelector('#pads .p8')?.classList.toggle('an', this.an); }
  /** Helligkeit am Ort des Spielers: 0,25 dunkle Nacht bis 1 heller Tag oder Lichtschein */
  licht() { const G = this.G, p = G.pl.p, n = G.E.U.uNight.value; if ((this.lt = (this.lt || 0) - 1) < 0) { this.lt = 12; let l = 0; for (const q of G.E.world.lamps) { const d = Math.hypot(q.x - p.x, q.z - p.z, (q.y - p.y) * .6); if (d < 7) l = Math.max(l, 1 - d / 8); } this.lampe = l; } const nacht = G.kn.kniff('heimlich', 2) ? .3 : .45; return clamp(Math.max(1 - n * (1 - nacht), this.lampe * (p.y < -20 ? .8 : n) + (p.y < -20 ? .4 : 0))); }
  /** Merkt die Wache etwas? Baut Verdacht auf; true, sobald sie Alarm schlägt */
  merkt(f, d, ang, dt, weite = 12) {
    const G = this.G, p = G.pl, P = G.E.phys; if (d > weite * 2 && !f.arg) return false; const sp = p.speed, R = weite * (.35 + .65 * this.licht()) * (1 - G.kn.r('heimlich') * .045) * (sp < .3 ? .7 : 1), H = (sp > 2 ? 4.5 : sp > .4 ? 2.1 : .8) * (G.kn.kniff('heimlich') ? .6 : 1); let zu = -.16; const sicht = ang < 1.2 && d < R && P.sees({ x: f.p.x, y: f.p.y + 1.5, z: f.p.z }, { x: p.p.x, y: p.p.y + 1, z: p.p.z });
    if (sicht) zu = .4 + 2.2 * (1 - d / R) ** 1.4; else if (d < H) zu = .75; f.arg = clamp((f.arg || 0) + zu * dt, 0, 1); if (zu > 0) f.ahnt = { x: p.p.x, z: p.p.z }; if (f.arg > .4 && !f.horcht) { f.horcht = 1; G.ui.zeichen?.(f, '?'); G.A.play('latch', { v: .3, x: f.p.x, z: f.p.z }); } else if (f.arg < .08) f.horcht = 0; this.hoch = Math.max(this.hoch || 0, f.arg); if (f.arg >= 1) { G.ui.zeichen?.(f, '!'); return true; } if (d < 14 && sp > .4) { this.weg += sp * dt; if (this.weg > 5) { this.weg = 0; G.kn.ueben('heimlich', 5, 'schleichen', 22); } } return false;
  }
  update(dt) {
    const p = this.G.pl; if (this.G.I.took('schleichen')) p.nass ? tauchen(p) : this.um(); if (this.an && (p.mount || p.nass || p.dead || p.combat > 4)) this.aus(); this.k = clamp((this.k || 0) + (this.an && p.state === 'frei' && !p.zielt ? dt : -dt) * 4.5); const nah = this.G.foes.some(f => !f.dead && f.state === 'ruhe' && !f.beast && f.p.distanceTo(p.p) < 26); const F = this.fremd || 0; F > .04 && !(this.an && this.hoch > F) ? this.anzeige(F, false, 1) : this.anzeige(this.an ? this.hoch || 0 : 0, !this.an || !(nah || this.hoch > .01)); this.hoch = 0;
  }
  anzeige(v, aus, w) { const e = document.querySelector('#auge'); if (!e) return; if (e.hidden !== !!aus) e.hidden = !!aus; if (aus) return; const k = Math.round(v * 40) + (w ? 100 : 0); if (k === this.ak) return; this.ak = k; e.querySelector('i').style.transform = `scaleX(${k % 100 / 40})`; e.querySelector('span').textContent = w ? (v < .35 ? 'Ein Blick' : v < .7 ? 'Man mustert Euch' : 'Gleich erkannt!') : v < .05 ? 'Unbemerkt' : v < .4 ? 'Vorsicht' : 'Verdacht'; e.classList.toggle('arg', v >= .4); }
  /** Ahnungslose Wache von hinten überwältigen */
  such(add) { const G = this.G; if (!this.an || G.pl.state !== 'frei') return; for (const f of G.foes) if (this.greifbar(f)) add({ x: f.p.x, y: f.p.y, z: f.p.z, f: () => this.pack(f) }, 1.9, 'Überwältigen', 1.4); }
  greifbar(f) { return !f.dead && !f.beast && !f.duel && !f.D.boss && f.state === 'ruhe' && !(f.arg >= 1) && f.p.distanceTo(this.G.pl.p) < 1.9 && Math.abs(wrapA(f.face(this.G.pl.p) - f.ry)) > 1.45; }
  pack(f) {
    const G = this.G, p = G.pl; p.ry = p.face(f.p); p.gesture('block', .85, .7); f.starr = () => {}; f.f.an.once('hithead', { fade: .1, hold: true, speed: .5 }); G.A.play('cloth', { v: .5 }); G.regie.nach(.55, () => { if (f.dead) return; f.starr = null; f.still = 1; G.A.play('thud', { v: .3, rate: .8 }); f.die(); this.fund(f); G.ui.note('Überwältigt', 'gut'); G.kn.ueben('heimlich', 14, 'pack', 12); });
  }
  /** Ein stiller Tod: Alarm schlägt nur, wer hinsieht oder daneben steht */
  fund(f) { const G = this.G; for (const e of G.foes) { if (e === f || e.dead || e.state !== 'ruhe' || e.p.distanceTo(f.p) > 16) continue; const d = e.p.distanceTo(f.p), a = Math.abs(wrapA(e.face(f.p) - e.ry)); if (d < 2.6 || a < 1.05 && G.E.phys.sees({ x: e.p.x, y: e.p.y + 1.5, z: e.p.z }, { x: f.p.x, y: f.p.y + 1, z: f.p.z })) { G.ui.zeichen?.(e, '!'); e.alert(); } else if (d < 9) { e.arg = Math.max(e.arg || 0, .55); e.horcht = 1; e.ahnt = { x: f.p.x, z: f.p.z }; G.ui.zeichen?.(e, '?'); } } }
  /** Rundgang und Entdeckung von Toten bei wachsamen Gruppen; Rückgabe: Geschwindigkeit, Richtung in f.wd */
  gang(f, dt) {
    const G = this.G; if (f.horcht && f.ahnt) { const d = dist2(f.p.x, f.p.z, f.ahnt.x, f.ahnt.z); f.wd = Math.atan2(f.ahnt.x - f.p.x, f.ahnt.z - f.p.z); f.ht = 0; if (!this.an) f.arg = Math.max(0, (f.arg || 0) - dt * .1); if (f.arg < .1) { f.horcht = 0; f.ahnt = null; } return f.arg > .5 && d > 2 ? 1.1 : 0; }
    if (f.wach && (f.wt2 = (f.wt2 || Math.random()) - dt) < 0) { f.wt2 = .5; for (const e of G.foes) if (e !== f && e.dead && !e.gesehen && e.p.distanceTo(f.p) < 9 && Math.abs(wrapA(f.face(e.p) - f.ry)) < 1.1 && G.E.phys.sees({ x: f.p.x, y: f.p.y + 1.5, z: f.p.z }, { x: e.p.x, y: e.p.y + .5, z: e.p.z })) { e.gesehen = 1; G.ui.zeichen?.(f, '!'); f.alert(); return 0; } }
    const R = f.runde; if (!R) { if (dist2(f.p.x, f.p.z, f.home.x, f.home.z) > 1.2) { f.wd = Math.atan2(f.home.x - f.p.x, f.home.z - f.p.z); return 1.2; } f.ry0 ??= f.ry; f.wd = f.ry0; return 0; }
    if (f.halt > 0) { f.halt -= dt; f.wd = f.ry; return 0; } const q = R[f.ri = (f.ri || 0) % R.length], d = dist2(f.p.x, f.p.z, q[0], q[1]); if (d < .7) { f.ri = (f.ri + 1) % R.length; f.halt = q[2] ?? 1.5; return 0; } f.wd = Math.atan2(q[0] - f.p.x, q[1] - f.p.z); return 1.25;
  }
}
