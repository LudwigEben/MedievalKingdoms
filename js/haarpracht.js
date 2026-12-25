// Menschenhaar: feine Strähnen vom Scheitel abwärts, dünne Schalen für den Umriss, Glanzband quer zur Strähne
export const HAARLEN = { hairparted: .0085, hairbuzz: .0035, hairlong: .0075, hairbuns: .006, hairtonsur: .004, beard: .008 };
const STRANG = `varying vec3 vHb;float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
vec4 strang(vec3 b,float hy){vec3 d=b-vec3(0.,hy,-.014);float r=length(d.xz),w=atan(d.x,-d.z),v=d.y>0.?atan(r,d.y)*.1:.157-d.y;w+=(hn(vec2(w*5.,v*11.))-.5)*.1+(hn(vec2(w*17.,v*26.))-.5)*.025;float K=r>.062?96.:r>.03?48.:24.;return vec4(w*K,v,w,r);}`;
/** Ergänzt einen Haarstoff; len > 0: Haarschalen dieser Länge */
export function haarStoff(s, hy, len) {
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vHb;${len ? 'attribute float schale;varying float vSh;' : ''}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n{/* runder Kopf statt einzelner Kerben */vec3 o=vec3(position.x,max(position.y-${(hy - .09).toFixed(3)},0.)*1.1,position.z+.014);objectNormal=normalize(mix(objectNormal,normalize(o+vec3(0.,.0001,0.)),.62));}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvHb=position;${len ? `vSh=schale;transformed+=normal*(schale*${len.toFixed(5)});transformed.y-=schale*schale*${(len * .8).toFixed(5)};` : ''}`);
  return f => f.replace('#include <common>', `#include <common>\n${STRANG}${len ? 'varying float vSh;' : ''}`).replace('#include <map_fragment>', '{vec4 ht=texture2D(map,vMapUv);diffuseColor*=vec4(mix(vec3(.46),ht.rgb,.3),1.);}').replace('#include <color_fragment>', `#include <color_fragment>
vec4 hs=strang(vHb,${hy.toFixed(3)});float hid=floor(hs.x),hst=hh(vec2(hid,3.)),hbu=hn(vec2(hs.z*13.,hs.y*7.)),hfe=hn(vec2(hs.x*1.7,hs.y*55.));
${len ? 'float hl=hh(vec2(hid,floor(hs.y*22.+hst*5.)));if(vSh>.25+.75*hl||abs(fract(hs.x)-.5)>.5-.34*vSh)discard;diffuseColor.rgb*=(.62+.5*vSh)*(.72+.42*hst+.3*(hbu-.5));' : 'diffuseColor.rgb*=.5+.32*hst+.22*hfe+.3*(hbu-.5);'}`).replace('#include <opaque_fragment>', `#if NUM_DIR_LIGHTS>0
{vec3 dn=(viewMatrix*vec4(0.,-1.,0.,0.)).xyz,t=dn-normal*dot(dn,normal);float tl=length(t);t=normalize(t/max(tl,.05)+normal*(.12+.3*(hst-.5)));vec3 H=normalize(directionalLights[0].direction+normalize(vViewPosition));float q=dot(t,H),k=sqrt(max(0.,1.-q*q));outgoingLight+=reflectedLight.directDiffuse*(pow(k,46.)*1.5+pow(k,12.)*.35)*smoothstep(.12,.5,tl)*(.5+hst);}
#endif
#include <opaque_fragment>`);
}
