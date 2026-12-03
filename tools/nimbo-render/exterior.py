# NIMBO · exterior renders: the four portfolio towers and the Torre Hélice poster.
# Usage: python exterior.py --scene prisma|aguja|anillos|gemelas|helice --w 3200 --h 1800 --samples 48 --out x.png
import sys, os, math, random, time, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from mathutils import Vector, Euler, Matrix, noise
from common import *

ap = argparse.ArgumentParser()
ap.add_argument('--scene', default='helice')
ap.add_argument('--w', type=int, default=960); ap.add_argument('--h', type=int, default=540)
ap.add_argument('--samples', type=int, default=16)
ap.add_argument('--out', default='ext.png')
ap.add_argument('--bloom', type=float, default=1.0)
A = ap.parse_args()

s = reset(A.samples, (A.w, A.h), look='AgX - Punchy', exposure=0.0)
s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.look = 'None'
s.cycles.adaptive_threshold = 0.025
s.cycles.max_bounces = 6; s.cycles.diffuse_bounces = 2; s.cycles.glossy_bounces = 3; s.cycles.transmission_bounces = 4
s.cycles.light_sampling_threshold = 0.01
random.seed(7)

# ============================================================================ helpers
def lin(hexs):
    h = hexs.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

def sky(stops, sun_dir=None, sun_col=(1, 0.6, 0.35), glow=1.0, core=0.0, stars=0.0, strength=1.0):
    w = gradient_world(stops, stars=stars, strength=strength)
    if sun_dir is None: return w
    n = w.node_tree.nodes; l = w.node_tree.links
    bg = n['Background']; src = bg.inputs['Color'].links[0].from_socket
    tc = [x for x in n if x.type == 'TEX_COORD'][0]
    nm = n.new('ShaderNodeVectorMath'); nm.operation = 'NORMALIZE'; l.new(tc.outputs['Generated'], nm.inputs[0])
    dp = n.new('ShaderNodeVectorMath'); dp.operation = 'DOT_PRODUCT'; l.new(nm.outputs[0], dp.inputs[0])
    dp.inputs[1].default_value = Vector(sun_dir).normalized()
    cl = n.new('ShaderNodeMath'); cl.operation = 'MAXIMUM'; l.new(dp.outputs['Value'], cl.inputs[0]); cl.inputs[1].default_value = 0.0
    def lobe(power, k):
        pw = n.new('ShaderNodeMath'); pw.operation = 'POWER'; l.new(cl.outputs[0], pw.inputs[0]); pw.inputs[1].default_value = power
        mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; l.new(pw.outputs[0], mu.inputs[0]); mu.inputs[1].default_value = k
        return mu
    a = lobe(6.0, 0.55 * glow); b = lobe(60.0, 1.2 * glow); c = lobe(30000.0, core)
    s1 = n.new('ShaderNodeMath'); s1.operation = 'ADD'; l.new(a.outputs[0], s1.inputs[0]); l.new(b.outputs[0], s1.inputs[1])
    s2 = n.new('ShaderNodeMath'); s2.operation = 'ADD'; l.new(s1.outputs[0], s2.inputs[0]); l.new(c.outputs[0], s2.inputs[1])
    # only above (or just below) the horizon
    sep = n.new('ShaderNodeSeparateXYZ'); l.new(nm.outputs[0], sep.inputs[0])
    hz = n.new('ShaderNodeMapRange'); l.new(sep.outputs['Z'], hz.inputs['Value'])
    hz.inputs['From Min'].default_value = -0.03; hz.inputs['From Max'].default_value = 0.01
    s3 = n.new('ShaderNodeMath'); s3.operation = 'MULTIPLY'; l.new(s2.outputs[0], s3.inputs[0]); l.new(hz.outputs[0], s3.inputs[1])
    mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'ADD'
    l.new(s3.outputs[0], mix.inputs['Factor']); l.new(src, mix.inputs['A']); mix.inputs['B'].default_value = (*sun_col, 1)
    l.new(mix.outputs['Result'], bg.inputs['Color'])
    return w

def sun_lamp(direction, color, energy, angle_deg=1.0):
    ld = bpy.data.lights.new('sun', 'SUN'); ld.energy = energy; ld.color = color; ld.angle = math.radians(angle_deg)
    ob = bpy.data.objects.new('sun', ld); link(ob)
    ob.rotation_euler = Vector(direction).normalized().to_track_quat('Z', 'Y').to_euler()
    return ob

def camera(loc, target, lens=35, shift_x=0.0, shift_y=0.0, tilt=0.0):
    cd = bpy.data.cameras.new('cam'); cd.lens = lens; cd.sensor_width = 36; cd.sensor_fit = 'HORIZONTAL'
    cd.clip_start = 0.5; cd.clip_end = 200000; cd.shift_x = shift_x; cd.shift_y = shift_y
    ob = bpy.data.objects.new('cam', cd); link(ob); s.camera = ob
    ob.location = Vector(loc)
    # keep verticals vertical: yaw toward the target, pitch only by the requested tilt
    d = Vector(target) - Vector(loc)
    yaw = math.atan2(d.y, d.x) - math.pi / 2
    ob.rotation_euler = Euler((math.pi / 2 + math.radians(tilt), 0, yaw), 'XYZ')
    return ob

def mat_nodes(name):
    m = bpy.data.materials.new(name); n, l = nodes(m)
    return m, n, l, n['Principled BSDF']

def math_node(n, l, op, a, b=None, val=None):
    m = n.new('ShaderNodeMath'); m.operation = op
    (l.new(a, m.inputs[0]) if not isinstance(a, (int, float)) else m.inputs[0].__setattr__('default_value', a))
    if b is not None:
        (l.new(b, m.inputs[1]) if not isinstance(b, (int, float)) else m.inputs[1].__setattr__('default_value', b))
    return m.outputs[0]

