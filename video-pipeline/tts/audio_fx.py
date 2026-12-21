"""Música synthwave original + efectos de sonido sintetizados (sin samples externos).

Uso: python audio_fx.py <out_dir> <duracion_musica_seg>
"""
import sys, os
import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(d * SR)) / SR


def env_ad(n, a, d_curve=6.0):
    """Ataque lineal (a seg) + caída exponencial hasta el final."""
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    rest = n - na
    if rest > 0:
        e[na:] = np.exp(-d_curve * np.linspace(0, 1, rest))
    return e


def lp(x, fc, order=4):
    b, a = signal.butter(order, min(fc, SR / 2 - 100) / (SR / 2), "low")
    return signal.lfilter(b, a, x)


def hp(x, fc, order=4):
    b, a = signal.butter(order, fc / (SR / 2), "high")
    return signal.lfilter(b, a, x)


def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), hi / (SR / 2)], "band")
    return signal.lfilter(b, a, x)


def saw(f, tt, detune=0.0):
    ph = (f * (1 + detune)) * tt
    return 2 * (ph - np.floor(ph + 0.5))


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * peak


def simple_reverb(x, mix=0.25, decay=0.5):
    out = x.copy()
    for d_ms, g in [(29, 0.6), (37, 0.55), (53, 0.5), (71, 0.45), (97, 0.4), (131, 0.35)]:
        d = int(d_ms / 1000 * SR)
        y = np.zeros_like(x)
        y[d:] = x[:-d] * g * decay
        out += y * mix
    return out


