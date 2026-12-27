// Lehm auf Haut, Haar und Kleidung: legt sich als Schicht über die vorhandenen Stoffe einer Figur und lässt sich wieder abnehmen
const RAUSCH = 'float lh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat ln(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(lh(i),lh(i+vec3(1,0,0)),f.x),mix(lh(i+vec3(0,1,0)),lh(i+vec3(1,1,0)),f.x),f.y),mix(mix(lh(i+vec3(0,0,1)),lh(i+vec3(1,0,1)),f.x),mix(lh(i+vec3(0,1,1)),lh(i+vec3(1,1,1)),f.x),f.y),f.z);}\nfloat lehmH(vec3 b){return ln(b*13.)*.55+ln(b*37.)*.3+ln(b*110.)*.15;}';
/** Überzieht die Figur f; menge 0–1. Rückgabe: Funktion zum Abnehmen. */
export const lehmhaut = (f, menge = .9) => {
  const alt = [], neu = new Map(), u = { value: menge }; for (const m of new Set([...f.meshes[0], ...f.meshes[1]])) {
    const a = m.material; if (!a || Array.isArray(a) || !m.castShadow && !a.userData.haar /* Augen bleiben blank */) continue; let n = neu.get(a); if (!n) {
      n = a.clone(); n.userData = a.userData; const key = a.customProgramCacheKey(), vor = a.onBeforeCompile; n.onBeforeCompile = (s, r) => { vor.call(a, s, r); s.uniforms.uLehm = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLe;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLe=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLe;uniform float uLehm;float lehmK;${RAUSCH}`)
        .replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\n{float a=lehmH(vLe);lehmK=smoothstep(1.02-uLehm,1.12-uLehm,a+.12);float tr=smoothstep(.35,.7,ln(vLe*7.+3.));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.074,.051,.031),vec3(.128,.094,.06),tr)*(.72+.56*a),lehmK*.95);}')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.62,lehmK);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-lehmK;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{float o=lehmH(vLe),e=.004;vec3 g=vec3(lehmH(vLe+vec3(e,0,0))-o,lehmH(vLe+vec3(0,e,0))-o,lehmH(vLe+vec3(0,0,e))-o)/e;normal=normalize(normal-.022*lehmK*(g-dot(g,normal)*normal));}'); }; n.customProgramCacheKey = () => key + 'lehm'; neu.set(a, n); }
    alt.push([m, a, n]); m.material = n;
  }
  const ab = () => { for (const [m, a, n] of alt) if (m.material === n) m.material = a; for (const n of neu.values()) n.dispose(); alt.length = 0; }; ab.menge = v => { u.value = v; }; return ab;
};
