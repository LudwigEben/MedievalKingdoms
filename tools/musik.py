#!/usr/bin/env python3
"""Eigene Musik für Startbild und Filmszenen. Alle Stücke sind für dieses Spiel komponiert und werden hier vollständig berechnet:
gezupfte Saiten (Karplus-Strong), gestrichene Fiedel, Flöte, Rahmentrommel, Leierdrone, Kirchenhall. Keine fremden Aufnahmen.
python3 tools/musik.py [ziel] [stück ...]   braucht numpy, scipy und ffmpeg"""
import sys, subprocess, numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
R = 44100; TAU = 2 * np.pi; rng = np.random.default_rng(1184)
NOTE = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 10, 'h': 11}
def hz(n):
    i = 1; s = NOTE[n[0]]
    if n[i] == '#': s += 1; i += 1
    return 440 * 2 ** ((s + 12 * (int(n[i:]) + 1) - 69) / 12)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=R, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=R, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=R, output='sos'), x)
def koerper(x, L): return x * .55 + sum(bp(x, f * .88, f * 1.14, 1) * g for f, g in L)
def saite(f, d, v=1, hell=.5, hart=.5):
    """Gezupfte Saite: Rauschstoß in einer gedämpften Schleife mit Bruchteilverzögerung"""
    s = .5 - .32 * hell; n = int(R * d); per = R / f; N = int(per - s); fr = per - s - N; ex = np.zeros(n); b = rng.uniform(-1, 1, N); b = lp(np.tile(b, 3), 900 + 5200 * hell * (.5 + v * .5), 1)[N:2 * N]; pk = max(1, int(N * (.18 + .2 * (1 - hart)))); b = b - np.roll(b, pk); ex[:N] = b / (np.abs(b).max() + 1e-9)
    g = 10 ** (-3 / (f * (1.6 + 3.2 * (220 / f) ** .5)))
    a = np.zeros(N + 3); a[0] = 1; k = np.array([(1 - s) * (1 - fr), (1 - s) * fr + s * (1 - fr), s * fr]) * g; a[N:N + 3] -= k
    y = lfilter([1], a, ex); y *= np.minimum(1, np.arange(n) / 40); e = np.ones(n); m = min(n, int(R * .12)); e[-m:] = np.linspace(1, 0, m); return y * e * v * .5
def harfe(f, d, v=1): return 1.75 * koerper(saite(f, max(d, 2.6), v, .42, .3), [(190, .5), (420, .4), (900, .25)])
def laute(f, d, v=1): return 1.35 * koerper(saite(f, max(d, 1.4), v, .72, .8), [(140, .5), (310, .6), (1250, .3)])
def fiedel(f, d, v=1, an=.16, zart=.5):
    n = int(R * (d + .22)); t = np.arange(n) / R; vib = np.clip((t - .28) / .6, 0, 1) * .0052 * np.sin(TAU * (5.1 + .3 * np.sin(t * .9)) * t + rng.uniform(0, 6)); dr = np.cumsum(rng.normal(0, 1, n)); dr = lp(dr - dr.mean(), 3, 1); dr = dr / (np.abs(dr).max() + 1e-9) * .0016
    ph = np.cumsum(f * (1 + vib + dr) * (1 - .012 * np.exp(-t * 26))) / R * TAU; y = np.zeros(n); K = int(min(26, 9000 / f))
    e = np.minimum(1, t / an) ** 1.4 * (1 + .16 * np.sin(np.pi * np.clip(t / d, 0, 1))); r = int(R * .22); e[-r:] *= np.linspace(1, 0, r) ** 1.5
    for k in range(1, K): y += np.sin(k * ph + k * .7) / k ** (1.02 + .55 * zart) * (.4 + .6 * e ** (k * .12)) * (1 if k % 5 else .6)
    y = y * .5 + bp(rng.normal(0, 1, n), 1800, 5200, 1) * .035 * (1 + 2.5 * np.exp(-t * 18)); y = koerper(hp(y, 130, 1), [(285, .7), (460, .9), (1050, .55), (2500, .5)]); return lp(y, 5200 - 1500 * zart, 1) * e * v * .3
