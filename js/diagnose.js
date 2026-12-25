// Ton prüfen und Diagnose: Anzeige zum Abfotografieren
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
/** Drei Prüftöne auf drei verschiedenen Wegen; der erste stumme Weg zeigt, wo es hakt */
export function tonpruefung(A, r) {
  const w = el('div', 'tonp'), m = el('p', 'dim', 'Drei Töne auf drei Wegen. Bitte jeden einmal antippen.'); for (const [t, k, n] of [['Reiner Ton', 'ton', 'Ein Ton von einer Sekunde'], ['Schwert und Glocke', 'kette', 'Erst Metall, dann eine Glocke'], ['Tondatei', 'datei', 'Eine Truhe, die sich öffnet']]) { const b = el('button', '', t); b.type = 'button'; b.onclick = async () => { m.textContent = t + ': …'; const e = await A.probe(k).catch(x => 'Fehler: ' + (x?.message || x)); m.textContent = `${t}: ${e === 'spielt' ? n + ' müsste jetzt zu hören sein.' : e}`; }; w.append(b); } r.append(w, m);
}
export function diagnose(app, r, zurueck) {
  r.innerHTML = ''; const k = el('div', 'row'); k.append(el('div', '', '')); k.firstChild.append(el('b', '', 'Diagnose'), el('p', '', 'Bitte erst die Töne antippen, dann diese Seite abfotografieren.')); if (zurueck) { const b = el('button', '', 'Zurück'); b.type = 'button'; b.onclick = zurueck; k.append(b); } r.append(k); tonpruefung(app.A, r); const T = el('table', 'diag'); r.append(T);
  const zeig = () => { if (!T.isConnected) return clearInterval(uhr); app.A.wach(); const D = { ...app.A.diagnose(), ...app.zustand() }; T.innerHTML = ''; for (const n in D) { const z = el('tr'); z.append(el('th', '', n), el('td', '', String(D[n]))); T.append(z); } }; const uhr = setInterval(zeig, 1000); zeig();
}
