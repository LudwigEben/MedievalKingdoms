// Zusammengewürfelte Kleidung für Räuber, Schläger, Schützen und Söldner, damit keine zwei gleich aussehen. Wenige gedeckte Farben, damit nicht zu viele Stoffe entstehen.
import { SCHNEE } from './winter.js';
const R = Math.random, W = (...L) => L[Math.random() * L.length | 0], P = q => R() < q;
const TUCH = ['#3a3226', '#2e3328', '#42281c', '#33302e', '#4a3d28'], MANTEL = ['#241d16', '#2a2c25', '#35241a'], HAAR = ['#1d1410', '#2a1a10', '#5a3a20', '#7a5a34', '#6b665e'], HAUT = ['#ffffff', '#f1dccb', '#e3c6ae'];
export function kluft(art) {
  const L = { hair: W('hairparted', 'hairbuzz', 'hairlong'), hairC: W(...HAAR), beard: P(.65) ? 1 : 0, skin: W(...HAUT), scale: .95 + R() * .1 }, bauer = P(.5); L.outfit = bauer ? 'peasant' : 'ranger'; L.tex = bauer ? W('b', 'c', 'd', 'e') : W('a', 'b', 'c', 'd');
  const kopf = R(); if (kopf < .34) L.gugel = W(...TUCH); else if (kopf < .52 && !bauer) L.hood = 1; else if (kopf < .66) { L.helmet = art === 'schlaeger' ? W('nasal', 'eisenhut') : 'nasal'; L.steel = W('#5d5a55', '#4b4640'); }
  if (P(.55)) L.surcoat = W(...TUCH); if (P(.3)) L.cloak = W(...MANTEL); if (P(.25) && !L.gugel && !L.hood) L.kragen = W('#5a4632', '#6b6258', '#3a2c20');
  if (art === 'raeuber') { L.weapon = W('schwert', 'schwert', 'klinge', 'kolben', 'axt'); if (P(.25)) L.shield = 'rund'; }
  if (art === 'schlaeger') { L.weapon = W('axt', 'kolben', 'axt'); L.shield = 'rund'; L.pauldron = 1; L.scale += .04; }
  if (art === 'schuetze') { L.helmet = null; L.weapon = null; L.bow = W('bogen', 'jagdbogen'); if (!L.gugel) L.hood = bauer ? 0 : 1; }
  if (art === 'soeldner') return { outfit: 'guard', tex: W('b', 'c'), mail: 1, hair: L.hair, hairC: L.hairC, beard: L.beard, skin: L.skin, scale: L.scale, helmet: W('eisenhut', 'eisenhut', 'nasal'), steel: W('#5d5a55', '#6b6964'), weapon: W('schwert', 'schwert', 'kolben'), shield: W('rund', 'wappen'), surcoat: P(.6) ? W('#4a1f18', '#2b3a34', '#3c3526', '#4d4228') : null, cloak: P(.25) ? W(...MANTEL) : null, pauldron: P(.4) ? 1 : 0 };
  return L;
}
export const ZUFALL = new Set(['raeuber', 'schlaeger', 'schuetze', 'soeldner']);
const KITTEL = ['#5b4a2e', '#4a2a22', '#33434d', '#4b4a34', '#6a5b45', '#3c4a34', '#57402c', '#5d3a28'];
/** Gegürteter Kittel für Männer in Bauernkleidung. Fest nach Aussehen, damit jeder seine Farbe behält. */
const WOLLE = ['#4a3a2a', '#3a3f34', '#5a4a3a', '#3b3440', '#54301f', '#2f3a44', '#4c4538', '#463028'];
/** Winterkleidung: Umhang, Gugel oder Pelzkragen, je nach Person fest gewählt */
export function warm(L) {
  if (typeof L !== 'object' || L.robe || L.outfit === 'habit' || L.nackt) return L; let n = 5; for (const c of JSON.stringify([L.hair, L.hairC, L.tex, L.form, L.scale, L.gown, L.skirt])) n = (n * 33 + c.charCodeAt(0)) >>> 0; const f = WOLLE[n % 8], M = { ...L }; n = n >>> 4; if (L.cloak && (L.gugel || L.hood || L.helmet || L.haube)) return L; const kopf = L.gugel || L.hood || L.helmet || L.haube; if (!L.cloak && (n % 10 < 7 || kopf)) M.cloak = f; if (!kopf && L.sex !== 'f' && !L.mail && L.outfit !== 'guard') M.gugel = WOLLE[(n >>> 3) % 8]; if (!M.gugel && !L.mail && !L.hood && !L.kragen) M.kragen = '#6b6258'; return M;
}
export function kittel(L) { return SCHNEE.y > .5 ? warm(sommer(L)) : sommer(L); }
function sommer(L) {
  if (L.outfit !== 'peasant' || L.sex === 'f' || L.surcoat !== undefined || L.apron || L.skirt || L.robe || L.mail) return L; let n = 11; for (const c of JSON.stringify(L)) n = (n * 31 + c.charCodeAt(0)) >>> 0; n = (n ^ n >>> 13) * 1540483477 >>> 0; n ^= n >>> 15; n >>>= 0; return n % 10 < 6 ? { ...L, surcoat: KITTEL[(n >>> 5) % KITTEL.length] } : L;
}
