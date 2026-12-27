// Wiese am Steinweg: Hier steht eine Tür (js/wegrand/tuer.js). Die Welt hält nur den Platz frei
export const TP = { x: -224.5, z: 150, ry: -Math.PI / 2 };
export const bauTuerplatz = W => { W.avoid.push([TP.x + 1, TP.z, 8.5, true], [TP.x - 5, TP.z, 4, true]); (W.roden ??= []).push([TP.x + 1, TP.z, 10]); };
