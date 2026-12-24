// KTX2-Dateien zu einem Paket bündeln: node ktxpack.mjs <ordner mit .ktx2> <ziel.bin>
// Aufbau: 4 Byte Länge des Verzeichnisses, Verzeichnis als JSON {name:[Anfang,Länge]}, Daten
import fs from 'fs'; const [d, z] = process.argv.slice(2), v = {}, B = []; let o = 0;
for (const f of fs.readdirSync(d).filter(f => f.endsWith('.ktx2')).sort()) { const b = fs.readFileSync(`${d}/${f}`); v[f.slice(0, -5)] = [o, b.length]; B.push(b); o += b.length; }
const j = Buffer.from(JSON.stringify(v)), l = Buffer.alloc(4); l.writeUInt32LE(j.length); fs.writeFileSync(z, Buffer.concat([l, j, ...B])); console.log(B.length, 'Dateien', o);
