# Shared Blender helpers for the NIMBO renders.
import bpy, bmesh, math, random
from mathutils import Vector, Matrix

def reset(engine_samples=64, res=(1280, 720), look='AgX - Punchy', exposure=0.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'
    s.cycles.samples = engine_samples
    s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = 0.02
    s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'
    try: s.cycles.denoising_prefilter = 'ACCURATE'
    except Exception: pass
    s.cycles.max_bounces = 8; s.cycles.diffuse_bounces = 3; s.cycles.glossy_bounces = 4
    s.cycles.transmission_bounces = 8; s.cycles.transparent_max_bounces = 16
    s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = False
    s.cycles.blur_glossy = 1.0
    s.render.resolution_x, s.render.resolution_y = res; s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = look
    s.view_settings.exposure = exposure
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_depth = '16'
    s.render.film_transparent = False
    return s

def link(ob):
    bpy.context.scene.collection.objects.link(ob); return ob

def mesh_from_bm(name, bm, mat=None, smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new(name, me); link(ob)
    if mat: me.materials.append(mat)
    return ob

def nodes(mat):
    mat.use_nodes = True
    return mat.node_tree.nodes, mat.node_tree.links

def principled(name, base=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, emit=None, strength=0.0, coat=0.0, spec=0.5, sheen=0.0, alpha=1.0, transmission=0.0, ior=1.45):
    m = bpy.data.materials.new(name); n, l = nodes(m)
    p = n["Principled BSDF"]
    p.inputs['Base Color'].default_value = (*base, 1)
    p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    p.inputs['Specular IOR Level'].default_value = spec; p.inputs['Coat Weight'].default_value = coat
    p.inputs['Sheen Weight'].default_value = sheen; p.inputs['Alpha'].default_value = alpha
    p.inputs['Transmission Weight'].default_value = transmission; p.inputs['IOR'].default_value = ior
    if emit:
        p.inputs['Emission Color'].default_value = (*emit, 1); p.inputs['Emission Strength'].default_value = strength
    return m

def emission(name, color, strength):
    m = bpy.data.materials.new(name); n, l = nodes(m)
    for k in list(n):
        if k.type != 'OUTPUT_MATERIAL': n.remove(k)
    e = n.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*color, 1); e.inputs['Strength'].default_value = strength
    l.new(e.outputs[0], n['Material Output'].inputs['Surface'])
    return m

def thin_glass(name, tint=(0.9, 0.95, 1.0), refl=0.08, rough=0.0):
    """Architectural glass that does not refract: transparent + fresnel glossy (fast, low noise)."""
    m = bpy.data.materials.new(name); n, l = nodes(m)
    for k in list(n):
        if k.type != 'OUTPUT_MATERIAL': n.remove(k)
    tr = n.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (*tint, 1)
    gl = n.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = rough
    lw = n.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.12
    mth = n.new('ShaderNodeMath'); mth.operation = 'MULTIPLY_ADD'
    mth.inputs[1].default_value = 1.0 - refl; mth.inputs[2].default_value = refl
    l.new(lw.outputs['Fresnel'], mth.inputs[0])
    mix = n.new('ShaderNodeMixShader'); l.new(mth.outputs[0], mix.inputs[0])
    l.new(tr.outputs[0], mix.inputs[1]); l.new(gl.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], n['Material Output'].inputs['Surface'])
    return m

def box(name, size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, bevel=0.0, segs=3):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    ob = mesh_from_bm(name, bm, mat)
    ob.location = loc; ob.rotation_euler = rot
    if bevel > 0:
        md = ob.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = segs; md.limit_method = 'ANGLE'
        md.harden_normals = False
        for p in ob.data.polygons: p.use_smooth = True
    return ob

def cylinder(name, r, h, loc=(0, 0, 0), mat=None, segs=64, rot=(0, 0, 0), smooth=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r, radius2=r, depth=h)
    ob = mesh_from_bm(name, bm, mat, smooth=smooth); ob.location = loc; ob.rotation_euler = rot
    return ob

