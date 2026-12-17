"""Banda sonora original de «Duelo de Jade», sintetizada al 100 % con código.

Música (120 ppm, re menor pentatónico con final en re mayor): taikos, shime, gong, platos,
guzheng, erhu, dizi, cuerdas, metales, coro y efectos de tensión (risers, subgraves).
Sonido: rugidos, truenos, golpes, chispas, ráfagas, viento, lluvia y la perla.
Todo se coloca a partir de audio/timeline.json (exportado del director con tools/export-timeline.mjs).

    python3 audio/soundtrack.py [--out out/soundtrack.wav]
"""
import json
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy import signal as sg
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d, uniform_filter1d

SR = 48000
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
TL = json.loads((HERE / 'timeline.json').read_text())
DUR = float(TL['duration'])
N = int(round(DUR * SR))
NT = N + 7 * SR  # cola para reverberaciones
BEAT = 0.5
OUT = Path(sys.argv[sys.argv.index('--out') + 1]) if '--out' in sys.argv else ROOT / 'out' / 'soundtrack.wav'
rng = np.random.default_rng(20261217)
SHOT = {s['name'].split(' ')[0]: s for s in TL['shots']}


# ───────────────────────── utilidades ─────────────────────────
def tt(n):
    return np.arange(n) / SR


def ns(sec):
    return max(1, int(round(sec * SR)))


@lru_cache(maxsize=None)
def _sos(kind, a, b=None, order=2):
    if kind == 'band':
        return sg.butter(order, [a, b], 'bandpass', fs=SR, output='sos')
    return sg.butter(order, a, kind, fs=SR, output='sos')


def lp(x, fc, order=2):
    return sg.sosfilt(_sos('low', float(fc), None, order), x)


def hp(x, fc, order=2):
    return sg.sosfilt(_sos('high', float(fc), None, order), x)


def bp(x, lo, hi, order=2):
    return sg.sosfilt(_sos('band', float(lo), float(hi), order), x)


def peak(x, fc, q):
    b, a = sg.iirpeak(fc, q, fs=SR)
    return sg.lfilter(b, a, x)


def noise(n, seed=None):
    r = rng if seed is None else np.random.default_rng(seed)
    return r.standard_normal(n)


def snoise(n, rate, seed):
    """ruido suave (interpolado) a `rate` puntos por segundo"""
    r = np.random.default_rng(seed)
    m = int(n / SR * rate) + 4
    pts = r.standard_normal(m)
    x = np.arange(n) / SR * rate
    y = np.interp(x, np.arange(m), pts)
    return lp(y, max(rate * 1.5, 2.0), 1)


def onepole(x, tau, x0=None):
    a = 1 - np.exp(-1 / (tau * SR))
    zi = [(1 - a) * (x[0] if x0 is None else x0)]
    return sg.lfilter([a], [1, -(1 - a)], x, zi=zi)[0]


def saw(f, ph0=None):
    """diente de sierra con polyBLEP (frecuencia por muestra)"""
    dt = f / SR
    ph = ((rng.random() if ph0 is None else ph0) + np.cumsum(dt)) % 1.0
    y = 2 * ph - 1
    m = ph < dt
    t = ph[m] / dt[m]
    y[m] -= t + t - t * t - 1
    m = ph > 1 - dt
    t = (ph[m] - 1) / dt[m]
    y[m] -= t * t + t + t + 1
    return y


def keys(points, n=NT):
    """curva por puntos clave [(t, valor), ...] muestreada en n muestras"""
    ts = np.array([p[0] for p in points]) * SR
    vs = np.array([p[1] for p in points], dtype=float)
    return np.interp(np.arange(n), ts, vs)


NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def hz(name):
    if not isinstance(name, str):
        return float(name)
    n, i = NOTE[name[0]], 1
    if name[i] == '#':
        n, i = n + 1, i + 1
    elif name[i] == 'b':
        n, i = n - 1, i + 1
    midi = 12 * (int(name[i:]) + 1) + n
    return 440.0 * 2 ** ((midi - 69) / 12)


def env_ar(n, a, r, hold=None):
    """ataque lineal + decaimiento exponencial"""
    t = tt(n)
    e = np.minimum(1.0, t / max(a, 1e-4)) if a > 0 else np.ones(n)
    return e * np.exp(-np.maximum(t - a, 0) / r)


def env_pad(n, a, rel_start, r):
    t = tt(n)
    e = np.clip(t / max(a, 1e-4), 0, 1) ** 1.5
    e *= np.where(t > rel_start, np.exp(-(t - rel_start) / r), 1.0)
    return e


# ───────────────────────── mezcla ─────────────────────────
class Bus:
    def __init__(self, name):
        self.name = name
        self.x = np.zeros((2, NT))

    def add(self, sig, t0, pan=0.0, gain=1.0):
        a = int(round(t0 * SR))
        if sig.ndim == 1:
            th = (np.clip(pan, -1, 1) + 1) * np.pi / 4
            sig = np.vstack([sig * np.cos(th), sig * np.sin(th)]) * np.sqrt(2)
        sig = sig * gain
        if a < 0:
            sig, a = sig[:, -a:], 0
        L = min(sig.shape[1], NT - a)
        if L > 0:
            self.x[:, a:a + L] += sig[:, :L]


music, music_send = Bus('música'), Bus('envío música')
sfx, sfx_send = Bus('efectos'), Bus('envío efectos')
amb = Bus('ambiente')


def put(sig, t0, pan=0.0, gain=1.0, send=0.25, bus='music'):
    if bus == 'music':
        music.add(sig, t0, pan, gain)
        if send:
            music_send.add(sig, t0, pan, gain * send)
    else:
        sfx.add(sig, t0, pan, gain)
        if send:
            sfx_send.add(sig, t0, pan, gain * send)


# ───────────────────────── percusión ─────────────────────────
def taiko(size=1.0, seed=0, bright=1.0):
    n = ns(1.7 * size)
    t = tt(n)
    f0 = 60.0 / size ** 0.5 * (1 + 0.03 * np.random.default_rng(seed).standard_normal())
    f = f0 * (1 + 0.9 * np.exp(-t / 0.022))
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / (0.36 * size))
    body += 0.35 * np.sin(ph * 1.59 + 1.0) * np.exp(-t / (0.13 * size))
    body += 0.16 * np.sin(ph * 2.31 + 2.0) * np.exp(-t / 0.06)
    nz = noise(n, seed + 1)
    slap = bp(nz, 250, 2600) * np.exp(-t / 0.016) * 0.7 * bright
    thump = lp(nz, 160) * np.exp(-t / 0.07) * 3.0
    x = np.tanh(1.6 * (body + slap + thump))
    return x * np.minimum(1, t / 0.0015)


def shime(seed=0):
    n = ns(0.35)
    t = tt(n)
    f = 390 * (1 + 0.25 * np.exp(-t / 0.01)) * (1 + 0.02 * np.random.default_rng(seed).standard_normal())
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t / 0.07) + 0.4 * np.sin(ph * 1.71) * np.exp(-t / 0.03)
    x += bp(noise(n, seed + 3), 1200, 7000) * np.exp(-t / 0.012) * 0.9
    return np.tanh(1.3 * x)


def gong(f0=60.0, dur=8.0, seed=0):
    n = ns(dur)
    t = tt(n)
    r = np.random.default_rng(seed)
    ratios = [1, 1.52, 2.03, 2.47, 2.98, 3.61, 4.19, 4.83, 5.47, 6.2, 7.1, 8.3, 9.6, 11.2]
    x = np.zeros(n)
    for i, k in enumerate(ratios):
        for det in (1.0, 1.0 + 0.0025 * (i + 1)):
            amp = 1 / (1 + 0.45 * i) * (0.8 + 0.4 * r.random())
            tau = dur * 0.42 / (1 + 0.18 * i)
            bloom = 1 - np.exp(-t / (0.03 + 0.06 * i))
            x += amp * bloom * np.exp(-t / tau) * np.sin(2 * np.pi * f0 * k * det * t + r.random() * 6.28)
    x += lp(noise(n, seed + 7), 300) * np.exp(-t / 0.25) * 2.0
    x *= np.minimum(1, t / 0.004)
    return x / np.max(np.abs(x))


