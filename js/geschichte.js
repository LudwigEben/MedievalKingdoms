// Grundlage einer Geschichte: Bühne mit Zustand im Spielstand
import { Buehne } from './bausteine.js';
export class Geschichte extends Buehne {
  get D() { return (this.G.S.g ??= {})[this.id] ??= {}; }
  get F() { return this.G.S.fl; }
  weiter(st) { this.G.setQ(this.id, st); }
  ende(text, o = {}) { const G = this.G; G.setQ(this.id, 99); if (o.xp) G.xp(o.xp); if (o.gold) G.gold(o.gold); if (text) G.ui.banner(o.titel || 'Ausgang', text); }
}
