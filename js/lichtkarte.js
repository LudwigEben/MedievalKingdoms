// Lichtkarte der Nacht: Jede Fackel und jedes helle Fenster im Freien wirft Schein auf Boden, Mauern und Figuren, auch weit jenseits der wenigen echten Lichtquellen
import * as THREE from 'three';
import { SIZE, HALF } from './layout.js';
const N = 1024, OC = 2048, YB = 96, YV = 8, EM = 16, DM = 16; // Kantenlängen, Höhenbereich, größte Helligkeit, größter Abstand
const leer = new Uint8Array(4), karte = new THREE.DataTexture(leer, 1, 1, THREE.RGBAFormat); karte.magFilter = karte.minFilter = THREE.LinearFilter; karte.needsUpdate = true; karte.isTexture = false; // so teilen alle Materialien dasselbe Objekt, statt es beim Anlegen zu kopieren
/** x Fackeln, y Fenster, z Abstand, ab dem die Karte die echten Lichter ablöst */
export const SCHEIN = { x: 0, y: 0, z: 15, w: 0 };
for (const k of ['standard', 'physical', 'lambert', 'phong']) Object.assign(THREE.ShaderLib[k].uniforms, { tLk: { value: karte }, uLk: { value: SCHEIN } });
{ const S = THREE.ShaderChunk; S.lights_pars_begin += `
uniform sampler2D tLk;uniform vec4 uLk;
vec3 lkSchein(vec3 v,vec3 n){if(uLk.x+uLk.y<.01)return vec3(0.);vec3 w=cameraPosition-v*mat3(viewMatrix);vec2 u=w.xz/${SIZE.toFixed(1)}+.5;if(w.y<-6.||u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec3(0.);
vec4 q=texture2D(tLk,u);float r=q.r*q.r*${EM}.,g=q.g*q.g*${EM}.;if(r+g<.004)return vec3(0.);const float t=1./${N}.;vec4 a=texture2D(tLk,u+vec2(t,0.)),b=texture2D(tLk,u+vec2(0.,t));vec2 G=vec2(a.r+a.g-q.r-q.g,b.r+b.g-q.r-q.g);
float d=q.a*${DM}.,y=q.b*${YB}.-${YV}.-w.y,R=sqrt(d*d+y*y),f=(pow(d,1.7)+.8)/(pow(R,1.7)+.8);vec3 L=normalize(vec3(normalize(G+1e-5)*max(d,.05),y).xzy);n=n*mat3(viewMatrix);float c=max(dot(n,L)*.88+.12,0.);
return (vec3(1.,.48,.19)*r*uLk.x*smoothstep(uLk.z,uLk.z+10.,length(v))+vec3(1.,.55,.22)*g*uLk.y)*f*c;}
`;
  S.lights_fragment_end = '#if defined( RE_IndirectDiffuse )\n irradiance+=lkSchein(vViewPosition,normal);\n#endif\n' + S.lights_fragment_end; }
