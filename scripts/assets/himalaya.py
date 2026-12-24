"""Renders the expedition pictures: separate depth layers with alpha, and whole views. Original work, no external assets.
Usage: blender -b -P scripts/assets/himalaya.py -- <terrain-dir> <out-dir> [--scale 1.0] [--samples 96] [--only name,name]"""
import math
import random
import sys

import bpy
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = argv[0], argv[1]
opt = lambda name, default: argv[argv.index(name) + 1] if name in argv else default
SCALE, SAMPLES = float(opt('--scale', 1)), int(opt('--samples', 96))
ONLY = set(filter(None, opt('--only', '').split(',')))

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'
prefs.get_devices()
for d in prefs.devices:
    d.use = True
scene.render.engine = 'CYCLES'
scene.cycles.device = 'GPU'
scene.cycles.samples = SAMPLES
scene.cycles.use_adaptive_sampling = True
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'

world = bpy.data.worlds.new('World')
scene.world = world
world.use_nodes = True
background = world.node_tree.nodes['Background']
sun = bpy.data.objects.new('Sun', bpy.data.lights.new('Sun', 'SUN'))
scene.collection.objects.link(sun)
camera = bpy.data.objects.new('Camera', bpy.data.cameras.new('Camera'))
scene.collection.objects.link(camera)
scene.camera = camera
camera.data.clip_end = 500


def material(name, build):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    nodes.clear()
    out = nodes.new('ShaderNodeOutputMaterial')
    links.new(build(nodes, links), out.inputs['Surface'])
    return m


HAZE = {'colour': (0.55, 0.68, 0.84, 1), 'near': 14.0, 'far': 95.0, 'top': 9.0}
haze_nodes = []


def with_haze(n, l, shader, strength=1.0):
    """Air between the eye and the thing: grows with distance, thins out with height."""
    cam = n.new('ShaderNodeCameraData')
    geo = n.new('ShaderNodeNewGeometry')
    xyz = n.new('ShaderNodeSeparateXYZ')
    l.new(geo.outputs['Position'], xyz.inputs[0])
    dist = n.new('ShaderNodeMapRange')
    l.new(cam.outputs['View Distance'], dist.inputs['Value'])
    low = n.new('ShaderNodeMapRange')
    l.new(xyz.outputs['Z'], low.inputs['Value'])
    low.inputs['From Min'].default_value = -1.5
    low.inputs['To Min'].default_value = 1.0
    low.inputs['To Max'].default_value = 0.16
    mul = n.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'
    l.new(dist.outputs[0], mul.inputs[0]); l.new(low.outputs[0], mul.inputs[1])
    mul2 = n.new('ShaderNodeMath'); mul2.operation = 'MULTIPLY'; mul2.use_clamp = True
    l.new(mul.outputs[0], mul2.inputs[0]); mul2.inputs[1].default_value = strength
    glow = n.new('ShaderNodeEmission')
    mix = n.new('ShaderNodeMixShader')
    l.new(mul2.outputs[0], mix.inputs[0]); l.new(shader, mix.inputs[1]); l.new(glow.outputs[0], mix.inputs[2])
    haze_nodes.append((dist, low, glow))
    return mix.outputs[0]


def set_haze(colour, near, far, top, power=1.0):
    for dist, low, glow in haze_nodes:
        dist.inputs['From Min'].default_value = near
        dist.inputs['From Max'].default_value = far
        low.inputs['From Max'].default_value = top
        glow.inputs['Color'].default_value = (*colour, 1)
        glow.inputs['Strength'].default_value = power


def noise(n, l, scale, detail=8, rough=0.6, vector=None):
    t = n.new('ShaderNodeTexNoise')
    t.inputs['Scale'].default_value = scale
    t.inputs['Detail'].default_value = detail
    t.inputs['Roughness'].default_value = rough
    if vector:
        l.new(vector, t.inputs['Vector'])
    return t.outputs['Fac']


def ramp(n, l, value, stops):
    r = n.new('ShaderNodeValToRGB')
    while len(r.color_ramp.elements) < len(stops):
        r.color_ramp.elements.new(0.5)
    for e, (p, c) in zip(r.color_ramp.elements, stops):
        e.position = p
        e.color = (*c, 1) if len(c) == 3 else c
    l.new(value, r.inputs[0])
    return r.outputs['Color']


