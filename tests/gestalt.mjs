// Bildfehler suchen: betritt jede Stufe jeder Aufgabe und meldet verzerrte Gliedmaßen, schwebende oder versunkene Figuren, Leute, die ineinander oder in Wänden stehen, und ungültige Lagen.
// node tests/gestalt.mjs [teil] [teile]  oder  node tests/gestalt.mjs id
import { bot } from './bot.mjs'; const { b, ev, errs } = await bot({ g: 'leistung', w: 320, h: 200 }); const a = process.argv[2], n = +process.argv[3] || 1; let Z = 0, M = 0;
const L = await ev(() => {
  const G = __game.G; G.er.ruhe = true; G.regie.aus = false; G.E.r.render = () => { }; const S = G.snapshot(); S.lvl = 8; S.gold = 300; S.fl.prolog = 2; S.fl.held = 'arnulf'; window.__S = JSON.stringify(S);
  window.pruefe = () => {
    const G = __game.G, P = G.pl.p, o = [], n = s => s.n || s.def?.n || s.id || s.kind || '?', nah = p => p && Math.hypot(p.x - P.x, p.z - P.z) < 90, W = [];
    const L = [...G.statisten.map(s => ['Statist', s]), ...G.people.filter(q => !q.hidden && !q.off).map(s => ['Person', s]), ...G.critters.map(s => ['Tier', s])].filter(([, s]) => s.f?.g?.visible && nah(s.p));
    G.E.scene.updateMatrixWorld(true);
    for (const [k, s] of L) {
      const p = s.p, w = s.f.g.position.clone(); if (![p.x, p.y, p.z].every(Number.isFinite)) { o.push(`${k} ${n(s)}: Lage ungültig`); continue; }
      let max = 0, wer = ''; s.f.g.traverse(b => { if (!b.isBone) return; const e = b.matrixWorld.elements, d = Math.hypot(e[12] - w.x, e[13] - w.y, e[14] - w.z); if (!(d < 4.2) && !(d < max)) { max = d; wer = b.name; } }); if (wer) o.push(`${k} ${n(s)}: ${wer} ${(+max).toFixed(1)} m entfernt`);
      if (s.f.g.getWorldScale) { const q = s.f.g.parent; if (q !== G.E.scene) continue; }
      if (s.mount || s.fest || s.fest2 || s.starr || s.seat || s.liegt || s.klettert || s.traeger || s.auf0 || s.reitet || s.hin || s.flug || s.schwebt) continue; const an = s.f.an?.cur || '', one = s.f.an?.one?.k || ''; if (/sit|schlaf|lie|tot|death|swim|ride|plant/.test(an + one + (s.mode || ''))) continue;
      const bo = G.E.phys.ground(p.x, p.z, p.y + .7); if (Number.isFinite(bo)) { const d = p.y - bo; if (d > .3 || d < -.35) o.push(`${k} ${n(s)}: ${d > 0 ? 'schwebt' : 'versunken'} ${d.toFixed(2)} m bei ${p.x.toFixed(1)},${p.z.toFixed(1)}`); }
      if (k !== 'Tier') { const q = { x: p.x, y: p.y, z: p.z }; if (G.E.phys.push(q, .12, 1.6) && Math.hypot(q.x - p.x, q.z - p.z) > .1) o.push(`${k} ${n(s)}: steht in einem Hindernis bei ${p.x.toFixed(1)},${p.z.toFixed(1)}`); }
      for (const [k2, t, tp] of W) if (Math.hypot(tp.x - p.x, tp.z - p.z) < .28 && Math.abs(tp.y - p.y) < 1) o.push(`${k} ${n(s)} und ${k2} ${n(t)} stehen ineinander bei ${p.x.toFixed(1)},${p.z.toFixed(1)}`); W.push([k, s, p]);
    }
    return o;
  };
  const o = []; for (const k in G.QUESTS) for (const s of Object.keys(G.QUESTS[k].st)) o.push([k, +s]); return o;
});
const teil = L.filter(([k], i) => a && isNaN(+a) ? k === a : a ? i % n === +a : true), gesehen = new Set();
for (const [k, st] of teil) {
  const r = await ev(async ([k, st]) => {
    const G = __game.G, R = new Set(), lauf = s => { for (let i = 0; i < s * 10; i++) __game.step(.1); }; try {
      G.start(JSON.parse(__S)); lauf(.2); G.setQ(k, st); const P = G.marker(k); if (P) { const y = P.y ?? 0; G.pl.place(P.x + 2.4, P.z + 1.2, 0, y > -900 ? y + .2 : undefined); G.pl.cam.init = 0; } G.setQ(k, st); lauf(1);
      for (let i = 0; i < 14; i++) { for (const f of pruefe()) R.add((G.regie.S ? 'Film: ' : '') + f); if (G.regie.S) { const S = G.regie.S, j = S.i; for (let q = 0; q < 60 && G.regie.S === S && S.i === j; q++) { __game.step(.1); if (q > 14) G.regie.tippen?.(); } } else lauf(.5); if (i % 4 === 3) await new Promise(r => setTimeout(r, 3)); }
      if (G.talkTo) G.talkEnd?.(); __game.ui.close?.(); return [...R];
    } catch (e) { return ['FEHLER ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).map(s => s.replace(/.*\/js\//, '').trim()).join(' < ')]; }
  }, [k, st]).catch(e => ['FEHLER ' + e.message.slice(0, 200)]);
  Z++; for (const x of r) { const s = x.replace(/-?\d+(\.\d+)?/g, '#'); if (gesehen.has(s)) continue; gesehen.add(s); M++; console.log(k, st, '·', x); }
}
console.log(Z, 'Stufen geprüft,', M, 'Meldungen'); if (errs.length) console.log(errs.slice(0, 5)); await b.close(); process.exit(errs.length ? 1 : 0);