def window_glass(name, lit=0.6, strength=3.0, warm=(1.0, 0.62, 0.32), cool=(0.62, 0.78, 1.0), glass=(0.015, 0.02, 0.03),
                 rough=0.04, band=0.16, mull=0.07, seed=1.0, film=None, spec=0.5, cool_share=0.3, spandrel=(0.03, 0.03, 0.035),
                 fin=None, metal_glass=0.0):
    """Curtain wall on a mesh whose UV map is (bay index, floor index): reflective glass, lit offices, spandrels."""
    m, n, l, p = mat_nodes(name)
    p.inputs['Base Color'].default_value = (*glass, 1); p.inputs['Roughness'].default_value = rough
    p.inputs['Specular IOR Level'].default_value = spec; p.inputs['IOR'].default_value = 1.52
    uv = n.new('ShaderNodeUVMap'); sep = n.new('ShaderNodeSeparateXYZ'); l.new(uv.outputs['UV'], sep.inputs[0])
    fu = math_node(n, l, 'FLOOR', sep.outputs['X']); fv = math_node(n, l, 'FLOOR', sep.outputs['Y'])
    xu = math_node(n, l, 'FRACT', sep.outputs['X']); xv = math_node(n, l, 'FRACT', sep.outputs['Y'])
    # rooms span 3 bays
    ru = math_node(n, l, 'FLOOR', math_node(n, l, 'DIVIDE', sep.outputs['X'], 3.0))
    comb = n.new('ShaderNodeCombineXYZ'); l.new(ru, comb.inputs[0]); l.new(fv, comb.inputs[1]); comb.inputs[2].default_value = seed
    wn = n.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '3D'; l.new(comb.outputs[0], wn.inputs['Vector'])
    on = math_node(n, l, 'GREATER_THAN', wn.outputs['Value'], 1.0 - lit)
    comb2 = n.new('ShaderNodeCombineXYZ'); l.new(fu, comb2.inputs[0]); l.new(fv, comb2.inputs[1]); comb2.inputs[2].default_value = seed + 7.3
    wn2 = n.new('ShaderNodeTexWhiteNoise'); wn2.noise_dimensions = '3D'; l.new(comb2.outputs[0], wn2.inputs['Vector'])
    # window aperture
    def band_(src, lo, hi):
        return math_node(n, l, 'MULTIPLY', math_node(n, l, 'GREATER_THAN', src, lo), math_node(n, l, 'LESS_THAN', src, hi))
    win = math_node(n, l, 'MULTIPLY', band_(xu, mull, 1 - mull), band_(xv, band, 0.97))
    # blinds: some bays dimmer
    bl = math_node(n, l, 'MULTIPLY_ADD', math_node(n, l, 'GREATER_THAN', wn2.outputs['Value'], 0.8), -0.6, 1.0)
    # vertical light falloff inside the window (ceiling panels brighter)
    grad = math_node(n, l, 'MULTIPLY_ADD', xv, 0.9, 0.35)
    st = math_node(n, l, 'MULTIPLY', math_node(n, l, 'MULTIPLY', on, win), math_node(n, l, 'MULTIPLY', bl, grad))
    var = math_node(n, l, 'MULTIPLY_ADD', wn.outputs['Value'], strength * 0.8, strength * 0.4)
    emis = math_node(n, l, 'MULTIPLY', st, var)
    cm = n.new('ShaderNodeMix'); cm.data_type = 'RGBA'
    l.new(math_node(n, l, 'GREATER_THAN', wn.outputs['Color'], 1.0 - cool_share) if False else math_node(n, l, 'GREATER_THAN', math_node(n, l, 'FRACT', math_node(n, l, 'MULTIPLY', wn.outputs['Value'], 7.31)), 1.0 - cool_share), cm.inputs['Factor'])
    cm.inputs['A'].default_value = (*warm, 1); cm.inputs['B'].default_value = (*cool, 1)
    l.new(cm.outputs['Result'], p.inputs['Emission Color']); l.new(emis, p.inputs['Emission Strength'])
    # spandrels and mullions: darker metal, rougher
    frame = math_node(n, l, 'SUBTRACT', 1.0, win)
    bc = n.new('ShaderNodeMix'); bc.data_type = 'RGBA'; l.new(frame, bc.inputs['Factor'])
    bc.inputs['A'].default_value = (*glass, 1); bc.inputs['B'].default_value = (*spandrel, 1)
    l.new(bc.outputs['Result'], p.inputs['Base Color'])
    rr = n.new('ShaderNodeMapRange'); l.new(frame, rr.inputs['Value']); rr.inputs['To Min'].default_value = rough; rr.inputs['To Max'].default_value = 0.35
    l.new(rr.outputs[0], p.inputs['Roughness'])
    mt = n.new('ShaderNodeMapRange'); l.new(frame, mt.inputs['Value']); mt.inputs['To Min'].default_value = metal_glass; mt.inputs['To Max'].default_value = 0.8
    l.new(mt.outputs[0], p.inputs['Metallic'])
    if fin == 'dichroic':
        geo = n.new('ShaderNodeNewGeometry')
        vm = n.new('ShaderNodeVectorMath'); vm.operation = 'SNAP'; l.new(geo.outputs['Normal'], vm.inputs[0]); vm.inputs[1].default_value = (0.05, 0.05, 0.05)
        wf = n.new('ShaderNodeTexWhiteNoise'); wf.noise_dimensions = '3D'; l.new(vm.outputs[0], wf.inputs['Vector'])
        lw = n.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.45
        shiftv = math_node(n, l, 'FRACT', math_node(n, l, 'ADD', math_node(n, l, 'MULTIPLY', wf.outputs['Value'], 0.6), math_node(n, l, 'MULTIPLY', lw.outputs['Facing'], 0.5)))
        ramp = n.new('ShaderNodeValToRGB'); l.new(shiftv, ramp.inputs[0]); cr = ramp.color_ramp; cr.interpolation = 'B_SPLINE'
        pal = [(0.0, (0.95, 0.5, 0.68)), (0.3, (0.78, 0.55, 0.95)), (0.55, (0.35, 0.82, 0.9)), (0.8, (0.55, 0.9, 0.85)), (1.0, (0.95, 0.5, 0.68))]
        cr.elements[0].position = pal[0][0]; cr.elements[0].color = (*pal[0][1], 1)
        cr.elements[1].position = pal[-1][0]; cr.elements[1].color = (*pal[-1][1], 1)
        for pos_, col_ in pal[1:-1]:
            e_ = cr.elements.new(pos_); e_.color = (*col_, 1)
        bc2 = n.new('ShaderNodeMix'); bc2.data_type = 'RGBA'; l.new(frame, bc2.inputs['Factor'])
        l.new(ramp.outputs['Color'], bc2.inputs['A']); bc2.inputs['B'].default_value = (*spandrel, 1)
        l.new(bc2.outputs['Result'], p.inputs['Base Color'])
    if film:
        # dichroic coating: thin-film thickness varies across the facets
        geo = n.new('ShaderNodeNewGeometry')
        nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = film.get('scale', 0.02); nz.inputs['Detail'].default_value = 1.0
        l.new(geo.outputs['Position'], nz.inputs['Vector'])
        nn_ = n.new('ShaderNodeTexWhiteNoise'); nn_.noise_dimensions = '3D'
        vm = n.new('ShaderNodeVectorMath'); vm.operation = 'SNAP'; l.new(geo.outputs['Normal'], vm.inputs[0]); vm.inputs[1].default_value = (0.05, 0.05, 0.05)
        l.new(vm.outputs[0], nn_.inputs['Vector'])
        mixv = math_node(n, l, 'MULTIPLY_ADD', nn_.outputs['Value'], 0.55, math_node(n, l, 'MULTIPLY', nz.outputs['Fac'], 0.45))
        th = n.new('ShaderNodeMapRange'); l.new(mixv, th.inputs['Value'])
        th.inputs['To Min'].default_value = film.get('min', 280); th.inputs['To Max'].default_value = film.get('max', 720)
        l.new(th.outputs[0], p.inputs['Thin Film Thickness']); p.inputs['Thin Film IOR'].default_value = film.get('ior', 2.1)
    return m

