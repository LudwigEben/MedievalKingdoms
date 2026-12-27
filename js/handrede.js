// Gespräch mit den Händen: Figuren machen ihre Zeichen sichtbar, darunter legt sich zu jedem Zeichen eine Karte mit dem, was der Spieler zu lesen glaubt
import * as THREE from 'three'; import { clamp, smooth } from './util.js'; import { ZEICHEN, zeigen } from './zeichen.js'; import { rechts, vorn } from './tun.js';
const V3 = THREE.Vector3, V = (x, y, z) => new V3(x, y, z), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; };
/** Wort und sichtbare Gebärde jedes Zeichens */
export const WORT = {
  ich: ['ICH', 'Finger auf die eigene Brust'], du: ['DU', 'Finger zeigt nach vorn'], er: ['DORT', 'Finger zeigt zur Seite'], stier: ['STIER', 'zwei Hörner an der Stirn'], hille: ['HILLE', 'eine Hand streicht den Zopf hinab'], rutpert: ['RUTPERT', 'Finger zupfen am Kinnbart'], vater: ['VATER', 'flache Hand auf den Scheitel'],
  riegel: ['RIEGEL', 'beide Hände heben etwas Schweres'], auf: ['AUF', 'zwei Hände gehen auseinander'], zu: ['ZU', 'zwei Hände gehen zusammen'], tot: ['TOT', 'eine Hand dreht sich um und sinkt'], schlafen: ['SCHLAFEN', 'Wange auf der Hand'], wasser: ['WASSER', 'hohle Hand am Mund'], brot: ['BROT', 'beide Hände bilden einen Kreis'], fisch: ['FISCH', 'eine Hand schwimmt davon'],
  milch: ['MILCH', 'kleiner Finger an der Lippe'], honig: ['HONIG', 'zwei Finger an der Zunge'], kaese: ['KÄSE', 'zwei Hände pressen etwas'], buch: ['BUCH', 'zwei Hände klappen auf'], gut: ['GUT', 'Finger streichen vom Kinn herab'], schlecht: ['SCHLECHT', 'eine Kralle fährt vom Gesicht weg'], ja: ['JA', 'eine Faust nickt'], nein: ['NEIN', 'ein Finger schwenkt hin und her'],
  wer: ['WER? WAS?', 'beide Hände offen, die Schultern hoch'], gestern: ['GESTERN', 'der Daumen zeigt über die Schulter'], morgen: ['MORGEN', 'eine Hand geht von der Wange nach vorn'], danke: ['DANKE', 'flache Hand aufs Herz, Kopf geneigt'], schuld: ['SCHULD', 'eine Faust klopft an die Brust'], hoeren: ['HÖREN', 'Finger ans Ohr'], reden: ['REDEN', 'Finger springen vom Mund weg'],
  still: ['STILL', 'ein Finger auf den Lippen'], name: ['NAME', 'ein Finger schreibt in die Hand'], wollen: ['WOLLEN', 'zwei Hände ziehen etwas heran'], gans: ['GANS', 'eine Hand schnappt wie ein Schnabel'], sehen: ['SEHEN', 'zwei Finger gehen von den Augen fort'], warten: ['WARTEN', 'eine offene Hand hält an'], angst: ['ANGST', 'zwei Fäuste zittern an der Brust']
};
/** Was der Spieler für ein Zeichen hält: bekannt, selbst vermutet oder unbekannt */
export const lies = (G, n) => { const s = (G.S.hand ??= {})[n]; return s === 1 ? { w: WORT[n][0], k: 1 } : s ? { w: s, k: 2 } : { w: '?', k: 0 }; };
export const lerne = (G, ...L) => { const H = G.S.hand ??= {}; let neu = 0; for (const n of L.flat()) if (H[n] !== 1) { H[n] = 1; neu++; } return neu; };
export const kennt = (G, n) => G.S.hand?.[n] === 1;
/* Knoten: { z: [Zeichen] der anderen Figur, t: Beobachtung dazu, an(G), o: [{ l: Text, z: [Zeichen der Spielfigur], to, wenn(G), do(G), end }] } ; statt o: frag: Zeichen, w: [[Vermutung, richtig?]…], ja/nein: nächster Knoten */
export class HandRede {
  /** S: Bühne, s: Gegenüber; o: { ende, seite: 1|-1, tempo } */
  constructor(S, s, K, start = 'a', o = {}) {
    const G = this.G = S.G; this.S = S; this.s = s; this.K = K; this.o = o; const p = G.pl; if (p.mount) p.absitzen(true); p.tun?.ende(); this.k = 0; const c = G.E.cam; this.p0 = c.position.clone(); this.q0 = c.quaternion.clone(); this.f0 = c.fov; G.I.reset(); G.I.enabled = false; p.speed = 0; p.f.steck?.(true); p.f.an.base('idle', .2);
    this.hr = o.fest ? null : s.ry; this.drehen(1); this.tonAlt = G.talkTo; const e = this.el = el('div', 'handrede'); e.id = 'beob'; this.t = el('p'); this.reihe = el('div', 'hz'); this.leiste = el('div', 'pl'); e.append(this.reihe, this.t, this.leiste); document.querySelector('#ui').append(e); document.body.classList.add('beob'); requestAnimationFrame(() => e.classList.add('an')); G.beob = this; this.wer = s; s.beugt0 = s.beugt; this.zeig(start);
  }
  /** Beide stehen sich gegenüber, ein wenig zur Kamera geöffnet */
  drehen() { const G = this.G, p = G.pl, s = this.s, q = this.o.seite || 1, w = Math.atan2(s.p.x - p.p.x, s.p.z - p.p.z), d = Math.hypot(s.p.x - p.p.x, s.p.z - p.p.z), soll = 1.35; if (Math.abs(d - soll) > .15 && !this.o.steht) { const x = s.p.x - Math.sin(w) * soll, z = s.p.z - Math.cos(w) * soll; if (Math.abs(G.E.phys.ground(x, z, p.p.y + 1) - p.p.y) < .6) { this.gx = x; this.gz = z; } } this.w = w; this.rp = w + q * .55; this.rs = w + Math.PI - q * .55; this.seite = q; }
  knopf(o, f) { const b = el('button', o.z ? 'mitz' : ''); if (o.z) { const r = el('span', 'kl'); for (const n of o.z) r.append(el('i', '', WORT[n][0])); b.append(r); } b.append(el('span', '', o.l)); b.onclick = e => { e.stopPropagation(); this.G.A.play('click', { v: .3 }); f(); }; return b; }
  zeig(id) {
    const N = this.N = this.K[id]; if (!N) return this.ende(1); this.id = id; N.an?.(this.G); if (this.aus) return; this.wahl = null; this.leiste.replaceChildren(); this.t.textContent = ''; this.wer = N.von || this.s; if (N.los) N.los(this); this.sehen(N, () => this.fragen(N));
  }
  /** Zeichen des Gegenübers mit Karten; mehrfaches Ansehen ist erlaubt */
  sehen(N, dann) {
    const L = typeof N.z === 'function' ? N.z(this.G) : N.z || []; this.reihe.replaceChildren(); const text = () => { this.t.textContent = (typeof N.t === 'function' ? N.t(this.G) : N.t) || ''; this.t.hidden = !this.t.textContent; }; if (!L.length) { text(); return dann(); } this.t.hidden = true; this.karten = L.map(n => { const l = lies(this.G, n), f = N.frag === n, c = el('div', 'hk k' + (f ? 0 : l.k)); c.append(el('b', '', f ? '?' : l.w), el('small', '', WORT[n][1])); this.reihe.append(c); return c; });
    zeigen(this.wer, L, () => { if (this.aus) return; for (const c of this.karten) c.classList.remove('jetzt'); text(); dann(); }, i => { this.karten.forEach((c, j) => { c.classList.toggle('jetzt', j === i); if (j <= i) c.classList.add('an'); }); this.G.A.play('cloth', { v: .12, rate: 1.3 }); }, { tempo: N.tempo || this.o.tempo || .9 });
  }
  fragen(N) {
    const G = this.G, L = []; if (N.frag) { for (const [w, r] of N.w) L.push(this.knopf({ l: w }, () => this.raten(N, w, r))); } else for (const o of (typeof N.o === 'function' ? N.o(G) : N.o) || [{ l: 'Weiter', to: N.to, end: !N.to }]) if (!o.wenn || o.wenn(G)) L.push(this.knopf(o, () => this.antwort(o))); if ((typeof N.z === 'function' ? N.z(G) : N.z)?.length) { const b = this.knopf({ l: 'Noch einmal' }, () => { this.leiste.replaceChildren(); this.sehen(N, () => this.fragen(N)); }); b.className = 'wdh'; L.push(b); } this.wahl = L; this.leiste.replaceChildren(...L);
  }
  raten(N, w, r) { const G = this.G, H = G.S.hand ??= {}; if (N.offen) { H[N.frag] = r ? 1 : w; } else if (r) { lerne(G, N.frag); G.kn.ueben('rede', 6, 'hand', 40); } this.zeig(r ? N.ja : N.nein); }
  antwort(o) {
    const weiter = () => { if (this.aus) return; o.do?.(this.G); if (this.aus) return; if (o.end || !o.to) { this.ende(1); o.dann?.(this.G); } else this.zeig(typeof o.to === 'function' ? o.to(this.G) : o.to); }; this.leiste.replaceChildren(); this.wahl = null; this.t.hidden = true; if (!o.z) return weiter(); this.reihe.replaceChildren(); this.wer = this.G.pl; this.karten = o.z.map(n => { const c = el('div', 'hk k1 ich'); c.append(el('b', '', WORT[n][0]), el('small', '', WORT[n][1])); this.reihe.append(c); return c; });
    zeigen(this.G.pl, o.z, weiter, i => { this.karten.forEach((c, j) => { c.classList.toggle('jetzt', j === i); if (j <= i) c.classList.add('an'); }); this.G.A.play('cloth', { v: .12, rate: 1.1 }); }, { tempo: .95 });
  }
  update() {}
  takt(dt) {
    const G = this.G, p = G.pl, s = this.s; if (p.dead || p.combat > 2 || s.hin || G.regie.S || G.beob !== this || p.p.distanceTo(s.p) > 7) return this.ende(); const an = p.f.an; if (this.gx !== undefined) { const dx = this.gx - p.p.x, dz = this.gz - p.p.z, d = Math.hypot(dx, dz); this.gt = (this.gt || 0) + dt; if (d < .06 || this.gt > 2.4) { this.gx = undefined; an.base('idle', .25); } else { const v = Math.min(1.2, d / Math.max(dt, .008), .4 + d * 2.4); p.walk(dx / d * v, dz / d * v, dt); p.speed = 0; an.base('walk', .18, Math.max(.45, v / 1.45)); } }
    const dr = (a, z) => { a.ry += Math.atan2(Math.sin(z - a.ry), Math.cos(z - a.ry)) * Math.min(1, dt * 5); }; dr(p, this.rp); if (s.haltung !== 'sit' && s.haltung !== 'crouch' && !this.o.fest) { dr(s, this.rs); if (s.fest) s.fest.ry = s.ry; }
    this.sk = clamp((this.sk ?? .5) + (this.wer === p ? 1 : -1) * dt * .8);
  }
  kamera(dt) {
    this.k = Math.min(1, this.k + dt / 1.2); const G = this.G, c = G.E.cam, p = G.pl.p, s = this.s.p, k = smooth(0, 1, this.k), q = this.seite, hoch = innerWidth < innerHeight, u = smooth(0, 1, this.sk ?? .5), R = rechts(this.w).multiplyScalar(-q), F = vorn(this.w), kl = (this.s.f?.spec?.scale || 1) < .9 ? this.s.f.spec.scale : 1, sitz = this.s.haltung === 'sit' ? .42 : 0;
    /* Die Kamera steht seitlich; sie gleitet ein Stück zu dem, der gerade zusieht */ const m = p.clone().lerp(s, .5), ab = hoch ? 2.5 : 1.95, v = m.clone().addScaledVector(R, ab).addScaledVector(F, (u - .5) * 1.5), az = p.clone().lerp(s, .74 - .48 * u); v.y = p.y + 1.52 - (1 - kl) * .5; az.y = (s.y + 1.36 * kl - sitz) * (1 - u) + (p.y + 1.36) * u - (hoch ? .12 : .1); { const E = G.E.phys, a = az.clone(); const o = v.clone().sub(a), l = o.length(), r = E.ray(a, o.clone().normalize(), l + .2); if (r < l + .2) v.copy(a).addScaledVector(o.normalize(), Math.max(.9, r - .25)); } this.a = this.a ? this.a.lerp(az, 1 - Math.exp(-dt * 3)) : az.clone(); this.v = this.v ? this.v.lerp(v, 1 - Math.exp(-dt * 3)) : v.clone();
    c.position.copy(this.v); c.lookAt(this.a); const Q = c.quaternion.clone(); c.position.copy(this.p0).lerp(this.v, k); c.quaternion.copy(this.q0).slerp(Q, k); const f = hoch ? 50 : 42; c.fov = this.f0 + (f - this.f0) * k; c.updateProjectionMatrix(); G.pl.f.g.visible = true; return true;
  }
  ende(ok) { if (this.aus) return; this.aus = 1; const G = this.G, p = G.pl; p.haendeZ?.ruhe(); this.s.haendeZ?.ruhe(); if (G.beob === this) G.beob = null; this.el.remove(); document.body.classList.remove('beob'); p.cam.init = 0; p.cam.yaw = this.w + this.seite * .5; G.I.enabled = true; this.o.ende?.(ok); }
  /** Für Prüfläufe */
  tippe(i = 0) { this.leiste.children[i]?.click(); }
}
void ZEICHEN;