def crash(dur=3.0, seed=0, stereo=True):
    n = ns(dur)
    t = tt(n)
    e = np.exp(-t / (dur * 0.33)) * np.minimum(1, t / 0.002)
    chans = []
    for c in range(2 if stereo else 1):
        nz = noise(n, seed + 11 * c)
        x = hp(nz, 2800, 2) * 0.8
        for fc in (3400, 4700, 6100, 7900):
            x += peak(nz, fc * (1 + 0.03 * c), 12) * 0.5
        chans.append(x * e)
    out = np.vstack(chans) if stereo else chans[0]
    return out / np.max(np.abs(out))


def rev_cymbal(dur=2.0, seed=0):
    x = crash(dur, seed)[:, ::-1]
    t = tt(x.shape[1])
    x *= (t / dur) ** 2
    x[:, -ns(0.01):] *= np.linspace(1, 0, ns(0.01))
    return x


def sub_boom(dur=1.5, f1=75.0, f2=28.0, seed=0):
    n = ns(dur)
    t = tt(n)
    f = f2 + (f1 - f2) * np.exp(-t / (dur * 0.25))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (dur * 0.38)) * np.minimum(1, t / 0.004)
    return np.tanh(1.8 * x) / np.tanh(1.8)


def riser(dur=2.0, seed=0, f0=110.0):
    """ruido que sube + acorde que se estira hacia arriba"""
    n = ns(dur)
    t = tt(n)
    u = t / dur
    nz = noise(n, seed)
    bands = np.geomspace(200, 7000, 9)
    cen = 250 * (7000 / 250) ** (u ** 1.6)
    x = np.zeros(n)
    for fc in bands:
        w = np.exp(-(np.log2(fc / cen) / 0.7) ** 2)
        x += bp(nz, fc / 1.4, min(fc * 1.4, 20000)) * w
    tone = np.zeros(n)
    for k, r in enumerate((1.0, 1.5, 2.0, 3.0)):
        f = f0 * r * 2 ** (1.2 * u ** 2)
        tone += saw(f) * (0.5 if k else 0.7)
    tone = lp(tone, 2500)
    out = (x * 1.2 + tone * 0.35) * u ** 2.2
    out[-ns(0.008):] *= np.linspace(1, 0, ns(0.008))
    return out / np.max(np.abs(out))


# ───────────────────────── instrumentos tonales ─────────────────────────
def guzheng(note, vel=1.0, dur=3.2, bend=None, vib=0.0, seed=0):
    f = hz(note)
    n = ns(dur)
    t = tt(n)
    fc = np.full(n, f)
    if bend:  # (relación, inicio s, duración s) — los típicos deslizamientos del guzheng
        ratio, b0, bd = bend
        s = np.clip((t - b0) / bd, 0, 1)
        fc *= np.exp(np.log(ratio) * s * s * (3 - 2 * s))
    if vib:
        fc *= 1 + vib * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - 0.18) / 0.3, 0, 1)
    ph = 2 * np.pi * np.cumsum(fc) / SR
    r = np.random.default_rng(seed)
    x = np.zeros(n)
    B = 0.00015
    for k in range(1, 18):
        st = k * np.sqrt(1 + B * k * k)
        if f * st > 15000:
            break
        a = abs(np.sin(np.pi * k * 0.19)) / k ** 0.75
        tau = 2.6 / (1 + 0.55 * (k - 1)) * (220 / f) ** 0.25
        x += a * np.exp(-t / tau) * np.sin(st * ph + r.random() * 6.28)
    x *= np.minimum(1, t / 0.0015)
    x += bp(noise(n, seed + 5), 2000, 7000) * np.exp(-t / 0.006) * 0.25
    x = x / (np.max(np.abs(x)) + 1e-9)
    return x * vel


def _body(f, centers):
    h = np.full_like(f, 0.3)
    for fc, w, g in centers:
        h += g * np.exp(-(np.log2(np.maximum(f, 1) / fc) / w) ** 2)
    return h


def lead(notes, kind='erhu', seed=0):
    """frase legato con deslizamientos, vibrato y timbre aditivo.
    notes: [(inicio s, duración s, nota, intensidad)] relativas al comienzo de la frase"""
    notes = sorted([(s, d, hz(nm), v) for s, d, nm, v in notes])
    cfg = {
        'erhu': dict(glide=0.055, vr=6.0, vd=0.011, att=0.06, rel=0.12),
        'dizi': dict(glide=0.03, vr=5.2, vd=0.006, att=0.03, rel=0.08),
        'horn': dict(glide=0.04, vr=4.8, vd=0.004, att=0.07, rel=0.18),
        'violin': dict(glide=0.06, vr=5.5, vd=0.005, att=0.4, rel=0.5),
    }[kind]
    end = notes[-1][0] + notes[-1][1] + cfg['rel'] * 4 + 0.05
    n = ns(end)
    t = tt(n)
    ft = np.full(n, notes[0][2])
    amp = np.zeros(n)
    vdep = np.zeros(n)
    for i, (s, d, f, v) in enumerate(notes):
        a, b = ns(s), min(n, ns(s + d))
        ft[a:] = f
        L = b - a
        prev_tied = i > 0 and abs(notes[i - 1][0] + notes[i - 1][1] - s) < 0.03
        next_tied = i + 1 < len(notes) and abs(notes[i + 1][0] - (s + d)) < 0.03
        e = np.full(L, v)
        if not prev_tied:
            A = min(L, ns(cfg['att']))
            e[:A] *= np.linspace(0, 1, A) ** 0.7
        else:  # pequeño acento al cambiar de nota con el arco / soplo
            A = min(L, ns(0.05))
            e[:A] *= 0.85 + 0.15 * np.linspace(0, 1, A)
        amp[a:b] = e
        if not next_tied:
            R = min(n - b, ns(cfg['rel'] * 4))
            amp[b:b + R] = v * np.exp(-np.arange(R) / (cfg['rel'] * SR))
        vdep[a:b] = cfg['vd'] * np.clip((np.arange(L) / SR - 0.12) / 0.35, 0, 1) * min(1, d / 0.45)
    lf = onepole(np.log(ft), cfg['glide'])
    vib = np.sin(2 * np.pi * cfg['vr'] * t + snoise(n, 1.0, seed) * 0.8)
    f0 = np.exp(lf) * (1 + onepole(vdep, 0.05) * vib)
    amp = onepole(amp, 0.006)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    r = np.random.default_rng(seed)
    x = np.zeros(n)
    K = int(9000 / f0.min())
    for k in range(1, min(K, 40) + 1):
        fk = k * f0
        if kind == 'erhu':
            a = _body(fk, ((520, 0.35, 1.0), (1150, 0.3, 0.9), (2700, 0.35, 0.45))) / k ** 0.8
        elif kind == 'dizi':
            base = [1, 0.5, 0.3, 0.16, 0.1, 0.07, 0.05, 0.035]
            a = np.full(n, base[k - 1] if k <= len(base) else 0.0)
            if k >= 4:  # zumbido de la membrana (dimo)
                a = a + 0.07 * k ** -0.35 * amp ** 2
        elif kind == 'horn':
            fcut = 450 + 2400 * amp
            a = 1 / k * 1 / np.sqrt(1 + (fk / fcut) ** 4)
        else:  # violin (armónico agudo, casi senoidal)
            a = np.full(n, [1, 0.25, 0.08, 0.03][k - 1] if k <= 4 else 0.0)
        a = np.where(fk < 16000, a, 0)
        x += a * np.sin(k * ph + r.random() * 6.28)
    x *= amp
    nz = noise(n, seed + 9)
    if kind == 'erhu':  # ruido del arco
        x += bp(nz, 1800, 6000) * amp * 0.05
    elif kind == 'dizi':  # soplo
        x += bp(nz, 1500, 5000) * amp * 0.06
    return x / (np.max(np.abs(x)) + 1e-9)


def strings_pad(notes, dur, attack=0.6, release=0.9, bright=0.4, voices=4, trem=0.0, seed=0):
    """sección de cuerda: varias voces desafinadas por nota → estéreo"""
    n = ns(dur + release * 3)
    t = tt(n)
    out = np.zeros((2, n))
    r = np.random.default_rng(seed)
    for nm in notes:
        f = hz(nm)
        for v in range(voices):
            det = 2 ** ((r.random() - 0.5) * 16 / 1200)
            vib = 1 + 0.0018 * np.sin(2 * np.pi * (4.6 + r.random()) * t + r.random() * 6.28)
            x = saw(f * det * vib)
            pan = (v / max(voices - 1, 1) - 0.5) * 1.4
            th = (pan + 1) * np.pi / 4
            out[0] += x * np.cos(th)
            out[1] += x * np.sin(th)
    fc = 600 + 3800 * bright
    out = np.vstack([lp(out[0], fc, 2), lp(out[1], fc, 2)])
    e = env_pad(n, attack, dur, release)
    if trem:
        e = e * (1 - trem * 0.5 * (1 + np.sin(2 * np.pi * 12 * t)))
    out *= e
    return out / (np.max(np.abs(out)) + 1e-9)


