// Gemeinsames für beide Enden: Leitern an der Burgmauer, Aufstieg im Bergfried, das Gespräch mit Volkmar auf der Wehrplatte
import * as THREE from 'three';
import { Geschichte } from '../geschichte.js'; import { clamp, dist2 } from '../util.js'; import { held } from '../held.js'; import { BURG } from '../layout.js';
import { KN, RIED } from './heerleute.js';
const V3 = THREE.Vector3, R = Math.random, PI = Math.PI, F = G => G.S.fl; export const nm = G => held(F(G).held).n;
export const BP = (x, z) => [BURG.x + x, BURG.z + z], Y0 = BURG.y;
/** Punkt in Burgkoordinaten, Höhe über dem Burghof */
export const O = (x, z, y = 1.6) => new V3(BURG.x + x, Y0 + y, BURG.z + z);
export const LEUTE = ['humbert', 'giselher', 'dietwin', 'swanhild', 'lutz', 'hagen'];
export const SATZ = '„… haben. Er wird ihn auch verpfänden, aber er wird sich dabei schämen. Das ist der Unterschied. Volkmar aber mag dort wohnen, am Fenster nach Westen, denn er schaut gern aufs Wasser.“';
/** Grundlage beider Enden */
export class Burgkampf extends Geschichte {
  get sperrt() { return this.st > 1 && this.st < 99; }
  leute0(an) { const G = this.G; for (const k of LEUTE) if (G[k]) G[k].hidden = an; if (G.gesch?.burg) G.gesch.burg.auf = 0; for (const p of G.people) if (p.D?.g === 'burgwacht') p.hidden = an; }
  tor(id, an) { const G = this.G, t = G.pforten.L.find(t => t.id === id); if (!t) return; t.ist = t.plan?.(G) ? 1 : 0; G.S.lade['auf_' + id] = an ? G.E.sky.day : -1; if (G.pforten.offen(t) !== an) G.pforten.schalte(t, an); }
  fort() { const G = this.G; super.fort(); this.H?.weg(); this.H = null; this.LE = []; this.filmt = 0; this.V = null; this.halt = null; if (G.S && this.versteckt) { this.leute0(false); this.versteckt = 0; } G.ui?.lage?.(null); G.musik = undefined; }
  film(L, ende, musik) { this.filmt = 1; this.K.szene(L, () => { this.filmt = 0; ende?.(); }, musik); }
  stellB(x, z, ry, y = 0) { const [a, b] = BP(x, z); this.stell(a, b, ry, Y0 + y); }
  sb(l, x, z, ry, o = {}) { const [a, b] = BP(x, z), { y = 0, ...r } = o; return this.stat(l, a, b, ry, { y: Y0 + y, ...r }); }
  hb(l, x, z, o = {}) { const [a, b] = BP(x, z), { y = 0, ...r } = o; return this.helfer(l, a, b, { y: Y0 + y, sicht: 22, heim: 1, ...r }); }
  fb(k, x, z, o = {}) { const [a, b] = BP(x, z), { y = 0, ...r } = o; return this.feind(k, a, b, { y: Y0 + y, ...r }); }
  exb(x, z, l, f, o = {}) { const [a, b] = BP(x, z), { y = 0, ...r } = o; return this.ex(a, b, l, f, { y: Y0 + y, ...r }); }
  lb(x, z, y, o = {}) { const [a, b] = BP(x, z); return this.licht(a, b, Y0 + y, { abs: 1, flame: .5, int: 22, range: 15, ...o }); }
  immer(dt) { this.H?.update(dt); this.zeit = (this.zeit || 0) + dt; }
  // ---------- Leitern
  /** Leiter außen an der Mauer: (x, z) Fußpunkt der Mauerkrone, (nx, nz) nach außen */
  leiter(x, z, nx, nz, o = {}) {
    const G = this.G, g = new THREE.Group(), mt = Burgkampf.holz ??= new THREE.MeshStandardMaterial({ color: 0x6a5238, roughness: 1 }), L = 6.3; for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, L, 7), mt); m.position.set(s * .27, L / 2, 0); m.castShadow = true; g.add(m); } for (let i = 1; i < 17; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .56, 6), mt); m.rotation.z = PI / 2; m.position.y = i * .37; g.add(m); }
    const [a, b] = BP(x + nx * 2.3, z + nz * 2.3), y0 = this.h(a, b), ry = Math.atan2(-nx, -nz); g.position.set(a, y0, b); g.rotation.order = 'YXZ'; g.rotation.y = ry; g.rotation.x = -.5; this.mesh(g); G.A.play('wood', { v: .8, x: a, z: b, weit: 3 });
    const l = { g, t: 0, w: -.5, auf: [], x, z, nx, nz, ry, y0, n: 0, zeit: o.zeit || 7.5, soll: o.n || 2, dann: o.dann }; const [ix, iz] = [x - nx * .2, z - nz * .2]; l.ex = this.exb(ix, iz, 'Leiter umstoßen', () => this.stoss(l), { y: 5, r: 1.9, pr: 4, wenn: () => l.w >= .2 && !l.weg }); (this.LE ??= []).push(l); return l;
  }
  stoss(l) { const G = this.G; if (l.weg) return; l.weg = 1; this.exweg(l.ex); G.pl.ry = Math.atan2(l.nx, l.nz); G.pl.gesture('throw', .7, 1.5); G.kn.ueben('ausdauer', 5, 'leiter', 40); this.K.nach(.28, () => { G.A.play('wood', { v: 1, rate: .7 }); G.shake(.16); l.faellt = 1; l.fv = 0; }); this.umg = (this.umg || 0) + 1; this.gestossen?.(l); }
  leitern(dt) {
    const G = this.G; for (const l of this.LE || []) {
      if (l.fertig) continue; l.t += dt; const g = l.g; if (l.faellt) { l.fv += dt * 1.5; l.w -= l.fv * dt * 1.6; g.rotation.x = l.w; for (const s of l.auf) { const h = s.hoch, c = Math.cos(l.w), n = Math.sin(l.w); s.p.set(g.position.x + Math.sin(l.ry) * n * h, l.y0 + Math.max(0, c * h), g.position.z + Math.cos(l.ry) * n * h); } if (l.w < -1.5) { l.fertig = 1; G.A.play('stones', { v: .8, x: g.position.x, z: g.position.z }); G.A.play('grunt', { v: .7, x: g.position.x, z: g.position.z, weit: 2 }); G.E.fx.burst(g.position.x - Math.sin(l.ry) * 4, l.y0 + .2, g.position.z - Math.cos(l.ry) * 4, 'staub'); for (const s of l.auf) { s.halt = 0; s.fest = null; s.place(s.p.x, s.p.z, s.ry); s.leg(); this.K.nach(5, () => this.abraeum(s)); } l.auf = []; this.K.nach(4, () => this.meshweg(g)); } continue; }
      if (l.w < .32) { l.w = Math.min(.32, l.w + dt * .55); g.rotation.x = l.w; if (l.w >= .32) { G.A.play('thud', { v: .8, x: g.position.x, z: g.position.z, weit: 3 }); G.ui.note('Eine Leiter!', 'schlecht'); } continue; }
      if (l.auf.length + l.n < l.soll && l.t > 1.5 + (l.auf.length + l.n) * 2.6) { const [a, b] = [g.position.x, g.position.z], s = this.stat(RIED(R() * 6 | 0), a, b, l.ry, { n: 'Angreifer' }); s.hoch = .2; l.auf.push(s); s.f.an.base('jog', .1); }
      for (const s of [...l.auf]) { s.hoch += dt * 5.9 / l.zeit; const c = Math.cos(l.w), n = Math.sin(l.w); s.fest = { x: g.position.x + Math.sin(l.ry) * (n * s.hoch - .32), y: l.y0 + c * s.hoch - .1, z: g.position.z + Math.cos(l.ry) * (n * s.hoch - .32), ry: l.ry }; if (s.hoch > 5.7) { l.auf = l.auf.filter(q => q !== s); l.n++; const look = s.f.spec; this.abraeum(s); const f = this.fb(l.n % 3 === 0 ? 'schlaeger' : 'raeuber', l.x - l.nx * .3, l.z - l.nz * .3, { y: 5, ry: l.ry, look, grp: 'mauer' }); f.n = 'Angreifer'; f.jag = 1; f.alert(false); this.oben = (this.oben || 0) + 1; if (l.n >= l.soll) { l.weg = 1; l.fertig = 1; this.exweg(l.ex); } } }
    }
  }
  // ---------- Aufstieg
  /** Volkmars Stimme von oben, Funde in den Stuben, dann die Wehrplatte */
  aufstieg(ziel) {
    const G = this.G, s = G.E.world.spots, D = this.D; this.V = null; this.stufe = 0; this.tor('bu_turm', true); const n = nm(G); this.ruft = [[2.6, `„${n}? … Du trittst immer noch mit dem linken Fuß lauter auf.“`], [6.2, '„Die vierte Stufe wackelt. Fall nicht.“'], [10.6, '„Weißt du noch, der Weiher? Du bist hinein, ohne zu fragen, ob er tief ist. Ich auch. Ich wusste, dass er tief ist.“'], [14.8, '„Komm schon herauf. Es wird gleich hell. Das musst du sehen.“']]; const f = (id, sp, l, t, x) => { if (D['f' + id]) return; const q = s[sp], e = this.ex(q.x, q.z, l, () => { D['f' + id] = 1; this.exweg(e); G.pl.gesture('interact', .9, 1.2); G.xp(30); G.ui.read(...t); }, { y: q.y, r: 1.8, pr: 1.5 }); void x; };
    f('suppe', 'bf_wache', 'Den gedeckten Tisch ansehen', ['Auf dem Tisch', 'Eine Schüssel Suppe, längst kalt, und zwei Löffel. Er hat für zwei gedeckt. Der zweite Löffel ist sauber.']); f('pferd', 'bf_kammer', 'Das Holzpferd ansehen', ['Auf dem Fensterbrett', 'Ein Holzpferd mit drei Beinen. Es war Eures. Das vierte ist angeleimt, schief, und gerade erst trocken. Er hat es die ganze Zeit in der Satteltasche gehabt.']); f('ruest', 'bf_ruest', 'Das Bündel am Boden ansehen', ['Ein grauer Mantel', 'Der Rock eines Vogtsboten, sorgfältig gewaschen. Über dem Herzen eine kleine Stelle, geflickt mit blauem Garn. Volkmar konnte noch nie nähen.']);
    this.oben_ = ziel;
  }
  aufTakt() {
    const G = this.G, y = G.pl.p.y - Y0, [x, z] = BP(-14.4, -9.6), im = dist2(G.pl.p.x, G.pl.p.z, x, z) < 4.6; if (this.filmt || G.talkTo) return; const r = this.ruft?.[this.stufe]; if (im && r && y > r[0]) { this.stufe++; G.ui.bark({ n: 'Volkmar, von oben' }, r[1]); G.A.play('raunen', { v: .12, rate: .7 }); } if (im && y > 17.2 && !this.V) { const f = this.oben_; this.oben_ = null; f?.(); }
  }
  // ---------- Auf der Wehrplatte
  platte(ende) {
    const G = this.G, p = G.pl, V = this.V = this.sb({ ...KN.volkmarR }, -16.7, -8.6, -PI / 2, { y: 17.8, n: 'Volkmar', D: { r: 'Euer Bruder' } }); V.fest = { x: V.p.x, y: Y0 + 17.8, z: V.p.z, ry: -PI / 2 }; this.K.uhr(5.02, 'klar'); G.E.sky.cloud = .5; G.S.day = G.E.sky.day; this.stellB(-13.2, -8.4, -PI / 2, 17.8); G.fest('Auf dem Bergfried'); G.musik = null; const Vk = () => new V3(V.p.x, V.p.y + 1.55, V.p.z);
    this.film([
      { d: 6.6, auf: 1, v: [O(-34, 6, 23), O(-29, 0, 21)], a: [O(-14.4, -9.6, 17), O(-14.4, -9.6, 18.4)], fov: [50, 42], t: 'Im Osten wird der Himmel hell. Auf dem Turm steht einer und sieht nach Westen.', los: s => { if (!s) { G.A.play('streicher', { v: .6, vary: 0 }); G.A.play('wind', { v: .6 }); } } },
      { d: 5.6, v: [O(-12.6, -7.4, 19.6), O(-13, -7.5, 19.5)], a: [Vk], fov: [44, 36], t: 'Zwischen Berg und Ebene liegt Nebel. Dahinter, ganz schmal, der Rhein.' },
      { d: 6.4, v: [O(-18.6, -7.4, 19.5), O(-18.3, -7.6, 19.45)], a: [Vk], fov: [38, 30], wer: 'Volkmar', t: 'Man kann von hier den Auenhof sehen. Wenn man weiß, wohin man schauen muss. Der helle Strich da. Das ist das Dach vom Stall.', licht: () => new V3(V.p.x - 1.2, V.p.y + 2.2, V.p.z + 1.2), dabei: this.redet(V) }
    ], () => { V.fest = { ...V.fest, ry: PI / 2 }; V.ry = PI / 2; this.beweis(ende); }, 'm_still');
  }
  /** Jeder Beweis nimmt ihm etwas von seiner Fassung; wer genug hat, braucht kein Schwert */
  beweise() {
    const G = this.G, f = F(G), W = f.luciaE; return [
      ['furt', f.furt === 'gehoert', '„Die Furt. Übermorgen, vor Sonnenaufgang.“ Ich lag im Schilf, Volkmar.', 'Das warst du? Ich habe eine Ente gehört. Ich habe noch gedacht: Was für eine ungeschickte Ente.', 1],
      ['messer', !!f.messer, 'Ich habe dich nachts in der Rüstkammer gesehen. Mit meinem Messer.', 'Ich habe es wirklich geschliffen. (Er sieht seine Hände an.) Das war das Einzige, was ich in jener Nacht noch konnte.', 1],
      ['kreuze', true, 'Zwanzig geübte Kreuze und vier Kuchen. Odalrich hat geredet.', 'Die Kuchen waren von Bertha. Sie hat gefragt, für wen. Ich habe gesagt, für einen Freund. … Er hat sich so gefreut. Niemand bringt Schreibern Kuchen.', 1],
      ['goz', f.gozwin === 'gefangen' || f.gozwin === 'zeuge', f.gozwin === 'zeuge' ? 'Dein Fremder sitzt unten im Hof und sagt alles, was man ihn fragt.' : 'Gozwin sitzt beim Vogt im Keller. Er zählt dort auf, wofür du ihn bezahlt hast.', 'Er war einmal Weinhändler, wusstest du das? Er hat mir erzählt, er wollte nie etwas anderes. Man rutscht so hinein.', 1.2],
      ['zettel', G.has('gozbrief'), '„Das Blatt, nicht der Mönch. Wenn es sich vermeiden lässt.“ Das ist deine Schrift.', '„Wenn es sich vermeiden lässt.“ (Er spricht es nach, als hätte es ein anderer geschrieben.) Man schreibt so etwas hin, und es sieht aus wie Güte.', 1.2],
      ['brief', G.has('bruderbrief'), '[Den Brief hinhalten] Advent vor drei Jahren. Er ist nie angekommen, Volkmar.', '(Er erkennt seine Schrift. Er liest nicht.) … Ich habe gedacht: Er weiß es und sagt nichts. Zweieinhalb Jahre habe ich darauf gewartet, dass du mich anschreist. (Er faltet ihn falsch zusammen.) Und du hast gefragt, ob ich Hunger habe.', 2],
      ['schnalle', G.has('schnalle'), '[Die Schnalle mit dem Reiher hinhalten] Vater hat zwei gießen lassen. Meine habe ich noch.', '(Er greift an seinen Gürtel. Da ist ein Strick.) Ich habe drei Nächte danach gesucht. Im Wasser, mit den Händen. Ich habe mir gesagt, ich suche nach Markwards Ring.', 1.2],
      ['eid', !!f.eid, f.eid === 2 ? 'Ich war am Kreuz. Wezilo auch. Er hat jedes Wort aufgeschrieben.' : 'Ich war am Kreuz. Ich habe den Apfel gesehen.', f.eid === 2 ? 'Wezilo? (Ganz leise.) Der hat bei mir am Tisch gesessen. Er hat gefragt, ob ich gut schlafe.' : 'Er wollte ihn in Mainz essen. (Er wischt sich mit dem Ärmel übers Gesicht, wie ein Junge.) In der linken Tasche.', 1.3],
      ['hartwig', !!f.hartwigTot && f.gozwin !== undefined, 'Hartwig ist tot.', { loeffel: '(Er sagt lange nichts.) Ich habe gehört, sie haben ihm einen Holzlöffel aufs Grab gelegt. Das warst du. Ich hätte das auch getan. Ich hätte es so gern getan.', essen: '(Er sagt lange nichts.) „So. Und jetzt etwas essen.“ Das hat er immer gesagt. Nach allem. Nach Mutter auch. … Ich habe seitdem nichts gegessen, das nach etwas schmeckt.' }[f.hartwigGrab] || '(Er sagt lange nichts.) Er hat mir das Zählen beigebracht. Mit Bohnen. Ich zähle immer noch in Bohnen, wenn ich nicht schlafen kann.', 1.3],
      // Nur wenn „Die längste Nacht“ gespielt ist
      ['falke', !!W, 'Den ersten Geleitbrief hast du einem Erfrorenen abgenommen.', 'Ich wollte ihn dem Grafen bringen. Er lag vier Monate in der Truhe. (Pause.) Dann kam Gozwin, und ich wusste schon, wie so etwas aussieht. Man muss nur einmal hinsehen, weißt du. Danach sieht man es immer.', 1.2],
      ['eis', !!W, 'Du hast mich aus dem Eis gezogen.', (W?.sturm === 'gegangen' ? '(Er macht die Augen zu.) Und du bist gegangen und wiedergekommen. Ich habe bis viertausend gezählt. … Seit der Furt zähle ich wieder. Da kommt aber keiner.' : '(Er macht die Augen zu.) Und du bist nicht gegangen, als ich dich geschickt habe. Ich habe damals gedacht: Dem darf nie etwas geschehen. Fünf Monate habe ich das gedacht.') + (W?.wort === 'auch' ? ' „Und ich dich“, hast du gesagt. Bist du deswegen heraufgekommen?' : ''), 1.3],
      ['vater', true, 'Vater hast du auch auf dem Gewissen.', 'Nein. (Er richtet sich auf.) Vater ist in seinem Bett gestorben, und ich habe seine Hand gehalten. Drei Tage. Du warst beim Pferderennen. Sag so etwas nicht noch einmal.', -1],
      ['kalt', true, 'Du hast mich nie leiden können.', '(Er lacht, und auf einmal steht er wieder ganz sicher.) Das glaubst du selbst nicht. Ich habe dich auf den Schultern durch die Weschnitz getragen. Jedes Jahr. Bis du schwerer warst als ich.', -.7]
    ].filter(b => b[1]);
  }
  beweis(ende) {
    const G = this.G, V = this.V, B = this.beweise(), gut = B.filter(b => b[4] > 0).length; let k = 0, n = 0, rede = '', weg = {}; const soll = 3, max = 5, zeig = () => G.ui.lage('Volkmars Fassung', clamp(1 - k / soll), ''); zeig(); void gut;
    const los = () => { G.ui.lage(null); return k >= soll ? this.lies(ende) : this.zieht(ende); }, K = { a: { t: () => rede || `Schön, dass du da bist. (Er meint es.) Setz dich, wohin du willst. Du wirst mir jetzt sagen, was ich getan habe, und ich werde sagen, dass du dich irrst. ${F(G).furtgespraech ? 'Wir haben das an der Furt schon einmal geübt.' : 'So war es doch immer, wenn etwas zerbrochen war.'}`, o: [...B.map((b, i) => ({ l: b[2], if: () => !weg[i] && n < max, dann: () => { weg[i] = 1; n++; k = Math.max(0, k + b[4]); rede = b[3]; G.A.play(b[4] > 0 ? 'pauke' : 'wind', { v: .5 }); zeig(); if (b[4] > 0) V.spiel('hithead', { speed: .45 }); k >= soll || n >= max ? this.sprich(V, { a: { t: rede, o: [{ l: '[Weiter]', dann: los }] } }) : this.sprich(V, K); } })), { l: '[Schweigen und ihn ansehen]', if: () => n > 0 && n < max, dann: () => { n = max; los(); } }] } }; this.sprich(V, K);
  }
  /** Er hat das halbe Blatt bei sich und hat es nie gelesen */
  lies(ende) {
    const G = this.G, V = this.V, seit = () => () => new V3(V.p.x + 1.3, V.p.y + 1.75, V.p.z + 1.9);
    this.sprich(V, { a: { t: '(Er setzt sich auf die Mauer. Alle Luft ist aus ihm heraus. Dann zieht er etwas aus dem Hemd, ein halbes Blatt, ganz weich vom vielen Anfassen.) Ich habe es nicht gelesen. Ich habe es jeden Abend in der Hand gehabt, und jeden Abend war es zu dunkel dafür.', o: [{ l: 'Jetzt ist es hell.', to: 'b' }] }, b: { t: 'Lies du. Bitte. Ich habe dir das Lesen beigebracht. Zu irgendetwas muss es ja gut sein.', o: [{ l: '[Das Blatt nehmen und lesen]', dann: () => { const [vx, vz] = BP(-16.5, -8.3); V.fest = null; V.place(vx, vz, -PI / 2, Y0 + 17.8); this.stellB(-14.5, -8.8, -PI / 2, 17.8); this.film([
      { d: 5, v: [seit()], a: [this.kopf(V, 1.5)], fov: [40, 34], t: 'Ihr haltet die beiden Hälften aneinander. Der Riss passt.', los: s => { if (!s) G.A.play('page', { v: .9 }); V.steh('fold'); } },
      { d: 12, v: [this.vorn(V, 1.75, 1.05, 1.5), this.vorn(V, 1.4, .95, 1.55)], a: [this.kopf(V, 1.5)], fov: [42, 32], t: SATZ, licht: this.lampe(V), los: s => { V.ry = -PI / 2; if (!s) { this.K.uhr(5.24, 'klar'); G.A.play('streicher', { v: .8, vary: 0 }); } } },
      { d: 6.4, v: [O(-12.4, -6.4, 19.8), O(-11.6, -5.6, 20.4)], a: [O(-20, -12, 18.6)], fov: [44, 52], t: 'Die Sonne kommt über den Odenwald. Weit draußen wird der helle Strich zu Silber. Er schaut hin. Er hat schon immer hingeschaut.' },
      this.gross(V, 'Volkmar', 'Er hat es gewusst. (Er lacht und weint, beides, und man kann es nicht auseinanderhalten.) Er hat es die ganze Zeit gewusst, dass ich da sitze. Er hätte es mir doch sagen können. Einmal. Ein einziges Mal.', { d: 10.5, w: 1 })
    ], () => { G.xp(300); if (!G.has('testament')) G.give('testament'); G.take('halbtest'); this.urteil(ende); }, 'm_titel'); } }] } });
  }
  zieht(ende) {
    const G = this.G, V = this.V; this.sprich(V, { a: { t: '(Er nickt langsam, wie bei einer Rechnung, die fast stimmt.) Das ist nicht genug, Kleiner. Damit gehst du zum Vogt, und ich weine ein bisschen, und du hängst. (Er zieht das Schwert. Es ist das gute, das vom Vater.) Heb deins auf. Ich will nicht, dass du es ohne tust.', o: [{ l: '[Kämpfen]', dann: () => this.kampf(ende) }] } });
  }
  kampf(ende) {
    const G = this.G, V = this.V, n = nm(G); this.abraeum(V); this.V = null; const f = this.V2 = this.fb('burgmann', -16.4, -8.8, { y: 17.8, ry: PI / 2, look: { ...KN.volkmarR, shield: 'rund' } }); f.n = 'Volkmar'; f.max = f.hp = 210 + G.S.lvl * 9; f.dm *= 1.15; f.duel = 1; f.jag = 1; f.still = 1; f.alert(false); G.fest('Der Kampf auf dem Bergfried'); G.musik = 'm_battle'; G.ui.banner('Volkmar', 'Er hat Euch alles beigebracht. Fast alles.'); G.A.play('draw', { v: 1 }); const T = [`„Ellbogen, ${n}!“`, '„Du ziehst immer noch links zurück.“', '„Gut! … Verflucht. Gut.“']; let i = 0; this.ablauf({ t: 7, update(dt) { if (f.dead || f.fest) return true; if ((this.t -= dt) < 0 && i < T.length) { this.t = 11; G.ui.bark(f, T[i++]); } } });
    f.stufe = [.12, q => { q.fest = 1; q.friedlich = 1; q.free?.(); G.pl.combat = 0; G.musik = null; q.starr = () => q.f.an.base('crouch', .3); this.K.nach(1.2, () => { const x = q.p.x - BURG.x, z = q.p.z - BURG.z; q.remove(); q.gone = 1; G.foes = G.foes.filter(e => e !== q); this.fo = this.fo.filter(e => e !== q); const s = this.V = this.sb({ ...KN.volkmarR, weapon: null }, clamp(x, -16.4, -12.6), clamp(z, -8.4, -7.3), 0, { y: 17.8, n: 'Volkmar', D: { r: 'Euer Bruder' }, an: 'crouch' }); s.ry = Math.atan2(G.pl.p.x - s.p.x, G.pl.p.z - s.p.z); F(G).volkmarkampf = 1; this.sprich(s, { a: { t: '(Das Schwert ist über die Mauer gefallen. Man hört es sehr lange nicht aufkommen.) Den Schritt habe ich dir nicht gezeigt. Der ist von Hartwig. (Er lehnt den Kopf an die Steine.) Na los.', o: [{ l: 'Erst das Blatt.', dann: () => this.lies(ende) }] } }); }); }];
  }
  urteil(ende) {
    const G = this.G, V = this.V; this.sprich(V, { a: { t: 'Und jetzt? (Er steht auf und zieht sich den Rock gerade, wie vor der Kirche.) Sag du es. Du bist jetzt der mit dem Hof.', o: [{ l: 'Du kommst mit hinunter und sagst es allen. Ich gehe neben dir.', to: 'u' }, { l: 'Geh. Nach Westen, über den Rhein. Und komm nicht wieder.', to: 'g' }, { l: '[Das Schwert ziehen] Für Hartwig. Für Markward.', to: 't' }] },
      u: { t: '(Er sieht noch einmal nach Westen.) Neben mir. Gut. (Er geht zur Treppe. An der ersten Stufe bleibt er stehen und dreht sich um.) Die vierte von oben wackelt. Pass auf.', o: [{ l: '[Mit ihm hinuntergehen]', dann: () => ende('urteil') }] }, g: { t: 'Das ist schlimmer. Weißt du das? (Er denkt nach.) Ja. Du weißt es. (Er legt das Holzpferd auf die Mauer, das mit den drei Beinen.) Gib Bertha einen Kuss. Sag nicht, von wem.', o: [{ l: '[Ihn gehen lassen]', dann: () => ende('gnade') }] },
      t: { t: 'Ja. (Er kniet sich hin, mit dem Gesicht nach Westen.) Darf ich dabei hinschauen?', o: [{ l: '[Zustoßen]', dann: () => { this.film([{ d: 3.2, v: [O(-10.4, -4.6, 21)], a: [O(-24, -16, 17)], fov: [40, 46], t: 'Der Rhein. Der helle Strich vom Stalldach. Ein Vogel.', los: s => { if (!s) G.A.play('wind', { v: .9 }); } }, { d: 5, zu: 1, v: [O(-24, 4, 26), O(-34, 16, 34)], a: [O(-14.4, -9.6, 18)], fov: [40, 50], t: 'Es ist sehr still auf dem Turm. Dann kräht unten im Hof ein Hahn, wie jeden Morgen.', los: () => { V.fest = null; V.leg(1); } }], () => { F(G).bruder = 1; ende('tot'); }, 'm_titel'); } }, { l: '[Das Schwert sinken lassen] … Nein. Steh auf.', to: 'u' }] } });
  }
}
