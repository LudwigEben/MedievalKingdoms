// Spielstände: IndexedDB, ersatzweise localStorage, zusätzlich als Textcode
const DB = 'medieval-kingdoms-3d', ST = 'staende';
export class Saves {
  constructor() { this.mode = 'speicher'; this.mem = {}; }
  async init() {
    try { this.db = await new Promise((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blockiert')); setTimeout(() => no(new Error('Zeitüberschreitung')), 4000); }); this.db.onversionchange = () => this.db.close(); this.mode = 'indexeddb'; try { await navigator.storage?.persist?.(); } catch (e) { /* freiwillige Zusage des Browsers */ } return; } catch (e) { console.warn('IndexedDB nicht verfügbar', e?.message); }
    try { localStorage.setItem(DB + '-t', '1'); localStorage.removeItem(DB + '-t'); this.mode = 'localstorage'; } catch (e) { console.warn('Kein dauerhafter Speicher verfügbar'); }
  }
  tx(m, f) { return new Promise((ok, no) => { const t = this.db.transaction(ST, m), r = f(t.objectStore(ST)); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); }
  async put(slot, d) { if (this.mode === 'indexeddb') return this.tx('readwrite', s => s.put(d, slot)); if (this.mode === 'localstorage') return localStorage.setItem(`${DB}-${slot}`, JSON.stringify(d)); this.mem[slot] = JSON.stringify(d); }
  async get(slot) { try { if (this.mode === 'indexeddb') return (await this.tx('readonly', s => s.get(slot))) || null; const t = this.mode === 'localstorage' ? localStorage.getItem(`${DB}-${slot}`) : this.mem[slot]; return t ? JSON.parse(t) : null; } catch (e) { console.warn('Spielstand unlesbar', slot, e); return null; } }
  async del(slot) { if (this.mode === 'indexeddb') return this.tx('readwrite', s => s.delete(slot)); if (this.mode === 'localstorage') localStorage.removeItem(`${DB}-${slot}`); delete this.mem[slot]; }
  async all() { const o = {}; for (const s of ['auto', '1', '2', '3']) o[s] = await this.get(s); return o; }
  static code(d) { const b = new TextEncoder().encode(JSON.stringify(d)); let s = ''; for (const c of b) s += String.fromCharCode(c); return 'MK3D1.' + btoa(s); }
  static decode(t) { t = t.trim(); if (!t.startsWith('MK3D1.')) throw new Error('Kein gültiger Spielstandcode.'); const s = atob(t.slice(6)); const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, c => c.charCodeAt(0)))); if (!d || d.v !== 1 || !d.hero || !Array.isArray(d.inv)) throw new Error('Der Code ist unvollständig.'); return d; }
}
