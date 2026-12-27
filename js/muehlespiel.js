// Mühle: 24 Punkte, je neun Steine. Ring r (0 außen … 2 innen), Platz p (0 Ecke oben links, im Uhrzeigersinn): Punkt r * 8 + p. Stellung { b: 24 Zeichen, w, s: Steine in der Hand, am: 1 Weiß | -1 Schwarz }
export const LEER = '.'.repeat(24), anfang = () => ({ b: LEER, w: 9, s: 9, am: 1 });
export const NACHBAR = Array.from({ length: 24 }, (_, i) => { const r = i >> 3, p = i & 7, L = [r * 8 + (p + 1) % 8, r * 8 + (p + 7) % 8]; if (p & 1) { if (r) L.push(i - 8); if (r < 2) L.push(i + 8); } return L; });
export const MUEHLEN = [...[0, 1, 2].flatMap(r => [0, 2, 4, 6].map(p => [r * 8 + p, r * 8 + p + 1, r * 8 + (p + 2) % 8])), ...[1, 3, 5, 7].map(p => [p, p + 8, p + 16])], AN = Array.from({ length: 24 }, (_, i) => MUEHLEN.filter(m => m.includes(i)));
const z = s => s === 1 ? 'w' : 's', setz = (b, i, c) => b.slice(0, i) + c + b.slice(i + 1);
export const zahl = (b, c) => { let n = 0; for (const q of b) if (q === c) n++; return n; };
export const inMuehle = (b, i) => b[i] !== '.' && AN[i].some(m => m.every(k => b[k] === b[i]));
/** Steine, die genommen werden dürfen: keine aus einer Mühle, außer alle stehen in Mühlen */
export const nehmbar = (b, s) => { const c = z(s), A = []; for (let i = 0; i < 24; i++) if (b[i] === c) A.push(i); const f = A.filter(i => !inMuehle(b, i)); return f.length ? f : A; };
export const phase = S => { const c = z(S.am); return S[c] > 0 ? 'setzen' : zahl(S.b, c) === 3 ? 'springen' : 'ziehen'; };
export const ziele = (S, v) => { const L = phase(S) === 'springen' ? [...Array(24).keys()] : NACHBAR[v]; return L.filter(i => S.b[i] === '.'); };
/** Alle Züge [von oder -1, nach, genommener Stein oder -1] */
export function zuege(S) {
  const c = z(S.am), o = z(-S.am), Z = [], P = phase(S), dazu = (v, n) => { let b = v < 0 ? S.b : setz(S.b, v, '.'); b = setz(b, n, c); if (inMuehle(b, n) && b.includes(o)) for (const w of nehmbar(b, -S.am)) Z.push([v, n, w]); else Z.push([v, n, -1]); };
  if (P === 'setzen') { for (let i = 0; i < 24; i++) if (S.b[i] === '.') dazu(-1, i); } else for (let v = 0; v < 24; v++) if (S.b[v] === c) for (const n of ziele(S, v)) dazu(v, n); return Z;
}
export function zieh(S, [v, n, w]) { const c = z(S.am), T = { ...S, am: -S.am }; let b = S.b; if (v < 0) T[c]--; else b = setz(b, v, '.'); b = setz(b, n, c); if (w >= 0) b = setz(b, w, '.'); T.b = b; return T; }
/** 0: es geht weiter; 1 oder -1: dieser Spieler hat gewonnen */
export function sieger(S) { const c = z(S.am); if (S[c] + zahl(S.b, c) < 3) return -S.am; if (S[c]) return 0; if (zahl(S.b, c) > 3) { let frei = false; for (let v = 0; v < 24 && !frei; v++) if (S.b[v] === c) frei = NACHBAR[v].some(i => S.b[i] === '.'); if (!frei) return -S.am; } return 0; }
export function wert(S) {
  let w = 0; const b = S.b; w += ((zahl(b, 'w') + S.w) - (zahl(b, 's') + S.s)) * 12; for (const m of MUEHLEN) { let a = 0, d = 0; for (const i of m) if (b[i] === 'w') a++; else if (b[i] === 's') d++; if (a === 3) w += 5; else if (d === 3) w -= 5; else if (a === 2 && !d) w += 3; else if (d === 2 && !a) w -= 3; } for (let i = 0; i < 24; i++) if (b[i] !== '.') { let f = 0; for (const k of NACHBAR[i]) if (b[k] === '.') f++; w += (b[i] === 'w' ? 1 : -1) * (f * .5 + NACHBAR[i].length * .25); } return w * S.am;
}
function suche(S, t, a, b) { const e = sieger(S); if (e) return e === S.am ? 900 + t : -900 - t; if (!t) return wert(S); for (const q of zuege(S).sort((x, y) => (y[2] >= 0) - (x[2] >= 0))) { const w = -suche(zieh(S, q), t - 1, -b, -a); if (w > a) { a = w; if (a >= b) return b; } } return a; }
/** Bester Zug für den, der am Zug ist; laune streut; art 'verliert' sucht den schlechtesten, 'tollpatsch' greift meist daneben */
export function denke(S, tiefe = 2, laune = .6, art = '', R = Math.random) {
  const Z = zuege(S); if (!Z.length) return null; if (art === 'tollpatsch' && R() < .62) { const L = Z.filter(q => q[2] < 0); return (L.length ? L : Z)[R() * (L.length || Z.length) | 0]; } let best = null, bw = -1e9; for (const q of Z) { let w = -suche(zieh(S, q), tiefe - 1, -1e9, 1e9) + (R() - .5) * laune; if (art === 'verliert') w = -w - (q[2] >= 0 ? 50 : 0); if (w > bw) { bw = w; best = q; } } return best;
}
