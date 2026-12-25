// Das Steinmeer: ein Magister, der hinauf-, aber nicht hinunterkommt, ein Berg, der atmet, und eine Sonne unter der Erde
import * as THREE from 'three';
import { Geschichte } from '../geschichte.js'; import { FM, TURM } from '../orte/felsenmeer.js'; import { latheG, boxG } from '../build.js';
const V3 = THREE.Vector3, R = Math.random, PI = Math.PI, fl = (G, k) => G.S.fl[k], X = x => FM.x + x, Z = z => FM.z + z, haupt = P => P.nodes.haupt.o, tag = G => G.E.sky.day - (fl(G, 'steinmeerTag') || 0);
export const ANNO = { sex: 'm', outfit: 'habit', robe: '#37465c', belt: '#1d140c', gugel: '#7a2f24', hair: 'hairparted', hairC: '#a45a2c' };
const id = 'steinmeer';
const q = { steinmeer: { n: 'Das Steinmeer', st: {
  1: { t: 'Auf dem hohen Fels im Felsenmeer ruft jemand. Klettert zu ihm hinauf.', m: 'fm_turm' },
  2: { t: 'Hört Euch an, was Magister Anno zu erzählen hat.', m: 'fm_anno' },
  3: { t: 'Sucht die Stelle, an der der Berg atmet.', m: 'fm_wind' },
  4: { t: 'Steigt in den Spalt unterhalb der Blöcke und findet heraus, was unter dem Felsenmeer liegt.', m: 'fm_spalt' },
  5: { t: 'Drei Bronzespiegel stehen unter der Erde. Bringt das Licht aus dem Schacht dorthin, wo es hingehört.', m: 'fm_spalt' },
  6: { t: 'Unter dem Kultbild hat das Licht eine Fuge im Altar gezeigt. Seht nach, was darin ist.', m: 'fm_spalt' },
  7: { t: 'Entscheidet mit Anno, was aus der Sonne unter der Erde wird.', m: 'fm_spalt' },
  8: { t: 'Bringt Abt Sigehard in Laurissa die Bleitafel.', m: 'sigehard' } } } };
const dinge = {
  bleitafel: { n: 'Bleitafel des Paternus', t: 'quest', d: '„Morgen gehen wir über den Rhein zurück. Das Bild ist zu schwer zum Tragen, und keiner von uns will es zerschlagen. Also drehen wir den ersten Spiegel zu. Wer dies liest: Dreht ihn wieder auf. Er hat lange genug geschlafen. Gaius Valerius Paternus, Steinmetz.“' },
  sonnenkrone: { n: 'Strahlenkrone', t: 'stoff', p: 190, d: 'Vergoldete Bronze, neun Strahlen. Zwischen ihnen sind Schlitze, durch die das Licht fiel.' } };