def alpine(line, softness=2.5, rock=((0.0, (0.055, 0.052, 0.055)), (0.5, (0.16, 0.14, 0.13)), (1.0, (0.30, 0.26, 0.23)))):
    """Snow where it can lie: high enough and not too steep. Banded rock elsewhere."""
    def build(n, l):
        geo = n.new('ShaderNodeNewGeometry')
        pos = n.new('ShaderNodeSeparateXYZ'); l.new(geo.outputs['Position'], pos.inputs[0])
        nor = n.new('ShaderNodeSeparateXYZ'); l.new(geo.outputs['Normal'], nor.inputs[0])
        coarse, fine = noise(n, l, 0.55, 6, 0.6, geo.outputs['Position']), noise(n, l, 5.0, 8, 0.7, geo.outputs['Position'])
        flat_v = n.new('ShaderNodeVectorMath'); flat_v.operation = 'MULTIPLY'
        flat_v.inputs[1].default_value = (0.32, 0.32, 1.9)
        l.new(geo.outputs['Position'], flat_v.inputs[0])
        strata = noise(n, l, 1.1, 7, 0.62, flat_v.outputs[0])
        mixv = n.new('ShaderNodeMath'); mixv.operation = 'MULTIPLY_ADD'
        l.new(strata, mixv.inputs[0]); mixv.inputs[1].default_value = 0.6
        half = n.new('ShaderNodeMath'); half.operation = 'MULTIPLY'; l.new(fine, half.inputs[0]); half.inputs[1].default_value = 0.4
        l.new(half.outputs[0], mixv.inputs[2])
        stone = ramp(n, l, mixv.outputs[0], rock)
        # snow = height term + slope term + noise
        high = n.new('ShaderNodeMapRange'); l.new(pos.outputs['Z'], high.inputs['Value'])
        high.inputs['From Min'].default_value = line - softness; high.inputs['From Max'].default_value = line + softness
        flat = n.new('ShaderNodeMapRange'); l.new(nor.outputs['Z'], flat.inputs['Value'])
        flat.inputs['From Min'].default_value = 0.20; flat.inputs['From Max'].default_value = 0.52
        add = n.new('ShaderNodeMath'); add.operation = 'MULTIPLY'; l.new(high.outputs[0], add.inputs[0]); l.new(flat.outputs[0], add.inputs[1])
        wob = n.new('ShaderNodeMath'); wob.operation = 'ADD'; l.new(add.outputs[0], wob.inputs[0])
        cn = n.new('ShaderNodeMath'); cn.operation = 'MULTIPLY_ADD'; l.new(coarse, cn.inputs[0]); cn.inputs[1].default_value = 0.55; cn.inputs[2].default_value = -0.27
        l.new(cn.outputs[0], wob.inputs[1])
        mask = n.new('ShaderNodeMapRange'); mask.interpolation_type = 'SMOOTHSTEP'; l.new(wob.outputs[0], mask.inputs['Value'])
        mask.inputs['From Min'].default_value = 0.34; mask.inputs['From Max'].default_value = 0.50
        bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.55; bump.inputs['Distance'].default_value = 0.10
        l.new(fine, bump.inputs['Height'])
        colour = n.new('ShaderNodeMix'); colour.data_type = 'RGBA'
        l.new(mask.outputs[0], colour.inputs['Factor']); l.new(stone, colour.inputs['A']); colour.inputs['B'].default_value = (0.84, 0.88, 0.93, 1)
        b = n.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = 0.72
        l.new(colour.outputs['Result'], b.inputs['Base Color']); l.new(bump.outputs[0], b.inputs['Normal'])
        return with_haze(n, l, b.outputs[0])
    return build