# ---------------------------------------------------------------- música
def note(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def music(duration, bpm=108):
    beat = 60 / bpm
    n = int(duration * SR)
    mixL = np.zeros(n)
    kick_env = np.zeros(n)

    # progresión Am - F - C - G (un compás por acorde)
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
    roots = [45, 41, 48, 43]
    bar = 4 * beat
    nbars = int(np.ceil(duration / bar)) + 1

    def add(sig, start):
        s = int(start * SR)
        if s >= n:
            return
        e = min(n, s + len(sig))
        mixL[s:e] += sig[: e - s]

    # kick
    kt = t(0.45)
    f_sweep = 45 + 110 * np.exp(-kt * 28)
    kick = np.sin(2 * np.pi * np.cumsum(f_sweep) / SR) * env_ad(len(kt), 0.002, 7)
    kick += 0.3 * lp(rng.standard_normal(len(kt)), 3000) * env_ad(len(kt), 0.0005, 80)
    # snare/clap
    st_ = t(0.35)
    snare = 0.7 * bp(rng.standard_normal(len(st_)), 900, 7000) * env_ad(len(st_), 0.001, 12)
    snare += 0.4 * np.sin(2 * np.pi * 190 * st_) * env_ad(len(st_), 0.001, 25)
    snare = simple_reverb(snare, 0.5)
    # hats
    ht = t(0.06)
    hat = hp(rng.standard_normal(len(ht)), 7500) * env_ad(len(ht), 0.0005, 30)

    intro_bars = 1  # primer compás sin batería completa (pero arranca con energía)
    for b in range(nbars):
        bt = b * bar
        ci = b % 4
        for k in range(4):
            if b >= intro_bars or k >= 2:
                add(0.95 * kick, bt + k * beat)
                s = int((bt + k * beat) * SR)
                kick_env[s: s + int(0.25 * SR)] = 1.0
            if k in (1, 3) and b >= intro_bars:
                add(0.45 * snare, bt + k * beat)
        for k in range(8):
            if b >= intro_bars:
                add((0.16 if k % 2 else 0.09) * hat, bt + k * beat / 2)
        # bajo en corcheas
        for k in range(8):
            d = beat / 2 * 0.9
            tt = t(d)
            f = note(roots[ci] - 12 + (12 if k % 2 else 0))
            bs = 0.5 * saw(f, tt) + 0.5 * saw(f, tt, 0.004)
            bs = lp(bs, 900) * env_ad(len(tt), 0.004, 3)
            add(0.38 * bs, bt + k * beat / 2)
        # pad
        tt = t(bar)
        pad = np.zeros(len(tt))
        for m in chords[ci]:
            for dt in (-0.006, 0.0, 0.007):
                pad += saw(note(m), tt, dt)
        pad = lp(pad, 1800, 2)
        pe = np.minimum(1, tt / 0.25) * np.minimum(1, (bar - tt) / 0.2)
        add(0.06 * pad * pe, bt)
        # arpegio en semicorcheas
        if b >= intro_bars:
            arp_notes = chords[ci] + [chords[ci][0] + 12]
            for k in range(16):
                m = arp_notes[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]] + 12
                d = beat / 4 * 0.8
                tt = t(d)
                sq = np.sign(np.sin(2 * np.pi * note(m) * tt)) * 0.5 + 0.5 * saw(note(m), tt)
                sq = lp(sq, 3500) * env_ad(len(tt), 0.002, 5)
                add(0.07 * sq, bt + k * beat / 4)

    # sidechain (bombeo) con la caída del kick
    sc = np.ones(n)
    kick_starts = np.where(np.diff(np.concatenate([[0], kick_env])) > 0)[0]
    pump = 1 - 0.55 * np.exp(-np.linspace(0, 1, int(0.22 * SR)) * 5)
    for s in kick_starts:
        e = min(n, s + len(pump))
        sc[s:e] = np.minimum(sc[s:e], pump[: e - s])
    # aplicamos el bombeo a todo menos al propio kick: aproximación, suficiente para un lecho
    mix = mixL * (0.6 + 0.4 * sc)
    # eco estéreo ligero
    d = int(beat * 0.75 * SR)
    left = mix.copy()
    right = mix.copy()
    right[d:] += 0.18 * mix[:-d]
    left[d // 2:] += 0.12 * mix[: -d // 2]
    st = np.stack([left, right], 1)
    # fade out final
    fo = int(1.5 * SR)
    st[-fo:] *= np.linspace(1, 0, fo)[:, None]
    return norm(st, 0.8)


# ---------------------------------------------------------------- SFX
def whoosh(d=0.55, up=True):
    tt = t(d)
    x = rng.standard_normal(len(tt))
    out = np.zeros_like(x)
    # barrido de filtro por bloques
    blocks = 40
    L = len(x) // blocks
    for i in range(blocks):
        p = i / blocks
        fc = 300 + (5000 if up else 3000) * (p if up else (1 - p)) ** 1.5
        seg = bp(x[i * L:(i + 1) * L + 200], fc * 0.6, min(fc * 1.6, 20000))
        out[i * L:i * L + len(seg[:L])] = seg[:L]
    e = np.sin(np.pi * np.linspace(0, 1, len(tt))) ** 1.5
    return norm(out * e, 0.8)


def impact(d=1.4):
    tt = t(d)
    f = 30 + 70 * np.exp(-tt * 6)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(tt), 0.003, 4)
    crack = lp(rng.standard_normal(len(tt)), 6000) * env_ad(len(tt), 0.001, 30)
    x = sub + 0.5 * crack
    return norm(simple_reverb(x, 0.4), 0.95)


def riser(d=1.6):
    tt = t(d)
    x = bp(rng.standard_normal(len(tt)), 800, 9000)
    f = 200 + 1400 * (tt / d) ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR)
    e = (tt / d) ** 2.2
    return norm((0.7 * x + 0.3 * tone) * e, 0.8)


def pop(d=0.12):
    tt = t(d)
    f = 900 * np.exp(-tt * 25) + 300
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(tt), 0.001, 12)
    return norm(x, 0.7)


def ding(d=1.2):
    tt = t(d)
    x = np.zeros(len(tt))
    for k, (r, g) in enumerate([(1, 1), (2.76, 0.5), (5.4, 0.25), (8.93, 0.12)]):
        x += g * np.sin(2 * np.pi * 1318.5 * r * tt) * np.exp(-tt * (3 + 3 * k))
    return norm(x, 0.6)


