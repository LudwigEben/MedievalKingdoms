// Die fünf Spielfiguren: Aussehen, Herkunft, Vorsprung im Können
export const HELDEN = [
  { id: 'arnulf', n: 'Arnulf', t: 'Der Ruhige', b: 'Breit wie eine Stalltür und ungefähr so gesprächig. Wenn er etwas sagt, hören die Hunde auf zu bellen.', v: ['schwert', 'handwerk'], vt: 'Vorsprung: Schwert und Handwerk',
    look: { hair: 'hairparted', hairC: '#4a2f1c', beard: 1, form: [.9, .3, .4], zuege: [.7, .3, .4, .5], haut: [0, .12, 0, 0], skin: '#f6e6dc', breit: 1.07, scale: 1.03 }, tex: 'a', gugel: '#4a3a22' },
  { id: 'berthold', n: 'Berthold', t: 'Der Redner', b: 'Hat mit vier Jahren einem Händler das eigene Pferd zurückverkauft. Lacht zuerst, denkt zweitens, meistens reicht das.', v: ['rede', 'handel'], vt: 'Vorsprung: Redekunst und Handel',
    look: { hair: 'hairlong', hairC: '#b9853f', beard: 0, form: [-.3, .1, .9], zuege: [-.3, -.5, .8, -.1], haut: [.28, 0, .25, 0], skin: '#fff0e6', breit: .98, scale: 1 }, tex: 'b', gugel: '#6a2a1c' },
  { id: 'gerold', n: 'Gerold', t: 'Der Jäger', b: 'Kennt jeden Vogel am Ruf und jeden Nachbarn am Gang. Mit dem Bogen trifft er, was er sieht. Er sieht viel.', v: ['bogen', 'laufen'], vt: 'Vorsprung: Bogen und Laufen',
    look: { hair: 'hairbuzz', hairC: '#7a3a18', beard: 1, form: [-.7, .9, .7], zuege: [.2, .8, -.4, -.6], haut: [0, .08, .8, 0], skin: '#ffe9da', breit: .96, scale: 1.02 }, tex: 'c', gugel: '#2f3f22' },
  { id: 'lothar', n: 'Lothar', t: 'Der Leise', b: 'Kam als Kind einmal in eine verschlossene Speisekammer und saß darin, als man aufschloss. Er hat nie verraten, wie.', v: ['heimlich', 'schwimmen'], vt: 'Vorsprung: Heimlichkeit und Schwimmen',
    look: { hair: 'hairlong', hairC: '#17120f', beard: 0, form: [-.8, -.2, 1], zuege: [-.1, .4, -.6, -.9], haut: [.75, .05, 0, .9], skin: '#eed6c4', breit: .94, scale: .97 }, tex: 'd', gugel: '#2a2a33' },
  { id: 'wigand', n: 'Wigand', t: 'Der Sanfte', b: 'Pferde legen ihm den Kopf auf die Schulter. Er kennt elf Kräuter gegen Fieber und keines gegen Unrecht.', v: ['reiten', 'heilkunde'], vt: 'Vorsprung: Reiten und Heilkunde',
    look: { hair: 'hairparted', hairC: '#a8804a', beard: 0, form: [.3, -.8, -.2], zuege: [.4, -.7, .3, .4], haut: [.12, 0, .45, 0], skin: '#fff2ea', breit: 1.02, scale: 1.01 }, tex: 'e', gugel: '#35506a' },
];
export const held = id => HELDEN.find(h => h.id === id) || HELDEN[0];
/** Kleidung der Figur: Farbe der Reisekleidung und Bauernkleider richtet sich nach der gewählten Figur */
export const kleid = (h, b) => !b || b.mail || b.outfit === 'guard' ? {} : { tex: b.tex === 'a' || !b.tex ? h.tex : b.tex };
