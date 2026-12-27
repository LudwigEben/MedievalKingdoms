// Anfassen: jede Handlung geschieht am Gegenstand selbst. Die Figur tritt heran, sieht hin, greift auf die wahre Höhe, und erst die Berührung wirkt
import * as THREE from 'three'; import { clamp, dist2, smooth, wrapA } from './util.js'; import { ITEMS } from './data.js'; import { Tun, bei, vorn, rechts } from './tun.js'; import { ARBEIT, zehren } from './arbeit.js'; import { Uebergabe } from './uebergabe.js';
const V3 = THREE.Vector3, PI = Math.PI;
/** Beschriftung → Art der Handlung. null: ohne Berührung (warten, reden, schlafen, klettern, Spielhandlungen im Takt) */
const REIHE = [
  [/!$/, null], [/wegwischen/, 'wischen'], [/Verwundeten beugen|aufhelfen|An Land helfen|Dem Hund helfen/, 'knien'], [/Steinplatte schieben|Spiegel drehen|Mit anpacken/, 'schieben'], [/wühlen|Kräutergarten arbeiten/, 'wuehlen'], [/^Brot auslegen/, 'auslegen'], [/(^| )[Gg]raben$|Erde daraufwerfen/, 'graben'], [/durchschneiden|abschneiden/, 'messer'], [/Stange prüfen/, 'stange'], [/Kerze anzünden|entzünden/, 'span'], [/Opferstock|Dem Bettler etwas geben/, 'muenze'], [/losbinden/, 'knoten'], [/Fuge im Altar/, 'messer'], [/Glocken(seil|strick) ziehen/, 'glocke'], [/^Klopfen/, 'klopfen'], [/stemmen|Torbalken|Den Schrein anheben/, 'heben'], [/Steine hinunterwerfen/, 'werfen'], [/beten$|Grab treten|Am Grab/, 'andacht'],
  [/ansehen|nachsehen|absuchen|horchen|zuhören|sehen$/, 'sehen'],
  [/warten|wachen\]|ansprechen|reden$|sprechen|unterhalten|Wache halten|[Ss]chlafen|rasten|hlafboden|setzen|[Hh]inlegen|Gras legen|würfeln|bestellen|mieten|klettern|steigen|gleiten|hinaus$|hinein$|treten|folgen|gehen$|stehen$|bleiben$|schlüpfen|beobachten|rufen lassen|Turm stellen|verscheuchen|Zeichen geben|\blocken|Bad nehmen|hinaufziehen|hinabstoßen|Feuer legen|^Sich |überwältigen|abschnallen|anschnallen/, null],
  [/schließen$|Tür|Läden|Schloss|aufschließen|Gitter/, 'tuer'],
  [/[Tt]ruhe|Lade |[Kk]iste/, 'deckel'],
  [/pflücken|aufheben|nehmen|einsammeln|stehlen|einstecken|bergen|plündern|durchsuchen|an sich|herausziehen|aus dem|Hier schneiden|Beute|Gepäck/, 'nehmen'],
  [/lesen|prüfen|untersuchen|betrachten|zählen|durchsehen|Feuerkorb/, 'sehen'],
];
export const artVon = l => { for (const [r, a] of REIHE) if (r.test(l)) return a; return 'hand'; };
export class Griffe {
  constructor(G) { this.G = G; }
  /** true: Handlung läuft sichtbar ab und ruft wirk() bei der Berührung */
  tu(n, wirk) {
    const G = this.G, o = n.o, p = G.pl, art = o.griff !== undefined ? o.griff : artVon(n.label || ''); if (!art || p.mount || p.combat > 2 || p.nass || p.p.y < -900 || G.regie.S) return false; if (G.regie.auto === 1 && !this.an) return false;
    const W = this, z = this.punkt(o, art); if (o.type === 'werkbank' || o.type === 'kessel') this.platz = { z, art: o.type !== 'kessel' ? 'schmieden' : this.topf(o) ? 'ruehren' : 'moersern', n: 0 }; const da = () => typeof o.wenn !== 'function' || (o.f ? o.wenn() : o.wenn(G)); let gab = null, wirkte = 0;
    const T = new Tun(G, function* (T) {
      const d0 = dist2(z.p.x, z.p.z, p.p.x, p.p.z), a = p.face(z.p), tief = z.h < .5, nah = art === 'sehen' || art === 'andacht' ? 1.15 : art === 'graben' ? .52 : art === 'glocke' ? .35 : art === 'werfen' ? 9 : art === 'tuer' ? .8 : tief ? .52 : z.h > 1.5 ? .5 : .62; T.blick = () => z.p;
      /* Truhen von vorn, auf der Seite gegenüber dem Scharnier */ const vo = art === 'deckel' && W.front(o); if (vo && Math.abs(wrapA(Math.atan2(p.p.x - z.p.x, p.p.z - z.p.z) - vo.a)) > .5) { const q = { x: z.p.x + Math.sin(vo.a) * .95, y: p.p.y, z: z.p.z + Math.cos(vo.a) * .95 }, q0 = { ...q }; if (!G.E.phys.push(q, .25, 1.6) || dist2(q.x, q.z, q0.x, q0.z) < .2) { const m = wrapA(Math.atan2(p.p.x - z.p.x, p.p.z - z.p.z) - vo.a) / 2 + vo.a; yield* T.geh(z.p.x + Math.sin(m) * 1.3, z.p.z + Math.cos(m) * 1.3, { ab: .3, max: 1.6, v: 2, eng: 1 }); yield* T.geh(q.x, q.z, { max: 1.6, v: 2, eng: 1 }); } } else if (d0 > nah + (art === 'tuer' ? .35 : .12)) yield* T.geh(z.p.x - Math.sin(a) * nah, z.p.z - Math.cos(a) * nah, { ab: .1, max: 2.4, v: art === 'tuer' ? 2.2 : 1.7, eng: 1 }); if (dist2(z.p.x, z.p.z, p.p.x, p.p.z) > .12) yield* T.dreh(p.face(z.p)); if (!da()) return;
      // Punkt in Reichweite der Schulter halten
      const zi = () => { const v = z.p.clone(), s = new V3(p.p.x, 0, p.p.z), dx = v.x - s.x, dz = v.z - s.z, l = Math.hypot(dx, dz), m = tief ? .62 : .66; if (l > m) { v.x = s.x + dx / l * m; v.z = s.z + dz / l * m; } return v; }, zwei = art === 'deckel' || o.zwei;
      const rechtsH = () => zi().addScaledVector(rechts(p.ry), zwei ? .16 : .03).add(new V3(0, .05, 0)), linksH = () => zi().addScaledVector(rechts(p.ry), -.16).add(new V3(0, .05, 0));
      if (ARBEIT[art]) { T.stumm = 1; yield* ARBEIT[art](T, W, z, wirk); return; }
      if (art === 'sehen') { T.beuge(z.h < .5 ? .3 : 0, z.h < .5 ? .55 : z.h < 1 ? .3 : .1, 4); yield* T.warte(.55); wirkte = 1; W.wirke(T, wirk); if (T.weg) return; yield* T.warte(.35); T.beuge(0, 0, 4); T.los = 1; yield* T.warte(.3); return; }
      if (tief) T.beuge(clamp(.6 - z.h * .62, .2, .6), clamp(.95 - z.h * .6, .5, .95), 5); else T.beuge(0, clamp(1.15 - z.h, 0, .5) * .8, 5);
      T.hand('r', rechtsH, art === 'tuer' ? 4 : tief ? 2.6 : 3); if (zwei) T.hand('l', linksH, tief ? 2.4 : 2.8); yield* T.warte(art === 'tuer' ? .26 : tief ? .6 : .36); if (!da()) return;
      if (art === 'deckel') { const h0 = z.p.y; yield* T.warte(.12); W.wirke(T, wirk, i => gab ??= i); wirkte = 1; if (T.weg) return; if (!o.lock || o.open) yield* T.lauf(.4, k => { z.p.y = h0 + k * .28; }); } else { W.wirke(T, wirk, i => gab ??= i); wirkte = 1; if (T.weg) return; }
      // Das Genommene ist in der Hand zu sehen und wandert an den Gürtel
      const g = gab && W.modell(gab); T.los = 1; if (g) { G.E.scene.add(g); T.aus = () => g.removeFromParent(); T.dinge.push(() => { const h = T.griff('r'); g.position.set(h.x, h.y - g.userData.h * .5, h.z).addScaledVector(vorn(p.ry), .035); g.rotation.y = p.ry; }); T.H.l.soll && T.hand('l', null, 4); T.hand('r', () => bei(p, .12, 1.12, .34), 2.6); T.beuge(0, .12, 4); T.blick = () => g.position; yield* T.warte(.55); T.blick = null; T.hand('r', () => bei(p, .24, .96, -.02), 3); yield* T.warte(.4); g.visible = false; G.A.play('cloth', { v: .22 }); } else yield* T.warte(art === 'tuer' ? .08 : .25);
      T.hand('r', null, 4); T.hand('l', null, 4); T.beuge(0, 0, 5); yield* T.warte(.18);
    }, { reiter: 0, sicht: 0, frei: 1, dann: () => { void wirkte; } }); return !!T;
  }
  /** Wirkung auslösen. Startet sie selbst eine Bewegung, einen Film oder einen Ritt, tritt der Griff still zurück */
  wirke(T, wirk, gib) {
    const G = this.G, p = G.pl, nh = p.nachher; p.state = 'frei'; p.endT = 0; p.griffT = T; const alt = G.give; G.give = function (id, n, still) { gib?.(id); return alt.call(this, id, n, still); }; try { wirk(); } finally { delete G.give; if (G.give !== alt) G.give = alt; p.griffT = null; }
    if (T.weg) return; if (p.tun !== T || p.state !== 'frei' || p.nachher !== nh || p.mount || p.dead) { T.still(); return; } p.state = 'geste'; p.at = 0; p.endT = 1e9;
  }
  /** Nach dem Herstellen: die Arbeit an Werkbank oder Kessel zeigen */
  werke() { const q = this.platz, G = this.G, W = this, p = G.pl; this.platz = null; if (!q?.n || p.tun || p.mount || p.combat > 2 || G.regie.S || dist2(q.z.p.x, q.z.p.z, p.p.x, p.p.z) > 2.6) return; return new Tun(G, function* (T) { const a = p.face(q.z.p); if (dist2(q.z.p.x, q.z.p.z, p.p.x, p.p.z) > .7) yield* T.geh(q.z.p.x - Math.sin(a) * .6, q.z.p.z - Math.cos(a) * .6, { ab: .1, max: 1.6, eng: 1 }); yield* T.dreh(p.face(q.z.p)); yield* ARBEIT[q.art](T, W, q.z); }, { reiter: 0, sicht: 0, frei: 1 }); }
  /** Punkt in Reichweite: höchstens m vor der Figur */
  nahe(q, m) { const p = this.G.pl.p, v = q.clone(), dx = v.x - p.x, dz = v.z - p.z, l = Math.hypot(dx, dz); if (l > m) { v.x = p.x + dx / l * m; v.z = p.z + dz / l * m; } return v; }
  /** Im Gespräch wechselt etwas den Besitzer */
  reichen(id, an, art) { const G = this.G, nach = !G.talkTo && G.geht; if (!(G.talkTo || nach)?.f || G.ui.open || G.pl.mount || G.regie.S || G.wahl || nach && G.regie.auto === 1 && !G.uebProbe) return; if (this.ueb) this.ueb.zu(id, an, art); else this.ueb = new Uebergabe(this, id, an, { art, nach }); }
  /** Eine laufende Übergabe sofort beenden: etwas anderes braucht jetzt Hände und Kamera */
  handfrei() { this.ueb?.ende(); this.ueb = null; }
  spaet(dt) { if (this.ueb && !this.ueb.update(dt)) this.ueb = null; }
  zehren(id, trank) { return zehren(this, id, trank); }
  /** Richtung, in die eine Truhe aufgeht */
  front(o) { if (!o.lid?.getWorldPosition) return null; o.lid.updateWorldMatrix(true, false); const q = o.lid.getWorldPosition(new V3()), d = dist2(q.x, q.z, o.x, o.z); return d < .12 || d > 1 ? null : { a: Math.atan2(o.x - q.x, o.z - q.z) }; }
  modell(id) { const I = ITEMS[id]; if (!I || I.t === 'ruestung' || I.t === 'schild') return null; try { const g = this.G.wohn.bild({ id: ['apfel', 'ei', 'zwiebel', 'kraut'].includes(id) ? id + '|' : id, x: 0, y: 0, z: 0 }), b = new THREE.Box3().setFromObject(g), s = b.getSize(new V3()), m = Math.max(s.x, s.y, s.z); if (I.t !== 'waffe' && I.t !== 'fern' && m > .6) { g.scale.multiplyScalar(.6 / m); s.multiplyScalar(.6 / m); } if (I.t === 'trank' && id !== 'met' && s.y > .15) { /* ein Fläschchen, kein Krug */ const k = .15 / s.y; g.scale.multiplyScalar(k); s.multiplyScalar(k); } g.userData.h = s.y; g.matrixAutoUpdate = g.matrixWorldAutoUpdate = true; g.traverse(q => { q.frustumCulled = false; }); return g; } catch (e) { console.warn('Griff', e); return null; } }
  /** Wo liegt der Gegenstand wirklich? Höhe aus Angabe, Körper oder Fläche darunter; h über den Füßen */
  punkt(o, art) {
    const G = this.G, P = G.E.phys, p = G.pl.p, fuss = p.y; let y; const an = (x, z, y) => ({ p: new V3(x, y, z), h: y - fuss }); if (o.hoch !== undefined) return an(o.x, o.z, (o.y ?? fuss) + o.hoch); if (o.type === 'kessel') { const k = this.topf(o); if (k) return an(k[0], k[2], k[1]); }
    if (art === 'tuer' || art === 'klopfen') return an(o.x, o.z, fuss + 1.05); const c = this.koerper(o.x, o.z, fuss); if (c) { const top = c.y1 - fuss; if (top < 1.4) return an(o.x, o.z, c.y1 + (art === 'deckel' ? -.08 : .02)); /* hohe Dinge an der zugewandten Seite */ return an(o.x, o.z, fuss + (art === 'sehen' ? 1.4 : 1.15)); }
    y = P.ground(o.x, o.z, fuss + .9); if (o.y - y > .25 && o.y - fuss < 1.9) y = o.y; else if (art === 'deckel') y += .5; return an(o.x, o.z, y + (y - fuss < .3 ? .06 : .02));
  }
  /** Der wirkliche Kessel zu einem Bedienpunkt */
  topf(o) { return (this.G.E.world.kessel || []).find(k => dist2(k[0], k[2], o.x, o.z) < 1.2 && Math.abs(k[1] - (o.y ?? k[1])) < 2.2); }
  koerper(x, z, fuss) { const P = this.G.E.phys; let b = null; for (const c of P._cell(P.solid, x, z)) { if (!c.on || c.y1 < fuss + .2 || c.y0 > fuss + 1.6) continue; const dx = x - c.x, dz = z - c.z; if (c.k ? Math.hypot(dx, dz) < c.r + .1 : Math.abs(dx * c.c - dz * c.s) < c.hw + .1 && Math.abs(dx * c.s + dz * c.c) < c.hd + .1) if (!b || c.y1 < b.y1) b = c; } return b; }
  // ---------- Über den Bordrand
  /** Schritt von a nach b: Gewicht verlagern, ein Fuß voraus, k 0..1 */
  schritt(T, a, b, k) { const f = T.p.f, g = f.g, h = smooth(.18, .9, k); g.position.lerpVectors(a, b, h); g.position.y += Math.sin(h * PI) * .16; g.updateMatrixWorld(true); f.buecken(.1 * Math.sin(k * PI), .22 * Math.sin(k * PI), 0); g.updateMatrixWorld(true); const v = vorn(T.p.ry), S = (n, q) => { const z = a.clone().lerp(b, q).addScaledVector(rechts(T.p.ry), n === 'r' ? .1 : -.1); z.y += .09 + Math.sin(q * PI) * .34; f.ik('thigh_' + n, 'calf_' + n, 'foot_' + n, z, v.clone().add(new V3(0, .5, 0)), 1); }; S('r', smooth(0, .5, k)); S('l', smooth(.45, 1, k)); }
  einsteigen(b) {
    const G = this.G, p = G.pl, W = this; if (G.regie.auto === 1 && !this.an || p.nass) return G.boote.ein(b); const s = Math.sin(b.ry), c = Math.cos(b.ry), l = clamp((p.p.x - b.p.x) * s + (p.p.z - b.p.z) * c, -1.1, 1.1), x = b.p.x + s * l, z = b.p.z + c * l; let da = 0;
    return new Tun(G, function* (T) { const a = p.face({ x, z }); if (dist2(x, z, p.p.x, p.p.z) > 1.15) yield* T.geh(x - Math.sin(a) * 1, z - Math.cos(a) * 1, { ab: .12, max: 1.8, eng: 1 }); yield* T.dreh(p.face({ x, z })); if (dist2(x, z, p.p.x, p.p.z) > 2.3) { da = 1; T.still(); p.state = 'frei'; G.boote.ein(b); return; } const A = p.p.clone(), B = new V3(x, b.p.y + .12, z); T.blick = () => B; T.hand('r', () => bei(p, .55, 1.05, .15), 3); T.hand('l', () => bei(p, -.55, 1.05, .15), 3); let k = 0, ton = 0; T.fuss = () => W.schritt(T, A, B, k); yield* T.lauf(1, (_, q) => { k = q; if (k > .48 && !ton) { ton = 1; b.wr += .16; G.A.play('wood', { v: .4, rate: .8 }); G.A.play('platsch', { v: .18, rate: .8 }); } }, true); da = 1; T.still(); p.state = 'frei'; G.boote.ein(b); }, { reiter: 0, sicht: 0, frei: 1, dann: () => { void da; } });
  }
  aussteigen() {
    const G = this.G, p = G.pl, b = p.mount, W = this, A = b.p.clone(); A.y += .12; if (G.regie.auto === 1 && !this.an) return p.absitzen(); p.absitzen(); if (p.mount) return; const B = p.p.clone(); if (dist2(A.x, A.z, B.x, B.z) > 2.6) { A.x = B.x + (A.x - B.x) * .55; A.z = B.z + (A.z - B.z) * .55; } return new Tun(G, function* (T) { T.H.l.k = T.H.r.k = 0; let k = 0; T.fuss = () => W.schritt(T, A, B, k); T.hand('r', () => bei(p, .5, 1.05, .15), 4); T.hand('l', () => bei(p, -.5, 1.05, .15), 4); yield* T.lauf(.95, (_, q) => { k = q; }, true); T.fuss = null; G.A.play('grass', { v: .4 }); T.hand('r', null, 5); T.hand('l', null, 5); T.los = 1; yield* T.warte(.12); }, { reiter: 0, sicht: 0, frei: 1 });
  }
  // ---------- Auf- und Absteigen
  /** Pferdekoordinaten: a nach links, y Höhe, b nach vorn */
  ort(h, a, y, b) { const s = Math.sin(h.ry), c = Math.cos(h.ry); return new V3(h.p.x + c * a + s * b, h.p.y + y, h.p.z - s * a + c * b); }
  sattel(h) { return (h.sy || 1.22) + .36 - (this.G.pl.f.sex === 'f' ? .93 : .97); }
  frei(h, s) { const q = this.ort(h, .82 * s, 0, .04), P = this.G.E.phys, y = P.ground(q.x, q.z, h.p.y + .5); if (Math.abs(y - h.p.y) > .55) return null; const w = { x: q.x, y, z: q.z }; if (P.push(w, .24, 1.7) && dist2(w.x, w.z, q.x, q.z) > .06) return null; q.y = y; return q; }
  /** k 0 = steht neben dem Pferd, 1 = sitzt; s = 1 linke Seite, -1 rechte */
  haltung(T, h, s, spot, k) {
    const f = T.p.f, st = smooth(0, .22, k), hb = smooth(.2, .52, k), sch = smooth(.46, .92, k), O = (a, y, b) => this.ort(h, a * s, y, b), sy = this.sattel(h), nah = s > 0 ? 'l' : 'r', fern = s > 0 ? 'r' : 'l';
    // Becken: stehen, im Bügel aufrichten, hinübergleiten
    const A = spot.clone(), B = O(.5, .86, -.02), C = O(0, sy, 0), g = f.g; g.position.copy(A).lerp(B, hb).lerp(C, sch); g.position.y += Math.sin(sch * PI) * .1; const r0 = h.ry - s * PI / 2, dr = wrapA(h.ry - r0); g.rotation.y = r0 + dr * smooth(.5, .95, k); g.updateMatrixWorld(true);
    f.buecken(0, (.12 + .34 * Math.sin(clamp((k - .15) / .8) * PI)) * (1 - smooth(.85, 1, k)), 0); g.updateMatrixWorld(true);
    // naher Fuß in den Bügel, ferner Fuß stößt ab und schwingt über die Kruppe
    const vo = new V3(Math.sin(h.ry), 0, Math.cos(h.ry)), aus = O(1, 0, 0).sub(O(0, 0, 0)), bu = O(.385, .97, .04); if (st > 0) f.ik('thigh_' + nah, 'calf_' + nah, 'foot_' + nah, f.bones['foot_' + nah].getWorldPosition(new V3()).lerp(bu, st).add(new V3(0, Math.sin(st * PI) * .22, 0)), aus.clone().multiplyScalar(.5).addScaledVector(vo, 1).add(new V3(0, .5, 0)), 1);
    if (hb > 0) { this.bahn ??= [[.6, .1, -.12], [.55, .55, -.45], [.34, 1.35, -.86], [0, 1.86, -.9], [-.34, 1.5, -.66], [-.46, 1.12, -.2], [-.385, .97, .04]].map(v => new V3(...v)); this.kurve ??= new THREE.CatmullRomCurve3(this.bahn); const q = this.kurve.getPoint(smooth(.3, .97, k)); f.ik('thigh_' + fern, 'calf_' + fern, 'foot_' + fern, O(q.x, q.y, q.z), vo.clone().multiplyScalar(sch > .7 ? 1 : .2).addScaledVector(aus, sch > .5 ? -1 : .3).add(new V3(0, sch > .2 && sch < .8 ? .9 : .1, 0)), smooth(.2, .32, k)); }
  }
  *hinUm(T, h, s, spot) { const p = T.p, c = Math.cos(h.ry), n = Math.sin(h.ry), a = ((p.p.x - h.p.x) * c - (p.p.z - h.p.z) * n) * s, b = (p.p.x - h.p.x) * n + (p.p.z - h.p.z) * c; if (a < .5) { const e = b > -.2 ? 2.25 : -2, w1 = this.ort(h, clamp(a, -1.1, 1.1) * s, 0, e), w2 = this.ort(h, 1.15 * s, 0, e * .8); if (Math.abs(b) < Math.abs(e) - .3) { const w0 = this.ort(h, Math.min(a, -1.15) * s, 0, e * .85); yield* T.geh(w0.x, w0.z, { ab: .35, v: 2.3 }); } yield* T.geh(w1.x, w1.z, { ab: .4, v: 2.3 }); yield* T.geh(w2.x, w2.z, { ab: .4, v: 2.3 }); } yield* T.geh(spot.x, spot.z, { ab: .1, v: 2, max: 3 }); }
  aufsitzen(h, dann) {
    const G = this.G, p = G.pl, W = this; if (h.kahn || G.regie.auto === 1 && !this.an || p.nass) { p.aufsitzen(h); dann?.(); return; } const c = Math.cos(h.ry), n = Math.sin(h.ry), re = (p.p.x - h.p.x) * c - (p.p.z - h.p.z) * n < -.4; let s = 1, spot = this.frei(h, 1); if (!spot || re && p.combat > 0) { const q = this.frei(h, -1); if (q) { s = -1; spot = q; } } if (!spot) { p.aufsitzen(h); dann?.(); return; }
    const eil = p.combat > 0; h.kommt = 0; h.v0 = 0; h.ruhig = Math.max(h.ruhig || 0, 9); let sitzt = 0; p.speed = 0; return new Tun(G, function* (T) {
      yield* W.hinUm(T, h, s, spot); yield* T.dreh(h.ry - s * PI / 2); T.blick = () => W.ort(h, 0, 1.5, .1); T.hand(s > 0 ? 'l' : 'r', () => W.ort(h, .06 * s, 1.62 * (h.sy || 1.22) / 1.22, .36), 3.4); T.hand(s > 0 ? 'r' : 'l', () => W.ort(h, .1 * s, (h.sy || 1.22) + .2, -.28), 3); yield* T.warte(.34); G.A.play('belt', { v: .4 });
      const st = T.p.p.clone(); let k = 0, ton = 0; T.fuss = () => W.haltung(T, h, s, st, k); yield* T.lauf(1.55, (_, l) => { k = l; if (k > .3 && !ton) { ton = 1; G.A.play('cloth', { v: .35 }); } if (k > .7) { T.hand(s > 0 ? 'r' : 'l', null, 4); T.blick = null; } h.f.g.rotation.z = Math.sin(clamp(k / .8) * PI) * -.022 * s; }, true); G.A.play('belt', { v: .55, rate: .85 }); sitzt = 1; h.f.g.rotation.z = 0; T.still(); p.state = 'frei'; p.aufsitzen(h); p.mk = 1; h.ruhig = 0; dann?.();
    }, { reiter: 0, kampf: 1, tempo: eil ? 1.7 : 1, frei: 1, sicht: 0, dann: () => { h.f.g.rotation.z = 0; if (!sitzt) h.ruhig = Math.min(h.ruhig || 0, 1.5); } });
  }
  absitzen() {
    const G = this.G, p = G.pl, h = p.mount, W = this; if (!h) return; if (h.kahn) return this.aussteigen(); if (h.vorAb && !h.vorAb()) return; if ( G.regie.auto === 1 && !this.an) return p.absitzen(); let s = 1, spot = this.frei(h, 1); if (!spot) { s = -1; spot = this.frei(h, -1); } if (!spot) return p.absitzen(); const eil = p.combat > 0, cy = p.cam.yaw; h.ruhig = 4; p.absitzen(true); p.p.copy(spot); p.ry = h.ry - s * PI / 2; p.cam.yaw = cy;
    return new Tun(G, function* (T) { T.H.l.k = T.H.r.k = 0; let k = 1; T.fuss = () => W.haltung(T, h, s, spot, k); T.hand(s > 0 ? 'l' : 'r', () => W.ort(h, .06 * s, 1.62 * (h.sy || 1.22) / 1.22, .36), 6); G.A.play('belt', { v: .4 }); yield* T.warte(.12); T.hand(s > 0 ? 'r' : 'l', () => W.ort(h, .1 * s, (h.sy || 1.22) + .2, -.2), 3); yield* T.lauf(1.35, (_, l) => { k = 1 - l; h.f.g.rotation.z = Math.sin(clamp(k / .8) * PI) * -.022 * s; }, true); T.fuss = null; h.f.g.rotation.z = 0; G.A.play('cloth', { v: .45 }); T.beuge(.08, .1, 9); T.hand('r', null, 4); T.hand('l', null, 4); T.los = 1; yield* T.warte(.14); T.beuge(0, 0, 6); yield* T.warte(.16); }, { reiter: 0, kampf: 1, tempo: eil ? 1.7 : 1, sicht: 0, dann: () => { h.f.g.rotation.z = 0; h.ruhig = Math.min(h.ruhig || 0, 1.2); } });
  }
}
