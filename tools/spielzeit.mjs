// Schätzt die Spielzeit aus dem Spiel selbst: Wörter der Geschichten, Wege zwischen den Zielen, Stufen der Aufgaben. Aufruf: node tools/spielzeit.mjs (Server auf 8802)
import { open } from '../tests/browser.mjs'; import fs from 'fs';
const HAUPT = new Set(['knappe', 'siegel', 'feuer', 'schatten', 'aechtung', 'wille', 'heerlager', 'lager', 'heer', 'schlacht', 'ordnung', 'sturm', 'abrechnung', 'gruft']);
const o = await open({ g: 'leistung', w: 640, h: 400 }), Q = await o.ev(async () => {
  const { QUESTS } = await import('/js/story.js'), { MODULE } = await import('/js/geschichten.js'), S = (await import('/js/game.js')).fresh(); __game.ohneFilm = true; __game.load(S); const G = __game.G; G.regie.aus = true; const wo = {}; for (const m of MODULE) for (const k in m.q || {}) wo[k] = m.id;
  const start = { siegel: [-120, 36] }, L = []; for (const id in QUESTS) { let p = start[id] || null, weg = 0; const st = Object.keys(QUESTS[id].st).map(Number).filter(n => n < 99); for (const n of st) { G.S.q[id] = { st: n, n: 0 }; let m = null; try { m = G.marker(id); } catch (e) { /* Ziel entsteht erst im Spiel */ } if (m && isFinite(m.x)) { if (p) weg += Math.hypot(m.x - p[0], m.z - p[1]); p = [m.x, m.z]; } } delete G.S.q[id]; L.push({ id, n: QUESTS[id].n, st: st.length, weg: Math.round(weg), mod: wo[id] || 'kern' }); } return L; });
await o.b.close();
const woerter = f => { const s = fs.readFileSync(f, 'utf8').replace(/^\s*\/\/.*$/gm, ''); let n = 0; for (const m of s.matchAll(/'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) { const t = (m[1] ?? m[2]).replace(/\$\{[^}]*\}/g, ' '), w = t.trim().split(/\s+/).filter(x => /[A-Za-zÄÖÜäöüß]{2}/.test(x)); if (w.length >= 3 && /[a-zäöü]{3}/.test(t) && !/[{};=]|gl_|vec\d/.test(t)) n += w.length; } return n; };
const T = {}; for (const f of fs.readdirSync('js/geschichten')) T[f.replace('.js', '')] = woerter('js/geschichten/' + f); T.kern = woerter('js/story.js');
if (process.argv[2] === 'roh') { for (const q of Q) console.log(q.mod.padEnd(14), q.id.padEnd(14), String(q.st).padStart(3), String(q.weg).padStart(6), q.n); console.log(T); }
export { Q, T, HAUPT };
if (process.argv[2] !== 'roh') {
  const DATEI = { knappe: ['knappe'], kern: ['kern'], lucia: ['lucia', 'lucia-eis', 'lucia-sturm'], wille: ['wille', 'aechtung', 'gepaeck', 'abrechnung', 'vorzeichen'], lager: ['lager', 'heerleute'] }, frei = new Set(Object.values(DATEI).flat());
  const M = {}; for (const q of Q) { const h = HAUPT.has(q.id) ? 'Haupthandlung' : 'Nebengeschichten', m = M[h] ??= { a: 0, st: 0, weg: 0, w: 0 }; m.a++; m.st += q.st; m.weg += q.weg; }
  const hw = ['knappe', 'wille', 'aechtung', 'gepaeck', 'abrechnung', 'vorzeichen', 'lager', 'schlacht', 'ordnung', 'sturm'], sum = L => L.reduce((s, k) => s + (T[k] || 0), 0); M.Haupthandlung.w = sum(hw) + T.kern * .6; M.Nebengeschichten.w = sum(Object.keys(T).filter(k => !hw.includes(k) && k !== 'kern')) + T.kern * .4; void frei;
  const z = (m, k) => { const [an, wpm, tat, um, v] = k ? [.8, 150, 3, 1.8, 3.6] : [.55, 200, 1.2, 1.3, 5]; return [m.w * an / wpm / 60, m.st * tat / 60, m.weg * um / v / 3600]; };
  for (const n in M) { const a = z(M[n], 0), b = z(M[n], 1), s = x => x.reduce((p, q) => p + q, 0); console.log(`${n}: ${M[n].a} Aufgaben, ${M[n].st} Stufen, ${Math.round(M[n].w)} Wörter, ${(M[n].weg / 1000).toFixed(1)} km Luftlinie → ${s(a).toFixed(1)} bis ${s(b).toFixed(1)} h (lesen ${a[0].toFixed(1)}–${b[0].toFixed(1)}, handeln ${a[1].toFixed(1)}–${b[1].toFixed(1)}, Wege ${a[2].toFixed(1)}–${b[2].toFixed(1)})`); }
}
