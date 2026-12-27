// Laden von Modellen und Texturen (ausschließlich lokale Dateien)
import * as THREE from 'three'; import { VORAUS } from './voraus.js';
import { GLTFLoader } from '../vendor/three/addons/loaders/GLTFLoader.js';
export class Assets {
  constructor(preset, onProgress) { this.p = preset; this.on = onProgress || (() => {}); this.total = 0; this.done = 0; this.tx = new Map(); this.models = {}; this.pending = []; this.failed = []; this.aniso = 4; this.gl = new GLTFLoader(); }
  /** GPU-Kompression vorbereiten. Ohne passende Erweiterung oder Transcoder bleibt es bei WebP. */
  async gpuInit(r) {
    this.r = r; this.gpu = null; const x = n => r.extensions.has(n), F = x('WEBGL_compressed_texture_etc') ? { n: 'ETC2', rgb: [0, THREE.RGB_ETC2_Format], rgba: [1, THREE.RGBA_ETC2_EAC_Format] } : x('WEBGL_compressed_texture_s3tc') && x('WEBGL_compressed_texture_s3tc_srgb') ? { n: 'S3TC', rgb: [2, THREE.RGB_S3TC_DXT1_Format], rgba: [3, THREE.RGBA_S3TC_DXT5_Format] } : x('WEBGL_compressed_texture_astc') ? { n: 'ASTC', rgb: [10, THREE.RGBA_ASTC_4x4_Format], rgba: [10, THREE.RGBA_ASTC_4x4_Format] } : null; if (!F || /[?&]webp/.test(location.search)) return;
    this.gpu = F; try { await this.umwandler(); } catch (e) { this.gpu = null; console.info('Texturkompression nicht verfügbar, WebP wird verwendet:', e.message); }
  }
  /** Umwandler und Texturpaket holen. Beide werden nach Gebrauch wieder freigegeben und bei Bedarf neu geholt */
  umwandler() {
    return this.um ??= (async () => { const w = fetch('vendor/basis/basis_transcoder.wasm').then(q => { if (!q.ok) throw new Error(q.status); return q.arrayBuffer(); }); if (!globalThis.BASIS) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/basis/basis_transcoder.js'; s.onload = ok; s.onerror = () => no(new Error('Transcoder fehlt')); document.head.append(s); }); const wasmBinary = await w, B = await Promise.race([globalThis.BASIS({ wasmBinary }), new Promise((_, no) => setTimeout(() => no(new Error('Zeitüberschreitung')), 8000))]); B.initializeBasis(); const q = await fetch('assets/tex/gpu.bin'); if (!q.ok) throw new Error('Texturpaket ' + q.status); const b = await q.arrayBuffer(), n = new DataView(b).getUint32(0, true); this.B = B; this.paket = { v: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, o: 4 + n }; return B; })().catch(e => { this.um = null; throw e; });
  }
  /** Nach dem Laden: Rohdaten der Modelle, Texturpaket und Umwandler loslassen */
  raeum() { clearTimeout(this.rz); this.rz = setTimeout(() => { if (this.offen) return this.raeum(); this.B = this.paket = this.um = this.bodenpaket = null; VORAUS.v = null; }, 4000); for (const k in this.models) { const g = this.models[k]; g.parser = null; } }
  async ktx(t, name, max) {
    this.offen = (this.offen || 0) + 1; try { await this.umwandler(); return await this.ktx1(t, name, max); } finally { this.offen--; if (this.fertig) this.raeum(); }
  }
  async ktx1(t, name, max) {
    const P = this.paket, e = P.v[name]; if (!e) throw new Error('Nicht im Texturpaket: ' + name); await new Promise(r => setTimeout(r, 0)); const f = new this.B.KTX2File(new Uint8Array(P.b, P.o + e[0], e[1])); try { if (!f.isValid() || !f.startTranscoding()) throw new Error('KTX2 ungültig: ' + name); const [tf, ef] = f.getHasAlpha() ? this.gpu.rgba : this.gpu.rgb, M = []; for (let i = 0; i < f.getLevels(); i++) { const L = f.getImageLevelInfo(i, 0, 0), w = L.origWidth, h = L.origHeight; if (w > max && i < f.getLevels() - 1) continue; const d = new Uint8Array(f.getImageTranscodedSizeInBytes(i, 0, 0, tf)); if (!f.transcodeImage(d, i, 0, 0, tf, 0, -1, -1)) throw new Error('Umwandlung: ' + name); M.push({ data: d, width: w, height: h }); } t.format = ef; t.mipmaps = M; t.image = { width: M[0].width, height: M[0].height }; t.bytes = M.reduce((s, m) => s + m.data.length, 0); t.onUpdate = () => { t.mipmaps = []; t.onUpdate = null; }; } finally { f.close(); f.delete(); }
  }
  /** Rückfall für eine einzelne Datei: unkomprimiert, ohne weitere Verkleinerungsstufen */
  async roh(t, name, max, flip) { const im = await this.image(`assets/tex/${name}.webp`, max), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); if (flip) { g.translate(0, c.height); g.scale(1, -1); } g.drawImage(im, 0, 0); t.format = THREE.RGBAFormat; t.minFilter = THREE.LinearFilter; t.mipmaps = [{ data: new Uint8Array(g.getImageData(0, 0, c.width, c.height).data.buffer), width: c.width, height: c.height }]; t.image = { width: c.width, height: c.height }; t.bytes = c.width * c.height * 4; }
  _track(pr, name) { this.total++; const q = pr.catch(e => { this.failed.push(name); console.error('Asset fehlt:', name, e); }).finally(() => { this.done++; this.on(this.done / this.total); }); this.pending.push(q); return pr; }
  async image(url, max) {
    const im = new Image(); im.decoding = 'async'; im.src = url; await im.decode();
    if (!max || im.width <= max) return im;
    const c = document.createElement('canvas'); c.width = max; c.height = Math.round(im.height * max / im.width); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c;
  }
  /** Liefert sofort ein Texturobjekt, dessen Bild nachgeladen wird. */
  tex(name, { srgb = false, flip = false, repeat = true, max = this.p.tex } = {}) {
    if (this.gpu && max === this.p.tex) max = Math.max(max, 1024); max = Math.min(max, /^(s_|w_|l_|b_|c_hair|c_eye|p_metal|p_cloth|v_vine|v_metal)/.test(name) ? 512 : /_a$/.test(name) ? 512 : max); const key = name + (flip ? '^' : ''); if (this.tx.has(key)) return this.tx.get(key);
    const gpu = this.gpu && !/^c_eye/.test(name); const t = gpu ? new THREE.CompressedTexture([], 1, 1) : new THREE.Texture(); t.flipY = gpu ? false : flip; if (gpu) t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = this.aniso; t.name = name; this.tx.set(key, t);
    if (gpu) { this._track(this.ktx(t, name, max).catch(e => { console.warn(e.message); return this.roh(t, name, max, flip); }), name).then(() => { t.needsUpdate = true; }, () => {}); return t; }
    this._track(this.image(`assets/tex/${name}.webp`, max), name).then(im => { t.image = im; t.needsUpdate = true; }, () => {}); return t;
  }
  /** Bodenbilder als komprimierter Stapel (ein Byte je Bildpunkt statt vier); ohne passende Grafikeinheit wie bisher unkomprimiert */
  array(names, size, srgb) {
    if (!this.gpu) return this.arrayRoh(names, size, srgb); const A = this.r.extensions.has('WEBGL_compressed_texture_astc') && !/[?&]ohneastc/.test(location.search), [tf, ef] = A ? [10, THREE.RGBA_ASTC_4x4_Format] : this.gpu.rgba, t = new THREE.CompressedArrayTexture([], size, size, names.length, ef); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = this.aniso;
    const roh = async e => { console.warn(e.message); const D = new Uint8Array(size * size * 4 * names.length), c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d', { willReadFrequently: true }); for (const [i, n] of names.entries()) { g.drawImage(await this.image(`assets/tex/${n}.webp`), 0, 0, size, size); D.set(g.getImageData(0, 0, size, size).data, i * size * size * 4); } t.format = THREE.RGBAFormat; t.minFilter = THREE.LinearFilter; t.mipmaps = [{ data: D, width: size, height: size }]; t.needsUpdate = true; };
    this.offen = (this.offen || 0) + 1; this._track((async () => {
      await this.umwandler(); const P = await (this.bodenpaket ??= fetch('assets/tex/boden.bin').then(q => { if (!q.ok) throw new Error('Bodenpaket ' + q.status); return q.arrayBuffer(); }).then(b => { const n = new DataView(b).getUint32(0, true); return { v: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, o: 4 + n }; })), M = [];
      for (const [i, n] of names.entries()) { await new Promise(r => setTimeout(r, 0)); const e = P.v[n], f = new this.B.KTX2File(new Uint8Array(P.b, P.o + e[0], e[1])); try { if (!f.isValid() || !f.startTranscoding()) throw new Error('KTX2 ungültig: ' + n); let z = 0; for (let l = 0; l < f.getLevels(); l++) { const L = f.getImageLevelInfo(l, 0, 0); if (L.origWidth > size) continue; const g = f.getImageTranscodedSizeInBytes(l, 0, 0, tf), m = M[z] ??= { data: new Uint8Array(g * names.length), width: L.origWidth, height: L.origHeight }; if (!f.transcodeImage(m.data.subarray(g * i, g * (i + 1)), l, 0, 0, tf, 0, -1, -1)) throw new Error('Umwandlung: ' + n); z++; } } finally { f.close(); f.delete(); } }
      t.mipmaps = M; t.bytes = M.reduce((s, m) => s + m.data.length, 0); t.onUpdate = () => { t.mipmaps = []; t.onUpdate = null; }; t.needsUpdate = true;
    })().catch(roh).finally(() => { this.offen--; }), names[0] + ' …'); return t;
  }
  arrayRoh(names, size, srgb) {
    const data = new Uint8Array(size * size * 4 * names.length); const t = new THREE.DataArrayTexture(data, size, size, names.length); t.format = THREE.RGBAFormat; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = this.aniso;
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d', { willReadFrequently: true });
    const all = names.map((n, i) => this._track(this.image(`assets/tex/${n}.webp`), n).then(im => { g.drawImage(im, 0, 0, size, size); data.set(g.getImageData(0, 0, size, size).data, i * size * size * 4); }));
    Promise.all(all).then(() => { t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; }, () => {}); return t;
  }
  model(name) { return this._track(this.gl.loadAsync(`assets/models/${name}.glb`), name).then(g => (this.models[name] = g)); }
  async ready() { let n; do { n = this.pending.length; await Promise.all(this.pending); } while (n !== this.pending.length); if (this.failed.length) throw new Error('Nicht geladen: ' + this.failed.join(', ')); }
}