const folgen = {
  gerede: [
    ['feld', G => !G.q(id) && G.S.lvl > 2, ['Drüben im Odenwald, bei den großen Steinen, schreit einer. Seit gestern. Erst um Hilfe, jetzt auf Latein.']],
    ['kloster', G => fl(G, 'mithras') === 'abt' && tag(G) >= 2, ['Zwei von uns beten jetzt unter der Erde. Bruder Volcmar sagt, man friert dort weniger als im Chor.', 'Der Abt hat das Bild verhängen lassen. Seitdem will es jeder sehen.']],
    ['feld', G => fl(G, 'mithras') === 'raub' && tag(G) >= 2, ['Im Felsenmeer heult nachts der Wind. Früher hat er bloß geatmet.']],
    ['stadt', G => fl(G, 'annoSeil'), ['Ein Magister aus Köln erzählt im Salm, er sei geflogen. Jeden Abend ein Stück weiter.']],
    ['dorf', G => fl(G, 'mithras') === 'still' && tag(G) >= 3, ['Da sitzt einer bei den großen Steinen und zeichnet. Er sagt, er zeichne Moos. Einen ganzen Monat lang Moos!']]],
  neues: [
    { id: 'fm_gesche', wer: 'gesche', wenn: G => G.q(id) === 1 || !G.q(id), t: 'Hört Ihr das? Da oben, bei den großen Steinen. Einer schreit. Erst hat er um Hilfe gerufen, dann hat er gebetet, und jetzt zählt er Kaiser auf. Wolbert geht nicht hinauf. Er sagt, wer noch Kaiser zählt, dem fehlt nichts.', o: ['Ich sehe nach.', G => { if (!G.q(id)) G.setQ(id, 1); }] },
    { id: 'fm_gesche2', wer: 'gesche', wenn: G => G.q(id) === 99, t: 'Es schreit keiner mehr. Man gewöhnt sich ja an alles, aber bei Kaiser Galba habe ich immer mitgesprochen.', o: ['Der kommt so bald nicht wieder.'] },
    { id: 'fm_brief', wer: 'odalrich', wenn: G => G.q(id) === 99 && fl(G, 'mithras') === 'raub' && tag(G) >= 4, t: 'Ein Magister aus Köln hat das hier für Euch hinterlegt. Eine Zeichnung. Ein Mann, ein Stier, und oben links ein Loch, wo eine Sonne sein müsste. Darunter steht: So sieht es jetzt aus.', o: ['Gebt her.', G => G.S.fl.annoBild = 1] }],
  szenen: [
    { id: 'fm_zeichner', x: X(4), z: Z(5), r: 85, wenn: G => G.q(id) === 99 && ['still', 'abt'].includes(fl(G, 'mithras')) && G.E.sky.time > 8 && G.E.sky.time < 18.5 && G.E.sky.rain < .3, auf(S) { const W = S.G.E.world, s = W.spots.fm_saeule, y = S.G.E.phys.ground(s.x + 1.4, s.z + 1.2, s.y + 1); S.mann(ANNO, s.x + 1.4, s.z + 1.2, PI - .5, 'sit', 'Magister Anno', fl(S.G, 'mithras') === 'still' ? ['Ich zeichne Moos. Wenn jemand fragt. Es ist sehr gründliches Moos.', 'Ich war heute früh unten und habe Öl nachgefüllt. Er sieht zufrieden aus. Für einen, der gerade einen Stier absticht.', 'Wisst Ihr, was Paternus geschrieben hätte, wenn er mehr Blei gehabt hätte? Ich auch nicht. Aber ich denke daran.', 'Nein, ich steige nirgends mehr hinauf. Ich sehe mir jetzt alles von unten an. Man sieht mehr, als man denkt.'] : ['Sie haben ein Tuch darüber gehängt. Ein sauberes Tuch, das muss man ihnen lassen.', 'Der Abt schreibt nach Rom. Rom schreibt zurück. Das dauert ungefähr so lange, wie wir noch leben.', 'Ich zeichne die Säule. Die ist wenigstens nicht heidnisch, nur zu schwer.'], null, y); } },
    { id: 'fm_moenche', unten: 1, x: X(36), z: Z(-19), r: 60, wenn: G => G.q(id) === 99 && fl(G, 'mithras') === 'abt' && tag(G) >= 1, auf(S) { const M = S.G.E.world.hoehle.M, K = { outfit: 'habit', robe: '#1c1712', belt: '#0c0906', hair: 'hairtonsur', hairC: '#5a4632' }; S.mann(K, M.x - .5, M.z - 3.2, PI, 'idle', 'Bruder Volcmar', ['Pst. Er schläft. Also, das Bild. Man weiß es ja nicht.', 'Der Abt sagt, hier unten habe man auch nur um Licht gebeten. Darüber denke ich seither nach.'], null, M.y + .07); S.mann({ ...K, hairC: '#b9b2a4' }, M.x + .6, M.z - 2.4, PI, 'idle', 'Bruder Hilarius', ['Ora et labora. Hier unten vor allem ora. Die Treppe ist labora genug.', 'Hebt das Tuch nicht an. Ich habe es einmal angehoben. Schön ist er schon.'], null, M.y + .07);
      S.bau(M.x, M.z, 0, (B, F, o) => { const P = { ...o, noShadow: true }, y = M.y - F.y; B.add(boxG(4.5, 3.2, .05, .4), 'laeufer', F.m(0, y + 1.02, -6.45), { ...P, tint: [.95, .92, .86] }); for (const [a, b, h] of [[.1, 1.1, 0], [.62, .1, .62]]) B.add(boxG(a, b, .08, 1), 'gold', F.m(0, y + 1.3 + h, -5.3), P); B.add(latheG([[0, 0], [.16, 0], [.05, .06], [0, .06]], 12), 'gold', F.m(0, y + 1.25, -5.3), P); }); } }] };
