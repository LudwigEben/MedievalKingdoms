// Himmel, Tageslauf, Wetter und Hauptlicht
import * as THREE from 'three';
import { clamp, lerp, smooth, damp, rng } from './util.js';
const C = h => new THREE.Color(h).convertSRGBToLinear ? new THREE.Color(h) : new THREE.Color(h);
const K = [ // Sonnenhöhe, Zenit, Horizont, Sonnenfarbe, Sonnenstärke, Umgebungsstärke
  [-.25, 0x0e1a38, 0x26345a, 0x8fa8dc, 1.5, 1.05], [-.06, 0x1d2c50, 0x6a5560, 0x90a0d0, 1.1, 1.5], [.02, 0x3a5480, 0xe09a66, 0xff9a55, 2.1, 1.2], [.16, 0x5a86b8, 0xeccca2, 0xffc48a, 2.9, .85], [.45, 0x4f86c4, 0xc6dae6, 0xffe6c4, 3.9, 1], [1, 0x477fc2, 0xbcd5e8, 0xfff0dc, 4.2, 1.05]].map(k => [k[0], C(k[1]), C(k[2]), C(k[3]), k[4], k[5]]);
export class Sky {
  constructor(scene, renderer, U, preset) {
    this.scene = scene; this.U = U; this.p = preset; this.r = renderer; this.time = 8.4; this.day = 1; this.rate = 1 / 60; /* Spielstunden je Sekunde */ this.weather = 'klar'; this.rain = 0; this.cloud = .35; this.fogK = 1; this.nextW = 180; this.flash = 0;
    this.sun = new THREE.DirectionalLight(0xffffff, 3); const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(preset.shadow, preset.shadow); const R = preset.shadowR; Object.assign(s.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 260 }); s.shadow.bias = -.0004; s.shadow.normalBias = .045; scene.add(s, s.target);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x554433, .5); scene.add(this.hemi); scene.fog = new THREE.FogExp2(0xaabbcc, .003);
    this.u = { uSun: U.uSun, uZen: U.uZen, uHor: U.uHor, uSunC: U.uSunC, uT: U.uTime, uCloud: { value: .35 }, uNight: U.uNight, uEnv: { value: 0 }, uDisc: { value: new THREE.Vector3(0, 1, 0) }, uFlash: { value: 0 } };
    const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, uniforms: this.u, vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=p.xyww;}',
      fragmentShader: `uniform vec3 uSun,uZen,uHor,uSunC,uDisc;uniform float uT,uCloud,uNight,uEnv,uFlash;varying vec3 vD;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-y*3.6));float s=max(dot(d,uDisc),0.);float day=1.-uNight;
c+=uSunC*(pow(s,6.)*.16+pow(s,48.)*.25)*day*(1.-uCloud*.6);if(uEnv<.5){float disc=smoothstep(.99955,.9998,s);c+=uSunC*disc*14.*day*(1.-smoothstep(.6,.95,uCloud));}
if(uNight>.02&&uEnv<.5&&d.y>0.){vec3 q=floor(d*420.);float st=fract(sin(dot(q,vec3(12.98,78.23,37.7)))*43758.5);c+=smoothstep(.9982,1.,st)*1.4*uNight*(1.-uCloud)*vec3(.9,.95,1.1)*smoothstep(.02,.25,d.y);float m=dot(d,uSun);c+=vec3(.9,.93,1.)*smoothstep(.99925,.9995,m)*uNight*1.6*(.72+.28*n(d.xz*70.));c+=vec3(.25,.3,.45)*pow(max(m,0.),90.)*uNight*.4;}
if(d.y>.012){vec2 p=d.xz/(d.y+.14)*1.05+uT*.0045;float f=fb(p*1.15+fb(p*.6)*.5);float cv=mix(.62,.2,uCloud);float a=smoothstep(cv,cv+.3,f)*smoothstep(.012,.16,d.y);float lit=clamp(fb(p*1.15+uSun.xz*.22)-f+.55,0.,1.);
vec3 cc=mix(uHor*.62+uZen*.12,uHor*.75+uSunC*.27,lit*(1.-uCloud*.55))*mix(1.,.62,smoothstep(.6,1.,uCloud));cc+=uSunC*pow(s,10.)*.25*day;c=mix(c,cc,a*.93);}
if(d.y<0.)c=mix(uHor,uHor*vec3(.36,.36,.27),smoothstep(0.,-.12,d.y));c+=uFlash*vec3(.6,.7,.9);gl_FragColor=vec4(c,1.);}` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), mat); this.dome.frustumCulled = false; this.dome.renderOrder = 2; this.dome.matrixAutoUpdate = false; scene.add(this.dome);
    this.envScene = new THREE.Scene(); this.envScene.add(new THREE.Mesh(this.dome.geometry, mat)); this.pm = new THREE.PMREMGenerator(renderer); { const neu = this.pm._allocateTarget.bind(this.pm), Z = []; let i = 0; this.pm._allocateTarget = () => Z[i ^= 1] ??= neu(); } /* zwei feste Ziele im Wechsel, sonst entstehen alle paar Sekunden neue Puffer */ this.envT = 0; this.envAt = -99; this.envC = -1;
    // Regen als Linienbündel um die Kamera
    const n = preset.bloom ? 1400 : 600, R2 = rng(3), a = new Float32Array(n * 6), b = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = R2() * 30 - 15, y = R2() * 18, z = R2() * 30 - 15; a.set([x, y, z, x, y, z], i * 6); b[i * 2 + 1] = 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('e', new THREE.BufferAttribute(b, 1));
    this.rainM = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.uTime, uC: { value: new THREE.Vector3() }, uA: { value: 0 }, uH: U.uHor }, vertexShader: 'attribute float e;uniform float uT;uniform vec3 uC;varying float vA;void main(){vec3 p=position;p.y=mod(p.y-uT*17.-uC.y,18.);p.xz=mod(p.xz-uC.xz+15.,30.)-15.;vec3 w=uC+vec3(p.x+e*.05,p.y-7.+e*.55,p.z);vA=1.-smoothstep(6.,15.,length(p.xz));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'uniform float uA;uniform vec3 uH;varying float vA;void main(){gl_FragColor=vec4(uH*1.1+.06,uA*vA*.34);}' })); this.rainM.frustumCulled = false; this.rainM.visible = false; this.rainM.renderOrder = 5; scene.add(this.rainM);
    this.col = { zen: new THREE.Color(), hor: new THREE.Color(), sun: new THREE.Color() }; this.amb = 1; this.frame = 0;
  }
  setWeather(w) { this.weather = w; this.nextW = 150 + Math.random() * 240; }
  get night() { return this.U.uNight.value; }
  update(dt, cam, focus, indoor) {
    this.time += dt * this.rate; if (this.time >= 24) { this.time -= 24; this.day++; }
    if ((this.nextW -= dt) < 0) { const r = Math.random(); this.setWeather(this.weather === 'regen' ? 'wolkig' : r < .5 ? 'klar' : r < .8 ? 'wolkig' : 'regen'); }
    const tw = { klar: [.28, 0], wolkig: [.68, 0], regen: [.96, 1] }[this.weather]; this.cloud = damp(this.cloud, tw[0], .12, dt); this.rain = damp(this.rain, tw[1] * smooth(.75, .93, this.cloud), .25, dt); this.U.uWet.value = damp(this.U.uWet.value, tw[1] ? smooth(.1, .8, this.rain) : 0, tw[1] ? .1 : .025, dt); this.U.uWind.value = 1 + this.rain * 1.1 + this.cloud * .4;
    const a = (this.time - 6) / 12 * Math.PI, sd = new THREE.Vector3(Math.cos(a), Math.sin(a) * .82, .22 + Math.sin(a) * .42).normalize(), sy = sd.y; let i = 0; while (i < K.length - 2 && sy > K[i + 1][0]) i++; const [k0, k1] = [K[i], K[i + 1]], t = clamp((sy - k0[0]) / (k1[0] - k0[0]));
    const { zen, hor, sun } = this.col; zen.lerpColors(k0[1], k1[1], t); hor.lerpColors(k0[2], k1[2], t); sun.lerpColors(k0[3], k1[3], t); const ci = this.cloud, g = v => { const l = v.r * .3 + v.g * .55 + v.b * .15; v.lerp(new THREE.Color(l, l * 1.02, l * 1.06), smooth(.45, 1, ci) * .82); return v; }; g(zen).multiplyScalar(lerp(1, .95, ci)); g(hor).multiplyScalar(lerp(1, .74, smooth(.5, 1, ci))); g(sun);
    const night = smooth(.04, -.14, sy); this.U.uNight.value = night; const moon = new THREE.Vector3(-.45, .72, .4).normalize(); const dir = night > .5 ? moon : sd; const fade = night > .5 ? smooth(.5, 1, night) : smooth(.5, 0, night) * smooth(-.05, .06, sy);
    this.U.uSun.value.copy(dir); this.u.uDisc.value.copy(sd); this.U.uSunC.value.copy(sun).multiplyScalar(lerp(1, .12, smooth(.45, .95, ci))); this.U.uZen.value.copy(zen); this.U.uHor.value.copy(hor); this.u.uCloud.value = ci;
    let int = lerp(k0[4], k1[4], t) * lerp(1, .2, smooth(.4, .95, ci)) * fade; this.amb = lerp(k0[5], k1[5], t);
    if (this.rain > .7 && Math.random() < dt * .05) { this.flash = 1; this.onThunder?.(); } this.flash = Math.max(0, this.flash - dt * 4); this.u.uFlash.value = this.flash * (Math.random() * .5 + .5);
    this.sun.color.copy(sun); this.sun.intensity = int * 1.2; this.hemi.color.copy(zen).lerp(hor, .55); this.hemi.groundColor.setRGB(.24, .2, .13).multiply(hor); this.hemi.intensity = (this.p.bloom ? 1.02 : 1.12) * this.amb * (1 + this.U.uNight.value * .85) + this.flash * 2; this.scene.environmentIntensity = .84;
    const f = this.scene.fog; f.color.copy(hor).lerp(zen, .18).multiplyScalar(.94); this.U.uDunst.value = 1 + this.rain * 3 + this.cloud * .5; f.density = (this.p.view < 300 ? .0058 : .0036) * (1 + this.rain * 1.1 + smooth(.25, 0, Math.abs(this.time - 6.6) / 3) * .7);
    // Schattenkamera texelgenau nachführen
    const s = this.sun, R = this.p.shadowR, tx = 2 * R / this.p.shadow, m = new THREE.Matrix4().lookAt(dir, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)), inv = m.clone().invert(), v = focus.clone().applyMatrix4(inv); v.x = Math.round(v.x / tx) * tx; v.y = Math.round(v.y / tx) * tx; v.applyMatrix4(m); s.target.position.copy(v); s.position.copy(v).addScaledVector(dir, 130); s.target.updateMatrixWorld(); s.updateMatrixWorld();
    this.rainM.visible = this.rain > .03 && !indoor; if (this.rainM.visible) { this.rainM.material.uniforms.uC.value.copy(cam.position); this.rainM.material.uniforms.uA.value = this.rain; }
    if (Math.abs(this.time - this.envAt) > (this.kampf ? 2 : .5) || Math.abs(ci - this.envC) > (this.kampf ? .5 : .12)) { this.envAt = this.time; this.envC = ci; this.u.uEnv.value = 1; this.env = this.pm.fromScene(this.envScene, .04, .1, 10, { size: 64 }); this.scene.environment = this.env.texture; this.u.uEnv.value = 0; }
  }
}
