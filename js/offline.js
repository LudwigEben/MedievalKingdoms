// Offline-Betrieb: lädt alle Spieldateien in den Gerätespeicher, setzt Abbrüche fort, meldet den Stand
const DATEN = 'mk3d-dateien', STAND = 'mk3d-stand', TEIL = 4 * 1048576, $ = s => document.querySelector(s);
const lies = async k => { const r = await (await caches.open(STAND)).match(k); return r ? r.json() : null; }, hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const TYP = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', wasm: 'application/wasm', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', mp3: 'audio/mpeg', ogg: 'audio/ogg', woff2: 'font/woff2', glb: 'model/gltf-binary', txt: 'text/plain; charset=utf-8', md: 'text/plain; charset=utf-8' };
export class Offline {
  constructor() { this.stand = 'aus'; this.text = ''; this.anteil = 0; this.version = ''; this.hoerer = new Set(); }
  get moeglich() { return 'serviceWorker' in navigator && 'caches' in window && !!crypto?.subtle && window.top === window && !/[?&]ohnespeicher/.test(location.search); }
  setze(stand, text) { this.stand = stand; this.text = text; for (const f of this.hoerer) f(this); }
  async start() {
    if (!this.moeglich) return this.setze('aus', ''); try { await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); } catch (e) { return this.setze('aus', ''); } const a = await lies('/__aktiv').catch(() => null); if (a) { this.version = a.version; this.setze('bereit', 'Offline bereit'); }
    addEventListener('online', () => this.pruefe()); document.addEventListener('visibilitychange', () => { if (!document.hidden && !['bereit', 'neu'].includes(this.stand)) this.pruefe(); }); this.pruefe();
  }
  /** Verzeichnis der aktuellen Fassung holen und fehlende Dateien nachladen */
  async pruefe() {
    if (this.laeuft) return; this.laeuft = true; let a = null, n;
    try {
      a = await lies('/__aktiv'); try { const r = await fetch('dateien.json', { cache: 'no-store' }); if (!r.ok) throw new Error(r.status); n = await r.json(); } catch (e) { return this.setze(a ? 'bereit' : 'warte', a ? 'Offline bereit' : 'Keine Verbindung. Der Download wird später fortgesetzt.'); }
      this.version ||= n.version; if (a?.version === n.version) return this.setze('bereit', 'Offline bereit'); const w = await lies('/__naechste'); if (w?.version === n.version) return this.setze('neu', 'Neue Fassung geladen. Sie gilt ab dem nächsten Start.');
      const D = await caches.open(DATEN), da = new Set((await D.keys()).map(r => r.url.split('__inhalt/')[1])), L = Object.entries(n.dateien), ges = L.reduce((s, [, d]) => s + d[1], 0); let fertig = 0; const offen = []; for (const [p, d] of L) da.has(d[0]) ? fertig += d[1] : offen.push([p, d]); const zeig = x => { this.anteil = (fertig + (x || 0)) / ges; this.setze('laedt', a ? `Neue Fassung wird geladen: ${Math.floor(this.anteil * 100)} %` : `Spiel wird auf dem Gerät gesichert: ${Math.floor(this.anteil * 100)} %`); }; zeig();
      let i = 0; const arbeit = async () => { while (i < offen.length) { const [p, [h, g]] = offen[i++]; if (!da.has(h)) { const b = g > TEIL * 1.5 ? await this.gross(p, h, g, zeig) : await this.klein(p, h); await D.put(new URL('__inhalt/' + h, document.baseURI), new Response(b, { headers: { 'content-type': TYP[p.split('.').pop()] || 'application/octet-stream', 'content-length': String(g) } })); da.add(h); } fertig += g; zeig(); } }; await Promise.all([arbeit(), arbeit(), arbeit()]);
      await caches.delete('mk3d-teile'); const S = await caches.open(STAND); if (a) { await S.put('/__naechste', new Response(JSON.stringify(n))); this.setze('neu', 'Neue Fassung geladen. Sie gilt ab dem nächsten Start.'); } else { await S.put('/__aktiv', new Response(JSON.stringify(n))); this.version = n.version; navigator.serviceWorker.controller?.postMessage('neu-lesen'); this.setze('bereit', 'Offline bereit'); }
    } catch (e) { console.info('Sichern unterbrochen:', e?.message); this.setze(a ? 'bereit' : 'warte', a ? 'Offline bereit' : e?.name === 'QuotaExceededError' ? 'Zu wenig freier Speicher für den Offline-Betrieb.' : 'Download unterbrochen. Er wird fortgesetzt.'); if (e?.name !== 'QuotaExceededError') setTimeout(() => this.pruefe(), 20000); } finally { this.laeuft = false; }
  }
  async stimmt(b, h) { return hex(await crypto.subtle.digest('SHA-256', b)).startsWith(h); }
  async klein(p, h) { for (const cache of ['default', 'reload']) { const r = await fetch(p, { cache }); if (!r.ok) throw new Error(p + ' ' + r.status); const b = await r.arrayBuffer(); if (await this.stimmt(b, h)) return b; } throw new Error('Prüfsumme: ' + p); }
  /** Große Dateien stückweise, damit ein Abbruch höchstens ein Stück kostet */
  async gross(p, h, g, zeig) {
    const T = await caches.open('mk3d-teile'), B = new Uint8Array(g); for (let o = 0; o < g; o += TEIL) { const k = `/__teil/${h}/${o}`, da = await T.match(k); let b; if (da) b = await da.arrayBuffer(); else { const e = Math.min(g, o + TEIL) - 1, r = await fetch(p, { headers: { range: `bytes=${o}-${e}` }, cache: 'no-store' }); if (r.status === 200) { const q = await r.arrayBuffer(); if (await this.stimmt(q, h)) return q; throw new Error('Prüfsumme: ' + p); } if (r.status !== 206) throw new Error(p + ' ' + r.status); b = await r.arrayBuffer(); if (b.byteLength !== e - o + 1) throw new Error('Teilstück: ' + p); await T.put(k, new Response(b)); } B.set(new Uint8Array(b), o); zeig(o); }
    if (await this.stimmt(B, h)) return B.buffer; await caches.delete('mk3d-teile'); throw new Error('Prüfsumme: ' + p);
  }
  /** Statuszeile auf dem Startbild */
  zeile() { const e = document.createElement('div'); e.id = 'offline'; const f = () => { e.hidden = !this.text; e.className = this.stand; e.textContent = ''; const s = document.createElement('span'); s.textContent = this.text; e.append(s); if (this.stand === 'laedt') { const b = document.createElement('div'), i = document.createElement('i'); b.className = 'bar'; i.style.transform = `scaleX(${this.anteil})`; b.append(i); e.append(b); } }; f(); this.hoerer.add(f); return e; }
}
