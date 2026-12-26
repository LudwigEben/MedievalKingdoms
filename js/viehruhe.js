// Weidevieh lebt: es legt sich nieder, steht auf, wenn man nahe kommt, und meldet sich ab und zu
import { Zusatz } from './tiere.js'; import { clamp, smooth } from './util.js';
const R = Math.random, { atan, min, sin, max } = Math, LAUT = { cow: ['muh', .5, 60, 170], sheep: ['maeh', .4, 30, 100], pig: ['grunz', .4, 14, 45] }, TIEF = { cow: .5, sheep: .5 };
export const redet = c => { const L = LAUT[c.kind]; if (L) c.G.A.play(L[0], { v: L[1], rate: c.lagT ??= .92 + (c.nr * 37 % 17) / 100, vary: .05, x: c.p.x, z: c.p.z }); };
/** Vor der Bewegung: gedrehte Knochen zurücksetzen und entscheiden, ob es liegt */
export function vorRuhe(c, dt, d) {
  c.lager?.z.zurueck(); const G = c.G, L = LAUT[c.kind]; if (!L || c.dead) return; const t = G.E.sky.time, nacht = t > 20.8 || t < 5.6;
  if ((c.lautT ??= L[2] * R()) < 0) { c.lautT = L[2] + R() * (L[3] - L[2]); if (d < 40 && !nacht && !G.regie.S && !G.talkTo && !(G.viehT > G.S.sec)) { G.viehT = G.S.sec + 5; redet(c); } } c.lautT -= dt;
  const tief = TIEF[c.kind]; if (!tief) return; const q = c.lager ??= { l: 0, ls: 0, t: 5 + R() * 40, z: new Zusatz(c.f.obj), f: c.f }; if (q.f !== c.f) { q.f = c.f; q.z = new Zusatz(c.f.obj); q.l = q.ls = 0; }
  const stoer = c.flee > 0 || c.druck > 0 || c.fest || d < 2.6 || G.winter?.an; q.t -= dt; if (stoer) { q.ls = 0; q.t = max(q.t, 12); } else if (q.t < 0) { q.ls = q.ls ? 0 : R() < (nacht ? .9 : t > 10.5 && t < 15.5 ? .5 : .12) ? 1 : 0; q.t = q.ls ? nacht ? 200 + R() * 200 : 60 + R() * 120 : nacht ? 8 + R() * 14 : 30 + R() * 60; }
  if (q.ls && c.go) q.ls = c.v ? 0 : q.ls; if (q.l > .01 || q.ls) { c.go = 0; c.t = 0; } q.l += clamp(q.ls - q.l, -dt * (c.flee > 0 ? 1.6 : .5), dt * .45);
}
/** Nach der Bewegung: Rinder und Schafe gehen vorn zuerst nieder und stehen hinten zuerst auf */
export function nachRuhe(c) {
  const q = c.lager; if (!q) return; const o = c.f.obj, tief = TIEF[c.kind]; if (q.l < .001) { if (q.an) { q.an = 0; o.position.y = 0; o.rotation.set(0, 0, 0); } return; } q.an = 1; const u = 1 - q.l, h = 1 - smooth(0, .55, u), f = 1 - smooth(.42, 1, u); o.position.y = -tief * (h + f) / 2; o.rotation.set(atan(tief * (f - h) / 1.35), 0, (c.nr % 2 ? .16 : -.16) * min(h, f)); for (const s of ['L', 'R']) { q.z.dreh('FrontUpLeg' + s, -1.3 * f); q.z.dreh('FrontLowLeg' + s, 2.2 * f); q.z.dreh('BackUpLeg' + s, -1.2 * h); q.z.dreh('BackLowLeg' + s, 1.8 * h); } q.z.dreh('Neck', .12 * f + .03 * sin(c.G.S.sec * .7 + c.nr));
}