def forest(n, l):
    geo = n.new('ShaderNodeNewGeometry')
    v = n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 9
    l.new(geo.outputs['Position'], v.inputs['Vector'])
    patches = noise(n, l, 0.8, 6, 0.6, geo.outputs['Position'])
    trees = ramp(n, l, v.outputs['Distance'], ((0.0, (0.045, 0.085, 0.040)), (0.6, (0.012, 0.028, 0.016))))
    grass = ramp(n, l, noise(n, l, 6, 6, 0.6, geo.outputs['Position']), ((0.2, (0.11, 0.115, 0.04)), (0.8, (0.22, 0.18, 0.08))))
    m = n.new('ShaderNodeMapRange'); m.interpolation_type = 'SMOOTHSTEP'; l.new(patches, m.inputs['Value'])
    m.inputs['From Min'].default_value = 0.50; m.inputs['From Max'].default_value = 0.60
    c = n.new('ShaderNodeMix'); c.data_type = 'RGBA'
    l.new(m.outputs[0], c.inputs['Factor']); l.new(trees, c.inputs['A']); l.new(grass, c.inputs['B'])
    bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 1; bump.inputs['Distance'].default_value = 0.09; bump.invert = True
    l.new(v.outputs['Distance'], bump.inputs['Height'])
    b = n.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = 0.95
    l.new(c.outputs['Result'], b.inputs['Base Color']); l.new(bump.outputs[0], b.inputs['Normal'])
    return with_haze(n, l, b.outputs[0])


def plain(colour, rough=0.8, haze=1.0, vary=0.0):
    def build(n, l):
        b = n.new('ShaderNodeBsdfPrincipled')
        b.inputs['Roughness'].default_value = rough
        b.inputs['Base Color'].default_value = (*colour, 1)
        if vary:
            geo = n.new('ShaderNodeNewGeometry')
            dark = tuple(c * (1 - vary) for c in colour); light = tuple(min(1, c * (1 + vary)) for c in colour)
            l.new(ramp(n, l, noise(n, l, 9, 8, 0.7, geo.outputs['Position']), ((0.3, dark), (0.7, light))), b.inputs['Base Color'])
            bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.8; bump.inputs['Distance'].default_value = 0.03
            l.new(noise(n, l, 22, 8, 0.7, geo.outputs['Position']), bump.inputs['Height']); l.new(bump.outputs[0], b.inputs['Normal'])
        return with_haze(n, l, b.outputs[0], haze) if haze else b.outputs[0]
    return build


def mesh(name, verts, faces, mat, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces) if not isinstance(verts, np.ndarray) else None
    if isinstance(verts, np.ndarray):
        me.vertices.add(len(verts)); me.vertices.foreach_set('co', verts.astype(np.float32).ravel())
        me.loops.add(faces.size); me.loops.foreach_set('vertex_index', faces.ravel())
        me.polygons.add(len(faces)); me.polygons.foreach_set('loop_start', np.arange(0, faces.size, 4))
        me.update(calc_edges=True); me.validate()
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    return ob


def terrain(name, file, size, height, at, mat, step=1, flip=False):
    h = np.load(f'{SRC}/{file}.npy')[::step, ::step]
    if flip:
        h = h[:, ::-1]
    n, m = h.shape
    x, y = np.meshgrid(np.linspace(-size[0] / 2, size[0] / 2, m), np.linspace(-size[1] / 2, size[1] / 2, n))
    verts = np.stack([x + at[0], y + at[1], h * height + at[2]], -1).reshape(-1, 3)
    i = np.arange((n - 1) * m).reshape(n - 1, m)[:, :-1].ravel()
    ob = mesh(name, verts, np.stack([i, i + 1, i + m + 1, i + m], -1), mat)
    ob['size'] = size
    ground[name] = (h * height + at[2], size, at)
    return ob


ground = {}


def height_at(name, x, y):
    h, size, at = ground[name]
    n, m = h.shape
    j = int(np.clip((x - at[0]) / size[0] + 0.5, 0, 0.999) * m); i = int(np.clip((y - at[1]) / size[1] + 0.5, 0, 0.999) * n)
    return float(h[i, j])


