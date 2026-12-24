// Reiten: Bewegung des Spielers im Sattel
import { clamp, damp, wrapA, dist2 } from './util.js'; import { WATER } from './layout.js';
/** Spielerbewegung zu Pferd */
export function reiten(pl, dt, I, v, m, wa) {
  const h = pl.mount, G = pl.G, run = v.run && m > .7 && pl.st > 1; let sp = m < .05 ? 0 : m < .5 ? 2 : run ? (G.S.fl.sporen ? 12.2 : 11) : 5.6; if (run) { pl.st -= dt * 4; pl.stW = .5; } h.v0 = damp(h.v0, sp, sp > h.v0 ? 1.8 : 2.6, dt); if (m > .05) { const w = wrapA(wa - h.ry); h.ry += clamp(w, -1, 1) * Math.min(1, dt * (h.v0 > 7 ? 2.1 : 3)) * (Math.abs(w) > 1 ? 1.25 : 1); if (Math.abs(w) > 1.9) h.v0 = Math.min(h.v0, 2.4); }
  if (I.took('sprung') && h.ground && h.v0 > 2) { h.vy = 5.6; h.ground = false; h.p.y += .06; } const ox = h.p.x, oz = h.p.z; h.walk(Math.sin(h.ry) * h.v0, Math.cos(h.ry) * h.v0, dt); if (G.E.phys.surf === null && h.p.y < WATER - .75 && G.E.terrain.height(h.p.x, h.p.z) < G.E.terrain.height(ox, oz)) { h.p.x = ox; h.p.z = oz; h.v0 = 0; } const real = dist2(ox, oz, h.p.x, h.p.z) / (dt || 1); if (h.v0 > 3 && real < h.v0 * .35) h.v0 = damp(h.v0, real, 8, dt);
  if (h.ground && h.v0 > .6) { h.ft += h.v0 * dt; if (h.ft > (h.v0 > 3 ? 1.5 : .8)) { h.ft = 0; G.A.play(h.surf || G.E.terrain.surface(h.p.x, h.p.z) === 'stone' ? 'stone' : 'grass', { v: .5, rate: .8 }); if (h.v0 > 7) G.E.fx.burst(h.p.x - Math.sin(h.ry), h.p.y + .1, h.p.z - Math.cos(h.ry), 'staub'); } }
  h.gang(h.v0); h.f.g.visible = true; h.f.an.update(dt); h.sync(); h.sattelSitz(); pl.speed = h.v0; pl.p.copy(h.p); pl.ry = h.ry; pl.ground = true; pl.vy = 0; pl.f.unlook(); pl.f.an.base('idle', .2); pl.f.an.update(dt); pl.mk = Math.min(1, (pl.mk || 0) + dt * 2.6);
  const g = pl.f.g, s = pl.f.sex === 'f' ? .93 : .97; g.position.set(h.p.x, h.p.y + (h.sy + .36 - s) * pl.mk, h.p.z); g.rotation.y = h.ry; g.updateMatrixWorld(true); pl.f.ritt(h.v0, pl.t);
}