def floete(f, d, v=1):
    n = int(R * (d + .14)); t = np.arange(n) / R; vib = np.clip((t - .35) / .7, 0, 1) * .0045 * np.sin(TAU * 4.7 * t + rng.uniform(0, 6)); ph = np.cumsum(f * (1 + vib - .02 * np.exp(-t * 34))) / R * TAU; e = np.minimum(1, t / .07) ** 1.2; r = int(R * .14); e[-r:] *= np.linspace(1, 0, r); e *= 1 + 22 * vib
    y = np.sin(ph) + .24 * np.sin(2 * ph + .4) + .13 * np.sin(3 * ph) + .03 * np.sin(4 * ph); h = bp(rng.normal(0, 1, n), f * .9, min(f * 3.4, 12000), 1); return (y * .34 + h * (.05 + .2 * np.exp(-t * 30))) * e * v * .6
def leier(f, d, v=1):
    n = int(R * d); t = np.arange(n) / R; y = np.zeros(n)
    for c in (-.0014, 0, .0017):
        ph = TAU * f * (1 + c) * t + rng.uniform(0, 6)
        for k in range(1, 15): y += np.sin(k * ph) / k ** 1.25
    y *= 1 + .07 * np.sin(TAU * 1.15 * t) + .05 * np.sin(TAU * .31 * t + 1); e = np.minimum(1, t / 2.2) * np.minimum(1, (d - t) / 2.4); return lp(koerper(y, [(230, .5), (640, .5), (1500, .3)]), 2400, 1) * e * v * .12
def trommel(v=1, tief=74, rand=0):
    n = int(R * 1.1); t = np.arange(n) / R; f = tief * (1 + .55 * np.exp(-t * 30)); y = np.sin(TAU * np.cumsum(f) / R) * np.exp(-t * 6.5) + .35 * np.sin(TAU * np.cumsum(f * 1.59) / R) * np.exp(-t * 12); y = y * (1 - rand * .7) + bp(rng.normal(0, 1, n), 700, 3200, 1) * np.exp(-t * (38 - 10 * rand)) * (.22 + .5 * rand); return y * v * .8
def glas(f, d, v=1):
    n = int(R * max(d, 4)); t = np.arange(n) / R; return sum(np.sin(TAU * f * q * t) * np.exp(-t * k) * a for q, k, a in [(1, .9, 1), (2.01, 1.5, .4), (2.98, 2.4, .22), (5.1, 4, .1)]) * np.minimum(1, t / .004) * v * .16
def hallkern(l=2.8, d=4200):
    n = int(R * l); t = np.arange(n) / R; out = []
    for _ in range(2):
        x = rng.normal(0, 1, n) * np.exp(-t * 6.9 / l); a = lp(x, d, 1); b = lp(x, 1500, 1); k = np.exp(-t * 2.2); y = a * k + b * (1 - k); y[:int(R * .012)] = 0
        for q in (.017, .023, .031, .043): y[int(R * (q + rng.uniform(0, .004)))] += rng.uniform(2, 5) * (1 if rng.random() > .5 else -1)
        y = hp(y, 170, 1); out.append(y / np.sqrt((y ** 2).sum()))
    return out
