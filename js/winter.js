// Winter: Schnee auf allem, was unter freiem Himmel liegt, Spuren darin, Eis, kahle Bäume, Schneefall und Winterlicht
import * as THREE from 'three';
import { SIZE, HALF, WATER, SEEN } from './layout.js'; import { damp, dist2 } from './util.js';
/** x Schneehöhe 0 bis 1, y Winter (kahl), z Eis, w Halbmesser des Spurenfeldes */
export const SCHNEE = { x: 0, y: 0, z: 0, w: 16 };
/** Mitte des Spurenfeldes (xy), Schnee auf Kleidung und Fell (z), Stärke (w) */
export const SPUR = { x: 0, y: 0, z: 0, w: 0 };
const NK = 3072, NS = 1024, einfach = t => { t.isTexture = false; return t; }; // alle Materialien teilen dasselbe Objekt
const karte = einfach(new THREE.DataTexture(new Uint16Array(1), 1, 1, THREE.RedFormat, THREE.HalfFloatType)); karte.magFilter = karte.minFilter = THREE.LinearFilter; karte.needsUpdate = true;
const spurRT = new THREE.WebGLRenderTarget(NS, NS, { format: THREE.RedFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: false }); einfach(spurRT.texture);
export const SN = { tSn: { value: karte }, tSp: { value: spurRT.texture }, uSn: { value: SCHNEE }, uSp: { value: SPUR } };
for (const k of ['standard', 'physical', 'lambert', 'phong']) Object.assign(THREE.ShaderLib[k].uniforms, SN);
/** Rauschen und Lage des Schnees; w Welt, n Flächennormale */
const GLSL = `
uniform sampler2D tSn,tSp;uniform vec4 uSn,uSp;float snG=0.;
float snH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float snN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(snH(i),snH(i+vec2(1,0)),f.x),mix(snH(i+vec2(0,1)),snH(i+vec2(1,1)),f.x),f.y);}
float snOb(vec2 p,float y){vec2 u=(p+${HALF}.)/${SIZE}.;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 1.;return 1.-smoothstep(.28,.85,texture2D(tSn,u).r-y);}
float snFrei(vec3 w){if(w.y<-6.)return 0.;float a=snOb(w.xz,w.y);if(distance(cameraPosition,w)>45.)return a;vec2 j=vec2(snN(w.xz*1.7)-.5,snN(w.zx*1.7+5.)-.5)*.7;a=a*.3+.175*(snOb(w.xz+j+vec2(.8,0.),w.y)+snOb(w.xz+j-vec2(.8,0.),w.y)+snOb(w.xz+j+vec2(0.,.8),w.y)+snOb(w.xz+j-vec2(0.,.8),w.y));return smoothstep(.12,.8,a+(snN(w.xz*7.)-.5)*.25);}
float snMenge(vec3 w,vec3 n){float f=snFrei(w);if(f<.01)return 0.;float k=snN(w.xz*1.3)*.5+snN(w.xz*5.1+w.y*3.)*.32+snN(w.xz*17.+w.y*9.)*.18;
float s=smoothstep(.44,.66,n.y+(k-.5)*.34+uSn.x*.12-.06);s=max(s,smoothstep(.62,.95,dot(n,vec3(.86,.1,.5)))*smoothstep(.5,.72,k)*.55*uSn.x);return s*f*smoothstep(k-.14,k+.14,uSn.x*1.32-.16);}
float snSpur(vec2 p){float r=max(abs(p.x-uSp.x),abs(p.y-uSp.y));return r>uSn.w-1.?0.:texture2D(tSp,p/(uSn.w*2.)).r*smoothstep(uSn.w-1.,uSn.w-4.,r);}
float snLaub(vec3 w,float h){return .25+.75*smoothstep(.35,.65,snN(w.xz*2.3+w.y*1.9)*.7+h*.3);}
void snFunkel(vec3 w,vec3 v,float s){float d=length(v);if(d>16.)return;vec3 q=floor(w*90.);float h=fract(sin(dot(q,vec3(12.98,78.23,37.71)))*43758.5);if(h>.986){float a=fract(h*7919.),b=dot(v/d*mat3(viewMatrix),vec3(cos(a*6.28),.4,sin(a*6.28)));snG=pow(abs(sin(b*34.+a*50.)),26.)*s*(1.-d/16.);}}
`;
const S = THREE.ShaderChunk; S.lights_pars_begin += GLSL;
const RAUH = '\n#ifdef STANDARD\n roughnessFactor=mix(roughnessFactor,.78,snS);metalnessFactor*=1.-snS;\n#endif\n';
S.normal_fragment_maps += `
if(uSn.x>.001){vec3 snW=cameraPosition-vViewPosition*mat3(viewMatrix),snF=nonPerturbedNormal*mat3(viewMatrix);float snS=snMenge(snW,snF);
#ifndef SN_FEST
snS*=uSp.z;
#endif
#ifdef SN_K
snS*=SN_K;
#endif
if(snS>.004){float e=snN(snW.xz*3.1)-.5,g=snN(snW.zx*3.1+9.)-.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.73),snS);normal=normalize(mix(normal,normalize(nonPerturbedNormal+(viewMatrix*vec4(e*.22,0.,g*.22,0.)).xyz),snS*.85));${RAUH}snFunkel(snW,vViewPosition,snS);}}`;
S.lights_fragment_end += '\nif(snG>0.)reflectedLight.directSpecular+=reflectedLight.directDiffuse*snG*9.;';
/** Boden: Verwehungen, ausgetretene Wege, Spuren. Ersetzt im Bodenshader die Normalenzeile; vW Ort, vWN Normale, a und b Bodenanteile stehen als gWeg bereit */
export const SNBODEN = `if(uSn.y>.5)diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.33))*vec3(1.25,1.,.62)*.85,gGras*.85);if(uSn.x>.001){vec3 n0=normalize(vWN);float snS=snMenge(vW,n0);if(snS>.004){vec2 p=vW.xz;float ds=length(vViewPosition),e=.35;float h0=snN(p*.55)*1.1+snN(p*1.9+4.)*.3,hx=snN((p+vec2(e,0.))*.55)*1.1+snN((p+vec2(e,0.))*1.9+4.)*.3,hz=snN((p+vec2(0.,e))*.55)*1.1+snN((p+vec2(0.,e))*1.9+4.)*.3;vec2 g=vec2(h0-hx,h0-hz)*.42;
float nah=1.-smoothstep(6.,22.,ds);g+=(vec2(snN(p*9.),snN(p*9.+31.))-.5)*.1*nah;float weg=gWeg*smoothstep(.25,.6,snN(p*.8+2.)+gWeg*.35);
float t=0.;if(ds<uSn.w*1.5){float q=.045;t=snSpur(p);float tx=snSpur(p+vec2(q,0.)),tz=snSpur(p+vec2(0.,q));g+=vec2(tx-t,tz-t)*1.9;}
vec3 c=mix(vec3(.62,.66,.73),vec3(.34,.33,.33),weg*.6);c*=1.-t*.3;float s=snS*(1.-weg*.38*(1.-smoothstep(20.,70.,ds)))*(1.-t*.18);
diffuseColor.rgb=mix(diffuseColor.rgb,c,s);normal=normalize(mix(normal,normalize((viewMatrix*vec4(normalize(n0+vec3(g.x,0.,g.y)),0.)).xyz),min(1.,s*1.1)));roughnessFactor=mix(roughnessFactor,.8,s);gP*=1.-s;snFunkel(vW,vViewPosition,s*(1.-weg));}}`;
/** Schneefall: weiche Flocken in drei Größen, die mit dem Wind treiben; nur im Freien */
export function flocken(sky) {
  const n = sky.p.bloom ? 9000 : 2200, a = new Float32Array(n * 3); let q = 77; for (let i = 0; i < n * 3; i++) a[i] = (q = q * 48271 % 2147483647) / 2147483647; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const U = sky.U, u = { ...SN, uT: U.uTime, uC: { value: new THREE.Vector3() }, uA: { value: 0 }, uP: { value: 1 }, uW: { value: new THREE.Vector2() }, uH: U.uHor, uS: U.uSunC, uL: { value: new THREE.Vector4() } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `uniform float uT,uA,uP;uniform vec2 uW;uniform vec3 uC;uniform vec4 uL;uniform sampler2D tSn;varying float vA,vR,vL;float h(float n){return fract(sin(n*91.7)*43758.5);}
void main(){vec3 p=position;float r=h(p.x*37.+p.z*11.),f=.75+r*.75,T=uT;vec3 w=vec3(p.x*26.+uW.x,p.y*13.-T*f,p.z*26.+uW.y);w.xz+=vec2(sin(T*(.7+r)+p.y*40.),cos(T*(.5+r)+p.x*50.))*.35;w=mod(w-uC+vec3(13.,6.5,13.),vec3(26.,13.,26.))-vec3(13.,6.5,13.)+uC;vec4 m=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;float d=max(-m.z,.3);vec2 su=(w.xz+${HALF}.)/${SIZE}.;float top=texture2D(tSn,su).r;
vA=step(r*.97+.02,uA)*smoothstep(13.,8.,length(w.xz-uC.xz))*smoothstep(.5,1.4,d)*(su.x>0.&&w.y<top-.3?0.:1.);vR=r;vec3 lw=w-uL.xyz;vL=uL.w/(.35+dot(lw,lw));gl_PointSize=clamp(uP*(.02+.028*p.y*r)/d,2.,46.);if(vA<.01)gl_Position.z=gl_Position.w*2.;}`,
    fragmentShader: 'uniform vec3 uH,uS;varying float vA,vR,vL;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(uH*1.0+uS*.14+.03+vec3(1.,.62,.3)*min(vL,2.2),vA*smoothstep(1.,.25,r)*.8);}' })); m.frustumCulled = false; m.renderOrder = 5; m.visible = false; sky.scene.add(m); let t0 = U.uTime.value;
  return { m, u, takt(cam, k, innen) { const t = U.uTime.value, w = U.uWind.value, dt = Math.min(.1, t - t0); t0 = t; u.uW.value.x += dt * (.5 + w * .9 + k * .8); u.uW.value.y += dt * (.2 + w * .35); m.visible = k > .02 && cam.position.y > -20; if (!m.visible) return; u.uC.value.copy(cam.position); u.uA.value = k; u.uP.value = (sky.r.getRenderTarget()?.height || sky.r.domElement.height) / (2 * Math.tan(cam.fov * Math.PI / 360)); } };
}
/** Schneetreiben: drei Schleier um die Kamera, über die der Wind Schnee in Strähnen jagt. Die Laterne lässt sie von innen glühen */
export function treiben(sky) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true), u = { uT: sky.U.uTime, uK: { value: 0 }, uH: sky.U.uHor, uL: { value: new THREE.Vector4() } }, L = [];
  for (const [r, v, d] of [[1.7, 1.5, .3], [3.6, 1, .75], [7.5, .62, 1]]) { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: { ...u, uR: { value: new THREE.Vector3(r, v, d) } }, vertexShader: 'varying vec3 p;varying vec3 w;varying float z;void main(){p=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;q=viewMatrix*q;z=-q.z;gl_Position=projectionMatrix*q;}', fragmentShader: `uniform float uT,uK;uniform vec3 uH,uR;uniform vec4 uL;varying vec3 p;varying vec3 w;varying float z;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float a=atan(p.z,p.x)-.55,s=sin(a),y=p.y*3.4*uR.x*.5;float x=(abs(a)<3.15?cos(a):-1.)*uR.x*1.5;float t=uT*uR.y*7.;/* Wind quer durchs Bild: links und rechts der Windachse läuft er gleich gerichtet */ vec2 q=vec2(x-t,y*1.+x*.22-t*.12+sign(s)*17.);float b=n(q*vec2(.24,.5)),st=n(q*vec2(.55,5.5)+b*2.)*.6+n(q*vec2(1.3,15.))*.4;float f=smoothstep(.42,.86,st)*(.35+.95*smoothstep(.3,.75,b));float ko=n(q*vec2(6.,13.)*1.7);f+=smoothstep(.8,.9,ko)*.8*smoothstep(.4,.7,b);
f+=.16*b*uR.z;f*=smoothstep(.98,.5,abs(p.y)*2.)*mix(.25,1.,abs(s));vec3 lw=w-uL.xyz;float l=uL.w/(1.2+dot(lw,lw)*.55);vec3 c=uH*1.25+vec3(.028,.034,.045)+vec3(1.,.66,.36)*min(l*1.5,1.1);gl_FragColor=vec4(c,clamp(f*uK*.62*uR.z,0.,.85));}` })); m.scale.set(r, r * 1.7, r); m.frustumCulled = false; m.renderOrder = 6; m.visible = false; sky.scene.add(m); L.push(m); }
  return { u, takt(cam, k) { u.uK.value = k; for (const m of L) { m.visible = k > .03 && cam.position.y > -20; m.position.copy(cam.position); } } };
}
export class Winter {
  constructor(G) { this.G = G; this.E = G.E; this.an = 0; this.E.r.initRenderTarget(spurRT); this.stempel(); }
  // ---------- Höhenkarte: Was liegt von oben gesehen zuoberst? Nur dort bleibt Schnee liegen
  hoehen() {
    const E = this.E, r = E.r, W = E.world, sc = new THREE.Scene(), mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float y;void main(){vec4 w=vec4(position,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nw=modelMatrix*w;y=w.y;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying float y;void main(){float v=clamp((y+16.)/128.,0.,.9999)*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);}' });
    const cam = new THREE.OrthographicCamera(-HALF, HALF, HALF, -HALF, 1, 300); cam.position.set(0, 200, 0); cam.up.set(0, 0, 1); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const rt = new THREE.WebGLRenderTarget(NK, NK, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), vis = [], G0 = [E.terrain.group, W.group], eltern = G0.map(g => [g, g.parent, g.visible]); for (const m of W.meshes) { vis.push([m, m.visible]); m.visible = true; } const wa = E.terrain.wmesh, wv = wa.visible; wa.visible = false; for (const c of E.terrain.chunks) { vis.push([c.m, c.m.visible]); c.m.visible = true; }
    const alt = r.getRenderTarget(), sh = r.shadowMap.enabled, cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(); r.shadowMap.enabled = false; for (const g of G0) { g.visible = true; sc.add(g); } sc.overrideMaterial = mat; r.setRenderTarget(rt); r.setClearColor(0, 1); r.clear(); r.render(sc, cam); const D = new Uint8Array(NK * NK * 4); r.readRenderTargetPixels(rt, 0, 0, NK, NK, D);
    for (const [g, p, v] of eltern) { p.add(g); g.visible = v; } for (const [m, v] of vis) m.visible = v; wa.visible = wv; r.setRenderTarget(alt); r.shadowMap.enabled = sh; r.setClearColor(cc, ca); rt.dispose(); mat.dispose();
    const H = new Uint16Array(NK * NK), T = new Uint16Array(65536); for (let i = 0; i < 65536; i++) T[i] = THREE.DataUtils.toHalfFloat(((i >> 8) + (i & 255) / 255) / 255 * 128 - 16); for (let j = 0; j < NK; j++) for (let i = 0; i < NK; i++) { const k = (j * NK + (NK - 1 - i)) * 4; H[j * NK + i] = T[D[k] << 8 | D[k + 1]]; } this.H = H;
    karte.image = { data: H, width: NK, height: NK }; karte.dispose(); karte.needsUpdate = true;
  }
  hoehe(x, z) { if (!this.H || Math.abs(x) >= HALF || Math.abs(z) >= HALF) return -50; return THREE.DataUtils.fromHalfFloat(this.H[((z + HALF) / SIZE * NK | 0) * NK + ((x + HALF) / SIZE * NK | 0)]); }
  /** Fläche, auf der kein Schnee liegt (unter einem Dach auf Zeit): Rechteck in Weltmaßen; null stellt den alten Zustand her */
  frei(x0, z0, x1, z1) {
    const H = this.H; if (this.fr) { const [a, b, w, L] = this.fr; if (H) for (let j = 0, k = 0; k < L.length; j++, k += w) H.set(L.subarray(k, k + w), (b + j) * NK + a); this.fr = null; if (H) karte.needsUpdate = true; } if (x0 === null || !H) return;
    const q = v => (v + HALF) / SIZE * NK | 0, a = q(x0), b = q(z0), w = q(x1) - a, n = q(z1) - b, L = new Uint16Array(w * n), hoch = THREE.DataUtils.toHalfFloat(60); for (let j = 0; j < n; j++) { const o = (b + j) * NK + a; L.set(H.subarray(o, o + w), j * w); H.fill(hoch, o, o + w); } this.fr = [a, b, w, L]; karte.needsUpdate = true;
  }
  // ---------- Schalter
  setze(an, menge = 1) {
    this.E.world.mats.get('bluete').visible = !an; if (an && !this.H) this.hoehen(); this.an = an ? 1 : 0; SCHNEE.y = this.an; SCHNEE.z = this.an; this.ziel = an ? menge : 0; SCHNEE.x = this.ziel;
    if (!an) { this.H = null; this.fr = null; karte.image = { data: new Uint16Array(1), width: 1, height: 1 }; karte.dispose(); karte.needsUpdate = true; }
    const E = this.E; E.phys.teichEis = !!an; E.veg.winterkleid(an); this.tafeln ??= SEEN.map(([x, z, u, v]) => E.phys.flat(x, z, u + 3, v + 3, 0, WATER + .02, 0, 'eis')); for (const f of this.tafeln) f.on = !!an;
  }
  // ---------- Spuren
  stempel() {
    const n = this.max = 72, g = new THREE.BufferGeometry(); this.sp = new Float32Array(n * 12); this.su = new Float32Array(n * 12); const ix = []; for (let i = 0; i < n; i++) { this.su.set([-1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1], i * 12); const o = i * 4; ix.push(o, o + 1, o + 2, o, o + 2, o + 3); } g.setAttribute('position', this.spA = new THREE.BufferAttribute(this.sp, 3)); g.setAttribute('e', this.suA = new THREE.BufferAttribute(this.su, 3)); g.setIndex(ix);
    const v = 'attribute vec3 e;varying vec3 q;void main(){q=e;gl_Position=vec4(position.xy,0.,1.);}', mat = (f, eq) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: eq, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, vertexShader: v, fragmentShader: 'varying vec3 q;void main(){' + f + '}' });
    this.sc = new THREE.Scene(); this.sm = new THREE.Mesh(g, mat('float r=length(q.xy);float s=smoothstep(1.,.55,r)*q.z;gl_FragColor=vec4(s);', THREE.MaxEquation)); this.sm.frustumCulled = false; this.sc.add(this.sm); this.sf = new THREE.Scene(); const f = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat('gl_FragColor=vec4(.0042);', THREE.ReverseSubtractEquation)); f.geometry.setAttribute('e', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); f.frustumCulled = false; this.sf.add(f); this.kam = new THREE.Camera(); this.L = [];
  }
  /** Merkt einen Abdruck vor: Ort, Richtung, halbe Breite und Länge, Tiefe */
  druck(x, z, ry, b, l, t = .9) { if (this.L.length < this.max && Math.max(Math.abs(x - SPUR.x), Math.abs(z - SPUR.y)) < SCHNEE.w - .6) this.L.push([x, z, ry, b, l, t]); }
  /** Zeichnet mit umgebogenem Zustand in das Spurenfeld */
  mal(f) { const r = this.E.r, alt = r.getRenderTarget(), ac = r.autoClear, cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(); r.autoClear = false; r.setClearColor(0, 0); f(r); spurRT.scissorTest = false; r.setRenderTarget(alt); r.autoClear = ac; r.setClearColor(cc, ca); }
  feld(x, z) {
    const w = SCHNEE.w * 2, X = Math.round(x), Z = Math.round(z), dx = X - SPUR.x, dz = Z - SPUR.y; if (!dx && !dz && !this.neu) return; const m = NS / w, mod = v => ((v % w) + w) % w; this.mal(r => { if (this.neu || Math.abs(dx) >= w || Math.abs(dz) >= w) { spurRT.scissorTest = false; r.setRenderTarget(spurRT); r.clear(); this.neu = 0; for (const f of this.fe || []) for (const q of f) q.da = 0; } else { spurRT.scissorTest = true; const st = (a, d, spalte) => { for (let i = 0; i < Math.abs(d); i++) { const c = mod(d > 0 ? a + w / 2 + i : a - w / 2 - 1 - i) * m; spalte ? spurRT.scissor.set(c, 0, m, NS) : spurRT.scissor.set(0, c, NS, m); r.setRenderTarget(spurRT); r.clear(); } }; st(SPUR.x, dx, true); st(SPUR.y, dz, false); } }); SPUR.x = X; SPUR.y = Z;
  }
  /** Bleibende Spuren einer Geschichte: Liste aus [x, z, Richtung, halbe Breite, halbe Länge, Tiefe]; werden neu gedrückt, sobald sie ins Feld kommen */
  lege(L) { const f = L.map(s => ({ s, da: 0 })); (this.fe ??= []).push(f); return f; }
  hebe(f) { this.fe = (this.fe || []).filter(q => q !== f); }
  bleibend() { const w = SCHNEE.w - .7; for (const f of this.fe || []) for (const q of f) { const da = Math.abs(q.s[0] - SPUR.x) < w && Math.abs(q.s[1] - SPUR.y) < w; if (da && !q.da) { if (this.L.length > 40) return; this.L.push(q.s); q.da = 1; } else if (!da) q.da = 0; } }
  spuren(dt) {
    const G = this.G, p = G.pl.p, T = this.E.terrain; this.feld(p.x, p.z);
    const lauf = (a, b, l, sw, tief, st) => { const q = a.p; if (!q || a.hidden || a.weg === 1 && a !== G.pl || Math.abs(q.x - p.x) > 15 || Math.abs(q.z - p.z) > 15) return; const o = a.sn ??= { x: q.x, z: q.z, d: 0, s: 1 }, dx = q.x - o.x, dz = q.z - o.z, d = Math.hypot(dx, dz); if (d > 2.5) { o.x = q.x; o.z = q.z; return; } o.d += d; o.x = q.x; o.z = q.z; if (o.d < st || Math.abs(q.y - T.height(q.x, q.z)) > .3) return; o.d = 0; o.s = -o.s; const r = d > .001 ? Math.atan2(dx, dz) : a.ry; this.druck(q.x + Math.cos(r) * sw * o.s, q.z - Math.sin(r) * sw * o.s, r, b, l, tief); if (st > .5) this.druck(q.x - Math.cos(r) * sw * o.s + Math.sin(r) * .7, q.z + Math.sin(r) * sw * o.s + Math.cos(r) * .7, r, b, l, tief); };
    const pl = G.pl; if (pl.mount && !pl.mount.kahn) lauf(pl.mount, .13, .15, .16, 1, .62); else if (!pl.mount && !pl.spurlos) lauf(pl, .1, .2, .11, 1, .4); if (G.ross && G.ross !== pl.mount) lauf(G.ross, .13, .15, .16, 1, .62);
    for (const L of [G.people, G.foes, G.helfer, G.statisten]) for (const a of L || []) lauf(a, .1, .2, .11, .85, .42); for (const c of G.critters) { const g = /cow|horse/.test(c.k), s = c.k === 'fox' ? .05 : g ? .11 : .06; lauf(c, s, s * 1.15, g ? .16 : .08, .8, g ? .6 : .52); } if (G.hund?.p) lauf(G.hund, .055, .06, .07, .7, .32);
    this.bleibend(); const n = this.L.length, w = SCHNEE.w * 2; if (n) { const P = this.sp, U = this.su; let i = 0; for (const [x, z, ry, b, l, t] of this.L) { const u0 = x / w - Math.floor(x / w), v0 = z / w - Math.floor(z / w), R = Math.max(b, l) / w; for (const a of [0, u0 < R ? 1 : u0 > 1 - R ? -1 : 9]) for (const e of [0, v0 < R ? 1 : v0 > 1 - R ? -1 : 9]) { if (a === 9 || e === 9 || i >= this.max) continue; const c = Math.cos(ry), s = Math.sin(ry); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([h, k], j) => { const X = h * b * c + k * l * s, Z = -h * b * s + k * l * c, o = (i * 4 + j) * 3; P[o] = (u0 + a + X / w) * 2 - 1; P[o + 1] = (v0 + e + Z / w) * 2 - 1; U[o + 2] = t; }); i++; } } this.L.length = 0; this.spA.needsUpdate = this.suA.needsUpdate = true; this.sm.geometry.setDrawRange(0, i * 6); }
    this.wehT = (this.wehT || 0) + dt * (this.E.sky.schnee || 0); const weh = this.wehT > .8; if (weh) this.wehT = 0; if (n || weh) this.mal(r => { r.setRenderTarget(spurRT); if (n) r.render(this.sc, this.kam); if (weh) r.render(this.sf, this.kam); });
  }
  start() { const w = this.G.S.winter ? 1 : 0; if (w !== this.an) this.setze(w); this.neu = 1; this.fe = []; const k = this.E.sky; k.schneeSoll = k.weissSoll = k.wolkSoll = undefined; k.halt = null; k.finster = k.nebelSoll = 0; }
  /** Liegt die Stelle auf dem Eis eines Teichs? */
  eisig(x, z) { return SEEN.some(([a, b, u, v]) => ((x - a) / u) ** 2 + ((z - b) / v) ** 2 < 1); }
  /** Schrittklang: Schnee unter freiem Himmel, Eis und Pflaster klingen hart */
  tritt(p, surf) { if (surf === 'eis') return 'stone'; if (surf === 'wood' && Math.random() < .5) return null; return p.y > -20 && this.hoehe(p.x, p.z) < p.y + .6 ? 'schnee' : null; }
  // ---------- Atem, Eis, Schnee aus den Zweigen
  hauch(x, y, z, ry, k = 1) { const f = this.E.fx, R = Math.random, s = Math.sin(ry), c = Math.cos(ry); for (let i = 0; i < 4; i++) f.emit({ x: x + s * .13 * k, y: y - .02, z: z + c * .13 * k, vx: s * (.35 + i * .16) * k + (R() - .5) * .12, vy: .1 + R() * .14, vz: c * (.35 + i * .16) * k + (R() - .5) * .12, s0: .05 * k, s1: (.24 + R() * .2) * k, l: 1 + R() * .7, a: .17, r: 1.05, gC: 1.1, b: 1.18, drag: 1.6 }); }
  atem(dt) {
    const G = this.G, p = G.pl.p, c = this.E.cam.position, R = Math.random, kalt = q => q.y > -20 && !this.E.room(q.x, q.y + .5, q.z), einer = (a, h, t, k, vor = 0) => { if ((a.at = (a.at ?? R() * t) - dt) > 0) return; a.at = t * (.85 + R() * .3); if (a.dead || a.hidden || Math.abs(a.p.x - c.x) > 13 || Math.abs(a.p.z - c.z) > 13 || !kalt(a.p)) return; const g = (a.f || a._f)?.g; if (g && !g.visible) return; this.hauch(a.p.x + Math.sin(a.ry) * vor, a.p.y + h, a.p.z + Math.cos(a.ry) * vor, a.ry, k); };
    einer(G.pl, G.pl.mount ? 2.35 : 1.58, G.pl.speed > 4.5 || G.pl.st < 25 ? 1.1 : 2.9, 1); for (const L of [G.people, G.foes, G.helfer, G.statisten]) for (const a of L || []) { const tier = a.beast || a.kind === 'wolf' || a.outfit === undefined && a.k; if (a.liegt || a.schlaeft) continue; if (a.p) einer(a, a.gr || (tier ? .75 : 1.56), 3.1, tier ? .8 : 1, tier ? .7 : 0); } for (const a of G.critters) if (/cow|horse/.test(a.k)) einer(a, 1.35, 3.6, 1.9, 1.1); if (G.ross?.p) einer(G.ross, 1.75, G.ross.v0 > 6 ? 1.3 : 3.4, 1.9, 1.15);
  }
  eis(dt) {
    const G = this.G, pl = G.pl, p = pl.p, E = this.E, auf = pl.ground && (pl.surf === 'eis' || p.y < WATER + .3 && p.y > WATER - .3 && this.eisig(p.x, p.z)); this.glatt = damp(this.glatt || 0, auf && !pl.mount ? 1 : 0, auf ? 3 : 8, dt);
    // Der Schwung trägt auf dem Eis weiter: was die Füße nicht halten, rutscht nach
    const v = this.rv ??= { x: 0, z: 0, ox: p.x, oz: p.z }, vx = (p.x - v.ox) / (dt || 1), vz = (p.z - v.oz) / (dt || 1); if (Math.hypot(vx, vz) > 14 || G.regie.S) v.x = v.z = 0; /* versetzt, nicht gelaufen */ else if (auf && !pl.mount && this.glatt > .2) { v.x = damp(v.x, vx, 1.1, dt); v.z = damp(v.z, vz, 1.1, dt); const k = this.glatt * .62; if (Math.hypot(v.x, v.z) > .15) pl.walk((v.x - vx * .5) * k, (v.z - vz * .5) * k, dt); if (pl.speed < .3 && Math.hypot(v.x, v.z) > 1.4 && (this.krT = (this.krT || 0) - dt) < 0) { this.krT = .5; G.A.play('stones', { v: .12, rate: 1.7 }); } } else { v.x = damp(v.x, vx, 6, dt); v.z = damp(v.z, vz, 6, dt); } v.ox = p.x; v.oz = p.z;
    // Nachts und am Morgen singt das Eis in der Kälte
    if ((this.sgT = (this.sgT ?? 6) - dt) < 0) { this.sgT = 9 + Math.random() * 26; const t = E.sky.time; if (t > 17 || t < 10) { const s = SEEN.map(q => [q, dist2(q[0], q[1], p.x, p.z)]).sort((a, b) => a[1] - b[1])[0]; if (s[1] < 85) G.A.play('eissang', { v: .55, rate: .7 + Math.random() * .6, x: s[0][0] + (Math.random() - .5) * s[0][2], z: s[0][1], weit: 3 }); } }
  }
  /** Ab und zu rieselt Schnee aus einer Krone in der Nähe */
  riesel(dt) {
    const E = this.E, fx = E.fx, R = Math.random, c = E.cam.position; if (this.ri) { const q = this.ri; q.t -= dt; for (let i = 0; i < 2; i++) fx.emit({ x: q.x + (R() - .5) * 1.3, y: q.y - (1.3 - q.t) * 1.2 + R() * .4, z: q.z + (R() - .5) * 1.3, vx: .25, vy: -.8 - R(), vz: .1, g: -1.4, s0: .05 + R() * .06, s1: .02, l: 1.7, a: .8, r: .95, gC: .98, b: 1.04, drag: .3 }); fx.emit({ x: q.x, y: q.y - (1.3 - q.t) * 2, z: q.z, vy: -.7, s0: .5, s1: 1.9, l: 1.9, a: .13, r: .95, gC: .98, b: 1.04, drag: .4 }); if (q.t < 0) this.ri = null; return; }
    if ((this.rT = (this.rT ?? 5) - dt) > 0) return; this.rT = 5 + R() * 11; const V = E.veg.types, L = []; for (const k of ['pine1', 'pine2', 'oak1', 'oak2', 'ash1', 'buche1']) for (const o of V[k]?.list || []) { const dx = o.x - c.x, dz = o.z - c.z, d = Math.hypot(dx, dz); if (d < 26 && d > 5 && (dx * E.dir.x + dz * E.dir.z) / d > .5) L.push([o, k]); } if (!L.length) return; const [o, k] = L[R() * L.length | 0], a = R() * 6.28, r = (k[0] === 'p' ? 1.4 : 2.6) * o.s; this.ri = { x: o.x + Math.sin(a) * r, z: o.z + Math.cos(a) * r, y: E.terrain.height(o.x, o.z) + (3.4 + R() * 1.6) * o.s, t: 1.3 };
  }
  update(dt) { if (!this.an || this.G.pl.p.y < -20) return; SPUR.z = damp(SPUR.z, .012 + .2 * (this.E.sky.schnee || 0), .08, dt); const fl = this.E.sky.flM, l = this.G.laterne?.l; if (fl && l) { fl.u.uL.value.set(l.x, l.y + .1, l.z, (l.int || 0) * .075); this.E.sky.trM?.u.uL.value.copy(fl.u.uL.value); } this.spuren(dt); this.eis(dt); this.atem(dt); this.riesel(dt); }
}
