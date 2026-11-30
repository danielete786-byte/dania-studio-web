#!/usr/bin/env python3
"""Genera la locución del anuncio con Chatterbox multilingüe (Resemble AI, licencia MIT), en español y con energía.

El timbre sale de una voz sintética de Kokoro (em_alex, Apache-2.0), no de una persona real: clonar la voz de alguien
para un anuncio sin su permiso no es aceptable. Frase a frase (el modelo rinde mejor así), recorte de silencios,
pausas naturales y un procesado suave de locución.

Requisitos: pip install chatterbox-tts kokoro-onnx soundfile · modelo de Kokoro en origen/tts (ver README).
Uso: HF_HUB_DISABLE_XET=1 python3 scripts/voz_chatterbox.py public/audio/voz-cb.wav
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
import torchaudio as ta

salida = sys.argv[1] if len(sys.argv) > 1 else 'public/audio/voz-cb.wav'
tts = Path('origen/tts')
FRASES = [('¿Chocolate o café? ¿Y por qué no los dos?', 0.32), ('Te presento Doble Fondo.', 0.36),
          ('Abajo, chocolate al setenta por ciento. Arriba, un espresso doble. Y encima, nata montada con cacao.', 0.3),
          ('¡Frío, cremoso e intenso!', 0.3), ('Doble Fondo, por solo cuatro cincuenta. ¡Pídelo bien frío!', 0)]

# 1. Referencia de timbre: 9 s de Kokoro em_alex
ref = tts / 'ref-alex.wav'
if not ref.exists():
    from kokoro_onnx import Kokoro
    np.savez(tts / 'voces-es.npz', **{n: np.fromfile(tts / f'{n}.bin', dtype=np.float32).reshape(-1, 1, 256) for n in ['em_alex']})
    audio, sr = Kokoro(str(tts / 'model.onnx'), str(tts / 'voces-es.npz')).create(' '.join(f for f, _ in FRASES), voice='em_alex', speed=1.08, lang='es')
    sf.write(ref, audio[: int(9 * sr)], sr)

# 2. Chatterbox frase a frase (exaggeration alta = más animado; cfg bajo = ritmo más natural)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
modelo = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
torch.manual_seed(7)
partes = []
for i, (frase, pausa) in enumerate(FRASES):
    wav = modelo.generate(frase, language_id='es', audio_prompt_path=str(ref), exaggeration=0.7, cfg_weight=0.35, temperature=0.8)
    x = wav.squeeze(0).numpy(); sr = modelo.sr
    # 3. Recorte de silencios (el modelo a veces deja cola) con fundidos de 10 ms
    hop = int(0.01 * sr)
    env = np.array([np.sqrt((x[k:k + hop] ** 2).mean()) for k in range(0, len(x) - hop, hop)])
    voz = np.where(env > max(0.008, env.max() * 0.04))[0]
    t = x[max(0, voz[0] * hop - int(0.03 * sr)): min(len(x), (voz[-1] + 1) * hop + int(0.12 * sr))].copy()
    n = int(0.01 * sr); t[:n] *= np.linspace(0, 1, n); t[-n:] *= np.linspace(1, 0, n)
    partes += [t, np.zeros(int(pausa * sr))]
    print(f'frase {i}: {len(t) / sr:.2f} s')
cruda = tts / 'voz-chatterbox.wav'
sf.write(cruda, np.concatenate(partes), sr)

# 4. Procesado suave de locución: limpieza de graves, de-esser, un poco de presencia y compresión ligera
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(cruda), '-af',
                'highpass=f=75,deesser=i=0.35,equalizer=f=4200:t=q:w=1.4:g=1.5,'
                'acompressor=threshold=-21dB:ratio=2.5:attack=8:release=140:makeup=3,aresample=48000:resampler=soxr', salida], check=True)
print('→', salida)
