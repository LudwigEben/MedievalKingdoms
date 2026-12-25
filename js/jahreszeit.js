// Jahreszeiten nach dem Ende der Haupthandlung: den Winter abwarten, bis zum Frühjahr schlafen
import * as THREE from 'three'; import { SCHNEE } from './winter.js'; import { PLACES } from './layout.js'; import { smooth } from './util.js';
const V3 = THREE.Vector3, R = Math.random, A = PLACES.auenhof, D = PLACES.dorf, B = PLACES.burcheldon;
export class Jahreszeit {
  constructor(G) { this.G = G; }
  /** Erst nach einem der beiden Enden, nie mitten in einer Geschichte, die den Ort festhält */
  get moeglich() { const G = this.G, F = G.S.fl, l = G.q('loeffel'); return !!F.ausgang && F.lucia !== 1 && F.prolog !== 1 && !G.regie.aus && !G.gesch.sperrt && !(l > 0 && l < 99); }
  /** Fragt am Bett; wahr: gewöhnliche Nacht */
  frage() {
    const G = this.G; if (!this.moeglich) return Promise.resolve(true); const w = G.S.winter; return new Promise(ja => {
      const s = { p: G.pl.p, headY: 1.5, n: 'Das Bett', D: { r: '' } }; G.talkTo = s; G.I.reset(); G.I.enabled = false; G.pl.speed = 0; G.talkT = 4; const zu = v => { G.talkEnd(); if (v) return ja(true); this.wechsel(!w).then(() => ja(false)); };
      G.ui.dialog({ n: s.n, D: s.D }, w ? 'Draußen ist alles still. Der Schnee liegt bis an die Fensterbank.' : 'Der Weg war lang. Man könnte einfach liegen bleiben, bis draußen etwas anderes ist.', [{ l: 'Bis zum Morgen schlafen.', v: 1 }, { l: w ? '[Bis zum Frühjahr schlafen]' : '[Den Winter abwarten]', v: 0 }], o => zu(o.v));
    });
  }
  /** Laub, das der Wind vor der Kamera vorbeitreibt */
  laub(n) { const c = this.G.E.cam.position, d = this.G.E.dir, f = this.G.E.fx; for (let i = 0; i < n; i++) { const w = 3 + R() * 9, r = R() < .5; f.emit({ x: c.x + d.x * w + (R() - .5) * 9 - 3, y: c.y + d.y * w + R() * 4 - .5, z: c.z + d.z * w + (R() - .5) * 9, vx: 2.6 + R() * 2, vy: -.7 - R(), vz: .5 + R(), s0: .045 + R() * .04, s1: .04, l: 2.2, a: .95, r: r ? .62 : .5, gC: r ? .3 : .34, b: .06, drag: .1 }); } }
  /** Zeitraffer: v Stunden je Sekunde */
  raffer(dt, v) { const k = this.G.E.sky; k.time += Math.min(.095, dt * v); if (k.time >= 24) { k.time -= 24; k.day++; } }
  async wechsel(an) {
    const G = this.G, k = G.E.sky, S = G.S; G.paused = true; await G.ui.fade(1); await new Promise(fertig => {
      const o = (a, b, c) => G.regie.o(a, b, c), wetter = (c, s) => { k.setWeather('klar'); k.wolkSoll = c; k.schneeSoll = s; k.cloud = c; k.nextW = 1e9; k.rain = 0; k.envAt = -99; }, schnee = m => { if (!G.winter.an) G.winter.setze(1, 0); SCHNEE.x = m; }, gruen = () => { if (G.winter.an) G.winter.setze(0); };
      G.paused = false; G.pl.f.g.visible = false; G.ui.fade(0); let gz = 0;
      const herbst = [
        { d: 7.5, auf: 1, titel: 1, t: 'Das Jahr geht weiter', v: [o(A.x + 34, A.z - 44, 7), o(A.x + 26, A.z - 34, 4.6)], a: [o(A.x - 4, A.z, 3)], fov: [48, 42], los: s => { if (!s) { k.time = 16.2; wetter(.5); G.musik = 'm_harvest'; G.A.play('wind', { v: .5 }); } }, dabei: (dt, q) => { this.raffer(dt, .42); G.E.veg.herbst(smooth(0, .6, q)); this.laub(q > .3 ? 3 : 1); } },
        { d: 11, v: [o(D.x - 28, D.z - 34, 14.6), o(D.x - 19, D.z - 38.5, 17)], a: [o(D.x + 6, D.z + 8, 3), o(D.x + 9, D.z + 9, 3.6)], fov: [52, 47], t: 'Im November fällt der erste Schnee. Alle sagen, der bleibt nicht liegen. Er bleibt liegen.', los: s => { G.E.veg.herbst(0); if (!s) { schnee(0); k.time = 9; wetter(.8, 1); k.schnee = 1; G.A.play('wind', { v: .7 }); } }, dabei: (dt, q) => { this.raffer(dt, 5); k.wolkSoll = .62 + .25 * Math.sin(q * 19); SCHNEE.x = smooth(.06, .92, q); k.schnee = 1 - smooth(.8, 1, q) * .7; } },
        { d: 8.5, v: [o(B.x - 74, B.z + 88, 16), o(B.x - 92, B.z + 76, 21)], a: [o(B.x, B.z, 9)], fov: [44, 38], t: S.fl.acht ? 'Vom Advent bis nach Dreikönig ruht jede Fehde. So steht es im Gottesfrieden, und diesmal haben es alle gelesen. Auch die Acht macht Pause.' : 'Vom Advent bis nach Dreikönig ruht jede Fehde. So steht es im Gottesfrieden. Man hört es: Es ist nichts zu hören.', zu: 1, los: s => { if (!s) { schnee(1); k.time = 8.35; wetter(.42, .12); G.A.play('glocke', { v: .3 }); } }, dabei: dt => this.raffer(dt, .05) }
      ], lenz = [
        { d: 9, auf: 1, t: 'Im Februar kracht zwei Nächte lang das Eis. Dann steht überall Wasser, und keiner weiß, wohin damit.', v: [o(PLACES.schilf.x + 40, PLACES.schilf.z + 34, 9), o(PLACES.schilf.x + 30, PLACES.schilf.z + 38, 11)], a: [o(PLACES.schilf.x, PLACES.schilf.z, 1)], fov: [50, 44], los: s => { if (!s) { k.time = 9; wetter(.55, 0); G.A.play('wind', { v: .5 }); } }, dabei: (dt, q) => { this.raffer(dt, 5.2); SCHNEE.x = 1 - smooth(.02, .95, q); if ((gz -= dt) < 0) { gz = 1.6 + R() * 2; G.A.play('eissang', { v: .7, rate: .5 + R() * .5 }); } } },
        { d: 8, titel: 1, zu: 1, t: 'Und dann ist Frühling', v: [o(A.x - 30, A.z - 34, 3), o(A.x - 22, A.z - 28, 5)], a: [o(A.x, A.z + 2, 3)], fov: [48, 42], los: s => { if (!s) { gruen(); k.time = 7.4; wetter(.34); G.musik = 'm_explore'; G.A.play('birds', { v: .8 }); } }, dabei: dt => this.raffer(dt, .1) }
      ];
      G.regie.szene(an ? herbst : lenz, () => { gruen(); fertig(); });
    });
    G.paused = true; await G.ui.fade(1); if (S !== G.S) return; S.winter = an ? 1 : 0; S.jahr = (S.jahr || 0) + (an ? 0 : 1); k.day += 110; S.day = k.day; k.time = an ? 8.6 : 7.5; k.setWeather('klar'); k.cloud = .3; k.nextW = 240; k.rain = 0; k.envAt = -99; G.winter.start(); G.pl.dress(); G.pl.f.g.visible = true; for (const p of G.people) if (p._f) { p.remove(); p._f = null; } G.musik = undefined; S.hp = G.pl.maxHp; G.pl.st = G.pl.maxSt; G.refresh(); G.pl.cam.init = 0; G.paused = false; await G.ui.fade(0);
    G.ui.banner(an ? 'Winter' : 'Frühjahr', an ? 'Auf den Teichen trägt das Eis. Vom Burcheldon führt eine Schlittenbahn ins Tal.' : 'Die Wege sind wieder frei. Im nächsten Bett könnt Ihr den Winter erneut abwarten.'); if (an && !G.q('loeffel')) G.gesch.loeffel?.beginn(); await G.save('auto', true);
  }
}