def conifer(seed, mat):
    """Drooping branch whorls around a stem. Reads as a Himalayan fir from a distance."""
    rnd = random.Random(seed)
    v, f = [], []
    def tri(a, b, c):
        k = len(v); v.extend([a, b, c]); f.append((k, k + 1, k + 2))
    levels = 26
    for i in range(levels):
        t = i / levels
        z = 0.10 + 0.9 * t
        reach = 0.215 * (1 - t) ** 0.85 + 0.012
        for k in range(rnd.randint(9, 13)):
            a = rnd.uniform(0, math.tau); r = reach * rnd.uniform(0.65, 1.12)
            dx, dy = math.cos(a), math.sin(a); droop = r * rnd.uniform(0.28, 0.6)
            w = r * rnd.uniform(0.22, 0.34)
            tip = (dx * r, dy * r, z - droop)
            tri((0, 0, z + 0.022), (dx * r * 0.55 - dy * w, dy * r * 0.55 + dx * w, z - droop * 0.55), tip)
            tri((0, 0, z + 0.022), tip, (dx * r * 0.55 + dy * w, dy * r * 0.55 - dx * w, z - droop * 0.55))
    for k in range(6):
        a, b = math.tau * k / 6, math.tau * (k + 1) / 6
        tri((0.014 * math.cos(a), 0.014 * math.sin(a), -0.05), (0.014 * math.cos(b), 0.014 * math.sin(b), -0.05), (0, 0, 0.9))
    me = bpy.data.meshes.new(f'fir{seed}')
    me.from_pydata(v, [], f)
    me.materials.append(mat)
    return me


def blob(name, at, size, mat, seed, cuts=4, rough=0.35):
    """A boulder: a subdivided ball pushed about by noise."""
    from mathutils import noise as mn
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=cuts, radius=1, location=at)
    ob = bpy.context.object
    ob.name = name
    for p in ob.data.vertices:
        d = mn.fractal(p.co * 1.3 + Vector((seed, 0, 0)), 0.8, 2.1, 5)
        c = mn.voronoi(p.co * 1.6 + Vector((0, seed, 0)))[0][0]
        p.co *= 1 + rough * d - 0.18 * c
    ob.scale = size
    ob.data.materials.append(mat)
    ob.data.polygons.foreach_set('use_smooth', [False] * len(ob.data.polygons))
    return ob


def limb(a, b, r1, r2, mat):
    a, b = Vector(a), Vector(b)
    bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=r1, radius2=r2, depth=(b - a).length, location=(a + b) / 2)
    ob = bpy.context.object
    ob.rotation_mode = 'QUATERNION'
    ob.rotation_quaternion = (b - a).to_track_quat('Z', 'Y')
    ob.data.materials.append(mat)
    ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))
    return ob


def ball(at, size, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=1, location=at)
    ob = bpy.context.object
    ob.scale = size
    ob.data.materials.append(mat)
    ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))
    return ob


def walker(at, k, jacket, pack, stride=1.0, lean=0.12, mats=None):
    """A person seen from behind, walking away, 1 unit tall before scaling by k."""
    x, y, z = at
    P = lambda a, b, c: (x + a * k, y + b * k, z + c * k)
    parts = [
        limb(P(-0.05, 0.10 * stride, 0.0), P(-0.045, 0.05 * stride, 0.26), 0.030 * k, 0.040 * k, mats['trouser']),
        limb(P(-0.045, 0.05 * stride, 0.26), P(-0.04, 0.0, 0.50), 0.040 * k, 0.062 * k, mats['trouser']),
        limb(P(0.05, -0.13 * stride, 0.03), P(0.045, -0.03 * stride, 0.26), 0.030 * k, 0.040 * k, mats['trouser']),
        limb(P(0.045, -0.03 * stride, 0.26), P(0.04, 0.0, 0.50), 0.040 * k, 0.062 * k, mats['trouser']),
        limb(P(0, 0, 0.46), P(0, lean, 0.80), 0.085 * k, 0.105 * k, jacket),
        ball(P(0, lean * 1.25, 0.93), (0.060 * k, 0.068 * k, 0.075 * k), mats['hat']),
        limb(P(-0.115, lean, 0.77), P(-0.17, lean + 0.06, 0.52), 0.036 * k, 0.028 * k, jacket),
        limb(P(0.115, lean, 0.77), P(0.17, lean + 0.06, 0.52), 0.036 * k, 0.028 * k, jacket),
        limb(P(-0.185, lean + 0.10, 0.58), P(-0.20, lean + 0.16, 0.0), 0.007 * k, 0.005 * k, mats['pole']),
        limb(P(0.185, lean + 0.10, 0.58), P(0.20, lean - 0.10, 0.02), 0.007 * k, 0.005 * k, mats['pole']),
    ]
    b = ball(P(0, lean - 0.13, 0.68), (0.115 * k, 0.085 * k, 0.185 * k), pack)
    r = limb(P(-0.12, lean - 0.13, 0.87), P(0.12, lean - 0.13, 0.87), 0.045 * k, 0.045 * k, mats['roll'])
    return parts + [b, r]


