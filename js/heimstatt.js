// Zuhause nach dem Ende: eigenes Bett, eigene Truhe, Ertrag des Hofes
import { ITEMS } from './data.js';
const HOF = ['auen1', 'auen2', 'auen3', 'auen4'];
export class Heimstatt {
  constructor(G) { this.G = G; }
  get S() { return (this.G.S.heim ??= { truhe: [], tag: this.G.E.sky.day, geld: 0 }); }
  /** Gehört dieses Haus der Spielfigur? */
  eigen(id) { const F = this.G.S.fl; return HOF.includes(id) && (F.auehof === 1 || F.ausgang === 'sturm'); }
  /** Was seit dem letzten Besuch hereinkam; der Hof trägt höchstens sechs Tage auf */
  ertrag() { const G = this.G, S = this.S, n = Math.min(6, G.E.sky.day - S.tag); if (n < 1) return 0; S.tag = G.E.sky.day; if (G.S.brand?.auen1 || G.S.brand?.auen2) return 0; const g = n * (G.S.fl.auehof ? 14 : 8); G.gold(g); return g; }
  /** Ausgeruht im eigenen Bett: der nächste Tag beginnt mit einem Vorteil */
  async schlafen(B) { const G = this.G; if (G.foes.some(f => !f.dead && !f.friedlich && f.state !== 'ruhe' && f.state !== 'heim')) return G.ui.note('Nicht, solange Gegner in der Nähe sind', 'schlecht'); const S = G.S; await G.rest(B); if (S !== G.S) return; G.pl.buffs.kraft = 240; G.ui.note('Gut geschlafen: vier Minuten lang stärker', 'gut'); }
  truhe(wo = 'hof') { const G = this.G, g = wo === 'hof' ? this.ertrag() : 0; G.pl.gesture('interact', .9, 1.4); G.A.play('chest', { v: .7 }); if (g) G.ui.note(`Bertha hat den Ertrag hineingelegt: ${g} Pfennige`, 'gut'); G.ui.truhe(); }
  hinein(id, n = 1) { const G = this.G, L = this.S.truhe; if (ITEMS[id].t === 'quest') return 'Das behaltet Ihr lieber bei Euch'; n = Math.min(n, G.count(id)); if (Object.values(G.S.eq).includes(id) && G.count(id) <= n) return 'Zuerst ablegen'; if (!n || !G.take(id, n)) return 'Nicht vorhanden'; const e = L.find(i => i.id === id); if (e) e.n += n; else L.push({ id, n }); return null; }
  heraus(id, n = 1) { const L = this.S.truhe, e = L.find(i => i.id === id); if (!e) return 'Nicht vorhanden'; n = Math.min(n, e.n); e.n -= n; if (!e.n) L.splice(L.indexOf(e), 1); this.G.give(id, n, true); return null; }
}
