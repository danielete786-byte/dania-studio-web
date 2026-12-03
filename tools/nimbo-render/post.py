# Re-grade an EXR from exterior.py: bloom in linear light, then a view transform.
import sys, os, argparse
import bpy
import numpy as np
ap = argparse.ArgumentParser()
ap.add_argument('exr'); ap.add_argument('out')
ap.add_argument('--view', default='AgX'); ap.add_argument('--look', default='AgX - Punchy')
ap.add_argument('--exposure', type=float, default=0.0); ap.add_argument('--gamma', type=float, default=1.0)
ap.add_argument('--bloom', type=float, default=0.05); ap.add_argument('--threshold', type=float, default=0.9)
ap.add_argument('--sat', type=float, default=1.0)
A = ap.parse_args()
s = bpy.context.scene
# ---------------------------------------------------------------------------- post: bloom in linear light, then AgX
def blur_axis(a, axis, k=(1, 4, 6, 4, 1)):
    k = np.array(k, np.float32); k /= k.sum(); r = len(k) // 2
    pad = [(0, 0)] * a.ndim; pad[axis] = (r, r)
    ap_ = np.pad(a, pad, mode='edge'); out = np.zeros_like(a)
    for i, w in enumerate(k):
        sl = [slice(None)] * a.ndim; sl[axis] = slice(i, i + a.shape[axis]); out += w * ap_[tuple(sl)]
    return out

def blur(a, passes=2):
    for _ in range(passes): a = blur_axis(blur_axis(a, 0), 1)
    return a

def down2(a):
    h, w = a.shape[0] // 2 * 2, a.shape[1] // 2 * 2; a = a[:h, :w]
    return 0.25 * (a[0::2, 0::2] + a[1::2, 0::2] + a[0::2, 1::2] + a[1::2, 1::2])

def resize(a, H, W):
    h, w = a.shape[:2]
    ys = np.clip((np.arange(H) + 0.5) * h / H - 0.5, 0, h - 1); xs = np.clip((np.arange(W) + 0.5) * w / W - 0.5, 0, w - 1)
    y0 = np.floor(ys).astype(int); x0 = np.floor(xs).astype(int); y1 = np.minimum(y0 + 1, h - 1); x1 = np.minimum(x0 + 1, w - 1)
    wy = (ys - y0)[:, None, None].astype(np.float32); wx = (xs - x0)[None, :, None].astype(np.float32)
    top = a[y0][:, x0] * (1 - wx) + a[y0][:, x1] * wx
    bot = a[y1][:, x0] * (1 - wx) + a[y1][:, x1] * wx
    return top * (1 - wy) + bot * wy


img = bpy.data.images.load(os.path.abspath(A.exr)); W, H = img.size
px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)
rgb = px[..., :3].copy()
if A.sat != 1.0:
    lum = (rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    rgb = np.maximum(lum + (rgb - lum) * A.sat, 0)
if A.bloom > 0:
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    k = np.clip((lum - A.threshold) / np.maximum(lum, 1e-4), 0, 1)[..., None]
    lvl = rgb * k; acc = np.zeros_like(rgb); weights = [0.6, 0.8, 1.0, 1.0, 0.9, 0.8, 0.7]
    for wgt in weights:
        lvl = blur(down2(lvl), 1); acc += resize(lvl, H, W) * wgt
    rgb = rgb + acc * (A.bloom / sum(weights)) * 6.0
px[..., :3] = rgb; px[..., 3] = 1.0
post = bpy.data.images.new('post', W, H, alpha=False, float_buffer=True); post.pixels.foreach_set(px.ravel())
s.view_settings.view_transform = A.view
if A.view == 'AgX': s.view_settings.look = A.look
else: s.view_settings.look = 'None'
s.view_settings.exposure = A.exposure; s.view_settings.gamma = A.gamma
f = s.render.image_settings; f.file_format = 'PNG'; f.color_depth = '16'; f.color_mode = 'RGB'
post.save_render(os.path.abspath(A.out), scene=s)
print('POST_DONE', A.out)