def torus(name, R, r, loc=(0, 0, 0), mat=None, major=128, minor=16, rot=(0, 0, 0)):
    bm = bmesh.new(); verts = []
    for i in range(major):
        a = 2 * math.pi * i / major; ring = []
        for j in range(minor):
            b = 2 * math.pi * j / minor
            x = (R + r * math.cos(b)) * math.cos(a); y = (R + r * math.cos(b)) * math.sin(a); z = r * math.sin(b)
            ring.append(bm.verts.new((x, y, z)))
        verts.append(ring)
    for i in range(major):
        for j in range(minor):
            bm.faces.new((verts[i][j], verts[(i + 1) % major][j], verts[(i + 1) % major][(j + 1) % minor], verts[i][(j + 1) % minor]))
    ob = mesh_from_bm(name, bm, mat, smooth=True); ob.location = loc; ob.rotation_euler = rot
    return ob

def sweep(name, path, profile, mat=None, closed=False, smooth=True):
    """Sweep a 2D profile [(u,v)...] along a 3D polyline; profile in the plane (side, up)."""
    bm = bmesh.new(); rings = []
    n = len(path)
    for i, p in enumerate(path):
        p = Vector(p)
        a = Vector(path[max(i - 1, 0)]); b = Vector(path[min(i + 1, n - 1)])
        if closed: a = Vector(path[(i - 1) % n]); b = Vector(path[(i + 1) % n])
        t = (b - a).normalized(); up = Vector((0, 0, 1))
        side = t.cross(up)
        if side.length < 1e-4: side = Vector((1, 0, 0))
        side.normalize(); up2 = side.cross(t).normalized()
        rings.append([bm.verts.new(p + side * u + up2 * v) for (u, v) in profile])
    m = len(profile); last = n if closed else n - 1
    for i in range(last):
        r0, r1 = rings[i], rings[(i + 1) % n]
        for j in range(m):
            bm.faces.new((r0[j], r0[(j + 1) % m], r1[(j + 1) % m], r1[j]))
    if not closed:
        bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
    return mesh_from_bm(name, bm, mat, smooth=smooth)

def rounded_rect_profile(w, h, r, segs=4):
    pts = []
    corners = [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]
    for cx, cy, a0 in corners:
        for k in range(segs + 1):
            a = math.radians(a0 + 90 * k / segs); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def circle_profile(r, segs=12):
    return [(r * math.cos(2 * math.pi * k / segs), r * math.sin(2 * math.pi * k / segs)) for k in range(segs)]

