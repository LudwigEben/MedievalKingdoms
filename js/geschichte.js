// Grundlage einer Geschichte: Bühne mit Zustand im Spielstand
import { schlusswort } from './reisebuch.js'; import * as THREE from 'three'; import { Buehne } from './bausteine.js';
const V3 = THREE.Vector3;
export class Geschichte extends Buehne {
  get D() { return (this.G.S.g ??= {})[this.id] ??= {}; }
  get F() { return this.G.S.fl; }
  /** Blickpunkte für Filmszenen: Kopf einer Figur, Kamera schräg vor ihr, Gesichtslicht, Lippenbewegung */
  kopf(s, dy = 1.58) { return () => new V3(s.p.x, s.p.y + dy * (s.f?.spec?.scale || 1), s.p.z); }
  vorn(s, d = 1.6, w = .5, y = 1.55) { return () => new V3(s.p.x + Math.sin(s.ry + w) * d, s.p.y + y, s.p.z + Math.cos(s.ry + w) * d); }
  lampe(s, w = .8) { return () => new V3(s.p.x + Math.sin(s.ry + w) * 1.7, s.p.y + 2.1, s.p.z + Math.cos(s.ry + w) * 1.7); }
  redet(s) { return dt => { s.redet = 1; s.f?.mimic?.(dt, 1); }; }
  /** Nahaufnahme eines Sprechers */
  gross(s, wer, t, o = {}) { const { d = Math.max(3.4, 1.7 + t.length * .058), w = .45, von = 1.9, bis = 1.55, y = 1.52, los, ...r } = o; return { d, v: [this.vorn(s, von, w, y), this.vorn(s, bis, w * .8, y + .03)], a: [this.kopf(s)], fov: [40, 33], wer, t, licht: this.lampe(s, w > 0 ? .8 : -.8), dabei: this.redet(s), los: x => { if (!x && !s.liegt && s.haltung !== 'sit' && s.haltung !== 'crouch') s.spiel('talk', { speed: .85 }); los?.(x); }, ...r }; }
  stell(x, z, ry, y) { const p = this.G.pl; if (p.mount) p.absitzen(true); p.place(x, z, ry, y); p.cam.yaw = ry; p.cam.init = 0; p.speed = 0; p.combat = 0; p.ziehT = 0; p.f.steck(true); p.f.an.base('idle', 0); /* Nach einem weiten Sprung fliegt die Gesprächskamera sonst quer durch das Land */ const k = this.G.E.cam.position; if (k.distanceTo(p.p) > 7) { k.set(p.p.x - Math.sin(ry) * 1.5, p.p.y + 1.9, p.p.z - Math.cos(ry) * 1.5); p.ct = null; } }
  abraeum(...L) { for (const s of L) { s?.weg?.(); this.fig = this.fig.filter(q => q !== s); } }
  weiter(st) { this.G.setQ(this.id, st); }
  ende(text, o = {}) { const G = this.G; schlusswort(G.S, this.id, text); G.setQ(this.id, 99); if (o.xp) G.xp(o.xp); if (o.gold) G.gold(o.gold); if (text) G.ui.banner(o.titel || 'Ausgang', text); }
}
