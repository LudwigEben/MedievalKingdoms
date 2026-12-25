// Geräteprüfung und Grafikstufen
export const PRESETS = {
  qualitaet: { label: 'Qualität', maxPR: 1.75, minPR: .8, shadow: 2048, shadowR: 46, shadowEvery: 1, view: 430, grass: 26000, grassR: 34, grass2: 21000, grassN: 12.5, flowers: 2600, treeNear: 34, treeMid: 95, msaa: 4, bloom: true, tex: 1024, npcFull: 26, npcMax: 105, detail: 75, lamps: 5 },
  leistung: { label: 'Leistung', maxPR: 1, minPR: .55, shadow: 1024, shadowR: 32, shadowEvery: 2, view: 270, grass: 5200, grassR: 21, grass2: 3000, grassN: 7, flowers: 300, treeNear: 17, treeMid: 55, msaa: 0, bloom: false, tex: 512, npcFull: 13, npcMax: 65, detail: 42, lamps: 3 }
};
export function probe() {
  const c = document.createElement('canvas'); let gl = null;
  try { gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: false }); } catch (e) { /* nicht verfügbar */ }
  if (!gl) return { ok: false };
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  const info = { ok: true, gpu, maxTex: gl.getParameter(gl.MAX_TEXTURE_SIZE), layers: gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS), half: !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'), cores: navigator.hardwareConcurrency || 4, mem: navigator.deviceMemory || null, touch: matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1, soft: /swiftshader|llvmpipe|software/i.test(gpu) };
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  const px = screen.width * screen.height * (devicePixelRatio || 1) ** 2;
  // Vorsichtige Einstufung: Apple-Geräte verraten ihr Modell nicht, daher regelt zusätzlich die Laufzeitanpassung nach.
  info.preset = info.soft || info.maxTex < 8192 || info.cores < 6 || (info.mem && info.mem < 4) || (info.touch && px < 2.2e6) ? 'leistung' : 'qualitaet';
  return info;
}
/** Passt die Auflösung laufend an die gemessene Bildzeit an. */
export class Adaptive {
  constructor(set, low) { this.decke = 1; this.set = set; this.low = low; this.bad = 0; this.scale = 1; this.acc = 0; this.n = 0; this.fps = 60; this.cool = 2; }
  /** kampf: Auflösungswechsel legt Bildpuffer neu an und ruckelt; im Kampf daher nur im Notfall */
  tick(dt, kampf) { this.zt = (this.zt || 0) + dt; this.acc += dt; this.n++; if (this.acc < 1) return; this.fps = this.n / this.acc; this.acc = 0; this.n = 0; this.bad = this.fps < 28 && this.scale <= .7 ? this.bad + 1 : 0; if (this.bad > 4) { this.bad = -20; this.low?.(); } if (this.cool-- > 0) return;
    if (this.fps < (kampf ? 24 : 36) && this.scale > .5) { if (this.zt - (this.hoch ?? -99) < 12) { this.decke = Math.max(.5, this.scale - .1); this.sperr = this.zt; } this.scale = Math.max(.5, +(this.scale - (this.fps < 24 ? .2 : .1)).toFixed(2)); this.cool = 2; this.set(this.scale); }
    else if (!kampf && this.fps > 55 && this.scale < (this.zt - (this.sperr ?? -999) > 240 ? 1 : this.decke)) { this.scale = Math.min(1, +(this.scale + .1).toFixed(2)); this.hoch = this.zt; this.cool = 8; this.set(this.scale); } }
}
