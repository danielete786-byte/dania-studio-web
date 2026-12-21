"""BANDA SONORA A MEDIDA: compone la música sobre los tiempos reales de la locución (sin samples externos).

Uso:  python tts/score.py <dir_historia> <dir_remotion> [bpm=120]

Lee <dir_remotion>/src/data/timeline.json y, de script.json, la clave opcional "musica" ({"<id de bloque>": "<ambiente>"}).
Escribe <dir_remotion>/public/sfx/music.wav (sustituye a la base genérica de audio_fx.py) ya con hueco para la voz: se
agacha cuando la locución habla y respira en las pausas. El «drop» cae en el primer bloque con ambiente "drop".

Ambientes:  intro (misterio que se abre) · tension (reloj y subida) · drop (ritmo completo) · groove (ritmo ligero, robótico)
            juego (pizzicato) · oscuro (caída a medio tiempo) · brillo (mayor, cascabeles) · camino (ritmo contenido) · final
"""
import json
import os
import sys

import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from audio_fx import SR, bp, hp, lp, norm, note, saw, simple_reverb  # noqa: E402

rng = np.random.default_rng(56)
STORY, OUT = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
BPM = float(sys.argv[3]) if len(sys.argv) > 3 else 120.0
tl = json.load(open(os.path.join(OUT, "src/data/timeline.json"), encoding="utf-8"))
script = json.load(open(os.path.join(STORY, "script.json"), encoding="utf-8"))
moods = script.get("musica", {})
segs = tl["segments"]
DUR = tl["durationMs"] / 1000 + 0.6
N = int(DUR * SR)
DEFAULT = {"hook": "intro", "lema": "tension", "util": "brillo", "opinion": "camino", "cierre": "final"}
starts = [0.0] + [max(0.0, s["startMs"] / 1000 - 0.16) for s in segs[1:]]
sect = [{"t": a, "m": moods.get(s["id"], DEFAULT.get(s["id"], "groove")), "id": s["id"]} for a, s in zip(starts, segs)]
for i, s in enumerate(sect):
    s["end"] = sect[i + 1]["t"] if i + 1 < len(sect) else DUR
drop = next((s["t"] for s in sect if s["m"] == "drop"), sect[min(2, len(sect) - 1)]["t"])
BEAT = 60 / BPM
off = drop % (4 * BEAT)  # la rejilla de compases pasa exactamente por el drop


def mood_at(t):
    m = sect[0]
    for s in sect:
        if s["t"] <= t + BEAT * 0.26:
            m = s
    return m


L, R = np.zeros(N), np.zeros(N)  # todo lo que bombea con el bombo
DL, DR = np.zeros(N), np.zeros(N)  # batería y golpes (no bombean)
WL, WR = np.zeros(N), np.zeros(N)  # envío a la reverberación
kicks = []


def put(bus, x, t, g=1.0, pan=0.0, wet=0.0):
    a, b = bus
    i = int(round(t * SR))
    if i >= N or i + len(x) <= 0:
        return
    j0 = max(0, -i)
    i = max(0, i)
    x = x[j0:j0 + N - i]
    gl, gr = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
    a[i:i + len(x)] += g * gl * x
    b[i:i + len(x)] += g * gr * x
    if wet:
        WL[i:i + len(x)] += wet * g * gl * x
        WR[i:i + len(x)] += wet * g * gr * x


T = lambda d: np.arange(int(d * SR)) / SR  # noqa: E731
MUS, DRM = (L, R), (DL, DR)

# ---------- batería ----------
tt = T(0.42)
kick = np.sin(2 * np.pi * np.cumsum(46 + 150 * np.exp(-tt * 34)) / SR) * np.exp(-tt * 9.5)
kick += 0.28 * hp(rng.standard_normal(len(tt)), 2500) * np.exp(-tt * 190)
kick = np.tanh(1.7 * kick) * 0.9
tt = T(0.32)
clap = np.zeros(len(tt))
for d in (0.0, 0.011, 0.023):
    k = np.where(tt >= d, np.exp(-(tt - d).clip(0) * (90 if d < 0.02 else 17)), 0)
    clap += bp(rng.standard_normal(len(tt)), 900, 6500) * k
