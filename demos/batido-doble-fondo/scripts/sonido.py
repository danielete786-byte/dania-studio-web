#!/usr/bin/env python3
"""Sintetiza la música (lo-fi, 120 BPM, 8 compases = 16 s, en bucle) y los efectos de sonido del vídeo.
Solo usa numpy: sin bancos de sonido ni licencias de terceros. Uso: python3 scripts/sonido.py public/audio"""
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
BPM = 120
PULSO = 60 / BPM                 # 0,5 s = 15 fotogramas a 30 fps
import os
COMPASES = int(os.environ.get('COMPASES', 8))   # 8 compases = 16 s (bucle del vídeo); 9 = 18 s (anuncio con voz)
DUR = COMPASES * 4 * PULSO
rng = np.random.default_rng(7)


def guardar(ruta, x, pico=0.89):
    x = np.asarray(x, np.float64)
    x = x / (np.max(np.abs(x)) + 1e-9) * pico
    est = np.stack([x, x], 1) if x.ndim == 1 else x
    with wave.open(str(ruta), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((est * 32767).astype('<i2').tobytes())
    print(ruta, f'{len(x) / SR:.2f} s')


def filtro(x, bajo=None, alto=None, suave=0.15):
    """Paso alto/bajo/banda en frecuencia (sin fase), con bordes suaves. bajo/alto en Hz."""
    n = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR)
    m = np.ones_like(f)
    if alto is not None:  # deja pasar por debajo de 'alto'
        m *= 1 / (1 + (f / alto) ** (2 / suave * 0.15 * 4))
    if bajo is not None:  # deja pasar por encima de 'bajo'
        m *= 1 / (1 + (bajo / np.maximum(f, 1e-3)) ** (2 / suave * 0.15 * 4))
    return np.fft.irfft(X * m, n)


def env(n, ataque=0.005, caida=8.0):
    t = np.arange(n) / SR
    return np.minimum(1, t / ataque) * np.exp(-t * caida)


def nota(freq, dur, caida=1.6, armonicos=(1, .45, .22, .1), detune=0.0025):
    """Piano eléctrico suave: armónicos que se apagan antes que la fundamental, dos voces algo desafinadas."""
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k, a in enumerate(armonicos, 1):
        for d in (1 - detune, 1 + detune):
            y += a * np.sin(2 * np.pi * freq * k * d * t) * np.exp(-t * caida * (1 + 0.6 * (k - 1)))
    trem = 1 + 0.08 * np.sin(2 * np.pi * 4.5 * t)
    return y * trem * np.minimum(1, t / 0.008)


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def poner(pista, x, seg, vol=1.0):
    i = int(round(seg * SR)); j = min(len(pista), i + len(x))
    if i < len(pista): pista[i:j] += vol * x[: j - i]


