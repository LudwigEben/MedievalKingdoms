// Spielstand aus der Zeit vor dem Prolog: Rückblende, dann Fortsetzung am alten Ort. node tests/altstand.mjs [siegel-stufe]
import { spiel } from './hilfe.mjs';
const N = +(process.argv[2] || 8), { ok, ev, step, bild, bis, film, wahl, q, fl, ende, warte } = await spiel();
const a = await ev(N => { const G = __game.G, S = G.S; S.q.siegel = { st: N, n: 0 }; delete S.fl.prolog; delete S.fl.held; S.gold = 77; G.pl.place(20, 60, 1); G.E.sky.time = 15.5; __game.step(.3); const s = G.snapshot(); G.regie.aus = false; __game.ohneFilm = false; __game.load(s); return [s.hero, s.day]; }, N);
ok('Rückblende', await film('rueck') >= 5); await film('nacht'); await wahl('Ich war es nicht', 'dem Vogt', 'Winzige', 'Lindenau also', 'Danke, Hartwig'); ok('Geächtet', await bis(() => __game.G.S.fl.prolog === 2)); await warte(900); await step(1);
const b = await ev(() => { const G = __game.G; return [G.pl.p.x, G.pl.p.z, G.E.sky.time, G.E.sky.day, G.S.gold, G.S.fl.buerge_burg, G.S.fl.buerge_dorf, G.S.fl.held, G.pl.f.g.visible]; }); console.log(b); ok('Ort', Math.hypot(b[0] - a[0].x, b[1] - a[0].z) < 3, [a, b]); ok('Uhr', Math.abs(b[2] - 15.5) < .3 && b[3] === a[1], b); ok('Geld', b[4] === 77); ok('Siegel', await q('siegel') === N); await bild('weiter');
if (N === 99) { await step(5); ok('Zweiter Teil', await film('kap') >= 6); ok('Wille', await bis(() => __game.G.q('wille') === 1)); }
await ende();
