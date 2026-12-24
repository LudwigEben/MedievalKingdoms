// Nachfolger tragen andere Namen: Ersetzt in allen sichtbaren Texten den Namen eines Toten durch den Namen dessen, der seine Stelle einnimmt
const FUGE = '\u2060'; let re = null, map = {}, ob = null;
const TITEL = /^(Bruder|Schwester|Graf|Abt|Prior|Frau|Herr|Meister|Magister|Pfarrer|Großmutter)\s+/;
/** Rufname ohne Anrede; null bei Figuren ohne eigenen Namen */
export const ruf = n => { const s = (n || '').replace(TITEL, '').split(' ')[0]; return !s || /^(Der|Die|Ein|Eine)$/.test(s) ? null : s; };
export const titel = n => TITEL.exec(n || '')?.[0] || '';
/** Name, der nicht ersetzt wird: für Gräber und alles, was vom Toten selbst spricht */
export const echt = n => (n || '').split(' ').map(w => w[0] + FUGE + w.slice(1)).join(' ');
export const um = s => re && s ? s.replace(re, (_, n, g) => map[n] + (g || '')) : s;
const knoten = n => { if (n.nodeType === 3) { const t = um(n.data); if (t !== n.data) n.data = t; } else if (n.nodeType === 1 && n.tagName !== 'TEXTAREA' && n.tagName !== 'SCRIPT') for (const c of n.childNodes) knoten(c); };
/** m: { alter Rufname: neuer Rufname } */
export function setze(m) { map = m; const k = Object.keys(m); re = k.length ? new RegExp(`(?<![\\p{L}])(${k.join('|')})(s?)(?![\\p{L}])`, 'gu') : null; if (re && !ob) { ob = new MutationObserver(L => { if (re) for (const r of L) { if (r.type === 'characterData') knoten(r.target); else r.addedNodes.forEach(knoten); } }); ob.observe(document.body, { childList: true, subtree: true, characterData: true }); } else if (!re && ob) { ob.disconnect(); ob = null; } }