def look_at(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

def area_light(name, size, loc, rot, color, power, visible=False, shape='RECTANGLE', size_y=None):
    ld = bpy.data.lights.new(name, 'AREA'); ld.shape = shape; ld.size = size
    if size_y: ld.size_y = size_y
    ld.color = color; ld.energy = power
    ob = bpy.data.objects.new(name, ld); link(ob); ob.location = loc; ob.rotation_euler = rot
    ob.visible_camera = visible; ob.visible_glossy = True
    return ob

# --------------------------------------------------------------------------------------------
# Procedural city (single mesh) with emissive windows and atmospheric fade.
def city_material(name, warm=(1.0, 0.62, 0.32), cool=(0.62, 0.78, 1.0), lit=0.45, strength=4.0,
                  fog=(0.05, 0.05, 0.12), fog_dist=4000.0, body=(0.02, 0.022, 0.03), floor_h=3.6, bay=2.4):
    m = bpy.data.materials.new(name); n, l = nodes(m)
    p = n["Principled BSDF"]; p.inputs['Base Color'].default_value = (*body, 1)
    p.inputs['Roughness'].default_value = 0.35; p.inputs['Metallic'].default_value = 0.3
    geo = n.new('ShaderNodeNewGeometry'); sep = n.new('ShaderNodeSeparateXYZ'); l.new(geo.outputs['Position'], sep.inputs[0])
    attr = n.new('ShaderNodeAttribute'); attr.attribute_name = 'bid'
    # horizontal coordinate = x + y (works for axis aligned boxes)
    hsum = n.new('ShaderNodeMath'); hsum.operation = 'ADD'; l.new(sep.outputs['X'], hsum.inputs[0]); l.new(sep.outputs['Y'], hsum.inputs[1])
    hs = n.new('ShaderNodeMath'); hs.operation = 'DIVIDE'; l.new(hsum.outputs[0], hs.inputs[0]); hs.inputs[1].default_value = bay
    vs = n.new('ShaderNodeMath'); vs.operation = 'DIVIDE'; l.new(sep.outputs['Z'], vs.inputs[0]); vs.inputs[1].default_value = floor_h
    fh = n.new('ShaderNodeMath'); fh.operation = 'FLOOR'; l.new(hs.outputs[0], fh.inputs[0])
    fv = n.new('ShaderNodeMath'); fv.operation = 'FLOOR'; l.new(vs.outputs[0], fv.inputs[0])
    comb = n.new('ShaderNodeCombineXYZ'); l.new(fh.outputs[0], comb.inputs[0]); l.new(fv.outputs[0], comb.inputs[1]); l.new(attr.outputs['Fac'], comb.inputs[2])
    wn = n.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '3D'; l.new(comb.outputs[0], wn.inputs['Vector'])
    # lit?
    # per-building occupancy: some towers almost dark, others busy
    bw = n.new('ShaderNodeTexWhiteNoise'); bw.noise_dimensions = '1D'; l.new(attr.outputs['Fac'], bw.inputs['W'])
    occ = n.new('ShaderNodeMapRange'); l.new(bw.outputs['Value'], occ.inputs['Value'])
    occ.inputs['To Min'].default_value = 1.0 - lit * 0.25; occ.inputs['To Max'].default_value = 1.0 - min(0.95, lit * 1.6)
    gt = n.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; l.new(wn.outputs['Value'], gt.inputs[0]); l.new(occ.outputs[0], gt.inputs[1])
    # window mask
    frh = n.new('ShaderNodeMath'); frh.operation = 'FRACT'; l.new(hs.outputs[0], frh.inputs[0])
    frv = n.new('ShaderNodeMath'); frv.operation = 'FRACT'; l.new(vs.outputs[0], frv.inputs[0])
    def band(src, lo, hi):
        a = n.new('ShaderNodeMath'); a.operation = 'GREATER_THAN'; l.new(src.outputs[0], a.inputs[0]); a.inputs[1].default_value = lo
        b = n.new('ShaderNodeMath'); b.operation = 'LESS_THAN'; l.new(src.outputs[0], b.inputs[0]); b.inputs[1].default_value = hi
        c = n.new('ShaderNodeMath'); c.operation = 'MULTIPLY'; l.new(a.outputs[0], c.inputs[0]); l.new(b.outputs[0], c.inputs[1]); return c
    bh = band(frh, 0.14, 0.86); bv = band(frv, 0.3, 0.82)
    mask = n.new('ShaderNodeMath'); mask.operation = 'MULTIPLY'; l.new(bh.outputs[0], mask.inputs[0]); l.new(bv.outputs[0], mask.inputs[1])
    mask2 = n.new('ShaderNodeMath'); mask2.operation = 'MULTIPLY'; l.new(mask.outputs[0], mask2.inputs[0]); l.new(gt.outputs[0], mask2.inputs[1])
    # color variation
    wn2 = n.new('ShaderNodeTexWhiteNoise'); wn2.noise_dimensions = '3D'
    comb2 = n.new('ShaderNodeCombineXYZ'); l.new(fv.outputs[0], comb2.inputs[0]); l.new(attr.outputs['Fac'], comb2.inputs[1]); comb2.inputs[2].default_value = 3.7
    l.new(comb2.outputs[0], wn2.inputs['Vector'])
    mixc = n.new('ShaderNodeMix'); mixc.data_type = 'RGBA'; l.new(wn2.outputs['Value'], mixc.inputs['Factor'])
    mixc.inputs['A'].default_value = (*warm, 1); mixc.inputs['B'].default_value = (*cool, 1)
    # brightness variation
    br = n.new('ShaderNodeMath'); br.operation = 'MULTIPLY_ADD'; l.new(wn.outputs['Value'], br.inputs[0]); br.inputs[1].default_value = strength; br.inputs[2].default_value = 0.0
    st = n.new('ShaderNodeMath'); st.operation = 'MULTIPLY'; l.new(mask2.outputs[0], st.inputs[0]); l.new(br.outputs[0], st.inputs[1])
    l.new(mixc.outputs['Result'], p.inputs['Emission Color']); l.new(st.outputs[0], p.inputs['Emission Strength'])
    # atmospheric fade: mix toward fog emission with ray length
    lp = n.new('ShaderNodeLightPath')
    fd = n.new('ShaderNodeMath'); fd.operation = 'DIVIDE'; l.new(lp.outputs['Ray Length'], fd.inputs[0]); fd.inputs[1].default_value = fog_dist
    fc = n.new('ShaderNodeMath'); fc.operation = 'MINIMUM'; l.new(fd.outputs[0], fc.inputs[0]); fc.inputs[1].default_value = 0.92
    fe = n.new('ShaderNodeEmission'); fe.inputs['Color'].default_value = (*fog, 1); fe.inputs['Strength'].default_value = 1.0
    mx = n.new('ShaderNodeMixShader'); l.new(fc.outputs[0], mx.inputs[0]); l.new(p.outputs[0], mx.inputs[1]); l.new(fe.outputs[0], mx.inputs[2])
    l.new(mx.outputs[0], n['Material Output'].inputs['Surface'])
    return m

def build_city(name, mat, seed=1, radius=3500, clear=120, center=(0, 0), z0=0.0, hmin=10, hmax=90,
               downtown=1200, tall_max=380, block=140.0, street=22.0, skip=None, **_):
    """Grid city: blocks subdivided into lots; heights grow toward a downtown core."""
    rnd = random.Random(seed); bm = bmesh.new()
    bid = bm.faces.layers.float.new('bid')
    nb = int(radius / block) + 1; placed = 0
    for i in range(-nb, nb + 1):
        for j in range(-nb, nb + 1):
            cx = center[0] + i * block; cy = center[1] + j * block
            d = math.hypot(cx - center[0], cy - center[1])
            if d > radius or d < clear: continue
            if skip and skip(cx, cy): continue
            if rnd.random() < 0.06: continue  # parks / plazas
            inner = block - street
            nx = rnd.choice([1, 2, 2, 3]); ny = rnd.choice([1, 2, 2, 3])
            lw = inner / nx; lh = inner / ny
            k = math.exp(-d / downtown)
            for a in range(nx):
                for b in range(ny):
                    if rnd.random() < 0.08: continue
                    sx = lw * rnd.uniform(0.62, 0.92); sy = lh * rnd.uniform(0.62, 0.92)
                    h = rnd.uniform(hmin, hmax) * (0.35 + 1.6 * k) * rnd.uniform(0.6, 1.25)
                    if rnd.random() < 0.06 * (0.3 + 2 * k): h = rnd.uniform(hmax, tall_max) * (0.5 + k)
                    x = cx - inner / 2 + lw * (a + 0.5); y = cy - inner / 2 + lh * (b + 0.5)
                    res = bmesh.ops.create_cube(bm, size=1.0); vs = res['verts']
                    bmesh.ops.scale(bm, vec=Vector((sx, sy, h)), verts=vs)
                    bmesh.ops.translate(bm, vec=Vector((x, y, z0 + h / 2)), verts=vs)
                    val = rnd.random() * 100
                    for f in {f for v in vs for f in v.link_faces}: f[bid] = val
                    placed += 1
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); link(ob); me.materials.append(mat)
    print('city', name, 'buildings', placed)
    return ob

