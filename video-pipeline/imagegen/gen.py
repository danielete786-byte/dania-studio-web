"""
IMÁGENES HIPERREALISTAS EN ULTRA HD para los vídeos (todo en local, CPU):
  1. RealVisXL V5 Lightning (SDXL fotorrealista) genera cada imagen a 768×1344 (~75 s por imagen).
  2. Real-ESRGAN x4 la escala y se recorta a 2160×3840 (UHD vertical) (~45 s).
  3. Depth Anything V2 Small saca su mapa de profundidad para el parallax 2.5D de <UhdPhoto> (remotion/src/photo.tsx).

Uso (desde video-pipeline/, mejor con ./img.sh):
  ~/.video-venv/bin/python imagegen/gen.py stories/<carpeta>/script.json remotion/public/img/<carpeta> [--names a,b] [--only gen|up]

Los prompts van en el script.json de la historia, clave "imagenes":
  "imagenes": {"nombre": "prompt en inglés", "otro": {"prompt": "...", "seed": 12, "neg": "extra negativo"}}
  - Describe un ESCENARIO u OBJETO del tema de la noticia (centro de datos, estadio, consola genérica, cohete…), con luz
    del color de acento. Sin personas reales ni caras, sin logotipos ni textos (la IA los inventa mal: los logos reales van
    aparte con BrandLogo / Logo3D). Si aun así sale texto inventado, bórralo con imagegen/detext.py.
Salida por nombre: <nombre>_base.png (original), <nombre>.jpg (2160×3840) y <nombre>_depth.png (profundidad, R = cerca).
"""
import os, sys, time, json, argparse, urllib.request
os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
import torch, torch.nn as nn, torch.nn.functional as F
import numpy as np
from PIL import Image, ImageFilter

torch.set_num_threads(max(1, os.cpu_count() or 4))
REPO = "SG161222/RealVisXL_V5.0_Lightning"
DEPTH_REPO = "depth-anything/Depth-Anything-V2-Small-hf"
ESRGAN_URL = "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth"
ESRGAN_PATH = os.path.expanduser("~/.cache/imagegen/RealESRGAN_x4plus.pth")
SDXL_FILES = ["model_index.json", "scheduler/*", "tokenizer/*", "tokenizer_2/*",
              "text_encoder/config.json", "text_encoder/model.fp16.safetensors",
              "text_encoder_2/config.json", "text_encoder_2/model.fp16.safetensors",
              "unet/config.json", "unet/diffusion_pytorch_model.fp16.safetensors",
              "vae/config.json", "vae/diffusion_pytorch_model.safetensors"]

STYLE = ", cinematic lighting, photorealistic, hyperrealistic, ultra detailed, 8k uhd, sharp focus, high dynamic range"
NEG = ("text, letters, words, numbers, watermark, logo, signature, caption, blurry, lowres, jpeg artifacts, noise, cartoon, illustration, "
       "painting, drawing, anime, 3d render, cgi, plastic, deformed, distorted, oversaturated, people, person, human, face, hands, "
       "android, robot face, head, mannequin, skull")


def download_models():
    """Descarga (una vez) los 3 modelos: ~7 GB. La llama setup.sh."""
    os.environ["HF_HUB_OFFLINE"] = "0"
    from huggingface_hub import snapshot_download
    print("SDXL:", snapshot_download(REPO, allow_patterns=SDXL_FILES), flush=True)
    print("profundidad:", snapshot_download(DEPTH_REPO), flush=True)
    print("Real-ESRGAN:", esrgan_weights(), flush=True)


def esrgan_weights():
    if not os.path.exists(ESRGAN_PATH):
        os.makedirs(os.path.dirname(ESRGAN_PATH), exist_ok=True)
        tmp = ESRGAN_PATH + ".part"
        urllib.request.urlretrieve(ESRGAN_URL, tmp)
        os.replace(tmp, ESRGAN_PATH)
    return ESRGAN_PATH