clap = norm(clap + 0.35 * np.sin(2 * np.pi * 185 * tt) * np.exp(-tt * 30), 0.8)
tt = T(0.05)
hat = norm(hp(rng.standard_normal(len(tt)), 8200) * np.exp(-tt * 95), 0.6)
tt = T(0.24)
ohat = norm(hp(rng.standard_normal(len(tt)), 7600) * np.exp(-tt * 17), 0.5)
tt = T(0.09)
shk = norm(bp(rng.standard_normal(len(tt)), 5000, 11000) * np.sin(np.pi * tt / 0.09) ** 2, 0.5)
tt = T(0.035)
tock_hi = norm(np.sin(2 * np.pi * 2100 * tt) * np.exp(-tt * 170) + 0.4 * hp(rng.standard_normal(len(tt)), 4000) * np.exp(-tt * 260), 0.7)
tock_lo = norm(np.sin(2 * np.pi * 1450 * tt) * np.exp(-tt * 150) + 0.4 * hp(rng.standard_normal(len(tt)), 3000) * np.exp(-tt * 260), 0.7)
tt = T(0.5)
bell_j = np.zeros(len(tt))  # cascabel
for f, g in [(5230, 1), (6270, 0.8), (7450, 0.7), (8900, 0.5), (10400, 0.35)]:
    bell_j += g * np.sin(2 * np.pi * f * tt + rng.uniform(0, 6)) * np.exp(-tt * 19)
bell_j = norm(bell_j + 0.5 * hp(rng.standard_normal(len(tt)), 6500) * np.exp(-tt * 34), 0.5)
tt = T(1.9)
crash = norm(hp(rng.standard_normal(len(tt)), 4200) * np.exp(-tt * 2.6), 0.5)
tt = T(1.6)
hit = np.sin(2 * np.pi * np.cumsum(34 + 66 * np.exp(-tt * 7)) / SR) * np.exp(-tt * 3.1)
hit = norm(np.tanh(1.6 * hit) + 0.3 * lp(rng.standard_normal(len(tt)), 4500) * np.exp(-tt * 26), 0.95)


# ---------- instrumentos ----------
def pluck(m, d=0.34, bright=1.0):
    q = T(d)
    f = note(m)
    x = 0.6 * saw(f, q, 0.003) + 0.6 * saw(f, q, -0.004) + 0.35 * np.sign(np.sin(2 * np.pi * f * q))
    k = np.exp(-q * 13)
    return 0.5 * (lp(x, 900 + 1500 * bright, 2) * np.exp(-q * 8) * 0.7 + lp(x, 3200 + 3600 * bright, 2) * k) * np.minimum(1, q / 0.002)


def pizz(m, d=0.3):
    q = T(d)
    f = note(m)
    x = sum(g * np.sin(2 * np.pi * f * r * q) * np.exp(-q * (11 + 7 * r)) for r, g in [(1, 1), (2.01, 0.55), (3.02, 0.3), (4.1, 0.16)])
    return (x + 0.18 * bp(rng.standard_normal(len(q)), 700, 3500) * np.exp(-q * 130)) * np.minimum(1, q / 0.0015) * 0.7


def bell(m, d=1.3):
    q = T(d)
    f = note(m)
    return 0.55 * sum(g * np.sin(2 * np.pi * f * r * q) * np.exp(-q * k) for r, g, k in [(1, 1, 3.4), (2.76, 0.36, 5.5), (5.4, 0.16, 9), (2, 0.25, 4.5)]) * np.minimum(1, q / 0.002)


def bass(m, d, drive=1.0, cut=700):
    q = T(d)
    f = note(m)
    x = 0.55 * saw(f, q, 0.0025) + 0.55 * saw(f, q, -0.003)
    y = lp(x, cut, 2) * 0.8 + 0.75 * np.sin(2 * np.pi * f * q)
    return np.tanh(drive * y) * np.minimum(1, q / 0.004) * np.minimum(1, (d - q) / 0.02).clip(0) * 0.62