def add_uv(bm, fn, period=None):
    """fn(vert_co) -> (u, v) assigned per loop; `period` unwraps u across the angular seam."""
    uvl = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        uvs = [list(fn(lp.vert.co)) for lp in f.loops]
        if period:
            u0 = uvs[0][0]
            for q in uvs:
                while q[0] - u0 > period / 2: q[0] -= period
                while u0 - q[0] > period / 2: q[0] += period
        for lp, q in zip(f.loops, uvs):
            lp[uvl].uv = q
    return uvl

def ring_mesh(name, rings, mat, closed=True, cap_bottom=False, cap_top=False, uv=None, smooth=True):
    """rings: list of lists of Vector (same count). Builds quads between consecutive rings."""
    bm = bmesh.new(); vs = [[bm.verts.new(p) for p in r] for r in rings]
    m = len(rings[0]); uvl = bm.loops.layers.uv.new('UVMap') if uv else None
    for i in range(len(rings) - 1):
        for j in range(m if closed else m - 1):
            j2 = (j + 1) % m
            f = bm.faces.new((vs[i][j], vs[i][j2], vs[i + 1][j2], vs[i + 1][j]))
            if uv:
                for lp, (ii, jj) in zip(f.loops, ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j))):
                    lp[uvl].uv = uv(ii, jj)
    if cap_bottom: bm.faces.new(list(reversed(vs[0])))
    if cap_top: bm.faces.new(vs[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_from_bm(name, bm, mat, smooth=smooth)

def water(name, z=0.0, size=40000, loc=(0, 0), color=(0.004, 0.01, 0.018), rough=0.035, bump=0.25, scale=0.18, sx=None, sy=None):
    m, n, l, p = mat_nodes(name)
    p.inputs['Base Color'].default_value = (*color, 1); p.inputs['Roughness'].default_value = rough
    p.inputs['IOR'].default_value = 1.33; p.inputs['Specular IOR Level'].default_value = 0.5
    tc = n.new('ShaderNodeTexCoord')
    mp = n.new('ShaderNodeMapping'); l.new(tc.outputs['Object'], mp.inputs['Vector']); mp.inputs['Scale'].default_value = (1.0, 2.6, 1.0)
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 8; nz.inputs['Roughness'].default_value = 0.6
    l.new(mp.outputs[0], nz.inputs['Vector'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; l.new(nz.outputs['Fac'], bp.inputs['Height'])
    l.new(bp.outputs['Normal'], p.inputs['Normal'])
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    ob = mesh_from_bm(name, bm, m); ob.location = (loc[0], loc[1], z)
    ob.scale = (sx or size, sy or size, 1)
    return ob

def disc(name, r, z, mat, segs=128, loc=(0, 0)):
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=segs, radius=r)
    ob = mesh_from_bm(name, bm, mat); ob.location = (loc[0], loc[1], z); return ob

def lamp_row(name, p0, p1, count, mat, size=0.8, z=6.0, jitter=0.0):
    bm = bmesh.new(); p0 = Vector(p0); p1 = Vector(p1)
    for i in range(count):
        c = p0.lerp(p1, i / max(1, count - 1)); c.z = z + random.uniform(-jitter, jitter)
        r = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=size); bmesh.ops.translate(bm, vec=c, verts=r['verts'])
    return mesh_from_bm(name, bm, mat, smooth=True)

def tapered_box_rings(w, d, r, z0, z1, floors, taper=0.0, segs=8, crown=0.0):
    """Rounded-rectangle rings for a tower (optional extra taper in the top 15 %)."""
    rings = []
    for i in range(floors + 1):
        t = i / floors; k = 1 - taper * t - crown * (max(0.0, t - 0.85) / 0.15) ** 1.6
        pts = rounded_rect_profile(w * k, d * k, r * k, segs=segs)
        rings.append([Vector((x, y, z0 + (z1 - z0) * t)) for (x, y) in pts])
    return rings

def perim_uv(rings, bay, floor_h, z0=0.0):
    """UV (bay, floor) for ring meshes from arc length along the first ring."""
    arcs = []
    r0 = rings[0]; acc = 0.0
    for j in range(len(r0)):
        arcs.append(acc); acc += (r0[(j + 1) % len(r0)] - r0[j]).length
    arcs.append(acc)
    def f(i, j):
        z = rings[i][j % len(r0)].z
        return (arcs[j] / bay, (z - z0) / floor_h)
    return f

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

def render_and_post(out_png, bloom=0.06, threshold=0.9, levels=7):
    exr = os.path.splitext(out_png)[0] + '.exr'
    fmt = s.render.image_settings
    fmt.file_format = 'OPEN_EXR'; fmt.color_depth = '32'
    s.render.filepath = exr
    t0 = time.time(); bpy.ops.render.render(write_still=True)
    print('RENDER_DONE', round(time.time() - t0, 1), 's')
    img = bpy.data.images.load(exr); W, H = img.size
    px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)
    rgb = px[..., :3].copy()
    if bloom > 0:
        lum = rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32)
        k = np.clip((lum - threshold) / np.maximum(lum, 1e-4), 0, 1)[..., None]
        lvl = rgb * k; acc = np.zeros_like(rgb)
        weights = [0.6, 0.8, 1.0, 1.0, 0.9, 0.8, 0.7][:levels]
        for wgt in weights:
            lvl = blur(down2(lvl), 1)
            acc += resize(lvl, H, W) * wgt
        rgb = rgb + acc * (bloom / sum(weights)) * 6.0
    px[..., :3] = rgb; px[..., 3] = 1.0
    post = bpy.data.images.new('post', W, H, alpha=False, float_buffer=True)
    post.pixels.foreach_set(px.ravel())
    fmt.file_format = 'PNG'; fmt.color_depth = '16'; fmt.color_mode = 'RGB'
    post.save_render(out_png, scene=s)
    print('POST_DONE', out_png)

# ============================================================================ the parametric Torre Hélice (same maths as tower.ts)
HP = dict(floors=148, floorH=4.15, rBase=34, taper=0.42, twist=math.pi, lobes=3, lobeAmp=0.1, seg=180, bays=63)
def h_height(p=HP): return p['floors'] * p['floorH']
def h_radius(t, p=HP): return p['rBase'] * (1 - p['taper'] * max(t, 0) ** 1.3)
def h_lobe(th, p=HP): return 1 + p['lobeAmp'] * math.cos(p['lobes'] * th)
def h_point(th, t, off=0.0, p=HP):
    r = h_radius(t, p) * h_lobe(th, p) + off; a = th + p['twist'] * t
    # three.js (x, y, z) = (r cos a, t H, -r sin a)  ->  Blender (x, -z, y)
    return Vector((r * math.cos(a), r * math.sin(a), t * h_height(p)))

