// Schach nach den Regeln des 12. Jahrhunderts, ohne Bild: Die Königin geht ein Feld schräg, der Alte springt zwei Felder schräg, der Bauer geht immer nur ein Feld.
// Brett: 64 Zeichen, Feld 0 = a1, 63 = h8. Weiß groß (K Q A S T B), Schwarz klein, Punkt = leer
export const ANFANG = 'TSAQKAST' + 'BBBBBBBB' + '.'.repeat(32) + 'bbbbbbbb' + 'tsaqkast';
export const feld = n => n.charCodeAt(0) - 97 + (n[1] - 1) * 8, name = f => 'abcdefgh'[f & 7] + ((f >> 3) + 1);
const weiss = c => c >= 'A' && c <= 'Z', art = c => c.toUpperCase(), eigen = (c, s) => c !== '.' && weiss(c) === (s === 1);
const K8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], S8 = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], SCHRAEG = [[1, 1], [-1, 1], [-1, -1], [1, -1]], GERADE = [[1, 0], [0, 1], [-1, 0], [0, -1]];
/** Felder, auf die die Figur von f aus ziehen darf, ohne Rücksicht auf ein Schach gegen den eigenen König */
export function ziele(b, f) {
  const c = b[f], s = weiss(c) ? 1 : -1, x = f & 7, y = f >> 3, Z = [], an = (u, v) => { if (u < 0 || v < 0 || u > 7 || v > 7) return 0; const q = u + v * 8; if (eigen(b[q], s)) return 0; Z.push(q); return b[q] === '.'; };
  switch (art(c)) {
    case 'K': for (const [u, v] of K8) an(x + u, y + v); break;
    case 'Q': for (const [u, v] of SCHRAEG) an(x + u, y + v); break;
    case 'A': for (const [u, v] of SCHRAEG) an(x + 2 * u, y + 2 * v); break;
    case 'S': for (const [u, v] of S8) an(x + u, y + v); break;
    case 'T': for (const [u, v] of GERADE) for (let i = 1; an(x + u * i, y + v * i); i++); break;
    case 'B': { const q = f + 8 * s; if (q >= 0 && q < 64 && b[q] === '.') Z.push(q); for (const u of [-1, 1]) if (x + u >= 0 && x + u < 8 && y + s >= 0 && y + s < 8 && eigen(b[q + u], -s)) Z.push(q + u); }
  }
  return Z;
}
/** Zug ausführen; ein Bauer am Ende des Brettes wird Königin */
export const zieh = (b, a, z) => { let c = b[a]; if (c === 'B' && z > 55) c = 'Q'; else if (c === 'b' && z < 8) c = 'q'; const L = b.split(''); L[a] = '.'; L[z] = c; return L.join(''); };
export function imSchach(b, s) { const k = b.indexOf(s === 1 ? 'K' : 'k'); if (k < 0) return true; for (let f = 0; f < 64; f++) if (eigen(b[f], -s) && ziele(b, f).includes(k)) return true; return false; }
export const erlaubt = (b, f) => { const s = weiss(b[f]) ? 1 : -1; return ziele(b, f).filter(z => art(b[z]) !== 'K' && !imSchach(zieh(b, f, z), s)); };
export function zuege(b, s) { const Z = []; for (let f = 0; f < 64; f++) if (eigen(b[f], s)) for (const z of erlaubt(b, f)) Z.push([f, z]); return Z; }
export const matt = (b, s) => imSchach(b, s) && !zuege(b, s).length;
/** Wer nur noch den König hat, hat verloren: der beraubte König */
export const beraubt = (b, s) => { for (const c of b) if (eigen(c, s) && art(c) !== 'K') return false; return true; };
export const mattzuege = (b, s) => zuege(b, s).filter(([a, z]) => matt(zieh(b, a, z), -s));
const WERT = { K: 0, Q: 2.2, A: 1.6, S: 5, T: 7, B: 1 };
export function wert(b) { let w = 0; for (let f = 0; f < 64; f++) { const c = b[f]; if (c === '.') continue; const s = weiss(c) ? 1 : -1, a = art(c), y = s === 1 ? f >> 3 : 7 - (f >> 3), m = 3.5 - Math.abs((f & 7) - 3.5); w += s * (WERT[a] + (a === 'B' ? y * .07 + m * .03 : a === 'K' ? 0 : m * .06 + (y > 1 ? .08 : 0))); } return w; }
/** Rechnender Gegner; laune mischt gleichwertige Züge. Liefert [von, nach] oder null */
export function denke(b, s, tiefe = 2, laune = .25) {
  let kn = 0; const such = (b, s, t, a, c) => { if (++kn > 60000) return s * wert(b); if (!t) return s * wert(b); let L = []; for (let f = 0; f < 64; f++) if (eigen(b[f], s)) for (const z of ziele(b, f)) { if (art(b[z]) === 'K') return 900 + t; L.push([f, z, b[z] === '.' ? 0 : WERT[art(b[z])]]); } L.sort((p, q) => q[2] - p[2]); let best = -999; for (const [f, z] of L) { const w = -such(zieh(b, f, z), -s, t - 1, -c, -a); if (w > best) best = w; if (best > a) a = best; if (a >= c) break; } return best; };
  let M = null, mw = -1e9; for (const [f, z] of zuege(b, s)) { const n = zieh(b, f, z); let w; if (matt(n, -s)) w = 5000; else if (!zuege(n, -s).length) w = -50; else w = -such(n, -s, tiefe - 1, -1e9, 1e9); w += Math.random() * laune; if (w > mw) { mw = w; M = [f, z]; } } return M;
}