class Stueck:
    def __init__(s, bpm, takte, nach=4): s.b = 60 / bpm; s.d = takte * s.b; s.n = int(R * (s.d + nach)); s.t = np.zeros((2, s.n)); s.h = np.zeros((2, s.n))
    def setz(s, y, t, pan=0, hall=.3):
        i = max(0, int(t * R)); y = y[:s.n - i]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        for c, g in ((0, l), (1, r)): s.t[c, i:i + len(y)] += y * g; s.h[c, i:i + len(y)] += y * g * hall
    def weise(s, inst, noten, ab=0, v=.8, pan=0, hall=.3, lang=1, locker=.012, bogen=None):
        """noten: 'd4:1.5 a4:.5 -:1 d4+a4:2 g4:1!' ; Dauer in Schlägen, ! betont, + Mehrklang"""
        t = ab; W = noten.split(); n = len(W)
        for i, w in enumerate(W):
            if w == '|': continue
            a = w.endswith('!'); w = w.rstrip('!'); p, _, d = w.partition(':'); d = float(d or 1); vv = v * (1.18 if a else 1) * rng.uniform(.93, 1.05) * (bogen(i / n) if bogen else 1)
            if p != '-':
                for j, q in enumerate(p.split('+')): s.setz(inst(hz(q), d * s.b * lang, vv), t * s.b + rng.uniform(0, locker) + j * .018, pan, hall)
            t += d
        return t
    def fertig(s, pfad, schleife=True, laut=-17, kern=None, blende=0):
        k = kern or hallkern(); m = np.stack([s.t[c] + fftconvolve(s.h[c], k[c])[:s.n] for c in (0, 1)]); m = np.stack([hp(x, 38) for x in m]); L = int(s.d * R)
        if schleife: m[:, :s.n - L] += m[:, L:]; m = m[:, :L]
        if blende: f = int(R * blende); m[:, :f] *= np.linspace(0, 1, f)
        m /= np.sqrt((m ** 2).mean()) + 1e-9; m *= 10 ** (laut / 20); m = np.tanh(m * 1.15) / 1.15; m = np.clip(m, -.98, .98); w = (m.T * 32767).astype('<i2').tobytes()
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(R), '-ac', '2', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '80k', '-ar', '32000', pfad], input=w, check=True); print(pfad, round(m.shape[1] / R, 1), 's')
# ---- Leitweise „Bruder“: dorisch auf d, im Dreier. Sie kehrt in fast allen Stücken wieder
A1 = 'd4:1.5 a4:.5 g4:1 | f4:.5 g4:.5 a4:2 | c5:1.5 h4:.5 a4:1 | g4:2 e4:1'
A2 = 'f4:1.5 e4:.5 d4:1 | e4:.5 f4:.5 g4:2 | a4:1 g4:.5 f4:.5 e4:1 | d4:3'
B1 = 'a4:1 d5:1.5 c5:.5 | h4:.5 a4:.5 h4:2 | c5:1.5 h4:.5 a4:1 | g4:1 a4:2'
B2 = 'f4:1 a4:1 g4:.5 f4:.5 | e4:1.5 f4:.5 g4:1 | f4:1 e4:.5 d4:.5 c4:1 | d4:3'
def brech(akk, form='012321', d=.5): # gebrochene Akkorde
    o = []
    for a in akk.split():
        t = a.split('+')
        for c in form: o.append(f'{t[int(c) % len(t)]}:{d}')
    return ' '.join(o)
AK = 'd3+a3+d4+f4 d3+a3+d4+f4 c3+g3+c4+e4 c3+g3+c4+e4 d3+a3+d4+f4 c3+g3+c4+e4 a2+e3+a3+c4 d3+a3+d4+f4'
BK = 'd3+a3+d4+f4 g2+d3+g3+h3 f3+a3+c4+f4 c3+g3+c4+e4 f3+a3+c4+f4 c3+g3+c4+e4 a2+e3+a3+c4 d3+a3+d4+f4'
def titel(z):
    s = Stueck(76, 120); s.weise(harfe, brech(AK), 0, .5, -.25, .5); s.weise(harfe, brech(BK), 24, .55, -.25, .5); s.weise(harfe, brech(AK), 48, .62, -.25, .45); s.weise(harfe, brech(BK), 72, .66, -.25, .45); s.weise(harfe, brech(AK, '0123--'.replace('-', '2')), 96, .45, -.25, .5)
    s.weise(floete, A1 + ' ' + A2, 24 - 24 + 0 + 0, .0001); s.weise(floete, A1 + ' ' + A2, 24, .5, .3, .6); s.weise(fiedel, A1 + ' ' + A2, 48, .62, .1, .5); s.weise(floete, 'f4:3 e4:3 a4:3 e4:3 d4:3 g4:3 c5:3 a4:3', 48, .3, .4, .6); s.weise(fiedel, B1 + ' ' + B2, 72, .74, .1, .5); s.weise(floete, 'f5:3 d5:3 a4:3 c5:3 a4:3 c5:3 a4:3 a4:3', 72, .3, .4, .6); s.weise(fiedel, 'd4:6 c4:6 d4:3 c4:3 a3:3 d4:3', 96, .4, .1, .6)
    s.weise(fiedel, 'd3:6 c3:6 d3:3 c3:3 a2:3 d3:3', 48, .5, -.4, .4); s.weise(fiedel, 'd3:3 g2:3 f3:3 c3:3 f3:3 c3:3 a2:3 d3:3', 72, .6, -.4, .4); s.setz(leier(hz('d3'), 96 * s.b, .5), 24 * s.b, 0, .4)
    for i in range(16): s.setz(trommel(.36 + .012 * i), (48 + i * 3) * s.b, -.05, .35); s.setz(trommel(.16, 96, .6), (48 + i * 3 + 2) * s.b, .1, .35)
    s.fertig(z, laut=-18)
