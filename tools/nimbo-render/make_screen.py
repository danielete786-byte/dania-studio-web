# Generates the "digital twin" dashboard texture shown on the office video wall.
import math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
W, H = 4096, 1024
out = sys.argv[1]
random.seed(7)
# background gradient
y = np.linspace(0, 1, H)[:, None]; x = np.linspace(0, 1, W)[None, :]
bg = np.zeros((H, W, 3), np.float32)
bg[..., 0] = 0.012 + 0.03 * (1 - y) + 0.02 * np.exp(-((x - 0.5) ** 2) / 0.02)
bg[..., 1] = 0.03 + 0.05 * (1 - y) + 0.03 * np.exp(-((x - 0.5) ** 2) / 0.02)
bg[..., 2] = 0.09 + 0.16 * (1 - y) + 0.08 * np.exp(-((x - 0.5) ** 2) / 0.02)
base = Image.fromarray((np.clip(bg, 0, 1) * 255).astype(np.uint8))
lines = Image.new("RGB", (W, H), (0, 0, 0)); d = ImageDraw.Draw(lines)
# faint grid
for gx in range(0, W, 64): d.line([(gx, 0), (gx, H)], fill=(10, 26, 52), width=1)
for gy in range(0, H, 64): d.line([(0, gy), (W, gy)], fill=(10, 26, 52), width=1)
# twisting tower wireframe (center)
cx, base_y, top_y = W // 2, 930, 70
F, M = 60, 36
def proj(t, th):
    R = 150 * (1 - 0.45 * t ** 1.3); tw = math.radians(180) * t
    r = R * (1 + 0.1 * math.cos(3 * th)); a = th + tw
    X = r * math.cos(a); Z = r * math.sin(a)
    return (cx + X, base_y - t * (base_y - top_y) + Z * 0.22)
for i in range(F + 1):
    t = i / F; pts = [proj(t, 2 * math.pi * j / M) for j in range(M + 1)]
    c = (40, 200, 255) if i % 10 else (255, 200, 110)
    d.line(pts, fill=c, width=2 if i % 10 else 3)
for j in range(0, M, 2):
    pts = [proj(i / F, 2 * math.pi * j / M) for i in range(F + 1)]
    d.line(pts, fill=(30, 140, 220), width=1)
for k in range(3):  # LED helices
    pts = [proj(i / (F * 2), 2 * math.pi * k / 3) for i in range(F * 2 + 1)]
    d.line(pts, fill=(150, 255, 255), width=5)
# halo ring at the crown
for w_, c in ((7, (255, 190, 90)),):
    d.ellipse([cx - 120, top_y - 18, cx + 120, top_y + 28], outline=c, width=w_)
# left: ring gauges
for gi, (gx, gy, rr, frac, col) in enumerate([(520, 330, 190, 0.78, (255, 170, 70)), (520, 330, 140, 0.56, (255, 70, 150)),
                                              (520, 330, 92, 0.91, (60, 230, 255)), (1050, 640, 150, 0.64, (60, 230, 255)),
                                              (1050, 640, 105, 0.42, (255, 170, 70))]):
    d.arc([gx - rr, gy - rr, gx + rr, gy + rr], 0, 360, fill=(20, 40, 70), width=14)
    d.arc([gx - rr, gy - rr, gx + rr, gy + rr], -90, -90 + 360 * frac, fill=col, width=14)
# left: bars
for bi in range(18):
    hgt = random.randint(60, 260); bx = 180 + bi * 34
    d.rectangle([bx, 900 - hgt, bx + 18, 900], fill=(30, 120, 200) if bi % 4 else (255, 160, 70))
# right: line charts with area
def chart(x0, y0, w, h, col, seed, fillc):
    rnd = random.Random(seed); pts = []; v = 0.5
    for i in range(121):
        v += rnd.uniform(-0.06, 0.06); v = min(0.95, max(0.08, v))
        pts.append((x0 + w * i / 120, y0 + h * (1 - v)))
    d.polygon(pts + [(x0 + w, y0 + h), (x0, y0 + h)], fill=fillc)
    d.line(pts, fill=col, width=4)
chart(2650, 120, 1250, 300, (60, 230, 255), 1, (3, 16, 30))
chart(2650, 520, 1250, 300, (255, 120, 170), 2, (26, 8, 24))
chart(2650, 520, 1250, 300, (255, 180, 80), 3, (0, 0, 0))
for k in range(9):
    d.line([(2650, 120 + k * 37.5), (3900, 120 + k * 37.5)], fill=(14, 34, 60), width=1)
# scattered "data" dots
for k in range(260):
    px, py = random.randint(1500, 2550), random.randint(80, 950)
    if abs(px - cx) < 260: continue
    r = random.choice([2, 3, 4]); c = random.choice([(60, 230, 255), (255, 180, 80), (120, 140, 255)])
    d.ellipse([px - r, py - r, px + r, py + r], fill=c)
glow = lines.filter(ImageFilter.GaussianBlur(10))
glow2 = lines.filter(ImageFilter.GaussianBlur(28))
img = ImageChops.add(base, lines)
img = ImageChops.add(img, glow); img = ImageChops.add(img, glow2)
img.save(out)
print("saved", out)
