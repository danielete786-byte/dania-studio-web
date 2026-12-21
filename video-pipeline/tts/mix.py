"""Mezcla final: voz + música + efectos, con la música y los efectos apartándose cuando habla la voz.

Uso: ~/.video-venv/bin/python tts/mix.py remotion <entrada.mp4> <salida.mp4>      (lo llama render.sh)
     ~/.video-venv/bin/python tts/mix.py remotion --wav <salida.wav>               (solo el sonido, sin vídeo)

1. src/tools/cues.ts (esbuild + node) da la lista de efectos de <SfxCues/>, la curva de la música y MUSIC_GAIN.
2. Suma voice.wav, sfx/music.wav y cada efecto en su fotograma, igual que Remotion.
3. Mientras suena la voz, la banda del habla (350-5000 Hz) de los efectos baja hasta 11 dB y el resto 3 dB; la música, la
   mitad. Los golpes conservan su grave y las palabras se entienden.
4. Ganancia fija hasta -14 LUFS con limitador a -1,5 dBTP; la imagen se copia sin recodificar.
Imprime el margen de la voz sobre el resto (en la banda del habla) antes y después, y comprueba que la suma del paso 2 es la
misma que hizo Remotion (si en SfxCues hay un componente que cues.ts no sabe leer, avisa del segundo en que falta sonido).
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt

SR, FPS = 48000, 30
LUFS, TP = -14.0, -1.5
root = Path(sys.argv[1]).resolve()
tmp = Path(tempfile.mkdtemp(prefix="mix-"))


def run(*c, cwd=None):
    r = subprocess.run([str(x) for x in c], cwd=cwd, capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"ERROR en {c[0]}: {r.stderr[-800:]}")
    return r


run(root / "node_modules/.bin/esbuild", "src/tools/cues.ts", "--bundle", "--platform=node", "--format=cjs", "--jsx=automatic", "--log-level=error", f"--outfile={tmp/'cues.cjs'}", cwd=root)
plan = json.loads(run("node", tmp / "cues.cjs", cwd=root).stdout)
N = round(plan["frames"] / FPS * SR)
cache = {}


def load(name):
    if name not in cache:
        x, sr = sf.read(root / "public" / name, dtype="float32", always_2d=True)
        if sr != SR:
            t = np.arange(round(len(x) * SR / sr)) * sr / SR
            x = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], 1).astype("float32")
        cache[name] = np.repeat(x, 2, 1) if x.shape[1] == 1 else x[:, :2]
    return cache[name]


def place(out, x, at, gain=1.0):
    m = min(len(x), len(out) - at)
    if m > 0:
        out[at : at + m] += x[:m] * gain


voice, music, fx = (np.zeros((N, 2), "float32") for _ in range(3))
place(voice, load("voice.wav"), 0)
place(music, load("sfx/music.wav"), 0)
music *= (np.interp(np.arange(N) / SR * FPS, plan["music"]["xs"], plan["music"]["ys"]) * plan["gain"])[:, None].astype("float32")
for c in plan["cues"]:
    place(fx, load(f"sfx/{c['src']}.wav")[: round(c["dur"] / FPS * SR)], round(c["at"] / FPS * SR), c["volume"])

if sys.argv[2] != "--wav":  # ¿suena lo mismo que en Remotion?
    run("ffmpeg", "-v", "error", "-y", "-i", sys.argv[2], "-vn", "-ac", "2", "-ar", SR, "-c:a", "pcm_f32le", tmp / "remotion.wav")
    ref, mine = sf.read(tmp / "remotion.wav", dtype="float32", always_2d=True)[0], np.clip(voice + music + fx, -1, 1)
    n = min(len(ref), N)
    a, b = np.fft.rfft(ref[:n].mean(1), 2 * n), np.fft.rfft(mine[:n].mean(1), 2 * n)
    lag = int(np.argmax(np.fft.irfft(a * np.conj(b))))
    lag = lag - 2 * n if lag > n else lag
    ref = np.roll(ref[:n], -lag, axis=0)
    W = SR // 4
    e = lambda x: 20 * np.log10(np.sqrt(np.mean(x[: n // W * W].reshape(-1, W * 2) ** 2, axis=1)) + 1e-9)
    tot, res = e(ref), e(ref - mine[:n])
    bad = [f"{i / 4:.2f}s" for i in range(1, len(tot) - 1) if res[i] > -45 and res[i] > tot[i] - 8]
    print(f"IGUAL QUE REMOTION: desfase {lag / SR * 1000:+.1f} ms · diferencia {np.median(res - tot):.0f} dB", f"· AVISO, no coincide en: {', '.join(bad)}" if bad else "· OK")

SPEECH = butter(3, [350, 5000], btype="band", fs=SR, output="sos")
band = lambda x: sosfiltfilt(SPEECH, x, axis=0).astype("float32")
H = SR // 100  # ventanas de 10 ms
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x[: len(x) // H * H].reshape(-1, H * x.shape[1]) ** 2, axis=1)) + 1e-9)

# presencia de la voz (0-1): se adelanta 40 ms y suelta en unos 160 ms
v_db = rms(band(voice))
p = np.clip((v_db + 46) / 14, 0, 1)
p = np.maximum.reduce([np.roll(p, -k) for k in range(5)])
for i in range(1, len(p)):
    p[i] = max(p[i], p[i - 1] * np.exp(-1 / 16))
p = np.convolve(p, np.ones(3) / 3, mode="same")
P = np.interp(np.arange(N), np.arange(len(p)) * H + H / 2, p)[:, None].astype("float32")
duck = lambda x, b_db, r_db: (lambda b: b * 10 ** (-b_db * P / 20) + (x - b) * 10 ** (-r_db * P / 20))(band(x))
fx2, music2 = duck(fx, 11, 3), duck(music, 4, 1.5)


def margin(rest):
    r_db = rms(band(rest))
    out = []
    for w in json.loads((root / "src/data/timeline.json").read_text())["words"]:
        k = slice(int(w["startMs"] / 10), int(w["endMs"] / 10))
        ok = v_db[k] > -38
        if ok.sum() >= 5:
            out.append((float(np.mean((v_db[k] - r_db[k])[ok])), w["text"]))
    out.sort()
    low = [f"{t} {d:.0f}" for d, t in out if d < 4]
    return f"mediana {np.median([d for d, _ in out]):.1f} dB · {len(low)} de {len(out)} palabras por debajo de 4 dB{': ' + ', '.join(low[:8]) if low else ''}"


print("VOZ SOBRE EL RESTO · antes:  ", margin(music + fx))
print("VOZ SOBRE EL RESTO · después:", margin(music2 + fx2))
mix = voice + music2 + fx2


def loudness(path):
    e = run("ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-").stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])


raw, wav = tmp / "raw.wav", tmp / "mix.wav"
sf.write(raw, mix, SR, subtype="FLOAT")
gain = LUFS - loudness(raw)[0]
for _ in range(3):  # el limitador resta algo de sonoridad: se compensa
    run("ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"volume={gain:.2f}dB,aresample=192000,alimiter=limit={10 ** ((TP - 0.2) / 20):.4f}:attack=3:release=60:level=false,aresample={SR}", "-c:a", "pcm_s24le", wav)
    lufs, peak = loudness(wav)
    if abs(LUFS - lufs) < 0.15:
        break
    gain += LUFS - lufs
print(f"SONORIDAD {lufs:.1f} LUFS · pico {peak:.1f} dBTP · ganancia {gain:+.1f} dB")
if sys.argv[2] == "--wav":
    run("cp", wav, sys.argv[3])
else:
    run("ffmpeg", "-v", "error", "-y", "-i", sys.argv[2], "-i", wav, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", SR, "-movflags", "+faststart", sys.argv[3])
run("rm", "-rf", tmp)
