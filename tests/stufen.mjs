// Jede Aufgabe in jeder Stufe: betreten, speichern, neu laden, weiterlaufen. Meldet Ausnahmen und Unterschiede vor und nach dem Laden. node tests/stufen.mjs [teil von] [teile] oder node tests/stufen.mjs id
import { bot } from './bot.mjs'; const { b, p, ev, errs } = await bot({ g: 'leistung', w: 320, h: 200 }); const a = process.argv[2], n = +process.argv[3] || 1, T0 = Date.now(); let F = 0, Z = 0;
const L = await ev(() => { const G = __game.G; G.er.ruhe = true; G.regie.aus = false; G.E.r.render = () => { }; const S = G.snapshot(); S.lvl = 8; S.gold = 300; S.fl.prolog = 2; S.fl.held = 'arnulf'; window.__S = JSON.stringify(S); const o = []; for (const k in G.QUESTS) for (const s of Object.keys(G.QUESTS[k].st)) o.push([k, +s]); return o; });
const teil = L.filter(([k], i) => a && isNaN(+a) ? k === a : a ? i % n === +a : true);
for (const [k, st] of teil) {
  const r = await ev(async ([k, st]) => {
    const G = __game.G, bild = () => ({ ex: G.extra.map(e => typeof e.label === 'function' ? 'f' : e.label).sort(), st: G.statisten.map(s => s.n || '?').sort(), f: G.foes.filter(f => !f.dead).length, q: G.q(k) }); const lauf = s => { for (let i = 0; i < s * 10; i++) __game.step(.1); };
    const weiter = () => { for (let i = 0; i < 12 && G.regie.S; i++) { G.regie.skip?.(); lauf(.3); } if (G.talkTo) G.talkEnd?.(); __game.ui.close?.(); };
    try {
      G.start(JSON.parse(__S)); lauf(.2); G.setQ(k, st); const P = G.marker(k); if (P) { const y = P.y ?? 0; G.pl.place(P.x + 2.4, P.z + 1.2, 0, y > -900 ? y + .2 : undefined); G.pl.cam.init = 0; }
      G.setQ(k, st); lauf(1.2); await new Promise(r => setTimeout(r, 5)); weiter(); if (G.q(k) !== st) return { neu: G.q(k) }; const A = bild(), s = JSON.stringify(G.snapshot()); if (s.length > 60000) return { gross: s.length };
      G.start(JSON.parse(s)); lauf(1.6); await new Promise(r => setTimeout(r, 5)); weiter(); const B = bild(); lauf(.5); const d = {}; if (B.q !== A.q) d.q = [A.q, B.q]; for (const w of ['ex', 'st']) { const f = A[w].filter(x => !B[w].includes(x)), n = B[w].filter(x => !A[w].includes(x)); if (f.length || n.length) d[w] = { fehlt: f, neu: n }; } if (Math.abs(A.f - B.f) > 1) d.f = [A.f, B.f]; return Object.keys(d).length ? d : null;
    } catch (e) { return { FEHLER: e.message, wo: (e.stack || '').split('\n').slice(1, 4).map(s => s.replace(/.*\/js\//, '').trim()) }; }
  }, [k, st]).catch(e => ({ FEHLER: e.message.slice(0, 200) }));
  Z++; if (r) { console.log(r.FEHLER ? 'FEHLER' : 'Hinweis', k, st, JSON.stringify(r).slice(0, 420)); if (r.FEHLER) F++; } if (errs.length) { console.log('ERR', k, st, errs.splice(0).slice(0, 2)); F++; }
}
console.log(`${Z} Stufen in ${((Date.now() - T0) / 1000) | 0} s, ${F} Fehler`); console.log(F ? F + ' FEHLER' : 'alles ok'); await b.close(); process.exit(F ? 1 : 0);
