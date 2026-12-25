// Vorausberechnetes: Gelände, Felsnetze und Höhen des Kultbilds aus assets/voraus.bin. Fehlt die Datei oder passt sie nicht, rechnet das Spiel selbst.
// Neu erzeugen: node tools/voraus.mjs. Mit ?neu in der Adresse wird die Datei nicht benutzt.
const ART = { f32: Float32Array, u32: Uint32Array, u16: Uint16Array, u8: Uint8Array };
export const VORAUS = {
  v: null, aus: /[?&]neu\b/.test(globalThis.location?.search || ''), benutzt: [],
  async laden() {
    if (this.aus || this.v) return; try {
      const r = await fetch('assets/voraus.bin'); if (!r.ok) throw new Error(r.status); const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), k = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), v = {};
      for (const [name, art, ab, zahl] of k.teile) v[name] = new ART[art](b, ab, zahl); this.v = v; this.k = k;
    } catch (e) { console.warn('Vorausberechnetes nicht nutzbar, es wird neu gerechnet:', e.message); }
  },
  /** Teile holen; pruefe(v) muss zustimmen */
  nimm(name, pruefe = () => true) { const v = this.v; if (!v || !pruefe(v, this.k)) { if (v) console.warn('Vorausberechnetes veraltet: ' + name); return null; } this.benutzt.push(name); return v; }
};
