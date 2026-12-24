// Service Worker: liefert das Spiel aus dem Gerätespeicher. Dateien liegen nach Inhalt (Prüfsumme) abgelegt,
// eine Fassung gilt erst, wenn alle ihre Dateien da sind, und wird nur beim Start (Seitenaufruf) gewechselt.
const DATEN = 'mk3d-dateien', STAND = 'mk3d-stand', AKTIV = '/__aktiv', NEU = '/__naechste';
let aktiv; // undefined = noch nicht gelesen, null = keine vollständige Fassung
const lies = async k => { const r = await (await caches.open(STAND)).match(k); return r ? r.json() : null; };
const inhalt = h => new Request(new URL('__inhalt/' + h, self.registration.scope));
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data === 'neu-lesen' && !aktiv) aktiv = undefined; });
async function wechsel() { // fertige neue Fassung übernehmen
  const n = await lies(NEU); if (!n) return; const S = await caches.open(STAND); await S.put(AKTIV, new Response(JSON.stringify(n))); await S.delete(NEU); aktiv = n;
  const D = await caches.open(DATEN), soll = new Set(Object.values(n.dateien).map(d => d[0])); for (const r of await D.keys()) { const h = r.url.split('__inhalt/')[1]; if (h && !soll.has(h)) await D.delete(r); }
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), B = new URL(self.registration.scope); if (q.method !== 'GET' || u.origin !== B.origin || !u.pathname.startsWith(B.pathname)) return; let p = decodeURIComponent(u.pathname.slice(B.pathname.length)); if (p === '' || q.mode === 'navigate' && p === 'index.html') p = 'index.html'; if (['sw.js', 'dateien.json'].includes(p) || p.startsWith('__')) return; if (/no-store|reload/.test(q.cache) && q.mode !== 'navigate') return;
  e.respondWith((async () => {
    if (q.mode === 'navigate') { try { await wechsel(); } catch (x) { /* alte Fassung bleibt */ } } if (aktiv === undefined) aktiv = await lies(AKTIV); const d = aktiv?.dateien[p];
    if (d) { const r = await (await caches.open(DATEN)).match(inhalt(d[0])); if (r) return r; } return fetch(q);
  })());
});