const einbau = P => {
  const S = P.sigehard; haupt(P.sigehard).unshift({ l: 'Unter dem Felsenmeer liegt eine Sonne.', to: 'fm1', if: G => G.q(id) === 8 }); Object.assign(S.nodes, {
    fm1: { t: 'Setzt Euch. Ihr habt Staub in den Haaren, der älter ist als dieses Kloster. Zeigt mir die Tafel.', o: [{ l: '[Die Bleitafel hinlegen]', to: 'fm2' }] },
    fm2: { t: '„Keiner von uns will es zerschlagen.“ Hm. Mein Vorgänger hätte einen Hammer geschickt. Dessen Vorgänger zwei. Wisst Ihr, was mich stört? Dass der Mann anständig war. Man hätte es gern einfacher.', o: [{ l: 'Was habt Ihr vor?', to: 'fm3' }, { l: 'Zerschlagt es nicht.', to: 'fm3' }] },
    fm3: { t: 'Ich lasse ein Tuch davorhängen und ein Kreuz auf den Altar stellen. Zwei Brüder beten dort, und keiner fasst das Bild an. Es hat uns nichts getan. Und Ihr nehmt das hier. Es ist für den Weg und dafür, dass Ihr zuerst zu mir gekommen seid.', o: [{ l: 'Das ist mehr, als ich erwartet habe.', do: G => { G.take('bleitafel'); G.gold(70); G.xp(180); G.wende(.4, 'Dem Abt vertraut'); G.S.fl.mithras = 'abt'; G.S.fl.steinmeerTag = G.E.sky.day; G.setQ(id, 99); G.ui.banner('Das Steinmeer', 'Zwei Brüder, ein Tuch, ein Kreuz. Und dahinter, neunhundert Jahre alt, ein Mann, der sich nach der Sonne umsieht.'); }, end: 1 }] } });
};
const bau = W => { const s = W.spots.fm_saeule; W.spots.fm_anno = { ...s }; const x = X(16), z = Z(-11); W.spots.fm_wind = { x: x + 1.8, z: z + 1, y: W.t.height(x + 1.8, z + 1), ry: -PI / 2 }; };
class Ablauf extends Geschichte {
  /** Ruf von oben: beginnt die Geschichte auch ohne Gesche */
  immer(dt) {
    const G = this.G, p = G.pl.p; if (this.st) return; if ((this.rz = (this.rz ?? 2) - dt) > 0) return; this.rz = 9; if (G.S.fl.prolog === 1 || G.regie.S || G.talkTo || G.pl.combat > 2 || p.y < -20 || this.d(TURM.x, TURM.z) > 62) return; G.A.play('heulen', { v: .12, rate: 2.2, x: TURM.x, z: TURM.z }); G.ui.banner('„… Galba! Otho! Vitellius!“', 'Die Stimme kommt von oben, aus den Felsen.'); this.weiter(1);
  }
  anno(x, z, ry, o) { return this.A = this.stat(ANNO, x, z, ry, { n: 'Magister Anno', D: { r: 'Gelehrter aus Köln' }, ...o }); }
  // ---------- 1: auf dem Fels
  an1() { const G = this.G, s = G.E.world.spots.fm_sims, a = this.anno(s.x + .9, s.z + 1.3, -PI / 2, { an: 'sit', y: s.y }); a.fest = { x: a.p.x, y: G.E.phys.ground(a.p.x, a.p.z, s.y + 1), z: a.p.z, ry: -PI / 2 }; this.rede(a, 'Den Mann ansprechen', () => this.oben()); this.ruf = 4; }
  takt1(dt) { const G = this.G, a = this.A; if (!a || G.talkTo || G.regie.S) return; if ((this.ruf -= dt) < 0 && this.d(a.p) < 34) { this.ruf = 11 + R() * 5; const L = G.klettern.an ? ['Links! Nein, das andere Links!', 'Seht nicht hinunter! Ich habe hinuntergesehen!', 'Ihr macht das wunderbar! Ich habe dafür den halben Tag gebraucht!'] : ['Vespasian! Titus! Domitian!', 'Ist da jemand? Ich bin Gelehrter! Bitte nicht werfen!', 'Hier oben! Weiter oben!']; G.ui.bark(a, L[this.ri = ((this.ri ?? -1) + 1) % L.length]); } }
  oben() {
    const G = this.G, a = this.A; this.sprich(a, {
      a: { t: 'Ein Mensch! Verzeiht, dass ich nicht aufstehe. Ich stehe hier oben grundsätzlich nicht auf. Magister Anno, aus Köln. Hinauf ging es ganz leicht. Über das Hinunter hatte ich nichts gelesen.', o: [{ l: 'Was wolltet Ihr hier?', to: 'b' }, { l: 'Warum zählt Ihr Kaiser auf?', to: 'k' }, { l: 'Dann holen wir Euch jetzt herunter.', to: 'c' }] },
      k: { t: 'Es beruhigt. Bei Nero werde ich immer unruhig, aber dann kommen ja noch welche.', o: [{ l: 'Was wolltet Ihr hier?', to: 'b' }, { l: 'Dann holen wir Euch jetzt herunter.', to: 'c' }] },
      b: { t: 'Die Steine zählen, von oben. Da unten haben Römer gearbeitet! Die haben eine Säule liegen lassen, so lang wie ein Haus. Wer lässt so etwas liegen? Ich erzähle Euch alles, sobald ich wieder Gras unter mir habe.', o: [{ l: 'Dann holen wir Euch jetzt herunter.', to: 'c' }] },
      c: { t: '„Jetzt“ ist so ein hartes Wort. Wie denn?', o: [{ l: 'Tritt für Tritt. Ich steige voraus und setze Euch die Füße.', dann: () => this.runter() }, { l: 'Weiter oben ist ein Seil gespannt. Damit geht es schneller.', to: 's' }] },
      s: { t: 'Ein Seil. Wohin führt es? … Nein, sagt es nicht. Hat es schon einmal jemand benutzt? … Sagt auch das nicht.', o: [{ l: '[Ihn hinaufschieben]', dann: () => this.flug() }, { l: 'Gut. Dann doch Tritt für Tritt.', dann: () => this.runter() }] } });
  }
  runter() { const G = this.G, s = G.E.world.spots.fm_anno; G.leise(() => { G.pl.place(s.x, s.z, s.ry, s.y); G.pl.cam.yaw = s.ry; G.pl.cam.init = 0; this.K.uhr((G.E.sky.time + .7) % 24); G.S.day = G.E.sky.day; G.xp(70); G.kn.ueben('klettern', 30, 'anno', 60); G.ui.note('Er hat sich bei jedem Tritt bedankt. Es waren vierzig.', 'gut'); this.weiter(2); }); }
  /** Anno am Seil: ein kurzer, lauter Flug */
  flug() {
    const G = this.G, H = G.E.world.hoehle, a = this.A; this.F.annoSeil = 1; a.fest = { x: H.seilA.x, y: H.seilA.y - 2, z: H.seilA.z, ry: Math.atan2(H.seilB.x - H.seilA.x, H.seilB.z - H.seilA.z) }; a.steh('idle'); let t = .035; const S = { a: H.seilA, b: H.seilB, l: H.seilA.distanceTo(H.seilB) }, setz = () => { const P = G.klettern.seilpunkt(S, Math.min(1, t)); a.fest.x = P.x; a.fest.y = P.y - 2.02; a.fest.z = P.z; }; setz(); const auf = k => dt => { t = Math.min(1, t + dt * k); setz(); a.redet = 1; if ((this.fz = (this.fz || 0) - dt) < 0) { this.fz = .25; G.A.play('cloth', { v: .35, rate: 1.3 }); } };
    G.pl.place(H.pfahl[0] + .75, H.pfahl[1] - .5, a.fest.ry, H.pfahl[2]); a.haengt = 1; a.vis = () => true; const vor = (d, q, y) => () => new V3(a.p.x + Math.sin(a.ry) * d + Math.cos(a.ry) * q, a.p.y + y, a.p.z + Math.cos(a.ry) * d - Math.sin(a.ry) * q); const m = new V3().lerpVectors(H.seilA, H.seilB, .5);
    this.K.szene([
      { d: 3.4, auf: 1, v: [vor(3.3, 1.5, 1.9), vor(2.6, 1.1, 1.75)], a: [() => new V3(a.p.x, a.p.y + 1.45, a.p.z)], fov: [50, 42], wer: 'Magister Anno', t: '„Ich möchte noch etwas zu Protokoll geben. Ich bin nämlich gar nicht sch…“', dabei: () => { a.redet = 1; } },
      { d: 3.6, v: [new V3(m.x - 5, m.y - 2, m.z + 12), new V3(m.x - 9, m.y - 4, m.z + 12)], a: [() => new V3(a.p.x, a.p.y + 1.2, a.p.z)], fov: [50, 46], wer: 'Magister Anno', t: '„… AAAAAAAAAH! Trajan! HADRIAN!“', dabei: auf(.27), los: () => { G.A.play('swing', { v: .8, rate: .7 }); G.A.play('whine', { v: .5, rate: .8 }); } },
      { d: 3.6, zu: 1, v: [vor(3.4, 1.1, 1.5), vor(2.5, .7, 1.45)], a: [() => new V3(a.p.x, a.p.y + .9, a.p.z)], fov: [46, 40], wer: 'Magister Anno', t: '„Noch einmal? … Nein. Nein, nein. … Noch einmal?“', los: s => { t = .965; setz(); a.haengt = 0; a.fest.x = H.seilB.x + 1.3; a.fest.z = H.seilB.z + 1.3; a.fest.ry = -.6; a.fest.y = this.h(a.fest.x, a.fest.z); if (!s) { G.A.play('thud', { v: .8 }); G.shake(.2); G.E.fx.burst(a.fest.x, a.fest.y, a.fest.z, 'staub'); a.spiel('getup', { speed: .8 }); } } }
    ], () => { const s = G.E.world.spots.fm_anno; G.pl.place(s.x, s.z, s.ry, s.y); G.pl.cam.yaw = s.ry; G.pl.cam.init = 0; G.xp(90); this.weiter(2); }, 'm_aufbruch');
  }
  // ---------- 2: an der Säule
  an2() { const s = this.G.E.world.spots.fm_anno, a = this.anno(s.x + 1.5, s.z - .3, -PI / 2, { an: 'talk' }); this.rede(a, 'Mit Anno reden', () => this.saeule()); }
  saeule() {
    this.sprich(this.A, {
      a: { t: () => this.F.annoSeil ? 'Seht Ihr, meine Hände zittern gar nicht. Es sind die Ärmel. Nun: die Säule! Neun Schritt lang, aus einem einzigen Stein. Und dann steht man auf und geht nach Hause?' : 'Gras! Gutes, flaches Gras. Nun: die Säule! Neun Schritt lang, aus einem einzigen Stein. Und dann steht man auf und geht nach Hause?', o: [{ l: 'Vielleicht mussten sie fort.', to: 'b' }, { l: 'Vielleicht war sie krumm.', to: 'b' }] },
      b: { t: 'In einem alten Buch habe ich einen Satz gefunden, an den Rand gekritzelt: „Wo der Berg atmet, steht die Sonne unter der Erde.“ Wegen dieses Satzes bin ich elf Tage gelaufen. Elf! In diesen Schuhen!', o: [{ l: 'Ein Berg atmet nicht.', to: 'c' }, { l: 'Und wo atmet er?', to: 'c' }] },
      c: { t: 'Das ist die Frage! Sucht oberhalb der Säule zwischen den Blöcken, da zieht es. Ich halte hier die Stellung. Jemand muss die Säule bewachen.', o: [{ l: 'Neun Schritt Stein. Die läuft Euch weg.', dann: () => this.weiter(3) }, { l: '[Den Berg atmen hören gehen]', dann: () => this.weiter(3) }] } });
  }
  bleibt3 = 2;
  annoUnten(L) { const s = this.G.E.world.spots.fm_anno; if (!this.A || this.A.hin) this.anno(s.x + 1.5, s.z - .3, -PI / 2, { an: 'idle' }); let i = 0; for (const e of [...this.exs]) this.exweg(e); this.rede(this.A, 'Mit Anno reden', () => this.G.ui.bark(this.A, L[i++ % L.length]), { r: 2.2 }); }
  an3() { const w = this.G.E.world.spots.fm_wind; this.annoUnten(['Weiter oben! Da, wo das Gras sich bewegt und sonst nichts.', 'Ich komme nicht mit. Es geht ja bergauf.']); this.ex(w.x, w.z, 'Die Hand über das Loch halten', () => this.atem(), { r: 2.4, pr: 1 }); }
  atem() { const G = this.G, w = G.E.world.spots.fm_wind, x = X(16), z = Z(-11); G.S.fl.ort_windloch = 1; this.stell(w.x, w.z, Math.atan2(x - w.x, z - w.z)); G.A.play('wind', { v: .8, rate: .6 }); const o = (a, b, y) => this.K.o(x + a, z + b, y);
    this.K.szene([{ d: 5, auf: 1, v: [o(2.6, 2.4, 1.5), o(1.8, 1.6, 1.8)], a: [o(0, 0, .3)], fov: [50, 40], t: 'Kalte Luft steigt auf, bleibt stehen und wird wieder eingesogen. Langsam. Wie bei einem, der tief schläft.', dabei: dt => { if (R() < dt * 26) G.E.fx.emit({ x: x + (R() - .5) * .8, y: this.h(x, z, .1), z: z + (R() - .5) * .8, vx: (R() - .5) * .3, vy: 1.1, vz: (R() - .5) * .3, s0: .2, s1: 1.2, l: 1.8, a: .16, r: .8, gC: .86, b: .9, drag: .6 }); } }, { d: 4.6, zu: 1, v: [o(-.2, .3, 2.6), o(0, 0, 1.2)], a: [o(0, 0, -1)], fov: [52, 34], t: 'Tief unten bricht sich Licht auf Wasser. Unterhalb der Blöcke ist ein Spalt, gerade breit genug für einen Menschen.', los: s => { if (!s) G.A.play('platsch', { v: .15, rate: .7 }); } }], () => { G.xp(40); this.weiter(4); }, 'm_wunder'); }
  bleibt4 = 3;
  an4() { this.annoUnten(['Ein Spalt! Herrlich. Geht nur vor. Ich komme dann nach, sobald es dort unten eine Treppe gibt.', 'Nehmt die Laterne mit. Und falls Ihr einen Kaiser trefft, grüßt ihn.']); }
  takt4() { const p = this.G.pl.p; if (this.G.S.fm.licht) return this.weiter(6); if (p.y < -44 && this.G.hoehle.da && !this.G.klettern.an) this.weiter(5); }
  bleibt5 = 4;
  an5(alt) {
    const G = this.G, H = G.E.world.hoehle, s = H.sp[0]; this.annoUnten(['Und? Und? … Ach, sagt noch nichts. Doch! Sagt!']); if (alt === 4) G.ui.banner('Der See unter dem Berg', 'Auf der Insel steht ein Spiegel aus Bronze. Jemand hat ihn vom Licht weggedreht.');
    this.ex(s.p?.[0] ?? X(14), Z(-7.7), 'Die Schrift am Fuß lesen', () => { this.D.gelesen = 1; G.ui.read('AD SOLEM', 'Um den Fuß läuft eine Schrift: „Der Erste reicht es dem Zweiten, der Zweite dem Dritten, der Dritte dem Gott.“ Der Pfeil daneben zeigt nach Osten, die Felswand hinauf, neben den Wasserfall.'); }, { r: 1.6, y: s.y0, pr: .9, wenn: () => !this.D.gelesen });
  }
  takt5() { if (this.G.S.fm.licht && !this.G.regie.S) this.weiter(6); }
  leuchtet() { if (this.st === 4 || this.st === 5) this.weiter(6); }
  // ---------- 6: die Fuge im Altar
  bleibt6 = 5;
  an6() { const M = this.G.E.world.hoehle.M; this.abraeum(this.A); this.A = null; for (const e of [...this.exs]) this.exweg(e); this.G.fest('Im Heiligtum unter dem Felsenmeer'); this.ex(M.x, M.z - 4.6, 'Die Fuge im Altar öffnen', () => this.fuge(), { r: 1.9, y: M.y + .07, pr: 1.4 }); }
  /** Strahlenkrone und Bleitafel auf dem Altar */
  krone() { const M = this.G.E.world.hoehle.M, g = new THREE.Group(), au = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 1, roughness: .28, emissive: 0x8a5210, emissiveIntensity: .35 }), pb = new THREE.MeshStandardMaterial({ color: 0x7d7f84, metalness: .6, roughness: .55 }); g.add(new THREE.Mesh(new THREE.CylinderGeometry(.15, .145, .07, 36, 1, true), Object.assign(au, { side: THREE.DoubleSide }))); for (const y of [-.035, .035]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.149, .008, 8, 36).rotateX(PI / 2), au); t.position.y = y; g.add(t); } for (let i = 0; i < 9; i++) { const a = (i - 4) * .36, k = new THREE.Mesh(new THREE.ConeGeometry(.02, .2, 4).scale(1, 1, .35), au); k.position.set(Math.sin(a) * .17, .12, Math.cos(a) * .17); k.rotation.set(Math.cos(a) * .42, 0, -Math.sin(a) * .42); g.add(k); } const t = new THREE.Mesh(new THREE.BoxGeometry(.32, .018, .22), pb); t.position.set(.42, -.03, .06); t.rotation.y = .3; g.add(t); g.traverse(m => { m.castShadow = true; }); g.position.set(M.x - .1, M.y + 1.29, M.z - 5.25); return this.kr = this.mesh(g); }
  fuge() {
    const G = this.G, H = G.E.world.hoehle, M = H.M, tu = G.E.world.spots.fm_vor, y = M.y + .07; G.A.play('stones', { v: .7, rate: .8 }); for (const e of [...this.exs]) this.exweg(e); this.krone(); this.stell(M.x + .55, M.z - 3.9, PI - .2, y); G.pl.gesture('interact', .8, 1.6); if (!G.has('bleitafel')) G.give('bleitafel'); if (!G.has('sonnenkrone')) G.give('sonnenkrone'); const a = this.anno(tu.x, tu.z + .6, PI, { y: tu.y, an: 'idle' }), o = (x, h, z) => new V3(M.x + x, M.y + h, M.z + z);
    this.K.szene([
      { d: 6.5, auf: 1, v: [o(-1, 2.05, -3.7), o(-.62, 1.78, -4.3)], a: [o(.02, 1.3, -5.25)], fov: [46, 34], t: 'Hinter der Fuge lagen eine Krone mit neun Strahlen und eine Tafel aus Blei: „Keiner von uns will es zerschlagen. Also drehen wir den ersten Spiegel zu.“' },
      { d: 4.6, v: [o(-.9, 1.9, 1.6), o(-.6, 1.8, 1.2)], a: [() => new V3(a.p.x, a.p.y + 1.4, a.p.z)], fov: [50, 40], wer: 'Magister Anno', t: '„Es gibt eine Tür! Hinten! Ich stehe seit zwei Stunden davor und klopfe!“', los: () => { G.A.play('stones', { v: .9, rate: .7 }); G.S.fm.tuer = 1; a.fest = null; a.place(M.x + .2, M.z + 5.4, PI, y); a.geh(M.x + .5, M.z + 1.2, 1.7); }, dabei: () => { a.redet = 1; } },
      { d: 5, v: [o(.2, 1.7, -2.1), o(.2, 1.65, -1.6)], a: [() => new V3(a.p.x, a.p.y + 1.55, a.p.z)], fov: [42, 32], wer: 'Magister Anno', t: '„Und außerdem habe ich mir beim Klopfen den … den …“', los: () => { a.ziel = null; a.steh('idle'); a.place(M.x + .4, M.z + .9, PI, y); }, licht: () => o(0, 2.1, -1.4), dabei: this.redet(a) },
      { d: 6.5, v: [o(1.5, 1.6, 3.6), o(1.1, 1.7, 2.6)], a: [o(-.3, 2.7, -6.8)], fov: [52, 44], t: 'Zum ersten Mal an diesem Tag sagt Magister Anno nichts.' },
      { d: 5.6, zu: 1, v: [this.vorn(a, 1.5, .4), this.vorn(a, 1.2, .3)], a: [this.kopf(a)], fov: [40, 32], wer: 'Magister Anno', t: '„Elf Tage“, sagt er dann. „Ich wäre auch zwölf gelaufen.“', licht: this.lampe(a), dabei: this.redet(a) }
    ], () => this.weiter(7), 'm_wunder');
  }
  // ---------- 7: Entscheidung
  bleibt7 = 6;
  an7() { const G = this.G, M = G.E.world.hoehle.M, y = M.y + .07; if (!this.A || this.A.hin) this.anno(M.x + .4, M.z + .9, PI, { y }); this.A.fest = { x: M.x + .4, y, z: M.z + .9, ry: PI }; this.rede(this.A, 'Mit Anno reden', () => this.wahl()); if (!this.kr) this.krone(); if (!G.has('bleitafel')) G.give('bleitafel'); }
  wahl() {
    const G = this.G; this.sprich(this.A, {
      a: { t: 'Neunhundert Jahre, und die Farbe hält noch. Sie sind gegangen und haben ihn nicht zerschlagen. Sie haben ihm das Licht ausgemacht, wie einem Kind. … Was machen wir jetzt? Ihr habt ihn gefunden. Ihr entscheidet.', o: [{ l: 'Was würdet Ihr tun?', to: 'b' }, { l: 'Der Abt von Laurissa soll es wissen.', to: 'abt' }, { l: 'Keiner erfährt davon.', to: 'still' }, { l: 'Die Krone nehme ich mit. Gold ist Gold.', to: 'raub', if: G => G.has('sonnenkrone') }] },
      b: { t: 'Ich? Ein Buch schreiben. Dann kämen alle. Der erste würde staunen, der zweite würde beten, und der dritte brächte einen Hammer mit. Also schreibe ich es wohl nicht. Es ist sehr ärgerlich.', o: [{ l: 'Der Abt von Laurissa soll es wissen.', to: 'abt' }, { l: 'Keiner erfährt davon.', to: 'still' }, { l: 'Die Krone nehme ich mit. Gold ist Gold.', to: 'raub', if: G => G.has('sonnenkrone') }] },
      abt: { t: 'Sigehard? Er liest. Das ist mehr, als man von den meisten Äbten sagen kann. Nehmt ihm die Tafel mit. Wenn er sie bis zum Ende liest, schickt er keinen Hammer. Die Krone lege ich zurück.', o: [{ l: 'So machen wir es.', dann: () => { this.kroneweg(); G.take('sonnenkrone'); this.F.mithras = 'abtweg'; this.weiter(8); } }, { l: 'Wartet. Lasst mich noch einmal überlegen.', to: 'b' }] },
      still: { t: 'Und niemand hat hier je etwas gesehen. Gut. Ich fülle das Öl nach, Ihr haltet den Mund, und wenn mich jemand fragt, zeichne ich Moos. Nehmt das. Ich hatte es für den Rückweg gespart, aber ich glaube, ich bleibe noch.', o: [{ l: 'Moos. Einverstanden.', dann: () => { G.take('sonnenkrone'); G.take('bleitafel'); G.gold(35); G.wende(-.2); this.schluss('still', 'Zwei Menschen wissen davon. Und einer, der seit neunhundert Jahren nichts sagt.', 200); } }, { l: 'Wartet. Lasst mich noch einmal überlegen.', to: 'b' }] },
      raub: { t: 'Es ist nicht einmal Gold. Es ist Bronze, und jemand hat sie so dünn vergoldet, weil er sich nicht mehr leisten konnte. … Ihr hört gar nicht zu. Natürlich nicht.', o: [{ l: '[Die Krone einstecken]', dann: () => { G.take('bleitafel'); G.wende(-.6, 'Die Krone des Paternus genommen'); G.A.play('coins', { v: .5 }); this.schluss('raub', 'Anno dreht den Spiegel zu, ehe er geht. Er sagt nichts dabei. Das Licht geht aus.', 60); } }, { l: '[Die Krone zurücklegen]', to: 'b' }] } });
  }
  kroneweg() { if (this.kr) this.meshweg(this.kr); this.kr = null; }
  schluss(w, t, xp) { this.kroneweg(); const G = this.G; this.F.mithras = w; this.F.steinmeerTag = G.E.sky.day; if (w === 'raub') { G.S.fm.licht = 0; G.S.fm.zu = 1; G.S.fm.sp = [5, 0, 0]; G.hoehle.sp.forEach((s, i) => { s.k = G.S.fm.sp[i]; }); } const a = this.A; this.ende(t, { titel: 'Das Steinmeer', xp }); void a; }
  an8() { const G = this.G, M = G.E.world.hoehle.M; this.abraeum(this.A); this.A = null; if (G.pl.p.y < -20) { const y = M.y + .07; this.anno(M.x + .4, M.z + .9, PI, { y }); this.A.fest = { x: M.x + .4, y, z: M.z + .9, ry: PI }; this.rede(this.A, 'Mit Anno reden', () => G.ui.bark(this.A, 'Geht nur. Ich sehe ihn mir noch ein wenig an.')); } }
}
export const MEHR = [{ id, q, dinge, folgen, einbau, bau, Ablauf }];
