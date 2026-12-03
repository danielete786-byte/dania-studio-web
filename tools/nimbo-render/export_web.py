# Turns the Cycles renders in <out> into the files the NIMBO page loads from <img>.
#   python3 export_web.py tools/nimbo-render/out public/nimbo/img
import os, sys
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)


def rgb(name):
    return Image.open(os.path.join(src, name)).convert('RGB')


def save(im, name, **kw):
    path = os.path.join(dst, name)
    im.save(path, **kw)
    print(f'{name:22s} {im.size[0]}x{im.size[1]}  {os.path.getsize(path) // 1024} KB')


def width(im, w):
    return im if im.size[0] == w else im.resize((w, round(w * im.size[1] / im.size[0])), Image.LANCZOS)


# office panorama: 2K loads first, then 4K (phones) or 8K (large screens)
if os.path.exists(os.path.join(src, 'interior_8k.png')):
    pano = rgb('interior_8k.png')
    for w, q in ((8192, 92), (4096, 90), (2048, 85)):
        save(width(pano, w), f'interior-{w // 1024}k.webp', quality=q, method=6)
    save(Image.open(os.path.join(src, 'interior_depth.png')).convert('L'), 'interior-depth.png', optimize=True)

# project gallery, 3200 x 1800
for name in ('prisma', 'aguja', 'anillos', 'gemelas'):
    if os.path.exists(os.path.join(src, f'{name}.png')):
        save(rgb(f'{name}.png'), f'{name}.webp', quality=92, method=6)

# Torre Hélice: poster for browsers without WebGL, and the social preview card
if os.path.exists(os.path.join(src, 'helice.png')):
    hero = rgb('helice.png')
    save(width(hero, 2400), 'hero-poster.webp', quality=90, method=6)
    card = width(hero, 1200)   # 1200 x 675: keep the spire, trim the street level
    save(card.crop((0, 0, 1200, 630)), 'og.jpg', quality=88, optimize=True, progressive=True)