def pad(ms, d, cut0, cut1, det=0.007):
    """Acorde de sierras desafinadas en estéreo con el filtro abriéndose de cut0 a cut1."""
    q = T(d)
    out = []
    for side in (-1, 1):
        x = np.zeros(len(q))
        for m in ms:
            for k, dt in enumerate((-det, -det * 0.4, det * 0.55, det)):
                x += saw(note(m) * (1 + side * 0.0009), q + rng.uniform(0, 0.02), dt * (1 if k % 2 else -1) * side)
        x /= len(ms) * 2.2
        bl = 24
        n = len(x) // bl
        y = np.zeros_like(x)
        win = int(0.012 * SR)
        for b in range(bl):
            c = cut0 * (cut1 / cut0) ** ((b + 0.5) / bl)
            i0, i1 = max(0, b * n - 2 * win), len(x) if b == bl - 1 else min(len(x), (b + 1) * n + win)
            s = lp(x[i0:i1], c, 2)
            env = np.ones(i1 - i0)
            if b:
                env[:win] = 0
                env[win:2 * win] = np.linspace(0, 1, win)
            if b < bl - 1:
                env[-win:] = 1 - np.linspace(0, 1, win)
                env[-2 * win:-win] = 1
            # los tramos se solapan una ventana: suma de rampas complementarias
            y[i0:i1] += s * env if b == 0 else np.concatenate([np.zeros(win), s[win:] * env[win:]])
        out.append(y)
    e = np.minimum(1, q / 0.09) * np.minimum(1, (d - q) / 0.14).clip(0)
    return out[0] * e, out[1] * e


def put2(bus, xy, t, g=1.0, wet=0.0):
    i = int(round(t * SR))
    if i >= N:
        return
    i0 = max(0, i)
    for a, w, x in ((bus[0], WL, xy[0]), (bus[1], WR, xy[1])):
        x = x[i0 - i:][: N - i0]
        a[i0:i0 + len(x)] += g * x
        if wet:
            w[i0:i0 + len(x)] += wet * g * x


def riser(d):
    q = T(d)
    x = rng.standard_normal(len(q))
    y = np.zeros_like(x)
    bl = 40
    n = len(x) // bl
    for b in range(bl):
        fc = 500 * (9000 / 500) ** (b / bl)
        s = bp(x[b * n:(b + 1) * n + 300], fc * 0.7, min(fc * 1.5, 20000))
        y[b * n:b * n + len(s[:n])] = s[:n]
    f = 220 * 2 ** (2 * (q / d) ** 1.6)
    y = 0.8 * norm(y, 1) + 0.3 * np.sin(2 * np.pi * np.cumsum(f) / SR)
    return y * (q / d) ** 2


