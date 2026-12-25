// Räumliche Wolken: Eine Wolkenschicht wird durchschritten und mit Eigenschatten in ein Himmelsbild gerechnet. Je Bild entsteht nur eine kleine Kachel; der Himmel blendet zwischen zwei fertigen Ständen über.
import * as THREE from 'three';
const N = 8; // Kacheln je Kante
export class Wolken {
  static async laden() { if (this.daten) return; try { const r = await fetch('assets/wolken.bin'); if (!r.ok) throw new Error(r.status); this.daten = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); } catch (e) { console.warn('Räumliche Wolken fehlen:', e.message); } }
  constructor(r, gr = 1536) {
    gr = +new URLSearchParams(location.search).get('wolken') || gr;
    this.r = r; const t = this.t3 = new THREE.Data3DTexture(Wolken.daten, 64, 64, 64); t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
    this.gr = gr; this.Z = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(gr, gr, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter })); this.k = 0; this.nr = -1; this.L = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = a => Math.max(0, Math.abs((a + .5) / N * 2 - 1) - 1 / N); if (Math.hypot(q(i), q(j)) < 1) this.L.push([i, j]); }
    this.u = { N3: { value: t }, L: { value: new THREE.Vector3(0, 1, 0) }, cov: { value: .4 }, T: { value: 0 }, hoch: { value: 1.5 } }; this.alt = { L: new THREE.Vector3(0, -1, 0), cov: -9 };
    const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp sampler3D;uniform sampler3D N3;uniform vec3 L;uniform float cov,T,hoch;varying vec2 q;const float R=70.,H0=1.05;
float rm(float v,float a,float b){return clamp((v-a)/(b-a),0.,1.);}
float dichte(vec3 p,float alt,bool fein){float hf=(alt-H0)/hoch;if(hf<0.||hf>1.)return 0.;vec3 w=vec3(p.x+T,alt,p.z+T*.35);float gr=texture(N3,vec3(w.x/23.,.37,w.z/23.)).r;float c=clamp(cov+(gr-.55)*.75,0.,1.);
float g=smoothstep(0.,.1,hf)*(1.-smoothstep(mix(.18,.75,smoothstep(.25,.8,c)),1.,hf));float b=texture(N3,w/3.7).r*.8+texture(N3,w/1.45+.31).r*.2;float d=rm(b*g,1.-c,1.);if(d<=0.)return 0.;if(fein){float e=texture(N3,w/.66+vec3(0.,T*.05,0.)).g*.7+texture(N3,w/.27).g*.3;d=rm(d,mix(1.-e,e,clamp(hf*5.,0.,1.))*.52,1.);}return min(d*2.,1.)*mix(.7,1.4,hf);}
float schale(float y,float h){return -R*y+sqrt(R*R*y*y+2.*R*h+h*h);}
void main(){float r2=dot(q,q);gl_FragColor=vec4(0.);if(r2>1.02)return;vec3 d=vec3(2.*q.x,max(1.-r2,0.),2.*q.y)/(1.+r2);float a=schale(d.y,H0),b=schale(d.y,H0+hoch);b=min(b,a+9.);const int M=44;float ds=(b-a)/float(M),j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),Tr=1.,S=0.,A=0.,D=0.,W=0.;
for(int i=0;i<M;i++){float t=a+(float(i)+j)*ds;vec3 p=d*t;float alt=length(vec3(p.x,p.y+R,p.z))-R,v=dichte(p,alt,true);if(v<=.002)continue;float s=v*13.;float tau=0.,st=.05,z=0.;for(int k=0;k<5;k++){z+=st;vec3 l=p+L*z;tau+=dichte(l,length(vec3(l.x,l.y+R,l.z))-R,k<2)*st;z+=st*.5;st*=1.9;}tau*=11.;
float ein=.66*exp(-tau)+.25*exp(-tau*.3)+.09*exp(-tau*.07);ein*=mix(1.,1.-exp(-s*.5-.35),.55);float hf=(alt-H0)/hoch,o=1.-exp(-s*ds);S+=Tr*o*ein;A+=Tr*o*(.38+.62*hf)*mix(1.,.6,clamp(v*1.2,0.,1.));D+=Tr*o*t;W+=Tr*o;Tr*=1.-o;if(Tr<.015)break;}
float al=1.-Tr;if(Tr<.015)al=1.;float ra=(j-.5)/255.;gl_FragColor=vec4(S+ra,A+ra,W>0.?D/W/60.*al:0.,al);}` }), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const o = new THREE.Mesh(g, m); o.frustumCulled = false; this.sz = new THREE.Scene(); this.sz.add(o); this.cam = new THREE.Camera();
  }
  zeichne(z, kacheln) { const r = this.r, alt = r.getRenderTarget(), ac = r.autoClear, sa = r.shadowMap.autoUpdate, s = this.gr / N; r.autoClear = false; r.shadowMap.autoUpdate = false; z.scissorTest = true; for (const [i, j] of kacheln) { z.scissor.set(i * s, j * s, s, s); r.setRenderTarget(z); r.render(this.sz, this.cam); } r.setRenderTarget(alt); r.autoClear = ac; r.shadowMap.autoUpdate = sa; }
  /** L: Lichtrichtung, cov: Bewölkung 0…1, zeit: Sekunden, sprung: Uhr oder Wetter wurden gestellt; schreibt die Uniforms des Himmels */
  takt(u, L, cov, zeit, sprung) {
    const a = this.alt, stell = () => { this.u.L.value.copy(L); this.u.cov.value = cov; this.u.hoch.value = 1.25 + cov * 1.5; this.u.T.value = zeit * .016; a.L.copy(L); a.cov = cov; };
    if (a.cov < -1 || sprung && a.L.dot(L) < .985 || Math.abs(a.cov - cov) > .2) { stell(); this.zeichne(this.Z[0], this.L); this.nr = -1; this.eins = 1; }
    if (this.nr < 0) { stell(); this.nr = 0; } this.zeichne(this.Z[2], [this.L[this.nr++]]); u.uWk.value = this.nr / this.L.length; if (this.nr >= this.L.length) { const [a0, a1, a2] = this.Z; this.Z = this.eins ? [a0, a2, a1] : [a1, a2, a0]; this.eins = 0; this.nr = -1; u.uWk.value = 0; } u.uW0.value = this.Z[0].texture; u.uW1.value = this.Z[this.eins ? 0 : 1].texture; u.uVol.value = 1;
  }
}
