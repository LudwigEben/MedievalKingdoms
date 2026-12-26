// Himmelszeichen: Nebensonnen, Sternschnuppen, Nordlicht, Komet, Sonnenfinsternis, Mondhof und Blitze, dazu die Leute, die stehen bleiben und hinaufsehen
import * as THREE from 'three';
import { clamp, damp, dampA, dist2, smooth, wrapA } from './util.js'; import { AUF, UNTER } from './sky.js'; import { naehe } from './geschichten/vorzeichen.js';
const V3 = THREE.Vector3, R = Math.random, PI = Math.PI;
const RUFE = {
  sonnen: ['Drei Sonnen! Seht doch, drei!', 'Eine links, eine rechts. Welche ist die richtige?', 'Das gibt einen neuen König. Oder drei.', 'Mutter, wer zieht denn die anderen beiden?', 'Vater Unser, der du bist im Himmel … und die da auch.'],
  nord: ['Der Himmel blutet.', 'Das ist Worms. Worms brennt! … Nein. Das ist höher als Worms.', 'Kommt ins Haus! Alle ins Haus!', 'Es knistert nicht einmal.', 'Schön ist es. Darf man das sagen?'],
  finster: ['Die Sonne! Etwas frisst die Sonne!', 'Läutet! Läutet doch!', 'Seht nicht hin! Seht nicht hin!', 'Ich habe das Geld zurückgegeben! Ich gebe es zurück!', 'Die Hühner gehen schlafen. Mitten am Tag.', 'Heilige Maria, bitt für uns.'],
  licht: ['Da! Da ist sie wieder!', 'Sie hat es überlebt. Wir auch.', 'Ich habe nicht geweint. Das war der Wind.', 'So. Und wer melkt jetzt?'],
  komet: ['Der Stern mit dem Schweif steht immer noch da.', 'Er zeigt nach Osten. Auf die Bergstraße.', 'Jede Nacht ein Stück länger.'] };
