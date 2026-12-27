// Handarbeit am Wegrand, von der Seite gesehen: die ganze Figur bei der Arbeit, Finger auflegen heißt zupacken
import * as THREE from 'three'; import { knopf } from '../brief.js'; import { clamp, smooth } from '../util.js';
const { min } = Math;
/** o: { S (Bühne), steh: {x, z, y, ry}, ende(ok) }. Unterklassen liefern auge(hoch) → {pos, ziel, fov}, arbeit(dt) und haende(dt, f) */
export class Zupacken {
  constructor(o) {
    this.o = o; const S = this.S = o.S, G = this.G = S.G, p = G.pl, s = o.steh; this.k = this.t = this.dr = 0; G.griffe.handfrei(); if (p.mount) p.absitzen(true); p.tun?.ende(); p.state = 'geste'; p.at = 0; p.endT = 1e9; p.speed = 0; p.place(s.x, s.z, s.ry, s.y); p.f.an.base('idle', .2); p.f.steck?.(true); G.I.reset(); G.I.enabled = false; p.nachher = this.nh = dt => { if (!this.aus) { p.f.g.updateMatrixWorld(true); this.haende?.(dt, p.f); } };
    const e = this.el = document.createElement('div'); e.id = 'beob'; e.className = 'brief blicken brett'; this.p = document.createElement('p'); const L = this.leiste = document.createElement('div'); L.className = 'pl'; e.append(this.p, L); document.querySelector('#ui').append(e); document.body.classList.add('beob'); requestAnimationFrame(() => e.classList.add('an'));
    this.ho = { pointerdown: ev => { if (ev.target?.closest?.('button,input')) return; this.dr = 1; ev.preventDefault(); }, pointerup: () => { this.dr = 0; }, pointercancel: () => { this.dr = 0; } }; for (const n in this.ho) addEventListener(n, this.ho[n], true);
    const c = G.E.cam; this.p0 = c.position.clone(); this.q0 = c.quaternion.clone(); this.f0 = c.fov; G.beob = this;
  }
  sag(t) { if (this.p.textContent !== t) this.p.textContent = t; return this; }
  knoepfe(...L) { this.leiste.replaceChildren(...L.map(([t, f]) => knopf(t, f))); return this; }
  update() {}
  takt(dt) { this.t += dt; const p = this.G.pl, s = this.o.steh; p.p.x = s.x; p.p.z = s.z; p.ry = s.ry; if (p.dead || p.combat > 2) return this.ende(); const n = this.G.regie.auto === 1 ? 6 : 1; for (let i = 0; i < n && !this.aus; i++) this.arbeit(dt); }
  kamera(dt) {
    const c = this.G.E.cam, hoch = innerWidth < innerHeight; this.k = min(1, this.k + min(dt, .05) / 1.4); const k = smooth(0, 1, this.k), { pos, ziel, fov = 46 } = this.auge(hoch, dt); this.z = this.z ? this.z.lerp(ziel, 1 - Math.exp(-dt * 3)) : ziel.clone(); this.w = this.w ? this.w.lerp(pos, 1 - Math.exp(-dt * 2)) : pos.clone(); c.position.copy(this.w); c.lookAt(this.z); const q = c.quaternion.clone(); c.position.copy(this.p0).lerp(this.w, k); c.quaternion.copy(this.q0).slerp(q, k); c.fov = this.f0 + (fov - this.f0) * k; c.updateProjectionMatrix(); this.G.pl.f.g.visible = true; return true;
  }
  ende(ok) { if (this.aus) return; this.aus = 1; const G = this.G, p = G.pl; for (const n in this.ho) removeEventListener(n, this.ho[n], true); if (G.beob === this) G.beob = null; this.el.remove(); document.body.classList.remove('beob'); G.ui.lage(null); if (p.nachher === this.nh) p.nachher = null; this.raeum?.(ok); p.cam.yaw = p.ry; p.cam.pitch = .16; p.cam.init = 0; if (p.state === 'geste') { p.state = 'frei'; p.f.an.stop(.3); } G.I.enabled = true; this.o.ende?.(ok); }
  abbruch() { this.ende(); }
}
void THREE; void clamp;