def street_ground(name, z=0.0, size=16000, fog=(0.05, 0.05, 0.12), fog_dist=4000.0, block=140.0, warm=(1.0, 0.55, 0.22),
                  strength=6.0, sparkle=1.0, cool=(0.7, 0.8, 1.0)):
    m = bpy.data.materials.new(name); n, l = nodes(m)
    p = n["Principled BSDF"]; p.inputs['Base Color'].default_value = (0.012, 0.011, 0.013, 1); p.inputs['Roughness'].default_value = 0.55
    geo = n.new('ShaderNodeNewGeometry'); sep = n.new('ShaderNodeSeparateXYZ'); l.new(geo.outputs['Position'], sep.inputs[0])
    def line(axis, period, width):
        d = n.new('ShaderNodeMath'); d.operation = 'DIVIDE'; l.new(sep.outputs[axis], d.inputs[0]); d.inputs[1].default_value = period
        f = n.new('ShaderNodeMath'); f.operation = 'PINGPONG'; l.new(d.outputs[0], f.inputs[0]); f.inputs[1].default_value = 0.5
        t = n.new('ShaderNodeMath'); t.operation = 'LESS_THAN'; l.new(f.outputs[0], t.inputs[0]); t.inputs[1].default_value = width
        return t
    def mx(a, b):
        o = n.new('ShaderNodeMath'); o.operation = 'MAXIMUM'; l.new(a.outputs[0], o.inputs[0]); l.new(b.outputs[0], o.inputs[1]); return o
    streets = mx(line('X', block, 0.018), line('Y', block, 0.018))
    arter = mx(line('X', block * 7, 0.006), line('Y', block * 7, 0.006))
    # sparkles: 9 m cells, lit by white noise, density by large-scale district noise
    sc = n.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; l.new(geo.outputs['Position'], sc.inputs[0]); sc.inputs['Scale'].default_value = 1 / 9.0
    fl = n.new('ShaderNodeVectorMath'); fl.operation = 'FLOOR'; l.new(sc.outputs[0], fl.inputs[0])
    wn = n.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '3D'; l.new(fl.outputs[0], wn.inputs['Vector'])
    dn = n.new('ShaderNodeTexNoise'); dn.inputs['Scale'].default_value = 0.0009; dn.inputs['Detail'].default_value = 6
    l.new(geo.outputs['Position'], dn.inputs['Vector'])
    thr = n.new('ShaderNodeMapRange'); l.new(dn.outputs['Fac'], thr.inputs['Value'])
    thr.inputs['From Min'].default_value = 0.35; thr.inputs['From Max'].default_value = 0.7
    thr.inputs['To Min'].default_value = 0.985; thr.inputs['To Max'].default_value = 0.80
    gt = n.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; l.new(wn.outputs['Value'], gt.inputs[0]); l.new(thr.outputs[0], gt.inputs[1])
    spk = n.new('ShaderNodeMath'); spk.operation = 'MULTIPLY'; l.new(gt.outputs[0], spk.inputs[0]); spk.inputs[1].default_value = sparkle * strength * 0.8
    # colours
    cmix = n.new('ShaderNodeMix'); cmix.data_type = 'RGBA'; l.new(wn.outputs['Color'], cmix.inputs['Factor'])
    cmix.inputs['A'].default_value = (*warm, 1); cmix.inputs['B'].default_value = (*cool, 1)
    st = n.new('ShaderNodeMath'); st.operation = 'MULTIPLY'; l.new(streets.outputs[0], st.inputs[0]); st.inputs[1].default_value = strength * 0.55
    at = n.new('ShaderNodeMath'); at.operation = 'MULTIPLY'; l.new(arter.outputs[0], at.inputs[0]); at.inputs[1].default_value = strength * 1.6
    tot = n.new('ShaderNodeMath'); tot.operation = 'ADD'; l.new(st.outputs[0], tot.inputs[0]); l.new(at.outputs[0], tot.inputs[1])
    tot2 = n.new('ShaderNodeMath'); tot2.operation = 'ADD'; l.new(tot.outputs[0], tot2.inputs[0]); l.new(spk.outputs[0], tot2.inputs[1])
    selc = n.new('ShaderNodeMix'); selc.data_type = 'RGBA'; l.new(gt.outputs[0], selc.inputs['Factor'])
    selc.inputs['A'].default_value = (*warm, 1); l.new(cmix.outputs['Result'], selc.inputs['B'])
    l.new(selc.outputs['Result'], p.inputs['Emission Color']); l.new(tot2.outputs[0], p.inputs['Emission Strength'])
    lp = n.new('ShaderNodeLightPath')
    fd = n.new('ShaderNodeMath'); fd.operation = 'DIVIDE'; l.new(lp.outputs['Ray Length'], fd.inputs[0]); fd.inputs[1].default_value = fog_dist
    fp = n.new('ShaderNodeMath'); fp.operation = 'POWER'; l.new(fd.outputs[0], fp.inputs[0]); fp.inputs[1].default_value = 1.4
    fc = n.new('ShaderNodeMath'); fc.operation = 'MINIMUM'; l.new(fp.outputs[0], fc.inputs[0]); fc.inputs[1].default_value = 0.97
    fe = n.new('ShaderNodeEmission'); fe.inputs['Color'].default_value = (*fog, 1)
    mix = n.new('ShaderNodeMixShader'); l.new(fc.outputs[0], mix.inputs[0]); l.new(p.outputs[0], mix.inputs[1]); l.new(fe.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], n['Material Output'].inputs['Surface'])
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=size / 2)
    ob = mesh_from_bm(name, bm, m); ob.location = (0, 0, z)
    return ob

