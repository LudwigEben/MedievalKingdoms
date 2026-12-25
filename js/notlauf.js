// Absturzwache: merkt sich, ob das Spiel ordentlich beendet wurde, und startet nach einem Absturz von selbst sparsamer
const K = 'mk3d-lauf', KS = 'mk3d-spar', jetzt = () => Date.now(), lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, schreib = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ohne Speicher keine Wache */ } };
/** Sparstufen ändern nur Bildpuffer und Pufferauflösung. Welt, Figuren, Texturen und Geschichten bleiben in jeder Stufe vollständig */
export const SPAR = [{}, { maxPix: 1.9e6, msaa: 2, wolken: 1024 }, { maxPix: 1.35e6, msaa: 2, wolken: 768, shadow: 1536 }, { maxPix: 1.1e6, msaa: 2, wolken: 640, shadow: 1024 }];
const RUHE = 1500; // nach 25 ruhigen Minuten gilt beim nächsten Start wieder die volle Grafik
export class Notlauf {
  constructor() {
    const L = lies(K) || {}, S = lies(KS) || {}; this.stufe = Math.min(3, Math.max(0, S.stufe | 0)); this.hand = !!S.hand; this.ruhig = S.ruhig | 0; this.liste = (S.liste || []).filter(q => jetzt() - q.t < 7 * 864e5).slice(-6); this.grund = S.melde || null; this.melde = null; const alt = L.t && jetzt() - L.t < 30 * 60e3;
    if (alt && (L.phase === 'spiel' || L.phase === 'laden')) this.absturz(L.phase === 'laden' ? 'beim Laden' : 'im Spiel', true); else if (alt && L.phase === 'hinten') { this.liste.push({ t: L.t, w: 'im Hintergrund' }); if (this.liste.filter(q => jetzt() - q.t < 864e5).length > 2 && this.stufe < 1) this.setz(1); this.sichern(); }
    if (!this.grund && this.stufe && !this.hand && this.ruhig >= RUHE) { this.stufe = 0; this.ruhig = 0; this.sichern(); }
    this.melde = null; if (S.melde || this.grund) this.sichern();
    this.phase('laden');
  }
  absturz(w, hoch) { this.liste.push({ t: jetzt(), w }); this.grund = this.melde = w; this.ruhig = 0; if (hoch && this.stufe < 3) this.stufe++; this.sichern(); }
  /** hand: vom Spieler gewählt, dann bleibt die Stufe */
  setz(n, hand = false) { this.stufe = n; this.hand = hand && n > 0; this.ruhig = 0; this.sichern(); }
  sichern() { schreib(KS, { stufe: this.stufe, hand: this.hand, ruhig: this.ruhig, melde: this.melde, liste: this.liste }); }
  phase(p) { this.p = p; schreib(K, { t: jetzt(), phase: p }); }
  /** alle fünf Sekunden ein Lebenszeichen */
  takt() { const t = jetzt(); if (t - (this.lt || 0) < 5000) return; this.lt = t; if (this.p !== 'spiel') return; schreib(K, { t, phase: 'spiel' }); if (this.stufe && !this.hand && this.ruhig < RUHE) { this.ruhig += 5; if (this.ruhig % 60 === 0 || this.ruhig >= RUHE) this.sichern(); } }
  /** mehr als zwei Abstürze in fünf Minuten: nicht mehr von selbst neu laden */
  get schleife() { return this.liste.filter(q => jetzt() - q.t < 3e5).length > 2; }
  get text() { return this.liste.length ? this.liste.map(q => new Date(q.t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' ' + q.w).join(', ') : 'keine'; }
}