def stacc(note, vel=1.0, seed=0, bright=0.7):
    """cuerdas en spiccato (ostinato)"""
    f = hz(note)
    n = ns(0.3)
    t = tt(n)
    r = np.random.default_rng(seed)
    x = sum(saw(np.full(n, f * 2 ** ((r.random() - 0.5) * 14 / 1200))) for _ in range(3))
    x = lp(x, 900 + 3000 * bright * vel)
    x *= np.minimum(1, t / 0.004) * np.exp(-t / 0.085)
    return x / (np.max(np.abs(x)) + 1e-9) * vel


def brass(notes, dur, swell=False, seed=0, voices=3):
    n = ns(dur + 0.8)
    t = tt(n)
    r = np.random.default_rng(seed)
    x = np.zeros(n)
    for nm in notes:
        f = hz(nm)
        for _ in range(voices):
            x += saw(np.full(n, f * 2 ** ((r.random() - 0.5) * 10 / 1200)))
    if swell:
        e = np.clip(t / (dur * 0.8), 0, 1) ** 2
        e *= np.where(t > dur, np.exp(-(t - dur) / 0.08), 1)
    else:
        e = np.minimum(1, t / 0.012) * (0.35 + 0.65 * np.exp(-t / 0.18))
        e *= np.where(t > dur, np.exp(-(t - dur) / 0.15), 1)
    dark, brite = lp(x, 500, 2), lp(x, 3600, 2)
    m = np.clip(e, 0, 1) ** 1.3
    y = (dark * (1 - m) + brite * m) * e
    y = np.tanh(1.5 * y / (np.max(np.abs(y)) + 1e-9))
    return y / (np.max(np.abs(y)) + 1e-9)


VOWELS = {'ah': ((800, 6, 1.0), (1150, 7, 0.6), (2900, 9, 0.25)),
          'oh': ((450, 6, 1.0), (800, 7, 0.55), (2830, 9, 0.15)),
          'oo': ((325, 5, 1.0), (700, 7, 0.3), (2530, 9, 0.08))}


def choir(notes, dur, vowel='ah', attack=0.7, release=1.0, voices=5, seed=0):
    n = ns(dur + release * 3)
    t = tt(n)
    r = np.random.default_rng(seed)
    out = np.zeros((2, n))
    for nm in notes:
        f = hz(nm)
        for v in range(voices):
            vib = 1 + 0.004 * np.sin(2 * np.pi * (5.0 + 0.6 * r.random()) * t + r.random() * 6.28)
            det = 2 ** ((r.random() - 0.5) * 22 / 1200)
            x = saw(f * det * vib)
            x += noise(n, seed + v) * 0.05
            th = (r.random() * 1.6 - 0.8 + 1) * np.pi / 4
            out[0] += x * np.cos(th)
            out[1] += x * np.sin(th)
    y = np.zeros_like(out)
    for fc, q, g in VOWELS[vowel]:
        for c in range(2):
            y[c] += peak(out[c], fc, q) * g
    y += np.vstack([lp(out[0], 400), lp(out[1], 400)]) * 0.25
    y *= env_pad(n, attack, dur, release)
    return y / (np.max(np.abs(y)) + 1e-9)


def bells(notes, dur, seed=0):
    """brillo de la perla: senos agudos con batido lento"""
    n = ns(dur)
    t = tt(n)
    r = np.random.default_rng(seed)
    x = np.zeros(n)
    for nm in notes:
        f = hz(nm)
        for det in (1.0, 1.0017):
            x += np.sin(2 * np.pi * f * det * t + r.random() * 6.28) * (0.6 + 0.4 * np.sin(2 * np.pi * (0.3 + r.random() * 0.4) * t))
    return x / (np.max(np.abs(x)) + 1e-9)


# ───────────────────────── efectos ─────────────────────────
def roar(dur, f0, form, grit=1.0, noise_mix=0.5, seed=0, screech=0.0):
    n = ns(dur)
    t = tt(n)
    u = t / dur
    contour = 0.72 + 0.5 * np.sin(np.pi * np.clip(u * 1.25, 0, 1)) ** 0.6 - 0.22 * np.clip((u - 0.7) / 0.3, 0, 1)
    jit = snoise(n, 35, seed) * 0.05 + snoise(n, 4, seed + 1) * 0.04
    f = f0 * contour * (1 + jit)
    src = saw(f) + 0.7 * saw(f * 0.5) + 0.3 * saw(f * 1.01)
    am = 1 + 0.5 * np.sin(2 * np.pi * np.cumsum(27 * (1 + 0.3 * snoise(n, 6, seed + 2))) / SR)
    src *= am
    nz = noise(n, seed + 3)
    exc = src * (1 - noise_mix) + nz * noise_mix * 2.2
    open_ = np.clip(np.sin(np.pi * np.clip(u * 1.1, 0, 1)), 0, 1)
    y = np.zeros(n)
    for fc, q, g in form:
        y += peak(exc, fc, q) * g * (0.5 + 0.5 * open_)
    y += lp(src, 260) * 0.9
    if screech:
        fs_ = 1250 * contour * (1 + snoise(n, 20, seed + 4) * 0.06)
        sc = saw(fs_) + 0.5 * saw(fs_ * 1.5)
        sc = peak(sc, 1900, 3) + peak(sc, 3100, 4) * 0.5
        y += sc * screech * np.clip((u - 0.15) / 0.2, 0, 1) * np.clip((0.85 - u) / 0.2, 0, 1)
    y = np.tanh(grit * 2.2 * y / (np.max(np.abs(y)) + 1e-9))
    e = np.clip(t / 0.12, 0, 1) ** 1.5 * np.clip((dur - t) / (dur * 0.35), 0, 1) ** 1.2
    y *= e * (0.75 + 0.25 * np.sin(np.pi * u))
    return y / (np.max(np.abs(y)) + 1e-9)


def thunder(power=1.0, seed=0, slow=False):
    dur = 3.0 + 2.5 * power
    n = ns(dur)
    t = tt(n)
    chans = []
    for c in range(2):
        nz = noise(n, seed + 31 * c)
        rumble = lp(nz, 170, 4) * 3.0 + bp(nz, 170, 700) * 0.7
        roll = np.clip(0.45 + snoise(n, 7, seed + c), 0, None) ** 2 + 0.2
        e = np.clip(t / 0.25, 0, 1) * np.exp(-t / (0.9 + 1.4 * power))
        chans.append(rumble * roll * e)
    x = np.vstack(chans)
    if power >= 0.85:  # chasquido del rayo cercano
        k = ns(0.6)
        tk = tt(k)
        crack = lp(hp(noise(k, seed + 5), 700), 8500) * np.exp(-tk / 0.02) * 1.2
        cl = np.zeros(k)
        r = np.random.default_rng(seed + 6)
        for _ in range(14):
            p = int(r.random() ** 1.5 * k * 0.8)
            L = min(ns(0.006), k - p)
            cl[p:p + L] += r.standard_normal(L) * np.exp(-np.arange(L) / (0.0015 * SR)) * (0.5 + r.random())
        crack += lp(hp(cl, 1500), 9000) * 1.0
        x[:, :k] += crack * min(1.0, power) * 0.45
    if slow:
        x = np.vstack([sg.resample(x[c], int(x.shape[1] / 0.5)) for c in range(2)])
    return x / (np.max(np.abs(x)) + 1e-9)


def whoosh(dur=0.9, pk=0.5, lo=250, hi=2600, seed=0, width=0.22):
    n = ns(dur)
    t = tt(n)
    u = t / dur
    nz = noise(n, seed)
    cen = lo + (hi - lo) * np.exp(-((u - pk) / 0.25) ** 2)
    x = np.zeros(n)
    for fc in np.geomspace(150, 6000, 10):
        w = np.exp(-(np.log2(fc / cen) / 0.6) ** 2)
        x += bp(nz, fc / 1.35, min(fc * 1.35, 20000)) * w
    e = np.exp(-((u - pk) / width) ** 2) * np.clip(u / 0.05, 0, 1) * np.clip((1 - u) / 0.05, 0, 1)
    x *= e
    x = x / (np.max(np.abs(x)) + 1e-9)
    pan = np.clip((u - pk) * 2.2, -0.9, 0.9)
    th = (pan + 1) * np.pi / 4
    return np.vstack([x * np.cos(th), x * np.sin(th)]) * np.sqrt(2)