def glitch(d=0.35):
    tt = t(d)
    x = rng.standard_normal(len(tt))
    # cuantizado + puertas aleatorias
    x = np.round(x * 3) / 3
    gate = np.repeat(rng.random(int(d * 60)) > 0.45, int(SR / 60) + 1)[: len(tt)]
    tone = np.sign(np.sin(2 * np.pi * 180 * tt * (1 + 3 * (rng.random() > 0.5))))
    return norm(bp(x * 0.6 + tone * 0.4, 200, 9000) * gate, 0.6)


def shutter(d=0.25):
    tt = t(d)
    x = hp(rng.standard_normal(len(tt)), 2000)
    e = np.zeros(len(tt))
    for s in (0.0, 0.07):
        i = int(s * SR)
        n = int(0.05 * SR)
        e[i:i + n] += np.exp(-np.linspace(0, 8, n))
    return norm(x * e, 0.7)


def cash(d=0.9):
    a = ding(0.9) * 0.6
    tt = t(d)
    coins = np.zeros(len(tt))
    for s in rng.uniform(0.05, 0.5, 9):
        i = int(s * SR)
        n = int(0.06 * SR)
        f = rng.uniform(3500, 6000)
        coins[i:i + n] += np.sin(2 * np.pi * f * np.arange(n) / SR) * np.exp(-np.linspace(0, 6, n))
    return norm(a + 0.5 * coins, 0.7)


# ---------------------------------------------------------------- SFX cinemáticos
def slash(d=0.38):
    """Zarpazo: ráfaga de aire muy rápida que baja de agudo a medio + un «shing» metálico corto."""
    tt = t(d)
    x = rng.standard_normal(len(tt))
    out = np.zeros_like(x)
    blocks = 30
    L = len(x) // blocks
    for i in range(blocks):
        p = i / blocks
        fc = 9000 * (1 - p) ** 2 + 700
        seg = bp(x[i * L:(i + 1) * L + 200], fc * 0.5, min(fc * 1.8, 20000))
        out[i * L:i * L + len(seg[:L])] = seg[:L]
    e = env_ad(len(tt), 0.012, 9)
    ring = np.zeros(len(tt))
    for r, g in [(1, 1), (1.51, 0.6), (2.37, 0.35)]:
        ring += g * np.sin(2 * np.pi * 3100 * r * tt) * np.exp(-tt * 22)
    return norm(out * e + 0.18 * ring, 0.9)


def boom(d=2.2):
    """Golpe de tráiler: caída de sub + racimo grave de sierras con filtro que se cierra + cola de reverb."""
    tt = t(d)
    f = 28 + 60 * np.exp(-tt * 5)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(tt), 0.004, 3)
    br = np.zeros(len(tt))
    for m, g in [(33, 1.0), (40, 0.7), (45, 0.6), (52, 0.35)]:
        for dt in (-0.004, 0.0, 0.005):
            br += g * saw(note(m), tt, dt)
    cut = 3200 * np.exp(-tt * 2.2) + 180
    blocks = 40
    L = len(br) // blocks
    fb = np.zeros_like(br)
    for i in range(blocks):
        seg = lp(br[i * L:(i + 1) * L + 400], cut[min(len(cut) - 1, i * L)], 2)
        fb[i * L:i * L + len(seg[:L])] = seg[:L]
    fb *= env_ad(len(tt), 0.02, 2.6)
    crack = lp(rng.standard_normal(len(tt)), 5000) * env_ad(len(tt), 0.001, 40)
    x = 1.0 * sub + 0.35 * np.tanh(1.6 * fb) + 0.35 * crack
    return norm(simple_reverb(x, 0.55, 0.7), 0.95)


