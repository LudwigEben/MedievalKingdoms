// Die Wirtin ist hinten: Adelheid schläft im Stehen ein, und eine Nacht lang führt der Spieler den Goldenen Eber
export { Ablauf } from './schank-ablauf.js'; import { FOLK } from '../story.js'; import { wochentag } from '../tagwerk.js';
const id = 'schank', D = G => (G.S.g ??= {})[id] ??= {}, wo = G => G.q(id) || 0, ab = G => G.gesch[id], gehn = { l: '[Gehen]', end: 1 }, tags = (G, L) => L[(G.E.sky.day + (G.E.sky.time > 13 ? 1 : 0)) % L.length], aus = G => wo(G) === 99 ? D(G).aus : null, heil = G => !G.ruinen?.ist?.('schenke') && !G.ruinen?.weg?.('schenke'), nacht = (G, a, b) => G.E.sky.time > a || G.E.sky.time < b;
let GG = null; export const setzeG = G => { GG = G; };
export const LOOK = {
  im: { outfit: 'ranger', tex: 'd', hair: 'hairlong', hairC: '#8a5a2c' },
  me: { outfit: 'habit', robe: '#2c3138', belt: '#14100c', cloak: '#1c2026', hair: 'hairparted', hairC: '#6c665e', form: [-.7, .9, -.5], haut: [.25, .7, 0, 0] },
  ha: { outfit: 'peasant', tex: 'c', hair: 'hairbuzz', hairC: '#5a4228', gugel: '#3c4a52', form: [.9, -.7, .6] },
  ku: { sex: 'f', outfit: 'habit', robe: '#5c5044', belt: '#2a2018', haube: '#d6cdb6', cloak: '#4a4036', form: [-.6, 1.3, -.5], haut: [.3, .9, 0, 0] },
  eb: { outfit: 'peasant', tex: 'b', hair: 'hairbuzz', hairC: '#a8682c', beard: 1, apron: '#6a563a', form: [1.2, .1, 1.1] }, ap: { outfit: 'peasant', tex: 'e', hair: 'hairbuzz', hairC: '#a8682c', beard: 1, apron: '#5a4a34', form: [1.2, .1, 1.1] },
  ba: { sex: 'f', outfit: 'gown', tex: 'e', gown: '#4a4a22', hair: 'hairbuns', hairC: '#3a2414', form: [.7, .5, .8] },
  si: { outfit: 'guard', tex: 'a', hair: 'hairbuzz', hairC: '#4a3a2a', beard: 1, form: [.6, .4, .7] },
  sc: { outfit: 'habit', robe: '#5a2420', belt: '#1c140c', cloak: '#2a1a16', hair: 'hairparted', hairC: '#a09688', beard: 1, form: [.6, .9, .6], haut: [.2, .7, 0, 0] }
};
/** Kommt Meginhard auf der Durchreise vorbei? */
const reist = G => wo(G) === 99 && G.E.sky.day - (D(G).tag || 0) > 1 && G.E.sky.day % 3 === 0;
export const leute = {
  immo: { n: 'Immo', r: 'Spielmann im Goldenen Eber', sp: 'spielmann', an: 'dance', look: LOOK.im, gone: G => wo(G) < 4 || !heil(G) || !!ab(G)?.fortK?.im || wo(G) === 99 && nacht(G, 23.2, 6), start: G => wo(G) === 99 ? 'n_' + (aus(G) || 'frei') : 'a', nodes: {
    a: { t: G => ({ 4: 'Nehmt den Stock ruhig herunter. Heute ist er ohnehin fertig.', 5: 'Folgt den Rädern. Und wenn die Räder aufhören, dann horcht. Man hört sie, glaubt mir. Man hört sie immer.', 8: 'Ich stimme seit heute früh diese eine Saite. Sie ist längst gestimmt.' }[wo(G)] || 'Ich spiele weiter. Solange gespielt wird, fragt keiner.'), o: [gehn] },
    n_frei: { t: G => tags(G, ['Früher habe ich bis Mitternacht gespielt, damit keiner fragt. Jetzt höre ich um neun auf. Die Leute sagen, ich sei besser geworden.', 'Sie schläft oben. Einfach so, im Dunkeln. Ich habe drei Nächte daneben gesessen und zugehört. Das ist lauter als meine Fiedel, aber es hat mehr Gefühl.', 'Sie hat ja gesagt. Ich hatte ein Jahr Zeit, mir einen Satz dafür zu überlegen, und dann habe ich „Gut“ gesagt.']), o: [gehn] },
    n_zins: { t: G => tags(G, ['Zwei Pfund will er haben, der Herr Drutwin. Dafür sind wir frei. Ich spiele jetzt mit dem Hut vor den Füßen. Es ist ein guter Hut.', 'Im Frühjahr ist die Hälfte bezahlt. Sie zählt es mit Kerben. Es ist ein kürzerer Stock.']), o: [{ l: '[2 Pfennige in den Hut]', if: G => G.S.gold >= 2 && D(G).hut !== G.E.sky.day, end: 1, do: G => { G.gold(-2); D(G).hut = G.E.sky.day; G.A.play('coins', { v: .5 }); G.ui.bark(G.immo, '„Das ist die Strophe über Euch. Sie reimt sich noch nicht.“'); } }, gehn] } } },
  meginhard: { n: 'Meginhard', r: 'Amtmann des Herrn Drutwin', sp: 'eber5', an: 'sit', look: LOOK.me, gone: G => !reist(G) || !heil(G) || G.E.sky.time < 11 || G.E.sky.time > 21, start: () => 'a', nodes: {
    a: { t: G => tags(G, ['Ein Bier. (Er sieht hinein.) Ich habe siebenundzwanzig Jahre lang nichts getrunken, weil man danach schlechter zählt. Es stimmt. Es macht aber nichts.', 'Ich komme nur durch. Das hier ist mein zweiter Krug. Oder der dritte. Schön, nicht wahr?', 'Dieses Haus hat vierzehn Balken. Ich erwähne es nur.']), o: [{ l: 'Tragt Ihr es ihr nach?', to: 'b' }, gehn] },
    b: { t: 'Nein. Ich hatte einen Satz zu sagen, und ich habe ihn gesagt. Dass sie schlief, stand nicht in meinem Auftrag. (Er stellt den Krug genau auf den nassen Ring, den er vorher gemacht hat.) Mein Herr sagt, es sei seltsam: Er habe damals nur seine Ruhe haben wollen. Ein Jahr Ruhe. Die hat er bekommen.', o: [gehn] } } },
  barb: { n: 'Barb', r: 'Wäscherin aus Königsfurt', sp: 'eber7', an: 'sit', look: LOOK.ba, gone: G => wo(G) !== 99 || !heil(G) || wochentag(G.E.sky.day) !== 0 || G.E.sky.time < 11 || G.E.sky.time > 20, start: () => 'a', nodes: {
    a: { t: G => tags(G, ['Seit sie nicht mehr kommt, liege ich wach. Es ist so still! Man hört die Mäuse. Man hört, wie die Mäuse stehen bleiben und horchen.', 'Ich komme sonntags. Nach dem dritten Bier legt sie den Kopf auf die Theke, und dann setze ich mich daneben und mache die Augen zu. Eine halbe Stunde. Das reicht mir für die Woche.']), o: [{ l: 'Habt Ihr das Bett wieder vermietet?', to: 'b' }, gehn] },
    b: { t: 'An einen Schreiber. Der atmet nicht. Ich gehe nachts hin und sehe nach, ob er tot ist.', o: [gehn] } } }
};
const F = G => !G ? {} : D(G);
export const q = { [id]: { n: 'Die Wirtin ist hinten', st: {
  1: { t: 'Adelheid muss heute Abend fort und verrät nicht, wohin. Ihr sollt solange im Goldenen Eber ausschenken. Kommt zwischen fünf und acht Uhr abends an die Theke.', m: 'wirtin' },
  2: { t: 'Lernt das Zapfen, bevor die ersten Gäste kommen.', m: 'wirtin' },
  3: { t: 'Schenkt aus. Wer nach Adelheid fragt: Die Wirtin ist hinten.', m: 'wirtin' },
  4: { t: 'Der Amtmann ist fort, und im Eber ist es still. Über der Tür hängt der lange Stock, den keiner anfassen soll.', m: 'schenke_tuer' },
  5: { get t() { return F(GG).gef ? 'Adelheid schläft in ihrem Handkarren, kurz vor der Brücke, unterhalb der Straße. Bringt sie nach Königsfurt, ohne dass sie aufwacht.' : 'In der Dachluke am Westtor brennt kein Licht: Adelheid ist nicht in Königsfurt angekommen. Folgt den Radspuren vom Hof des Ebers zur Brücke. Und horcht.'; }, m: 'schank_spur' },
  6: { t: 'Zieht den Karren über die Brücke zum Westtor von Königsfurt. Sie muss noch heute Nacht dort schlafen. Hört sie im Wachen den Satz des Amtmanns, war das ganze Jahr umsonst. Steine und schnelles Fahren rütteln sie wach, Gras rüttelt kaum.', m: 'tor_west' },
  7: { t: 'Bringt Adelheid in das Haus gleich hinter dem Westtor und ins Bett. Es ist das rechte.', m: 'haus10_vor' },
  8: { t: 'Meginhard hat Klage erhoben. Sprecht auf dem Gerichtsplatz in Königsfurt für Adelheid, am Tag, zwischen acht und siebzehn Uhr.', m: 'ding0' },
  9: { t: 'Adelheid ist wieder im Goldenen Eber. Kommt auf einen Krug vorbei.', m: 'wirtin' } } } };
