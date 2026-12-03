# NIMBO · Planta 87 — photoreal office interior rendered as an equirectangular panorama.
import sys, os, math, random, time, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Euler, Matrix
from common import *

ap = argparse.ArgumentParser()
ap.add_argument('--w', type=int, default=2048); ap.add_argument('--h', type=int, default=626)
ap.add_argument('--samples', type=int, default=32); ap.add_argument('--lat', type=float, default=55)
ap.add_argument('--out', default='interior.png'); ap.add_argument('--persp', type=float, default=None,
                help='render a perspective preview looking at this azimuth (deg, 0=+Y)')
ap.add_argument('--depth', action='store_true')
ap.add_argument('--tex', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex', 'screen.png'))
A = ap.parse_args()

s = reset(A.samples, (A.w, A.h), look='AgX - Punchy', exposure=0.15)
s.cycles.diffuse_bounces = 4
random.seed(87)
CAM = Vector((0, -2.2, 1.6))
FC = Vector((0, -8, 0)); RF = 14.0; PHI0, PHI1 = 2.0, 178.0   # facade arc
H = 3.8; YCORE = -7.5

def arc_pt(r, phi_deg, z=0.0):
    a = math.radians(phi_deg); return Vector((FC.x + r * math.cos(a), FC.y + r * math.sin(a), z))

# ---------------------------------------------------------------- materials
M_floor = principled('floor', (0.05, 0.05, 0.056), rough=0.1, spec=0.6)
nn, ll = M_floor.node_tree.nodes, M_floor.node_tree.links
nz = nn.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.0; nz.inputs['Detail'].default_value = 8
mr = nn.new('ShaderNodeMapRange'); ll.new(nz.outputs['Fac'], mr.inputs['Value']); mr.inputs['To Min'].default_value = 0.06; mr.inputs['To Max'].default_value = 0.2
ll.new(mr.outputs[0], nn['Principled BSDF'].inputs['Roughness'])
M_ceil = principled('ceiling', (0.03, 0.03, 0.034), rough=0.75)
M_led = emission('led_warm', (1.0, 0.84, 0.66), 16.0)
M_led_floor = emission('led_floor', (1.0, 0.78, 0.55), 14.0)
M_halo = emission('halo', (1.0, 0.72, 0.36), 40.0)
M_cyan = emission('led_cyan', (0.35, 0.95, 1.0), 30.0)
M_glass = thin_glass('glass', tint=(0.86, 0.93, 0.98), refl=0.045)
M_mull = principled('mullion', (0.035, 0.035, 0.04), rough=0.3, metal=1.0)
M_steel = principled('steel', (0.62, 0.63, 0.66), rough=0.22, metal=1.0)
M_white = principled('solid_white', (0.82, 0.82, 0.8), rough=0.28, coat=0.3)
M_black_glass = principled('black_glass', (0.01, 0.01, 0.012), rough=0.05, coat=1.0)
M_leather = principled('leather', (0.42, 0.13, 0.05), rough=0.42, coat=0.2, sheen=0.2)
M_velvet = principled('velvet', (0.30, 0.04, 0.17), rough=0.7, sheen=1.0)
M_wood = principled('dark_wood', (0.07, 0.035, 0.02), rough=0.35, coat=0.4)
nn, ll = M_wood.node_tree.nodes, M_wood.node_tree.links
wv = nn.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 4; wv.inputs['Distortion'].default_value = 6; wv.inputs['Detail'].default_value = 4
cr = nn.new('ShaderNodeValToRGB'); ll.new(wv.outputs['Fac'], cr.inputs[0])
cr.color_ramp.elements[0].color = (0.05, 0.025, 0.014, 1); cr.color_ramp.elements[1].color = (0.11, 0.055, 0.03, 1)
ll.new(cr.outputs['Color'], nn['Principled BSDF'].inputs['Base Color'])
M_stone = principled('core_stone', (0.09, 0.085, 0.08), rough=0.5)
M_planter = principled('planter', (0.78, 0.78, 0.76), rough=0.5)
M_soil = principled('soil', (0.02, 0.015, 0.01), rough=0.9)
M_marble = principled('marble', (0.85, 0.84, 0.82), rough=0.12, coat=0.5)
M_frost = principled('frost', (0.9, 0.92, 0.95), rough=0.35, transmission=1.0, ior=1.45)
M_leaf = bpy.data.materials.new('leaf'); n, l = nodes(M_leaf)
p = n['Principled BSDF']; p.inputs['Roughness'].default_value = 0.45; p.inputs['Specular IOR Level'].default_value = 0.4
oi = n.new('ShaderNodeObjectInfo'); attr = n.new('ShaderNodeAttribute'); attr.attribute_name = 'lv'
cr = n.new('ShaderNodeValToRGB'); l.new(attr.outputs['Fac'], cr.inputs[0])
cr.color_ramp.elements[0].color = (0.018, 0.075, 0.012, 1); cr.color_ramp.elements[1].color = (0.09, 0.22, 0.03, 1)
l.new(cr.outputs['Color'], p.inputs['Base Color'])
tl = n.new('ShaderNodeBsdfTranslucent'); l.new(cr.outputs['Color'], tl.inputs['Color'])
mx = n.new('ShaderNodeMixShader'); mx.inputs[0].default_value = 0.3
l.new(p.outputs[0], mx.inputs[1]); l.new(tl.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n['Material Output'].inputs['Surface'])

M_screen = bpy.data.materials.new('screen'); n, l = nodes(M_screen)
for k in list(n):
    if k.type != 'OUTPUT_MATERIAL': n.remove(k)
img = bpy.data.images.load(A.tex); tex = n.new('ShaderNodeTexImage'); tex.image = img
em = n.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 3.2; l.new(tex.outputs['Color'], em.inputs['Color'])
l.new(em.outputs[0], n['Material Output'].inputs['Surface'])

# ---------------------------------------------------------------- shell
def slab(name, z, thick, r_out, mat):
    bm = bmesh.new()
    pts = [arc_pt(r_out, PHI0 + (PHI1 - PHI0) * k / 96) for k in range(97)]
    pts = [Vector((p.x, max(p.y, YCORE - 0.3), 0)) for p in pts]
    top = [bm.verts.new((p.x, p.y, z)) for p in pts]
    bot = [bm.verts.new((p.x, p.y, z - thick)) for p in pts]
    bm.faces.new(top); bm.faces.new(list(reversed(bot)))
    for i in range(len(pts)):
        j = (i + 1) % len(pts); bm.faces.new((bot[i], bot[j], top[j], top[i]))
    return mesh_from_bm(name, bm, mat)
slab('floor', 0.0, 0.4, RF + 0.35, M_floor)
c = slab('ceiling', H + 0.4, 0.4, RF + 0.35, M_ceil)

# core wall + video wall + credenza
box('core_wall', (30, 0.4, H), (0, YCORE - 0.2, H / 2), mat=M_stone)
box('screen_bezel', (9.3, 0.08, 2.5), (0, YCORE + 0.04, 0.75 + 1.17), mat=M_black_glass, bevel=0.02)
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
scr = mesh_from_bm('screen', bm, M_screen); scr.scale = (9.0, 2.25, 1); scr.rotation_euler = (math.radians(90), 0, 0)
scr.location = (0, YCORE + 0.09, 0.75 + 1.17)
me = scr.data; uvl = me.uv_layers.new(name='UV')
box('credenza', (8.4, 0.5, 0.55), (0, YCORE + 0.35, 0.33), mat=M_wood, bevel=0.015)
box('credenza_glow', (8.2, 0.02, 0.02), (0, YCORE + 0.55, 0.05), mat=M_led_floor)
# cove light along the core top
box('cove', (28, 0.03, 0.03), (0, YCORE + 0.05, H - 0.08), mat=M_led)

# facade: glass arc, mullions, transoms, outside LED fin
bm = bmesh.new(); N = 180
bot = []; top = []
for k in range(N + 1):
    ph = PHI0 + (PHI1 - PHI0) * k / N; p = arc_pt(RF, ph)
    bot.append(bm.verts.new((p.x, p.y, 0.0))); top.append(bm.verts.new((p.x, p.y, H)))
for k in range(N): bm.faces.new((bot[k], bot[k + 1], top[k + 1], top[k]))
mesh_from_bm('glass', bm, M_glass)
for k in range(0, 31):
    ph = PHI0 + (PHI1 - PHI0) * k / 30; p = arc_pt(RF + 0.08, ph)
    box(f'mull{k}', (0.07, 0.2, H), (p.x, p.y, H / 2), rot=(0, 0, math.radians(ph + 90)), mat=M_mull)
pts = [arc_pt(RF + 0.05, PHI0 + (PHI1 - PHI0) * k / 96, 0.06) for k in range(97)]
sweep('sill', [tuple(p) for p in pts], rounded_rect_profile(0.3, 0.12, 0.02, 2), mat=M_mull)
pts = [arc_pt(RF + 0.05, PHI0 + (PHI1 - PHI0) * k / 96, H - 0.06) for k in range(97)]
sweep('head', [tuple(p) for p in pts], rounded_rect_profile(0.3, 0.12, 0.02, 2), mat=M_mull)
# floor LED inlay just inside the glass
pts = [arc_pt(RF - 0.6, PHI0 + 4 + (PHI1 - PHI0 - 8) * k / 96, 0.004) for k in range(97)]
sweep('floor_led', [tuple(p) for p in pts], rounded_rect_profile(0.03, 0.008, 0.002, 1), mat=M_led_floor)
# helical LED fin outside the corner (continues far above and below)
fin_path = []
for k in range(41):
    z = -260 + 520 * k / 40; a = math.radians(90 + z * 0.012)
    fin_path.append((math.cos(a) * 0.0 + (RF + 1.3) * math.cos(a) + FC.x, FC.y + (RF + 1.3) * math.sin(a), z))
sweep('fin_led', fin_path, rounded_rect_profile(0.22, 0.14, 0.05, 2), mat=M_cyan)
sweep('fin_body', [(x, y + 0.35, z) for x, y, z in fin_path], rounded_rect_profile(0.18, 0.9, 0.06, 2), mat=M_mull)
# exterior facade of our own tower continuing above & below (seen when looking down/up)
for zz, h_ in ((-200, 199.6), (H + 0.4, 200)):
    bm = bmesh.new(); bot = []; top = []
    for k in range(N + 1):
        ph = PHI0 + (PHI1 - PHI0) * k / N; p = arc_pt(RF + 0.4, ph)
        bot.append(bm.verts.new((p.x, p.y, zz))); top.append(bm.verts.new((p.x, p.y, zz + h_)))
    for k in range(N): bm.faces.new((bot[k], bot[k + 1], top[k + 1], top[k]))
    mesh_from_bm(f'ext_{zz}', bm, city_material(f'tower_ext{zz}', lit=0.55, strength=3.0, bay=1.5, floor_h=4.2,
                 warm=(1.0, 0.75, 0.5), body=(0.02, 0.025, 0.035)))

# structural columns
for ph in (52, 128):
    p = arc_pt(RF - 0.9, ph); cylinder(f'col{ph}', 0.5, H, (p.x, p.y, H / 2), mat=M_steel)

# ceiling LED arcs (concentric with the facade) + halo over the desk
for r in (6.2, 8.4, 10.6, 12.6):
    pts = [arc_pt(r, PHI0 + 8 + (PHI1 - PHI0 - 16) * k / 120, H - 0.012) for k in range(121)]
    pts = [p for p in pts if p.y > YCORE + 0.4]
    if len(pts) > 2:
        sweep(f'ceil_led_{r}', [tuple(p) for p in pts], rounded_rect_profile(0.05, 0.02, 0.005, 1), mat=M_led)
DESK = Vector((0, 0.9, 0))
torus('halo', 1.55, 0.03, (DESK.x, DESK.y, 3.2), mat=M_halo, major=180, minor=12)
for k in range(3):  # halo suspension cables
    a = 2 * math.pi * k / 3
    cylinder(f'cable{k}', 0.004, H - 3.2, (DESK.x + 1.55 * math.cos(a), DESK.y + 1.55 * math.sin(a), 3.2 + (H - 3.2) / 2), mat=M_steel, segs=8)

# ---------------------------------------------------------------- furniture
# desk: racetrack top + pedestals + underglow + holo projector
def racetrack(w, d, r, segs=24):
    pts = []
    for cx, a0 in ((w / 2 - r, -90), (-w / 2 + r, 90)):
        for k in range(segs + 1):
            a = math.radians(a0 + 180 * k / segs); pts.append((cx + r * math.cos(a), r * math.sin(a) * d / (2 * r)))
    return pts
def extrude_poly(name, poly, z0, z1, mat, bevel=0.0):
    bm = bmesh.new(); b = [bm.verts.new((x, y, z0)) for x, y in poly]; t = [bm.verts.new((x, y, z1)) for x, y in poly]
    bm.faces.new(list(reversed(b))); bm.faces.new(t)
    for i in range(len(poly)):
        j = (i + 1) % len(poly); bm.faces.new((b[i], b[j], t[j], t[i]))
    ob = mesh_from_bm(name, bm, mat)
    if bevel:
        md = ob.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 3; md.limit_method = 'ANGLE'
        md.angle_limit = math.radians(50)
    return ob
top = extrude_poly('desk_top', racetrack(5.6, 1.8, 0.9), 0.70, 0.76, M_white, bevel=0.012); top.location = DESK
for x in (-1.6, 1.6):
    box(f'desk_ped{x}', (0.5, 1.0, 0.7), (DESK.x + x, DESK.y, 0.35), mat=M_white, bevel=0.06, segs=4)
glow = extrude_poly('desk_glow', racetrack(5.3, 1.5, 0.75), 0.675, 0.69, M_led_floor); glow.location = DESK
cylinder('holo_base', 0.36, 0.025, (DESK.x, DESK.y, 0.775), mat=M_black_glass, segs=96)
torus('holo_ring', 0.33, 0.007, (DESK.x, DESK.y, 0.79), mat=M_cyan, major=128, minor=8)
torus('holo_ring2', 0.22, 0.004, (DESK.x, DESK.y, 0.79), mat=M_cyan, major=96, minor=8)

def chair(name, loc, yaw):
    # molded shell: closed side profile swept across the width
    prof_line = [(0.27, 0.46), (0.05, 0.47), (-0.16, 0.45), (-0.24, 0.52), (-0.28, 0.72), (-0.31, 0.95)]
    th = 0.035
    outer = [(y, z) for y, z in prof_line]; inner = [(y + th * 0.3, z - th) for y, z in reversed(prof_line)]
    bm = bmesh.new(); W = 0.54; rings = []
    for xx in (-W / 2, W / 2):
        rings.append([bm.verts.new((xx, y, z)) for y, z in outer + inner])
    m = len(rings[0])
    for j in range(m):
        bm.faces.new((rings[0][j], rings[0][(j + 1) % m], rings[1][(j + 1) % m], rings[1][j]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[1])
    shell = mesh_from_bm(name + '_shell', bm, M_leather)
    md = shell.modifiers.new('bev', 'BEVEL'); md.width = 0.016; md.segments = 4; md.limit_method = 'ANGLE'
    sd = shell.modifiers.new('sub', 'SUBSURF'); sd.levels = 1; sd.render_levels = 2
    for p_ in shell.data.polygons: p_.use_smooth = True
    col = cylinder(name + '_col', 0.028, 0.42, (0, -0.02, 0.24), mat=M_steel, segs=24)
    base = cylinder(name + '_base', 0.3, 0.025, (0, -0.02, 0.03), mat=M_steel, segs=48)
    for o in (shell, col, base):
        mm = Matrix.Translation(Vector(loc)) @ Matrix.Rotation(yaw, 4, 'Z')
        o.matrix_world = mm @ o.matrix_world
for i, x in enumerate((-1.8, 0, 1.8)):
    chair(f'chA{i}', (DESK.x + x, DESK.y - 1.3, 0), 0.0 + random.uniform(-0.15, 0.15))
    chair(f'chB{i}', (DESK.x + x, DESK.y + 1.3, 0), math.pi + random.uniform(-0.15, 0.15))
chair('chL', (DESK.x - 3.45, DESK.y, 0), -math.pi / 2); chair('chR', (DESK.x + 3.45, DESK.y, 0), math.pi / 2)

# lounge: curved sofa facing the window + round marble table
pts = [arc_pt(10.6, 122 + 30 * k / 40, 0.0) for k in range(41)]
prof = [(-0.45, 0.0), (0.45, 0.0), (0.45, 0.42), (-0.3, 0.42), (-0.3, 0.82), (-0.45, 0.82)]
sofa = sweep('sofa', [tuple(p) for p in pts], prof, mat=M_velvet, smooth=False)
md = sofa.modifiers.new('bev', 'BEVEL'); md.width = 0.06; md.segments = 4; md.limit_method = 'ANGLE'
p = arc_pt(12.0, 137); cylinder('ltable', 0.55, 0.04, (p.x, p.y, 0.42), mat=M_marble, segs=96)
cylinder('ltable_ped', 0.12, 0.4, (p.x, p.y, 0.2), mat=M_steel, segs=32)

# meeting room (glass box) on the right
for (cx, cy, sx, sy) in ((9.4, -3.2, 6.4, 0.02), (6.2, -5.35, 0.02, 4.3)):
    box('meet_glass', (sx, sy, H), (cx, cy, H / 2), mat=M_glass)
    box('meet_frost', (sx + 0.01 if sy < 0.1 else 0.03, sy + 0.01 if sx < 0.1 else 0.03, 0.35), (cx, cy, 1.15), mat=M_frost)
cylinder('meet_table', 0.9, 0.05, (9.4, -5.3, 0.74), mat=M_wood, segs=96)
cylinder('meet_ped', 0.15, 0.72, (9.4, -5.3, 0.36), mat=M_steel)
torus('meet_light', 0.7, 0.02, (9.4, -5.3, 2.6), mat=M_halo, major=128)
for k in range(5):
    a = 2 * math.pi * k / 5; chair(f'mch{k}', (9.4 + 1.35 * math.cos(a), -5.3 + 1.35 * math.sin(a), 0), a + math.pi / 2)

# ---------------------------------------------------------------- vegetation (leaves built as one mesh)
def leaf_cloud(name, centers, count, size=(0.05, 0.14), spread=0.6, wall=None):
    bm = bmesh.new(); lv = bm.faces.layers.float.new('lv'); rnd = random.Random(hash(name) & 0xffff)
    for k in range(count):
        if wall:
            (x0, x1, z0, z1, y) = wall
            pos = Vector((rnd.uniform(x0, x1), y + rnd.uniform(0.0, 0.18), rnd.uniform(z0, z1)))
            nrm = Vector((rnd.uniform(-0.6, 0.6), 1.0, rnd.uniform(-0.3, 0.6))).normalized()
        else:
            c, r = rnd.choice(centers)
            d = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 0.8))).normalized()
            pos = Vector(c) + d * r * (rnd.random() ** 0.35)
            nrm = (d + Vector((rnd.uniform(-0.5, 0.5), rnd.uniform(-0.5, 0.5), 0.4))).normalized()
        w = size[0] * rnd.uniform(0.7, 1.3); L = size[1] * rnd.uniform(0.7, 1.4)
        up = Vector((0, 0, 1)) if abs(nrm.z) < 0.9 else Vector((1, 0, 0))
        t = nrm.cross(up).normalized(); b = t.cross(nrm).normalized()
        rot = rnd.uniform(0, 2 * math.pi); tt = t * math.cos(rot) + b * math.sin(rot); bb = nrm.cross(tt)
        v = [bm.verts.new(pos), bm.verts.new(pos + tt * w + bb * L * 0.45 + nrm * 0.01),
             bm.verts.new(pos + bb * L + nrm * 0.02), bm.verts.new(pos - tt * w + bb * L * 0.45 + nrm * 0.01)]
        f = bm.faces.new(v); f[lv] = rnd.random()
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); link(ob); me.materials.append(M_leaf)
    return ob
