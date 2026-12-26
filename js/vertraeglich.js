// Verträglichkeit: Jeder Spielstand, alt oder neu, wird beim Laden an die laufende Fassung angepasst. Nichts geht verloren: Unbekanntes wird beiseitegelegt und kehrt zurück, sobald eine Fassung es wieder kennt
import { ITEMS } from './data.js'; import { QUESTS } from './story.js';
const ding = o => o && typeof o === 'object' && !Array.isArray(o), zahl = v => typeof v === 'number' && Number.isFinite(v);
/** Fehlende oder unbrauchbare Felder aus der Vorlage ergänzen */
function auffuellen(S, V) { for (const k in V) { const v = V[k], s = S[k]; if (v === null) { if (s === undefined) S[k] = null; } else if (Array.isArray(v)) { if (!Array.isArray(s)) S[k] = v; } else if (ding(v)) { if (!ding(s)) S[k] = v; else if (k === 'skills' || k === 'stat' || k === 'eq') for (const j in v) if (s[j] === undefined || zahl(v[j]) && !zahl(s[j])) s[j] = v[j]; } else if (zahl(v) ? !zahl(s) : s === undefined) S[k] = v; } }
export function richten(S, vorlage) {
  auffuellen(S, vorlage); const P = ding(S.fremd) ? S.fremd : { inv: [], q: {} }; P.inv = Array.isArray(P.inv) ? P.inv : []; P.q = ding(P.q) ? P.q : {};
  // Gegenstände
  const da = [], weg = []; for (const e of [...S.inv, ...P.inv]) { if (!ding(e) || typeof e.id !== 'string' || !(e.n > 0)) continue; (Object.hasOwn(ITEMS, e.id) ? da : weg).push(e); } S.inv = []; for (const e of da) { const a = S.inv.find(q => q.id === e.id); if (a) a.n += e.n; else S.inv.push(e); } P.inv = weg;
  for (const k in S.eq) if (S.eq[k] && !Object.hasOwn(ITEMS, S.eq[k])) S.eq[k] = k === 'body' ? vorlage.eq.body : null;
  // Aufgaben: Kennt diese Fassung eine Stufe nicht, gilt die nächste davor, sonst die erste
  for (const k in P.q) if (QUESTS[k] && !S.q[k]) { S.q[k] = P.q[k]; delete P.q[k]; }
  for (const k in S.q) { const q = S.q[k], Q = QUESTS[k]; if (!ding(q) || !zahl(q.st)) { delete S.q[k]; continue; } if (!Q) { P.q[k] = q; delete S.q[k]; continue; } if (q.st === 99 || q.st === 0 || Q.st[q.st]) continue; const L = Object.keys(Q.st).map(Number).filter(n => n < 99).sort((a, b) => a - b); q.st = L.filter(n => n < q.st).pop() ?? L[0]; q.n = 0; }
  if (S.track && (!S.q[S.track] || S.q[S.track].st === 99)) S.track = Object.keys(S.q).find(k => S.q[k].st !== 99 && S.q[k].st) || null;
  if (S.hero && !(zahl(S.hero.x) && zahl(S.hero.y) && zahl(S.hero.z))) S.hero = null; if (S.hero && !zahl(S.hero.ry)) S.hero.ry = 0;
  if (P.inv.length || Object.keys(P.q).length) S.fremd = P; else delete S.fremd; return S;
}
/** Wo seit dem Speichern gebaut oder gegraben wurde, steht die Figur danach nicht in der Wand und nicht im Boden */
export function freistellen(E, p) {
  if (p.y < -20) return p; const F = E.phys, t = E.terrain, q = { x: p.x, y: p.y, z: p.z }, h = t.height(q.x, q.z); if (q.y < h - .25) q.y = h; if (!F.deep(q, .18, 1.6)) return q;
  for (let i = 0; i < 6 && F.push(q, .3, 1.7); i++); if (!F.deep(q, .18, 1.6) && Math.hypot(q.x - p.x, q.z - p.z) < 1.2) { q.y = F.ground(q.x, q.z, Math.max(q.y, t.height(q.x, q.z))); return q; }
  for (let r = 1; r < 14; r += .8) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + r, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, y = F.ground(x, z, t.height(x, z) + .5), s = { x, y, z }; if (y > -1 && !F.deep(s, .35, 1.7)) return s; } return q;
}
