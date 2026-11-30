#!/usr/bin/env python3
"""Mezcla de audio del anuncio: voz + música con «ducking» (baja sola cuando habla la voz) + efectos de Mixkit,
y master a -14 LUFS / -1 dBTP. Los instantes de los efectos salen de los tiempos de cada palabra (src/real/voz.json),
con las mismas reglas que los cortes del vídeo (src/real/Real.tsx).

Uso (desde demos/batido-doble-fondo):
    python3 scripts/mezcla.py public/audio/voz-cb.wav origen/mixkit-audio public/audio/mezcla-anuncio.wav
"""
import json
import re
import subprocess
import sys
from pathlib import Path

voz, carpeta, salida = sys.argv[1], Path(sys.argv[2]), sys.argv[3]
P = json.load(open('src/real/voz.json'))
FPS = 30
fr = lambda ms: round(ms / 1000 * FPS)
s = lambda i, campo='startMs': P[i][campo] / 1000
DUR = (fr(P[41]['endMs']) + 27) / FPS                       # = DURACION_REAL / 30 en Real.tsx

# Música: «Cherry on Top» (Mixkit, ID 983, Mixkit Stock Music Free License)
MUSICA = carpeta / '983.mp3'
# Efectos (Mixkit Sound Effects Free License): archivo, segundo, ganancia dB
SFX = [
    ('sfx-1492.wav', (fr(P[9]['startMs']) - 20) / FPS - 0.05, -9),   # cortina de chocolate: whoosh cinematográfico
    ('sfx-1490.wav', s(13) - 0.12, -13),                             # entra la ficha de capas
    ('sfx-138.wav', s(19), -20),                                     # vertido bajo «Arriba, un espresso doble»
    ('sfx-2834.wav', s(29), -8),                                     # hielo en el vaso: «¡Frío!»
    ('sfx-1490.wav', s(33) - 0.12, -13),                             # packshot
    ('sfx-3005.wav', s(37), -6),                                     # «pop» de la pegatina con el precio
    ('sfx-1490.wav', s(39) - 0.12, -14),                             # cierre
    ('sfx-3207.wav', s(41, 'endMs') + 0.1, -9),                      # sorbo final
]


def lufs(f, filtros=''):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f), '-af', (filtros + ',' if filtros else '') + 'ebur128', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', out)[-1])


def pico(f):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f), '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'max_volume: (-?[\d.]+) dB', out)[-1])


estereo = 'aresample=48000:resampler=soxr,aformat=sample_fmts=fltp:channel_layouts=stereo'
g_voz = -16 - lufs(voz)
g_mus = -18 - lufs(MUSICA, f'atrim=0:{DUR}')     # con ducking: la voz queda ~14 dB por encima
entradas = ['-i', voz, '-i', str(MUSICA)]
grafo = [
    f'[0:a]{estereo},volume={g_voz:.2f}dB,apad=whole_dur={DUR},asplit=2[voz][clave]',
    f'[1:a]atrim=0:{DUR},asetpts=PTS-STARTPTS,{estereo},volume={g_mus:.2f}dB,afade=t=out:st={DUR - 1.8:.2f}:d=1.8[mus]',
    # Ducking: la voz «aprieta» la música ~6 dB mientras suena y la suelta despacio en las pausas
    '[mus][clave]sidechaincompress=threshold=0.015:ratio=6:attack=25:release=450:makeup=1[musd]',
]
etiquetas = ['[voz]', '[musd]']
for k, (archivo, t, db) in enumerate(SFX):
    f = carpeta / archivo
    g = db - pico(f)                                                 # cada efecto a su nivel relativo a 0 dBFS de pico
    entradas += ['-i', str(f)]
    ms = max(0, round(t * 1000))
    grafo.append(f'[{k + 2}:a]{estereo},volume={g:.2f}dB,adelay={ms}|{ms}[e{k}]')
    etiquetas.append(f'[e{k}]')
grafo.append(f'{"".join(etiquetas)}amix=inputs={len(etiquetas)}:normalize=0:duration=first,atrim=0:{DUR}[pre]')
premezcla = Path(salida).with_name('premezcla-anuncio.wav')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *entradas, '-filter_complex', ';'.join(grafo), '-map', '[pre]',
                '-c:a', 'pcm_s24le', str(premezcla)], check=True)

# Master en dos pasadas: medir y aplicar de forma lineal (sin bombeo)
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(premezcla), '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'],
                   capture_output=True, text=True).stderr
d = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
ln = (f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}"
      f":measured_thresh={d['input_thresh']}:offset={d['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(premezcla), '-af', ln + ',aresample=48000', '-c:a', 'pcm_s16le', salida], check=True)
print(f'duración {DUR:.2f} s · voz {g_voz:+.1f} dB · música {g_mus:+.1f} dB · {len(SFX)} efectos')
print(f'master: {lufs(salida):.1f} LUFS · pico {pico(salida):.1f} dBFS → {salida}')