def roar(d=1.5):
    """Rugido sintético: gruñido grave (sierra con vibrato irregular + ruido) por formantes que bajan."""
    tt = t(d)
    wob = 1 + 0.06 * np.sin(2 * np.pi * 7 * tt) + 0.04 * lp(rng.standard_normal(len(tt)), 30) * 8
    f0 = (95 - 30 * (tt / d)) * wob
    ph = np.cumsum(f0) / SR
    src = 2 * (ph - np.floor(ph + 0.5))
    noise = rng.standard_normal(len(tt))
    am = 0.6 + 0.4 * np.abs(lp(rng.standard_normal(len(tt)), 45) * 10).clip(0, 1)
    x = (0.8 * src + 0.5 * noise) * am
    out = np.zeros_like(x)
    blocks = 30
    L = len(x) // blocks
    for i in range(blocks):
        p = i / blocks
        f1 = 650 - 300 * p
        f2 = 1500 - 500 * p
        seg = x[i * L:(i + 1) * L + 300]
        y = bp(seg, f1 * 0.7, f1 * 1.4) + 0.6 * bp(seg, f2 * 0.8, f2 * 1.25) + 0.5 * lp(seg, 220)
        out[i * L:i * L + len(y[:L])] = y[:L]
    e = np.minimum(1, tt / 0.09) * np.exp(-np.maximum(0, tt - 0.5) * 3.2)
    return norm(simple_reverb(np.tanh(2.2 * out * e), 0.45, 0.6), 0.9)


def lock(d=0.42):
    """Confirmación de interfaz (jugador unido): dos tonos ascendentes + golpe suave."""
    tt = t(d)
    x = np.zeros(len(tt))
    for s0, f in [(0.0, 880), (0.07, 1318.5)]:
        i = int(s0 * SR)
        n = len(tt) - i
        tl = np.arange(n) / SR
        x[i:] += (np.sin(2 * np.pi * f * tl) + 0.3 * np.sin(2 * np.pi * 2 * f * tl)) * np.exp(-tl * 14)
    th = np.sin(2 * np.pi * (60 + 80 * np.exp(-tt * 40)) * tt) * env_ad(len(tt), 0.002, 18)
    return norm(0.6 * x + 0.5 * th, 0.7)


def stamp(d=0.6):
    """Sello: golpe seco grave + chasquido."""
    tt = t(d)
    th = np.sin(2 * np.pi * np.cumsum(50 + 120 * np.exp(-tt * 35)) / SR) * env_ad(len(tt), 0.001, 10)
    cr = bp(rng.standard_normal(len(tt)), 1200, 7000) * env_ad(len(tt), 0.0005, 60)
    return norm(simple_reverb(th + 0.6 * cr, 0.25), 0.9)


def tick(d=0.05):
    tt = t(d)
    return norm(hp(rng.standard_normal(len(tt)), 3000) * env_ad(len(tt), 0.0003, 50), 0.5)


def shimmer(d=1.0):
    """Brillo (destello que recorre un título)."""
    tt = t(d)
    x = np.zeros(len(tt))
    for k in range(14):
        s0 = rng.uniform(0, 0.45)
        f = rng.uniform(2500, 7000)
        i = int(s0 * SR)
        n = len(tt) - i
        tl = np.arange(n) / SR
        x[i:] += np.sin(2 * np.pi * f * tl) * np.exp(-tl * 9) * rng.uniform(0.3, 1)
    e = np.sin(np.pi * np.minimum(1, tt / d)) ** 0.5
    return norm(simple_reverb(x * e, 0.5), 0.45)


# ---------------------------------------------------------------- SFX de transiciones tematizadas
def blip(d=0.34):
    """8 bits: arpegio de onda cuadrada que sube (transición de píxeles, vídeos de videojuegos)."""
    tt = t(d)
    x = np.zeros(len(tt))
    step = 0.05
    for k, m in enumerate([72, 76, 79, 84]):
        i = int(k * step * SR)
        n = min(int(step * SR * 1.8), len(tt) - i)
        tl = np.arange(n) / SR
        x[i:i + n] += 0.5 * np.sign(np.sin(2 * np.pi * note(m) * tl)) * np.exp(-tl * 16)
    return norm(lp(x, 9000), 0.5)


def scan(d=0.5):
    """Barrido de escáner digital: tono que sube con zumbido (transición «scan» y «glitch» suave)."""
    tt = t(d)
    f = 300 + 2600 * (tt / d) ** 1.4
    ph = np.cumsum(f) / SR
    x = 0.6 * np.sin(2 * np.pi * ph) + 0.25 * np.sign(np.sin(np.pi * ph))
    am = 0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 40 * tt))
    e = np.sin(np.pi * np.minimum(1, tt / d)) ** 0.7
    return norm(bp(x * am * e, 200, 8000), 0.45)


