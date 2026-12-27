// An der Straße zwischen Königsfurt und Heppenheim: der Platz, an dem ein Brunnen gegraben wird. Alles, was sich verändert, baut js/winde.js zur Laufzeit
const PI = Math.PI;
export const WP = { x: 196, z: 46 }, TIEF = 10.5, UNTEN = { x: 196, y: -34.5, z: 46 };
export const wp = (u, v) => [WP.x + u, WP.z + v];
export function bauWindenplatz(W) {
  const T = W.t, sp = (n, u, v, r = 0) => W.spot(n, W.frame(WP.x + u, WP.z + v, r, T.height(WP.x + u, WP.z + v)), 0, 0, 0);
  W.avoid.push([WP.x, WP.z, 4.6]); W.avoid.push([WP.x - 5, WP.z - .6, 3]); for (const [u, v, r] of [[0, 0, 2.5], [0, -3, 2.3], [-2.9, 1.4, 1.5], [3.2, -.6, 1.7], [-3.7, 4, 2], [2.95, .6, 1.5], [-5.4, -1.3, 2.2], [.3, 4, 1.3], [.3, 6.5, 1.2]]) T.clearGrass(WP.x + u, WP.z + v, r); T.zertreten(WP.x, WP.z, 5.6)(true); T.zertreten(WP.x + .3, WP.z + 6.6, 2.4)(true); T.zertreten(WP.x + .4, WP.z + 10, 2.2)(true);
  sp('wi_kurbel', 1.36, .58, PI); sp('wi_kurbel2', -1.36, .58, PI); sp('wi_rand', 0, 1.5, PI); sp('wi_feuer', -3.7, 4.4, 0); sp('wi_sitz_i', -4.35, 3.35, .55); sp('wi_sitz_b', -3.62, 3.12, -.2); sp('wi_sitz_s', -2.7, 4.6, -1.77); sp('wi_karren', -6.6, 1.2, 1.4); sp('wi_strasse', .4, 9.6, PI); sp('wi_trog', 2.9, 1.9, PI); sp('wi_bank', -2.7, 1.6, PI / 2 + .5); sp('wi_i_bett', -5.4, -1.72, PI / 2); sp('wi_b_bett', -5.4, -.88, PI / 2);
  W.flat(W.frame(UNTEN.x, UNTEN.z, 0, UNTEN.y - TIEF), 0, 0, .8, .8, 0, 0, 'dirt');
}
