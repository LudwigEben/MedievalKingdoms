// Regen: Volk stellt sich unter und kommt danach wieder hervor, Leute mit festem Weg eilen
import { bot } from './bot.mjs'; const { b, ev, errs } = await bot({ g: 'leistung' });
const r = await ev(() => {
  const G = __game.G, E = G.E, wetter = (w, r) => { E.sky.setWeather(w); E.sky.gewitter = false; E.sky.cloud = r ? .96 : .3; E.sky.rain = r; }, lauf = s => { for (let i = 0; i < s * 10; i++) __game.step(.1); };
  E.sky.time = 11; G.pl.place(92, 58, .6, E.phys.ground(92, 58, 3.2)); lauf(3); const vor = G.people.filter(n => n.unter).length; wetter('regen', 1); lauf(26); const L = G.people.filter(n => n.unter), steh = L.filter(n => n.unter === 2);
  const drin = steh.filter(n => E.room(n.p.x, n.p.y + .6, n.p.z)).length, wand = Math.max(0, ...steh.map(n => Math.min(...G.schauer.stellen().map(s => Math.hypot(s.x - n.p.x, s.z - n.p.z))))), doppelt = new Set(steh.map(n => n.p.x.toFixed(1) + '|' + n.p.z.toFixed(1))).size !== steh.length;
  const g = G.people.find(n => n.D.tag && !n.tot && G.tagwerk.netz(n.p) && !E.room(n.p.x, n.p.y + .6, n.p.z)); let eile = null; if (g) { g.route = [[g.p.x + 9, g.p.y, g.p.z]]; g.ri = 0; g.neu = G.tagwerk.eintrag(g); g.tempo = 1.3; g.et = -1; G.tagwerk.lauf(g, .05); eile = g.nassT; }
  wetter('klar', 0); lauf(9); const nach = G.people.filter(n => n.unter).length; return { vor, unter: L.length, steh: steh.length, drin, wand: +wand.toFixed(2), doppelt, eile, nach };
}); console.log(JSON.stringify(r)); await b.close();
const ok = r.vor === 0 && r.steh >= 4 && r.drin === 0 && r.wand < .05 && !r.doppelt && r.eile === 1.3 && r.nach === 0 && !errs.length; console.log(errs.slice(0, 3), ok ? 'ok' : 'FEHLER'); process.exit(ok ? 0 : 1);
