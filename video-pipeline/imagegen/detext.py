"""Borra un texto o logo inventado por la IA en una imagen generada (inpainting de OpenCV sobre los trazos
oscuros o claros dentro de una caja).
Uso: python detext.py <img> <x0> <y0> <x1> <y1> [dark|light] [umbral] [preview.png]
"""
import sys
import cv2
import numpy as np

path, x0, y0, x1, y1 = sys.argv[1], *map(int, sys.argv[2:6])
mode = sys.argv[6] if len(sys.argv) > 6 else "dark"
thr = int(sys.argv[7]) if len(sys.argv) > 7 else 0
prev = sys.argv[8] if len(sys.argv) > 8 else None

img = cv2.imread(path)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
box = gray[y0:y1, x0:x1].astype(np.float32)
# umbral relativo al fondo de la caja (mediana) si no se da uno
med = float(np.median(box))
if not thr:
    thr = int(med - 45) if mode == "dark" else int(med + 45)
sel = box < thr if mode == "dark" else box > thr
mask = np.zeros(gray.shape, np.uint8)
mask[y0:y1, x0:x1][sel] = 255
mask = cv2.dilate(mask, np.ones((3, 3), np.uint8), iterations=2)
out = cv2.inpaint(img, mask, 6, cv2.INPAINT_NS)
cv2.imwrite(path, out)
print(f"mediana {med:.0f} umbral {thr} píxeles {int((mask > 0).sum())}")
if prev:
    cx0, cy0, cx1, cy1 = max(0, x0 - 80), max(0, y0 - 50), x1 + 80, y1 + 50
    crop = np.concatenate([img[cy0:cy1, cx0:cx1], out[cy0:cy1, cx0:cx1]], axis=0)
    cv2.imwrite(prev, cv2.resize(crop, None, fx=4, fy=4, interpolation=cv2.INTER_NEAREST))