def impact(big=False, seed=0):
    dur = 3.5 if big else 1.5
    n = ns(dur)
    t = tt(n)
    f1, f2 = (95, 24) if big else (120, 40)
    f = f2 + (f1 - f2) * np.exp(-t / (0.12 if big else 0.06))
    thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (1.1 if big else 0.35))
    nz = noise(n, seed)
    crunch = np.tanh(3 * bp(nz, 200, 3500)) * np.exp(-t / (0.14 if big else 0.08))
    x = thump * 1.4 + crunch * 0.8
    if not big:  # choque de garras y escamas: resonancias metálicas
        for fc, tau in ((930, 0.35), (1370, 0.28), (2210, 0.2), (3170, 0.15), (4400, 0.1)):
            x += np.sin(2 * np.pi * fc * t) * np.exp(-t / tau) * 0.22
    else:
        x += lp(noise(n, seed + 1), 220, 2) * np.exp(-t / 1.4) * 2.5 * np.clip(t / 0.05, 0, 1)
    x *= np.minimum(1, t / 0.001)
    return np.tanh(1.4 * x / (np.max(np.abs(x)) + 1e-9))


def crackle(life=1.2, count=200, seed=0):
    n = ns(life + 0.2)
    out = np.zeros((2, n))
    r = np.random.default_rng(seed)
    m = int(min(260, max(30, count / 4)))
    for _ in range(m):
        p = int((r.random() ** 2) * life * SR)
        L = ns(0.002 + 0.006 * r.random())
        g = (0.3 + r.random()) * (1 - p / n)
        c = r.standard_normal(L) * np.exp(-np.arange(L) / (0.0012 * SR)) * g
        th = r.random() * np.pi / 2
        out[0, p:p + L] += c * np.cos(th)
        out[1, p:p + L] += c * np.sin(th)
    out = np.vstack([hp(out[0], 1800), hp(out[1], 1800)])
    return out / (np.max(np.abs(out)) + 1e-9)


def burst(seed=0):
    n = ns(2.6)
    t = tt(n)
    nz = noise(n, seed)
    whump = lp(nz, 380, 2) * np.clip(t / 0.04, 0, 1) * np.exp(-t / 0.7) * 3
    rush = bp(nz, 500, 3200) * np.clip(t / 0.25, 0, 1) ** 2 * np.exp(-t / 0.8)
    sub = sub_boom(2.6, 70, 26)
    x = whump + rush * 0.8 + sub[:n] * 0.9
    return x / np.max(np.abs(x))


def bite(seed=0):
    n = ns(1.0)
    t = tt(n)
    nz = noise(n, seed)
    clack = np.zeros(n)
    for d in (0.0, 0.028):
        a = ns(d)
        L = ns(0.03)
        clack[a:a + L] += bp(noise(L, seed + int(d * 1000)), 2000, 6000) * np.exp(-np.arange(L) / (0.004 * SR))
    grains = np.clip(snoise(n, 60, seed + 2), 0, None) ** 2
    crunch = bp(nz, 300, 2600) * grains * np.exp(-t / 0.18)
    f = 50 + 70 * np.exp(-t / 0.05)
    thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22)
    x = clack * 1.2 + crunch * 1.5 + thump
    return np.tanh(1.5 * x / np.max(np.abs(x)))


def slowmo_sweep(seed=0):
    n = ns(2.2)
    t = tt(n)
    f = 55 + 380 * np.exp(-t / 0.35)
    tone = saw(f)
    tone = lp(tone, 900) * np.exp(-t / 0.9)
    air = lp(noise(n, seed), 1200) * np.exp(-t / 0.5) * 0.8
    x = tone + air
    return x / np.max(np.abs(x)) * np.minimum(1, t / 0.01)


def growl(dur, f0=34.0, seed=0):
    n = ns(dur)
    t = tt(n)
    f = f0 * (1 + snoise(n, 8, seed) * 0.05)
    x = saw(f) * (1 + 0.7 * np.sin(2 * np.pi * 14 * t))
    x = lp(x, 320, 2)
    e = np.clip(t / 0.4, 0, 1) * np.clip((dur - t) / 0.5, 0, 1)
    return x * e / (np.max(np.abs(x * e)) + 1e-9)


def scales_rustle(dur, seed=0):
    n = ns(dur)
    t = tt(n)
    r = np.random.default_rng(seed)
    out = np.zeros((2, n))
    dens = 0.5 + 0.5 * np.sin(2 * np.pi * 1.3 * t)
    for _ in range(int(dur * 160)):
        p = r.integers(0, n - ns(0.01))
        if r.random() > dens[p]:
            continue
        L = ns(0.003)
        c = r.standard_normal(L) * np.exp(-np.arange(L) / (0.0008 * SR)) * (0.3 + r.random())
        th = r.random() * np.pi / 2
        out[0, p:p + L] += c * np.cos(th)
        out[1, p:p + L] += c * np.sin(th)
    out = np.vstack([bp(out[0], 2500, 9000), bp(out[1], 2500, 9000)])
    slide = lp(noise(n, seed + 1), 700) * (0.4 + 0.6 * dens)
    out += slide * 0.35
    e = np.clip(t / 0.3, 0, 1) * np.clip((dur - t) / 0.4, 0, 1)
    return out * e / (np.max(np.abs(out)) + 1e-9)


# ═════════════════════════ PARTITURA ═════════════════════════
CHORDS = {
    'Dm': ['D2', 'A2', 'D3', 'F3', 'A3', 'D4'],
    'C': ['C2', 'G2', 'C3', 'E3', 'G3', 'C4'],
    'Bb': ['Bb1', 'F2', 'Bb2', 'D3', 'F3', 'Bb3'],
    'A': ['A1', 'E2', 'A2', 'C#3', 'E3', 'A3'],
    'F': ['F2', 'C3', 'F3', 'A3', 'C4', 'F4'],
    'D': ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4'],
    'Gm': ['G1', 'D2', 'G2', 'Bb2', 'D3', 'G3'],
}
UPPER = {'Dm': ['D4', 'F4', 'A4'], 'C': ['C4', 'E4', 'G4'], 'Bb': ['Bb3', 'D4', 'F4'], 'A': ['A3', 'C#4', 'E4'],
         'F': ['A3', 'C4', 'F4'], 'D': ['D4', 'F#4', 'A4'], 'Gm': ['G3', 'Bb3', 'D4']}
ROOT_ = {'Dm': 'D', 'C': 'C', 'Bb': 'Bb', 'A': 'A', 'F': 'F', 'D': 'D', 'Gm': 'G'}

S = {k: v['start'] for k, v in SHOT.items()}
EV = TL['events']
T_BURST = next(e['t'] for e in EV if e['type'] == 'burst')
T_CLASH = next(e['t'] for e in EV if e['type'] == 'impact' and not e.get('big'))
T_BIG = next(e['t'] for e in EV if e['type'] == 'impact' and e.get('big'))
T_BITE = next(e['t'] for e in EV if e['type'] == 'bite')
T_SLOW = next(e['t'] for e in EV if e['type'] == 'slowmo')
T_TITLE = S['S22'] + 0.8  # el título aparece (fade-in 0,8–1,8 s del plano)


def hit(t, size=1.0, layers=3, gongf=None, cym=True, sub=True, gain=1.0):
    for i in range(layers):
        put(taiko(1.25 - i * 0.12, seed=int(t * 100) + i), t + i * 0.007, pan=(i - 1) * 0.25, gain=0.42 * gain * size, send=0.3)
    if gongf:
        put(gong(gongf, 9, seed=int(t)), t, gain=0.35 * gain, send=0.5)
    if cym:
        put(crash(3.2, seed=int(t * 10)), t + 0.005, gain=0.22 * gain, send=0.35)
    if sub:
        put(sub_boom(1.8 * size, 75, 26), t, gain=0.4 * gain * size, send=0.0)


def chord_stab(name, t, dur=1.2, gain=1.0, choir_too=False):
    put(brass(CHORDS[name][1:5], dur, seed=int(t * 7)), t, gain=0.32 * gain, send=0.35)
    put(strings_pad(CHORDS[name], dur, attack=0.01, release=0.5, bright=0.75, voices=3, seed=int(t * 3)), t, gain=0.3 * gain, send=0.3)
    if choir_too:
        put(choir(UPPER[name], dur, 'ah', attack=0.05, release=0.9, seed=int(t * 5)), t, gain=0.25 * gain, send=0.45)


