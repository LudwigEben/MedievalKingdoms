// Rechnet lange Klänge im Hintergrund, damit das Bild nicht stockt
import { SYN } from './klang.js';
onmessage = e => { const [d, f] = SYN[e.data], r = 22050, o = new Float32Array(Math.floor(d * r)); f(o, r); postMessage(o, [o.buffer]); };