# ---------------- Real-ESRGAN (RRDBNet, x4plus) ----------------
class RDB(nn.Module):
    def __init__(s, nf=64, gc=32):
        super().__init__()
        s.conv1 = nn.Conv2d(nf, gc, 3, 1, 1); s.conv2 = nn.Conv2d(nf + gc, gc, 3, 1, 1); s.conv3 = nn.Conv2d(nf + 2 * gc, gc, 3, 1, 1)
        s.conv4 = nn.Conv2d(nf + 3 * gc, gc, 3, 1, 1); s.conv5 = nn.Conv2d(nf + 4 * gc, nf, 3, 1, 1); s.lrelu = nn.LeakyReLU(0.2, True)
    def forward(s, x):
        x1 = s.lrelu(s.conv1(x)); x2 = s.lrelu(s.conv2(torch.cat((x, x1), 1))); x3 = s.lrelu(s.conv3(torch.cat((x, x1, x2), 1)))
        x4 = s.lrelu(s.conv4(torch.cat((x, x1, x2, x3), 1))); x5 = s.conv5(torch.cat((x, x1, x2, x3, x4), 1))
        return x5 * 0.2 + x
class RRDB(nn.Module):
    def __init__(s, nf, gc=32):
        super().__init__(); s.rdb1 = RDB(nf, gc); s.rdb2 = RDB(nf, gc); s.rdb3 = RDB(nf, gc)
    def forward(s, x): return s.rdb3(s.rdb2(s.rdb1(x))) * 0.2 + x
class RRDBNet(nn.Module):
    def __init__(s, nf=64, nb=23, gc=32):
        super().__init__()
        s.conv_first = nn.Conv2d(3, nf, 3, 1, 1); s.body = nn.Sequential(*[RRDB(nf, gc) for _ in range(nb)]); s.conv_body = nn.Conv2d(nf, nf, 3, 1, 1)
        s.conv_up1 = nn.Conv2d(nf, nf, 3, 1, 1); s.conv_up2 = nn.Conv2d(nf, nf, 3, 1, 1); s.conv_hr = nn.Conv2d(nf, nf, 3, 1, 1)
        s.conv_last = nn.Conv2d(nf, 3, 3, 1, 1); s.lrelu = nn.LeakyReLU(0.2, True)
    def forward(s, x):
        feat = s.conv_first(x); feat = feat + s.conv_body(s.body(feat))
        feat = s.lrelu(s.conv_up1(F.interpolate(feat, scale_factor=2, mode="nearest")))
        feat = s.lrelu(s.conv_up2(F.interpolate(feat, scale_factor=2, mode="nearest")))
        return s.conv_last(s.lrelu(s.conv_hr(feat)))

def upscale4(img: Image.Image, tile=256, pad=12) -> Image.Image:
    net = RRDBNet(); sd = torch.load(esrgan_weights(), map_location="cpu", weights_only=True)["params_ema"]
    net.load_state_dict(sd); net.eval()
    x = torch.from_numpy(np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0).permute(2, 0, 1)[None]
    _, _, H, W = x.shape
    out = torch.zeros(1, 3, H * 4, W * 4)
    with torch.inference_mode(), torch.autocast("cpu", dtype=torch.bfloat16):
        for y0 in range(0, H, tile):
            for x0 in range(0, W, tile):
                y1, x1 = min(y0 + tile, H), min(x0 + tile, W)
                ya, xa, yb, xb = max(y0 - pad, 0), max(x0 - pad, 0), min(y1 + pad, H), min(x1 + pad, W)
                o = net(x[:, :, ya:yb, xa:xb]).float()
                out[:, :, y0 * 4:y1 * 4, x0 * 4:x1 * 4] = o[:, :, (y0 - ya) * 4:(y0 - ya) * 4 + (y1 - y0) * 4, (x0 - xa) * 4:(x0 - xa) * 4 + (x1 - x0) * 4]
    arr = (out[0].clamp(0, 1).permute(1, 2, 0).numpy() * 255.0).round().astype(np.uint8)
    return Image.fromarray(arr)

