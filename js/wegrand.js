// Am Wegrand: Erlebnisse ohne Auftrag. Wer vorbeigeht, verpasst sie; wer hinsieht, verändert etwas, und das bleibt
import { QUESTS } from './story.js'; import { TEXT } from './reisebuch.js'; import { dist2 } from './util.js';
import { Kalb } from './wegrand/kalb.js';
import { Schaf } from './wegrand/schaf.js';
import { Grenzstein } from './wegrand/grenzstein.js';
import { Sau } from './wegrand/sau.js';
import { Elf } from './wegrand/elf.js';
import { Ochsen } from './wegrand/ochsen.js';
import { Bruecke } from './wegrand/bruecke.js';
import { Topf } from './wegrand/topf.js';
import { Gans } from './wegrand/gans.js';
import { Kuckuck } from './wegrand/kuckuck.js';
import { Dach } from './wegrand/dach.js'; import { Scheuche } from './wegrand/scheuche.js';
import { Berg } from './wegrand/berg.js'; import { Tuer } from './wegrand/tuer.js';
import { Apfel } from './wegrand/apfel.js';
import { Graefin } from './graefin.js';
export const FUNDE = [Kalb, Schaf, Grenzstein, Sau, Elf, Ochsen, Bruecke, Topf, Gans, Kuckuck, Scheuche, Dach, Berg, Tuer, Apfel];
for (const C of FUNDE) { QUESTS[C.id] = { n: C.n, weg: 1, st: { 1: { t: C.buch }, 99: { t: '' } } }; TEXT[C.id] = { 1: C.buch }; }
export class Wegrand {
  constructor(G) { this.G = G; this.L = FUNDE.map(C => ({ C, a: null, w: 0 })); }
  leer() { for (const e of this.L) { e.a?.fort(); e.a = null; e.w = 0; } }
  tod() { for (const e of this.L) if (e.a) { e.a.fort(); e.a = null; e.w = 4; } }
  get sperrt() { return this.L.some(e => e.a?.sperrt); }
  aktiv(id) { return this.L.find(e => e.C.id === id)?.a; }
  update(dt) {
    const G = this.G; if (G.S.fl.graefin === 1) this.gans ??= new Graefin(G); else if (this.gans?.modus === 'folgt') this.gans.weg(); if (G.S.fl.graefin === 1) this.gans.update(dt); if (G.regie.aus && !this.immer) return; if (G.S.fl.prolog === 1 || G.S.fl.lucia === 1 || G.winter?.an || G.pl.p.y < -20) { if (this.L.some(e => e.a && !e.a.sperrt)) this.leer(); return; }
    for (const e of this.L) try { if (e.kaputt) continue; const [x, z] = e.C.ort, d = dist2(x, z, G.pl.p.x, G.pl.p.z); if (e.a) { if (d > e.C.weit + 35 && !e.a.sperrt) { e.a.fort(); e.a = null; e.w = 1; } else { if (!G.regie.wartet) e.a.update(dt); if (e.a.aus) { e.a.fort(); e.a = null; e.w = .5; } } } else if (d < e.C.weit && !G.regie.S && (e.w -= dt) <= 0) { e.w = .7; if (e.C.wenn(G, (G.S.g ??= {})[e.C.id] ??= {})) e.a = new e.C(G); } } catch (f) { /* Ein Fehler am Wegrand darf das Spiel nicht anhalten */ console.error(`Wegrand ${e.C.id}: ${f.stack}`); e.kaputt = 1; const a = e.a; e.a = null; try { a?.fort(); } catch {} }
  }
}
