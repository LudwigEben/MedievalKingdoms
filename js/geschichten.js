// Geschichten: Verzeichnis und Ablauf. Jede Geschichte leitet ihren Aufbau allein aus der Aufgabenstufe ab, damit jeder Spielstand sie fortsetzen kann.
import { QUESTS, PEOPLE, SIGNS, FOLK, BARKS } from './story.js'; import { ITEMS, FOES, GROUPS, SHOPS, CHESTS } from './data.js'; 
import { NEUES, GEREDE, SZENEN, PREISE, ORTE } from './folgen.js';
import * as eiche from './geschichten/eiche.js'; import * as hirsch from './geschichten/hirsch.js'; import * as gewicht from './geschichten/gewicht.js'; import * as braut from './geschichten/braut.js'; import * as fehde from './geschichten/fehde.js'; import * as kloster from './geschichten/kloster.js'; import * as heiliger from './geschichten/heiliger.js'; import { MEHR as konvent } from './geschichten/konvent.js'; import { MEHR as dienste } from './geschichten/dienste.js'; import * as stadt from './geschichten/stadt.js'; import * as gaeste from './geschichten/gaeste.js'; import { MEHR as stadtg } from './geschichten/stadtgeschichten.js'; import * as dorf from './geschichten/dorf.js'; import { MEHR as dorfg } from './geschichten/dorfgeschichten.js'; import * as burg from './geschichten/burg.js'; import { MEHR as burgg } from './geschichten/burggeschichten.js'; import * as schilf from './geschichten/schilf.js'; import { MEHR as schilfg } from './geschichten/schilfgeschichten.js';
export const MODULE = [eiche, hirsch, gewicht, braut, fehde, kloster, heiliger, ...konvent, ...dienste, stadt, gaeste, ...stadtg, dorf, ...dorfg, burg, ...burgg, schilf, ...schilfg];
for (const m of MODULE) { Object.assign(QUESTS, m.q || {}); Object.assign(PEOPLE, m.leute || {}); Object.assign(ITEMS, m.dinge || {}); Object.assign(FOES, m.gegner || {}); Object.assign(SHOPS, m.laeden || {}); Object.assign(SIGNS, m.schilder || {}); Object.assign(CHESTS, m.truhen || {}); GROUPS.push(...(m.gruppen || [])); FOLK.push(...(m.volk || [])); Object.assign(BARKS, m.rufe || {}); m.einbau?.(PEOPLE, QUESTS); const f = m.folgen || {}; NEUES.push(...(f.neues || [])); GEREDE.push(...(f.gerede || [])); SZENEN.push(...(f.szenen || [])); ORTE.push(...(f.orte || [])); for (const k in f.preise || {}) { const alt = PREISE[k], neu = f.preise[k]; PREISE[k] = G => (alt?.(G) ?? 1) * neu(G); } }
/** Bauten der Geschichten; läuft beim Aufbau der Welt */
export const bauten = W => { for (const m of MODULE) m.bau?.(W); };
export class Geschichten {
  constructor(G) { this.G = G; this.L = []; for (const m of MODULE) if (m.Ablauf) { const a = this[m.id] = new m.Ablauf(G); a.id = m.id; this.L.push(a); } }
  start() { const G = this.G; G.S.g ??= {}; for (const a of this.L) { a.fort(); a.st = undefined; } }
  leer() { for (const a of this.L) { a.fort(); a.st = undefined; } }
  update(dt) { const G = this.G; if (G.regie.aus && !this.immer) return; for (const a of this.L) { const st = G.q(a.id); if (st !== a.st) { const alt = a.st; if (a['bleibt' + st] !== alt || alt === undefined) a.fort(); a.st = st; a.uhr = 0; a['an' + st]?.(alt); } a.uhr += dt; if (a.st) { for (const x of [...a.abl]) if (!x.aus) x.update?.(dt); a['takt' + a.st]?.(dt); } a.immer?.(dt); } }
  tod() { for (const a of this.L) if (a.st && a.st !== 99) a.tod?.(); }
  /** Läuft gerade etwas, das sich nicht speichern lässt? */
  get sperrt() { return this.L.some(a => a.sperrt); }
}