def flags(a, b, sag, size, mats, seed=1):
    """A string of prayer flags in the order blue, white, red, green, yellow."""
    rnd = random.Random(seed)
    a, b = Vector(a), Vector(b)
    made = []
    points = [a.lerp(b, t / 60) + Vector((0, 0, -sag * 4 * (t / 60) * (1 - t / 60))) for t in range(61)]
    curve = bpy.data.curves.new('string', 'CURVE'); curve.dimensions = '3D'; curve.bevel_depth = size * 0.02
    spline = curve.splines.new('POLY'); spline.points.add(60)
    for p, q in zip(spline.points, points):
        p.co = (*q, 1)
    ob = bpy.data.objects.new('string', curve); scene.collection.objects.link(ob); curve.materials.append(mats['string']); made.append(ob)
    count = max(4, int((b - a).length / (size * 1.12)))
    for i in range(count):
        t = (i + 0.5) / count
        p = a.lerp(b, t) + Vector((0, 0, -sag * 4 * t * (1 - t)))
        along = (b - a).normalized()
        wind = rnd.uniform(0.15, 0.75)
        v, f, n = [], [], 7
        for r in range(n + 1):
            for c in range(n + 1):
                u, w = c / n - 0.5, r / n
                sway = size * wind * w * (0.8 + 0.35 * math.sin(u * 7 + i + w * 4))
                v.append(p + along * u * size * 0.94 + Vector((0, sway, -size * 1.05 * w * math.cos(wind * w * 0.9))))
        for r in range(n):
            for c in range(n):
                k = r * (n + 1) + c
                f.append((k, k + 1, k + n + 2, k + n + 1))
        made.append(mesh(f'flag{i}', v, f, mats['flags'][i % 5]))
    return made


# --- things ------------------------------------------------------------------------------------------------------
snowy = material('peak', alpine(3.0, 3.0))
distant = material('ranges', alpine(4.5, 4.0))
wood = material('forest', forest)
fir = material('fir', plain((0.022, 0.050, 0.026), 0.9, 1.0))
stone = material('stone', plain((0.17, 0.155, 0.14), 0.9, 0.25, 0.55))
turf = material('turf', plain((0.13, 0.105, 0.045), 0.95, 0.25, 0.5))
kit = {
    'trouser': material('trouser', plain((0.045, 0.05, 0.06), 0.9, 0)), 'hat': material('hat', plain((0.10, 0.085, 0.075), 0.95, 0)),
    'pole': material('pole', plain((0.25, 0.25, 0.26), 0.4, 0)), 'roll': material('roll', plain((0.10, 0.17, 0.24), 0.8, 0)),
}
red, navy, ochre = material('red', plain((0.56, 0.075, 0.035), 0.75, 0)), material('navy', plain((0.03, 0.08, 0.16), 0.75, 0)), material('ochre', plain((0.62, 0.30, 0.04), 0.75, 0))
cloth = {'string': kit['pole'], 'flags': [material(f'flag-{n}', plain(c, 0.85, 0)) for n, c in (('blue', (0.03, 0.12, 0.42)), ('white', (0.80, 0.80, 0.76)), ('red', (0.60, 0.05, 0.035)), ('green', (0.04, 0.26, 0.09)), ('yellow', (0.80, 0.52, 0.05)))]}

groups = {}
groups['ranges'] = [terrain('ranges', 'ranges', (120, 50), 24, (0, 62, -1.5), distant, 1)]
groups['peak'] = [terrain('peak', 'peak', (34, 30), 10.4, (0, 14, -1.0), snowy, 1)]
groups['valley'] = [terrain('valley', 'hills', (25, 24), 8.0, (0.6, 2, -2.6), wood, 1)]

firs = [conifer(s, fir) for s in range(6)]


