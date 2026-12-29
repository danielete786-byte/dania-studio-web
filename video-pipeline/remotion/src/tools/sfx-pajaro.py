"""Efectos de sonido del pinzón (finch3d.tsx): «flutter» (aleteo) y «chirp» (piada de cuerda).

Uso: python src/tools/sfx-pajaro.py public/sfx   (después de post.sh, que regenera el resto de la carpeta)
"""
import os
import sys
import wave

import numpy as np

SR = 48000
out = sys.argv[1] if len(sys.argv) > 1 else "public/sfx"
rng = np.random.default_rng(29)


def lowpass(x, hz):
    a = 1 - np.exp(-2 * np.pi * hz / SR)
    y = np.empty_like(x)
    s = 0.0
    for i, v in enumerate(x):
        s += a * (v - s)
        y[i] = s
    return y


def save(name, x, peak=0.82):
    x = x / (np.abs(x).max() + 1e-9) * peak
    n = int(0.012 * SR)
    x[-n:] *= np.linspace(1, 0, n)
    st = np.stack([x, np.roll(x, 160)], axis=1)
    with wave.open(os.path.join(out, name + ".wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())


def flutter():
    """Aleteo: ráfagas de aire a unas 15 por segundo, que se aceleran y se apagan."""
    d = 0.78
    t = np.arange(int(d * SR)) / SR
    ph = 2 * np.pi * np.cumsum(13 + 5 * t / d) / SR
    beat = np.clip(np.sin(ph), 0, 1) ** 1.7
    air = rng.standard_normal(t.size)
    body = lowpass(air, 900) - lowpass(air, 170)
    top = lowpass(air, 3400) - lowpass(air, 1500)
    thud = np.sin(2 * np.pi * 92 * t + 1.5 * np.sin(ph)) * beat ** 3
    env = np.minimum(t / 0.03, 1) * np.clip((d - t) / 0.4, 0, 1) ** 0.8
    return (1.0 * body * 3 + 0.5 * top) * beat * env + 0.35 * thud * env


def chirp():
    """Piada mecánica: tres silbidos cortos con el vibrato de una caja de música."""
    d = 0.52
    t = np.arange(int(d * SR)) / SR
    x = np.zeros_like(t)
    for t0, f0, f1, dur, v in [(0.0, 2600, 3900, 0.085, 0.8), (0.13, 3000, 4300, 0.075, 0.9), (0.25, 4200, 2900, 0.17, 1.0)]:
        m = (t >= t0) & (t < t0 + dur)
        u = (t[m] - t0) / dur
        f = f0 + (f1 - f0) * u + 170 * np.sin(2 * np.pi * 34 * (t[m] - t0))
        ph = 2 * np.pi * np.cumsum(f) / SR
        e = np.sin(np.pi * u) ** 0.7
        x[m] += v * e * (np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph))
    # eco corto, como dentro de una jaula de metal
    for k, g in [(0.043, 0.28), (0.091, 0.14)]:
        n = int(k * SR)
        x[n:] += g * x[:-n]
    return x


save("flutter", flutter())
save("chirp", chirp(), 0.62)
print("ok", out)