def groove(t0, t1, bar0, pattern, gain=1.0, fills=(), seed=0):
    r = np.random.default_rng(seed)
    big, mid, sh = pattern
    bar = bar0
    while bar < t1:
        fill = any(abs(bar - f) < 0.01 for f in fills)
        for s in range(16):
            t = bar + s * BEAT / 4
            if t < t0 - 1e-6 or t >= t1 - 1e-6:
                continue
            j = r.normal(0, 0.004)
            if s in big:
                put(taiko(1.15, seed=int(t * 50)), t + j, pan=r.uniform(-0.15, 0.15), gain=0.75 * big[s] * gain, send=0.28)
            if s in mid or (fill and s >= 12):
                v = mid.get(s, 0.7)
                put(taiko(0.75, seed=int(t * 60) + 1, bright=1.3), t + j, pan=r.choice([-0.35, 0.35]), gain=0.5 * v * gain, send=0.25)
            v = sh.get(s, 0)
            if fill and s >= 8:
                v = 0.5 + 0.06 * (s - 8)
            if v:
                put(shime(seed=int(t * 80)), t + j, pan=0.4 if s % 2 else -0.3, gain=0.22 * v * gain, send=0.2)
        bar += 2.0


def ostinato(t0, t1, harmony, pattern, gain=1.0, octv=(2, 3)):
    """semicorcheas/corcheas de cuerda grave sobre la armonía [(t, acorde)]"""
    step = BEAT / (4 if len(pattern) == 16 else 2)
    t = t0
    i = 0
    while t < t1 - 1e-6:
        ch = [h for h in harmony if h[0] <= t + 1e-6][-1][1]
        root = ROOT_[ch]
        deg = pattern[i % len(pattern)]
        if deg is not None:
            o, acc = deg
            note = root + str(octv[0] + o)
            put(stacc(note, vel=acc, seed=i), t, pan=-0.2 + 0.4 * (i % 2), gain=0.32 * gain, send=0.2)
        t += step
        i += 1


def pads(harmony, t1, gain=1.0, vowel=None, bright=0.35, upper=True, low=True, cgain=1.0):
    for k, (t, ch) in enumerate(harmony):
        te = harmony[k + 1][0] if k + 1 < len(harmony) else t1
        d = te - t
        if low:
            put(strings_pad(CHORDS[ch][:3], d, attack=0.25, release=0.5, bright=bright, seed=int(t * 11)), t, gain=0.22 * gain, send=0.35)
        if upper:
            put(strings_pad(UPPER[ch], d, attack=0.3, release=0.6, bright=bright + 0.1, seed=int(t * 13)), t, gain=0.16 * gain, send=0.4)
        if vowel:
            put(choir(UPPER[ch], d, vowel, attack=0.4, release=0.8, seed=int(t * 17)), t, gain=0.2 * cgain, send=0.5)


def phrase(t0, notes, kind, gain, pan=0.0, send=0.35, seed=0, octave=0):
    rel = []
    for b, d, nm, v in notes:
        if octave:
            nm = nm[:-1] + str(int(nm[-1]) + octave)
        rel.append((b * BEAT, d * BEAT, nm, v))
    put(lead(rel, kind, seed=seed), t0, pan=pan, gain=gain, send=send)


def guz(t, note, vel=0.6, **kw):
    f = hz(note)
    pan = np.clip((np.log2(f / 260)) * 0.35, -0.7, 0.7)
    put(guzheng(note, vel, seed=int(t * 100), **kw), t, pan=pan, gain=0.42, send=0.4)


