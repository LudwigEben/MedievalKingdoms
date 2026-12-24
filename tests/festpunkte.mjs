// Festpunkte: node tests/festpunkte.mjs
import { spiel } from './hilfe.mjs';
const { ok, ev, step, bild, ende, acht, warte } = await spiel(); await acht();
const ruhig = () => ev(() => { const G = __game.G; G.S.seite = 0; G.S.hp = 40; G.regie.uhr(11, 'klar'); G.pl.place(-60, 180, 0); G.acht.ruhe = 999; G.er.ruhe = true; for (let i = 0; i < 80; i++) __game.step(1); return [G.ring.length, G.S.sec]; });
console.log(await ruhig());
const sek = await ev(() => __game.G.S.sec);
await ev(() => { const G = __game.G, f = new G.foeKlasse(G, 'raeuber', G.pl.p.x + 6, G.pl.p.z, { grp: 'x', idx: 0 }); f.frei = 1; G.foes.push(f); f.alert(); __game.step(.5); });
const f = await ev(() => { const F = __game.G.festS; return F && [F.fest, F.sec, F.hp, __game.G.pl.maxHp]; }); console.log(sek, f); ok('Festpunkt vor dem Kampf, 20 bis 130 Sekunden zurück', f && f[0] === 'Vor dem Kampf' && sek - f[1] >= 20 && sek - f[1] < 130, f); ok('Nicht halb tot', f && f[2] >= f[3] * .49);
await ev(() => { const G = __game.G; G.S.hp = 1; for (let i = 0; i < 30 && !G.pl.dead; i++) { G.pl.hurt(99, G.foes.find(f => f.grp === 'x')); __game.step(.5); } for (let i = 0; i < 12; i++) __game.step(.5); }); await warte(2500); await step(2); await bild('tod');
const k = await ev(() => [...document.querySelectorAll('.acts button')].map(b => [b.textContent, b.className])); console.log(k); ok('Festpunkt ist die Hauptwahl', k[0]?.[0].startsWith('Festpunkt'), k);
await ev(() => { document.querySelector('.acts button').click(); }); await warte(500); await step(1); ok('Neu angesetzt', await ev(f => { const G = __game.G; return !G.pl.dead && Math.abs(G.S.sec - f) < 6 && G.S.hp > 50 && !G.foes.some(q => q.grp === 'x'); }, f[1]));
// Gesperrte Abschnitte lösen den Festpunkt selbst aus
await ruhig(); await ev(() => { const G = __game.G; G.festT = -99; G.regie.A.push({ sperrt: true, update: () => false, abbruch() { } }); __game.step(.5); }); ok('Festpunkt vor gesperrten Abschnitten', await ev(() => __game.G.festS?.fest === 'Vor der Herausforderung'), await ev(() => __game.G.festS?.fest)); await ev(() => { const G = __game.G; G.regie.A.length = 0; __game.step(.5); });
// Schleichen in der Nähe von Feinden
await ruhig(); await ev(() => { const G = __game.G, f = new G.foeKlasse(G, 'raeuber', G.pl.p.x + 25, G.pl.p.z, { grp: 'x', idx: 0 }); f.frei = 1; G.foes.push(f); G.festT = -99; G.heim.um(); __game.step(.3); }); ok('Festpunkt vor dem Einschleichen', await ev(() => __game.G.festS?.fest === 'Vor dem Einschleichen'), await ev(() => __game.G.festS?.fest));
ok('Festpunkt gehört zum Spielstand', await ev(async () => { const G = __game.G, S = G.snapshot(), F = G.festS; G.start(JSON.parse(JSON.stringify(S))); const a = G.festS === F; const N = JSON.parse(JSON.stringify(S)); N.lauf = 'anderer'; G.start(N); await new Promise(r => setTimeout(r, 300)); return a && !G.festS; }));
await ende();