def still(z):
    s = Stueck(63, 96); s.weise(harfe, brech(AK, '013210'), 0, .5, -.2, .55); s.weise(harfe, brech(BK, '013210'), 24, .52, -.2, .55); s.weise(harfe, brech(AK, '013210'), 48, .5, -.2, .55); s.weise(harfe, brech('d3+a3+d4+f4 c3+g3+c4+e4 f3+a3+c4+f4 c3+g3+c4+e4 g2+d3+g3+h3 d3+a3+d4+f4 a2+e3+a3+c4 d3+a3+d4+f4', '013210'), 72, .46, -.2, .55)
    s.weise(floete, B1 + ' ' + B2, 24, .42, .25, .7); s.weise(harfe, A1.replace('4:', '5:').replace('c5:', 'c6:') + ' ' + A2.replace('4:', '5:'), 48, .42, .3, .7); s.weise(floete, '-:6 a4:3 c5:2 h4:1 d5:3 a4:3 g4:2 e4:1 d4:3', 72, .36, .25, .7); s.fertig(z, laut=-20)
def trauer(z):
    s = Stueck(52, 72); T1 = 'a4:2 b4:1 | a4:1.5 g4:.5 f4:1 | e4:2 f4:.5 g4:.5 | a4:3 | d5:2 c5:1 | b4:1.5 a4:.5 g4:1 | f4:1 e4:1.5 d4:.5 | d4:3'; T2 = 'f4:1 g4:1 a4:1 | b4:2 a4:1 | g4:1.5 a4:.5 b4:1 | a4:3 | g4:1 f4:1 e4:1 | f4:1.5 e4:.5 d4:1 | c#4:2 d4:.5 e4:.5 | d4:3'
    s.weise(fiedel, T1, 0, .66, .1, .6, 1.02); s.weise(fiedel, T2, 24, .7, .1, .6, 1.02); s.weise(fiedel, T1, 48, .6, .1, .6, 1.02); s.weise(fiedel, 'f4:3 d4:3 c4:3 e4:3 f4:3 d4:3 a3:3 a3:3', 48, .4, .4, .6); s.weise(fiedel, 'd3:6 a2:6 b2:3 g2:3 a2:3 d3:3 d3:3 g2:3 g2:3 d3:3 c3:3 d3:3 a2:3 d3:3 d3:6 a2:6 b2:3 g2:3 a2:3 d3:3', 0, .42, -.35, .5, 1.03)
    s.weise(harfe, '-:2 d3+a3:4 a2+e3:6 b2+f3:3 g2+d3:3 a2+e3:3 d3+a3:1', 0, .4, -.2, .7); s.weise(harfe, 'd3+f3+a3:3 g2+d3+b3:3 g2+d3+b3:3 d3+a3+f4:3 c3+g3+e4:3 d3+a3+f4:3 a2+e3+c#4:3 d3+a3+d4:3', 24, .4, -.2, .7); s.weise(harfe, 'd3+a3:6 a2+e3:6 b2+f3:3 g2+d3:3 a2+e3:3 d3+a3:3', 48, .42, -.2, .7); s.fertig(z, laut=-20)
def dunkel(z):
    s = Stueck(60, 64); 
    for f, a, v in (('d2', 0, 1), ('a2', 8, .6), ('d#3', 20, .3), ('d2', 32, .9), ('g#2', 40, .4)): s.setz(leier(hz(f), (32 if f == 'd2' else 20) * s.b + 1, v * .9), a * s.b, rng.uniform(-.4, .4), .6)
    s.weise(fiedel, '-:6 d3:4 d#3:3 d3:5 -:3 f3:3 e3:4 d#3:4 -:5 a3:3 g#3:4 d3:6 d#3:3 d3:6', 0, .5, -.2, .8, 1); s.weise(fiedel, '-:20 a4:5 g#4:5 -:12 d5:4 d#5:4 d5:6', 0, .15, .5, 1)
    for i in range(16): s.setz(trommel(.42 if i % 4 == 0 else .28, 52), i * 4 * s.b, 0, .5); s.setz(trommel(.2, 50), (i * 4 + .42) * s.b, 0, .5)
    for t, f in ((13, 'd5'), (27, 'd#5'), (45, 'a5'), (58, 'g#5')): s.setz(glas(hz(f), 5, .5), t * s.b, rng.uniform(-.6, .6), 1)
    s.fertig(z, laut=-20)
