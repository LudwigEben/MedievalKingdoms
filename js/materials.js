// Zentrale Materialverwaltung
import * as THREE from 'three';
const KIT = { MI_WoodTrim: 'v_wood', MI_WoodTrim_Wear: 'v_wood', MI_RockTrim: 'v_rock', MI_Brick: 'blocks', MI_RedBrick: 'blocks', MI_UnevenBrick: 'stone', MI_Plaster: 'v_plaster', MI_RoundTiles: 'v_tiles', MI_MetalOrnaments: 'v_metal', MI_Vine: 'v_vine', MI_WindowGlass: 'glass', MI_Trim_Furniture: 'p_furniture', MI_Trim_Props: 'p_props', MI_Trim_Props_Vertex: 'p_props', MI_Trim_Metal: 'p_metal', MI_Trim_Metal_Vertex: 'p_metal', MI_Trim_Cloth: 'p_cloth', MI_Banner: 'cloth', MI_Page_Empty: 'vc', rock_moss_set_01: 's_rocka', rock_moss_set_02: 's_rockb', boulder_01: 's_boulder', tree_stump_01: 's_stump', stone_fire_pit: 's_firepit', gothic_statue: 's_statue', horse_statue_01: 's_horse', treasure_chest: 's_chest', large_iron_gate: 's_gate', large_castle_door: 's_door', spinning_wheel_01: 's_wheel', antique_estoc: 'w_estoc', ornate_medieval_mace: 'w_mace', ornate_medieval_dagger: 'w_dagger', ornate_war_hammer: 'w_hammer', kite_shield_body: 'w_kiteb', kite_shield_clamps_and_trim: 'w_kitet', wooden_axe: 'w_axe' };
const NOARM = new Set(['g_waren', 's_rocka', 's_rockb', 'v_wood', 'v_rock', 'v_plaster', 'v_tiles']), ROUGH = { g_waren: .72, v_wood: .82, v_rock: .9, v_plaster: .95, v_tiles: .78, s_rocka: .92, s_rockb: .92 };
export class Materials {
  constructor(assets, U) { this.a = assets; this.U = U; this.m = {}; }
  key(n) { return KIT[n] || n; }
  get(name) { const k = this.key(name); return this.m[k] ??= this._make(k); }
  std(o, hook) { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0, ...o }); m.onBeforeCompile = s => { s.uniforms.uWet = this.U.uWet; s.uniforms.uNight = this.U.uNight; s.uniforms.uTime = this.U.uTime; s.uniforms.uWind = this.U.uWind; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uWet,uNight,uTime;'); hook?.(s); }; m.customProgramCacheKey = () => (hook ? hook.toString() : '') + 'std'; return m; }
  _make(k) {
    const T = (n, o) => this.a.tex(n, o), wetTop = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{float up=max((vec4(normal,0.)*viewMatrix).y,0.);roughnessFactor=mix(roughnessFactor,.28,uWet*up*.7);diffuseColor.rgb*=1.-.28*uWet*(.4+up*.6);}'); };
    if (k === 'vc') return this.std({ roughness: .75 });
    if (k === 'pergament') return this.std({ color: 0x9c8350, roughness: .62, metalness: 0 }, s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.5,.17)*vColor.r*uNight*1.7;'); });
    if (k === 'glass') return this.std({ color: 0x1a2026, roughness: .16, metalness: .1 }, s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.5,.17)*vColor.r*uNight*2.1;'); });
    if (k === 'cloth') return this.std({ roughness: .95, side: THREE.DoubleSide }, s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime,uWind;').replace('#include <begin_vertex>', 'vec3 transformed=position;{float k=color.a;transformed.xz+=vec2(sin(uTime*2.1+position.y*2.+position.x*1.3),cos(uTime*1.7+position.y*1.6+position.z))*.05*uWind*(1.-k)*2.;}'); });
    if (k === 'flame') return new THREE.MeshBasicMaterial({ color: 0xffaa44 });
    if (k === 'v_vine') { const t = T('v_vine', { srgb: true }); const m = this.std({ map: t, alphaTest: .45, side: THREE.DoubleSide, roughness: .8, color: 0x56702c }); return m; }
    if (k === 'dunkel') return this.std({ color: 0x0b0a09, roughness: 1 });
    if (k === 'erde') return this.std({ color: 0x3a281a, roughness: 1 });
    if (k === 'vc2') return this.std({ roughness: .95, side: THREE.DoubleSide, normalMap: T('p_cloth_n') });
    if (k === 'p_metal0') return this.std({ color: 0x3b3d42, roughness: .5, metalness: .85 });
    if (k === 'glut') return new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, .8, .12) });
    if (k === 'fels') return this.std({ map: T('t_rock', { srgb: true }), normalMap: T('t_rock_n'), normalScale: new THREE.Vector2(1.5, 1.5), roughness: .94, color: 0xb4b2a8 }, wetTop);
    if (k === 'v_rockplain') return this.std({ map: T('t_rock', { srgb: true }), roughness: .9, color: 0xc8c4bb });
    if (k === 'heu') { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#8f7232'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 3800; i++) { g.strokeStyle = `hsl(${40 + Math.random() * 9},${40 + Math.random() * 25}%,${22 + Math.random() * 38}%)`; const x = Math.random() * 256, y = Math.random() * 256, a = (Math.random() - .5) * 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 22, y + Math.sin(a) * 22); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return this.std({ map: t, roughness: 1 }); }
    if (k === 'laeufer') { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#5c1210'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#a88436'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(16 + i * 32, 16 + j * 32); g.rotate(Math.PI / 4); g.fillRect(-4, -4, 8, 8); g.restore(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return this.std({ map: t, roughness: 1 }); }
    const o = { map: T(k, { srgb: true }), roughness: ROUGH[k] ?? 1, metalness: NOARM.has(k) ? 0 : 1 }; if (k !== 'v_metal') o.normalMap = T(k + '_n'); else { o.roughness = .45; o.metalness = .85; }
    if (!NOARM.has(k) && k !== 'v_metal') { const arm = T(k + '_a', { max: 512 }); o.roughnessMap = o.metalnessMap = arm; if (k[0] !== 'w') { o.aoMap = arm; } }
    if (k === 'beam' || k === 'plank') o.metalness = 0; return this.std(o, wetTop);
  }
}