const W = f => G => aus(G) && f(aus(G), G);
export const folgen = {
  preise: { adelheid: G => aus(G) === 'zins' ? 1.12 : aus(G) === 'frei' ? .92 : 1 },
  gerede: [['dorf', W(() => 1), ['Adelheid hat gestern alle Bestellungen behalten. Alle! Ich habe mich erschrocken.', 'Im Eber geht jetzt abends im Giebel das Licht aus. Ein Jahr lang hat es die ganze Nacht gebrannt, und keiner hat sich etwas dabei gedacht. Ich auch nicht. Ich habe nur gedacht, das teure Öl.']], ['dorf', W(a => a === 'zins'), ['Zwei Pfund für eine Wirtin! Der Herr Drutwin hat gar nicht gewusst, was er da hat.']], ['schenke', W(() => 1), ['Damals, als der Amtmann da saß, habe ich gesagt, sie ist bei den Kühen. Sie hat gar keine Kühe.', 'Rufus kerbt sich jetzt selber. Er macht immer eine zu viel. Aus Anstand, sagt er. Er hat sich verzählt.']], ['stadt', W(() => 1), ['Jahr und Tag hat sie hier geschlafen, und keiner hat sie je bei Licht gesehen. Gehört haben wir sie alle.', 'Am Gerichtsplatz ist neulich eine Frau freigesprochen worden, weil sie schnarcht. Ich war dabei.']]]
};
/** Adelheid selbst: müde, solange die Sache läuft; danach wach */
export const einbau = P => {
  const s = FOLK.find(f => f.sp === 'spielmann' && f.g === 'schenke'); if (s) { const g0 = s.gone; s.gone = G => wo(G) >= 4 || g0?.(G); }
  const A = P.adelheid, N = A.nodes, s0 = A.start, g0 = A.gone; A.gone = G => g0?.(G) || !!ab(G)?.fortK?.ad || wo(G) >= 3 && wo(G) < 9; A.start = G => wo(G) === 1 || wo(G) === 2 ? 'sk1' : wo(G) === 9 ? 'sk9' : s0(G);
  N.haupt.t = (t => G => { const v = aus(G); return v ? tags(G, ['Willkommen im Goldenen Eber! Was? Ja, ich bin wach. Alle fragen mich das.', 'Setzt Euch. Der Fensterplatz, das Bier von gestern und der Braten ohne Rand, richtig? Seht Ihr. Ich merke mir jetzt wieder etwas.', v === 'zins' ? 'Willkommen. Der Krug kostet eine Kleinigkeit mehr. Die Kleinigkeit heißt Drutwin.' : 'Willkommen im Goldenen Eber. (Sie stellt zwei Hölzer auf der Theke gerade.) Es ist wirklich meiner. Ich sage es mir morgens vor.']) : wo(G) === 0 && G.S.day > 1 ? tags(G, ['Willkommen im Goldenen Eber. Setzt Euch, solange noch ein Platz am … (Ihr Kinn sinkt langsam. Dann hebt es sich.) … Feuer frei ist.', typeof t === 'function' ? t(G) : t]) : typeof t === 'function' ? t(G) : t; })(N.haupt.t);
  N.haupt.o.splice(-1, 0, { l: 'Ihr seht müde aus.', to: 'sk_m', if: G => wo(G) === 0 && G.S.day > 1 && !D(G).spaeter }, { l: 'Ich helfe Euch doch mit dem Ausschank.', to: 'sk_ja', if: G => wo(G) === 0 && !!D(G).spaeter }, { l: 'Neben dem Kamin steht eine Wiege.', to: 'sk_w', if: G => !!aus(G) && G.E.sky.day - (D(G).tag || 0) >= 10 }, { l: 'Darf ich noch einmal zapfen?', end: 1, if: G => !!aus(G), do: G => ab(G).nochmal() });
  Object.assign(N, {
    sk_m: { t: 'Ich? Nein. Ich schlafe sehr gut. Fragt, wen Ihr wollt, man hört mich im ganzen Tal. (Sie gießt Wasser in einen Krug, der schon voll ist.)', o: [{ l: 'Der ist voll.', to: 'haupt' }, gehn] },
    sk_ja: { t: G => `Wirklich? Dann heute. Es muss heute sein. ${G.E.sky.time >= 17 && G.E.sky.time < 20 ? 'Kommt gleich hinter die Theke.' : 'Kommt zwischen fünf und acht, wenn die Sonne tief steht.'}`, o: [{ l: 'Abgemacht.', end: 1, do: G => ab(G).zusage() }, gehn] },
    sk1: { t: G => wo(G) === 1 && G.E.sky.time >= 17 && G.E.sky.time < 20 ? 'Da seid Ihr. Gut. Ich habe wenig Zeit und Ihr habt zwei linke Hände, das passt.' : 'Zwischen fünf und acht. Und zieht nichts an, worum es schade wäre.', o: [{ l: '[Hinter die Theke gehen]', if: G => wo(G) === 1 && G.E.sky.time >= 17 && G.E.sky.time < 20, end: 1, do: G => ab(G).beginn() }, { l: '[Am Feuer warten, bis es Abend wird]', if: G => wo(G) === 1 && !(G.E.sky.time >= 17 && G.E.sky.time < 20), end: 1, do: G => ab(G).warteAbend() }, { l: 'Was gibt es zu essen?', shop: 1 }, gehn] },
    sk9: { t: 'Setzt Euch. Heute zahlt Ihr hier nichts. Und morgen fragt Ihr mich, ob das immer noch gilt, und ich werde mich daran erinnern!', o: [{ l: '[Euch an die Theke stellen]', end: 1, do: G => ab(G).feierabend() }, { l: 'Was gibt es zu essen?', shop: 1 }, gehn] },
    sk_w: { t: 'Die ist leer. (Sie stößt sie mit dem Fuß an, und die Wiege schaukelt und hört nicht so bald auf.) Im Herbst. Immo übt schon leise Lieder. Er kann keine leisen Lieder.', o: [{ l: 'Dann wird wieder keiner schlafen.', to: 'sk_w2' }, gehn] },
    sk_w2: { t: 'Nein. Aber diesmal im eigenen Haus.', o: [gehn] }
  });
};
export const bau = W => { const T = W.haeuser.schenke.F; W.spot('schenke_tuer', T, -.9, 4.6, Math.PI, .05); W.spots.schank_spur = { x: -52, z: 37.5, y: W.t.height(-52, 37.5), ry: 1 }; };
export { D, wo, ab, aus, heil };
