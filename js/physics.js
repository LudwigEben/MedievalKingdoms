// Leichte Kollision: gedrehte Quader, Zylinder und begehbare Flächen im Raster
import { HALF } from './layout.js';
const CS = 8, W = Math.ceil(HALF * 2 / CS);
export class Physics {
  constructor(terrain) { this.t = terrain; this.solid = Array.from({ length: W * W }, () => []); this.floor = Array.from({ length: W * W }, () => []); this.all = []; }
  _put(grid, o, x0, x1, z0, z1) { const q = v => Math.max(0, Math.min(W - 1, Math.floor((v + HALF) / CS))); for (let j = q(z0); j <= q(z1); j++) for (let i = q(x0); i <= q(x1); i++) grid[j * W + i].push(o); }
  _cell(grid, x, z) { const i = Math.floor((x + HALF) / CS), j = Math.floor((z + HALF) / CS); return i < 0 || j < 0 || i >= W || j >= W ? [] : grid[j * W + i]; }
  box(x, z, hw, hd, rot, y0, y1, o = {}) { const c = { k: 0, x, z, hw, hd, c: Math.cos(rot), s: Math.sin(rot), y0, y1, on: true, cam: o.cam !== false, ...o }; const R = Math.hypot(hw, hd) + .6; this._put(this.solid, c, x - R, x + R, z - R, z + R); this.all.push(c); return c; }
  cyl(x, z, r, y0, y1, o = {}) { const c = { k: 1, x, z, r, y0, y1, on: true, cam: o.cam !== false, ...o }; this._put(this.solid, c, x - r - .6, x + r + .6, z - r - .6, z + r + .6); this.all.push(c); return c; }
  /** Begehbare Fläche; dy = Höhenänderung vom lokalen -z zum +z Rand */
  flat(x, z, hw, hd, rot, y, dy = 0, surf = 'wood') { const c = { x, z, hw, hd, c: Math.cos(rot), s: Math.sin(rot), y, dy, surf }; const R = Math.hypot(hw, hd); this._put(this.floor, c, x - R, x + R, z - R, z + R); return c; }
  ground(x, z, y = 1e9) { let g = y < -20 ? -60 : this.t.height(x, z); this.surf = null; for (const f of this._cell(this.floor, x, z)) { const dx = x - f.x, dz = z - f.z, u = dx * f.c - dz * f.s, v = dx * f.s + dz * f.c; if (Math.abs(u) > f.hw || Math.abs(v) > f.hd) continue; const h = f.y + (f.dy ? (v / f.hd * .5 + .5) * f.dy : 0); if (h > g && h < y + .62) { g = h; this.surf = f.surf; } } return g; }
  /** Schiebt einen Kreis aus allen Hindernissen; p = {x,y,z} */
  push(p, r, h) { let hit = false; for (let it = 0; it < 2; it++) for (const c of this._cell(this.solid, p.x, p.z)) { if (!c.on || p.y + .42 > c.y1 || p.y + h < c.y0) continue; const dx = p.x - c.x, dz = p.z - c.z; if (c.k) { const d = Math.hypot(dx, dz), m = c.r + r; if (d < m) { const q = d || .001; p.x = c.x + dx / q * m; p.z = c.z + dz / q * m; hit = true; } continue; }
      const u = dx * c.c - dz * c.s, v = dx * c.s + dz * c.c, cu = Math.max(-c.hw, Math.min(c.hw, u)), cv = Math.max(-c.hd, Math.min(c.hd, v)); let nu = u - cu, nv = v - cv; const d = Math.hypot(nu, nv); if (d >= r) continue; let mu, mv; if (d > 1e-5) { mu = nu / d * (r - d); mv = nv / d * (r - d); } else { const pu = c.hw - Math.abs(u), pv = c.hd - Math.abs(v); if (pu < pv) { mu = Math.sign(u || 1) * (pu + r); mv = 0; } else { mu = 0; mv = Math.sign(v || 1) * (pv + r); } } p.x += mu * c.c + mv * c.s; p.z += -mu * c.s + mv * c.c; hit = true; } return hit; }
  /** true, wenn der Kreis noch deutlich in einem Hindernis steckt */
  deep(p, r, h) { for (const c of this._cell(this.solid, p.x, p.z)) { if (!c.on || p.y + .42 > c.y1 || p.y + h < c.y0) continue; const dx = p.x - c.x, dz = p.z - c.z; if (c.k ? Math.hypot(dx, dz) < c.r + r : Math.hypot(Math.max(0, Math.abs(dx * c.c - dz * c.s) - c.hw), Math.max(0, Math.abs(dx * c.s + dz * c.c) - c.hd)) < r) return true; } return false; }
  /** Strahl gegen Hindernisse, liefert Trefferabstand oder max */
  ray(o, d, max, camOnly = false) { let best = max; const seen = new Set(), n = Math.ceil(max / (CS * .45)) + 1; for (let i = 0; i <= n; i++) { const t = max * i / n; for (const c of this._cell(this.solid, o.x + d.x * t, o.z + d.z * t)) { if (seen.has(c)) continue; seen.add(c); if (!c.on || (camOnly && !c.cam)) continue; const h = this._rc(c, o, d, best); if (h < best) best = h; } }
    const st = 1.2; if (o.y > -20) for (let t = st; t < best; t += st) if (this.t.height(o.x + d.x * t, o.z + d.z * t) > o.y + d.y * t - .12) { best = Math.max(.3, t - st); break; } return best; }
  _rc(c, o, d, max) { const dx = o.x - c.x, dz = o.z - c.z; let t0 = 0, t1 = max; const slab = (p, v, a, b) => { if (Math.abs(v) < 1e-7) return p >= a && p <= b; let q = (a - p) / v, w = (b - p) / v; if (q > w) [q, w] = [w, q]; t0 = Math.max(t0, q); t1 = Math.min(t1, w); return t0 <= t1; }; if (!slab(o.y, d.y, c.y0, c.y1)) return max;
    if (c.k) { const a = d.x * d.x + d.z * d.z, b = dx * d.x + dz * d.z, q = dx * dx + dz * dz - c.r * c.r; if (a < 1e-7) return q < 0 ? t0 : max; const D = b * b - a * q; if (D < 0) return max; const s = Math.sqrt(D), h0 = (-b - s) / a, h1 = (-b + s) / a; t0 = Math.max(t0, h0); t1 = Math.min(t1, h1); return t0 <= t1 ? t0 : max; }
    return slab(dx * c.c - dz * c.s, d.x * c.c - d.z * c.s, -c.hw, c.hw) && slab(dx * c.s + dz * c.c, d.x * c.s + d.z * c.c, -c.hd, c.hd) ? t0 : max; }
  sees(a, b) { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz) || 1; return this.ray(a, { x: dx / l, y: dy / l, z: dz / l }, l) >= l - .3; }
}