# ---------------------------------------------------------------- música
def musica():
    n = int(DUR * SR); mix = np.zeros(n)
    acordes = [  # 2 compases por acorde: Fmaj7 · Em7 · Dm7 · Cmaj7 (progresión lo-fi clásica)
        [53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]
    raices = [41, 40, 38, 36]
    for c in range(COMPASES):
        a, r = acordes[(c // 2) % 4], raices[(c // 2) % 4]
        ini = c * 4 * PULSO
        for golpe, vel in ((0, 1.0), (1.5, 0.55), (2.5, 0.7)):           # síncopa típica de lo-fi
            for m in a + [a[-1] + 12]:                                    # voz alta para que brille en el móvil
                poner(mix, nota(hz(m), 2.2), ini + golpe * PULSO, 0.13 * vel)
        for golpe in (0, 2, 3.5):                                         # bajo
            # Armónicos 2-4: el altavoz de un móvil no da graves, pero el oído «reconstruye» la nota con ellos
            b = nota(hz(r), 0.9, caida=3.5, armonicos=(1, .6, .4, .2), detune=0)
            poner(mix, b, ini + golpe * PULSO, 0.17)
    # Batería: entra en el compás 2, justo en «Los dos.» (fotograma 60)
    bombo = lambda: (lambda t: np.sin(2 * np.pi * np.cumsum(45 + 95 * np.exp(-t * 28)) / SR) * np.exp(-t * 8))(np.arange(int(.4 * SR)) / SR)
    for c in range(1, COMPASES):
        ini = c * 4 * PULSO
        for golpe in (0, 2.5):
            poner(mix, bombo(), ini + golpe * PULSO, 0.85 if (c == 1 and golpe == 0) else 0.6)
            maza = filtro(rng.normal(0, 1, int(.012 * SR)), bajo=1800, alto=5000) * env(int(.012 * SR), 0.0005, 300)
            poner(mix, maza, ini + golpe * PULSO, 0.35)                   # golpe de maza: se oye en el móvil
        for golpe in (1, 3):                                              # palmada blanda
            ruido = filtro(rng.normal(0, 1, int(.25 * SR)), bajo=900, alto=5000) * env(int(.25 * SR), 0.002, 14)
            cuerpo = np.sin(2 * np.pi * 190 * np.arange(int(.25 * SR)) / SR) * env(int(.25 * SR), 0.002, 30)
            poner(mix, ruido * 0.8 + cuerpo * 0.4, ini + golpe * PULSO, 0.5)
        for k in range(8):                                                # charles en corcheas con swing
            hh = filtro(rng.normal(0, 1, int(.06 * SR)), bajo=7000) * env(int(.06 * SR), 0.001, 70)
            poner(mix, hh, ini + k * PULSO / 2 + (0.035 if k % 2 else 0), 0.3 if k % 2 else 0.42)
    # Golpe grave extra en la entrada de la batería
    sub = np.sin(2 * np.pi * 50 * np.arange(int(.9 * SR)) / SR) * env(int(.9 * SR), 0.003, 4)
    poner(mix, sub, 4 * PULSO, 0.3)
    # Vinilo: siseo y chasquidos sueltos
    mix += filtro(rng.normal(0, 1, n), bajo=2000, alto=7000) * 0.006
    for s in rng.uniform(0, DUR, 40):
        poner(mix, rng.normal(0, 1, 40) * np.hanning(40), s, 0.08)
    mix = filtro(mix, bajo=35, alto=11000)                                          # calidez lo-fi
    # Intro filtrada: el primer compás suena «tras la pared» y se abre de golpe en «Los dos.» (fotograma 60)
    corte = int(4 * PULSO * SR); xf = int(0.04 * SR)
    apagado = filtro(mix[: corte + xf], alto=700) * 0.8
    rampa = np.linspace(1, 0, xf)
    mix[:corte] = apagado[:corte]
    mix[corte:corte + xf] = apagado[corte:] * rampa + mix[corte:corte + xf] * (1 - rampa)
    return np.tanh(mix * 1.6) / 1.6


# ---------------------------------------------------------------- efectos
def whoosh(d=0.55):
    n = int(d * SR); x = rng.normal(0, 1, n); y = np.zeros(n); z = 0.0
    corte = np.interp(np.arange(n), [0, n * .7, n], [300, 4500, 900])    # barrido de filtro
    for i in range(n):
        a = 1 - np.exp(-2 * np.pi * corte[i] / SR); z += a * (x[i] - z); y[i] = z
    forma = np.interp(np.arange(n), [0, n * .7, n], [0, 1, 0]) ** 2
    return filtro(y * forma, bajo=200)


def chorro(d=1.3):
    n = int(d * SR)
    marron = np.cumsum(rng.normal(0, 1, n)); marron = filtro(marron, bajo=60, alto=1300)
    marron /= np.max(np.abs(marron))
    mod = 0.6 + 0.4 * np.interp(np.arange(n), np.linspace(0, n, 30), rng.uniform(0, 1, 30))
    y = marron * mod
    for s in np.sort(rng.uniform(0.05, d - 0.1, int(d * 11))):               # burbujas («bloop»)
        m = int(.05 * SR); t = np.arange(m) / SR; f0 = rng.uniform(280, 650)
        b = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.5 * t / .05)) / SR) * env(m, 0.002, 60)
        poner(y, b, s, 0.35)
    return y * np.interp(np.arange(n), [0, .08 * SR, n - .15 * SR, n], [0, 1, 1, 0])


def plop(f0=520, f1=170, d=0.09):
    n = int(d * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 55)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 38)


def pop_pegatina():
    y = plop(380, 120, 0.22) * 1.0
    clic = filtro(rng.normal(0, 1, int(.02 * SR)), bajo=2000) * env(int(.02 * SR), 0.0005, 200)
    poner(y, clic, 0, 0.6)
    return y


def hielo():
    n = int(0.9 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for s, f in ((0, 2637), (0.075, 3135)):                                # dos cubitos
        part = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * c) for r, a, c in ((1, 1, 7), (2.76, .5, 12), (5.4, .25, 20)))
        poner(y, part * np.minimum(1, t / 0.0008), s, 1)
        poner(y, filtro(rng.normal(0, 1, 300), bajo=3000) * np.hanning(300), s, 0.3)
    return y


def espolvoreo(d=0.7):
    n = int(d * SR); y = np.zeros(n)
    for s in rng.uniform(0, d - .01, 160):
        poner(y, rng.normal(0, 1, 60) * np.hanning(60), s, rng.uniform(.1, .4))
    return filtro(y, bajo=4000) * np.interp(np.arange(n), [0, n * .2, n], [0, 1, 0])


def latigo(d=0.22):
    return whoosh(d) * 0.8


if __name__ == '__main__':
    out = Path(sys.argv[1] if len(sys.argv) > 1 else 'public/audio'); out.mkdir(parents=True, exist_ok=True)
    guardar(out / ('musica.wav' if COMPASES == 8 else f'musica-{COMPASES}c.wav'), musica(), 0.7)
    guardar(out / 'whoosh.wav', whoosh())
    guardar(out / 'chorro.wav', chorro())
    for i, (a, b) in enumerate([(520, 170), (600, 190), (470, 160), (660, 210), (560, 180), (700, 230)]):
        guardar(out / f'plop-{i}.wav', plop(a, b))
    guardar(out / 'pegatina.wav', pop_pegatina())
    guardar(out / 'hielo.wav', hielo())
    guardar(out / 'espolvoreo.wav', espolvoreo())
    guardar(out / 'latigo.wav', latigo())