def tree(name, base, h=3.1, cr=0.95):
    p = Vector(base)
    cylinder(name + '_pot', 0.55, 0.7, (p.x, p.y, 0.35), mat=M_planter, segs=64)
    cylinder(name + '_soil', 0.5, 0.02, (p.x, p.y, 0.69), mat=M_soil, segs=48)
    path = [(p.x + 0.12 * math.sin(k * 0.7), p.y + 0.08 * math.cos(k * 0.9), 0.6 + (h - 0.9) * k / 8) for k in range(9)]
    sweep(name + '_trunk', path, circle_profile(0.05, 10), mat=M_wood)
    top = Vector(path[-1])
    centers = [((top.x + random.uniform(-0.5, 0.5), top.y + random.uniform(-0.5, 0.5), top.z + random.uniform(-0.3, 0.4)), cr * random.uniform(0.5, 0.8)) for _ in range(6)]
    leaf_cloud(name + '_leaves', centers, 2600)
p = arc_pt(12.2, 105); tree('treeA', (p.x, p.y, 0))
p = arc_pt(12.2, 70); tree('treeB', (p.x, p.y, 0), h=2.8, cr=0.85)
p = arc_pt(12.1, 160); tree('treeC', (p.x, p.y, 0), h=3.0, cr=0.9)
# living green wall on the core, left of the screen
box('greenwall_back', (6.6, 0.1, H), (-9.4, YCORE + 0.06, H / 2), mat=M_soil)
leaf_cloud('greenwall', None, 9000, size=(0.045, 0.12), wall=(-12.7, -6.1, 0.05, H - 0.1, YCORE + 0.1))
box('greenwall_light', (6.6, 0.05, 0.05), (-9.4, YCORE + 0.7, H - 0.05), mat=M_led)

