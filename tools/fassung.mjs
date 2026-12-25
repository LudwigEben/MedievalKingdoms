// Schreibt dateien.json: Verzeichnis aller Spieldateien mit Prüfsumme und Größe für den Offline-Betrieb.
// Vor jeder Veröffentlichung ausführen: node tools/fassung.mjs
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto'; import { fileURLToPath } from 'url';
import { quelle } from './voraus.mjs';
const W = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), L = [], geh = d => { for (const e of fs.readdirSync(path.join(W, d), { withFileTypes: true })) { const p = path.posix.join(d, e.name); e.isDirectory() ? geh(p) : L.push(p); } };
L.push('index.html', 'manifest.webmanifest', 'LIZENZEN.md'); for (const d of ['css', 'js', 'vendor', 'assets', 'symbol']) geh(d); const dateien = {}; for (const p of L.sort()) { const b = fs.readFileSync(path.join(W, p)); dateien[p] = [createHash('sha256').update(b).digest('hex').slice(0, 24), b.length]; }
{ const { gunzipSync } = await import('zlib'), b = gunzipSync(fs.readFileSync(path.join(W, 'assets/voraus.bin'))), q = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))).quelle; if (q !== quelle()) { console.error('assets/voraus.bin ist veraltet. Erst ausführen: node tools/voraus.mjs'); process.exit(1); } }
const k = createHash('sha256').update(JSON.stringify(dateien)).digest('hex').slice(0, 6), alt = (() => { try { return JSON.parse(fs.readFileSync(path.join(W, 'dateien.json'))); } catch { return null; } })(); if (alt?.version.endsWith(k)) { console.log('unverändert', alt.version); process.exit(); }
const version = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' · ' + k; fs.writeFileSync(path.join(W, 'dateien.json'), JSON.stringify({ version, dateien })); console.log(version, L.length + ' Dateien', (Object.values(dateien).reduce((s, d) => s + d[1], 0) / 1048576).toFixed(1) + ' MB');
