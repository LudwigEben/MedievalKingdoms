// Die fünf Spielfiguren: Aussehen, Herkunft, Vorsprung im Können
export const HELDEN = [
  { id: 'arnulf', n: 'Arnulf', t: 'der Ruhige', b: 'Breit wie eine Stalltür und ungefähr so gesprächig. Wenn er etwas sagt, hören die Hunde auf zu bellen.', v: ['schwert', 'handwerk'], vt: 'Vorsprung: Schwert und Handwerk',
    look: { hair: 'hairparted', hairC: '#4a2f1c', beard: 1, form: [.9, .3, .4], zuege: [.7, .3, .4, .5], haut: [0, .12, 0, 0], skin: '#f6e6dc', breit: 1.07, scale: 1.03 }, tex: 'a', gugel: '#4a3a22', kittel: '#5d4a2f', mantel: '#3d2f1f' },
  { id: 'berthold', n: 'Berthold', t: 'der Redner', b: 'Hat mit vier Jahren einem Händler das eigene Pferd zurückverkauft. Lacht zuerst, denkt zweitens, meistens reicht das.', v: ['rede', 'handel'], vt: 'Vorsprung: Redekunst und Handel',
    look: { hair: 'hairlong', hairC: '#b9853f', beard: 0, form: [-.3, .1, .9], zuege: [-.3, -.5, .8, -.1], haut: [.28, 0, .25, 0], skin: '#fff0e6', breit: .98, scale: 1 }, tex: 'b', gugel: '#6a2a1c', kittel: '#6a5b45', mantel: '#5a2218' },
  { id: 'gerold', n: 'Gerold', t: 'der Jäger', b: 'Kennt jeden Vogel am Ruf und jeden Nachbarn am Gang. Mit dem Bogen trifft er, was er sieht. Er sieht viel.', v: ['bogen', 'laufen'], vt: 'Vorsprung: Bogen und Laufen',
    look: { hair: 'hairbuzz', hairC: '#7a3a18', beard: 1, form: [-.7, .9, .7], zuege: [.2, .8, -.4, -.6], haut: [0, .08, .8, 0], skin: '#ffe9da', breit: .96, scale: 1.02 }, tex: 'c', gugel: '#2f3f22', kittel: '#4a4a30', mantel: '#2c3a22' },
  { id: 'lothar', n: 'Lothar', t: 'der Leise', b: 'Kam als Kind einmal in eine verschlossene Speisekammer und saß darin, als man aufschloss. Er hat nie verraten, wie.', v: ['heimlich', 'schwimmen'], vt: 'Vorsprung: Heimlichkeit und Schwimmen',
    look: { hair: 'hairlong', hairC: '#17120f', beard: 0, form: [-.8, -.2, 1], zuege: [-.1, .4, -.6, -.9], haut: [.75, .05, 0, .9], skin: '#eed6c4', breit: .94, scale: .97 }, tex: 'd', gugel: '#2a2a33', kittel: '#3c3b3e', mantel: '#22222a' },
  { id: 'wigand', n: 'Wigand', t: 'der Sanfte', b: 'Pferde legen ihm den Kopf auf die Schulter. Er kennt elf Kräuter gegen Fieber und keines gegen Unrecht.', v: ['reiten', 'heilkunde'], vt: 'Vorsprung: Reiten und Heilkunde',
    look: { hair: 'hairparted', hairC: '#a8804a', beard: 0, form: [.3, -.8, -.2], zuege: [.4, -.7, .3, .4], haut: [.12, 0, .45, 0], skin: '#fff2ea', breit: 1.02, scale: 1.01 }, tex: 'e', gugel: '#35506a', kittel: '#5b5648', mantel: '#2c4256' },
];
export const held = id => HELDEN.find(h => h.id === id) || HELDEN[0];
/** Kleidung der Figur: Farbe der Reisekleidung und Bauernkleider richtet sich nach der gewählten Figur */
export const kleid = (h, b) => !b || b.mail || b.outfit === 'guard' ? {} : { tex: b.tex === 'a' || !b.tex ? h.tex : b.tex, ...(b.gugel ? { surcoat: h.kittel } : b.outfit === 'ranger' && b.tex === 'a' ? { cloak: h.mantel } : {}) };
/** Verkleidungen: ersetzen das Aussehen, nicht die Rüstung */
export const VERKLEIDUNG = { pilger: { outfit: 'habit', robe: '#5a4a36', belt: '#2a1e12', cloak: '#3c3226', hood: 1, gugel: null }, kutte: { outfit: 'habit', robe: '#17130f', belt: '#4a3c28', hood: 1, cloak: null, gugel: null }, knecht: { outfit: 'peasant', tex: 'd', gugel: '#4a4234', hood: 0, cloak: null, robe: null } };
/** Ausrüstung nach der Schwertleite */
export const SAETZE = [
  { id: 'schwert', n: 'Schwert und Schild', b: 'Für alle, die gern beides wollen: treffen und nicht getroffen werden.', t: 'Ausgewogen', w: 'schwert', s: 'rund', kopf: null, gib: [['heil', 2]] },
  { id: 'axt', n: 'Die Langaxt', b: 'Man braucht beide Hände und einen freien Nachmittag. Dafür braucht man selten einen zweiten Hieb.', t: 'Langsam, verheerend, ohne Schild', w: 'hammer', s: null, kopf: 'nasal', gib: [['heil', 2]] },
  { id: 'bogen', n: 'Bogen und Dolch', b: 'Wer trifft, bevor der andere da ist, muss sich nicht streiten.', t: 'Aus der Ferne, leise, wenig Schutz', w: 'dolch', b_: 'bogen', s: null, kopf: null, gib: [['pfeil', 40], ['kapuze', 1], ['heil', 1]] },
  { id: 'kolben', n: 'Streitkolben und Schild', b: 'Fragt nicht nach der Rüstung des anderen. Fragt, was darunter ist.', t: 'Bricht Deckung, kurze Reichweite', w: 'kolben', s: 'rund', kopf: 'nasal', gib: [['heil', 1]] },
];
export const FARBEN = [['#2c4a63', 'Weidenblau'], ['#6a1f1a', 'Krapprot'], ['#3f4a24', 'Riedgrün'], ['#7a5a1e', 'Ocker'], ['#26221f', 'Schwarz']];
/** Ausrüstung in einen Spielstand legen */
export function ruesten(S, k, farbe) {
  const A = SAETZE.find(a => a.id === k) || SAETZE[0], da = id => S.inv.find(i => i.id === id), gib = (id, n = 1) => { const e = da(id); e ? e.n += n : S.inv.push({ id, n }); };
  for (const id of ['ritter', A.w, A.b_, A.s, A.kopf]) if (id && !da(id)) gib(id); for (const [id, n] of A.gib) gib(id, n); Object.assign(S.eq, { w: A.w, b: A.b_ || null, s: A.s, body: 'ritter', head: null }); S.fl.satz = A.id; S.fl.farbe = farbe || FARBEN[0][0];
}
/** Vorsprung im Können */
export function vorsprung(S, id) { S.kn ??= {}; for (const k of held(id).v) S.kn[k] = { x: 0, l: 0, ...(S.kn[k] || {}), r: Math.max(S.kn[k]?.r || 0, 2) }; S.fl.held = held(id).id; }