# ---------------------------------------------------------------- lights (soft fills, invisible)
area_light('fill_desk', 2.2, (DESK.x, DESK.y, H - 0.05), (0, 0, 0), (1.0, 0.86, 0.72), 520, size_y=1.2)
area_light('fill_lounge', 2.0, (arc_pt(10.6, 137).x, arc_pt(10.6, 137).y, H - 0.05), (0, 0, 0), (1.0, 0.8, 0.65), 260)
area_light('fill_green', 1.0, (-9.4, YCORE + 1.0, H - 0.1), (math.radians(35), 0, 0), (1.0, 0.92, 0.8), 380, size_y=0.3, shape='RECTANGLE')
area_light('fill_screen', 3.0, (0, YCORE + 3.0, H - 0.1), (0, 0, 0), (0.6, 0.8, 1.0), 120, size_y=1.0)

# ---------------------------------------------------------------- the city 360 m below
Z0 = -360.0
fog = (0.16, 0.07, 0.075)
cm = city_material('city', lit=0.35, strength=3.0, fog=fog, fog_dist=9000, bay=2.6, floor_h=3.8, warm=(1.0, 0.48, 0.16), cool=(0.62, 0.72, 1.0), body=(0.018, 0.02, 0.028))
build_city('city', cm, seed=4, radius=6000, clear=200, center=(0, -8), z0=Z0, hmin=10, hmax=80, downtown=1500, tall_max=300)
street_ground('streets', z=Z0, size=40000, fog=fog, fog_dist=12000, strength=7.0, sparkle=1.0)
# neighbouring supertalls at our height
tm = city_material('towers', lit=0.26, strength=2.2, fog=fog, fog_dist=9000, bay=2.4, floor_h=4.2,
                   cool=(0.75, 0.82, 1.0), warm=(1.0, 0.62, 0.32))