def bars(d=0.45):
    """Barras de bolsa que suben: ráfaga de ticks ascendentes sobre un whoosh suave."""
    tt = t(d)
    x = 0.45 * whoosh(d, True)[: len(tt)]
    for k in range(8):
        i = int((0.03 + k * 0.045) * SR)
        n = min(int(0.03 * SR), len(tt) - i)
        tl = np.arange(n) / SR
        x[i:i + n] += 0.5 * np.sin(2 * np.pi * (900 + k * 180) * tl) * np.exp(-tl * 60)
    return norm(x, 0.6)


def warp(d=0.8):
    """Salto al hiperespacio: whoosh que sube + brillo agudo (transición «warp», espacio y ciencia)."""
    tt = t(d)
    f = 120 + 1800 * (tt / d) ** 2.5
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * (tt / d) ** 1.5
    x = 0.6 * whoosh(d, True)[: len(tt)] + 0.35 * tone
    return norm(simple_reverb(x, 0.35), 0.75)


# ---------------------------------------------------------------- SFX del taller 3D (impresión, puzle, barrera, regalo, corona)
def _servo(freqs, step=0.07, glide=0.35, grit=0.25):
    """Motores paso a paso de una impresora: tono por tramos con armónicos y un poco de roce."""
    n = int(step * SR)
    out = []
    ph = 0.0
    prev = freqs[0]
    for f in freqs:
        k = np.minimum(1, np.linspace(0, 1 / glide, n))
        fr = prev + (f - prev) * k
        p = ph + np.cumsum(fr) / SR
        ph = p[-1]
        x = 0.5 * np.sin(2 * np.pi * p) + 0.28 * np.sign(np.sin(2 * np.pi * p)) + 0.18 * np.sin(4 * np.pi * p) + 0.12 * np.sin(6 * np.pi * p)
        e = np.minimum(1, np.linspace(0, 8, n)) * np.minimum(1, np.linspace(6, 0.6, n))
        out.append(x * e)
        prev = f
    y = np.concatenate(out)
    y = y + grit * bp(rng.standard_normal(len(y)), 2500, 8000) * (0.6 + 0.4 * np.abs(y))
    return bp(y, 160, 7500)


def printt(d=0.6):
    """Transición «print»: carrera del cabezal (servos que suben) + soplo caliente + chasquido final."""
    sv = _servo([392, 523, 440, 659, 587, 784, 880], d / 7)
    n = len(sv)
    air = whoosh(n / SR, True)[:n]
    x = 0.55 * sv * np.linspace(1, 0.55, n)
    x[: len(air)] += 0.65 * air
    c = tick(0.05)
    i = int(0.42 * SR)
    x[i:i + len(c)] += 0.7 * c
    return norm(simple_reverb(x, 0.22), 0.62)


def printing(d=2.4):
    """Impresora trabajando y subiendo: servos en vaivén que suben de tono + fundido del plástico (siseo)."""
    steps = int(d / 0.085)
    fr = [(300 if k % 2 else 420) * (1 + 0.75 * k / steps) * (1.0 if k % 6 else 1.33) for k in range(steps)]
    sv = _servo(fr, 0.085)
    n = len(sv)
    hiss = bp(rng.standard_normal(n), 3000, 11000) * (0.4 + 0.6 * np.abs(np.sin(np.pi * np.arange(n) / SR / 0.17)))
    e = np.minimum(1, np.linspace(0, 12, n)) * np.minimum(1, np.linspace(10, 0, n))
    return norm(simple_reverb((0.7 * sv + 0.22 * hiss) * e, 0.18), 0.5)


def snap(d=0.16):
    """Pieza que encaja: clic de cartón + golpecito de madera."""
    tt = t(d)
    c = bp(rng.standard_normal(len(tt)), 1400, 6500) * env_ad(len(tt), 0.0004, 55)
    w = np.sin(2 * np.pi * np.cumsum(170 + 260 * np.exp(-tt * 90)) / SR) * env_ad(len(tt), 0.001, 22)
    return norm(0.8 * c + 0.9 * w, 0.75)