def gradient_world(stops, stars=0.0, strength=1.0, star_seed=3.0):
    """stops: list of (elevation_sin, (r,g,b)). Elevation = normalized view dir z in [-1,1]."""
    w = bpy.data.worlds.new('sky'); bpy.context.scene.world = w
    w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links
    bg = n['Background']; bg.inputs['Strength'].default_value = strength
    tc = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'], sep.inputs[0])
    # Generated for world = normalized direction
    mr = n.new('ShaderNodeMapRange'); l.new(sep.outputs['Z'], mr.inputs['Value'])
    mr.inputs['From Min'].default_value = -1; mr.inputs['From Max'].default_value = 1
    ramp = n.new('ShaderNodeValToRGB'); l.new(mr.outputs[0], ramp.inputs[0])
    cr = ramp.color_ramp; cr.interpolation = 'B_SPLINE'
    pos = [((z + 1) / 2, c) for z, c in stops]
    cr.elements[0].position = pos[0][0]; cr.elements[0].color = (*pos[0][1], 1)
    cr.elements[1].position = pos[-1][0]; cr.elements[1].color = (*pos[-1][1], 1)
    for p_, c in pos[1:-1]:
        e = cr.elements.new(p_); e.color = (*c, 1)
    out_col = ramp.outputs['Color']
    if stars > 0:
        sc = n.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; l.new(tc.outputs['Generated'], sc.inputs[0]); sc.inputs['Scale'].default_value = 900
        fl = n.new('ShaderNodeVectorMath'); fl.operation = 'FLOOR'; l.new(sc.outputs[0], fl.inputs[0])
        wn = n.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '3D'; l.new(fl.outputs[0], wn.inputs['Vector'])
        th = n.new('ShaderNodeMath'); th.operation = 'GREATER_THAN'; l.new(wn.outputs['Value'], th.inputs[0]); th.inputs[1].default_value = 0.9988
        up = n.new('ShaderNodeMath'); up.operation = 'GREATER_THAN'; l.new(sep.outputs['Z'], up.inputs[0]); up.inputs[1].default_value = 0.12
        mm = n.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; l.new(th.outputs[0], mm.inputs[0]); l.new(up.outputs[0], mm.inputs[1])
        ms = n.new('ShaderNodeMath'); ms.operation = 'MULTIPLY'; l.new(mm.outputs[0], ms.inputs[0]); ms.inputs[1].default_value = stars
        add = n.new('ShaderNodeMix'); add.data_type = 'RGBA'; add.blend_type = 'ADD'; add.inputs['Factor'].default_value = 1.0
        l.new(ramp.outputs['Color'], add.inputs['A'])
        cmb = n.new('ShaderNodeCombineColor'); l.new(ms.outputs[0], cmb.inputs[0]); l.new(ms.outputs[0], cmb.inputs[1]); l.new(ms.outputs[0], cmb.inputs[2])
        l.new(cmb.outputs[0], add.inputs['B']); out_col = add.outputs['Result']
    l.new(out_col, bg.inputs['Color'])
    return w