/** Rechnet die Karte einmal beim Laden */
export function lichtkarte(E) {
  const W = E.world, P = E.phys, t0 = performance.now(), dach = new Float32Array(OC * OC).fill(-99), M = OC / SIZE, m = N / SIZE, ex = new Float32Array(N * N), fx = new Float32Array(N * N), dx = new Float32Array(N * N).fill(DM), yx = new Float32Array(N * N), best = new Float32Array(N * N), raeume = [...W.rooms, ...Object.values(W.haeuser || {}).flatMap(h => h.rooms || [])];
  const drin = (x, y, z, r = 0) => raeume.some(q => { const a = x - q.x, b = z - q.z; return Math.abs(a * q.c - b * q.s) < q.hw - r && Math.abs(a * q.s + b * q.c) < q.hd - r && y > q.y0 && y < q.y1; });
  for (const c of P.all) { if (c.k || c.y1 < -20 || c.y0 > E.terrain.height(c.x, c.z) + 1.6) continue; const R = Math.hypot(c.hw, c.hd) + .3; for (let j = Math.max(0, (c.z - R + HALF) * M | 0); j <= Math.min(OC - 1, (c.z + R + HALF) * M | 0); j++) for (let i = Math.max(0, (c.x - R + HALF) * M | 0); i <= Math.min(OC - 1, (c.x + R + HALF) * M | 0); i++) { const a = (i + .5) / M - HALF - c.x, b = (j + .5) / M - HALF - c.z; if (Math.abs(a * c.c - b * c.s) < c.hw + .12 && Math.abs(a * c.s + b * c.c) < c.hd + .12) { const k = j * OC + i; if (c.y1 > dach[k]) dach[k] = c.y1; } } }
  const zu = (x, z, y) => { const i = (x + HALF) * M | 0, j = (z + HALF) * M | 0; return i < 0 || j < 0 || i >= OC || j >= OC || dach[j * OC + i] > y; };
  const wirf = (feld, x, y, z, st, reich, nx = 0, nz = 0) => { const i0 = Math.max(0, Math.floor((x - reich + HALF) * m)), i1 = Math.min(N - 1, Math.ceil((x + reich + HALF) * m)), j0 = Math.max(0, Math.floor((z - reich + HALF) * m)), j1 = Math.min(N - 1, Math.ceil((z + reich + HALF) * m)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = (i + .5) / m - HALF, Z = (j + .5) / m - HALF, a = X - x, b = Z - z, d = Math.hypot(a, b); if (d > reich) continue; let e = st / (d ** 1.7 + .8) * (1 - (d / reich) ** 4) ** 2; if (nx || nz) { const c = (a * nx + b * nz) / (d + .4); if (c < -.2) continue; e *= Math.min(1, c * .9 + .25); } if (e < .012) continue; let tief = 0; for (let s = .5; s < d; s += .35) { if (zu(x + a * s / d, z + b * s / d, y - .25)) { if ((tief += .35) > .7) break; } else if (tief > .3) { tief = 9; break; } } if (tief > .7) continue; const k = j * N + i; feld[k] += e; if (e > best[k]) { best[k] = e; dx[k] = d; yx[k] = y; } } };
  let n = 0; for (const l of W.lamps) { if (!l.int || l.int > 60 || l.y < -20 || l.dyn || l.mit || l.geht || drin(l.x, l.y, l.z)) continue; l.karte = 1; n++; wirf(ex, l.x, l.y + .15, l.z, l.int * .85, Math.min(l.range, DM - .5)); }
  let v = 0; for (const [x, y, z, a, b, lit] of W.B.fenster || []) { if (y < -20 || y - E.terrain.height(x, z) > 7) continue; for (const s of [1, -1]) { const X = x + a * s * .9, Z = z + b * s * .9; if (zu(X, Z, y) || drin(X, y, Z)) continue; v++; wirf(fx, x + a * s * .25, y, z + b * s * .25, 3.2 * lit, 7, a * s, b * s); } }
  // Der Abstand muss auch am Rand der Kegel stetig bleiben: Zellen ohne Licht übernehmen die Werte ihrer hellsten Nachbarn
  const D = new Uint8Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; let q = k; if (!best[k]) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const w = k + a + b * N; if (i + a >= 0 && i + a < N && best[w] > best[q]) q = w; } } if (!best[q]) continue; const o = k * 4; D[o] = Math.min(255, Math.sqrt(ex[k] / EM) * 255); D[o + 1] = Math.min(255, Math.sqrt(fx[k] / EM) * 255); D[o + 2] = Math.min(255, (yx[q] + YV) / YB * 255); D[o + 3] = Math.min(255, dx[q] / DM * 255); }
  karte.image = { data: D, width: N, height: N }; karte.dispose(); karte.needsUpdate = true; W.B.fenster = null; return { lampen: n, fenster: v, ms: Math.round(performance.now() - t0) };
}