def build_helice(win_mat, led_mats, glow_gold, glow_cyan, beacon_mat, mast_mat, podium_mat, floors_per_ring=1):
    p = HP; H = h_height()
    rings = []
    for i in range(0, p['floors'] + 1, floors_per_ring):
        t = i / p['floors']; rings.append([h_point(j / p['seg'] * 2 * math.pi, t) for j in range(p['seg'])])
    perim = lambda t: 2 * math.pi * h_radius(t) * (1 + p['lobeAmp'] ** 2)
    skin = ring_mesh('helice_skin', rings, win_mat, uv=lambda i, j: (j / p['seg'] * p['bays'], i * floors_per_ring), smooth=True)
    # roof
    bm = bmesh.new(); top = [bm.verts.new(h_point(j / 96 * 2 * math.pi, 1.0, -0.3)) for j in range(96)]
    bm.faces.new(top); mesh_from_bm('roof', bm, emission('roof', (1.0, 0.8, 0.55), 3.0))
    # LED helices (tubes), colour from cyan (bottom) to amber (top)
    for k in range(p['lobes']):
        th = k / p['lobes'] * 2 * math.pi
        pts = [h_point(th, i / 220, 0.9) for i in range(221)]
        topp = h_point(th, 1, 0.9)
        for i in range(1, 25):
            ss = i / 24; e = 1 - (1 - ss) ** 1.6; a = th + p['twist'] + ss * 0.9
            r = Vector((topp.x, topp.y)).length * (1 - e)
            pts.append(Vector((r * math.cos(a), r * math.sin(a), H + 78 * ss)))
        ob = sweep(f'helix{k}', pts, circle_profile(0.6, 8), led_mats, smooth=True)
        # vertex-free gradient: the material reads object-space Z
    # halos
    rt = h_radius(1.0)
    torus('halo', rt * 1.62, 0.026 * rt * 1.62, loc=(0, 0, H + 18), mat=glow_gold, major=256, minor=12, rot=(0.1, 0, 0))
    torus('halo2', rt * 2.05, 0.0068 * rt * 2.05 * 1.6, loc=(0, 0, H + 31), mat=glow_cyan, major=256, minor=8, rot=(-0.07, 0, 0))
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=1.5, radius2=0.5, depth=96)
    mast = mesh_from_bm('mast', bm, mast_mat, smooth=True); mast.location = (0, 0, H + 48)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1.4)
    b = mesh_from_bm('beacon', bm, beacon_mat, smooth=True); b.location = (0, 0, H + 97)
    # podium lens
    prof = [(95 - 50 * (i / 24) ** 1.8, 22 * math.sin(i / 24 * math.pi / 2)) for i in range(25)]
    rings = [[Vector((r * math.cos(a), r * math.sin(a), z)) for a in [j / 160 * 2 * math.pi for j in range(160)]] for (r, z) in prof]
    ring_mesh('podium', rings, podium_mat, smooth=True)
    return skin

def led_gradient(name, c0, c1, strength=12.0, z0=0.0, z1=700.0):
    m = bpy.data.materials.new(name); n, l = nodes(m)
    for k in list(n):
        if k.type != 'OUTPUT_MATERIAL': n.remove(k)
    geo = n.new('ShaderNodeNewGeometry'); sep = n.new('ShaderNodeSeparateXYZ'); l.new(geo.outputs['Position'], sep.inputs[0])
    mr = n.new('ShaderNodeMapRange'); l.new(sep.outputs['Z'], mr.inputs['Value'])
    mr.inputs['From Min'].default_value = z0 + (z1 - z0) * 0.62; mr.inputs['From Max'].default_value = z1
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(mr.outputs[0], mx.inputs['Factor'])
    mx.inputs['A'].default_value = (*c0, 1); mx.inputs['B'].default_value = (*c1, 1)
    e = n.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = strength
    l.new(mx.outputs['Result'], e.inputs['Color']); l.new(e.outputs[0], n['Material Output'].inputs['Surface'])
    return m

# ============================================================================ scenes
def scene_helice():
    # blue hour, as in the web hero
    zen, mid, hor, glw = lin('#0a1645'), lin('#33287a'), lin('#ff7d52'), lin('#ff4f2e')
    sundir = (-0.55, 0.84, 0.015)   # behind the tower, slightly to the left
    sky([(-1.0, (0.01, 0.008, 0.015)), (-0.03, tuple(c * 0.15 for c in hor)), (0.0, tuple(c * 0.6 for c in hor)), (0.015, tuple((a + b) / 2 for a, b in zip(hor, mid))),
         (0.05, mid), (0.14, tuple((a + b) / 2 for a, b in zip(mid, zen))), (0.32, zen), (1.0, tuple(c * 0.6 for c in zen))], sun_dir=sundir, sun_col=tuple(c * 0.45 for c in glw), glow=1.0, stars=0.6)
    fog = (0.06, 0.035, 0.07)
    cm = city_material('city', lit=0.24, strength=1.5, fog=fog, fog_dist=5200, body=(0.02, 0.021, 0.028))
    build_city('city', cm, seed=11, radius=4200, clear=230, hmin=10, hmax=45, downtown=1500, tall_max=170,
               skip=lambda x, y: math.hypot(x - 650, y + 700) < 300)
    street_ground('ground', size=30000, fog=fog, fog_dist=5200, strength=3.0, sparkle=0.8)
    win = window_glass('helice_glass', lit=0.62, strength=2.4, glass=(0.02, 0.028, 0.045), rough=0.03, spec=0.6)
    led = led_gradient('led', (0.3, 0.92, 1.0), (1.0, 0.72, 0.36), strength=7, z0=0, z1=h_height() + 78)
    build_helice(win, led, emission('gold', (1.0, 0.72, 0.36), 9), emission('cyan', (0.45, 0.93, 1.0), 7),
                 emission('beacon', (1.0, 0.12, 0.05), 40), principled('mast', (0.1, 0.1, 0.12), rough=0.3, metal=1.0),
                 emission('podium', (1.0, 0.6, 0.3), 0.7))
    sun_lamp((-0.55, 0.84, 0.06), (1.0, 0.45, 0.3), 0.6, 3)
    # camera: like the web hero, tower on the right third
    cam = camera((650, -700, 300), (0, 0, 330), lens=27, shift_x=-0.17, shift_y=0.047)