def aufbruch(z):
    s = Stueck(112, 96); L = 'd3+a3+d4:1! a3:.5 d4:.5 a3:.5 f4:.5'; C = 'c3+g3+c4:1! g3:.5 c4:.5 g3:.5 e4:.5'; G = 'g2+d3+g3:1! d3:.5 g3:.5 d3:.5 h3:.5'; F = 'f3+a3+c4:1! a3:.5 c4:.5 a3:.5 f4:.5'; H = 'a2+e3+a3:1! e3:.5 a3:.5 e3:.5 c4:.5'
    for k in range(4): s.weise(laute, ' '.join([L, L, C, C, L, C, H, L] if k % 2 == 0 else [L, G, F, C, F, C, H, L]), k * 24, .6, -.3, .22)
    s.weise(fiedel, A1 + ' ' + A2, 24 - 24, .55, .2, .35, .95); s.weise(fiedel, B1 + ' ' + B2, 24, .62, .2, .35, .95); s.weise(fiedel, A1 + ' ' + A2, 48, .66, .2, .35, .95); s.weise(floete, (A1 + ' ' + A2).replace('4:', '5:').replace('c5:', 'c6:') if 0 else 'f5:3 e5:1.5 f5:1.5 e5:3 c5:2 e5:1 d5:3 c5:3 c5:2 e5:1 d5:3', 48, .34, .45, .5); s.weise(fiedel, B1 + ' ' + B2, 72, .7, .2, .35, .95); s.weise(floete, 'd5:1 f5:1.5 e5:.5 d5:3 a5:1.5 g5:.5 f5:1 e5:3 f5:1 a5:1 g5:.5 f5:.5 e5:3 e5:3 d5:3', 72, .36, .45, .5)
    s.weise(fiedel, 'd3:6 c3:6 d3:3 c3:3 a2:3 d3:3 d3:3 g2:3 f3:3 c3:3 f3:3 c3:3 a2:3 d3:3 ' * 2, 0, .42, -.45, .3)
    for i in range(32): s.setz(trommel(.6, 78), i * 3 * s.b, 0, .25); s.setz(trommel(.24, 100, .7), (i * 3 + 1) * s.b, .15, .25); s.setz(trommel(.3, 92, .4), (i * 3 + 2) * s.b, -.1, .25); (i % 2 and s.setz(trommel(.18, 110, .8), (i * 3 + 2.5) * s.b, .15, .25))
    s.fertig(z, laut=-18, kern=hallkern(1.7))
def wunder(z):
    s = Stueck(58, 72); s.setz(leier(hz('d3'), 72 * s.b + 2, .5), 0, 0, .7); s.setz(leier(hz('a3'), 60 * s.b, .3), 8 * s.b, .2, .8)
    s.weise(harfe, brech('d4+a4+e5+f5 d4+g4+d5+h5 c4+g4+e5+a5 d4+a4+d5+f5 f4+c5+e5+a5 g4+d5+h5+e5 c4+g4+e5+g5 d4+a4+e5+a5 ' * 3, '012312'), 0, .3, -.3, .9)
    for t, f in ((3, 'd6'), (9, 'a5'), (16, 'e6'), (22, 'd6'), (30, 'h5'), (37, 'a6'), (45, 'e6'), (52, 'd6'), (61, 'a5'), (66, 'f6')): s.setz(glas(hz(f), 5, .5), t * s.b, rng.uniform(-.7, .7), 1)
    s.weise(floete, 'a4:4 d5:2 e5:5 -:1 f5:2 e5:1 d5:3 h4:3 a4:3', 24, .34, .3, .9); s.weise(fiedel, 'd4:3 e4:3 f4:3 a4:3 c5:3 h4:3 g4:3 a4:3', 48, .3, .1, .8, 1.05); s.fertig(z, laut=-21, kern=hallkern(4))
ST = {'m_titel': titel, 'm_still': still, 'm_trauer': trauer, 'm_dunkel': dunkel, 'm_aufbruch': aufbruch, 'm_wunder': wunder}
if __name__ == '__main__':
    z = sys.argv[1] if len(sys.argv) > 1 else 'assets/audio'
    for n in sys.argv[2:] or ST: rng = np.random.default_rng(1184); ST[n](f'{z}/{n}.mp3')
