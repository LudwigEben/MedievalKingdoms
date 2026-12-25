// Fähigkeiten, die durch Tun wachsen: eigene Erfahrung je Fähigkeit, abnehmender Ertrag, Lehrmeister an Schwellen
import { clamp } from './util.js';
/** Schwellen: ohne Unterweisung wächst eine Fähigkeit nicht über Rang 3 und Rang 6 hinaus (nur wo es Lehrer gibt) */
export const SCHWELLE = [3, 6];
export const KOENNEN = {
  schwert: { n: 'Schwertkampf', d: 'Mehr Schaden, ruhigere und schnellere Hiebfolgen', lehrer: 'Hauptmann Reinmar auf Falkenstein', kniff: ['Festes Handgelenk: Müde Hiebe verlieren weniger Wucht.', 'Kurzer Bogen: Das Zeitfenster zum Parieren ist länger.'] },
  bogen: { n: 'Bogenschießen', d: 'Weniger Streuung, ruhigeres Zielen, weiterer Schuss', lehrer: 'Veit im Forsthaus', kniff: ['Ruhiger Atem: Die Hand zittert beim Zielen kaum noch.', 'Schneller Griff: Der Bogen ist rascher gespannt.'] },
  laufen: { n: 'Laufen', d: 'Mehr Ausdauer' },
  klettern: { n: 'Klettern', d: 'Weniger Kraftverlust am Fels, schnellere Griffe' },
  schwimmen: { n: 'Schwimmen', d: 'Mehr Kraft im Wasser, schnellere Züge' },
  reiten: { n: 'Reiten', d: 'Schnelleres Pferd, engere Wendungen, weniger Ermüdung', lehrer: 'Stallmeister Burkhard auf Falkenstein', kniff: ['Leichter Sitz: Das Pferd ermüdet nur noch halb so schnell.', 'Schenkelhilfe: Alma wendet auch im Galopp eng.'] },
  heilkunde: { n: 'Heilkunde', d: 'Kräutertränke und Nahrung wirken stärker', lehrer: 'Walburga in Lindenau', kniff: ['Genaue Hand: Beim Pflücken findet Ihr öfter ein zweites Kraut.', 'Gute Verbände: Wunden schließen sich außerhalb des Kampfes doppelt so schnell.'] },
  handwerk: { n: 'Handwerk', d: 'Zählt alle drei Ränge als ein Rang der Fertigkeit Handwerk', lehrer: 'Schmied Konrad in Lindenau', kniff: ['Sparsames Feuer: Kohle bleibt öfter übrig.', 'Meisterstück: Verbesserte Waffen gewinnen einen Punkt mehr.'] },
  handel: { n: 'Handel', d: 'Bessere Preise beim Kaufen und Verkaufen', lehrer: 'Krämer Lorenz in Königsfurt', kniff: ['Sicherer Blick: Ihr erkennt, was eine Ware wert ist, und verkauft teurer.', 'Guter Name: Händler halten doppelten Vorrat für Euch bereit.'] },
  rede: { n: 'Rede', d: 'Zählt alle drei Ränge als ein Rang der Fertigkeit Redekunst', lehrer: 'Bruder Anselm in Königsfurt', kniff: ['Zuhören: Ihr merkt, wenn jemand etwas verschweigt.', 'Das rechte Wort: Menschen verzeihen Euch leichter.'] },
  heimlich: { n: 'Heimlichkeit', d: 'Beim Schleichen später bemerkt, leisere Schritte', lehrer: 'Veit im Forsthaus', kniff: ['Weicher Tritt: Laub und Kies verraten Euch kaum noch.', 'Schatten: Bei Nacht sehen Euch Wachen erst auf wenige Schritte.'] }
};
/** Wer was lehrt, was er dafür nimmt und wie er es sagt */
export const LEHRER = {
  reinmar: { k: ['schwert'], frage: 'Ich komme mit der Klinge nicht weiter.', satz: ['„Ihr schlagt aus dem Arm. Der Arm wird müde, das Handgelenk nicht. Noch einmal, langsam, bis die Schneide von selbst zurückkommt.“', '„Ihr wartet, bis der Hieb da ist. Zu spät. Seht auf die Schulter, nicht auf die Klinge. Die Schulter lügt nie.“'] },
  veit: { k: ['bogen', 'heimlich'], frage: 'Könnt Ihr mir noch etwas beibringen?', satz: ['„Atmet aus. Halb. Und jetzt haltet still. Der Pfeil fliegt dorthin, wo Ihr ruhig wart, nicht dorthin, wo Ihr hinwolltet.“', '„Zwei Finger, nicht drei. Und zieht mit dem Rücken. Der Arm ist nur ein Haken.“'], satz2: ['„Den Fuß außen aufsetzen, dann abrollen. Ein Reh hört den Absatz, nicht die Sohle. Ein Wächter auch.“', '„Bleibt nie zwischen einem Licht und einem Auge. Wer im Dunkeln steht, sieht nur das Helle.“'] },
  burkhard: { k: ['reiten'], frage: 'Mein Pferd wird zu schnell müde.', satz: ['„Weil Ihr draufsitzt wie ein Mehlsack. Hoch aus dem Sattel, wenn sie galoppiert, und die Hände tief.“', '„Nicht am Zügel reißen. Das Knie sagt ihr, wohin. Gebt ihr einen halben Schritt Zeit, dann dreht sie auf einem Teller.“'] },
  walburga: { k: ['heilkunde'], frage: 'Zeigt Ihr mir mehr von Euren Kräutern?', satz: ['„Nicht reißen. Knapp über dem Knoten schneiden. Dann seht Ihr auch, was darunter noch wächst.“', '„Honig auf die Wunde, dann Leinen, und jeden Abend frisch. Wer das Leinen spart, spart am Falschen.“'] },
  konrad: { k: ['handwerk'], frage: 'Lasst Ihr mich an Eure Esse?', satz: ['„Das Feuer ist zu groß. Eisen will Glut, keine Flamme. Kohle ist teuer, und Hitze, die an die Decke steigt, schmiedet nichts.“', '„Hört hin. Wenn es dumpf klingt, ist es noch nicht fertig. Wenn es singt, hört auf. Sofort.“'] },
  lorenz: { k: ['handel'], frage: 'Wie macht man gute Geschäfte?', satz: ['„Nennt nie zuerst den Preis. Seht Euch die Ware an, seufzt, legt sie zurück. Und dann wartet. Schweigen ist billig.“', '„Zahlt pünktlich. Immer. Wer dreimal pünktlich zahlt, dem hebt man auch im Hungerjahr etwas auf.“'] },
  anselm: { k: ['rede'], frage: 'Wie findet man die rechten Worte?', satz: ['„Indem man zuerst schweigt. Die meisten Menschen sagen im dritten Satz, was sie im ersten verbergen wollten.“', '„Sagt nie, dass der andere irrt. Fragt ihn, was geschähe, wenn er recht hätte. Den Weg zurück geht er dann allein.“'] }
};
export const BEDARF = r => 40 + r * 26;
export class Koennen {
  constructor(G) { this.G = G; }
  start() { const S = this.G.S; S.kn ??= {}; for (const k in KOENNEN) S.kn[k] = { x: 0, r: 0, l: 0, ...S.kn[k] }; S.uebt ??= { tag: S.day, q: {} }; this.weg = this.zug = this.ritt = 0; this.zeigT = 0; const e = document.querySelector('#uebung'); if (e) e.hidden = true; }
  /** Rang 0 bis 10 */
  r(k) { return this.G.S.kn?.[k]?.r || 0; }
  /** Unterweisung an der ersten oder zweiten Schwelle erhalten */
  kniff(k, i = 1) { return (this.G.S.kn?.[k]?.l || 0) >= i; }
  /** Nächste Schwelle, an der ein Lehrer nötig ist; sonst 10 */
  grenze(k) { const s = this.G.S.kn[k]; return KOENNEN[k].lehrer && s.l < 2 ? SCHWELLE[s.l] : 10; }
  voll(k) { return this.r(k) >= this.grenze(k); }
  /** Übung verbuchen. quelle: Art der Tätigkeit, satt: ab dieser Zahl am selben Tag sinkt der Ertrag */
  ueben(k, n, quelle = k, satt = 24) {
    const S = this.G.S, s = S.kn?.[k]; if (!s || s.r >= 10) return 0; const U = S.uebt, tag = this.G.E.sky.day; if (U.tag !== tag) { U.tag = tag; U.q = {}; } const c = U.q[quelle] = (U.q[quelle] || 0) + 1, f = 1 / (1 + (c / satt) ** 2); if (this.voll(k)) { if (!this.hinweis?.[k]) { (this.hinweis ??= {})[k] = 1; this.G.ui.note(`${KOENNEN[k].n}: Allein kommt Ihr nicht weiter. ${KOENNEN[k].lehrer} kann helfen.`, ''); } return 0; }
    const g = n * Math.max(.04, f); s.x += g; let auf = 0; while (s.x >= BEDARF(s.r) && s.r < this.grenze(k)) { s.x -= BEDARF(s.r); s.r++; auf = 1; } if (this.voll(k) && s.r < 10) s.x = 0; if (auf) { this.G.ui.banner(`${KOENNEN[k].n} ${s.r}`, this.voll(k) && s.r < 10 ? `Weiter geht es nur mit einem Lehrmeister: ${KOENNEN[k].lehrer}.` : KOENNEN[k].d, 1); this.G.A.play('gem', { v: .35, rate: .8 }); if (k === 'laufen') this.G.pl.st = this.G.pl.maxSt; }
    this.zeig(k, c > satt * 1.6); return g;
  }
  /** Kleine Anzeige links: Fähigkeit, Rang, Fortschritt */
  zeig(k, matt) { const e = document.querySelector('#uebung'); if (!e) return; const s = this.G.S.kn[k]; e.hidden = false; e.querySelector('span').textContent = `${KOENNEN[k].n} ${s.r}${matt ? ' · heute kaum noch Fortschritt' : ''}`; e.querySelector('i').style.transform = `scaleX(${this.voll(k) ? 1 : clamp(s.x / BEDARF(s.r))})`; this.zeigT = 2.6; }
  update(dt) {
    if (this.zeigT > 0 && (this.zeigT -= dt) <= 0) { const e = document.querySelector('#uebung'); if (e) e.hidden = true; }
    const p = this.G.pl; if (p.dead || this.G.regie.S) return; const v = p.speed * dt; if (p.mount) { if (p.mount.v0 > 4 && !p.mount.kahn) { this.ritt += p.mount.v0 * dt; if (this.ritt > 60) { this.ritt = 0; this.ueben('reiten', 5, 'reiten', 30); } } } else if (p.nass) { this.zug += v; if (this.zug > 6) { this.zug = 0; this.ueben('schwimmen', 6, 'schwimmen', 26); } } else if (p.speed > 5) { this.weg += v; if (this.weg > 45) { this.weg = 0; this.ueben('laufen', 5, 'laufen', 30); } }
  }
  /** Stunde beim Lehrmeister */
  stunde(p) { const L = LEHRER[p.id]; if (!L) return null; const S = this.G.S; for (const k of L.k) { const s = S.kn[k]; if (s.l < 2 && s.r >= SCHWELLE[s.l]) return { k, i: s.l, preis: p.id === 'veit' && this.G.flag('hirsch') === 'verschont' ? 0 : [15, 40][s.l] }; } return null; }
  /** Zusätzliche Antwort im Gespräch */
  frage(p) { const L = LEHRER[p.id]; if (!L || !L.k.some(k => this.G.S.kn[k].l < 2)) return null; return { l: L.frage, lehre: 1 }; }
  lehre(p, zurueck) {
    const G = this.G, L = LEHRER[p.id], q = this.stunde(p); if (!q) { const k = L.k.find(k => G.S.kn[k].l < 2), z = SCHWELLE[G.S.kn[k].l]; return G.ui.dialog(p, `„Übt erst allein weiter. Wenn Ihr die Grundlagen sicher habt, kommt wieder.“ (${L.k.filter(k => G.S.kn[k].l < 2).map(k => `${KOENNEN[k].n} ${G.S.kn[k].r} von ${SCHWELLE[G.S.kn[k].l]}`).join(', ')})`, [{ l: 'Das werde ich.' }], () => zurueck()); }
    const satz = (L.k.indexOf(q.k) ? L.satz2 : L.satz)[q.i]; G.ui.dialog(p, `„${KOENNEN[q.k].n}? Ihr seid so weit. Zwei Stunden, ${q.preis ? q.preis + ' Pfennige' : 'und kein Wort von Geld'}. Danach geht es wieder voran.“`, [{ l: `Einverstanden.${q.preis ? ` (${q.preis} Pfennige)` : ''}`, ja: 1 }, { l: 'Ein andermal.' }], o => {
      if (!o.ja) return zurueck(); if (G.S.gold < q.preis) return G.ui.dialog(p, '„Dafür reicht Euer Beutel nicht. Ich laufe Euch nicht weg.“', [{ l: 'Ich komme wieder.' }], () => zurueck()); G.gold(-q.preis); G.ui.fade(1).then(() => { G.E.sky.time = (G.E.sky.time + 2) % 24; G.S.kn[q.k].l++; G.S.kn[q.k].x = 0; return G.ui.fade(0); }).then(() => { G.A.play('sieg', { v: .3 }); G.ui.dialog(p, satz, [{ l: 'Ich danke Euch.' }], () => { G.ui.banner(KOENNEN[q.k].n, KOENNEN[q.k].kniff[q.i], 1); G.saveT = 1e3; zurueck(); }); });
    });
  }
}