def scene_prisma():
    # Valencia at dawn: dichroic crystal tower by the sea
    sundir = Vector((0.91, 0.40, 0.075)).normalized()
    sky([(-1.0, (0.04, 0.03, 0.05)), (-0.02, (0.3, 0.17, 0.2)), (0.0, (0.95, 0.42, 0.24)), (0.03, (0.85, 0.28, 0.36)),
         (0.1, (0.42, 0.2, 0.5)), (0.25, (0.13, 0.15, 0.46)), (0.6, (0.04, 0.08, 0.3)), (1.0, (0.02, 0.05, 0.2))],
        sun_dir=sundir, sun_col=(1.0, 0.55, 0.28), glow=0.55, core=10.0, strength=1.0)
    sun_lamp(sundir, (1.0, 0.64, 0.42), 3.2, 1.0)
    fog = (0.3, 0.16, 0.2)
    cm = city_material('city', lit=0.18, strength=2.2, fog=fog, fog_dist=3600, body=(0.12, 0.1, 0.11), warm=(1.0, 0.7, 0.45))
    build_city('city', cm, seed=4, radius=3600, clear=170, hmin=10, hmax=42, downtown=1300, tall_max=120,
               skip=lambda x, y: x > 820 or (x * x + y * y) < 170 ** 2 or math.hypot(x + 560, y + 430) < 300)
    street_ground('ground', size=30000, fog=fog, fog_dist=3600, strength=1.2, sparkle=0.35)
    water('sea', z=0.6, loc=(10900, 0), sx=20000, sy=40000, color=(0.01, 0.03, 0.045), rough=0.02, bump=0.32, scale=0.22)
    # promenade lights along the shore
    lamp_row('promenade', (860, -3600, 0), (860, 3600, 0), 160, emission('lamps', (1.0, 0.72, 0.42), 30), size=0.9, z=5)
    sand = principled('sand', (0.55, 0.42, 0.33), rough=0.9)
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    ob = mesh_from_bm('beach', bm, sand); ob.location = (885, 0, 0.3); ob.scale = (70, 8000, 1)
    # the crystal
    H = 320.0
    zs = [0, 24, 62, 104, 146, 186, 224, 258, 286, 306]
    rad = lambda z: 27 * (1 + 0.22 * math.sin(min(z / 150, 1) * math.pi / 2)) * (1 - 0.72 * (max(z - 120, 0) / 186) ** 1.5)
    rings = []
    for k, z in enumerate(zs):
        rot = math.radians(30 * (k % 2) + 9 * k)
        rr = rad(z) * (1.0 + (0.06 if k % 2 else -0.03))
        rings.append([Vector((rr * math.cos(rot + i * math.pi / 3), rr * math.sin(rot + i * math.pi / 3), z)) for i in range(6)])
    bm = bmesh.new(); vs = [[bm.verts.new(p) for p in r] for r in rings]
    for k in range(len(vs) - 1):
        a, b = vs[k], vs[k + 1]
        for i in range(6):
            i2 = (i + 1) % 6
            if k % 2 == 0:
                bm.faces.new((a[i], a[i2], b[i])); bm.faces.new((a[i2], b[i2], b[i]))
            else:
                bm.faces.new((a[i], a[i2], b[i2])); bm.faces.new((a[i], b[i2], b[i]))
    apex = bm.verts.new(Vector((3, -2, H + 26)))
    for i in range(6): bm.faces.new((vs[-1][i], vs[-1][(i + 1) % 6], apex))
    bm.faces.new(list(reversed(vs[0])))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    def uvf(co):
        a = math.atan2(co.y, co.x); return (a * 30 / 3.2, co.z / 4.3)
    add_uv(bm, uvf, period=2 * math.pi * 30 / 3.2)
    glass = window_glass('prisma_glass', lit=0.12, strength=1.6, glass=(0.72, 0.78, 0.86), rough=0.03, spec=1.0, band=0.12,
                         mull=0.05, warm=(1.0, 0.72, 0.5), metal_glass=0.9, fin='dichroic')
    tower = mesh_from_bm('prisma', bm, glass, smooth=False)
    # facet edges: thin luminous seams
    seams = []
    for k in range(len(rings) - 1):
        for i in range(6):
            seams.append((rings[k][i], rings[k + 1][i if k % 2 == 0 else (i + 1) % 6]))
    sm = emission('seam', (1.0, 0.8, 0.9), 2.2)
    for i, (a, b) in enumerate(seams):
        d = (b - a); mid = (a + b) / 2
        cy = cylinder(f'seam{i}', 0.09, d.length, loc=mid, mat=sm, segs=6)
        cy.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    # podium
    disc('plaza', 120, 0.25, principled('plaza', (0.32, 0.3, 0.3), rough=0.35))
    camera((-560, -430, 250), (0, 0, 160), lens=32, shift_x=0.1, shift_y=-0.076)

