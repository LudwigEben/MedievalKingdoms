// Grundlage der Erlebnisse am Wegrand
import { Geschichte } from '../geschichte.js'; import { schlusswort } from '../reisebuch.js';
/** Grundlage: ort [x, z], weit: ab hier steht die Bühne, wenn(G, D): Bedingung, n: Name im Reisebuch, buch: erster Eintrag. Der Zustand liegt in S.g[id] */
export class Fund extends Geschichte {
  static weit = 90;
  constructor(G) { super(G); this.id = this.constructor.id; this.t = 0; this.st = this.D.st || 0; }
  /** Abgeschlossen: Eintrag im Reisebuch, ohne dass je ein Auftrag bestand */
  fertig(text, st = 'fertig') { const G = this.G; this.D.st = st; this.D.tag = G.E.sky.day; if (G.S.q[this.id]) return; G.S.q[this.id] = { st: 99, n: 0 }; (G.S.tb ??= {})[this.id] = [1, 99]; schlusswort(G.S, this.id, text); G.ui.note(`Im Reisebuch: ${this.constructor.n}`, 'gut'); G.A.play('page', { v: .4 }); }
  update(dt) { this.t += dt; const G = this.G; if (G.beob?.o?.S === this && G.beob.takt) G.beob.takt(dt); for (const x of [...this.abl]) if (!x.aus) x.update?.(dt); this.takt?.(dt); }
  tage() { return this.G.E.sky.day - (this.D.tag || 0); }
}
