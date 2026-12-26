# Pergamentgrund für das Reisebuch: eigene, berechnete Textur (Wolken, Poren, Adern, Falten)
import numpy as np, sys
from PIL import Image, ImageFilter
R = np.random.default_rng(1184); N = 768
def rausch(z, n=N):
    a = R.random((z, z)); a = np.tile(a, (3, 3)); i = Image.fromarray((a * 255).astype('uint8')).resize((n * 3, n * 3), Image.BICUBIC); return np.asarray(i, float)[n:2 * n, n:2 * n] / 255 - .5
w = sum(rausch(4 * 2 ** k) / 2 ** (k * .75) for k in range(6)); w /= abs(w).max()
por = rausch(256) * rausch(90) * 4; faser = np.asarray(Image.fromarray(((R.random((N, N))) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1)), float) / 255 - .5
ad = np.exp(-(rausch(6) * 1.4 + rausch(13) * .5) ** 2 / .0006) * (rausch(3) > .02)
L = 1 + w * .075 + por * .05 + faser * .16 - ad * .022
b = np.stack([L * 233, L * (216 + w * 3), L * (178 + w * 9)], -1); flecken = np.clip(rausch(9) + rausch(21) * .5 - .42, 0, 1)[..., None] * np.array([18, 30, 44]) * 2; b -= flecken
Image.fromarray(np.clip(b, 0, 255).astype('uint8')).save(sys.argv[1], quality=58, method=6)