def plant(name, spots, seed, low, high):
    rnd = random.Random(seed)
    made = []
    for x, y, z in spots:
        ob = bpy.data.objects.new(name, rnd.choice(firs))
        k = rnd.uniform(low, high)
        ob.scale = (k * rnd.uniform(0.85, 1.1), k * rnd.uniform(0.85, 1.1), k)
        ob.rotation_euler = (rnd.uniform(-0.03, 0.03), rnd.uniform(-0.03, 0.03), rnd.uniform(0, 6.28))
        ob.location = (x, y, z)
        scene.collection.objects.link(ob)
        made.append(ob)
    return made


def ridge(name, x0, x1, y, profile, mat, depth=5, seed=0, bottom=-9):
    from mathutils import noise as mn
    nx, ny = 240, 40
    v, f = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x = x0 + (x1 - x0) * i / nx
            t = j / ny
            top = profile(x) + 0.22 * mn.fractal(Vector((x * 1.1, seed, t * 3)), 0.8, 2, 5)
            v.append((x, y - depth * t, top + (bottom - top) * t ** 1.7 + 0.10 * mn.fractal(Vector((x * 3, t * 9, seed)), 0.8, 2, 4)))
    for j in range(ny):
        for i in range(nx):
            k = j * (nx + 1) + i
            f.append((k, k + 1, k + nx + 2, k + nx + 1))
    return mesh(name, v, f, mat)


rnd = random.Random(4)
slope = lambda x: 0.15 + 0.055 * x * x * (1 if x < 0 else 0.55) - 0.35 * math.exp(-((x - 1.0) / 1.6) ** 2)
trees = []
for _ in range(620):
    x = rnd.uniform(-8.5, 8.5)
    if abs(x - 1.0) < 1.5 and rnd.random() < 0.8:
        continue
    d = rnd.uniform(0, 1) ** 1.6 * 2.6
    trees.append((x, -5.6 - d, slope(x) - 0.06 - d * 0.42 + rnd.uniform(-0.05, 0.05)))
groups['firs'] = [ridge('fir-ridge', -9, 9, -5.4, slope, turf, 5, 7)] + plant('fir', trees, 9, 0.65, 1.35)

# One long snow ridge with a single walker, for the film titles.
crest = lambda x: 0.13 * x + 0.10 * math.sin(x * 1.3) + 0.92
snow = ridge('crest', -9, 11, -9.6, crest, snowy, 3.2, 11, -7)
stand = lambda x, y: min(v.co.z for v in snow.data.vertices if abs(v.co.x - x) < 0.07 and abs(v.co.y - y) < 0.10) - 0.01
groups['crest'] = [snow]
for x, k, jacket, pack, s in ((1.35, 0.46, red, navy, 1), (0.42, 0.45, ochre, kit['roll'], -1)):
    groups['crest'] += walker((x, -9.75, stand(x, -9.75)), k, jacket, pack, s, mats=kit)
# Flags close to the lens, for the magazine.
groups['long'] = flags((-4.4, -12.4, 2.75), (3.9, -12.2, 1.35), 0.20, 0.27, cloth, 21) + flags((-1.2, -11.2, 2.3), (6.2, -11.6, 2.85), 0.24, 0.24, cloth, 5)
groups['line'] = flags((-2.2, -12.6, 1.62), (1.9, -12.1, 0.62), 0.14, 0.30, cloth, 8) + flags((-1.7, -11.6, 1.75), (2.8, -11.3, 1.05), 0.16, 0.22, cloth, 12)

shelf = lambda x: -0.22 + 0.36 * math.exp(-((x + 2.9) / 1.25) ** 2) + 0.20 * math.exp(-((x - 3.1) / 1.0) ** 2) - 0.05 * x
front = [ridge('shelf', -6, 6, -10.6, shelf, turf, 2.4, 3, -4)]
for i, (x, y, s) in enumerate([(-3.55, -11.1, 0.34), (-3.0, -11.3, 0.22), (-2.45, -11.25, 0.13), (3.1, -11.2, 0.24), (3.55, -11.35, 0.32), (0.9, -11.5, 0.07), (-1.2, -11.45, 0.09), (1.9, -11.5, 0.11), (-0.35, -11.6, 0.05)]):
    front.append(blob('rock', (x, y, shelf(x) - 0.02), (s * 1.25, s, s * 0.85), stone, i * 3.1))
