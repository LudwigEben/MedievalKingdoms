// Sackgassen: Laden ohne Neustart der Seite, Aufwachen nach einem Tod, Abbruch zwischen zwei Teilen. node tests/sackgassen.mjs [laden|tod|teile|einzeln]
import { spiel } from './hilfe.mjs';
const was = process.argv[2] || 'alle', an = k => was === 'alle' || was === k, { ok, ev, step, ende, acht, warte } = await spiel(); await acht();
await ev(() => { const G = __game.G; G.er.ruhe = true; G.acht.ruhe = 999;
  /** Aufgabe auf eine Stufe setzen und dort stehen */
  window.auf = (id, st, x, z) => { G.S.q[id] = { st, n: 0 }; if (x !== undefined) G.pl.place(x, z, 0); __game.step(.2); return G.gesch[id]; };
  window.laden = () => { G.start(JSON.parse(JSON.stringify(G.snapshot()))); G.er.ruhe = true; __game.step(.2); };
  window.wach = async () => { G.gesch.tod(); for (const f of G.foes) f.remove(); G.foes = []; G.pl.combat = 0; __game.step(.3); };
  window.ort = n => G.E.world.spots[n]; });
if (an('laden')) {
  ok('Eiche: Laden nach dem Morgen gibt die Fesseln wieder frei', await ev(() => { const G = __game.G, a = auf('eiche', 2, -190, -190); Object.assign(a, { morgen: 1, ab: 1, frei: 1 }); laden(); const b = G.gesch.eiche; return b.st === 2 && !b.morgen && !b.ab && !!b.gero && b.los.wenn(); }), await ev(() => { const b = __game.G.gesch.eiche; return [b.st, b.morgen, b.ab, !!b.gero]; }));
  ok('Eiche: Der Felsen löst wieder etwas aus', await ev(() => { const a = auf('eiche', 1); a.fertigSchau = 1; laden(); return !a.fertigSchau; }));
  ok('Hirsch: Auftritt wieder möglich', await ev(() => { delete __game.G.S.q.eiche; const a = auf('hirsch', 2, 0, -200); a.auf = 1; laden(); return a.st === 2 && !a.auf && !!a.hi; }));
  ok('Fehde: Rutger ansprechbar', await ev(() => { delete __game.G.S.q.hirsch; const a = auf('fehde', 5, -140, 60); a.alarm = 1; a.erg = 1; laden(); return a.st === 5 && !a.alarm && !!a.ru; }));
  ok('Herzog: Der Bär steht wieder auf', await ev(() => { delete __game.G.S.q.fehde; __game.G.S.g.herzog = { ek: 1, bien: 1 }; const a = auf('herzog', 5, 0, 0); laden(); const r = a.D.bien; delete __game.G.S.q.herzog; __game.step(.2); return r === 0; }));
  ok('Klassenfelder bleiben', await ev(() => __game.G.gesch.eiche.bleibt3 === 2 && __game.G.gesch.fehde.bleibt5 === 4 && __game.G.gesch.eiche.id === 'eiche'));
}
if (an('tod')) {
  for (const [id, st] of [['schlacht', 2], ['schlacht', 3], ['ordnung', 5]]) {
    const r = await ev(async ([id, st]) => { const G = __game.G; G.S.fl.schlachtsieg = id === 'sturm' ? 'ried' : 'ordnung'; G.S.fl.partei = id === 'sturm' ? 'ried' : 'ordnung'; const a = auf(id, st); for (let i = 0; i < 30; i++) __game.step(.5); const vor = a.lebend.length; await wach(); for (let i = 0; i < 30; i++) __game.step(.5); const nach = a.lebend.filter(f => G.foes.includes(f)).length, geister = a.lebend.filter(f => !G.foes.includes(f)).length, e = [vor, nach, geister, a.st]; delete G.S.q[id]; __game.step(.3); return e; }, [id, st]);
    ok(`${id} ${st}: Nach dem Aufwachen stehen echte Gegner da`, r[2] === 0 && r[1] > 0, r); await warte(60);
  }
  ok('Sturm: Tod im Zweikampf mit Dietwin', await ev(async () => { const G = __game.G; G.S.fl.schlachtsieg = 'ried'; const a = auf('sturm', 3); a.duell(); __game.step(1); const v = a.lebend.length; await wach(); const r = v === 1 && a.st === 3 && a.fig.includes(a.dw) && !a.lebend.length; delete G.S.q.sturm; __game.step(.3); return r; }));
  ok('Ordnung: Die Leitern kommen nach einem Tod wieder', await ev(async () => { const G = __game.G; G.S.fl.schlachtsieg = 'ordnung'; G.regie.auto = 1; const a = auf('ordnung', 3); a.los3 = 1; a.ln = 5; await wach(); console.log("LL", a.st, a.ln); const r = a.st === 3 && (a.ln || 0) < 3 || [a.st, a.ln, a.los3]; G.regie.auto = 0; G.regie.leer(); delete G.S.q.ordnung; __game.step(.3); return r; }) === true);
  ok('Eiche: Tod mit befreitem Gero', await ev(async () => { const a = auf('eiche', 2, -190, -190); a.befreit(); __game.step(1); await wach(); return a.st === 2 && !!a.gero && !a.frei && a.los.wenn(); }));
  ok('Hirsch: Tod gegen Merten', await ev(async () => { delete __game.G.S.q.eiche; const a = auf('hirsch', 3, 60, -300); a.kampf(); __game.step(1); await wach(); return a.st === 3 && !a.mWeg && a.fig.includes(a.me); }));
  ok('Fehde: Tod im Zweikampf mit Rutger', await ev(async () => { delete __game.G.S.q.hirsch; const a = auf('fehde', 4, -140, 60); a.zweikampf(); __game.step(1); await wach(); const r = a.st === 4 && !a.alarm && a.fig.includes(a.ru); delete __game.G.S.q.fehde; __game.step(.2); return r; }));
}
if (an('teile')) {
  const f = (q, fl) => ev(([q, fl]) => { const G = __game.G; G.regie.aus = true; G.gesch.immer = true; for (const k of ['siegel', 'wille', 'lager', 'schlacht', 'ordnung', 'sturm']) delete G.S.q[k]; for (const k of q) G.S.q[k] = { st: 99, n: 0 }; Object.assign(G.S.fl, { bestochen: 0, schlachtsieg: null }, fl); laden(); for (let i = 0; i < 12; i++) { __game.step(.5); G.regie.update?.(.5); } return Object.fromEntries(['wille', 'lager', 'ordnung', 'sturm'].map(k => [k, G.q(k)])); }, [q, fl]);
  let r = await f(['siegel'], { seitenwissen: 1 }); ok('Zwischen erstem und zweitem Teil', r.wille > 0, r); r = await f(['siegel', 'wille'], { seitenwissen: 1 }); ok('Zwischen zweitem und drittem Teil', r.lager > 0, r);
  r = await f(['siegel', 'wille', 'lager', 'schlacht'], { schlachtsieg: 'ordnung' }); ok('Nach der Schlacht: Ordnung', r.ordnung > 0 && !r.sturm, r); r = await f(['siegel', 'wille', 'lager', 'schlacht'], { schlachtsieg: 'ried' }); ok('Nach der Schlacht: Sturm', r.sturm > 0 && !r.ordnung, r);
  ok('Alte Spielstände ohne Vorgeschichte bleiben beendet', await ev(() => { const G = __game.G; delete G.S.q.wille; G.S.fl.prolog = 0; laden(); for (let i = 0; i < 10; i++) __game.step(.5); const r = !G.q('wille'); G.S.fl.prolog = 2; return r; }));
  ok('Offene Dienste schließen sich nach der Schlacht', await ev(() => { const G = __game.G; for (const k of ['lohn', 'sensen', 'zeuge', 'burgplan']) G.S.q[k] = { st: k === 'burgplan' ? 4 : 1, n: 0 }; G.give('sold', 1, 1); G.S.fl.schlachtsieg = 'ordnung'; G.gesch.lager.vorbei(); return ['lohn', 'sensen', 'zeuge', 'burgplan'].every(k => G.q(k) === 99) && !G.has('sold') && !!G.S.te.lohn; }));
}
if (an('einzeln')) {
  await ev(() => { const G = __game.G; G.regie.aus = false; for (const k of Object.keys(G.S.q)) delete G.S.q[k]; laden(); });
  ok('Odalrich gibt die Urkunde auch später heraus', await ev(() => { const G = __game.G, P = G.odalrich.D; G.S.q.urkunde = { st: 2, n: 0 }; G.S.q.wille = { st: 5, n: 0 }; const a = P.start(G); G.S.fl.odalrichTot = 1; const b = G.sigehard.D.nodes, o = (b.haupt.o || []).find(o => o.to === 'utot'); const r = a === 'uhol' && o.if(G) && !!b.utot; delete G.S.fl.odalrichTot; delete G.S.q.wille; delete G.S.q.urkunde; return r; }));
  ok('Gebhard sieht die Glocke an, auch wenn er geht', await ev(() => { const G = __game.G; G.S.q.glocke = { st: 4, n: 0 }; G.S.q.eisen = { st: 99, n: 0 }; (G.S.g.eisen ??= {}).geb = 'geht'; const r = G.gebhard.D.start(G); delete G.S.q.glocke; delete G.S.q.eisen; G.S.g.eisen = {}; return r === 'g4'; }), 0);
  ok('Heinrichs Gespräch ist nach einem Nein wieder frei', await ev(() => { const G = __game.G, P = G.heinrich.D; G.S.q.sensen = { st: 1, n: 0 }; G.S.q.fehde = { st: 3, n: 0 }; const a = P.start(G); P.nodes.sen2.o[0].do(G); const b = P.start(G); delete G.S.q.sensen; delete G.S.q.fehde; return (a === 'sen' || a === 'haupt') && b !== 'sen'; }));
  ok('Geleit kommt auch ohne Überfall an', await ev(() => { const G = __game.G, a = auf('geleit', 1, -100, 43); a.r.p.set(-100, G.E.terrain.height(-100, 43), 43); __game.step(.3); const r = !!a.sch; delete G.S.q.geleit; __game.step(.2); return r; }));
  ok('Der schwarze Reiter kommt wieder', await ev(() => { const G = __game.G; G.S.fl.reiter = 3; delete G.S.q.reiter; G.er.beginn(); return G.S.fl.reiter === 2; }));
  ok('Nachfolger sind zu sehen', await ev(() => { const G = __game.G, p = G.rufus, W = G.gewalt; W.S.tot.rufus = { t: G.E.sky.day, n: p.D.n, neu: null, g: 0 }; p.tot = 1; p.hidden = true; G.E.sky.day++; W.fristen(); const r = !p.hidden && !p.tot; delete W.S.tot.rufus; return r; }));
  ok('Mahltag legt die Handgriffe nur einmal an', await ev(() => { const G = __game.G, W = G.E.world; auf('rad', 8); const a = G.gesch.rad, q = a.P(0, 0, -6); G.pl.place(q.x, q.z, 0); __game.step(1); const n = G.extra.length; for (let i = 0; i < 60; i++) __game.step(1 / 30); const r = [n, G.extra.length]; delete G.S.q.rad; G.S.g.rad = {}; __game.step(.2); return r[1] - r[0] < 3 && a !== undefined || r; }) === true);
  ok('Alma kommt beim Reisen mit', await ev(async () => { const G = __game.G; G.S.q.pferd = { st: 2, n: 0 }; G.S.track = 'pferd'; const m = G.marker(); G.ross.place(-200, 0, 0); const t = G.travel('dorf'); for (let i = 0; i < 12; i++) { __game.step(.3); await new Promise(r => setTimeout(r, 120)); } await t; const d = Math.hypot(G.ross.p.x - G.pl.p.x, G.ross.p.z - G.pl.p.z); delete G.S.q.pferd; return m === G.ross.p && d < 6; }));
}
await ende();
