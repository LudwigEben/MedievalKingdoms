// Der verlorene Hammer: Wer ihn zurückbringt, darf zuschlagen. Aus einem glühenden Stab wird der Arm für die Laterne, die nachts wieder den Weg zum Schmied zeigt
import * as THREE from 'three'; import { Geschichte } from '../geschichte.js'; import { Band, Zuschlag, ideal, marke } from '../zuschlag.js'; import { laterneM } from '../laterne.js'; import { PEOPLE } from '../story.js'; import { bei, fassen } from '../tun.js'; import { clamp, smooth } from '../util.js';
const V3 = THREE.Vector3, V = (x = 0, y = 0, z = 0) => new V3(x, y, z), PI = Math.PI, { sin, cos } = Math;
export const id = 'hammer';
/** Schmiedekoordinaten → Welt */
const SX = -83, SZ = 62; export const ort = (x, z) => [SX - x, SZ - z];
const Q = G => G.gesch?.hammer, AMB = [-.5, -.8], AW = PI + .3, ESSE = [-2.2, -1.75], STEH = [-.4, -1.98], PFOSTEN = [0, 3.13], HOCH = 2.44;
const da = G => !!Q(G) && !['gestorben', 'tot'].includes(G.flag('konrad'));
export class Ablauf extends Geschichte {
  get y0() { return this.G.E.world.spots.schmied.y; }
  o(x, z, y) { const [a, b] = ort(x, z); return V(a, this.y0 + y, b); }
  get sperrt() { return !!this.film; }
  fort() { this.raeumArm(); this.film = 0; this.kn = null; this.brennt = undefined; this.ohneL = 0; super.fort(); }
  raeumArm() { if (this.arm) { this.arm.b.weg(); this.arm.g.removeFromParent(); this.arm.la.removeFromParent(); this.arm = null; } if (this.al) { this.lichtweg(this.al); this.al = null; } this.zeigt = 0; }
  /** Der Arm am Pfosten bleibt, solange das Spiel läuft; nachts brennt das Licht */
  immer(dt) {
    const G = this.G, D = G.S.g?.hammer, soll = !!D?.los && this.d(SX, SZ) < 140; if (soll !== !!this.zeigt) { this.raeumArm(); if (soll) { this.haengArm(D); this.zeigt = 1; } } if (!this.arm) return; const a = this.arm; a.la.visible = !this.ohneL; const an = this.brennt ?? (G.E.sky.night > .3); a.la.userData.fl.visible = an; a.la.userData.horn.material.emissiveIntensity = an ? 1.5 : 0; this.al.int = an ? 15 : 0; a.t = (a.t || 0) + dt; const w = .025 + .09 * clamp(G.E.sky.wind ?? .3); a.la.rotation.x = w * sin(a.t * 1.9); a.la.rotation.z = w * .5 * sin(a.t * 1.37 + 1);
  }
  haengArm(D) {
    const b = new Band(D.form || ideal()), g = new THREE.Group(), p = this.o(...PFOSTEN, HOCH); b.T.fill(0); b.bau(); g.matrixAutoUpdate = true; g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0))); g.position.copy(p); g.add(b.g); for (const [m, x] of [['vater', .055], ['konrad', .085], [D.zei || 'stern', .115]]) { const q = marke(m); q.position.set(x, b.d[b.bei(x)] + .0005, 0); q.scale.setScalar(1.15); b.g.add(q); } const pl = new THREE.Mesh(new THREE.BoxGeometry(.012, .07, .11), b.mat); pl.position.set(0, .01, 0); pl.castShadow = true; g.add(pl); this.G.E.scene.add(g); g.updateMatrixWorld(true);
    /* Die Laterne hängt in der unteren Rolle: an deren tiefstem Punkt */ const P = b.geo.attributes.position, o = P.count / 2; let t = null; for (let i = o; i < P.count; i++) { const v = V().fromBufferAttribute(P, i).applyMatrix4(b.g.matrixWorld); if (!t || v.y < t.y) t = v; } const la = laterneM(); la.position.set(t.x, t.y + .004, t.z); la.rotation.order = 'YXZ'; this.G.E.scene.add(la); this.arm = { g, b, la, haken: la.position.clone() }; this.al = this.licht(t.x, t.z - .05, t.y - .28, { abs: 1, flame: 0, int: 0, range: 12, farbe: 0xffc58a });
  }
  // ---------- 3: zuschlagen
  an3() { this.ex(...ort(...STEH), 'Den großen Hammer nehmen', () => this.zu(), { r: 1.7, wenn: () => !this.G.beob && !this.film && !this.G.pl.tun }); }
  zu() {
    const G = this.G, D = this.D, [kx, kz] = ort(-.55, .03), [ax, az] = ort(...AMB), top = this.y0 + G.E.world.bbox('Anvil_Log')[4], [x, z] = ort(...STEH), [ex, ez] = ort(...ESSE); G.talkEnd?.(); this.film = 0; if (G.E.sky.time < 6.5 || G.E.sky.time > 19) G.regie.uhr(16, 'klar');
    const k = this.kn = this.stat({ ...PEOPLE.konrad.look, weapon: undefined }, kx, kz, 0, { n: 'Konrad', D: { r: 'Schmied' } }); k.fest = null; k.steh?.('idle');
    this.sp = new Zuschlag({ S: this, k, steh: { x, z, ry: PI + .02 }, oben: top, P: [ax, az], achse: [cos(AW), 0, -sin(AW)], esse: [ex, this.y0 + 1.03, ez], steht: [[kx, kz], ort(-1.75, -.55)], ph: D.ph || 0, form: D.form, gelernt: D.gelernt, hitzen: D.hitzen, fertig: (ph, form, gel, h) => { Object.assign(D, { ph, form, gelernt: { ...gel }, hitzen: h }); G.save?.('auto', true); }, ende: (ok, form, zei, h) => { this.sp = null; this.abraeum(this.kn); this.kn = null; if (!ok) { if (form && (D.ph || 0) > 0) D.form = form; return; } Object.assign(D, { form, zei, hitzen: h }); this.abend(); } });
  }
  takt3(dt) { const b = this.G.beob; if (b?.o?.S === this) b.takt(dt); else if (this.D.ph >= 4 && !this.film && !this.G.talkP && !this.G.regie.S) this.abend(); }
  // ---------- Am Abend hängt der Arm
  abend() {
    const G = this.G, D = this.D; this.film = 1; D.zei ||= 'stern'; D.los = 1; D.tag = G.E.sky.day; this.brennt = false; this.ohneL = 1; G.regie.uhr(21.7, 'klar'); const [kx, kz] = ort(.24, 3.93), [px, pz] = ort(1.75, 4.55); const k = this.kn = this.stat({ ...PEOPLE.konrad.look, weapon: undefined }, kx, kz, 0, { n: 'Konrad', D: { r: 'Schmied' } }), L = () => this.o(PFOSTEN[0], PFOSTEN[1] + .45, 2.15); this.stell(px, pz, Math.atan2(kx - px, kz - pz)); const zp = this.o(PFOSTEN[0] + .05, PFOSTEN[1] + .02, 1.42), rp = Math.atan2(zp.x - kx, zp.z - kz); let zt = 0; k.ry = rp;
    const h = D.hitzen || 4, hebt = dt => { zt += dt; const la = this.arm?.la, P = this.arm?.haken, u = 1 - smooth(1.5, 2.3, zt); if (!la) return; const v = bei(k, .02, 1.62, .42).lerp(P, smooth(.1, 1.25, zt)); if (zt < 1.3) la.position.copy(v); else la.position.copy(P); if (u < .02) return; const r = V(1, 0, 0).multiplyScalar(cos(k.ry)).add(V(0, 0, -sin(k.ry))), m = v.clone().add(V(0, -.25, 0)); fassen(k, bei(k, .2, 1.1, .25).lerp(m.clone().addScaledVector(r, -.09), u), bei(k, -.2, 1.1, .25).lerp(m.addScaledVector(r, .09), u), 0, .02); }, pocht = dt => { const a = zt; zt += dt; if (a < 1.6 && zt >= 1.6) G.A.play('wood', { v: .75, rate: .8, x: zp.x, z: zp.z }); const u = zt < 1.25 ? .35 * smooth(.4, 1.1, zt) : zt < 1.6 ? .35 + .65 * ((zt - 1.25) / .35) ** 2 : 1 - .9 * smooth(1.8, 2.8, zt); fassen(k, bei(k, .26, 1.12 + .3 * smooth(.3, 1, zt) * (1 - smooth(2, 2.8, zt)), .2).lerp(zp, u), null, 0, .03); };
    this.K.szene([
      { d: 5.4, auf: 1, v: [this.o(-1.7, 5.2, 1.75), this.o(-1.35, 4.9, 1.8)], a: [L, L], fov: [44, 34], t: 'Am Abend sitzt der Arm im Pfosten. Die beiden Enden rollen sich auseinander wie die Hörner eines Widders.' },
      { d: 4.4, los: s => { this.ohneL = 0; zt = 0; if (s) { this.brennt = true; return; } k.fasst = hebt; this.K.nach(1.5, () => G.A.play('latch', { v: .3 })); this.K.nach(2.2, () => { this.brennt = true; G.A.play('cloth', { v: .2, rate: 1.6 }); }); }, v: [this.o(-1.6, 5.15, 1.5), this.o(-1.45, 5, 1.55)], a: [this.o(.2, 3.7, 1.85), this.o(.15, 3.65, 1.92)], fov: [46, 40], t: 'Konrad hängt die Laterne ein und zündet sie an.' },
      this.gross(k, 'Konrad', h <= 4 ? 'Vier Hitzen. Mein Vater und ich haben für den alten fünf gebraucht. (Er sieht hinauf.) Sagt es keinem. Ihm schon gar nicht.' : h <= 7 ? `${['Fünf', 'Sechs', 'Sieben'][h - 5]} Hitzen. Für den alten haben mein Vater und ich fünf gebraucht. Aber ich war auch sein Sohn.` : 'Ich habe die Hitzen nicht gezählt. (Er hat sie gezählt.) Der Arm hält.', { los: () => { k.fasst = null; k.ry = Math.atan2(px - kx, pz - kz) + .2; } }),
      { d: 5.6, v: [this.o(4.6, 15.5, 1), this.o(3.9, 13.4, 1.05)], a: [this.o(.5, 3.4, 1.75)], fov: [36, 28], t: 'Von der Straße aus sieht man es als Erstes: ein kleines gelbes Licht, wo seit dem Frühjahr keines mehr war.' },
      { d: 5, los: s => { if (!s) { zt = 0; k.ry = rp; k.fasst = pocht; } }, v: [this.o(-1.7, 5, 1.5), this.o(-1.5, 4.7, 1.5)], a: [this.o(.3, 3.75, 1.45)], fov: [44, 36], t: 'Er klopft gegen den Pfosten. Einmal, laut.' }
    ], () => { if (this.aus) return; this.abraeum(this.kn); this.kn = null; this.film = 0; this.brennt = undefined; this.ohneL = 0; const [x, z] = ort(-.9, 5.6); this.stell(x, z, 0); G.setFlag('schmiedelicht', D.zei); this.ende('Am Pfosten der Schmiede hängt wieder eine Laterne. Auf dem Arm stehen drei Zeichen nebeneinander, und eines davon ist Eures.', { titel: 'Zu zweit', xp: 140 }); });
  }
  tod() { this.film = 0; }
}
const KONRAD = ['(Er klopft einmal laut auf den Amboss, ohne aufzusehen. Ihr wisst, was das heißt.)', 'Heute Nacht war einer da, der wollte nur wissen, ob das Licht wirklich brennt. Ich habe ihm ein Hufeisen verkauft.', 'Letzte Woche drei Pferde, ein Rad und einer, der nur reden wollte. Den hat das Licht auch geholt.'];
export function einbau(PE, QU) {
  QU.hammer.st[3] = { t: 'Schlagt an Konrads Amboss zu.', m: 'schmied' };
  const P = PE.konrad, K = P.nodes, h3 = K.hammer3, S0 = P.start, H0 = K.haupt.t; P.gone = (g0 => G => !!Q(G)?.kn || !!g0?.(G))(P.gone); P.start = G => G.q('hammer') === 3 && da(G) ? 'zwei' : typeof S0 === 'function' ? S0(G) : S0;
  h3.t = '(Er wiegt ihn in der Hand, dreht ihn um und klopft damit auf den Amboss, ganz leise, als wollte er niemanden wecken.) Das ist er. Fünfzig Pfennige, wie es sich gehört, und Eisen und Kohle dazu.'; h3.o = [{ l: 'Gern.', do: G => { G.take('werkzeug'); G.gold(50); G.give('eisen', 3); G.give('kohle', 3); G.skillUp('handwerk'); G.xp(90); G.setQ('hammer', da(G) ? 3 : 99); }, to: 'zwei' }];
  Object.assign(K, {
    zwei: { t: G => (Q(G)?.D.ph ? 'Das Eisen liegt noch da, wo wir es gelassen haben.' : 'Seht Ihr den mittleren Pfosten? Da saß ein Arm aus Eisen, mit einer Laterne daran. Im Frühjahr ist er heruntergekommen, zwei Wochen nach meinem Vater. Seitdem findet nachts keiner mehr her.'), o: [{ l: 'Ihr seid Schmied. Macht einen neuen.', to: 'zwei2', if: G => !Q(G)?.D.ph }, { l: 'Ich schlage zu.', do: G => Q(G)?.zu(), end: 1 }, { l: 'Zeigt mir Eure Waren.', shop: 1 }, { l: 'Später.', end: 1 }] },
    zwei2: { t: 'Dafür braucht es zwei. Einer hält und zeigt an, der andere schlägt. Und reden kann man dabei nicht. (Er sieht den Hammer an.) Mit jedem anderen Hammer hätte ich reden müssen.', o: [{ l: 'Und woher weiß ich, wohin?', to: 'zwei3' }, { l: 'Ich schlage zu.', do: G => Q(G)?.zu(), end: 1 }] },
    zwei3: { t: 'Das hört Ihr.', o: [{ l: 'Ich schlage zu.', do: G => Q(G)?.zu(), end: 1 }, { l: 'Heute nicht.', end: 1 }] }
  });
  K.haupt.t = G => G.S.fl.schmiedelicht ? KONRAD[(G.E.sky.day + 1) % 3] : typeof H0 === 'function' ? H0(G) : H0;
}
const f = G => G.S.fl.schmiedelicht;
export const folgen = { gerede: [['dorf', G => f(G), ['Beim Konrad brennt nachts wieder ein Licht. Meine Kuh hat davon auch nichts, aber es ist schön.', 'Drei Zeichen stehen auf dem Arm an der Schmiede. Zwei kenne ich.']], ['dorf', G => f(G) && G.E.sky.night > .3, ['Geht dem Licht nach, dann kommt Ihr zum Schmied. Das galt schon bei meinem Großvater.']]] };
