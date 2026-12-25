// Freies Rodeln im Winter: Schlitten oben am Burgtor, Wettfahrt gegen Lutz oder gegen den eigenen besten Lauf, Nachtfahrt mit Fackeln
import * as THREE from 'three'; import { Buehne } from './bausteine.js'; import { clamp, lerp, wrapA } from './util.js'; import { LAENGE, Rodeln, Schlitten, ort, schlittenbau } from './schlitten.js'; import { LOOK as BU } from './geschichten/burg.js';
const PI = Math.PI, TAKT = .2, zahl = t => t.toFixed(1).replace('.', ',');
/** Marken: Zeit in Sekunden, Name, Pfennige */
const MARKEN = [[27, 'Wasserträger', 4], [22.5, 'Küchenjunge', 8], [20, 'Falke vom Burcheldon', 20]];
/** Durchscheinender Schlitten, der den gespeicherten besten Lauf nachfährt */
class Schatten {
  constructor(G, L) { this.G = G; this.L = L; const h = { ...G.pl.f.spec, weapon: null, shield: null, bow: null, cloak: null }, S = this.S = new Schlitten(G, h, L[0], L[1], L[2]); this.m = []; S.g.traverse(o => { if (!o.isMesh) return; const f = x => { const m = Schatten.mat ??= new THREE.MeshBasicMaterial({ color: 0x9cc4ff, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); void x; return m; }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); o.castShadow = o.receiveShadow = false; }); }
  takt(t, dt) { const L = this.L, n = L.length / 3 - 1, u = clamp(t / TAKT, 0, n), i = Math.min(n - 1, Math.floor(u)), k = u - i, a = i * 3, b = a + 3, S = this.S; S.p.set(lerp(L[a], L[b], k), 0, lerp(L[a + 1], L[b + 1], k)); S.p.y = S.boden(S.p.x, S.p.z); S.ry = L[a + 2] + wrapA(L[b + 2] - L[a + 2]) * k; S.lage(dt); S.g.visible = u < n && S.p.distanceTo(this.G.pl.p) > 1.6; }
  weg() { this.S.weg(); }
}
export class Rodelhang extends Buehne {
  constructor(G) { super(G); this.id = 'rodel'; this.an = 0; }
  get offen() { const G = this.G, l = G.q('loeffel'), s = G.S; return !!s.winter && !G.gesch.sperrt && !G.regie.S && !(l > 0 && l < 99) && !(s.fl.lucia === 1); }
  get tag() { const t = this.G.E.sky.time; return t > 8.4 && t < 16.6; }
  fort() { this.lampe = null; super.fort(); }
  leer() { this.lauf?.weg(); this.lauf = null; this.geist?.weg(); this.geist = null; if (this.an) this.fort(); this.an = 0; }
  update(dt) {
    const G = this.G; if (this.lauf) { this.uhr += dt; this.fahrt(dt); for (const a of [...this.abl]) a.update?.(dt); return; } if ((this.ct = (this.ct || 0) - dt) > 0) return; this.ct = .5; const [x, z] = ort(0), [ux, uz] = ort(LAENGE - 4), nah = Math.min(this.d(x, z), this.d(ux, uz)), an = this.offen && nah < 95 ? 1 : 0;
    if (an && !this.an) this.auf(); else if (!an && this.an && (!this.offen || nah > 115)) this.leer(); if (this.an && this.L && !this.tag !== !this.L.dabei) { this.fort(); this.auf(); }
  }
  /** Schlitten am Tor und im Tal; Lutz steht nur bei Tag dabei */
  auf() {
    const G = this.G, T = G.E.terrain; this.an = 1; for (const [s, q, d, t] of [[-0, 3.1, .5, [.62, .47, .32]], [3, 3.5, -.35, [.5, .36, .26]]]) { const [x, z, r] = ort(s, q), g = schlittenbau(G, t); g.position.set(x, T.height(x, z), z); g.rotation.y = r + d; this.mesh(g); if (s <= 0) this.ex(x, z, 'Den Schlitten nehmen', () => this.wahl(), { r: 2.4 }); }
    const [ux, uz] = ort(LAENGE - 3, 1.6); this.ex(ux, uz, 'Den Schlitten wieder hinaufziehen', () => this.hinauf(), { r: 4 }); const lebt = !G.S.gew?.tot?.lutz && !G.lutz?.tot; this.L = { dabei: 0 }; if (this.tag && lebt) { const [x, z, r] = ort(1.6, 5), s = this.stat(BU.lutz, x, z, r - 1.9, { n: 'Lutz', D: { r: 'Küchenjunge' } }); this.L = { dabei: 1, s }; this.rede(s, 'Mit Lutz reden', () => this.wahl()); } else if (!lebt) this.L.dabei = this.tag;
  }
  best() { return this.G.S.stat.rodel; }
  wahl() {
    const G = this.G, B = this.best(), L = this.L?.s, s = L || { p: G.pl.p, headY: 1.5, n: 'Der Schlitten', D: { r: 'Vor dem Tor des Burcheldon' } }, t = L ? (B ? (B < 20 ? `${zahl(B)}. (Er zählt an den Fingern nach.) Das glaubt mir in der Küche keiner. Fahrt Ihr noch mal?` : `Eure beste ist ${zahl(B)}. Ich habe mitgezählt. Ich zähle immer mit.`) : 'Der Schnee ist gut heute. Oben fest und unten auch fest. Weich ist er nur da, wo man hinfällt.') : (B ? `Die Kufen sind frisch gewachst. Eure beste Fahrt: ${zahl(B)} Sekunden.` : 'Die Kufen sind frisch gewachst. Der Steig liegt blank bis ins Tal.');
    const los = a => ({ dann: () => G.leise(() => this.start(a)) }); this.sprich(s, { a: { t, o: [{ l: 'Um die Wette, bis ganz nach unten.', if: () => !!L, ...los('lutz') }, { l: 'Gegen meine beste Fahrt.', if: () => !!G.S.rodel, ...los('geist') }, { l: this.tag ? 'Allein fahren.' : '[In die Dunkelheit hinunter]', ...los('allein') }, { l: 'Jetzt nicht.' }] } });
  }
  hinauf() { const G = this.G; G.leise(() => { const [x, z, r] = ort(1.5, 1.6); G.pl.place(x, z, r + .8); G.pl.cam.yaw = r; G.pl.cam.init = 0; G.E.sky.time = Math.min(23.9, G.E.sky.time + .35); G.ui.note('Rauf dauert es länger', ''); }); }
  start(art) {
    const G = this.G; this.fort(); this.an = 1; this.sp = []; this.spT = 0; this.art = art; if (!this.tag) for (let s = 22; s < LAENGE - 14; s += 37) { const [x, z] = ort(s, (s / 37 | 0) % 2 ? 3.9 : -3.9); this.pfahl(x, z); } if (!this.tag) this.lampe = this.licht(396, -14, 1, { flame: .12, int: 15, range: 13, fire: false });
    if (art === 'geist') this.geist = new Schatten(G, G.S.rodel); this.lauf = new Rodeln(this, { gegner: art === 'lutz' ? [{ look: { ...BU.lutz }, n: 'Lutz', v: 1.03, quer: 1.4 }] : [], ende: e => this.unten(e) });
  }
  fahrt(dt) { const R = this.lauf; if (this.lampe && !R.aus) { const p = R.S.p, r = R.S.ry; this.lampe.x = p.x + Math.sin(r) * .85 - Math.cos(r) * .3; this.lampe.z = p.z + Math.cos(r) * .85 + Math.sin(r) * .3; this.lampe.y = p.y + .55; } if (R.t < 0 || R.ziel) { this.geist?.takt(Math.max(0, R.t), dt); return; } this.geist?.takt(R.t, dt); while (this.spT <= R.t) { const p = R.S.p; this.sp.push(Math.round(p.x * 50) / 50, Math.round(p.z * 50) / 50, Math.round(wrapA(R.S.ry) * 100) / 100); this.spT += TAKT; } }
  unten(e) {
    const G = this.G, S = G.S, z = Math.round(e.zeit * 10) / 10, alt = this.best(), neu = !(alt <= z); this.lauf = null; this.geist?.weg(); this.geist = null; const art = this.art; this.fort(); this.an = 0; this.ct = 0; if (neu) S.stat.rodel = z; if (neu || !S.rodel) S.rodel = this.sp; const vor = S.fl.rodelM || 0; let m = 0, geld = 0; MARKEN.forEach(([t, , g], i) => { if (z <= t) { m = i + 1; if (m > vor) geld += g; } }); if (m > vor) S.fl.rodelM = m;
    G.ui.banner(neu && alt ? `Neue Bestzeit: ${zahl(z)}` : `${zahl(z)} Sekunden`, m > vor ? `Auf dem Burcheldon heißt Ihr jetzt „${MARKEN[m - 1][1]}“.` : art === 'lutz' ? e.platz === 1 ? 'Lutz sagt, der andere Schlitten ist schneller.' : 'Lutz war erster. Das hört man bis Lindenau.' : e.stuerze ? 'Der Schnee war im Weg.' : neu ? '' : `Eure beste Fahrt bleibt ${zahl(alt)}.`); if (geld) { S.gold += geld; G.A.play('coins', { v: .6 }); } G.xp(m > vor ? 60 : 8); G.refresh?.();
  }
}
