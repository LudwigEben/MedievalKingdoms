// Walburgas Vorrat: Fünf Bund aufhängen, ein falsches dazwischen finden (oder nicht), und lernen, was Finger wissen, wenn die Augen es nicht mehr tun
import * as THREE from 'three'; import { Geschichte } from '../geschichte.js'; import { Sicht } from '../guss-spiele.js'; import { blatt, buendel, knoten, tastbild, ART } from '../buendel.js'; import { bei, vorn, fassen } from '../tun.js'; import { PEOPLE } from '../story.js'; import { clamp, damp, smooth } from '../util.js';
const V3 = THREE.Vector3, V = (x = 0, y = 0, z = 0) => new V3(x, y, z), PI = Math.PI, R = Math.random, { sin, cos, min, max, hypot, atan2 } = Math;
export const id = 'kraeuter';
/** Hauskoordinaten des Kräuterhauses → Welt */
const HX = -96, HZ = 18, HR = .7; export const ort = (x, z) => [HX + x * cos(HR) + z * sin(HR), HZ - x * sin(HR) + z * cos(HR)];
const Q = G => G.gesch?.kraeuter, STANGE = { x0: -1.94, x1: .1, y: 2.12, z: 3.42 }, HAENGT = [['salbei', 0], ['kamille', 2], ['wall', 4], ['schelle', 6], ['wall', 8]], FREI = [1, 3, 5, 7, 9], FALSCH = 6, STEH = [-.92, 4.06], BANK = [3.72, .55], WAL = [3.78, 1.55];
const heil = G => !G.S.brand?.kraeuter && !['gestorben', 'tot'].includes(G.flag('walburga')), hx = i => STANGE.x0 + .1 + i * (STANGE.x1 - STANGE.x0 - .2) / 9;
const SEHT = { salbei: 'Salbei, grau und runzlig. Der Faden ist blau.', kamille: 'Kamille, die Köpfe hängen nach unten. Der Faden ist gelb.', wall: 'Lange Blätter, rau wie eine Katzenzunge. Der Rand ist glatt und voller Borsten. Der Faden ist rot.', schelle: 'Lange Blätter, weich wie ein Hasenohr. Der Rand ist fein gezähnt. Der Faden ist rot.', schaf: 'Eines von Euren. Es riecht nach Wiese und ein wenig nach Pfeffer.' };
/** Aus eigenen Augen vor der Stange: aufhängen, heranholen, befühlen */
export class Vorrat extends Sicht {
  constructor(o) { super({ nah: .06, ...o }); this.h = o.h; this.nahe = -1; this.zz = 0; this.arm = 0; this.sx = this.xx = STEH[0]; const S = this.S; if (this.h < 5) { this.nimm(); this.sag('Fünf Bund in Eurem linken Arm. Zwischen den alten ist Platz. Tippt auf eine Lücke an der Stange. Wischen geht zur Seite.'); } else this.sag('Einer davon hat einem Menschen das Herz aus dem Takt gebracht. Tippt ein Bündel an, um es heranzuholen.'); this.leisteNeu(); void S; }
  nimm() { if (this.h >= 5) return; this.b = buendel('schaf', 20 + this.h); this.G.E.scene.add(this.b); this.arm = 0; }
  leisteNeu() { const S = this.S; if (this.nahe >= 0) { const q = S.B[this.nahe]; return this.knoepfe(['Zurück an die Stange', () => this.weg_()], ...(q?.art !== 'schaf' ? [['Das gehört nicht hierher', () => this.falsch(q)]] : [])); } this.knoepfe(...(this.h >= 5 && !this.o.such ? [['Fertig, alle fünf hängen', () => this.ende(1, 'fertig')]] : [['Später weiter', () => this.ende(0)]])); }
  weg_() { this.nahe = -1; this.leisteNeu(); this.sag(this.h < 5 ? 'Tippt auf eine Lücke an der Stange.' : this.o.such ? 'Tippt ein Bündel an, um es heranzuholen.' : 'Alle fünf hängen.'); }
  falsch(q) { if (q.i === FALSCH) return this.ende(1, 'gefunden'); this.sag({ salbei: '„Das ist Salbei“, sagt Walburga hinter Euch, ohne sich umzudrehen. „Den kennt sogar der Müller.“', kamille: 'Kamille gehört zu den Dingen, bei denen man sich nicht irren kann.', wall: 'Rau, glatter Rand, roter Faden. Aber zwei andere haben auch einen roten Faden.' }[q.art]); this.fehl = (this.fehl || 0) + 1; }
  /** Tippen wählt, Wischen lässt Euch vor der Stange zur Seite treten */
  druck(x, y) { this.t0 = [x, y]; this.vx = x; }
  tipp(x, y) {
    if (this.nahe >= 0 || this.haengt) return; const c = this.G.E.cam; let b = null, bd = 1e9; for (let i = 0; i < 10; i++) { const p = this.S.haken(i).add(V(0, -.2, 0)).project(c); if (p.z > 1) continue; const d = hypot((p.x * .5 + .5) * innerWidth - x, ((.5 - p.y * .5) * innerHeight - y) * .4); if (d < bd) { bd = d; b = i; } } if (b === null || bd > max(70, innerWidth * .1)) return; this.waehle(b);
  }
  waehle(i) { this.sx = clamp(hx(i) * .8 - .92 * .2, -1.6, -.2); if (this.S.B[i]) { this.nahe = i; this.zz = 0; this.G.A.play('grass1', { v: .5, rate: 1.3 }); this.sag(SEHT[this.S.B[i].art]); this.gesehen = (this.gesehen || 0) | 1 << i; this.leisteNeu(); } else if (this.h < 5 && this.b) { this.haengt = { i, t: 0, von: this.b.position.clone() }; this.leiste.replaceChildren(); } }
  arbeit(dt) {
    const S = this.S, G = this.G, s = this.o.steh; if (this.dr && this.t0 && this.zeiger) { const dx = this.zeiger[0] - this.vx; if (Math.abs(this.zeiger[0] - this.t0[0]) > 12) { this.zog = 1; if (this.nahe < 0 && !this.haengt) this.sx = clamp(this.sx - dx / innerWidth * 1.5, -1.6, -.2); } this.vx = this.zeiger[0]; } else if (this.t0) { const [x, y] = this.t0; this.t0 = null; if (!this.zog) this.tipp(x, y); this.zog = 0; }
    this.xx = damp(this.xx, this.sx, 4.5, dt); [s.x, s.z] = ort(this.xx, STEH[1]); G.pl.ry = s.ry;
    if (G.regie.auto === 1 && this.t > 1 && !this.haengt) { if (this.h < 5) { const i = FREI.find(i => !S.B[i]); this.waehle(i); } else if (this.nahe < 0) this.waehle(FALSCH); else if ((this.zz += dt) > 2) return this.falsch(S.B[this.nahe]); }
    this.arm = min(1, this.arm + dt / .7); if (this.haengt) { const h = this.haengt; h.t += dt / 1.15; if (h.t >= 1) { this.haengt = null; const m = this.b; this.b = null; S.dazu(h.i, 'schaf', m); this.h = S.D.h = (S.D.h || 0) + 1; G.A.play('cloth', { v: .5, rate: 1.4 }); this.nimm(); this.sag(this.h < 5 ? ['', 'Tippt auf die nächste Lücke.', 'Noch drei. Die Blätter der alten streifen Euren Handrücken.', 'Noch zwei.', 'Einer noch.'][this.h] : 'Alle fünf hängen. Es riecht nach Wiese, Rauch und etwas Bitterem.'); this.leisteNeu(); } }
  }
  /** Rechte Hand: trägt den Bund, hängt ihn ein, oder streicht über das Blatt */
  haende(dt, f) {
    const p = this.G.pl, S = this.S, ruhe = bei(p, .2, 1.28 + sin(this.t * 1.2) * .006, .42); let z = ruhe; const l = bei(p, -.24, 1.16, .3);
    if (this.haengt) { const h = this.haengt, k = smooth(0, 1, clamp(h.t / .8)), q = S.haken(h.i); z = h.von.clone().add(V(0, -.045, 0)).lerp(q.clone().add(V(0, -.045, .0)), k).addScaledVector(vorn(p.ry), -.07 * sin(k * PI) - .012); }
    else if (this.nahe >= 0) { const q = S.B[this.nahe], y = .5 + .5 * sin(this.t * 1.5), m = q.m; z = m.localToWorld(V(0, -.17 - .17 * y, 0)).addScaledVector(vorn(p.ry), -.105); }
    this.hz = this.hz ? this.hz.lerp(z, 1 - Math.exp(-dt * 9)) : z.clone(); const H = this.hz, vo = vorn(p.ry); if (this.nahe >= 0) { const t = this.fi.fuehr({ f, ry: p.ry }, H, l, 0, .1, dt); void t; } else fassen({ f, ry: p.ry }, H.clone().addScaledVector(vo, -.09).add(V(0, -.02, 0)), l, 0, .06); f.g.updateMatrixWorld(true);
    if (this.b) { this.b.position.copy(H).add(V(0, .045, 0)); this.b.rotation.set(0, p.ry + this.h, this.haengt ? 0 : .12 * sin(this.t * 1.7)); }
    if (!this.lb && this.h < 4) { this.lb = [0, 1, 2, 3].map(i => { const m = buendel('schaf', 40 + i); this.G.E.scene.add(m); return m; }); } this.lb?.forEach((m, i) => { m.visible = i < 4 - this.h; const o = bei(p, -.26 + i * .035, 1.2 + i * .03, .42 - i * .03); m.position.copy(o); m.rotation.set(-1.15, p.ry + .5 + i * .2, .5, 'YXZ'); });
    for (const k in S.B) { const q = S.B[k], n = this.nahe === q.i; q.k = damp(q.k || 0, n ? 1 : 0, 4, dt); const a = S.haken(q.i), e = this.G.E.cam.position, b = V(p.p.x, p.p.y + 1.83, p.p.z).addScaledVector(vo, .5); q.m.position.copy(a).lerp(b, q.k * .72); q.m.position.y = a.y + (b.y - a.y) * q.k * .8; q.m.rotation.y = q.ry * (1 - q.k) + (p.ry + PI + .15 + .5 * sin(this.t * .7)) * q.k; q.m.rotation.x = 0; void e; }
  }
  auge(hoch) { const p = this.G.pl, v = vorn(p.ry), n = this.k2 = damp(this.k2 || 0, this.nahe >= 0 ? 1 : 0, 3.2, .016), m = this.vorne(), pos = V(p.p.x, p.p.y + 1.62, p.p.z).addScaledVector(v, .02 - (hoch ? .3 : .12) * (1 - n)), a = m.add(V(0, -.27, 0)); if (n > .001 && this.nahe >= 0) this.zi = this.S.B[this.nahe].m.position.clone().add(V(0, -.235, 0)); if (this.zi) a.lerp(this.zi, n); return { pos, ziel: a, fov: hoch ? 72 - 14 * n : 62 - 14 * n }; }
  /** Stange gerade vor den Augen */
  vorne() { const [x, z] = ort(this.xx * .92 - .07, STANGE.z); return V(x, this.S.y0 + STANGE.y, z); }
  raeum() { this.b?.userData.weg(); this.b?.removeFromParent(); for (const m of this.lb || []) { m.userData.weg(); m.removeFromParent(); } for (const k in this.S.B) { const q = this.S.B[k]; q.k = 0; q.m.position.copy(this.S.haken(q.i)); q.m.rotation.set(0, q.ry, 0); } }
}
/** Augen zu: Man sieht nur, was der Finger gerade berührt hat, und auch das vergeht wieder */
export class Tasten extends Sicht {
  constructor(o) {
    super(o); this.ohne = 1; const c = this.c = document.createElement('canvas'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;background:#040302;opacity:0;transition:opacity 1.6s;pointer-events:none'; this.el.prepend(c); this.p.style.zIndex = this.leiste.style.zIndex = 2; requestAnimationFrame(() => { c.style.opacity = 1; }); this.p.style.color = '#e8d8b4'; this.M = document.createElement('canvas'); this.groesse(); this.runde = -2; this.gut = 0; this.saat = 1; this.lege('wall'); this.sag('„Augen zu. Das ist Wallwurz. Fahrt mit dem Finger darüber, erst über die Fläche, dann am Rand entlang.“').knoepfe(['Das nächste', () => this.lehre()]); }
  groesse() { const d = min(2, devicePixelRatio || 1) * .75, w = Math.round(innerWidth * d), h = Math.round(innerHeight * d); if (this.c.width === w && this.c.height === h) return false; this.c.width = this.M.width = w; this.c.height = this.M.height = h; this.dp = d; return true; }
  lege(art) { this.art = art; this.saat++; const w = this.c.width, h = this.c.height, B = min(w * .96, h * .82), H = h * .66; this.T = tastbild(art, Math.round(B), Math.round(H), this.saat); this.ox = (w - this.T.width) / 2; this.oy = h * (innerWidth < innerHeight ? .17 : .16); this.wi = art === 'hand' ? 0 : (R() - .5) * .9; this.M.getContext('2d').clearRect(0, 0, w, h); this.weg = 0; this.alt = null; this.G.A.play('grass0', { v: .3, rate: 1.4 }); }
  lehre() { this.runde++; this.lege('schelle'); this.sag('„Und das ist Waldschelle. Ihr merkt es, bevor Ihr es wisst.“').knoepfe(['Ich bin bereit', () => { this.runde = 0; this.naechste(); }]); }
  naechste() { const L = ['schelle', 'wall', 'salbei', 'schelle', 'wall'], art = this.runde === 0 ? 'wall' : this.runde === 1 ? 'schelle' : this.runde >= 4 ? 'hand' : L[R() * 3 | 0]; this.lege(art); if (art === 'hand') { this.sag('Sie schiebt Euch etwas anderes hin.').knoepfe(); return; } this.sag(['„Was ist das?“', '„Und das?“', '„Weiter.“', '„Eines noch.“'][this.runde]).knoepfe(['Wallwurz', () => this.rate('wall')], ['Waldschelle', () => this.rate('schelle')], ['Etwas anderes', () => this.rate('salbei')]); }
  rate(w) { if (this.warte > 0) return; if (this.weg < 160) return this.sag('„Ihr ratet. Erst fühlen.“'); if (w === this.art) { this.gut++; this.runde++; this.G.A.play('gem', { v: .18, rate: .9 }); this.sag(this.art === 'salbei' ? '„Salbei. Gut. Den hätte auch Eure Nase gewusst.“' : ['„Ja.“', '„Ja. Und wie schnell war das?“', '„Ja.“', '„Ja. Ihr habt nicht einmal gezögert.“'][min(3, this.gut - 1)]); } else { this.fehl = (this.fehl || 0) + 1; this.sag(this.art === 'schelle' ? '„Nein. Daran stirbt einer. Der Rand hat Kerben, wie eine kleine Säge.“' : this.art === 'wall' ? '„Nein. Das kratzt. Waldschelle kratzt nie.“' : '„Nein. Das ist halb so groß wie die anderen und runzlig.“'); } this.leiste.replaceChildren(); this.warte = 2.1; }
  /** Der Finger deckt auf; ältere Berührungen verblassen */
  arbeit(dt) {
    if (this.groesse()) this.lege(this.art); const g = this.M.getContext('2d'), k = this.dp; if (this.warte > 0) { if ((this.warte -= dt) <= 0) this.naechste(); }
    if ((this.vt = (this.vt || 0) + dt) > .12) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = `rgba(0,0,0,${this.warte > 0 ? .1 : .014})`; g.fillRect(0, 0, this.M.width, this.M.height); g.globalCompositeOperation = 'source-over'; this.vt = 0; }
    let z = this.dr && this.zeiger ? [this.zeiger[0] * k, this.zeiger[1] * k] : null; if (this.G.regie.auto === 1) { const u = this.t * .9; z = [this.c.width / 2 + sin(u * 5) * this.T.width * .16, this.oy + this.T.height * (.5 + .45 * sin(u))]; if (this.weg > 1500 && !(this.warte > 0)) { if (this.runde === -2) this.lehre(); else if (this.runde === -1) { this.runde = 0; this.naechste(); } else if (this.art !== 'hand') this.rate(this.art); } }
    if (z) { const a = this.alt || z, l = hypot(z[0] - a[0], z[1] - a[1]), n = max(1, Math.ceil(l / (7 * k))), r = (this.art === 'hand' ? 34 : 27) * k; for (let i = 1; i <= n; i++) { const x = a[0] + (z[0] - a[0]) * i / n, y = a[1] + (z[1] - a[1]) * i / n, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.62)'); q.addColorStop(.55, 'rgba(255,255,255,.34)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } this.weg += l / k; this.alt = z; this.ton(l / k, dt); } else this.alt = null; this.male();
    if (this.art === 'hand' && !this.zu) { if (this.weg > 900 && !this.w1) { this.w1 = 1; this.sag('Warm. Fünf Finger. An der Daumenkuppe eine Schwiele vom Schneiden.'); } if (this.weg > 1900) { this.zu = 1; this.sag('„So“, sagt Walburga. „Jetzt wisst Ihr, wie Ihr für mich ausseht.“').knoepfe(['Die Augen aufmachen', () => { this.c.style.opacity = 0; this.knoepfe(); this.G.regie.nach(1.2, () => this.ende(1)); }]); if (this.G.regie.auto === 1) this.G.regie.nach(1, () => this.ende(1)); } }
  }
  ton(l, dt) { if ((this.tz = (this.tz || 0) - dt) > 0 || l < 1.5) return; this.tz = .11; const [n, v, r] = { wall: ['grass2', .34, 2.3], schelle: ['cloth', .07, .6], salbei: ['grass0', .2, 1.8], hand: ['cloth', .05, .45] }[this.art]; this.G.A.play(n, { v: v * min(1, l / 14), rate: r, vary: .15 }); }
  male() { const c = this.c, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.drawImage(this.M, 0, 0); g.globalCompositeOperation = 'source-in'; const x = this.ox + this.T.width / 2, y = this.oy + this.T.height / 2; g.translate(x, y); g.rotate(this.wi * (innerWidth < innerHeight ? .35 : .6)); g.drawImage(this.T, -this.T.width / 2, -this.T.height / 2); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; }
  auge() { const p = this.G.pl; return { pos: V(p.p.x, p.p.y + 1.6, p.p.z), ziel: bei(p, 0, .95, .7), fov: 50 }; }
  raeum() { this.T = null; }
}
export class Ablauf extends Geschichte {
  get B() { return this.B_ ??= {}; }
  haken(i) { const [x, z] = ort(hx(i), STANGE.z); return V(x, this.y0 + STANGE.y - .012, z); }
  get y0() { return this.G.E.world.spots.kraeuterfrau.y; }
  get wal() { return this.G.people.find(p => p.id === 'walburga'); }
  dazu(i, art, m) { const g = m || buendel(art, i + 3); g.position.copy(this.haken(i)); const ry = i * 2.1 + 1; g.rotation.set(0, ry, 0); if (!m) this.G.E.scene.add(g); return this.B[i] = { i, art, m: g, ry }; }
  fort() { this.raeumStange(); this.film = 0; super.fort(); }
  raeumStange() { for (const k in this.B) { this.B[k].m.userData.weg(); this.B[k].m.removeFromParent(); } this.B_ = {}; this.sg?.removeFromParent(); this.sg = null; this.zeigt = null; }
  /** Die Stange unter dem Giebel hängt immer da, solange das Haus steht */
  immer(dt) {
    const G = this.G, st = this.st, d = this.d(HX, HZ); if (d > 90 || !heil(G)) { if (this.sg && G.beob?.o?.S !== this) this.raeumStange(); return; } const D = G.S.g?.kraeuter || {}, fertig = st === 99, soll = `${D.h || 0}|${+!!(D.los || fertig && !D.alt)}|${+!!(fertig && D.los)}`; if (this.zeigt === soll || G.beob?.o?.S === this) return; this.raeumStange(); this.zeigt = soll;
    const g = this.sg = new THREE.Group(), holz = new THREE.MeshStandardMaterial({ color: 0x5b4228, roughness: 1 }), [ax, az] = ort(STANGE.x0, STANGE.z), [bx, bz] = ort(STANGE.x1, STANGE.z), a = V(ax, this.y0 + STANGE.y, az), b = V(bx, this.y0 + STANGE.y, bz), l = a.distanceTo(b), m = new THREE.Mesh(new THREE.CylinderGeometry(.016, .02, l, 8), holz); m.position.copy(a).lerp(b, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); m.castShadow = true; g.add(m);
    for (const x of [STANGE.x0 + .06, STANGE.x1 - .06]) { const [wx, wz] = ort(x, STANGE.z - .2), k = new THREE.Mesh(new THREE.BoxGeometry(.05, .07, .46), holz); k.position.set(wx, this.y0 + STANGE.y - .055, wz); k.rotation.y = HR; k.castShadow = true; g.add(k); } G.E.scene.add(g);
    for (const [art, i] of HAENGT) if (!(i === FALSCH && (D.los || fertig && !D.alt))) this.dazu(i, art); for (let j = 0; j < (D.h || 0); j++) this.dazu(FREI[j], 'schaf'); if (fertig && D.los) for (const k in this.B) knoten(this.B[k].m);
  }
  // ---------- 3: aufhängen
  an3() { this.haengeplatz('Die Bündel aufhängen'); }
  haengeplatz(l) { const [x, z] = ort(...STEH); this.ex(x, z, l, () => this.spiel(), { r: 1.9, wenn: () => !this.G.beob && !this.film && !this.G.pl.tun }); }
  spiel() { const G = this.G, S = this, [x, z] = ort(...STEH); this.vr = new Vorrat({ S, steh: { x, z, ry: HR + PI }, h: this.D.h || 0, such: this.st === 4, ende: (ok, was) => { this.vr = null; if (!ok) return; G.save?.('auto', true); if (was === 'gefunden') { if (S.st === 4) S.D.spaet = 1; S.weiter(5); G.ui.note('Sagt es Walburga', ''); } else if (was === 'fertig') S.verpasst(); } }); }
  takt3(dt) { this.beobtakt(dt); }
  beobtakt(dt) { const b = this.G.beob; if (b?.o?.S === this) b.takt(dt); }
  // ---------- nicht gemerkt: Der Vater von Gundrun
  verpasst() {
    const G = this.G, w = this.wal, [gx, gz] = ort(2.6, 9.4), [wx, wz] = ort(.8, 5), y = this.y0; this.film = 1; if (G.E.sky.time < 5 || G.E.sky.time > 21) G.regie.uhr(9, 'klar');
    const L = PEOPLE.walburga.look, a = this.wl = this.stat(L, wx, wz, HR + .3, { n: 'Walburga', D: { r: 'Kräuterfrau' } }), g = this.gu = this.stat({ sex: 'f', outfit: 'gown', tex: 'b', gown: '#5a4a30', apron: '#a89878', hair: 'hairbuns', hairC: '#4a3420' }, gx, gz, atan2(wx - gx, wz - gz), { n: 'Gundrun', D: { r: 'Bäuerin' } }); const [zx, zz] = ort(1.5, 6.3); void w;
    this.K.szene([
      { d: 3.6, los: s => { if (!s) g.geh(zx, zz, 4.4, q => { q.steh('idle'); q.ry = atan2(wx - zx, wz - zz); }); }, v: [this.o(-2.2, 6.4, 1.7), this.o(-1.6, 6.6, 1.6)], a: [() => V(g.p.x, g.p.y + 1.2, g.p.z)], fov: [50, 44], wer: 'Gundrun', dabei: this.redet(g), t: '„Walburga! Walburga!“' },
      this.gross(g, 'Gundrun', 'Der Vater sieht gelbe Ringe um jedes Licht. Sein Herz läuft und bleibt stehen und läuft. Er hat doch nichts getrunken als deine Wallwurz!'),
      this.gross(a, 'Walburga', 'Von Wallwurz stolpert kein Herz. (Sie greift nach der Bank.) Warmes Wasser mit Salz. Er soll alles hergeben, was noch drin ist. Lauf!'),
      { d: 4.6, los: s => { if (!s) this.K.nach(.6, () => g.geh(...ort(3.4, 12), 4.6)); }, v: [this.o(-1.3, 7.1, 1.6), this.o(-1.1, 6.6, 1.65)], a: [() => V(a.p.x, a.p.y + 1.5, a.p.z)], fov: [46, 36], t: 'Gundrun läuft. Walburga sieht hinauf zur Stange. Sie sieht sehr lange hinauf.' }
    ], () => { if (this.aus) return; this.abraeum(this.wl, this.gu); this.wl = this.gu = null; this.film = 0; this.D.krank = G.E.sky.day; this.stell(...ort(-.4, 5.2), HR + PI); this.weiter(4); });
  }
  o(x, z, y) { return V(...((q) => [q[0], this.y0 + y, q[1]])(ort(x, z))); }
  get sperrt() { return !!this.film; }
  an4() { this.haengeplatz('Die Bündel noch einmal ansehen'); }
  takt4(dt) { this.beobtakt(dt); }
  // ---------- 6: Augen zu, an der Bank vor dem Haus
  tasten() {
    const G = this.G, [x, z] = ort(...BANK), [wx, wz] = ort(...WAL), ry = HR - PI / 2; G.talkEnd?.(); this.weiter(6); this.los(() => { this.film = 1;
      const a = this.wl = this.stat(PEOPLE.walburga.look, wx, wz, ry + .5, { n: 'Walburga', D: { r: 'Kräuterfrau' } }); a.fest = { x: wx, y: this.y0, z: wz, ry: ry + .55 }; this.stell(x, z, ry); this.blaetter(); this.K.szene([
        { d: 5, auf: 1, v: [this.o(5.6, 3.2, 1.75), this.o(5.2, 2.8, 1.65)], a: [this.o(3.2, 1, 1.1)], fov: [46, 40], t: 'An der Bank unter dem Fenster schiebt sie das Werkzeug zur Seite und legt Blätter hin, eins neben das andere.' },
        this.gross(a, 'Walburga', 'Ich sage nicht, welches. (Sie dreht zwei davon um.) Sonst fühlt Ihr mit den Ohren.')
      ], () => { if (this.aus) return; this.film = 0; new Tasten({ S: this, steh: { x, z, ry }, ende: ok => { if (!ok || this.aus) { this.abraeum(this.wl); this.wl = null; this.raeumBl(); return; } this.probe(); } }); });
    });
  }
  an6() { this.ex(...ort(...BANK), 'Die Augen zumachen', () => this.tasten(), { r: 2, wenn: () => !this.G.beob && !this.film && !this.wl }); }
  takt6(dt) { this.beobtakt(dt); }
  /** Sechs Blätter auf der Bank */
  blaetter() { this.raeumBl(); const g = this.bl = new THREE.Group(); ['wall', 'schelle', 'wall', 'salbei', 'wall', 'schelle'].forEach((art, i) => { const q = blatt(art), [x, z] = ort(3.0 + (i % 2) * .1, .26 + i * .26); q.rotation.y = HR + PI / 2 + (R() - .5) * .5; q.position.set(x, this.y0 + .915, z); g.add(q); }); this.G.E.scene.add(g); }
  raeumBl() { this.bl?.traverse(m => m.geometry?.dispose()); this.bl?.removeFromParent(); this.bl = null; }
  /** Jetzt sie: sechs von sechs, mit geschlossenen Augen */
  probe() {
    const G = this.G, a = this.wl, z = s => ({ y: 1.5, w: s, von: 1.75, bis: 1.5 }); this.film = 1; const zu = dt => { a.redet = 1; a.f?.mimic?.(dt, 1); if (a.f?.face) a.f.face.uFace.value.x = 1; }, still = dt => { a.f?.mimic?.(dt, 0); if (a.f?.face) a.f.face.uFace.value.x = 1; }; this.K.szene([
      { d: 4.8, v: [this.o(5.3, -.6, 1.6), this.o(5, -.3, 1.5)], a: [this.o(3.4, 1.4, 1.25)], fov: [46, 40], dabei: still, t: 'Dann dreht sie sich um, macht die Augen zu und hält Euch die offene Hand hin.' },
      this.gross(a, 'Walburga', 'Wallwurz. Wallwurz. Salbei, und zu früh geschnitten. Wallwurz. Waldschelle, die kommt ins Feuer.', { ...z(.5), dabei: zu }),
      this.gross(a, 'Walburga', '(Sie zögert.) Leinen. Ungewaschen. Das ist Euer Ärmel.', { ...z(-.45), dabei: zu }),
      { d: 3.6, v: [this.o(5.6, 3, 1.7), this.o(5.3, 2.7, 1.65)], a: [this.o(3.7, 1.1, 1.25)], fov: [44, 40], t: 'Sechs von sechs.' }
    ], () => { if (this.aus) return; this.abraeum(this.wl); this.wl = null; this.raeumBl(); this.film = 0; this.D.los = 1; this.D.tag = G.E.sky.day; const [x, z2] = ort(1.7, 6.5), [wx, wz] = ort(.8, 5); this.stell(x, z2, atan2(wx - x, wz - z2)); this.weiter(7); this.K.nach(.3, () => { const w = this.wal; if (w && !this.aus && this.st === 7 && !G.talkP) G.talk(w); }); });
  }
  los(f) { this.K.nach(.1, f); }
  aus7(offen) { const G = this.G; G.setFlag('walaugen', offen ? 'offen' : 'still'); G.give('heil', 3); G.give('kraft', 1); this.ende(offen ? 'Walburga hat es allen gesagt. Seitdem halten ihr die Leute Blätter unter die Nase, um zu sehen, ob es stimmt. Es stimmt.' : 'In Walburgas Fäden sind jetzt Knoten. Wer fragt, bekommt zur Antwort, das halte besser.', { titel: 'Mit den Fingern', xp: 130 }); this.zeigt = null; }
  tod() { this.film = 0; }
}
export function einbau(PE, QU) {
  Object.assign(QU.kraeuter.st, { 3: { t: 'Hängt die fünf Bund zu den anderen an die Stange vor Walburgas Haus.', m: 'kraeuterfrau' }, 4: { t: 'Ein Bündel an Walburgas Stange ist nicht, was es sein soll. Findet es.', m: 'kraeuterfrau' }, 5: { t: 'Sagt Walburga, was Ihr an der Stange gefunden habt.', m: 'kraeuterfrau' }, 6: { t: 'Macht an Walburgas Bank die Augen zu.', m: 'kraeuterfrau' }, 7: { t: 'Redet mit Walburga.', m: 'kraeuterfrau' } });
  const W = PE.walburga, K = W.nodes, S0 = W.start, da = G => heil(G) && Q(G); W.gone = (g0 => G => !!Q(G)?.wl || !!g0?.(G))(W.gone); W.start = G => da(G) && ({ 3: 'haengt', 4: 'such', 5: 'zeig', 6: 'bank', 7: 'sechs' })[G.q('kraeuter')] || (G.q('kraeuter') > 2 && G.q('kraeuter') < 99 ? 'dank' : S0(G));
  const dk = K.dank.o[0]; dk.if = G => G.q('kraeuter') <= 2; K.dank.o.push({ l: 'Habt Dank.', if: G => G.q('kraeuter') > 2, do: G => { G.give('heil', 3); G.give('kraft', 1); G.xp(60); (G.S.g.kraeuter ??= {}).alt = 1; G.setQ('kraeuter', 99); }, end: 1 });
  const hin = K.haupt.o.find(o => o.to === 'dank'); hin.to = 'riecht'; K.haupt.o.splice(K.haupt.o.indexOf(hin), 1, { ...hin, if: G => hin.if(G) && da(G) }, { ...hin, to: 'dank', if: G => hin.if(G) && !da(G) });
  Object.assign(K, {
    riecht: { t: '(Sie nimmt den ersten Bund und hält ihn sich unter die Nase, nicht vor die Augen.) Frisch und ungequetscht. Hängt sie mir zu den anderen, dort an die Stange neben der Tür. Zum Trocknen, mit dem Kopf nach unten. Ich komme nicht mehr gut hinauf.', o: [{ l: 'Das mache ich.', do: G => { G.take('kraut', 5); (G.S.g ??= {}).kraeuter = { h: 0 }; G.setQ('kraeuter', 3); }, end: 1 }] },
    haengt: { t: 'An die Stange, wo Platz ist. Und fragt mich nicht nach den Farben, die Fäden sagen Euch, was es ist. Blau ist Salbei, gelb Kamille, rot Wallwurz.', o: [{ l: 'Was ist Wallwurz?', to: 'wallwurz' }, { l: 'Ich hänge sie auf.', end: 1 }] },
    wallwurz: { t: 'Für Knochen, die wieder zusammenwollen, und für den Husten der Alten. (Sie sieht knapp an Euch vorbei.) Ein Blatt wie eine Katzenzunge. Das verwechselt keiner.', o: [{ l: 'Ich hänge sie auf.', end: 1 }] },
    such: { t: 'Ich habe jeden einzelnen Bund selbst gebunden. (Sie sieht zur Stange, aber nicht genau dorthin.) Seht Ihr nach. Bitte.', o: [{ l: 'Rot sind drei.', to: 'rot' }, { l: 'Ich sehe nach.', end: 1 }] },
    rot: { t: 'Drei, ja. Alle drei Wallwurz. Rau wie eine Katzenzunge, der Rand glatt. Wenn einer davon anders ist, dann holt ihn herunter.', o: [{ l: 'Ich sehe nach.', end: 1 }] },
    zeig: { t: G => G.S.g.kraeuter.spaet ? 'Und? Welcher?' : 'Hängen sie? Dann bekommt Ihr jetzt Eure Tränke.', o: [{ l: 'Der hier hat einen roten Faden und ist keine Wallwurz.', to: 'zeig2' }] },
    zeig2: { t: 'Natürlich ist das Wallwurz. Ich habe sie selbst geschnitten, unten am Bach.', o: [{ l: 'Fühlt.', to: 'zeig3' }] },
    zeig3: { t: '(Sie nimmt ein Blatt zwischen zwei Finger. Sie sagt lange nichts.) Das ist weich.', o: [{ l: 'Und der Rand hat Zähne.', to: 'zeig4' }] },
    zeig4: { t: G => 'Waldschelle. Im ersten Jahr, ohne Blüte. Wer davon trinkt, dem stolpert das Herz, und er sieht gelbe Ringe. ' + (G.S.g.kraeuter.spaet ? '(Sie lässt das Blatt los.) Gundruns Vater ist achtundsiebzig. Er hat mich getauft gesehen.' : 'Morgen wollte Gundrun davon für ihren Vater holen.'), o: [{ l: 'Ihr habt es nicht gesehen.', to: 'loch' }] },
    loch: { t: '(Sie sieht knapp an Euch vorbei.) In der Mitte ist ein Loch. Seit der Fastenzeit. Wenn ich Euch ansehe, habt Ihr kein Gesicht. Wenn ich danebensehe, habt Ihr ein halbes.', o: [{ l: 'Wer weiß davon?', to: 'wer' }, { l: 'Ihr müsst aufhören.', to: 'auf' }, { l: 'Eure Finger haben es sofort gewusst.', to: 'finger' }] },
    wer: { t: 'Der Salbei.', o: [{ l: 'Ihr müsst aufhören.', to: 'auf' }, { l: 'Eure Finger haben es sofort gewusst.', to: 'finger' }] },
    auf: { t: 'Und dann? Die nächste Kräuterfrau sitzt in Heppenheim, einen halben Tag weit, und die verkauft gemahlene Kreide.', o: [{ l: 'Eben haben Eure Finger es sofort gewusst.', to: 'finger' }] },
    finger: { t: 'Die wissen es seit vierzig Jahren. Ich habe ihnen nur nicht zugehört. Ich hatte ja Augen. (Sie denkt nach.) Kommt mit an die Bank. Wenn das gehen soll, dann muss es bei einem gehen, der es nicht kann. Ihr zuerst.', o: [{ l: 'Und was soll ich tun?', to: 'finger2' }] },
    finger2: { t: 'Die Augen zumachen.', o: [{ l: '[Die Augen zumachen]', do: G => Q(G).tasten(), end: 1 }] },
    bank: { t: 'Dort drüben, an der Bank unter dem Fenster. Augen zu, Hand flach. Ich lege Euch etwas hin.', o: [{ l: '[Mitgehen]', do: G => Q(G).tasten(), end: 1 }, { l: 'Gleich.', end: 1 }] },
    sechs: { t: '(Sie macht die Augen auf und sieht wieder knapp an Euch vorbei.) Rot sehe ich noch. Rot hat mir nichts genützt. Ich mache Knoten in die Fäden. Einen für Salbei, zwei für Kamille, drei für Wallwurz.', o: [{ l: 'Und für die Waldschelle?', to: 'keinen' }, { l: 'Soll es im Dorf jemand wissen?', to: 'wissen' }] },
    keinen: { t: 'Für die gibt es keinen Knoten. Die kommt mir nicht mehr an die Stange.', o: [{ l: 'Soll es im Dorf jemand wissen?', to: 'wissen' }] },
    wissen: { t: 'Das frage ich Euch.', o: [{ l: 'Sagt es ihnen selbst. Dann wissen sie, warum Ihr an allem riecht.', to: 'offen' }, { l: 'Von mir erfährt es keiner.', to: 'still' }] },
    offen: { t: 'Am Sonntag nach der Kirche. (Sie nickt.) Wenn sie dann wegbleiben, seid Ihr schuld. Hier, Eure Tränke. Zählt nach. Ich habe es schon getan.', o: [{ l: 'Lebt wohl.', do: G => Q(G).aus7(1), end: 1 }] },
    still: { t: 'Gut. (Sie nickt ungefähr in Eure Richtung.) Euch erkenne ich übrigens am Gang. Ihr tretet links fester auf. Hier, Eure Tränke.', o: [{ l: 'Lebt wohl.', do: G => Q(G).aus7(0), end: 1 }] }
  });
  const h0 = K.haupt.t; K.haupt.t = G => { const f = G.S.fl.walaugen, h = typeof h0 === 'function' ? h0(G) : h0; if (!f || !heil(G)) return h; return (f === 'offen' ? ['Bleibt stehen. Links fester als rechts. Ihr seid es.', 'Gestern hat mir der Müller ein Eichenblatt hingelegt und gefragt, was das ist. Ich habe gesagt: ein Müller, dem langweilig ist.', 'Sie kommen wieder. Erst aus Neugier, jetzt mit Husten.'] : ['Bleibt stehen. Links fester als rechts. Ihr seid es.', 'Alle fragen, wozu die Knoten gut sind. Ich sage, das hält besser. Es stimmt sogar.', 'Die Leute sagen, ich sei gründlicher geworden. Ich rieche jetzt an allem. Auch an den Leuten.'])[(G.E.sky.day + 1) % 3]; }; K.haupt.o.unshift({ l: 'Wie geht es Gundruns Vater?', to: 'vater', if: G => G.S.fl.walaugen && G.S.g.kraeuter?.krank !== undefined });
  K.vater = { t: 'Er sitzt wieder auf seiner Bank und beschwert sich. Gelb sind nur noch die Birnen. (Sie wird leiser.) Ich bringe ihm jede Woche etwas. Er schüttet es weg, sagt Gundrun. Recht hat er.', o: [{ l: 'Er lebt.', to: 'haupt' }] };
}
const f = G => G.S.fl.walaugen;
export const folgen = {
  gerede: [['dorf', G => f(G) === 'offen', ['Die Walburga sieht nichts mehr, und seitdem macht sie keine Fehler. Erkläre mir das einer.', 'Ich habe ihr einen Kiesel in die Hand gelegt. Sie hat gesagt, der sei vom Rhein und ich solle arbeiten gehen.']], ['dorf', G => f(G) === 'still', ['Walburga macht jetzt beim Binden die Augen zu. Sie sagt, sie betet.', 'An Walburgas Fäden sind Knoten. Meine Frau meint, das ist ein Zauber. Meine Frau meint das bei vielem.']], ['dorf', G => G.S.g?.kraeuter?.krank !== undefined && f(G), ['Gundruns Vater hat drei Tage gelbe Ringe gesehen. Er sagt, der Pfarrer hatte auch einen.']]]
};
void ART; void max;