def compose():
    # ── Intro (0–12): la perla, el dragón de jade ──
    put(strings_pad(['D2', 'A2'], T_BURST - 0.3, attack=3.0, release=0.4, bright=0.15, voices=4, seed=1), 0.0, gain=0.3, send=0.4)
    for i, nm in enumerate(['D4', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5', 'C6', 'D6']):
        guz(0.35 + i * 0.05, nm, 0.35 + 0.04 * i)
    guz(1.3, 'A4', 0.5, bend=(hz('C5') / hz('A4'), 0.35, 0.25))
    guz(2.4, 'D5', 0.45, vib=0.008)
    prog = [(4.0, 'Dm'), (6.0, 'C'), (8.0, 'Bb'), (10.0, 'A')]
    arps = {'Dm': ['D3', 'A3', 'D4', 'F4'], 'C': ['C3', 'G3', 'C4', 'E4'], 'Bb': ['Bb2', 'F3', 'Bb3', 'D4'], 'A': ['A2', 'E3', 'A3', 'C#4']}
    for t, ch in prog:
        for j, nm in enumerate(arps[ch]):
            guz(t + j * 0.5, nm, 0.42 if j else 0.55)
        put(strings_pad([CHORDS[ch][0], CHORDS[ch][2]], 2.0, attack=0.6, release=0.6, bright=0.2, seed=int(t)), t, gain=0.24, send=0.4)
        if t >= 6.0:
            put(choir(UPPER[ch], 2.0, 'oo', attack=0.8, release=0.8, seed=int(t * 3)), t, gain=0.16, send=0.55)
    dizi_intro = [(0, 1.5, 'A4', 0.7), (1.5, 0.5, 'G4', 0.6), (2, 1, 'A4', 0.75), (3, 1, 'C5', 0.8), (4, 3, 'D5', 0.9),
                  (7, 0.5, 'C5', 0.7), (7.5, 0.5, 'D5', 0.75), (8, 1, 'F5', 0.9), (9, 1, 'D5', 0.8), (10, 1.5, 'C5', 0.8),
                  (11.5, 0.5, 'A4', 0.7), (12, 1, 'G4', 0.7), (13, 2, 'A4', 0.75)]
    phrase(4.0, dizi_intro, 'dizi', 0.34, pan=0.2, send=0.45, seed=3)
    # S04: el ojo se abre — latido y tensión hasta el estallido
    for t in (10.0, 10.22, 11.0, 11.2, 11.62, 11.78, 12.05, 12.17):
        put(taiko(1.3, seed=int(t * 100)), t, gain=0.32, send=0.3)
    put(riser(T_BURST - 10.4, seed=4, f0=110), 10.4, gain=0.3, send=0.3)
    put(rev_cymbal(1.4, seed=5), T_BURST - 1.4, gain=0.3, send=0.3)

    # ── Irrupción (T_BURST) y tensión (12,4–24,5) ──
    hit(T_BURST, size=1.0, gongf=55, gain=1.0)
    chord_stab('Dm', T_BURST, dur=1.6, gain=1.0, choir_too=True)
    harmB = [(13.0, 'Dm'), (16.0, 'Bb'), (18.0, 'C'), (19.0, 'Dm'), (21.0, 'Bb'), (22.0, 'C'), (23.0, 'A')]
    patB = ({0: 0.8, 6: 0.6, 8: 0.7, 14: 0.5}, {4: 0.45, 12: 0.45}, {2: 0.3, 6: 0.3, 10: 0.3, 14: 0.3})
    groove(13.0, 23.0, 12.0, patB, gain=0.85, fills=(18.0,), seed=7)
    ost8 = [(0, 1.0), (0, 0.6), (1, 0.8), (0, 0.6), (0, 0.9), (1, 0.7), (0, 0.6), (1, 0.8)]
    ostinato(13.0, 24.25, harmB, ost8, gain=0.9)
    pads(harmB, 24.25, gain=0.8, vowel=None, bright=0.3)
    put(choir(['D4', 'F4', 'A4'], 4.0, 'oo', attack=1.5, release=1.0, seed=8), 15.0, gain=0.18, send=0.55)
    erhu1 = [(0, 1, 'D5', 0.8), (1, 0.5, 'F5', 0.85), (1.5, 0.5, 'E5', 0.8), (2, 1, 'D5', 0.85), (3, 1, 'C5', 0.8),
             (4, 1.5, 'A4', 0.85), (5.5, 0.5, 'C5', 0.8), (6, 2, 'D5', 0.9)]
    phrase(15.0, erhu1, 'erhu', 0.36, pan=-0.2, seed=9)
    put(brass(['D2', 'A2'], 2.0, swell=True, seed=10), 19.0, gain=0.3, send=0.4)
    put(strings_pad(['D4', 'F4', 'A4', 'D5'], 2.0, attack=0.3, release=0.3, bright=0.6, trem=1.0, seed=11), 19.0, gain=0.14, send=0.4)
    put(brass(['Bb2', 'F3', 'Bb3', 'D4'], 1.0, swell=True, seed=12), 21.0, gain=0.3, send=0.4)
    put(brass(['C3', 'G3', 'C4', 'E4'], 1.0, swell=True, seed=13), 22.0, gain=0.32, send=0.4)
    put(choir(['F4', 'A4', 'D5'], 2.0, 'ah', attack=1.2, release=0.4, seed=14), 21.0, gain=0.2, send=0.5)
    chord_stab('A', 23.0, dur=1.0, gain=0.8)
    for k in range(10):  # redoble que acelera hacia el choque
        t = 23.0 + 1.25 * (1 - (1 - k / 10) ** 1.6)
        put(taiko(0.8, seed=300 + k), t, pan=(-0.3, 0.3)[k % 2], gain=0.35 + 0.04 * k, send=0.25)
    put(riser(24.25 - 22.4, seed=15, f0=146.8), 22.4, gain=0.34, send=0.25)
    put(rev_cymbal(1.2, seed=16), 24.25 - 1.2, gain=0.3, send=0.2)

    # ── Batalla (24,5–42) ──
    hit(T_CLASH, size=1.1, gongf=62, gain=1.1)
    chord_stab('Dm', T_CLASH, dur=1.0, gain=1.1, choir_too=True)
    harmC = [(24.5, 'Dm'), (28.0, 'Bb'), (30.0, 'C'), (32.0, 'Dm'), (34.0, 'F'), (36.0, 'Bb'), (38.0, 'A'), (40.0, 'Dm'), (41.0, 'Bb'), (41.5, 'C')]
    patC = ({0: 1.0, 3: 0.65, 6: 0.85, 10: 0.9, 12: 0.7}, {4: 0.6, 8: 0.7, 14: 0.6, 15: 0.5},
            {s: (0.55 if s in (2, 6, 10, 14) else 0.32) for s in range(16)})
    groove(25.0, 42.0, 24.0, patC, gain=1.0, fills=(30.0, 34.0, 38.0), seed=17)
    ost16 = [(0, 1.0), (0, 0.5), (1, 0.7), (0, 0.5), (0, 0.8), (0, 0.5), (1, 0.7), (0, 0.5),
             (0, 0.9), (0, 0.5), (1, 0.7), (0, 0.5), (1, 0.8), (0, 0.5), (1, 0.6), (0, 0.6)]
    ostinato(25.0, 42.0, harmC, ost16, gain=0.85)
    pads(harmC, 42.0, gain=0.9, vowel=None, bright=0.45)
    put(choir(['D4', 'F4', 'A4'], 2.0, 'ah', seed=18), 32.0, gain=0.17, send=0.5)
    put(choir(['C4', 'F4', 'A4'], 2.0, 'ah', seed=19), 34.0, gain=0.19, send=0.5)
    put(choir(['D4', 'F4', 'Bb4'], 2.0, 'ah', seed=20), 36.0, gain=0.21, send=0.5)
    put(choir(['C#4', 'E4', 'A4'], 2.0, 'ah', seed=21), 38.0, gain=0.23, send=0.5)
    for t, ch in harmC[1:]:
        if t < 40:
            put(brass(CHORDS[ch][1:5], 0.35, seed=int(t * 9)), t, gain=0.24, send=0.3)
            put(brass(CHORDS[ch][1:5], 0.25, seed=int(t * 9) + 1), t + 10 * BEAT / 4, gain=0.17, send=0.3)
    ph1 = [(0, .5, 'D5', .8), (.5, .5, 'D5', .75), (1, .5, 'C5', .75), (1.5, .5, 'D5', .8), (2, 1, 'F5', .9), (3, .5, 'F5', .8),
           (3.5, .5, 'D5', .8), (4, 1, 'F5', .85), (5, .5, 'D5', .8), (5.5, .5, 'C5', .8), (6, 2, 'D5', .9)]
    ph2 = [(0, .5, 'E5', .8), (.5, .5, 'G5', .85), (1, 1, 'A5', .9), (2, .5, 'G5', .8), (2.5, .5, 'E5', .8), (3, 1, 'D5', .85),
           (4, 1, 'F5', .85), (5, .5, 'A5', .9), (5.5, .5, 'G5', .85), (6, 2, 'F5', .9)]
    ph3 = [(0, 1, 'A5', .9), (1, .5, 'G5', .85), (1.5, .5, 'F5', .85), (2, 1.5, 'C6', 1.0), (3.5, .5, 'Bb5', .9), (4, 1, 'D6', 1.0),
           (5, 1, 'C6', .95), (6, 1, 'Bb5', .9), (7, 3, 'A5', 1.0)]
    phrase(26.5, ph1, 'erhu', 0.4, pan=-0.2, seed=22)
    phrase(30.5, ph2, 'erhu', 0.4, pan=-0.2, seed=23)
    phrase(30.5, ph2, 'dizi', 0.22, pan=0.25, seed=24)
    phrase(34.5, ph3, 'erhu', 0.42, pan=-0.2, seed=25)
    phrase(34.5, ph3, 'dizi', 0.24, pan=0.25, seed=26)
    phrase(34.5, ph3, 'horn', 0.3, pan=0.0, seed=27, octave=-1)
    # el mordisco cae en la parte fuerte
    hit(T_BITE, size=1.0, gongf=None, gain=0.95)
    chord_stab('Dm', T_BITE, dur=0.8, gain=1.0, choir_too=True)
    put(rev_cymbal(1.0, seed=28), T_BITE - 1.0, gain=0.22, send=0.2)

    # ── Tormenta (42–46) ──
    harmD = [(42.0, 'Dm'), (43.5, 'Bb'), (44.5, 'A')]
    pads(harmD, 46.0, gain=1.0, vowel='ah', bright=0.5, cgain=1.6)
    put(gong(50, 7, seed=29), 42.0, gain=0.3, send=0.5)
    for t, v in ((42.0, 1.0), (43.0, 0.7), (43.5, 0.85), (44.0, 0.7), (44.5, 0.9), (45.0, 0.75)):
        put(taiko(1.3, seed=int(t * 30)), t, gain=0.75 * v, send=0.35)
    for k in range(24):  # redoble de taikos hacia el picado
        t = 45.0 + k / 24 * 0.98
        put(taiko(0.85, seed=500 + k), t, pan=(-0.35, 0.35)[k % 2], gain=0.18 + 0.022 * k, send=0.3)
    put(brass(['D2', 'A2', 'D3'], 1.5, swell=True, seed=30), 42.0, gain=0.3, send=0.4)
    put(brass(['A1', 'E2', 'A2', 'C#3'], 1.5, swell=True, seed=31), 44.5, gain=0.34, send=0.4)
    put(strings_pad(['A4', 'C#5', 'E5'], 1.5, attack=0.2, release=0.2, bright=0.7, trem=1.0, seed=32), 44.5, gain=0.16, send=0.4)

    # ── Cámara lenta (46–50) ──
    put(slowmo_sweep(seed=33), T_SLOW - 0.15, gain=0.5, send=0.5)
    put(choir(['D3', 'A3', 'D4', 'F4'], 3.9, 'oo', attack=1.2, release=0.15, seed=34), 46.0, gain=0.26, send=0.6)
    put(strings_pad(['D1', 'D2', 'A2'], 3.9, attack=1.0, release=0.1, bright=0.1, seed=35), 46.0, gain=0.3, send=0.4)
    put(lead([(0, 3.3, 'A5', 0.8)], 'violin', seed=36), 46.5, pan=0.1, gain=0.12, send=0.6)
    for t in (46.6, 46.85, 47.6, 47.85, 48.5, 48.72, 49.2, 49.38, 49.65, 49.78):
        put(lp(taiko(1.4, seed=int(t * 100)), 400), t, gain=0.45, send=0.35)
    put(riser(T_BIG - 0.05 - 47.8, seed=37, f0=73.4), 47.8, gain=0.38, send=0.3)
    put(rev_cymbal(2.0, seed=38), T_BIG - 0.05 - 2.0, gain=0.34, send=0.3)

    # ── Impacto final (50) ──
    hit(T_BIG, size=1.2, layers=4, gongf=48, gain=1.0)
    put(crash(4.0, seed=39), T_BIG + 0.01, gain=0.25, send=0.4)
    chord_stab('Dm', T_BIG, dur=1.4, gain=1.0, choir_too=True)
    put(strings_pad(['D1', 'D2', 'A2', 'D3'], 1.4, attack=0.01, release=1.0, bright=0.4, seed=40), T_BIG, gain=0.35, send=0.4)

    # ── Victoria (51,5–55) ──
    harmG = [(51.5, 'F'), (53.0, 'C'), (54.0, 'Bb')]
    pads(harmG, 55.0, gain=0.9, vowel='ah', bright=0.45, cgain=1.1)
    phrase(51.55, [(0, 0.5, 'C4', 0.8), (0.5, 0.5, 'F4', 0.85), (1, 1.2, 'A4', 0.95)], 'horn', 0.42, seed=41)
    put(brass(['F2', 'C3', 'F3', 'A3'], 1.2, swell=True, seed=42), 52.3, gain=0.3, send=0.45)
    put(brass(['C3', 'G3', 'C4', 'E4'], 1.0, swell=True, seed=43), 53.0, gain=0.3, send=0.45)
    put(brass(['Bb2', 'F3', 'Bb3', 'D4'], 1.0, swell=True, seed=44), 54.0, gain=0.34, send=0.45)
    for t, v in ((51.5, 0.55), (52.5, 0.6), (53.0, 0.7), (53.5, 0.6), (54.0, 0.8), (54.5, 0.85)):
        put(taiko(1.2, seed=int(t * 40)), t, gain=0.7 * v, send=0.35)
    for k in range(8):
        put(taiko(0.8, seed=600 + k), 54.75 + k * 0.031, pan=(-0.3, 0.3)[k % 2], gain=0.25 + 0.03 * k, send=0.3)

    # ── Ascenso (55–59) ──
    harmH = [(55.0, 'Bb'), (56.0, 'C'), (57.0, 'Dm'), (58.0, 'Bb'), (58.5, 'C')]
    pads(harmH, 59.0, gain=1.45, vowel='ah', bright=0.55, cgain=1.7)
    asc = [(0, 2, 'D5', 0.85), (2, 2, 'F5', 0.9), (4, 2, 'G5', 0.95), (6, 1, 'A5', 0.95), (7, 1, 'C6', 1.0), (8, 4, 'D6', 1.0)]
    phrase(55.0, [(b / 2, d / 2, nm, v) for b, d, nm, v in asc], 'dizi', 0.38, pan=0.2, seed=45)
    phrase(55.0, [(b / 2, d / 2, nm, v) for b, d, nm, v in asc], 'erhu', 0.46, pan=-0.2, seed=46, octave=-1)
    groove(55.0, 58.0, 54.0, ({0: 0.9, 8: 0.8, 10: 0.6}, {4: 0.5, 12: 0.55}, {s: 0.35 for s in range(0, 16, 2)}), gain=1.15, seed=47)
    for k in range(28):
        t = 58.0 + k / 28 * (T_TITLE - 58.05)
        put(taiko(0.9, seed=700 + k), t, pan=(-0.3, 0.3)[k % 2], gain=0.16 + 0.02 * k, send=0.3)
    for i, nm in enumerate(['D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6']):
        guz(59.05 + i * 0.055, nm, 0.4 + 0.03 * i)
    put(rev_cymbal(1.6, seed=48), T_TITLE - 1.6, gain=0.32, send=0.3)

    # ── Título (T_TITLE–64): final en re mayor ──
    hit(T_TITLE, size=1.2, layers=3, gongf=41, gain=1.1)
    tail = DUR - T_TITLE
    put(brass(['D2', 'A2', 'D3', 'F#3', 'A3'], tail - 1.2, swell=False, seed=49), T_TITLE, gain=0.3, send=0.5)
    put(strings_pad(['D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'E4', 'F#4', 'A4'], tail - 1.0, attack=0.02, release=1.2, bright=0.5, seed=50), T_TITLE, gain=0.36, send=0.5)
    put(choir(['D4', 'F#4', 'A4', 'D5'], tail - 1.0, 'ah', attack=0.15, release=1.2, seed=51), T_TITLE, gain=0.28, send=0.6)
    for i, nm in enumerate(['D6', 'B5', 'A5', 'F#5', 'E5', 'D5']):
        guz(T_TITLE + 0.85 + i * 0.09, nm, 0.4)
    guz(62.0, 'D4', 0.45)
    guz(62.02, 'A4', 0.4)


# ═════════════════════════ EFECTOS SINCRONIZADOS ═════════════════════════
def roar_event(e):
    t, who, big = e['t'], e.get('who', 'jade'), e.get('big', False)
    g = e.get('gain', 1.0)
    # duración según el plano: rugidos largos en los primeros planos, cortos en plena acción
    dur = {'S05': 1.7, 'S07': 1.6, 'S08': 1.5, 'S20': 2.5}.get(e['shot'].split(' ')[0], 1.1)
    if who == 'moss':
        x = roar(dur, 46, ((380, 3, 1.0), (880, 4, 0.7), (2100, 5, 0.3)), grit=1.3, noise_mix=0.55, seed=int(t * 10))
        x2 = roar(dur, 30, ((260, 3, 1.0), (620, 4, 0.5)), grit=1.0, noise_mix=0.4, seed=int(t * 10) + 1)
        sig = x + 0.6 * x2
        pan = 0.15
    else:
        x = roar(dur, 74, ((600, 3, 1.0), (1250, 4, 0.75), (2600, 5, 0.35)), grit=1.05, noise_mix=0.42,
                 seed=int(t * 10), screech=0.55 if big else 0.25)
        x2 = roar(dur, 44, ((330, 3, 1.0), (780, 4, 0.5)), grit=0.9, noise_mix=0.35, seed=int(t * 10) + 1)
        sig = x + 0.55 * x2
        pan = -0.15
    sig = sig / np.max(np.abs(sig))
    put(sig, t, pan=pan, gain=0.95 * g * (1.1 if big else 1.0), send=0.35, bus='sfx')
    return t, dur


def make_sfx():
    ducks = []
    for e in EV:
        t, ty = e['t'], e['type']
        slow = S['S18'] <= t < S['S19']
        if ty == 'lightning':
            p = float(e.get('power', 1.0))
            delay = 0.1 + max(0.0, 1.3 - p) * 0.85
            if slow:
                delay *= 2.0
            x = thunder(p, seed=int(t * 10), slow=slow)
            put(x, t + delay, gain=0.9 + 0.5 * min(p, 1.3), send=0.3, bus='sfx')
        elif ty == 'roar':
            ducks.append(roar_event(e))
        elif ty == 'whoosh':
            put(whoosh(1.0, 0.45, 280, 2800, seed=int(t * 10)), t - 0.1, gain=0.6, send=0.2, bus='sfx')
        elif ty == 'impact':
            big = e.get('big', False)
            put(impact(big, seed=int(t * 10)), t, gain=1.0 if big else 0.85, send=0.35, bus='sfx')
            if big:  # la onda expansiva barre el aire
                put(whoosh(1.6, 0.35, 120, 900, seed=91, width=0.3), t + 0.05, gain=0.55, send=0.4, bus='sfx')
        elif ty == 'burst':
            put(burst(seed=int(t * 10)), t, gain=0.9, send=0.35, bus='sfx')
        elif ty == 'bite':
            put(bite(seed=int(t * 10)), t, gain=0.85, send=0.25, bus='sfx')
        elif ty == 'sparks':
            put(crackle(float(e.get('life', 1.2)), float(e.get('count', 300)), seed=int(t * 100)), t + 0.02, gain=0.22, send=0.2, bus='sfx')
    # pases de cámara y de los dragones en los cortes de acción
    for name, dt_, g in (('S06', 0.3, 0.3), ('S11', 0.1, 0.35), ('S12', 0.1, 0.4), ('S13', 0.0, 0.3), ('S14', 0.1, 0.35),
                         ('S15', 0.1, 0.3), ('S16', 0.15, 0.35), ('S18', 0.0, 0.3), ('S20', 0.05, 0.3), ('S21', 0.15, 0.35)):
        put(whoosh(0.9, 0.4, 200, 1800, seed=int(S[name] * 10) + 3), S[name] + dt_ - 0.3, gain=g, send=0.2, bus='sfx')
    # escamas en el macro, gruñido al abrir el ojo
    put(scales_rustle(SHOT['S02']['dur'], seed=61), S['S02'], gain=0.22, send=0.15, bus='sfx')
    put(growl(1.7, seed=62), S['S04'] + 0.2, gain=0.3, send=0.2, bus='sfx')
    return ducks


def make_ambience():
    n = NT
    t = np.arange(n) / SR
    ch = []
    for c in range(2):
        w = noise(n, 900 + c)
        b, a = sg.butter(1, 400, 'low', fs=SR)
        pink = sg.lfilter(b, a, w)
        body = bp(pink, 90, 1400) * (0.55 + 0.45 * np.clip(snoise(n, 0.35, 910 + c), -1, 1))
        # silbido del viento sólo en algunas rachas, con el tono moviéndose
        whistle = peak(w, 760, 3) * 0.05 + peak(w, 1150, 4) * 0.03
        whistle *= np.clip(snoise(n, 0.25, 920 + c) - 0.4, 0, None)
        ch.append(body + whistle)
    wind = np.vstack(ch)
    wind /= np.max(np.abs(wind))
    lvl = keys([(0, 0.0), (0.4, 1.2), (10, 1.0), (12, 0.6), (13, 0.45), (24, 0.35), (39, 0.45), (42, 0.75), (46, 0.5), (50, 0.5),
                (51.5, 0.45), (55, 0.5), (59, 0.35), (DUR, 0.0)])
    # lluvia de la tormenta
    rch = []
    for c in range(2):
        r = noise(n, 930 + c)
        hiss = bp(r, 1200, 9000) * 0.5
        drops = (np.random.default_rng(940 + c).random(n) < 250 / SR) * np.random.default_rng(950 + c).standard_normal(n)
        drops = hp(drops, 1500) * 2.5
        rch.append(hiss + drops)
    rain = np.vstack(rch)
    rain /= np.max(np.abs(rain))
    rl = keys([(0, 0), (S['S16'] - 0.05, 0), (S['S16'], 0.5), (S['S17'], 0.85), (S['S18'], 0.6), (S['S20'], 0.6),
               (S['S20'] + 3.5, 0.0), (DUR, 0)])
    mixx = wind * lvl * 0.42 + rain * rl * 0.2
    # en cámara lenta el ambiente se apaga y se oscurece
    sl = keys([(0, 0), (T_SLOW - 0.1, 0), (T_SLOW + 0.3, 1), (S['S19'] - 0.02, 1), (S['S19'], 0), (DUR, 0)])
    dark = np.vstack([lp(mixx[0], 350), lp(mixx[1], 350)])
    mixx = mixx * (1 - sl) + dark * sl * 0.8
    amb.x += mixx
    # brillo de la perla
    pl = keys([(0, 0), (0.6, 0.5), (4, 0.3), (7, 0.08), (10, 0.25), (T_BURST, 0.0), (S['S06'], 0.12), (S['S07'], 0.0),
               (S['S20'], 0.0), (S['S20'] + 0.6, 0.45), (S['S21'], 0.45), (T_TITLE, 0.55), (DUR, 0.0)])
    bl = bells(['D5', 'A5', 'D6', 'E6'], DUR, seed=960)
    shimmer = bl * pl[:len(bl)] * 0.025
    amb.add(shimmer, 0.0, pan=0.0)


# ═════════════════════════ REVERBERACIÓN Y MÁSTER ═════════════════════════
def make_ir(dur, rt60, seed, pre=0.012):
    n = ns(dur)
    t = tt(n)
    r = np.random.default_rng(seed)
    irs = []
    for c in range(2):
        w = r.standard_normal(n)
        lo, mid, hi = lp(w, 400), bp(w, 400, 4000), hp(w, 4000)
        d = lambda rt: np.exp(-6.91 * t / rt)
        ir = lo * d(rt60 * 1.15) + mid * d(rt60) + hi * d(rt60 * 0.45)
        ir *= np.clip(t / 0.02, 0, 1)
        ir = np.concatenate([np.zeros(ns(pre)), ir])
        for k in range(6):  # primeras reflexiones
            p = ns(pre * 0.5 + r.random() * 0.06)
            ir[p] += (0.5 - 0.06 * k) * (1 if r.random() > 0.5 else -1)
        irs.append(ir / np.sqrt(np.sum(ir ** 2)))
    return irs


def reverb(bus, ir, wet):
    out = np.zeros((2, NT))
    for c in range(2):
        y = sg.fftconvolve(bus.x[c], ir[c])[:NT]
        out[c] = y
    return out * wet


def lufs(x):
    """sonoridad integrada (ITU-R BS.1770) a 48 kHz"""
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
    y = sg.lfilter(b2, a2, sg.lfilter(b1, a1, x, axis=1), axis=1)
    blk, hop = ns(0.4), ns(0.1)
    z = np.array([np.mean(y[:, i:i + blk] ** 2, axis=1).sum() for i in range(0, y.shape[1] - blk, hop)])
    l = -0.691 + 10 * np.log10(z + 1e-12)
    z = z[l > -70]
    rel = -0.691 + 10 * np.log10(np.mean(z)) - 10
    l = -0.691 + 10 * np.log10(z + 1e-12)
    return -0.691 + 10 * np.log10(np.mean(z[l > rel]))


def limiter(x, ceiling_db=-1.2, look=0.004, release=0.12):
    ceil = 10 ** (ceiling_db / 20)
    pk = np.max(np.abs(x), axis=0)
    g = np.minimum(1.0, ceil / (pk + 1e-12))
    L = ns(look)
    gmin = minimum_filter1d(g, size=L + 1, origin=-(L // 2))  # mínimo de [n, n+L]
    gs = uniform_filter1d(gmin, size=L, origin=(L - 1) // 2)  # media de [n-L+1, n]
    gs = np.minimum(gs, gmin)
    # liberación suave: la ganancia sólo sube despacio
    a = np.exp(-1 / (release * SR))
    out = np.empty_like(gs)
    cur = 1.0
    for i, v in enumerate(gs):
        cur = v if v < cur else v + (cur - v) * a
        out[i] = cur
    return np.clip(x * out, -ceil, ceil), 1 - out.min()


def rms_db(x, a, b):
    seg = x[:, ns(a):ns(b)]
    return 20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-12)


def main():
    compose()
    ducks = make_sfx()
    make_ambience()
    print('síntesis lista; reverberando…', flush=True)
    hall = make_ir(3.6, 2.6, 1)
    big = make_ir(5.0, 3.8, 2)
    mus = music.x + reverb(music_send, hall, 0.9)
    fx = sfx.x + reverb(sfx_send, big, 0.8)
    # la música se aparta bajo los rugidos y respira antes de los golpes
    g = np.ones(NT)
    for t, d in ducks:
        g -= keys([(0, 0), (t - 0.08, 0), (t + 0.1, 0.42), (t + d - 0.2, 0.42), (t + d + 0.35, 0), (DUR + 7, 0)])
    for t0, t1 in ((24.25, T_CLASH), (T_BIG - 0.05, T_BIG)):
        g *= 1 - keys([(0, 0), (t0, 0), (t0 + 0.012, 1), (t1 - 0.004, 1), (t1, 0), (DUR + 7, 0)])
    mus *= np.clip(g, 0.05, 1)
    mix = mus * 0.85 + fx * 1.3 + amb.x * 1.5
    mix = mix[:, :N]
    mix = np.vstack([hp(mix[0], 18), hp(mix[1], 18)])  # fuera la continua y el subsónico
    fade = keys([(0, 0), (0.03, 1), (DUR - 1.6, 1), (DUR, 0)], N)
    mix *= fade
    for name, b in (('música', mus[:, :N]), ('efectos', fx[:, :N]), ('ambiente', amb.x[:, :N])):
        secs = [(0, 12), (12, 24.5), (24.5, 42), (42, 46), (46, 50), (50, 55), (55, 59), (59, 64)]
        print(f'{name:9s}', ' '.join(f'{a:>4.1f}-{b_:<4.1f}:{rms_db(b, a, b_):6.1f}' for a, b_ in secs))
    target = -14.5
    l0 = lufs(mix)
    mix *= 10 ** ((target - l0) / 20)
    mix, gr = limiter(mix)
    l1 = lufs(mix)
    pk = 20 * np.log10(np.max(np.abs(mix)))
    print(f'sonoridad {l0:.1f} → {l1:.1f} LUFS · pico {pk:.1f} dBFS · reducción máx. del limitador {20 * np.log10(1 - gr + 1e-9):.1f} dB')
    OUT.parent.mkdir(parents=True, exist_ok=True)
    dither = (np.random.default_rng(1).random(mix.shape) - np.random.default_rng(2).random(mix.shape)) / 32768
    pcm = np.clip((mix + dither) * 32767, -32768, 32767).astype(np.int16)
    wavfile.write(OUT, SR, pcm.T)
    print('→', OUT)


if __name__ == '__main__':
    main()