rnd = random.Random(11)
bm = bmesh.new(); bid = bm.faces.layers.float.new('bid')
crowns = []
for k in range(14):
    a = rnd.uniform(0, 2 * math.pi); d = rnd.uniform(380, 1900)
    x, y = d * math.cos(a), d * math.sin(a)
    if y < 0 and abs(x) < 300: continue
    h = rnd.uniform(260, 560); sx = rnd.uniform(30, 55); sy = rnd.uniform(30, 55)
    res = bmesh.ops.create_cube(bm, size=1.0); vs = res['verts']
    bmesh.ops.scale(bm, vec=Vector((sx, sy, h)), verts=vs); bmesh.ops.translate(bm, vec=Vector((x, y, Z0 + h / 2)), verts=vs)
    val = rnd.random() * 100
    for f in {f for v in vs for f in v.link_faces}: f[bid] = val
    crowns.append((x, y, Z0 + h, max(sx, sy)))
me = bpy.data.meshes.new('neighbours'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('neighbours', me); link(ob); me.materials.append(tm)
crown_cols = [(1.0, 0.25, 0.5), (0.35, 0.9, 1.0), (1.0, 0.65, 0.25), (0.6, 0.4, 1.0)]
for i, (x, y, z, w) in enumerate(crowns):
    col = crown_cols[i % len(crown_cols)]
    box(f'crown{i}', (w + 1, w + 1, 1.2), (x, y, z + 0.6), mat=emission(f'cr{i}', col, 18))
    box(f'blink{i}', (1.5, 1.5, 1.5), (x, y, z + 8), mat=emission(f'bl{i}', (1.0, 0.1, 0.05), 60))

gradient_world([(-1.0, (0.02, 0.012, 0.02)), (-0.03, (0.14, 0.06, 0.08)), (0.0, (0.22, 0.09, 0.12)),
                (0.03, (0.12, 0.06, 0.16)), (0.12, (0.04, 0.035, 0.13)), (0.35, (0.012, 0.016, 0.06)), (1.0, (0.003, 0.005, 0.02))],
               stars=1.4, strength=1.0)

# ---------------------------------------------------------------- camera
cd = bpy.data.cameras.new('cam'); cd.clip_start = 0.05; cd.clip_end = 200000
cam = bpy.data.objects.new('cam', cd); link(cam); s.camera = cam; cam.location = CAM
if A.persp is not None:
    cd.lens = 18; cd.sensor_width = 36
    az = math.radians(A.persp)
    cam.rotation_euler = Euler((math.radians(90), 0, -az), 'XYZ')
else:
    cd.type = 'PANO'
    try:
        cd.panorama_type = 'EQUIRECTANGULAR'
    except Exception:
        s.camera.data.cycles.panorama_type = 'EQUIRECTANGULAR'
    cd.latitude_min = -math.radians(A.lat); cd.latitude_max = math.radians(A.lat)
    cd.longitude_min = -math.pi; cd.longitude_max = math.pi
    cam.rotation_euler = Euler((math.radians(90), 0, 0), 'XYZ')

if A.depth:
    dm = bpy.data.materials.new('depth'); n, l = nodes(dm)
    for k in list(n):
        if k.type != 'OUTPUT_MATERIAL': n.remove(k)
    cdn = n.new('ShaderNodeCameraData'); dv = n.new('ShaderNodeMath'); dv.operation = 'DIVIDE'
    l.new(cdn.outputs['View Distance'], dv.inputs[0]); dv.inputs[1].default_value = 40.0
    e = n.new('ShaderNodeEmission'); l.new(dv.outputs[0], e.inputs['Color']); l.new(e.outputs[0], n['Material Output'].inputs['Surface'])
    s.view_layers[0].material_override = dm
    s.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.0
    s.cycles.samples = 4; s.cycles.use_denoising = False; s.cycles.max_bounces = 0
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.view_settings.exposure = 0
    s.render.filter_size = 0.01
    try: s.display_settings.display_device = 'sRGB'
    except Exception: pass
    s.sequencer_colorspace_settings.name = 'Non-Color' if False else s.sequencer_colorspace_settings.name

s.render.filepath = A.out
t0 = time.time(); bpy.ops.render.render(write_still=True)
print('RENDER_DONE', A.out, round(time.time() - t0, 1), 's')
