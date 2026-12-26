// Die mit der Laterne: Nachts liegt auf der Weide am Hof am Bach eine Kuh, die nicht fertig wird, und daneben steht eine, die nur die Laterne halten kann
import * as THREE from 'three'; import { Fund } from './fund.js'; import { Zupacken } from './hand.js'; import { Rind, kalbForm, nass, schnitt, streicheln } from './vieh.js'; import { Blick } from '../brief.js'; import { Strick, Tun, bei, rechts, vorn } from '../tun.js'; import { streu } from '../orte/heu.js'; import { held } from '../held.js'; import { clamp, damp, dist2, lerp, smooth, wrapA } from '../util.js';
const V3 = THREE.Vector3, V = (x = 0, y = 0, z = 0) => new V3(x, y, z), PI = Math.PI, R = Math.random, { sin, cos, min, max } = Math;
const O = [-12.6, 128.6], FELL = 0x9a6a47, NOT = { sex: 'f', outfit: 'gown', tex: 'c', gown: '#6a4a34', apron: '#b0a488', haube: '#cfc4a8', hairC: '#6a4326', form: [.2, .5, -.2], scale: .97 };
const nachts = t => t > 20.7 || t < 4.2; /* so weit liegt die Kruppe hinter der Mitte der liegenden Kuh, so weit rollt der Leib zur Seite */ const KRUPPE = 1, SEITE = -.33;
/** Ziehen im Takt der Wehen: Finger auflegen zieht, loslassen gibt nach */
class Ziehen extends Zupacken {
  constructor(o) { super(o); this.zug = 0; this.n = o.n || 0; this.w = null; this.ph = 'ruht'; this.pt = 2.6; this.zahl = 0; this.zuviel = 0; this.lehr = 0; this.sag('Ihr stemmt die Fersen ein. „Wartet“, sagt sie. „Wartet, bis sie presst.“'); }
  auge(hoch) { const S = this.S, x = S.x + KRUPPE + .75, z = S.zk; return hoch ? { pos: V(x + 1.5, S.y + 1.75, z + 4.4), ziel: V(x + .25, S.y + .72, z), fov: 52 } : { pos: V(x + 1.05, S.y + 1.35, z + 3.15), ziel: V(x + .3, S.y + .68, z), fov: 46 }; }
  arbeit(dt) {
    const S = this.S, G = this.G, k = S.kuh, auto = G.regie.auto === 1 || this.selbst; if (this.los) { this.los += dt; this.zug = damp(this.zug, 0, 5, dt); S.kalbweg(this.n = min(1, this.n + dt * 1.5)); if (this.los > 1.5) this.ende(1); return; }
    this.pt -= dt; if (this.pt <= 0) { if (this.ph === 'ruht') { this.ph = 'presst'; this.pt = 3.3; this.zahl++; G.A.play('wehe', { v: .85, rate: .94 + R() * .1, x: S.x, z: S.z0 }); k.halsS = .32; k.kopfS = .2; if (this.zahl <= 2) this.sag('„Jetzt! Zieht!“'); else if (this.zahl === 3) this.sag('Sie sagt nichts mehr. Ihr hört es selbst.'); } else { this.ph = 'ruht'; this.pt = 2.5 + R() * 1.6; k.halsS = 0; k.kopfS = 0; G.A.play('schnauben', { v: .3, rate: .6, x: S.x, z: S.z0 }); if (this.zahl <= 2) this.sag('„Nachlassen. Sie holt Luft.“'); this.zuviel = 0; this.teil(); } }
    const presst = this.ph === 'presst', h = auto ? presst : this.dr; k.press = damp(k.press, presst ? 1 : 0, 4, dt); this.zug = damp(this.zug, h ? 1 : 0, h ? 5 : 8, dt);
    /* Die Stirn ist die engste Stelle */ const eng = this.n > .3 && this.n < .52 ? .42 : 1; if (presst && h) this.n += dt * .062 * eng * this.zug; else if (presst) this.n = max(0, this.n - dt * .008); else if (this.n > .02 && !h) this.n = max(this.n - dt * .006, 0);
    if (!presst && h) { this.zuviel += dt; if (this.zuviel > .9) { this.zuviel = -1.5; S.D.grob = (S.D.grob || 0) + 1; G.A.play('muh', { v: .9, rate: 1.12, x: S.x, z: S.z0 }); G.vib?.(40); k.kopfS = .5; this.sag(S.D.grob > 2 ? '„Ihr zieht an ihr, nicht an ihm!“ Sie hat Tränen in den Augen, vielleicht vom Rauch der Laterne.' : '„Loslassen! Gegen sie kommt Ihr nicht an. Nur mit ihr.“'); } }
    S.kalbweg(this.n); G.ui.lage(presst ? 'Sie presst' : 'Sie ruht', this.n / .66, h ? presst ? 'ziehen' : 'zu früh' : presst ? 'jetzt ziehen' : 'nachlassen'); if (this.n > .66) { this.los = .01; G.ui.lage(null); k.press = 0; k.halsS = -.1; G.A.play('platsch', { v: .5, rate: .7 }); G.A.play('muh', { v: .7, rate: .9, x: S.x, z: S.z0 }); this.sag('Und dann ist auf einmal kein Widerstand mehr da.'); }
  }
  teil() { const n = this.n; for (const [i, a, t] of [[1, .13, 'Die Nase kommt. Sie ist nass und kalt und zuckt nicht.'], [2, .32, 'Die Stirn. „Das ist das Schlimmste“, sagt sie. „Danach geht es. Hat meine Mutter gesagt.“'], [3, .53, 'Der Kopf ist da. Er hat die Augen offen und sieht aus, als überlege er es sich noch einmal.']]) if (n > a && this.lehr < i) { this.lehr = i; this.sag(t); } }
  haende(dt, f) {
    const p = this.G.pl, S = this.S, k = smooth(0, 1, this.zug), zit = this.ph === 'presst' && k > .5 ? sin(this.t * 38) * .004 : 0; f.g.rotation.order = 'YXZ'; f.g.rotation.x = -.3 * k; f.g.updateMatrixWorld(true); f.buecken(.1 + .1 * k, .2 - .16 * k, 0); const v = vorn(p.ry), h = V(p.p.x, p.p.y + 1.02 - .06 * k + zit, p.p.z).addScaledVector(v, .5 - .42 * k), r = rechts(p.ry); f.g.updateMatrixWorld(true);
    for (const [s, w] of [['r', 1], ['l', -1]]) f.ik('upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, h.clone().addScaledVector(r, .05 * w).addScaledVector(v, w < 0 ? .13 : 0), r.clone().multiplyScalar(.7 * w).add(V(0, -1, 0)), 1); S.seile(h.clone().addScaledVector(v, .06), this.zug);
  }
  raeum() { const f = this.G.pl.f; f.g.rotation.x = 0; this.S.kuh.press = 0; }
}
export class Kalb extends Fund {
  static id = 'weg_kalb'; static n = 'Die mit der Laterne'; static ort = O; static weit = 85;
  static buch = 'Nachts auf der Weide beim Hof am Bach lag eine Kuh, und das Kalb kam nicht. Daneben stand Notburga, der Mann in Speyer, die Mutter seit dem Winter tot, und hielt die Laterne.';
  static wenn(G, D) { return D.st ? true : nachts(G.E.sky.time) && !G.S.fl.mission; }
  constructor(G) {
    super(G); [this.x, this.z0] = O; this.zk = this.z0 + SEITE; this.y = this.h(this.x, this.z0); this.alt = G.critters.slice(4, 7); for (const c of this.alt) c.weg = 1; if (this.st === 'fertig') this.nachher(); else if (this.st === 'tot') this.leerer(); else this.nacht();
  }
  get sperrt() { return this.ph > 0 && !this.D.st; }
  // ---------- Die Nacht
  nacht() {
    const G = this.G, { x, z0: z, y } = this; this.ph = 0; this.stroh(3.4, 2.4); const s = this.stat('cow', x, z, -PI / 2, { n: 'Kuh' }); s.r = .8; this.ks = s; this.kuh = new Rind(s, { rolle: .34 }).sofort(1); this.kuh.seit = .8;
    this.not = this.stat(NOT, x + 1.75, z - 1.05, .1, { n: 'Notburga', an: 'crouch', D: { r: 'mit der Laterne' } }); this.leuchte(x + 1.2, z - .8); const c = this.kalbS = kalbForm(this.stat('cow', x, z, PI / 2, { tint: FELL, n: 'Kalb' })); c.r = 0; c.h = .3; this.kalb = new Rind(c, { rolle: 0 }); this.kalb.streck = 1; this.kalb.atem = 0; this.kalb.halsS = this.kalb.hals = -.25; nass(c, FELL, 1); schnitt(this.G, c, x + KRUPPE - .06); this.kalbweg(.08);
    this.rede(this.not, 'Mit der Frau reden', () => this.gespraech(), { wenn: () => !this.zu && (this.ph === 0 || this.ph === 5) }); this.lt = 1;
  }
  stroh(w, d) { const m = new THREE.Mesh(streu(w, d, 620, 5), new THREE.MeshStandardMaterial({ map: this.G.E.world.B.mats.get('heu').map, color: 0xe8d6ae, side: THREE.DoubleSide, roughness: 1 })); m.position.set(this.x + .5, this.y + .03, this.z0); m.receiveShadow = true; this.mesh(m); this.G.E.terrain.clearGrass?.(this.x + .5, this.z0, 1.9); }
  leuchte(x, z) { const g = new THREE.Group(); this.lat = g; import('../geschichten/herzog-ablauf.js').then(m => { g.add(m.laterneM()); }); g.position.set(x, this.h(x, z) + .255, z); this.mesh(g); this.li = this.licht(x, z, .55, { flame: 0, int: 16, range: 11, farbe: 0xffb060 }); }
  /** n: 0 im Leib, 1 im Stroh. Erst waagerecht heraus, dann sinkt es */
  kalbweg(n) { this.weg = n; const c = this.kalbS, x = this.x + KRUPPE + lerp(-.61, .62, n), t = smooth(.4, .8, n); c.p.set(x, this.y, this.zk); c.ry = PI / 2; this.kalb.hoch = lerp(.3, -.5, t) ; c.sync(); }
  seile(h, zug) { if (!this.sl) this.sl = [0, 1].map(() => new Strick(this.G, .009)); this.kalbS.f.g.updateMatrixWorld(true); const v = V(); ['L', 'R'].forEach((n, i) => { this.kalb.klaue(n, v); this.sl[i].setz(v.clone(), h); }); void zug; }
  seilweg() { for (const s of this.sl || []) s.weg(); this.sl = null; }
  gespraech() {
    const D = this.D, geh = { l: '[Weitergehen]' }; if (this.ph === 5) return this.namen();
    this.sprich(this.not, {
      a: { t: 'Habt Ihr zwei Hände? Gut. Mehr brauche ich nicht zu wissen. (Sie sieht nicht auf.) Sie liegt seit der Vesper. Mein Mann fährt Steine nach Speyer.', o: [{ l: 'Was soll ich tun?', to: 'b' }, { l: 'Ich verstehe nichts von Kühen.', to: 'a2' }, geh] },
      a2: { t: 'Ich auch nicht. Meine Mutter hat etwas davon verstanden. Ich war immer die mit der Laterne.', o: [{ l: 'Was soll ich tun?', to: 'b' }, geh] },
      b: { t: 'Nachsehen, wie es liegt. Leuchten kann ich, oder hinsehen. Beides zusammen geht nicht, dann wird mir schlecht.', o: [{ l: '[Nachsehen]', dann: () => this.schau() }, geh] }
    }, 'a'); void D;
  }
  schau() {
    this.ph = 1; const { x, y, zk: z } = this, e = x + KRUPPE; new Blick({ S: this, von: () => V(e + 1.0, y + .85, z + .62), auf: () => V(e + .04, y + .52, z), fov: 32, licht: () => V(e + .9, y + .9, z - .5), int: 3, t: ['Zwei Klauen. Sie sind gelb und weich wie Käserinde, damit sie innen nichts zerreißen.', 'Dahinter, halb verdeckt, etwas Dunkles, Nasses mit einem Loch darin. Es bewegt sich nicht.'], ende: () => { this.G.regie.nach(.1, () => this.frage()); } });
  }
  frage() {
    this.sprich(this.not, {
      a: { t: 'Und? Seht Ihr nur Beine, oder ist noch etwas dabei?', o: [{ l: 'Ein Nasenloch, glaube ich.', to: 'gut' }, { l: 'Nur die Beine.', to: 'nein' }, { l: '[Noch einmal hinsehen]', dann: () => this.schau() }] },
      nein: { t: '(Die Laterne zittert.) Dann kommt es verkehrt herum, und ich verliere beide. Seht noch einmal hin. Bitte.', o: [{ l: '[Noch einmal hinsehen]', dann: () => this.schau() }] },
      gut: { t: 'Die Nase auf den Beinen. (Sie atmet aus, zum ersten Mal.) So muss es sein. So hat sie es immer gesagt. Am Zaun hängt ein Strick. Über die Fesseln damit, nicht über die Klauen. Klauen reißen ab.', o: [{ l: '[Den Strick holen]', dann: () => this.strick() }] }
    });
  }
  strick() {
    this.ph = 2; const G = this.G, zx = this.x + 2.6, zz = 133.85, m = new THREE.Mesh(new THREE.TorusGeometry(.13, .02, 7, 22), new THREE.MeshStandardMaterial({ color: 0x9a8258, roughness: 1 })); m.position.set(zx, this.h(zx, zz) + .82, zz - .12); m.scale.y = 1.5; this.mesh(m); this.sm = m; const e = this.ex(zx, zz - .12, 'Den Strick vom Zaun nehmen', () => { this.exweg(e); this.meshweg(m); this.hat = 1; G.A.play('cloth', { v: .4 }); G.ui.bark(this.not, 'Um beide Beine. Jedes für sich.'); }, { hoch: .85, y: this.h(zx, zz), r: 2.2 }); e.glanz = 1;
    this.ex(this.x + KRUPPE + .6, this.zk, 'Den Strick um die Fesseln legen', () => this.binden(), { r: 2, griff: null, wenn: () => this.hat && this.ph === 2 && !this.G.pl.tun });
  }
  binden() {
    const S = this, G = this.G, zx = this.x + KRUPPE + .75, zz = this.zk + .06; new Tun(G, function* (T) {
      yield* T.geh(zx, zz, { ry: -PI / 2, max: 3 }); const p = T.p, F = n => () => S.kalb.klaue(n).add(V(.02, .05, 0)); T.blick = () => S.kalb.klaue('L'); T.beuge(.42, .55, 4); yield* T.warte(.4); for (const n of ['L', 'R']) { T.hand('r', F(n), 3); T.hand('l', () => F(n)().add(V(.06, -.05, .04)), 3); yield* T.warte(.75); G.A.play('cloth', { v: .35, rate: 1.3 }); yield* T.warte(.45); S.binde = (S.binde || 0) + 1; }
      T.dinge.push(() => S.seile(T.griff('r').add(V(0, .02, 0)))); T.beuge(0, .1, 3); T.hand('r', () => bei(p, .05, 1, .4), 2.5); T.hand('l', () => bei(p, -.05, 1, .5), 2.5); yield* T.geh(zx + .85, S.zk, { ry: -PI / 2, max: 2 }); yield* T.warte(.2);
    }, { sicht: 1, film: 1, dann: ok => { if (!ok || S.aus) { S.seilweg(); return; } S.ziehen(); } });
  }
  ziehen() { this.ph = 3; const x = this.x + KRUPPE + 2.05; new Ziehen({ S: this, n: this.weg, steh: { x, z: this.zk, y: this.y, ry: -PI / 2 }, ende: ok => { if (this.G.beob) return; if (!ok) { this.seilweg(); this.ph = 2; return; } this.liegt(); } }); }
  // ---------- Es atmet nicht
  liegt() {
    const G = this.G; this.ph = 4; this.seilweg(); schnitt(G, this.kalbS, null); this.not.haltung = 'crouch'; G.musik = null; this.at = 0; this.wisch = this.nies = this.reib = 0; this.kopfort = () => this.kalb.knochen('Head'); G.ui.bark(this.not, 'Es atmet nicht. Es atmet nicht!'); this.at0 = this.t;
    const E = (l, f, o) => { const e = { get x() { return this_.kopfort().x + (o.dx || 0); }, get z() { return this_.zk + (o.dz || 0); }, y: this.y, r: 2.4, label: l, f, hoch: .3, ...o }, this_ = this; this.exs.push(e); G.extra.push(e); return e; };
    E('Das Maul auswischen', () => { this.wisch = 1; G.A.play('cloth', { v: .4, rate: .8 }); G.ui.bark(this.not, 'Die Nase. Mit einem Halm in die Nase!'); }, { griff: 'wischen', dz: .1, wenn: () => this.ph === 4 && !this.wisch }); E('Mit einem Strohhalm in der Nase kitzeln', () => this.kitzeln(), { griff: null, dz: .12, pr: 1, wenn: () => this.ph === 4 && !this.nies && !G.pl.tun }); E('Mit Stroh abreiben', () => { if (!this.nies) { this.reib0 = 1; G.ui.bark(this.not, this.wisch ? 'Es muss erst atmen!' : 'Das Maul! Erst das Maul!'); return; } this.reib++; G.A.play('grass', { v: .5 }); if (this.reib === 1) { nass(this.kalbS, FELL, .5); G.ui.bark(this.not, 'Fester. Sie leckt auch nicht zart.'); } else { nass(this.kalbS, FELL, .15); this.steht(); } }, { griff: 'wuehlen', dx: -.55, dz: .15, wenn: () => this.ph === 4 });
  }
  kitzeln() {
    const S = this, G = this.G, k = this.kopfort(); new Tun(G, function* (T) {
      const p = T.p; yield* T.geh(k.x + .12, S.zk + .72, { ry: PI, max: 2.5 }); const h = new THREE.Mesh(new THREE.CylinderGeometry(.0016, .0022, .2, 5), new THREE.MeshStandardMaterial({ color: 0xd8bc74, roughness: 1 })); G.E.scene.add(h); T.aus = () => h.removeFromParent(); T.beuge(.5, .62, 4); T.blick = () => S.kopfort(); T.hand('l', () => bei(p, -.2, .42, .4), 3); let w = 0; const N = () => S.kopfort().add(V(.14, .0, .05)); T.hand('r', () => N().add(V(.1, .1, .12 + .02 * sin(w))), 3); T.dinge.push(() => { const g = T.griff('r'), n = N(); h.position.copy(g).lerp(n, .5); h.quaternion.setFromUnitVectors(V(0, 1, 0), n.sub(g).normalize()); }); yield* T.warte(.7);
      for (let i = 0; i < 2; i++) { let t = 0; while (t < .9) { const dt = yield; t += dt; w += dt * 13; } if (!S.wisch) { G.ui.bark(S.not, 'Es hat das Maul voll. Wischt es aus!'); return; } if (!i) S.kalb.kopfS = .12; }
      S.nies = 1; S.kalb.kopf = .7; S.kalb.kopfS = .15; S.kalb.halsS = .1; S.kalb.atem = 2.2; G.A.play('nies', { v: .9 }); const n = N(); for (let i = 0; i < 12; i++) G.E.fx.emit({ x: n.x, y: n.y, z: n.z, vx: .8 + R() * .8, vy: (R() - .2) * .7, vz: (R() - .5) * .8, g: -4, s0: .012, s1: .03, l: .5, a: .5, r: .8, gC: .85, b: .9 }); G.vib?.(20); yield* T.warte(.9);
    }, { sicht: .9, film: 1, dann: ok => { if (ok && S.nies === 1) { S.nies = 2; G.A.play('kalb', { v: .5, rate: .9 }); G.ui.note('Es niest. Dann atmet es', 'gut'); G.regie.nach(1.3, () => S.aus || G.ui.bark(S.not, 'Abreiben, damit es warm wird. Mit Stroh. Schnell!')); } } });
  }
  // ---------- Aufstehen
  steht() {
    const G = this.G, c = this.kalb, s = this.kalbS; this.ph = 4.5; G.regie.nach(.8, () => this.aus || G.ui.bark(this.not, 'Weg da jetzt. Das macht sie selbst.')); this.kuh.ls = 0; this.kuh.seit = 0; this.kuh.tempo = .9; G.A.play('muh', { v: .8, x: this.x, z: this.z0 }); G.musik = undefined; let t = 0, st = 0, n = 0; const alt = c.hoch; c.rolle = .2;
    this.ablauf({ update: dt => {
      t += dt; const k = this.ks; if (st === 0) { c.streck = max(0, c.streck - dt * .8); c.hoch = lerp(alt, 0, 1 - c.streck); c.l = c.ls = 1 - c.streck; if (t > 3.4) { st = 1; t = 0; k.r = .3; } return; }
      if (st === 1) { /* Die Mutter kommt herum und leckt */ const X = s.p.x + .2, Z = this.zk + 1.72, a = PI, d = dist2(k.p.x, k.p.z, X, Z), W = this.kw ??= [[this.x - .2, this.z0 + 1.9], [X, Z]]; const [wx, wz] = W[0]; if (d > .12 && W.length) { const q = Math.atan2(wx - k.p.x, wz - k.p.z), v = min(.75, dist2(wx, wz, k.p.x, k.p.z) * 1.5 + .15); k.ry += clamp(wrapA(q - k.ry), -dt * 1.5, dt * 1.5); if (Math.abs(wrapA(q - k.ry)) < 1.2) { k.p.x += sin(k.ry) * v * dt; k.p.z += cos(k.ry) * v * dt; } k.p.y = this.h(k.p.x, k.p.z); k.haltung = 'walk'; k.f.an.base('walk', .3, .55); if (dist2(wx, wz, k.p.x, k.p.z) < .2 && W.length > 1) W.shift(); } if (d <= .3 || t > 12) { k.haltung = 'idle'; k.f.an.base('idle', .4); k.ry += clamp(wrapA(a - k.ry), -dt * 1.4, dt * 1.4); this.kuh.halsS = -.62 - .05 * sin(this.t * 3.4); this.kuh.kopfS = -.3 + .22 * sin(this.t * 3.4); if ((this.lk = (this.lk || 0) - dt) < 0) { this.lk = 1.8; G.A.play('cloth', { v: .16, rate: .7, x: s.p.x, z: s.p.z }); } if (Math.abs(wrapA(a - k.ry)) < .1 || t > 15) { st = 2; t = 0; G.ui.bark(this.not, 'Lasst es. Es muss selbst herausfinden, wo unten ist.'); } } return; }
      this.kuh.halsS = -.5 - .05 * sin(this.t * 3.4); this.kuh.kopfS = -.25 + .2 * sin(this.t * 3.4);
      if (st === 2) { /* Dreimal versucht es aufzustehen: hinten zuerst, dann fehlt vorn etwas */ const W = [[1.6, .5], [2.2, .28], [3, 0]][n]; if (t > 1.2 && t < 1.2 + W[0]) { c.tempo = 1; c.ls = W[1]; c.rolle = .25 * sin(this.t * 7) * (1 - W[1]); } else if (t >= 1.2 + W[0]) { n++; t = 0; if (n < 3) { c.ls = 1; c.tempo = 3; G.A.play('thud', { v: .25, rate: 1.5 }); if (n === 1) G.A.play('kalb', { v: .4 }); else G.ui.bark(this.not, '(Sie lacht, und hält sich dann die Hand vor den Mund.)'); } else { st = 3; t = 0; c.ls = 0; G.A.play('kalb', { v: .7, rate: 1.05 }); G.ui.note('Es steht', 'gut'); } } return; }
      if (st === 3) { c.wackel = 1; s.f.obj.rotation.z += .03 * sin(this.t * 5) * max(0, 1 - t / 8); if (t > 2.4) { st = 4; this.ph = 5; this.not.steh('idle'); G.ui.bark(this.not, 'Kommt einmal her. Bitte.'); } }
    } });
  }
  namen() {
    const G = this.G, H = held(G.S.fl.held), D = this.D, gut = (n, t) => ({ l: n[0] === '[' ? n : `„${n}.“`, do: () => { D.name = n[0] === '[' ? H.n : n; }, to: t });
    this.sprich(this.not, {
      a: { t: '(Sie hat die Laterne abgestellt und weiß nicht, wohin mit den Händen.) Ich habe hingesehen. Am Schluss. Ich habe die ganze Zeit hingesehen, und mir ist nicht schlecht geworden.', o: [{ l: 'Eure Mutter hätte Euch gebraucht, nicht mich.', to: 'b' }, { l: 'Ihr habt alles gewusst.', to: 'b' }] },
      b: { t: 'Jedes Wort hatte ich noch im Ohr. (Sie sieht dem Kalb zu.) Es braucht einen Namen. Ich bin schlecht darin. Die da heißt Kuh.', o: [gut('Vesper', 'c'), gut('Speyer', 'c2'), gut('Laterne', 'c3'), gut(`[Den eigenen Namen nennen: ${H.n}]`, 'c4')] },
      c: { t: 'Vesper. Da hat es angefangen. Ja. (Zum Kalb:) Du bist zu spät, Vesper.', o: [{ l: '[Zum Kalb nicken]', dann: () => this.schluss() }] }, c2: { t: 'Weil er dort ist und nicht hier? (Sie lacht zum ersten Mal ganz.) Das erzähle ich ihm. Das erzähle ich ihm sehr langsam.', o: [{ l: '[Mitlachen]', dann: () => this.schluss() }] }, c3: { t: '(Sie wischt sich über das Gesicht und macht es nur schmutziger.) Das ist kein Name für eine Kuh. Laterne. Gut.', o: [{ l: '[Nicken]', dann: () => this.schluss() }] }, c4: { t: `${H.n}? Das ist ein Mädchen. (Sie überlegt.) Ihr könnt das Kalb nicht fragen, und ich frage es nicht. ${H.n}.`, o: [{ l: '[Dem Kalb die Hand hinhalten]', dann: () => this.schluss() }] }
    }, 'a');
  }
  schluss() {
    const G = this.G, D = this.D; G.xp(120); G.give('kaese', 2); G.kn?.ueben?.('heilkunde', 30, 'kalb', 60); this.ph = 6; this.fertig(`Es hat zuerst geniest und dann geatmet. Beim dritten Versuch stand es. Es heißt ${D.name}. ${D.grob > 2 ? 'Notburga sagt, sie zieht beim nächsten Mal selbst.' : 'Notburga sagt, beim nächsten Mal hält jemand anders die Laterne.'}`); G.regie.nach(2.4, () => this.aus || G.ui.bark(this.not, 'Nehmt den Käse. Und kommt am Tag vorbei, dann seht Ihr, wen Ihr gezogen habt.'));
    this.ph = 0; this.zu = 1;
  }
  // ---------- Danach: das Kalb wächst, und es kennt einen
  nachher() {
    const G = this.G, D = this.D, tg = this.tage(), t = G.E.sky.time; const [cx, cz] = [-12, 128]; const k = this.ks = this.stat('cow', cx, cz, 1, { n: 'Kuh' }); this.kuh = new Rind(k); const c = this.kalbS = kalbForm(this.stat('cow', cx + 1.4, cz + .6, 1, { tint: FELL, n: D.name }), min(.62, .42 + tg * .012)); this.kalb = new Rind(c); nass(c, FELL, 0); if (nachts(t)) { this.kuh.sofort(1); this.kalb.sofort(1); this.kuh.halsS = 0; } this.wt = 2; this.ct = 1;
    if (t > 6 && t < 19.5) { const n = this.not = this.stat(NOT, -7.4, 125.2, -1, { n: 'Notburga', an: 'idle', D: { r: 'vom Hof am Bach' } }); this.rede(n, 'Mit Notburga reden', () => this.sprich(n, this.tagrede(tg))); }
    this.rede(c, `${D.name} hinter den Ohren kraulen`, () => this.kraulen(), { r: 1.7, griff: null, wenn: () => !G.pl.mount && !G.pl.tun && !G.pl.combat });
  }
  tagrede(tg) {
    const G = this.G, D = this.D, n = D.name, m = D.milch !== G.E.sky.day, w = { l: 'Lebt wohl.' }, K = { l: 'Habt Ihr etwas Milch übrig?', if: () => m, to: 'milch' }; const L = tg < 2 ? `Ich war heute siebenmal draußen, um zu sehen, ob ${n} noch steht. Es steht. Es steht sogar auf meinem Fuß.` : tg < 6 ? `Gestern kam der Nachbar vom Grubenhof. Seine Kuh kalbt im Herbst, und er hat gefragt, ob ich komme. Mich! Ich habe gesagt, ich bringe die Laterne mit.` : tg < 14 ? 'Mein Mann ist zurück aus Speyer. Er hat gefragt, was es Neues gibt. Ich habe gesagt, nichts, und bin melken gegangen. Er steht seit einer Stunde am Zaun und zählt die Kühe.' : `${n} hat gelernt, das Gatter aufzumachen. Von wem, weiß ich nicht. Sie sieht dabei aus wie meine Mutter.`;
    return { a: { t: L, o: [{ l: 'Kennt es mich noch?', to: 'k' }, K, w] }, k: { t: 'Riecht es Euch? Ihr habt ihm als Erster ins Gesicht gefasst. So etwas vergisst man doch nicht. (Sie überlegt.) Ich hoffe, es hält mich nicht für die Laterne.', o: [K, w] }, milch: { t: 'Für Euch immer. Es ist die gute, die von oben. Das meiste trinkt sie selbst, seht sie Euch an.', o: [{ l: 'Danke, Notburga.', do: () => { D.milch = G.E.sky.day; G.give('kaese', 1); } }] } };
  }
  kraulen() { const D = this.D; streicheln(this, this.kalbS, this.kalb, () => { this.G.A.play('kalb', { v: .4, rate: .95 }); D.k = (D.k || 0) + 1; if (D.k === 1) this.G.ui.note(`${D.name} leckt Euch das Salz von den Fingern`, 'gut'); }); }
  weide(dt) {
    const G = this.G, k = this.ks, c = this.kalbS, p = G.pl.p, t = G.E.sky.time, nacht = nachts(t), d = dist2(p.x, p.z, c.p.x, c.p.z), im = (x, z) => [clamp(x, -18.4, -5.6), clamp(z, 123.6, 132.4)]; if (nacht && this.not && !this.ab) { this.ab = 1; G.ui.bark(this.not, 'Zeit für mich. Gute Nacht, ihr zwei.'); this.not.geh(-3, 121, 1.3, q => { q.weg(); this.not = null; }); } this.kuh.ls = nacht || this.ruh > 0 ? 1 : 0; this.kalb.ls = nacht && d > 7 ? 1 : 0; if (nacht || this.halt) { k.ziel = null; if (this.halt) c.ziel = null; return; } this.ruh = (this.ruh || 0) - dt;
    if ((this.wt -= dt) < 0) { this.wt = 7 + R() * 9; if (R() < .16 && this.ruh < -40) this.ruh = 30 + R() * 30; else if (this.ruh < 0) { const [x, z] = im(k.p.x + (R() - .5) * 9, k.p.z + (R() - .5) * 7); k.geh(x, z, .8); } this.kuh.halsS = k.ziel || this.ruh > 0 ? 0 : -.75; if (R() < .3) G.A.play('muh', { v: .35, rate: .95, x: k.p.x, z: k.p.z, weit: 1.6 }); }
    if ((this.ct -= dt) < 0) { /* Wer es gezogen hat, zu dem kommt es */ if (d < 9 && d > 1.5 && !G.pl.mount && G.pl.speed < 3) { this.ct = .8; const a = Math.atan2(c.p.x - p.x, c.p.z - p.z), [x, z] = im(p.x + sin(a) * 1.1, p.z + cos(a) * 1.1); c.geh(x, z, d > 4 ? 3.2 : 1.2); if (!this.gr) { this.gr = 1; G.A.play('kalb', { v: .7, x: c.p.x, z: c.p.z }); } } else if (d <= 1.6) { this.ct = 1; c.ry += clamp(wrapA(Math.atan2(p.x - c.p.x, p.z - c.p.z) - c.ry), -.6, .6); } else { this.ct = 1.4 + R() * 2.4; const wild = R() < .3, [x, z] = im(k.p.x + (R() - .5) * (wild ? 9 : 3.4), k.p.z + (R() - .5) * (wild ? 8 : 3.4)); c.geh(x, z, wild ? 3.6 : 1); this.gr = 0; } }
  }
  /** Wer die Geburt verlässt, findet am nächsten Tag nur noch die Laterne */
  leerer() { const t = this.G.E.sky.time; const k = this.ks = this.stat('cow', -12, 128, 1, { n: 'Kuh' }); this.kuh = new Rind(k); this.wt = 2; if (t > 6 && t < 19.5) { const n = this.not = this.stat(NOT, this.x + 1, 125, -2, { n: 'Notburga', an: 'fold', D: { r: 'vom Hof am Bach' } }); this.rede(n, 'Mit der Frau reden', () => this.sprich(n, { a: { t: 'Ihr wart doch da. (Sie sagt es ohne Vorwurf, und das ist schlimmer.) Ich habe gerufen. Ich habe gedacht, Ihr holt jemanden.', o: [{ l: 'Es tut mir leid.', to: 'b' }, { l: '[Gehen]' }] }, b: { t: 'Die Kuh lebt. (Sie sieht zum Strick am Zaun hinüber.) Das nächste Mal ziehe ich selbst.', o: [{ l: '[Gehen]' }] } })); } }
  takt(dt) {
    const G = this.G, d = this.d(this.x, this.z0); if (this.st) { if (this.st === 'fertig') this.weide(dt); else if ((this.wt -= dt) < 0) { this.wt = 9 + R() * 9; this.ks.geh(clamp(this.ks.p.x + (R() - .5) * 8, -18, -6), clamp(this.ks.p.z + (R() - .5) * 6, 124, 132), .8); } return; }
    if (this.D.st) { this.weideweg = 1; if (d > 60) this.aus = 1; return; }
    if (this.li) this.li.int = 15 + sin(this.t * 9) * .7 + sin(this.t * 23) * .5; if (this.ph === 0 && (this.lt -= dt) < 0) { this.lt = 7 + R() * 4; G.A.play('wehe', { v: 1, rate: .92 + R() * .1, x: this.x, z: this.z0, weit: 2.6 }); this.kuh.press = 1; G.regie.nach(1.6, () => { if (this.ph === 0) this.kuh.press = 0; }); if (d < 55 && !this.hin) { this.hin = 1; G.ui.note('Auf der Weide stöhnt ein Tier', ''); } if (d < 13 && !this.zu) G.ui.bark(this.not, ['Ist da wer? Habt Ihr Hände?', 'So helft doch!', 'Ruhig. Ruhig. Wir haben ja mich.'][R() * 3 | 0]); }
    if (this.ph >= 1 && this.ph < 4.5 && d > 45) { this.D.st = 'tot'; this.D.tag = G.E.sky.day; this.aus = 1; G.ui.note('Hinter Euch wird es still', 'schlecht'); return; }
    if (this.ph === 4 && !this.nies && this.t - this.at0 > 42) { /* Niemand hilft: dann hilft sie selbst */ this.nies = 2; this.wisch = 1; this.kalb.kopf = .7; this.kalb.atem = 2.2; this.D.selbst = 1; G.A.play('nies', { v: .9 }); G.ui.bark(this.not, 'Sie kniet sich hin und bläst ihm in die Nase. Es niest.'); }
  }
  fort() { for (const c of this.alt || []) c.weg = 0; this.seilweg(); if (this.G.beob?.o?.S === this) this.G.beob.ende(); this.G.musik = this.G.musik === null ? undefined : this.G.musik; if (this.kalbS?.f && !this.D.st) schnitt(this.G, this.kalbS, null); super.fort(); this.aus = 1; }
}
void cos;