def scene_aguja():
    # Dubai desert at sunset: needle tower with golden PV fins
    sundir = Vector((-0.966, 0.259, 0.075)).normalized()
    sky([(-1.0, (0.06, 0.04, 0.04)), (-0.02, (0.3, 0.2, 0.24)), (0.0, (0.34, 0.24, 0.42)), (0.03, (0.62, 0.3, 0.42)),
         (0.08, (0.85, 0.42, 0.42)), (0.16, (0.5, 0.3, 0.55)), (0.35, (0.16, 0.16, 0.45)), (1.0, (0.04, 0.06, 0.22))],
        sun_dir=sundir, sun_col=(1.0, 0.5, 0.2), glow=1.8, core=14.0, strength=1.0)
    sun_lamp(sundir, (1.0, 0.58, 0.32), 4.5, 1.0)
    fog = (0.55, 0.3, 0.2)
    # dunes
    N = 480; S = 9000.0; bm = bmesh.new(); grid = []
    for i in range(N + 1):
        row = []
        for j in range(N + 1):
            x = -S / 2 + S * i / N; y = -S / 2 + S * j / N
            r = math.hypot(x, y)
            h = 0.0
            if r > 950:
                u = x * 0.8 + y * 0.6
                h = 42 * (math.sin(u / 175.0 + 0.9 * math.sin(y / 330.0) + 0.6 * noise.noise(Vector((x / 700, y / 700, 5.0)))) * 0.5 + 0.5) ** 2.6
                h += 18 * noise.noise(Vector((x / 900, y / 900, 0.3))) + 4 * noise.noise(Vector((x / 160, y / 160, 2.1)))
                h = max(h, 0.0) * min(1.0, (r - 950) / 220)
            row.append(bm.verts.new((x, y, h - 0.6)))
        grid.append(row)
    for i in range(N):
        for j in range(N):
            bm.faces.new((grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]))
    sandm, n, l, p = mat_nodes('sand')
    p.inputs['Base Color'].default_value = (0.62, 0.36, 0.17, 1); p.inputs['Roughness'].default_value = 0.9
    p.inputs['Sheen Weight'].default_value = 0.4; p.inputs['Sheen Tint'].default_value = (1.0, 0.7, 0.45, 1)
    tc = n.new('ShaderNodeTexCoord'); wv = n.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 0.6
    wv.inputs['Distortion'].default_value = 4; l.new(tc.outputs['Object'], wv.inputs['Vector'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.12; l.new(wv.outputs['Fac'], bp.inputs['Height'])
    l.new(bp.outputs['Normal'], p.inputs['Normal'])
    lp = n.new('ShaderNodeLightPath')
    fd = math_node(n, l, 'MINIMUM', math_node(n, l, 'POWER', math_node(n, l, 'DIVIDE', lp.outputs['Ray Length'], 7000.0), 1.3), 0.9)
    fe = n.new('ShaderNodeEmission'); fe.inputs['Color'].default_value = (*fog, 1)
    mx = n.new('ShaderNodeMixShader'); l.new(fd, mx.inputs[0]); l.new(p.outputs[0], mx.inputs[1]); l.new(fe.outputs[0], mx.inputs[2])
    l.new(mx.outputs[0], n['Material Output'].inputs['Surface'])
    mesh_from_bm('dunes', bm, sandm, smooth=True)
    # district around the base
    cm = city_material('city', lit=0.3, strength=2.6, fog=fog, fog_dist=6000, body=(0.3, 0.22, 0.16), warm=(1.0, 0.68, 0.4))
    build_city('district', cm, seed=21, radius=900, clear=160, hmin=6, hmax=26, downtown=500, tall_max=70, block=120, street=26)
    g = street_ground('plate', size=10, fog=fog, fog_dist=6000, strength=1.6, sparkle=0.5)
    gm = g.data.materials[0]; bpy.data.objects.remove(g)
    disc('plate', 960, 0.0, gm, segs=180)
    # distant skyline
    sk = city_material('skyline', lit=0.35, strength=3.0, fog=fog, fog_dist=9000, body=(0.08, 0.06, 0.06))
    bm = bmesh.new(); bid = bm.faces.layers.float.new('bid')
    for k in range(26):
        a = math.radians(70 + k * 2.2 + random.uniform(-0.8, 0.8)); d = random.uniform(5200, 6400)
        h = random.uniform(80, 330) * (1.6 if k in (9, 14) else 1.0); w = random.uniform(30, 60)
        r = bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=Vector((w, w, h)), verts=r['verts'])
        bmesh.ops.translate(bm, vec=Vector((d * math.cos(a), d * math.sin(a), h / 2)), verts=r['verts'])
        for f in {f for v in r['verts'] for f in v.link_faces}: f[bid] = random.random() * 100
    me = bpy.data.meshes.new('skyline'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('skyline', me); link(ob); me.materials.append(sk)
    # highway with traffic
    lamp_row('cars_w', (-4200, -700, 0), (-950, -160, 0), 220, emission('carw', (1.0, 0.9, 0.75), 30), size=0.7, z=1.2, jitter=0)
    lamp_row('cars_r', (-4200, -690, 0), (-950, -150, 0), 200, emission('carr', (1.0, 0.1, 0.04), 30), size=0.7, z=1.2, jitter=0)
    # tower: tapered shaft + spire
    H = 505.0; rings = []
    for i in range(0, 119):
        t = i / 118; r = 17 * (1 - 0.68 * t ** 1.15)
        rings.append([Vector((r * math.cos(a), r * math.sin(a), t * H)) for a in [j / 64 * 2 * math.pi for j in range(64)]])
    shaft = window_glass('shaft', lit=0.5, strength=3.2, glass=(0.02, 0.02, 0.025), rough=0.05, band=0.2, mull=0.1)
    ring_mesh('shaft', rings, shaft, uv=lambda i, j: (j / 64 * 30, i), cap_top=True)
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=5.5, radius2=0.25, depth=70)
    sp = mesh_from_bm('spire', bm, principled('spire', (0.85, 0.66, 0.36), rough=0.18, metal=1.0), smooth=True); sp.location = (0, 0, H + 35)
    # golden PV fins in three helices
    gold, n, l, p = mat_nodes('pv_gold')
    p.inputs['Base Color'].default_value = (1.0, 0.68, 0.3, 1); p.inputs['Metallic'].default_value = 1.0; p.inputs['Roughness'].default_value = 0.22
    tc = n.new('ShaderNodeTexCoord'); br = n.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1.2
    br.inputs['Mortar Size'].default_value = 0.04; l.new(tc.outputs['Object'], br.inputs['Vector'])
    br.inputs['Color1'].default_value = (1.0, 0.7, 0.32, 1); br.inputs['Color2'].default_value = (0.85, 0.55, 0.24, 1); br.inputs['Mortar'].default_value = (0.25, 0.14, 0.06, 1)
    l.new(br.outputs['Color'], p.inputs['Base Color'])
    rr = n.new('ShaderNodeMapRange'); l.new(br.outputs['Fac'], rr.inputs['Value']); rr.inputs['To Min'].default_value = 0.2; rr.inputs['To Max'].default_value = 0.5
    l.new(rr.outputs[0], p.inputs['Roughness'])
    edge = emission('fin_edge', (1.0, 0.78, 0.5), 5.0)
    bm = bmesh.new(); be = bmesh.new()
    for hx in range(3):
        for i in range(84):
            t = (i + 0.5) / 86; z = t * H * 0.97 + 6
            rr_ = 17 * (1 - 0.68 * t ** 1.15)
            a = hx * 2 * math.pi / 3 + t * 2.4 * math.pi
            L = 24 * (1 - 0.6 * t); Wd = 7.5 * (1 - 0.45 * t)
            # blade: a slightly curved panel sticking out radially, tilted toward the sky
            cols = []
            for u in range(7):
                uu = u / 6
                rad_ = rr_ + 0.6 + uu * L
                aa = a + 0.18 * uu
                cx, cy = rad_ * math.cos(aa), rad_ * math.sin(aa)
                tilt = 0.55
                tw = Vector((-math.sin(aa), math.cos(aa), 0))
                up = Vector((0, 0, 1))
                v0 = Vector((cx, cy, z)) - tw * Wd / 2 * math.cos(tilt) - up * Wd / 2 * math.sin(tilt) * 0.3
                v1 = Vector((cx, cy, z)) + tw * Wd / 2 * math.cos(tilt) + up * Wd / 2 * math.sin(tilt)
                cols.append((bm.verts.new(v0), bm.verts.new(v1)))
            for u in range(6):
                bm.faces.new((cols[u][0], cols[u + 1][0], cols[u + 1][1], cols[u][1]))
            tip = cols[-1]
            ev = [be.verts.new(tip[0].co), be.verts.new(tip[1].co), be.verts.new(tip[1].co + Vector((0, 0, 0.35))), be.verts.new(tip[0].co + Vector((0, 0, 0.35)))]
            be.faces.new(ev)
    fins = mesh_from_bm('fins', bm, gold, smooth=True)
    sol = fins.modifiers.new('sol', 'SOLIDIFY'); sol.thickness = 0.35
    mesh_from_bm('fin_edges', be, edge)
    camera((-1080, -1040, 40), (0, 0, 250), lens=32, shift_x=-0.07, shift_y=0.13)

def scene_anillos():
    # Singapore at night: stacked elliptical rings with gardens between them
    sky([(-1.0, (0.01, 0.008, 0.015)), (-0.02, (0.06, 0.03, 0.06)), (0.0, (0.2, 0.09, 0.2)), (0.04, (0.13, 0.06, 0.18)),
         (0.15, (0.04, 0.03, 0.1)), (0.45, (0.012, 0.015, 0.045)), (1.0, (0.004, 0.006, 0.02))], stars=0.3)
    fog = (0.07, 0.035, 0.09)
    cm = city_material('city', lit=0.34, strength=1.8, fog=fog, fog_dist=4200, body=(0.018, 0.02, 0.026), cool=(0.55, 0.8, 1.0))
    build_city('city', cm, seed=33, radius=4200, clear=260, hmin=14, hmax=70, downtown=1600, tall_max=210,
               skip=lambda x, y: y < -150 + 60 * math.sin(x / 400.0) or math.hypot(x, y) < 140)
    street_ground('ground', size=30000, fog=fog, fog_dist=4200, strength=3.2, sparkle=0.9)
    water('bay', z=0.4, loc=(0, -10170), sx=40000, sy=20000, color=(0.002, 0.006, 0.012), rough=0.03, bump=0.5, scale=0.3)
    lamp_row('quay', (-3000, -180, 0), (3000, -180, 0), 220, emission('quay', (1.0, 0.75, 0.45), 14), size=0.8, z=4)
    # rings
    outer = window_glass('ring_glass', lit=0.62, strength=2.2, glass=(0.015, 0.02, 0.035), rough=0.03, band=0.18, cool_share=0.45,
                         cool=(0.5, 0.85, 1.0), warm=(1.0, 0.7, 0.45))
    violet = emission('violet', (0.62, 0.3, 1.0), 7); cyan = emission('cyanled', (0.25, 0.9, 1.0), 6)
    inner_m = emission('chimney', (0.3, 0.75, 1.0), 2.2)
    slab_m = principled('slab', (0.06, 0.06, 0.07), rough=0.4)
    soffit = emission('soffit', (1.0, 0.74, 0.5), 2.4)
    grass = principled('grass', (0.03, 0.12, 0.02), rough=0.8)
    leaf = bpy.data.materials.new('leaf'); n, l = nodes(leaf); p = n['Principled BSDF']
    p.inputs['Base Color'].default_value = (0.03, 0.14, 0.03, 1); p.inputs['Roughness'].default_value = 0.6
    p.inputs['Subsurface Weight'].default_value = 0.0
    trunk = principled('trunk', (0.05, 0.035, 0.025), rough=0.8)
    pitch = 25.0; modh = 17.0; NM = 16
    for k in range(NM):
        z0 = 8 + k * pitch; rot = math.radians(13 * k)
        ax, ay = 37 - 0.25 * k, 28 - 0.2 * k; ix, iy = 14, 10
        def ell(a_, b_, z, nseg=96):
            return [Vector((a_ * math.cos(u) * math.cos(rot) - b_ * math.sin(u) * math.sin(rot),
                            a_ * math.cos(u) * math.sin(rot) + b_ * math.sin(u) * math.cos(rot), z)) for u in [j / nseg * 2 * math.pi for j in range(nseg)]]
        nf = 4
        rings_o = [ell(ax, ay, z0 + modh * f / nf) for f in range(nf + 1)]
        perim = 2 * math.pi * math.sqrt((ax * ax + ay * ay) / 2)
        ring_mesh(f'ring{k}', rings_o, outer, uv=lambda i, j, pp=perim: (j / 96 * pp / 3.2, i + k * 5.0), smooth=True)
        ring_mesh(f'inner{k}', [ell(ix, iy, z0), ell(ix, iy, z0 + modh)], inner_m, smooth=True)
        # top + bottom slabs (annulus)
        for zz, mm in ((z0, soffit if k > 0 else slab_m), (z0 + modh, slab_m)):
            ring_mesh(f'slab{k}_{zz}', [ell(ix, iy, zz), ell(ax + 0.8, ay + 0.8, zz)], mm, smooth=True)
        # LED edges
        sweep(f'vtop{k}', ell(ax + 0.9, ay + 0.9, z0 + modh, 128), circle_profile(0.32, 6), violet, closed=True)
        sweep(f'cbot{k}', ell(ax + 0.9, ay + 0.9, z0, 128), circle_profile(0.22, 6), cyan, closed=True)
        # garden on top of the ring (below the next ring)
        if k < NM - 1:
            zg = z0 + modh + 0.25
            ring_mesh(f'lawn{k}', [ell(ix + 1, iy + 1, zg), ell(ax - 1, ay - 1, zg)], grass, smooth=True)
            for tnum in range(14):
                u = random.uniform(0, 2 * math.pi); f_ = random.uniform(0.45, 0.85)
                px_ = (ax * f_) * math.cos(u); py_ = (ay * f_) * math.sin(u)
                x_ = px_ * math.cos(rot) - py_ * math.sin(rot); y_ = px_ * math.sin(rot) + py_ * math.cos(rot)
                hgt = random.uniform(3.0, 5.2)
                cylinder(f'tr{k}_{tnum}', 0.22, hgt, loc=(x_, y_, zg + hgt / 2), mat=trunk, segs=6)
                bm = bmesh.new(); r = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=random.uniform(1.6, 2.6))
                for v in r['verts']:
                    v.co *= 1 + 0.25 * noise.noise(v.co * 0.9 + Vector((k, tnum, 0)))
                    v.co.z *= 0.75
                c = mesh_from_bm(f'cn{k}_{tnum}', bm, leaf, smooth=True); c.location = (x_, y_, zg + hgt + 0.8)
            # slender columns
            for cc in range(8):
                u = cc / 8 * 2 * math.pi; px_ = (ax - 2) * math.cos(u); py_ = (ay - 2) * math.sin(u)
                x_ = px_ * math.cos(rot) - py_ * math.sin(rot); y_ = px_ * math.sin(rot) + py_ * math.cos(rot)
                cylinder(f'col{k}_{cc}', 0.45, pitch - modh, loc=(x_, y_, z0 + modh + (pitch - modh) / 2), mat=slab_m, segs=10)
    # crown
    zc = 8 + NM * pitch
    torus('crown', 22, 0.5, loc=(0, 0, zc + 6), mat=violet, major=160, minor=8)
    torus('crown2', 14, 0.3, loc=(0, 0, zc + 14), mat=cyan, major=160, minor=8)
    camera((380, -1480, 22), (0, 0, 200), lens=46, shift_x=-0.05, shift_y=0.13)