for x, y, jacket, pack, k, s in ((1.06, -10.95, red, navy, 0.42, 1), (1.62, -11.0, ochre, kit['roll'], 0.41, -1), (2.12, -11.05, navy, ochre, 0.40, 1)):
    front += walker((x, y, shelf(x) + 0.03), k, jacket, pack, s, mats=kit)
front.append(limb((-3.25, -11.2, 0.2), (-3.2, -11.2, 1.12), 0.014, 0.010, kit['pole']))
front += flags((-3.2, -11.2, 1.10), (0.35, -10.9, -0.02), 0.16, 0.135, cloth, 3)
front += flags((-3.2, -11.2, 1.06), (-5.6, -11.0, 0.35), 0.14, 0.135, cloth, 5)
groups['front'] = front

# A sea of cloud for the view from the pass.
from mathutils import noise as mn
v, f, N = [], [], 260
for j in range(N + 1):
    for i in range(N + 1):
        x, y = -60 + 120 * i / N, 4 + 90 * j / N
        q = Vector((x * 0.20, y * 0.16, 0.3))
        puff = 1 - abs(mn.noise(q)) * 1.6 + 0.45 * (1 - abs(mn.noise(q * 2.3)) * 1.6) + 0.2 * (1 - abs(mn.noise(q * 5.1)) * 1.6)
        v.append((x, y, 2.3 + 0.62 * puff))
for j in range(N):
    for i in range(N):
        k = j * (N + 1) + i
        f.append((k, k + 1, k + N + 2, k + N + 1))
vapour = material('vapour', plain((0.86, 0.87, 0.90), 1.0, 1.0))
groups['cloud'] = [mesh('cloud', v, f, vapour)]

everything = [o for g in groups.values() for o in g]


def show(*names):
    wanted = {o.name for n in names for o in groups[n]}
    for o in everything:
        o.hide_render = o.name not in wanted


def look(position, target, lens, shift=0.0):
    camera.location = position
    camera.rotation_euler = (Vector(target) - Vector(position)).to_track_quat('-Z', 'Y').to_euler()
    camera.data.lens = lens
    camera.data.shift_y = shift


def light(azimuth, elevation, colour, power, sky, sky_power, soft=0.6):
    a, e = math.radians(azimuth), math.radians(elevation)
    direction = Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e)))
    sun.rotation_euler = direction.to_track_quat('Z', 'Y').to_euler()
    sun.data.color = colour
    sun.data.energy = power
    sun.data.angle = math.radians(soft)
    background.inputs['Color'].default_value = (*sky, 1)
    background.inputs['Strength'].default_value = sky_power


def render(name, size, transparent=True):
    if ONLY and name not in ONLY:
        return
    scene.render.film_transparent = transparent
    scene.render.resolution_x, scene.render.resolution_y = int(size[0] * SCALE), int(size[1] * SCALE)
    scene.render.filepath = f'{OUT}/{name}.png'
    bpy.ops.render.render(write_still=True)
    print('RENDERED', name, flush=True)


# --- the opening: five planes seen from one place, early morning, sun from the left ---------------------------------
WIDE = (2600, 1700)
look((0, -15.5, 0.55), (0, 14, 3.15), 38)
light(-112, 17, (1.0, 0.80, 0.60), 5.2, (0.32, 0.48, 0.78), 0.85)
for name, near, far, top, colour in (('ranges', 30, 95, 14, (0.60, 0.73, 0.88)), ('peak', 16, 60, 7.5, (0.62, 0.75, 0.89)), ('valley', 6, 34, 5.0, (0.52, 0.66, 0.80)), ('firs', 5, 26, 3.5, (0.45, 0.60, 0.72)), ('front', 5, 60, 5, (0.45, 0.60, 0.72))):
    set_haze(colour, near, far, top, 0.95)
    show(name)
    render(f'layer-{name}', WIDE)

# --- whole views for the story ---------------------------------------------------------------------------------------
set_haze((0.62, 0.68, 0.74), 7, 46, 6.0, 0.8)
show('ranges', 'peak', 'valley')
look((-2.6, -10.5, 0.9), (2.2, 14, 3.2), 40)
light(-112, 13, (1.0, 0.66, 0.42), 5.0, (0.35, 0.44, 0.66), 0.8)
render('view-valley', (1800, 1200))

