// Regie: Filmszenen mit Kamerafahrt und Untertiteln, zeitgesteuerte Abläufe, bewegliche Feuer
import * as THREE from 'three';
import { clamp, dist2, lerp } from './util.js'; import { PLACES, BRIDGE } from './layout.js';
import { Statist, Helfer } from './gefaehrten.js';
const V3 = THREE.Vector3, $ = s => document.querySelector(s), sanft = k => k * k * (3 - 2 * k);
export class Regie {
  constructor(G) { this.G = G; this.S = null; this.T = []; this.A = []; this.aus = false; this.a = new V3(); this.b = new V3(); G.statisten = []; G.helfer = []; G.extra = []; $('#kino button').onclick = e => { e.stopPropagation(); this.weiter(); }; $('#kino').onpointerup = e => { if (!e.target.closest('button')) this.tippen(); }; Regie.jetzt = this; this.auto = 0; }
  h(x, z, y = 0) { return this.G.E.terrain.height(x, z) + y; }
  /** Punkt über dem Gelände */
  o(x, z, y = 1.6) { return new V3(x, this.h(x, z) + y, z); }
  // ---------- Abläufe
  nach(t, f) { this.T.push({ t, f }); }
  /** Laufender Ablauf mit update(dt) → true, sobald beendet; abbruch() räumt auf */
  neu(a) { this.A.push(a); return a; }
  leer() { this.T.length = 0; for (const a of this.A) a.abbruch?.(); this.A.length = 0; if (this.S) this.schluss(true); const G = this.G; for (const s of [...G.statisten]) s.weg(); for (const h of [...G.helfer]) if (!h.bleibt0) h.weggehen(); G.extra.length = 0; G.musik = undefined; for (const p of G.people) if (p.szene) { p.szene = 0; p.hidden = false; } }
  update(dt) {
    if (!this.wartet) for (let i = this.T.length - 1; i >= 0; i--) if ((this.T[i].t -= dt) <= 0) { const f = this.T[i].f; this.T.splice(i, 1); f(); }
    for (const a of [...this.A]) if (a.update?.(dt)) this.A.splice(this.A.indexOf(a), 1);
  }
  // ---------- Szenen
  /** L: Einstellungen { d, v:[von, bis], a:[Blick von, bis], fov, wer, t, los, dabei, auf, zu, wackel, m }; musik: Stück für die ganze Szene, m wechselt es ab einer Einstellung.
      Einstellungen mit Text bleiben stehen, bis der Spieler tippt; Einstellungen ohne Text laufen von selbst weiter */
  szene(L, ende, musik) {
    if (this.aus) { for (const s of L) s.los?.(true); ende?.(); return; } const G = this.G; if (this.S) this.schluss(); if (this.auto !== 1) this.auto = G.ui.app.cfg.filmauto ? 2 : 0; G.ui.closeDialog(); G.talkTo = null; if (G.pl.zielt) G.pl.zielt = 0; this.S = { L, i: -1, t: 0, ende, fr: G.peace, el: 0, m: musik, m0: G.musik }; G.peace = true; G.token.clear(); G.I.reset(); G.I.enabled = false; G.pl.speed = 0; document.body.classList.add('kino'); $('#kino').hidden = false; this.schwarz(L[0].auf ? 1 : 0); this.naechste();
  }
  schwarz(v) { $('#kinos').style.opacity = v; }
  /** Der Text steht und wartet auf einen Fingertipp; Zeitgeber und Geschichtsuhr ruhen solange */
  get wartet() { return !!this.S?.halt; }
  /** Musik der laufenden Szene; hat die Szene selbst ein Stück gesetzt, gilt dieses */
  get musik() { const S = this.S, M = this.G.musik; return !S || !S.m || typeof M === 'string' && M !== S.m0 ? M : S.m; }
  /** Fingertipp: weiter zur nächsten Einstellung. Ist noch etwas in Bewegung, läuft es zügig zu Ende, damit nichts springt */
  tippen() { const S = this.S, s = S?.L[S.i]; if (!s || S.tipp || S.t < .35 || !s.t) return; S.tipp = 1; S.halt = 0; const los = this.T.length || this.G.statisten.some(q => q.ziel); S.bis = Math.max(S.t + (s.zu ? .8 : 0), los ? s.d : 0); this.G.A.play('page', { v: .16, vary: .1 }); $('#kino').classList.remove('bereit'); $('#kinot').classList.add('weg'); }
  /** Dauer der Einstellung: fest, von selbst nach Lesezeit oder offen bis zum Fingertipp */
  dauer(s) { const S = this.S; if (!s.t || this.auto === 1) return s.d; if (S.tipp) return S.bis; return this.auto ? Math.max(s.d, 1.8 + s.t.length * .068) : Infinity; }
  naechste() { const S = this.S; S.i++; S.t = 0; S.tipp = S.halt = 0; $('#kino').classList.remove('bereit'); const s = S.L[S.i]; if (!s) return this.schluss(); if (s.m !== undefined) S.m = s.m; s.los?.(false); if (this.S !== S) return; if (s.t) { this.G.ui.merke(s.wer, s.t); this.G.geb?.film(s); } const e = $('#kinot'); e.innerHTML = ''; if (s.wer) { const b = document.createElement('b'); b.textContent = s.wer; e.append(b); } if (s.t) e.append(document.createTextNode(s.t)); e.className = s.titel ? 'titel' : ''; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; }
  /** Überspringen: die ganze Szene */
  weiter() { const S = this.S; if (!S || S.el < .4) return; for (let i = S.i + 1; i < S.L.length; i++) S.L[i].los?.(true); this.schluss(); }
  schluss(hart) { const S = this.S, G = this.G; if (!S) return; this.S = null; G.peace = S.fr; document.body.classList.remove('kino'); $('#kino').hidden = true; $('#kino').classList.remove('bereit'); this.schwarz(0); G.blick = null; G.E.fuell = null; G.I.reset(); G.I.enabled = !G.paused; G.pl.cam.init = 0; G.pl.cam.blend = 1; G.E.cam.fov = 58; if (!hart) S.ende?.(); }
  kamera(dt) {
    const S = this.S; if (!S) return false; const G = this.G, cam = G.E.cam; S.t += dt; S.el += dt; let s = S.L[S.i]; if (S.t >= this.dauer(s)) { this.naechste(); if (!this.S) return false; s = this.S.L[this.S.i]; } { const N = this.S, offen = s.t && !this.auto; if (offen && !N.tipp && N.t > .9) $('#kino').classList.add('bereit'); N.halt = offen && !N.tipp && N.t >= s.d ? 1 : 0; } /* mit Text fährt die Kamera in längerer Zeit denselben Weg */ const k = clamp(this.S.t / s.d), kc = s.t && this.auto !== 1 ? clamp(this.S.t / (s.d * 1.6)) : k, q = s.linear ? kc : sanft(kc); const P = u => typeof u === 'function' ? u(k) : u;
    s.dabei?.(dt, k); G.E.fuell = s.licht ? (typeof s.licht === 'function' ? s.licht() : s.licht) : null; if (this.S !== S) return !!this.S; const [v0, v1 = v0] = s.v, [a0, a1 = a0] = s.a; this.a.lerpVectors(P(v0), P(v1), q); this.b.lerpVectors(P(a0), P(a1), q); if (!s.frei && this.a.y > -20) { this.a.y = Math.max(this.a.y, G.E.terrain.height(this.a.x, this.a.z) + .35); } const w = (s.wackel ?? .005) * (1 + (G.pl.cam.sh || 0) * 9), t = S.el; G.pl.cam.sh = Math.max(0, (G.pl.cam.sh || 0) - dt * 1.1); this.a.x += Math.sin(t * 1.1) * w + Math.sin(t * 31) * (G.pl.cam.sh || 0) * .06; this.a.y += Math.sin(t * 1.7 + 1) * w + Math.sin(t * 37) * (G.pl.cam.sh || 0) * .06; cam.position.copy(this.a); cam.lookAt(this.b); const f = s.fov || 46, fv = Array.isArray(f) ? lerp(f[0], f[1], q) : f; if (Math.abs(cam.fov - fv) > .01) { cam.fov = fv; cam.updateProjectionMatrix(); }
    if (s.auf && this.S.t < 1.2) this.schwarz(s.schwarz ? 1 : 1 - this.S.t / 1.2); else if (s.zu && this.dauer(s) - this.S.t < .8) this.schwarz(1 - (this.dauer(s) - this.S.t) / .8); else this.schwarz(s.schwarz ? 1 : 0); G.blick = cam.position; return true;
  }
  // ---------- Bewegliche Feuer als Lichtquellen der Welt
  feuer(x, y, z, o = {}) { const l = { x, y, z, flame: 1, int: 26, range: 15, night: false, fire: true, dyn: 1, ...o }; this.G.E.world.lamps.push(l); return l; }
  loesch(l) { const W = this.G.E.world.lamps, i = W.indexOf(l); if (i >= 0) W.splice(i, 1); }
  statist(spec, x, z, ry, o) { return new Statist(this.G, spec, x, z, ry, o); }
  helfer(spec, x, z, o) { return new Helfer(this.G, spec, x, z, o); }
  /** Tageszeit setzen, ohne den Tag zurückzudrehen */
  uhr(t, wetter) { const k = this.G.E.sky; if (t < k.time - .01) k.day++; k.time = t; if (wetter) { k.wolkSoll = undefined; /* sonst löst die Bewölkung einer früheren Szene das neue Wetter wieder auf */ k.setWeather(wetter); k.cloud = { klar: .28, wolkig: .68, regen: .97 }[wetter]; k.rain = wetter === 'regen' ? 1 : 0; this.G.E.U.uWet.value = k.rain; k.nextW = 260; } k.envAt = -99; }
  // ---------- Vorspann
  vorspann(ende, nacht) {
    const G = this.G, A = G.A, X = -142, Z = 33.4, B = PLACES.burg, o = (x, z, y) => this.o(x, z, y), u = (x, z, y) => this.o(X + x, Z + z, y); let L = [], tr = [], lampe; const st0 = G.E.sky.time; G.pl.f.g.visible = false; const raus = () => { for (const s of L) s.weg(); L = []; for (const q of tr) this.loesch(q); tr = []; G.pl.f.g.visible = true; G.musik = undefined; };
    const auf = skip => { if (skip) return; this.uhr(22.6, 'wolkig'); G.musik = null; const R = { outfit: 'ranger', tex: 'b', hood: 1, weapon: 'schwert' }; const kauf = this.kf = this.statist({ outfit: 'habit', robe: '#5a3a16', gugel: '#2c2013', belt: '#1a1008', hair: 'hairparted', beard: 1, weapon: null }, X + 9, Z + 1.4, -1.7, { n: 'Fuhrmann' }); L.push(kauf); lampe = this.feuer(X + 9, this.h(X + 9, Z) + 1.2, Z + 1.4, { flame: .13, int: 15, range: 12, fire: false }); tr.push(lampe); for (const [x, z, s] of [[-12, -1.6, { ...R, weapon: 'axt' }], [-14, 1.8, R], [-13.5, -4, R]]) L.push(this.statist(s, X + x, Z + z, 1.4)); L.push(this.statist({ outfit: 'guard', tex: 'c', mail: 1, surcoat: '#2b0d0c', pauldron: 1, helmet: 'topf', cloak: '#170b0a', weapon: 'kolben', shield: null, scale: 1.06 }, X - 17.5, Z - .6, 1.45, { n: 'Kunz' })); L.push(this.statist('horse', X + 11, Z + 2.6, -1.7, { tint: 0x8a6a4a })); };
    const fackel = p => { const l = this.feuer(p.p.x, p.p.y + 1.7, p.p.z, { flame: .3, int: 15, range: 12, fire: false }); l.an = p; tr.push(l); }, mit = () => { for (const l of tr) { const p = l === lampe ? this.kf : l.an; if (!p) continue; l.x = p.p.x + Math.cos(p.ry) * -.45 + Math.sin(p.ry) * (l === lampe ? .3 : 0); l.z = p.p.z + Math.sin(p.ry) * .45 + Math.cos(p.ry) * (l === lampe ? .3 : 0); l.y = p.p.y + (l === lampe ? .85 : 1.75); for (const q of G.E.pool) if (q.src === l) q.l.position.set(l.x, l.y, l.z); } };
    this.szene([
      { d: 3.4, auf: 1, schwarz: 1, titel: 1, t: 'Grafschaft Falkenstein, im Mai des Jahres 1184', v: [o(B.x + 40, B.z + 62, 12)], a: [o(B.x, B.z, 12)], los: s => { auf(s); if (!s) A.play('glocke', { v: .7, vary: 0 }); } },
      { d: 7, auf: 1, v: [o(B.x + 44, B.z + 66, 12), o(B.x + 20, B.z + 54, 9)], a: [o(B.x, B.z, 12), o(B.x - 2, B.z, 15)], fov: [52, 44], t: 'Dreimal in einem Monat verschwand ein Fuhrwerk auf der Handelsstraße. Dreimal trugen die Räuber einen Geleitbrief mit dem Siegel des Grafen.', los: s => { if (!s) { A.play('streicher', { v: .8, vary: 0 }); for (const t of [1.6, 4.4]) this.nach(t, () => { G.E.sky.flash = 1; A.play('thunder', { v: .8 }); }); } } },
      { d: 5, v: [u(12.5, 5.4, 1.35), u(10.4, 5, 1.45)], a: [u(7.6, 1.2, 1.35), u(3.6, .6, 1.35)], fov: 42, wer: 'Fuhrmann', t: 'Ruhig, ganz ruhig. Da vorn brennt Licht. Das ist nur eine Wache des Grafen.', los: s => { if (s) return; this.uhr(22.6, 'regen'); this.kf.geh(X + 4.4, Z + .4, .95); L[5].geh(X + 7, Z + 1.5, .95); fackel(L[1]); fackel(L[3]); A.play('wiehern', { v: .4 }); }, dabei: mit },
      { d: 4.6, v: [u(-2.6, 2.8, 1.1), u(-2.9, 2.4, 1.25)], a: [u(-12, -1.6, 1.4), u(-9, -1.4, 1.4)], fov: [42, 34], wer: 'Räuber', t: 'Halt! Im Namen des Grafen. Wir tragen sein Siegel.', los: s => { if (s) return; L[1].geh(X - 2.2, Z - .8, 1.5); L[2].geh(X - 3.6, Z + 1.8, 1.5); L[3].geh(X - 3.4, Z - 2.8, 1.5); L[4].geh(X - 5.6, Z - .4, 1.25); A.play('stones', { v: .5 }); }, dabei: mit },
      { d: 4.6, v: [u(.4, 1.9, 1.55)], a: [u(4.4, .4, 1.5)], fov: [36, 29], wer: 'Fuhrmann', t: 'Dann … dann seid Ihr seine Männer? Gott sei Dank. Ich dachte schon, Ihr wärt Räuber.', licht: u(2.4, 2.6, 2), los: s => { if (s) return; this.kf.steh('idle'); this.kf.ry = -1.65; }, dabei: dt => { mit(); this.kf.f.mimic(dt, 1); } },
      { d: 4.4, v: [() => { const k = L[4]; return new V3(k.p.x + 2.3, k.p.y + 1.5, k.p.z - .9); }, () => { const k = L[4]; return new V3(k.p.x + 1.7, k.p.y + 1.6, k.p.z - .5); }], a: [() => { const k = L[4]; return new V3(k.p.x, k.p.y + 1.72, k.p.z); }], fov: [38, 27], wer: 'Kunz von Rabenstein', t: 'Ein Siegel, Fuhrmann, ist nur Wachs. Und Wachs … schmilzt.', licht: () => { const k = L[4]; return new V3(k.p.x + 1.9, k.p.y + 2, k.p.z - .3); }, los: s => { if (s) return; G.E.sky.flash = 1; A.play('thunder', { v: 1 }); A.play('pauke', { v: 1 }); }, dabei: mit },
      { d: 1.7, v: [u(6.6, 3.4, 1.3), u(6.2, 3.1, 1.3)], a: [u(3.4, .2, 1.3)], fov: 52, wackel: .05, los: s => { if (s) return; L[1].geh(X + 3.2, Z + .2, 4.6, q => { q.ry = 1.4; q.spiel('a3', { speed: 1.5 }); A.play('swing', { v: .9 }); }); L[5].geh(X + 40, Z + 12, 8); A.play('wiehern', { v: 1 }); A.play('draw', { v: .9 }); this.nach(1.45, () => { A.play('clash', { v: .8 }); A.play('die', { v: .8 }); G.E.sky.flash = 1; }); }, dabei: mit },
      { d: 2.6, schwarz: 1, v: [u(6, 3, 1.2)], a: [u(3, 0, 1.2)], los: s => { raus(); if (!s) { A.play('thunder', { v: .9 }); this.nach(1, () => A.play('herz', { v: 1 })); this.nach(1.9, () => A.play('herz', { v: .7 })); } } },
      { d: 5.6, auf: 1, titel: 1, t: nacht ? 'Zwei Tage später' : 'Drei Tage später', v: [o(-216, 26, 2.4), o(-213.5, 23, 2.2)], a: [o(-204, 18.6, 1.4), o(-196, 18.6, 1.5)], fov: [48, 52], los: () => { raus(); this.uhr(st0, 'klar'); G.musik = undefined; G.E.sky.flash = 0; } }
    ], () => { raus(); if (Math.abs(G.E.sky.time - st0) > 1) this.uhr(st0, 'klar'); G.E.sky.day = 1; ende?.(); }, 'm_dunkel');
  }
}
/* Tastatur: Leertaste, Eingabe oder E blättern weiter */
addEventListener('keydown', e => { if (['Space', 'Enter', 'KeyE'].includes(e.code) && Regie.jetzt?.S && !e.repeat) { e.preventDefault(); Regie.jetzt.tippen(); } });