def scene_gemelas():
    # Barcelona harbour at dusk: twin towers with three glass bridges
    sundir = Vector((-0.35, 0.94, -0.04)).normalized()
    sky([(-1.0, (0.02, 0.02, 0.03)), (-0.02, (0.2, 0.12, 0.15)), (0.0, (0.95, 0.5, 0.36)), (0.03, (0.82, 0.42, 0.42)),
         (0.09, (0.36, 0.25, 0.48)), (0.22, (0.1, 0.12, 0.34)), (0.55, (0.03, 0.05, 0.17)), (1.0, (0.015, 0.025, 0.1))],
        sun_dir=sundir, sun_col=(1.0, 0.45, 0.3), glow=1.2, stars=0.2)
    fog = (0.16, 0.1, 0.16)
    cm = city_material('city', lit=0.36, strength=1.8, fog=fog, fog_dist=5000, body=(0.03, 0.028, 0.035))
    build_city('city', cm, seed=8, radius=4200, clear=180, center=(0, 1400), hmin=12, hmax=34, downtown=2400, tall_max=110,
               block=113, street=20, skip=lambda x, y: y < -40 + 30 * math.sin(x / 300.0) or (abs(x) < 170 and y < 120))
    street_ground('ground', size=30000, fog=fog, fog_dist=5000, strength=2.6, sparkle=0.8, block=113)
    water('harbour', z=0.4, loc=(0, -10060), sx=40000, sy=20000, color=(0.003, 0.008, 0.014), rough=0.03, bump=0.45, scale=0.3)
    # hills behind the city
    bm = bmesh.new(); N = 160; pts_f = []; pts_b = []
    for i in range(N + 1):
        x = -9000 + 18000 * i / N
        h = 380 + 160 * noise.noise(Vector((x / 2600, 0.5, 0))) + 60 * noise.noise(Vector((x / 700, 1.5, 0)))
        pts_f.append(bm.verts.new((x, 6200, -5))); pts_b.append(bm.verts.new((x, 6600, h)))
    for i in range(N): bm.faces.new((pts_f[i], pts_f[i + 1], pts_b[i + 1], pts_b[i]))
    hm = city_material('hill', lit=0.04, strength=2.0, fog=fog, fog_dist=7000, body=(0.012, 0.012, 0.018), floor_h=14, bay=9)
    me_ = mesh_from_bm('hills', bm, hm)
    attr = me_.data.attributes.new('bid', 'FLOAT', 'FACE')
    # quay with lamps + boats
    lamp_row('quay', (-2600, -70, 0), (2600, -70, 0), 170, emission('quay', (1.0, 0.75, 0.45), 26), size=0.8, z=5)
    mastm = principled('mast', (0.7, 0.7, 0.72), rough=0.3, metal=0.6)
    tl = emission('toplight', (1.0, 0.95, 0.9), 40); rl = emission('redlight', (1.0, 0.1, 0.05), 40)
    hullm = principled('hull', (0.85, 0.85, 0.85), rough=0.3)
    for b in range(22):
        x = random.uniform(-700, 700); y = random.uniform(-360, -110)
        box(f'hull{b}', (12, 3.6, 2.2), loc=(x, y, 1.4), mat=hullm, bevel=0.8)
        hh = random.uniform(14, 22); cylinder(f'mast{b}', 0.15, hh, loc=(x, y, 2 + hh / 2), mat=mastm, segs=6)
        bm = bmesh.new(); r = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.35)
        o = mesh_from_bm(f'tl{b}', bm, tl if b % 3 else rl, smooth=True); o.location = (x, y, 2 + hh)
    # towers
    H = 352.0; floors = 82; fh = H / floors
    tw = window_glass('twin_glass', lit=0.6, strength=2.2, glass=(0.02, 0.026, 0.04), rough=0.03, band=0.14, mull=0.1, spec=0.7)
    finm = principled('fins', (0.75, 0.74, 0.72), rough=0.35)
    crown = emission('crown', (1.0, 0.86, 0.66), 3.5)
    for side in (-1, 1):
        cx = side * 62
        rings = tapered_box_rings(42, 30, 9, 0, H, floors, taper=0.16, segs=6, crown=0.3)
        rings = [[Vector((p.x + cx, p.y, p.z)) for p in r] for r in rings]
        ring_mesh(f'twin{side}', rings, tw, uv=perim_uv(rings, 3.1, fh), cap_top=True, smooth=False)
        # vertical white fins every few metres (geometry, so they catch the light)
        r0 = rounded_rect_profile(42, 30, 9, segs=6)
        per = []; acc = 0
        for j in range(len(r0)):
            per.append(acc); acc += math.dist(r0[j], r0[(j + 1) % len(r0)])
        nfin = 46
        for fidx in range(nfin):
            target = fidx / nfin * acc
            j = max(i for i in range(len(per)) if per[i] <= target)
            a_ = Vector((*r0[j], 0)); b_ = Vector((*r0[(j + 1) % len(r0)], 0)); f_ = (target - per[j]) / max(1e-6, (b_ - a_).length)
            pnt = a_.lerp(b_, f_); tng = (b_ - a_).normalized(); nrm = Vector((tng.y, -tng.x, 0))
            if nrm.dot(pnt) < 0: nrm = -nrm
            fbm_ = bmesh.new(); cs = []
            for t, k_ in ((0.0, 1.0), (0.85, 1 - 0.16 * 0.85)):
                base = Vector((pnt.x * k_ + cx, pnt.y * k_, t * H))
                for (u, w_) in ((-0.28, 0.1), (0.28, 0.1), (0.28, 1.5), (-0.28, 1.5)):
                    cs.append(fbm_.verts.new(base + tng * u + nrm * w_))
            for q in ((0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)):
                fbm_.faces.new([cs[i] for i in q])
            mesh_from_bm(f'fin{side}_{fidx}', fbm_, finm)
        box(f'crown{side}', (42 * 0.54 - 2, 30 * 0.54 - 2, 6), loc=(cx, 0, H + 3), mat=crown, bevel=3)
        cylinder(f'mast{side}', 0.6, 40, loc=(cx, 0, H + 26), mat=principled('m', (0.6, 0.6, 0.62), rough=0.3, metal=1.0), segs=10)
    # bridges at 120, 210, 300 m
    bg = thin_glass('bridge_glass', tint=(0.95, 0.97, 1.0), refl=0.06)
    bl = emission('bridge_light', (1.0, 0.84, 0.62), 5); cl = emission('bridge_cyan', (0.35, 0.9, 1.0), 7)
    for z in (120, 210, 300):
        k_ = 1 - 0.16 * z / H; half = 62 - 21 * k_
        box(f'br_glass{z}', (2 * half + 4, 12, 9), loc=(0, 0, z + 4.5), mat=bg)
        box(f'br_floor{z}', (2 * half + 4, 10, 0.6), loc=(0, 0, z), mat=bl)
        box(f'br_ceil{z}', (2 * half + 4, 6, 0.2), loc=(0, 0, z + 7.3), mat=bl)
        box(f'br_line{z}', (2 * half + 4, 0.4, 0.4), loc=(0, -5.7, z - 0.4), mat=cl)
    camera((-220, -1180, 12), (0, 0, 170), lens=44, shift_x=0.02, shift_y=0.17)

SCENES = dict(helice=scene_helice, prisma=scene_prisma, aguja=scene_aguja, anillos=scene_anillos, gemelas=scene_gemelas)
SCENES[A.scene]()
render_and_post(os.path.abspath(A.out), bloom=0.05 * A.bloom)
