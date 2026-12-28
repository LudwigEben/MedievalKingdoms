// Freie Handschrift erkennen, ohne Browser: leserliche Schrift in jeder Größe und Lage gilt, Kreise und Striche gelten nicht
// Aufruf: node tests/handschrift.mjs
import { buchstaben, gleicht, kurve as k, LETTER, zuege } from '../js/federschrift.js';
export const zelle = w => { let x = 0; return buchstaben(w).map(c => { const q = { c, x }; x += LETTER[c].b + .14; return q; }); };
/** Freihändiges „et“, Zug für Zug, in x-Höhen vom Wortanfang aus */
export const ET = {
  gross: [k([.1, 1, 1.4, 1, 1.4, 1.6, .7, 2, 0, 1.2, .1, .3, .8, 0, 1.5, .3]), k([2.2, 3, 2.2, 1.5, 2.3, .3, 2.8, 0]), k([1.7, 2, 2.9, 2])],
  versetzt: [k([2.1, 1, 3.4, 1, 3.4, 1.6, 2.7, 2, 2, 1.2, 2.1, .3, 2.8, 0, 3.5, .3]), k([4.2, 3, 4.2, 1.5, 4.3, .3, 4.8, 0]), k([3.7, 2, 4.9, 2])],
  verbunden: [k([0, .4, .5, .6, .5, .95, .25, .95, .1, .5, .3, 0, .7, .2, 1, 1.8, .95, .8, 1, .1, 1.3, .1]), k([.75, 1.1, 1.3, 1.15])],
  schief: [k([0, .5, .5, .7, .6, 1.1, .3, 1.1, .1, .6, .2, .1, .6, .2]), k([1.3, 2, 1.1, 1.1, .9, .3, 1.1, .1, 1.4, .3]), k([.8, 1.3, 1.5, 1.5])],
  klein: [k([.1, .2, .3, .25, .3, .42, .18, .42, .06, .2, .15, 0, .33, .08]), k([.5, .75, .5, .4, .52, .05, .65, .02]), k([.38, .45, .66, .45])],
  querzuerst: [k([0, .5, .55, .5, .5, 1, .1, .9, .1, .1, .6, .1]), k([.8, 1.1, 1.5, 1.1]), k([1.1, 1.7, 1.1, .8, 1.1, 0])]
};
export const UNSINN = { strich: [k([0, 0, 1, 1, 2, 0])], kreis: [k([1, 1, 0, .5, 1, 0, 2, .5, 1, 1])], kreuz: [k([0, 0, 1, 1, 2, 0]), k([0, 1, 1, 0, 2.4, 1])], zickzack: [k([0, 0, .3, 1, .6, 0, .9, 1, 1.2, 0, 1.5, 1])], nur_e: [ET.gross[0]], nur_t: ET.gross.slice(1), il: [k([.1, 1, .1, 0]), k([.6, 1.9, .6, 0])] };
if (process.argv[1].endsWith('handschrift.mjs')) {
  let f = 0; const ok = (n, b) => { console.log((b ? 'ok   ' : 'FEHLER ') + n); if (!b) f++; }, L = zelle('et');
  for (const n in ET) ok('et, ' + n, gleicht(L, ET[n])); for (const n in UNSINN) ok('kein et: ' + n, !gleicht(L, UNSINN[n]));
  /* Jeder Buchstabe des Alphabets, leicht verwackelt, größer und kleiner als vorgeritzt */ for (const s of [.6, 1, 1.7]) { const F = Object.keys(LETTER).filter(c => /[a-zA-Z|]/.test(c)).filter(c => !gleicht([{ c, x: 0 }], zuege(c).map(z => z.map(([a, b], i) => [a * s + Math.sin(i * .5) * .05 * s, b * s + Math.cos(i * .4) * .05 * s])))); ok('Alphabet, Größe ' + s + (F.length ? ': ' + F.join('') : ''), !F.length); }
  process.exit(f ? 1 : 0);
}
