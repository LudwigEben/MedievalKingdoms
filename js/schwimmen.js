// Schwimmen: Züge, Strömung, Ausdauer im Wasser, Rettung ans Ufer
import { clamp, damp, dampA, lerp } from './util.js'; import { WATER, riverX } from './layout.js'; import { flussD } from './terrain.js'; import { ITEMS } from './data.js';
/** Wassertiefe an einer Stelle; 0 auf dem Trockenen */
export const tiefe = (P, x, z, y) => Math.max(0, WATER - P.ground(x, z, y));
/** Die Rüstung zieht nach unten: 1 leicht bis 1,9 schwer */
export const last = S => 1 + clamp(((ITEMS[S.eq.body]?.def || 0) - 6) / 20) * .6 + (ITEMS[S.eq.head]?.def > 6 ? .15 : 0) + (S.eq.s ? .15 : 0);
/** Ein Bildtakt im Wasser; Rückgabe: Geschwindigkeit */
export function schwimmen(pl, dt, v, m, wa) {
  const G = pl.G, S = pl.S, r = G.kn.r('schwimmen'), L = last(S), P = G.E.phys; if (!pl.nass) { pl.nass = 1; pl.zugT = 0; G.A.play('platsch', { v: clamp(.35 + pl.speed * .08, 0, .9) }); for (let i = 0; i < 16; i++) spritz(G, pl.p.x, pl.p.z, 1); if (L > 1.4 && !S.fl.schwerNass) { S.fl.schwerNass = 1; G.ui.note('Die Rüstung zieht Euch nach unten. Leichter gekleidet schwimmt es sich besser.', 'schlecht'); } G.heim?.aus(); }
  const boden = P.ground(pl.p.x, pl.p.z, pl.p.y); if (!pl.tauch && WATER - boden > 2.4 && !S.fl.tauchHinweis && L < 1.5) { S.fl.tauchHinweis = 1; G.ui.note('Hier ist es tief. Mit „Schleichen“ taucht Ihr unter.', ''); } if (pl.tauch) return unten(pl, dt, v, m, boden, r, L);
  const leer = pl.st <= 0, eil = v.run && m > .7 && !leer, sp = m < .05 ? 0 : (eil ? 2.9 + r * .11 : 1.8 + r * .08) * m * (leer ? .5 : 1) / (.65 + L * .35); pl.speed = damp(pl.speed, sp, 3.2, dt); if (m > .05) pl.ry = dampA(pl.ry, wa, 4.5, dt);
  const flut = flussD(pl.p.x, pl.p.z) < 7 ? .5 * (G.flut || 1) : 0, s = (riverX(pl.p.z + 1) - riverX(pl.p.z - 1)) / 2, n = Math.hypot(1, s); const y0 = pl.p.y; pl.p.y = Math.min(y0, WATER - .9); pl.walk(Math.sin(pl.ry) * pl.speed + s / n * flut, Math.cos(pl.ry) * pl.speed + flut / n, dt); pl.p.y = y0;
  const k = (m < .05 ? .9 : eil ? 9 : 4.2) * L * (1 - r * .06); pl.st = Math.max(0, pl.st - k * dt); pl.stW = .4; if (pl.st <= 0 && !G.free) { pl.keuch(); S.hp -= dt * 5; G.ui.low(); if (!pl.not) { pl.not = 1; G.ui.note('Die Kräfte lassen nach. Ans Ufer!', 'schlecht'); } if (S.hp < pl.maxHp * .12) return stranden(pl); } else if (pl.st > 12) pl.not = 0;
  const ruh = Math.sin(pl.t * 2.1) * .035, tief = leer ? .13 : 0; pl.p.y = damp(pl.p.y, WATER - (pl.speed > .4 ? .03 : .17) + ruh - tief, 7, dt); pl.vy = 0; pl.ground = true; pl.f.an.base(pl.speed > .4 ? 'swim' : 'swimidle', .3, pl.speed > .4 ? .7 + pl.speed * .22 : 1);
  pl.zugT += pl.speed * dt; if (pl.zugT > 1.5) { pl.zugT = 0; G.A.play('platsch', { v: .16 + pl.speed * .05, rate: 1.2 + Math.random() * .3 }); for (let i = 0; i < 5; i++) spritz(G, pl.p.x + Math.sin(pl.ry) * .5, pl.p.z + Math.cos(pl.ry) * .5, .5); } if ((pl.kielT = (pl.kielT || 0) - dt) < 0) { pl.kielT = .09; G.E.fx.emit({ x: pl.p.x - Math.sin(pl.ry) * .3 + (Math.random() - .5) * .5, y: WATER + .03, z: pl.p.z - Math.cos(pl.ry) * .3 + (Math.random() - .5) * .5, vy: .02, s0: .1, s1: .5 + pl.speed * .1, l: 1.3, a: .13, r: .8, gC: .88, b: .9, drag: 1 }); }
}
/** Untertauchen und wieder hinauf */
export function tauchen(pl, an = !pl.tauch) {
  const G = pl.G; if (an && WATER - G.E.phys.ground(pl.p.x, pl.p.z, pl.p.y) < 2) return G.ui.note('Zu flach zum Tauchen', ''); if (!!pl.tauch === !!an) return; pl.tauch = an ? 1 : 0; G.A.play('platsch', { v: .8, rate: an ? .7 : 1.1 }); G.A.wasser(an); for (let i = 0; i < 14; i++) spritz(G, pl.p.x, pl.p.z, 1.2); if (an) { pl.luft = 1; pl.tq = 0; } else { G.ui.lage(null); if ((pl.luft ?? 1) < .3) pl.keuch(); }
}
/** Unter Wasser: am Grund entlang, solange die Luft reicht */
function unten(pl, dt, v, m, boden, r, L) {
  const G = pl.G, lang = 15 + r * 4; pl.tq += dt; pl.luft -= dt / lang * (m > .7 && v.run ? 1.5 : 1); const wa = pl.cam.yaw - Math.atan2(v.x, -v.y), sp = m < .05 ? 0 : (v.run ? 2.5 : 1.7) * m * (1 + r * .05); pl.speed = damp(pl.speed, sp, 3, dt); if (m > .05) pl.ry = dampA(pl.ry, wa, 4, dt); const x0 = pl.p.x, z0 = pl.p.z, y0 = pl.p.y; pl.walk(Math.sin(pl.ry) * pl.speed, Math.cos(pl.ry) * pl.speed, dt); pl.p.y = y0; const g = G.E.phys.ground(pl.p.x, pl.p.z, y0); pl.p.y = damp(pl.p.y, Math.min(WATER - .5, g + .55 + Math.sin(pl.t * 1.7) * .06), 1.9, dt); pl.vy = 0; pl.ground = true; pl.f.an.base(pl.speed > .3 ? 'swim' : 'swimidle', .3, .7 + pl.speed * .2); pl.stW = .4;
  if ((pl.blas = (pl.blas || 0) - dt) < 0) { pl.blas = .25 + Math.random() * .9; for (let i = 0; i < 3; i++) G.E.fx.emit({ x: pl.p.x + Math.sin(pl.ry) * .5, y: pl.p.y + .5, z: pl.p.z + Math.cos(pl.ry) * .5, vx: (Math.random() - .5) * .3, vy: .9 + Math.random() * .5, vz: (Math.random() - .5) * .3, s0: .02, s1: .06, l: 1.4, a: .5, r: .7, gC: .9, b: .95 }); if (Math.random() < .5) G.A.play('platsch', { v: .08, rate: 2 }); }
  G.ui.lage(pl.luft < .3 ? 'Hinauf!' : 'Luft', clamp(pl.luft), ''); if (pl.luft <= 0 || WATER - g < 1.5) { if (pl.luft <= 0) { pl.S.hp = Math.max(1, pl.S.hp - 8); pl.st = Math.min(pl.st, 25); G.ui.note('Keine Luft mehr', 'schlecht'); } tauchen(pl, false); } else if (pl.tq > 3) G.kn.ueben('schwimmen', dt * .8, 'tauchen', 60);
}
/** Farbe und Dunst unter Wasser; der Schleifknopf heißt im Wasser „Tauchen“ */
let decke, knopf;
export function unterwasser(G, dt) {
  const E = G.E, p = G.pl, k = E.unterW = damp(E.unterW || 0, p.tauch ? 1 : 0, 7, dt); if (!decke) { decke = document.createElement('div'); decke.id = 'wasser'; document.body.insertBefore(decke, document.querySelector('#ui')); knopf = document.querySelector('[data-b=schleichen] small'); } const o = k < .02 ? 0 : k; if (decke.o !== o) { decke.o = o; decke.style.opacity = o; decke.style.display = o ? 'block' : 'none'; } const t = p.tauch ? 'Auf' : p.nass ? 'Tauchen' : 'Leise'; if (knopf && knopf.textContent !== t) knopf.textContent = t;
}
export function spritz(G, x, z, k = 1) { const a = Math.random() * 6.28, q = Math.random(); G.E.fx.emit({ x: x + Math.sin(a) * .3, y: WATER + .05, z: z + Math.cos(a) * .3, vx: Math.sin(a) * (.6 + q) * k, vy: (1.2 + Math.random() * 1.8) * k, vz: Math.cos(a) * (.6 + q) * k, g: -7, s0: .05, s1: .09, l: .55, a: .5, r: .85, gC: .92, b: .95 }); }
/** Wieder an Land: Wasser läuft aus den Kleidern */
export function trocken(pl, dt) { if (pl.tauch) tauchen(pl, false); if (pl.nass) { pl.nass = 0; pl.not = 0; pl.tropf = 9; pl.G.A.play('platsch', { v: .3, rate: .8 }); } if (pl.tropf > 0) { pl.tropf -= dt; if (Math.random() < dt * 16 * pl.tropf / 9) { const a = Math.random() * 6.28; pl.G.E.fx.emit({ x: pl.p.x + Math.sin(a) * .2, y: pl.p.y + .5 + Math.random() * .7, z: pl.p.z + Math.cos(a) * .2, vy: -.4, g: -8, s0: .022, s1: .018, l: .4, a: .6, r: .8, gC: .9, b: 1 }); } } }
/** Niemand ertrinkt: Wer die Kraft verliert, wird ans nächste Ufer getragen */
function stranden(pl) {
  const G = pl.G; if (pl.strand) return; pl.strand = 1; pl.S.hp = pl.maxHp * .2; let b = null, bd = 1e9; for (let r = 3; r < 40 && !b; r += 1.5) for (let a = 0; a < 6.28; a += .4) { const x = pl.p.x + Math.sin(a) * r, z = pl.p.z + Math.cos(a) * r, y = G.E.terrain.height(x, z); if (y > WATER + .25 && r < bd && !G.E.phys.push({ x, y, z }, .5, 1.7)) { b = { x, z }; bd = r; } }
  G.leise(() => { pl.strand = 0; pl.nass = 0; pl.tropf = 12; pl.st = 25; pl.speed = 0; if (b) pl.place(b.x, b.z, pl.ry); pl.cam.init = 0; G.E.sky.time = (G.E.sky.time + .5) % 24; pl.gesture('getup', 1.6, 1); G.ui.banner('Ans Ufer gespült', 'Ihr hustet Wasser. Das war knapp.', 1); });
}