# ---------- armonía por compás ----------
CH = {
    "main": [([57, 60, 64, 67], 33), ([53, 57, 60, 64], 29), ([55, 60, 64, 67], 36), ([55, 59, 62, 67], 31)],  # Am7 Fmaj7 C G
    "dark": [([57, 60, 63], 33), ([56, 59, 62], 32)],  # la disminuido → tensión
    "light": [([53, 57, 60, 65], 29), ([55, 59, 62, 67], 31), ([60, 64, 67, 72], 36), ([57, 60, 64, 69], 33)],  # Fa Sol Do Lam
}
first = int(np.floor((0 - off) / (4 * BEAT)))
last = int(np.ceil((DUR - off) / (4 * BEAT)))
bar_i = {}
for b in range(first, last):
    for bt in range(4):
        t = off + (b * 4 + bt) * BEAT
        if t + BEAT <= 0 or t >= DUR:
            continue
        s = mood_at(max(0.0, t))
        m = s["m"]
        key = "dark" if m == "oscuro" else "light" if m in ("brillo", "final") else "main"
        base = first if key == "main" else bar_i.setdefault((s["id"], key), b)
        notes, root = CH[key][(b - base) % len(CH[key])] if key != "main" else CH[key][b % 4]
        rel = t - s["t"]
        long_ = max(0.5, s["end"] - s["t"])
        arc = float(np.clip(rel / long_, 0, 1))
        # colchón: un tramo por tiempo fuerte (cambia con la sección)
        if bt in (0, 2):
            d = 2 * BEAT + 0.12
            cuts = {"intro": (350 + 1900 * arc, 500 + 2600 * arc), "tension": (500, 260), "drop": (2600, 1700), "groove": (1500, 1100), "juego": (1300, 1000), "oscuro": (420, 300), "brillo": (2300, 2900), "camino": (1300, 1500), "final": (2600, 3400)}[m]
            g = {"intro": 0.34, "tension": 0.22, "drop": 0.36, "groove": 0.24, "juego": 0.2, "oscuro": 0.42, "brillo": 0.36, "camino": 0.27, "final": 0.4}[m]
            put2(MUS, pad(notes, d, *cuts), t, g, 0.35)
        # bajo
        if m in ("drop", "final"):
            for k in range(2):
                put(MUS, bass(root + (12 if k else 0), BEAT / 2 * 0.92, 1.5, 850), t + k * BEAT / 2, 0.5)
        elif m in ("groove", "camino", "brillo", "juego"):
            put(MUS, bass(root, BEAT * (0.9 if m == "brillo" else 0.55), 1.2, 520), t, 0.46)
        elif m == "oscuro" and bt == 0:
            put(MUS, bass(root - 12 + 12, 4 * BEAT * 0.97, 1.8, 240), t, 0.6)
        elif m == "intro" and rel > 1.2:
            put(MUS, bass(root, BEAT / 2 * 0.9, 1.1, 260 + 500 * arc), t + BEAT / 2, 0.34 * (0.4 + 0.6 * arc))
        # arpegio / melodía
        up = notes + [notes[0] + 12]
        for k in range(4):
            tk = t + k * BEAT / 4
            idx = (bt * 4 + k)
            if m in ("intro", "drop", "final"):
                n_ = up[[0, 2, 1, 3, 4 % len(up), 2, 3, 1][idx % 8] % len(up)] + 12
                put(MUS, pluck(n_, 0.3, 0.25 + 0.75 * (arc if m == "intro" else 0.8)), tk, 0.17 if m == "intro" else 0.15, pan=(-0.55 if k % 2 else 0.55), wet=0.5)
            elif m in ("groove", "camino") and k in (0, 2, 3):
                n_ = up[[0, 1, 2, 3][(idx * 5) % 4] % len(up)] + (24 if (idx * 7) % 5 == 0 else 12)
                put(MUS, pluck(n_, 0.16, 0.5), tk, 0.15 if m == "groove" else 0.11, pan=(-0.6 if (idx % 3) else 0.6), wet=0.4)
            elif m == "juego" and k in (0, 2):
                n_ = up[[0, 2, 3, 1, 2, 3, 4 % len(up), 2][(idx // 2) % 8] % len(up)] + 12
                put(MUS, pizz(n_), tk, 0.34, pan=(-0.4 if (idx // 2) % 2 else 0.4), wet=0.35)
            elif m == "brillo" and k in (0, 2):
                n_ = up[[4 % len(up), 2, 3, 1, 2, 3, 4 % len(up), 3][(idx // 2) % 8] % len(up)] + 12
                put(MUS, bell(n_, 1.1), tk, 0.2, pan=(-0.35 if (idx // 2) % 2 else 0.35), wet=0.6)
            elif m == "oscuro" and k == 0:
                put(MUS, pluck(root + 24 + (1 if bt == 3 else 0), 0.5, 0.05), tk, 0.24, wet=0.7)
        # batería
        full = m in ("drop", "final")
        if m in ("drop", "final", "groove", "camino", "juego", "brillo") or (m == "intro" and rel > 1.9):
            kicks.append(t)
            put(DRM, kick, t, {"drop": 0.9, "final": 0.9, "brillo": 0.74, "groove": 0.78, "juego": 0.66, "camino": 0.7, "intro": 0.5}[m])
        if m == "oscuro" and bt in (0, 1) and (bt == 0 or b % 2 == 0):
            kicks.append(t + (BEAT * 0.5 if bt else 0))
            put(DRM, lp(kick, 260), t + (BEAT * 0.5 if bt else 0), 0.95, wet=0.25)
        if bt in (1, 3) and m in ("drop", "final", "groove", "brillo", "camino"):
            put(DRM, clap, t, 0.42 if full else 0.3, wet=0.3)
        for k in range(4):
            tk = t + k * BEAT / 4 + (0.012 if k % 2 else 0)
            if m in ("drop", "final", "groove"):
                put(DRM, hat, tk, (0.2 if k == 2 else 0.11) * rng.uniform(0.8, 1.1), pan=0.25)
            if m in ("juego", "camino") and k % 2 == 0:
                put(DRM, shk, tk, 0.2, pan=-0.3)
            if m == "brillo":
                put(DRM, bell_j, tk, (0.3 if k == 0 else 0.13 if k == 2 else 0.07), pan=0.3 if k % 2 else -0.2, wet=0.2)
        if full:
            put(DRM, ohat, t + BEAT / 2, 0.2, pan=-0.25)
        if m == "tension":
            for k in range(2):
                put(DRM, tock_lo if k else tock_hi, t + k * BEAT / 2, 0.5, pan=0.35 if k else -0.35, wet=0.3)

# ---------- uniones entre secciones: subida antes, golpe y platillo al entrar ----------
put(DRM, hit, 0.0, 0.8, wet=0.3)
put(DRM, crash, 0.0, 0.3, wet=0.3)
for i, s in enumerate(sect[1:], 1):
    strong = s["m"] in ("drop", "final", "brillo")
    d = min(1.7 if strong else 0.8, s["t"] - sect[i - 1]["t"])
    put(MUS, riser(d), s["t"] - d, 0.42 if strong else 0.2, wet=0.3)
    put(DRM, hit, s["t"], 0.85 if strong else 0.5, wet=0.25)
    if s["m"] != "tension":
        put(DRM, crash, s["t"], 0.34 if strong else 0.16, wet=0.3)
# acorde final que se queda sonando
tf = segs[-1]["endMs"] / 1000 + 0.02
put(DRM, hit, tf, 0.8, wet=0.4)
put2(MUS, pad([48, 55, 60, 64, 67, 72], min(1.5, DUR - tf), 3600, 900), tf, 0.5, 0.8)
for k, m_ in enumerate([72, 76, 79, 84]):
    put(MUS, bell(m_, 1.4), tf + k * 0.05, 0.22, pan=(k - 1.5) / 3, wet=0.7)

# ---------- mezcla ----------
sc = np.ones(N)
pl = int(0.26 * SR)
pump = 1 - 0.62 * np.exp(-np.linspace(0, 1, pl) * 4.6)
for k in kicks:
    i = int(k * SR)
    if 0 <= i < N:
        e = min(N, i + pl)
        sc[i:e] = np.minimum(sc[i:e], pump[: e - i])


def verb(x, seed):
    r = np.random.default_rng(seed)
    n = int(1.5 * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * 4.4)
    ir = bp(ir, 260, 6800)
    ir /= np.sqrt(np.sum(ir ** 2))
    return signal.fftconvolve(x, ir)[: len(x)]


dl = int(BEAT * 0.75 * SR)
wl, wr = WL.copy(), WR.copy()
wl[dl:] += 0.34 * WR[:-dl]  # eco de lado a lado
wr[dl:] += 0.34 * WL[:-dl]
left = L * sc + DL + 0.34 * verb(wl, 1)
right = R * sc + DR + 0.34 * verb(wr, 2)
st = np.stack([left, right], 1)
# hueco para la voz: menos medios-agudos y se agacha mientras habla
st = st - 0.42 * signal.lfilter(*signal.butter(1, [1500 / (SR / 2), 4200 / (SR / 2)], "band"), st, axis=0)
v, vsr = sf.read(os.path.join(OUT, "public/voice.wav"))
v = v if v.ndim == 1 else v.mean(1)
env = np.sqrt(signal.lfilter(np.ones(480) / 480, 1, v ** 2)).clip(0, None)
env = np.pad(env, (0, max(0, N - len(env))))[:N]
talk = (env > 0.012).astype(float)
a_, r_ = 1 - np.exp(-1 / (0.05 * SR)), 1 - np.exp(-1 / (0.16 * SR))
step = 48
g = np.zeros(N // step + 1)
cur = 0.0
for i in range(len(g)):
    x = talk[min(N - 1, i * step)]
    cur += (x - cur) * (1 - (1 - (a_ if x > cur else r_)) ** step)
    g[i] = cur
duck = 1 - 0.46 * np.interp(np.arange(N), np.arange(len(g)) * step, g)
st *= duck[:, None]
st = np.tanh(1.15 * st / (np.percentile(np.abs(st), 99.7) + 1e-9)) * 0.86
fo = int(0.5 * SR)
st[-fo:] *= np.linspace(1, 0, fo)[:, None]
os.makedirs(os.path.join(OUT, "public/sfx"), exist_ok=True)
sf.write(os.path.join(OUT, "public/sfx/music.wav"), st, SR)
print(f"MÚSICA a medida: {DUR:.1f} s · {BPM:.0f} bpm · drop en {drop:.2f} s · " + " · ".join(f"{s['id']}={s['m']}@{s['t']:.1f}" for s in sect))
