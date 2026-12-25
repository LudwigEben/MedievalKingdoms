// Enten und Schwäne: schwimmen, vor Störung auffliegen, kreisen, wieder landen; Regenringe und Kielwasser ohne Rechenfehler
import { spiel } from './hilfe.mjs';
const { ok, ev, step, ende } = await spiel();
const r = await ev(() => { const G = __game.G; G.E.sky.time = 11; return { n: G.enten.L.length, trocken: G.enten.L.filter(q => G.E.terrain.height(q.x, q.z) > -1.3).length }; });
ok('Alle Wasservögel sitzen im Wasser', r.n > 40 && r.trocken === 0, JSON.stringify(r));
const ufer = i => ev(i => { const G = __game.G, O = [...new Set(G.enten.L.map(q => q.O))][i], q = O.m[0]; let b = null, bd = 999; for (let a = 0; a < 6.28; a += .1) for (let r = 14; r < 40; r++) { const x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r; if (G.E.terrain.height(x, z) > -.9) { if (r < bd) { bd = r; b = [x, z]; } break; } } G.pl.place(b[0], b[1], 0, G.E.terrain.height(...b)); return bd; }, i);
await ufer(0); await ev(() => { const G = __game.G; __game.T0 = G.enten.L.slice(0, 5).map(q => [q.x, q.z]); for (const q of G.enten.L.slice(0, 5)) q.w = 0; }); await step(12);
ok('Enten schwimmen umher', await ev(() => __game.G.enten.L.slice(0, 5).some((q, i) => Math.hypot(q.x - __game.T0[i][0], q.z - __game.T0[i][1]) > .5)));
await ev(() => { const G = __game.G, q = G.enten.L[0]; if (q.O.flug) { q.O.flug = 0; for (const v of q.O.m) v.st = 'see'; } G.enten.auf(q.O); q.O.dauer = 5; }); await step(4);
ok('Der Schwarm steigt auf', await ev(() => __game.G.enten.L.slice(0, 5).every(q => q.y > 0)), await ev(() => JSON.stringify(__game.G.enten.L.slice(0, 5).map(q => [q.st, +q.y.toFixed(1), +q.v.toFixed(1)])))); let gelandet = 0; for (let i = 0; i < 40 && !gelandet; i++) { await step(1.5); gelandet = await ev(() => __game.G.enten.L.slice(0, 5).every(q => q.st === 'see')); }
ok('Der Schwarm landet wieder', gelandet); ok('Gelandet wird auf dem Wasser', await ev(() => __game.G.enten.L.slice(0, 5).every(q => __game.G.E.terrain.height(q.x, q.z) < -1.4 && Math.abs(q.y + 1.15) < .1)), await ev(() => JSON.stringify(__game.G.enten.L.slice(0, 5).map(q => [q.st, +q.y.toFixed(2), +__game.G.E.terrain.height(q.x, q.z).toFixed(1)]))));
await ev(() => { const G = __game.G, s = G.enten.L.find(q => q.k === 'schwan'); G.pl.place(s.x + 3, s.z, 0, -2); s.x = G.pl.p.x - 3; s.z = G.pl.p.z; }); await step(2.5);
ok('Der Schwan stellt die Flügel auf', await ev(() => __game.G.enten.L.find(q => q.k === 'schwan').droh > .4)); ok('Kielwasser kommt im Wasser an', await ev(() => __game.G.E.terrain.wmesh.material.uniforms.uWn.value > 0));
await ev(() => { __game.G.E.sky.time = 23; }); await step(4); ok('Nachts schlafen sie', await ev(() => __game.G.enten.L.filter(q => q.schlaf).length > 0));
await ende();
