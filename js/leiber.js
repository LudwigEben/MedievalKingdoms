// Tiere sind keine Luft: jeder Körper ist eine Kapsel aus Brustkorb und Hals, wer dagegen läuft, wird außen herumgeschoben, und das Tier merkt es
/** Kapsel je Tierart in Metern: hinten, vorn, Halbmesser; gemessen an den Modellen */
const LEIB = { kamel: [-.85, .95, .34], baer: [-.55, .75, .27], horse: [-.9, 1.0, .31], cow: [-.82, 1.2, .34], sheep: [-.3, .5, .24], pig: [-.52, .62, .26], deer: [-.48, .7, .2], wolf: [-.62, .6, .17] };
const alle = new Set();
/** Jedes gezeichnete Tier meldet sich an; vergessene Tiere verschwinden von selbst aus der Liste */
export const anmelden = (b, kind) => { if (LEIB[kind]) alle.add(new WeakRef(Object.assign(b, { leib: LEIB[kind], art: kind }))); };
let nah = [], n = 0;
const sammle = p => { nah = []; for (const w of alle) { const b = w.deref(); if (!b) { alle.delete(w); continue; } const g = b.g; if (!g.parent || !g.visible) continue; const e = g.matrixWorld.elements, x = g.parent.isScene ? g.position.x : e[12], z = g.parent.isScene ? g.position.z : e[14]; if (Math.abs(x - p.x) < 9 && Math.abs(z - p.z) < 9) nah.push(b); } };
/** Schiebt die Figur a aus allen Tierkörpern in der Nähe; gibt das berührte Tier zurück */
export function leiber(a, r, ohne) {
  const p = a.p; if (n++ % 12 === 0) sammle(p); let hit = null;
  for (const b of nah) {
    if (b === ohne || b.durch) continue; const g = b.g; if (!g.parent || !g.visible) continue; const e = g.matrixWorld.elements, frei = g.parent.isScene; const x = frei ? g.position.x : e[12], y = frei ? g.position.y : e[13], z = frei ? g.position.z : e[14]; if (y - p.y > 1.5 || p.y - y > 1.3) continue;
    const k = frei ? g.scale.x : Math.hypot(e[8], e[9], e[10]), s = frei ? Math.sin(g.rotation.y) : e[8] / k, c = frei ? Math.cos(g.rotation.y) : e[10] / k, L = b.leib, dx = p.x - x, dz = p.z - z, u = Math.min(L[1] * k, Math.max(L[0] * k, dx * s + dz * c)), qx = dx - s * u, qz = dz - c * u, m = r + L[2] * k; let d = Math.hypot(qx, qz); if (d >= m) continue;
    let nx = qx / d, nz = qz / d; if (d < .02) { nx = c; nz = -s; d = 0; } p.x += nx * (m - d); p.z += nz * (m - d); hit = b;
  } return hit;
}
/** Abstand eines Punktes von der Körperoberfläche, wenn das Tier bei x, z stünde */
export const abstand = (b, x, z, p) => { const L = b.leib; if (!L) return 9; const k = b.g.scale.x, s = Math.sin(b.g.rotation.y), c = Math.cos(b.g.rotation.y), dx = p.x - x, dz = p.z - z, u = Math.min(L[1] * k, Math.max(L[0] * k, dx * s + dz * c)); return Math.hypot(dx - s * u, dz - c * u) - L[2] * k; };