def to_uhd(big: Image.Image) -> Image.Image:
    """Recorte central a 9:16 y Lanczos a 2160x3840."""
    W, H = big.size; tw = round(H * 9 / 16)
    if tw <= W: big = big.crop(((W - tw) // 2, 0, (W - tw) // 2 + tw, H))
    else:
        th = round(W * 16 / 9); big = big.crop((0, (H - th) // 2, W, (H - th) // 2 + th))
    return big.resize((2160, 3840), Image.LANCZOS)


_DEPTH = None
def depth_map(img: Image.Image) -> Image.Image:
    global _DEPTH
    if _DEPTH is None:
        from transformers import pipeline
        _DEPTH = pipeline("depth-estimation", model=DEPTH_REPO, device="cpu")
    d = np.asarray(_DEPTH(img)["predicted_depth"].squeeze().float().numpy(), dtype=np.float32)
    d = (d - d.min()) / max(1e-6, d.max() - d.min())              # 1 = cerca
    dm = Image.fromarray((d * 255).astype(np.uint8)).resize((1080, 1920), Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))
    r = np.asarray(dm); g = np.full_like(r, 128); b = np.zeros_like(r)
    return Image.fromarray(np.stack([r, g, b], -1))                # R = profundidad, G = 0.5 (sin desplazamiento vertical)


def load_specs(path):
    raw = json.load(open(path, encoding="utf-8"))
    if "imagenes" in raw:          # los prompts van dentro del script.json de la historia
        raw = raw["imagenes"]
    specs = {}
    for name, v in raw.items():
        if name.startswith("_"):
            continue
        specs[name] = {"prompt": v} if isinstance(v, str) else dict(v)
    return specs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec", nargs="?", help="stories/<carpeta>/script.json (clave imagenes)")
    ap.add_argument("out", nargs="?", help="remotion/public/img/<carpeta>")
    ap.add_argument("--names", default="", help="solo estas (separadas por comas)")
    ap.add_argument("--steps", type=int, default=6)
    ap.add_argument("--cfg", type=float, default=1.8)
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--only", default="all", choices=["all", "gen", "up"])
    ap.add_argument("--download", action="store_true", help="solo descargar los modelos")
    a = ap.parse_args()
    if a.download:
        download_models(); return
    if not a.spec or not a.out:
        ap.error("faltan el script.json y la carpeta de salida")
    os.makedirs(a.out, exist_ok=True)
    specs = load_specs(a.spec)
    names = [n for n in (a.names.split(",") if a.names else specs.keys()) if n]
    for n in names:
        if n not in specs:
            sys.exit(f"{n} no está en {a.spec}")
    if a.only in ("all", "gen"):
        from diffusers import StableDiffusionXLPipeline, DPMSolverMultistepScheduler, AutoencoderKL
        t = time.time()
        vae = AutoencoderKL.from_pretrained(REPO, subfolder="vae", torch_dtype=torch.float32)
        pipe = StableDiffusionXLPipeline.from_pretrained(REPO, vae=vae, variant="fp16", torch_dtype=torch.bfloat16)
        pipe.vae.to(torch.float32)
        pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, algorithm_type="sde-dpmsolver++", use_karras_sigmas=True)
        pipe.set_progress_bar_config(disable=True)
        print(f"modelo cargado {time.time()-t:.0f}s", flush=True)
        for i, n in enumerate(names):
            t = time.time(); sp = specs[n]
            g = torch.Generator("cpu").manual_seed(int(sp.get("seed", a.seed + i * 101)))
            neg = NEG + (", " + sp["neg"] if sp.get("neg") else "")
            with torch.inference_mode():
                lat = pipe(sp["prompt"] + STYLE, negative_prompt=neg, width=768, height=1344, num_inference_steps=a.steps,
                           guidance_scale=a.cfg, generator=g, output_type="latent").images
                # la VAE va en fp32 (la de SDXL da NaN/bandas en 16 bits): se decodifica a mano con latentes fp32
                dec = pipe.vae.decode(lat.to(torch.float32) / pipe.vae.config.scaling_factor, return_dict=False)[0]
                img = pipe.image_processor.postprocess(dec, output_type="pil")[0]
            img.save(os.path.join(a.out, f"{n}_base.png"))
            print(f"{n}: generada {time.time()-t:.0f}s", flush=True)
        del pipe
    if a.only in ("all", "up"):
        for n in names:
            t = time.time(); base = Image.open(os.path.join(a.out, f"{n}_base.png"))
            to_uhd(upscale4(base)).save(os.path.join(a.out, f"{n}.jpg"), quality=93, subsampling=0)
            depth_map(base).save(os.path.join(a.out, f"{n}_depth.png"))
            print(f"{n}: UHD + profundidad {time.time()-t:.0f}s", flush=True)
    print("IMAGENES OK", flush=True)


if __name__ == "__main__":
    main()