export class Himmelszeichen {
  constructor(G) {
    this.G = G; this.t = 3; this.an = null; this.sn = [0, 0]; this.nst = 6; this.blick = null; this.B = []; G.E.sky.onThunder = () => this.blitz(); G.E.sky.onBlitz = () => this.blitz(1);
    this.bm = new THREE.MeshBasicMaterial({ color: new THREE.Color(5.5, 6.2, 8), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
  }
  get da() { return this.an?.k; }
  /** Freier Augenblick unter offenem Himmel */
  frei() { const G = this.G, p = G.pl; return !G.regie.S && !G.beob && !G.talkTo && !p.dead && !(p.combat > 0) && p.p.y > -20 && G.E.indoor < .2 && G.S.fl.prolog !== 1 && !G.regie.A.some(a => a.sperrt || a.lang) && !G.gesch.sperrt; }
  reset() { const k = this.G.E.sky; this.an = null; this.blick = null; k.finster = 0; k.halt = null; this.S0 = this.G.S; for (const n of ['uHa', 'uNo', 'uMh', 'uKo']) k.u[n].value = 0; k.u.uS1.value.w = k.u.uS2.value.w = 0; }
  update(dt) {
    const G = this.G, k = G.E.sky, u = k.u; if (this.S0 !== G.S) this.reset(); const H = G.S.himmel ??= {}, T = k.time; for (const b of [...this.B]) { b.t += dt; const a = b.t < .07 ? 1 : b.t < .13 ? .25 : b.t < .22 ? 1 : Math.max(0, 1 - (b.t - .22) / .22); b.m.material.opacity = a; if (b.t > .46) { G.E.scene.remove(b.m); b.m.geometry.dispose(); b.m.material.dispose(); this.B.splice(this.B.indexOf(b), 1); } }
    this.sterne(dt); const klar = 1 - smooth(.55, .85, k.cloud), nh = naehe(G);
    // Der Komet wächst, je näher die Schlacht rückt; danach ist er fort
    u.uKo.value = damp(u.uKo.value, nh >= 2 || G.S.fl.heerda && !G.S.fl.schlachtsieg ? [0, 0, .45, .8, 1.15][nh] || 1.25 : 0, .2, dt); if (u.uKo.value > .3 && !H.komet && k.night > .8 && klar > .5 && this.frei()) { H.komet = k.day; G.ui.banner('Ein Stern mit einem Schweif', 'Er steht im Westen über dem Rhein und bewegt sich nicht.'); this.gaffen(u.uKd.value, 26, 'komet', .2); }
    u.uMh.value = damp(u.uMh.value, (k.day * 7 % 3 === 1 ? 1 : 0) * smooth(.2, .4, k.cloud) * smooth(.8, .5, k.cloud), .2, dt);
    if (this.blick && (this.blick.t -= dt) <= 0) this.blick = null; if (this.blick) this.rufen(dt);
    if (this.an) return this['tu_' + this.an.k](dt, this.an.t += dt, H);
    if ((this.t -= dt) > 0) return; this.t = 2.5; if (!this.frei()) return;
    // sonntags nicht: da gehen alle zur Messe
    if (!H.sonnen && k.day % 7 && k.day >= 2 && T > AUF + 1.6 && T < 9.6 && k.rain < .05 && (G.S.lvl > 1 || k.day > 2)) return this.los('sonnen');
    if (H.sonnen && k.day % 7 && k.day - H.sonnen >= 11 && T > 6.6 && T < 8.6 && k.rain < .05 && R() < .1) return this.los('sonnen');
    if ((!H.nord && k.day >= 5 || H.nord && k.day - H.nord >= 9 && R() < .06) && (T > 22 || T < 2.4) && k.rain < .05) return this.los('nord');
    if (!H.finster && k.day >= 8 && T > 16 && T < 17.2 && k.rain < .05 && G.S.lvl >= 4) return this.los('finster');
  }
  los(k) { const s = this.G.E.sky; this.an = { k, t: 0 }; (this.G.S.himmel ??= {})[k] = s.day; s.halt = 'klar'; if (s.weather !== 'klar') s.setWeather('klar'); }
  ende() { this.an = null; this.G.E.sky.halt = null; }
  // ---------- Nebensonnen
  tu_sonnen(dt, t) { const G = this.G, s = G.E.sky, u = s.u; u.uHa.value = smooth(4, 22, t) * smooth(135, 110, t) * smooth(.75, .5, s.cloud); if (t > 15 && !this.an.b) { this.an.b = 1; if (!(G.pl.combat > 0)) G.ui.banner('Drei Sonnen', 'Links und rechts der Sonne steht je eine zweite. Ein Ring verbindet sie.'); this.gaffen(s.u.uDisc.value, 60, 'sonnen', .25); } if (t > 136) { u.uHa.value = 0; this.ende(); } }
  // ---------- Nordlicht
  tu_nord(dt, t) { const G = this.G, u = G.E.sky.u; u.uNo.value = smooth(3, 30, t) * smooth(200, 165, t) * (.8 + .2 * Math.sin(t * .21)); if (t > 16 && !this.an.b) { this.an.b = 1; if (!(G.pl.combat > 0)) G.ui.banner('Der Himmel brennt', 'Im Norden stehen rote Säulen über den Bergen. Sie bewegen sich, und man hört nichts.'); this.gaffen(new V3(0, .5, -1).normalize(), 110, 'nord', .45); } if (t > 201) { u.uNo.value = 0; this.ende(); } }
  // ---------- Sonnenfinsternis: vierzig Sekunden hinein, sechzehn schwarz, dreißig hinaus
  tu_finster(dt, t) {
    const G = this.G, s = G.E.sky, u = s.u, a = this.an, A = 42, B = 58, C = 92, pl = G.pl.p; const p = t < A ? -1 + t / A : t < B ? 0 : (t - B) / (C - B); u.uFp.value = t < A || t >= B ? p : (t - A) / (B - A) * .024 - .012; const e = Math.abs(p); s.finster = t > C ? 0 : clamp(e < .012 ? 1 : 1 - Math.pow(e, .8)); if (s.finster > .94 && e > .02) s.finster = Math.min(s.finster, .985);
    const sag = (z, f) => { if (t > z && !a['s' + z]) { a['s' + z] = 1; f(); } };
    sag(5, () => { G.ui.banner('Etwas stimmt nicht', 'Das Licht wird dünn. Die Schatten haben zu scharfe Ränder.'); G.A.play('wind', { v: .5, rate: .6 }); });
    sag(14, () => { this.gaffen(u.uDisc.value, 80, 'finster', .55); G.A.play('heulen', { v: .22, rate: .9 }); }); sag(26, () => { this.glocken = 0; G.A.play('birds', { v: .7, rate: .8 }); }); sag(36, () => { const h = G.hund; if (h?.p) G.A.play('whine', { v: .8, x: h.p.x, z: h.p.z }); });
    if (t > 24 && t < 74 && (this.glocken = (this.glocken || 0) - dt) < 0) { this.glocken = 2.4; G.A.play('glocke', { v: .35, rate: .92 }); }
    sag(A - 1.2, () => { G.A.play('grollen', { v: .5, rate: .5 }); if (this.frei()) this.film(); }); sag(B, () => { G.A.play('choral', { v: .35 }); if (this.blick) this.blick.k = 'licht'; if (!G.regie.S) G.ui.banner('Ein Funke', 'Am Rand der schwarzen Scheibe springt das Licht auf.'); }); sag(C, () => { G.xp(40); G.ui.note('Der Tag geht weiter, als wäre nichts gewesen', ''); });
    if (t > C) { s.finster = 0; this.ende(); }
  }
  /** Zwei ruhige Einstellungen auf die schwarze Sonne, wenn der Platz es zulässt */
  film() {
    const G = this.G, p = G.pl.p, d = G.E.sky.u.uDisc.value.clone(), h = new V3(d.x, 0, d.z).normalize(), T = G.E.terrain, frei = v => { for (const y of [0, .12, -.1]) { const e = new V3(d.x, Math.max(.06, d.y + y - .12), d.z).normalize(); if (G.E.phys.ray(v, e, 90) < 88) return false; } return !G.E.room(v.x, v.y, v.z) && !G.E.world.linden.some(b => { const x = b[0] - v.x, z = b[1] - v.z, l = x * h.x + z * h.z; return l > -3 && l < 34 && Math.abs(x * h.z - z * h.x) < 5 + l * .1; }); }; let a = null; for (let r = 3; r < 46 && !a; r += 3.5) for (let i = 0; i < 12 && !a; i++) { const x = p.x + Math.sin(i * .524 + r) * r, z = p.z + Math.cos(i * .524 + r) * r; if (Math.abs(T.height(x, z) - p.y) > 5) continue; const v = new V3(x, T.height(x, z) + .8, z); if (frei(v)) a = v; } if (!a) return;
    const b = a.clone().addScaledVector(h, .7), ziel = v => new V3().copy(v).addScaledVector(d, 60).add(new V3(0, -9, 0)); G.pl.ry = Math.atan2(h.x, h.z);
    G.regie.szene([{ d: 7.5, auf: 1, v: [a, b], a: [ziel(a), ziel(b)], fov: [58, 50], t: 'Am Nachmittag, zur Vesper, wird es Nacht. Ein schwarzes Loch steht dort, wo die Sonne war, und ringsum glüht der Rand der Welt.' }, { d: 7, zu: 1, v: [b, b], a: [new V3().copy(b).addScaledVector(d, 60), new V3().copy(b).addScaledVector(d, 60)], fov: [24, 17], t: 'Kein Hund bellt. Kein Vogel. Irgendwo sagt einer sehr leise einen Namen.' }], () => { }, 'm_dunkel');
  }
  // ---------- Sternschnuppen: einzelne in jeder klaren Nacht, viele in der Laurentiusnacht
  get regen() { const s = this.G.E.sky, d = s.day - (s.time < 12 ? 1 : 0); return this.viele > 0 || d % 12 === 4 && (s.time > 21.6 || s.time < 3.6); }
  sterne(dt) {
    const G = this.G, s = G.E.sky, u = s.u; if (this.viele > 0) this.viele -= dt; for (let i = 0; i < 2; i++) { const S = u['uS' + (i + 1)].value, L = this.sn[i]; if (!L) { S.w = 0; continue; } L.t += dt / L.d; if (L.t >= 1.25) { this.sn[i] = 0; S.w = 0; continue; } const k = Math.min(1, L.t), v = new V3().copy(L.a).addScaledVector(L.r, L.w * k).normalize(), z = new V3().copy(L.a).addScaledVector(L.r, L.w * Math.max(0, L.t * 1.05 - L.l)).normalize(); S.set(v.x, v.y, v.z, L.h * smooth(0, .15, L.t) * smooth(1.25, .8, L.t)); u['uT' + (i + 1)].value.copy(z); }
    if (s.night < .85 || s.cloud > .7) return; if ((this.nst -= dt) > 0) return; const V = this.regen; this.nst = this.viele > 0 ? .25 + R() * .6 : V ? .5 + R() * 2.2 : 12 + R() * 30; const i = this.sn[0] ? 1 : 0; if (this.sn[i]) return; this.schnuppe(i, V);
  }
  schnuppe(i, V) { const c = this.G.pl.cam.yaw + PI, y = (R() < .75 ? this.G.E.cam.getWorldDirection(new V3()) : new V3(Math.sin(c), 0, Math.cos(c))), az = Math.atan2(y.x, y.z) + (R() - .5) * 1.1, h = .42 + R() * .6, a = y.y > .4 ? y.clone().add(new V3(R() - .5, R() - .5, R() - .5).multiplyScalar(.8)).normalize() : new V3(Math.sin(az), h, Math.cos(az)).normalize(), rad = V ? new V3(-.3, .8, -.5).normalize() : new V3(R() - .5, .4 + R(), R() - .5).normalize(), r = new V3().subVectors(a, rad); r.addScaledVector(a, -r.dot(a)).normalize(); if (r.y > .15) r.y *= -1; const gross = R() < .14, w = .2 + R() * .3; if (a.y + r.y * w < .16) { r.y = (.16 - a.y) / w; r.addScaledVector(a, -r.dot(a)).normalize(); } this.sn[i] = { a, r, w, l: .75 + R() * .35, d: gross ? 1.5 : .45 + R() * .5, h: gross ? 1.9 : .6 + R() * .6, t: 0 }; }
  // ---------- Blitze
  /** still: Szene hat Licht und Donner schon ausgelöst, es fehlt nur die Ader */
  blitz(still) {
    const G = this.G, c = G.E.cam.position, nah = R() < .25, D = nah ? 90 + R() * 60 : 160 + R() * 190, y = G.E.cam.getWorldDirection(new V3()), az = Math.atan2(y.x, y.z) + (R() < .6 ? (R() - .5) * 1.2 : (R() - .5) * 6.28), X = c.x + Math.sin(az) * D, Z = c.z + Math.cos(az) * D, u = G.E.sky; u.blD = new V3(X - c.x, 55 + R() * 40, Z - c.z); if (c.y > -20) {
      const P = [], rt = new V3(Math.cos(az), 0, -Math.sin(az)), Y0 = G.E.terrain.height(clamp(X, -395, 395), clamp(Z, -395, 395)) - 1, Y1 = 100 + R() * 40, br = (p, q, w0, w1) => { const s = rt, a = [p.x - s.x * w0, p.y, p.z - s.z * w0], b = [p.x + s.x * w0, p.y, p.z + s.z * w0], e = [q.x - s.x * w1, q.y, q.z - s.z * w1], f = [q.x + s.x * w1, q.y, q.z + s.z * w1]; P.push(...a, ...b, ...e, ...b, ...f, ...e); };
      const ast = (p, dy, sp, n, w) => { let o = p.clone(); for (let i = 0; i < n; i++) { const q = o.clone(); q.y -= dy / n * (.7 + R() * .6); const s = (R() - .5) * sp; q.x += rt.x * s; q.z += rt.z * s; if (i === n - 1 && w > .5) q.y = Y0; br(o, q, w * (1 - i / n * .5), w * (1 - (i + 1) / n * .5)); if (w > .4 && i > 1 && R() < .3) { const g = R() < .5 ? 1 : -1; let k = q.clone(), v = w * .42; for (let j = 0; j < 5; j++) { const m = k.clone(); m.y -= 4 + R() * 6; m.x += rt.x * g * (3 + R() * 6); m.z += rt.z * g * (3 + R() * 6); br(k, m, v, v * .7); v *= .7; k = m; } } o = q; } }; ast(new V3(X, Y1, Z), Y1 - Y0, D * .09, 15, D * .0026);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const m = new THREE.Mesh(g, this.bm.clone()); m.frustumCulled = false; m.renderOrder = 6; G.E.scene.add(m); this.B.push({ m, t: 0 }); }
    if (still) return; setTimeout(() => G.A.play('thunder', { v: nah ? 1 : .75 - D / 900, rate: nah ? 1.1 : .75 + R() * .2 }), D / .34); u.flash = nah ? 1.5 : .8;
  }
  // ---------- Leute
  /** Alle im Umkreis sehen nach dir; angst: Anteil derer, die beten oder sich ducken */
  gaffen(dir, t, k, angst = 0) { this.blick = { d: new V3().copy(dir), t, k, angst, n: 1.5 }; this.nr = (this.nr || 0) + 1; }
  rufen(dt) { const b = this.blick; if ((b.n -= dt) > 0) return; b.n = 5 + R() * 4; const G = this.G; if (G.talkTo || G.regie.S || G.pl.combat > 0) return; const L = G.people.filter(p => p.gz > 0 && !p.off && !p.beast && dist2(p.p.x, p.p.z, G.pl.p.x, G.pl.p.z) < 26), p = L[R() * L.length | 0]; if (p) { const W = RUFE[b.k]; b.i = (b.i ?? R() * W.length | 0) + 1; G.ui.bark(p, W[b.i % W.length], 1); } }
  gafft(p, dt, d) {
    const b = this.blick, G = this.G; if (!b || d > 50 || p.schlaeft || G.talkTo === p || G.pl.combat > 0 || p.drin || !p._f) { if (p.gz) { p.gz = 0; p.gn = 0; if (!p.schlaeft && p._f) p.pose(p.mode); } return false; }
    if (p.gn !== this.nr) { p.gn = this.nr; p.gw0 = R() * 2.5; p.innen = !!G.E.room(p.p.x, p.p.y + .6, p.p.z); p.ga = R() < b.angst ? (R() < .55 ? 'fold' : 'crouch') : 'idle'; p.gz = 0; } if (p.innen) return false; if (p.gw0 > 0) { p.gw0 -= dt; return false; }
    const az = Math.atan2(b.d.x, b.d.z), an = p.f.an; if (!p.gz) an.stop(.25); p.gz = 1; if (!p.seat) { p.ry = dampA(p.ry, az, 3.5, dt); an.base(p.ga, .35, p.ga === 'crouch' ? .5 : 1); } p.lk = damp(p.lk || 0, 1, 3, dt); if (p.vis(d)) { p.anim(dt, d); p.sync(); if (d < 40 && p.ga !== 'fold') p.f.look(wrapA(az - p.ry), Math.min(.75, Math.asin(clamp(b.d.y, -1, 1)) + .1), p.lk); } p.sync(); return true;
  }
}
const vor = (k, n = 3) => G => { const d = G.S.himmel?.[k]; return d !== undefined && G.E.sky.day - d >= 0 && G.E.sky.day - d <= n && G.zeichen.da !== k; };
/** Was die Leute danach erzählen, und die Laurentiusnacht auf der Schafweide */
export const HIMMEL = {
  id: 'himmel',
  folgen: {
    gerede: [
      ['dorf', vor('sonnen'), ['Drei Sonnen hat es gehabt! Und trotzdem ist die Wäsche nicht trocken geworden.', 'Drei Sonnen heißt drei Könige. Einer reicht mir schon.']], ['stadt', vor('sonnen'), ['Der Kaiser und seine beiden Söhne, das waren die drei Sonnen. Sagt der Bader. Der Bader sagt viel.']], ['schenke', vor('sonnen'), ['Ich habe vier Sonnen gesehen. Aber ich war auch schon seit gestern hier.']],
      ['dorf', vor('nord'), ['In der Nacht hat der Himmel geblutet. Heute früh war er wieder heil. Keiner hat etwas gemerkt, sagt der Schultheiß. Wir standen alle neben ihm.']], ['stadtwache', vor('nord'), ['Wir haben Feueralarm gegeben. Für den Himmel. Fragt nicht.']], ['burg', vor('nord'), ['Rote Lanzen am ganzen Nordhimmel. Und dann dieser Friede. Mir war ein ordentlicher Angriff lieber.']], ['kloster', vor('nord'), ['Bruder Ekbert schreibt es in die Annalen. Er braucht dafür sehr viel rote Tinte.']],
      ['dorf', vor('finster', 5), ['Ich habe in der Finsternis alles gestanden. Laut. Und dann ist es wieder hell geworden.', 'Die Hühner haben zweimal gelegt. Man soll nicht undankbar sein.', 'Dietz hat geweint. Dietz! Er sagt, ihm sei die Sonne ins Auge gefallen.']], ['stadt', vor('finster', 5), ['Im Dom von Worms sollen sie alle Kerzen angezündet haben. Alle! Was das kostet!', 'Zwei haben im Dunkeln geheiratet, weil sie dachten, es sei das Ende. Jetzt müssen sie es ihren Eltern sagen.']], ['kloster', vor('finster', 5), ['Der Mond ist vor die Sonne getreten. Das steht bei Beda. Ich habe es allen erklärt. Währenddessen habe ich unter dem Pult gelegen.']], ['schilfleute', vor('finster', 5), ['Als es dunkel wurde, hat Ida gesagt: Merkt euch das. Genau so müssen wir sein. Da, und keiner sieht uns.']], ['feld', vor('finster', 5), ['Mein Ochse ist einfach heimgegangen. Er war der Klügste von uns allen.']], ['schenke', vor('finster', 5), ['Adelheid hat ausgerufen: letzte Runde. So schnell hat hier noch keiner bezahlt.']],
      ['dorf', G => G.S.himmel?.komet && naehe(G) >= 2, ['Der Schweifstern steht wieder da. Er sieht aus wie eine Rute, sagt der Pfarrer. Ich finde, wie ein Besen. Es kehrt jemand.']], ['burgwacht', G => G.S.himmel?.komet && naehe(G) >= 2, ['Der Vogt sagt, der Stern sei für uns. Drüben im Ried sagt sicher auch einer, er sei für sie.']]],
    neues: [
      { id: 'hi_ava', wer: 'ava', wenn: vor('finster', 6), t: 'Das hatten wir schon einmal. Da war ich fünf. Alle haben geschrien, und meine Mutter hat gesagt: Ava, hol die Gänse rein. Und dann war es vorbei, und die Gänse waren drin. Mehr kann man an so einem Tag nicht tun.', o: ['Ein guter Rat.', 'Und die Rüben?'] },
      { id: 'hi_gebhard', wer: 'gebhard', wenn: vor('finster', 6), t: 'Einundvierzig Beichten an einem Nachmittag. Ich weiß jetzt, wer die Kerzen nicht bezahlt hat, wer dem Müller auf den Fuß getreten ist und wo das Schwein von Heinrich geblieben ist. (Er setzt sich.) Sagt der Sonne, einmal im Leben genügt.', o: ['Und was tut Ihr mit dem Schwein?', 'Ruht Euch aus.'] },
      { id: 'hi_sigehard', wer: 'sigehard', wenn: vor('finster', 6), t: 'Der Mond läuft unter der Sonne hindurch wie ein Mensch unter einer Lampe. So steht es in den Büchern, seit den Griechen. Ich wusste es also. (Er sieht zum Fenster.) Es hat mir nicht im Geringsten geholfen.', o: ['Mir auch nicht.', 'Kann man es berechnen?'] },
      { id: 'hi_ida', wer: 'ida', wenn: vor('nord', 4), t: 'Heute Nacht haben sie alle hinaufgesehen. Alle! Die Wachen auf dem Burcheldon, die am Zoll, sogar Brun. Vier Kähne Salz sind in der Zeit den Fluss hinuntergefahren. (Sie lächelt.) Der Himmel steht nicht auf unserer Seite. Aber er lenkt ab.', o: ['Ihr habt nicht hinaufgesehen?'] },
      { id: 'hi_michel', wer: 'michel', wenn: vor('sonnen', 4), t: 'Ich habe die linke Sonne zuerst gesehen! Ich! Sie gehört jetzt mir. Wendel sagt, dann muss ich sie auch füttern.', o: ['Was fressen Sonnen denn?', 'Sorg gut für sie.'] }],
    szenen: [
      { id: 'hi_laurenz', x: -84, z: 112.6, r: 70, wenn: G => G.zeichen.regen && G.E.sky.night > .7 && G.E.sky.rain < .1, auf(S) {
        const G = S.G, W = P => G[P]?.D.look; S.mann(W('wendel'), -82.3, 117.9, PI + .12, 'idle', 'Wendel', ['Zweiundvierzig. Dreiundvierzig. Die Schafe zähle ich heute nicht.', 'Man nennt sie die Tränen des Laurentius. Er wurde auf einem Rost gebraten. Da darf man weinen.', 'Legt Euch dazu. Das Gras kostet nichts.']); S.mann(W('michel'), -81, 117.7, PI - .2, 'idle', 'Michel', ['Da! Und da! Und DA!', 'Ich habe mir neun Sachen gewünscht. Eine davon ist ein Drache.', 'Wenn man es verrät, gilt es nicht. Ich will ein Pferd. Mist.']);
        for (const [m] of S.L) m.leg?.(); const e = { x: -83.6, z: 117.6, y: G.E.terrain.height(-83.6, 117.6), r: 1.9, label: 'Sich ins Gras legen', wenn: () => G.S.himmel.wunsch !== G.E.sky.day, f: () => liegen(G) }; G.extra.push(e); S.L.push([{ weg() { } }, e]); } }] } };
/** Auf dem Rücken im Gras: ein Himmel voller Sternschnuppen und ein Wunsch */
function liegen(G) {
  const s = G.E.sky, z = G.zeichen, x = -83.6, w = 117.6, y = G.E.terrain.height(x, w), P = (a, b, c) => new V3(x + a, y + b, w + c); G.S.himmel.wunsch = s.day; z.viele = 24; z.nst = 0; G.pl.place(x, w, 0); s.setWeather('klar'); s.cloud = Math.min(s.cloud, .3);
  const mehr = () => { z.nst = Math.min(z.nst, .7); }; G.pl.ry = PI; G.pl.f.an.once('death', { fade: .01, hold: true, from: 1.6, speed: .01 });
  G.regie.szene([{ d: 6, auf: 1, v: [P(1.3, 2.8, .75), P(1.3, 3.6, .7)], a: [P(1.3, 0, 1.15)], fov: [52, 52], wer: 'Michel', t: '„Man muss ganz flach liegen. Dann fällt man nach oben.“', dabei: mehr }, { d: 9, v: [P(0, 1.2, 0), P(0, 1.2, 0)], a: [P(-2, 13, -9), P(2, 13, -8)], fov: [66, 72], wer: 'Wendel', t: '„Jede ist eine Träne, heißt es. Dafür ist es sehr schön.“', dabei: mehr }, { d: 6, zu: 1, v: [P(0, 1.2, 0), P(0, 1.2, 0)], a: [P(2, 13, -8), P(4, 13, -9)], fov: [72, 60], t: 'Eine fällt langsamer als die anderen. Groß genug für einen Wunsch.', dabei: mehr, los: () => { const a = new V3(3.5, 13.5, -7).normalize(), r = new V3(.35, -.75, -.5); r.addScaledVector(a, -r.dot(a)).normalize(); z.sn[0] = { a, r, w: .42, l: .9, d: 4.6, h: 2.6, t: 0 }; G.A.play('gem', { v: .25, rate: .6 }); } }], () => { G.pl.f.an.stop(.3);
    const F = G.S.fl, A = (l, k, t) => ({ l, do: () => { F.wunsch = k; G.xp(30); G.ui.note(t, 'gut'); }, end: 1 }); G.gesch.neunstein.sprich(G.michel, { a: { t: 'Und? Was habt Ihr Euch gewünscht? … Nein! Nicht sagen! Doch, sagt es! Nein!', o: [A('[Frieden]', 'frieden', 'Ihr habt Euch Frieden gewünscht'), A('[Geld]', 'geld', 'Ihr habt Euch Geld gewünscht. Man soll genau wünschen.'), A('[Dass jemand wiederkommt]', 'jemand', 'Ihr habt an jemanden gedacht'), { l: 'Einen Drachen.', do: () => { F.wunsch = 'drache'; G.xp(30); G.ui.note('Michel ist jetzt Euer Freund. Für immer, sagt er.', 'gut'); }, end: 1 }] } });
  }, 'm_wunder');
}