def collapse(d=1.1):
    """Puzle que se desmorona: muchas piezas de cartón cayendo + tono que se hunde."""
    tt = t(d)
    x = np.zeros(len(tt))
    s = snap()
    for k in range(26):
        i = int((0.02 + 0.8 * (k / 26) ** 0.8 + rng.uniform(0, 0.05)) * SR)
        m = min(len(s), len(tt) - i)
        x[i:i + m] += s[:m] * rng.uniform(0.25, 0.9)
    f = 420 * np.exp(-tt * 2.4) + 60
    low = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(tt), 0.01, 3.5)
    return norm(simple_reverb(x + 0.55 * low, 0.3), 0.8)


def barrier(d=1.0):
    """Paso a nivel: dos campanadas de aviso y el brazo que cae."""
    tt = t(d)
    x = np.zeros(len(tt))
    for s0, f in [(0.0, 740), (0.17, 622), (0.34, 740)]:
        i = int(s0 * SR)
        tl = np.arange(len(tt) - i) / SR
        for r, g in [(1, 1), (2.0, 0.45), (2.98, 0.3), (4.2, 0.15)]:
            x[i:] += g * np.sin(2 * np.pi * f * r * tl) * np.exp(-tl * (9 + 4 * r))
    st_ = stamp(0.5)
    i = int(0.42 * SR)
    x[i:i + len(st_)] += 1.6 * st_[: len(x) - i]
    return norm(simple_reverb(x, 0.3), 0.75)


def magic(d=1.7):
    """Regalo que se abre: acorde mayor de campanillas que sube, con brillo."""
    tt = t(d)
    x = np.zeros(len(tt))
    for k, m in enumerate([72, 76, 79, 84, 88, 91, 96]):
        i = int(k * 0.055 * SR)
        tl = np.arange(len(tt) - i) / SR
        for r, g in [(1, 1), (2, 0.35), (3.01, 0.18), (5.4, 0.08)]:
            x[i:] += g * np.sin(2 * np.pi * note(m) * r * tl) * np.exp(-tl * (2.6 + 1.4 * r))
    sh = shimmer(1.0)
    x[: len(sh)] += 1.2 * sh
    return norm(simple_reverb(x, 0.45, 0.65), 0.62)


def crown(d=0.9):
    """Corona que aterriza: golpe metálico brillante."""
    tt = t(d)
    x = np.zeros(len(tt))
    for r, g, q in [(1, 1, 7), (1.503, 0.7, 8), (2.27, 0.5, 10), (3.41, 0.35, 13), (4.93, 0.2, 18)]:
        x += g * np.sin(2 * np.pi * 1180 * r * tt) * np.exp(-tt * q)
    x += 0.5 * hp(rng.standard_normal(len(tt)), 4000) * env_ad(len(tt), 0.0004, 70)
    return norm(simple_reverb(x, 0.35, 0.6), 0.55)


if __name__ == "__main__":
    out = sys.argv[1]
    dur = float(sys.argv[2])
    os.makedirs(out, exist_ok=True)
    sf.write(f"{out}/music.wav", music(dur), SR)
    for name, fn in [("whoosh", lambda: whoosh(0.55, True)), ("whoosh_down", lambda: whoosh(0.5, False)),
                     ("impact", impact), ("riser", riser), ("pop", pop), ("ding", ding),
                     ("glitch", glitch), ("shutter", shutter), ("cash", cash),
                     ("slash", slash), ("boom", boom), ("roar", roar), ("lock", lock), ("stamp", stamp),
                     ("tick", tick), ("shimmer", shimmer),
                     ("blip", blip), ("scan", scan), ("bars", bars), ("warp", warp),
                     ("print", printt), ("printing", printing), ("snap", snap), ("collapse", collapse), ("barrier", barrier),
                     ("magic", magic), ("crown", crown)]:
        sf.write(f"{out}/{name}.wav", fn(), SR)
    print("ok")