look((-7.5, 3.2, 5.0), (1.3, 15.5, 7.2), 46)
set_haze((0.55, 0.69, 0.88), 16, 90, 9.0, 0.9)
light(-128, 34, (1.0, 0.95, 0.88), 5.4, (0.25, 0.42, 0.80), 0.9)
show('ranges', 'peak')
render('view-face', (1500, 1900))

look((9.5, 2.0, 7.4), (-3.5, 17, 5.9), 30)
set_haze((0.93, 0.62, 0.46), 14, 90, 8.5, 0.75)
light(-82, 5, (1.0, 0.48, 0.24), 5.5, (0.30, 0.34, 0.60), 0.7)
show('ranges', 'peak', 'cloud')
render('view-pass', (2200, 1240))

look((0.2, -13.6, 0.10), (0.35, -9, 0.02), 62)
set_haze((0.60, 0.70, 0.80), 5, 40, 5.0, 0.85)
light(-100, 20, (1.0, 0.82, 0.62), 5.0, (0.34, 0.48, 0.74), 0.9)
show('peak', 'valley', 'front')
look((1.0, -14.3, 0.42), (1.75, -9, 0.62), 62)
render('view-walkers', (1500, 1500))

# --- one brief, three sites: film planes for the cinematic page, plates for the magazine ------------------------------
FILM = (2400, 1500)
look((0, -15.5, 1.7), (-0.6, 15, 4.0), 40)
light(108, 6, (1.0, 0.62, 0.36), 5.2, (0.16, 0.30, 0.62), 0.75)
for name, near, far, top, colour in (('ranges', 30, 95, 14, (0.20, 0.32, 0.52)), ('peak', 16, 70, 8.0, (0.16, 0.27, 0.45)), ('crest', 5, 60, 5, (0.16, 0.27, 0.45))):
    set_haze(colour, near, far, top, 0.8)
    show(name)
    render(f'film-{name}', FILM)

look((6.2, 1.0, 6.2), (0.6, 15.0, 8.2), 58)
set_haze((0.16, 0.27, 0.46), 12, 90, 8.0, 0.8)
light(96, 9, (1.0, 0.66, 0.40), 5.6, (0.16, 0.30, 0.62), 0.7)
show('ranges', 'peak', 'cloud')
render('film-summit', (2200, 1240))

look((-0.4, -15.2, 0.75), (0.9, 8, 3.3), 50)
set_haze((0.74, 0.82, 0.92), 8, 48, 7.0, 0.9)
light(-120, 32, (1.0, 0.96, 0.90), 4.6, (0.42, 0.56, 0.82), 1.0)
show('peak', 'ranges', 'valley', 'line')
render('plate-flags', (1600, 2000))

look((-1.8, -13.4, 0.9), (0.8, -2, 0.7), 44)
set_haze((0.80, 0.86, 0.93), 4.5, 16, 4.6, 0.8)
light(-60, 24, (1.0, 0.95, 0.88), 3.6, (0.46, 0.58, 0.80), 1.1)
show('firs', 'valley', 'peak')
render('plate-forest', (2200, 1300))

look((3.6, -13.9, 0.55), (0.75, -9.8, 0.33), 54)
set_haze((0.76, 0.83, 0.92), 5, 40, 5.0, 0.9)
light(-120, 30, (1.0, 0.95, 0.88), 4.4, (0.42, 0.56, 0.82), 1.0)
show('peak', 'valley', 'front')
render('plate-walkers', (2000, 1300))

look((-8.5, 4.5, 3.6), (1.5, 15.0, 5.6), 60)
set_haze((0.72, 0.82, 0.95), 10, 60, 8.0, 0.9)
light(-128, 40, (1.0, 0.97, 0.93), 5.0, (0.34, 0.50, 0.84), 1.0)
show('ranges', 'peak')
render('plate-ice', (1500, 1900))

look((0.0, -15.2, 0.75), (0.4, 8, 5.6), 34)
set_haze((0.74, 0.82, 0.92), 8, 48, 7.0, 0.9)
light(-120, 32, (1.0, 0.96, 0.90), 4.6, (0.42, 0.56, 0.82), 1.0)
show('peak', 'ranges', 'valley', 'long')
render('plate-cover', (2600, 1600))
