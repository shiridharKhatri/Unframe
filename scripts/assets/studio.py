"""Still lifes and small architecture for the photography example. Every object is modelled here; nothing is downloaded.
Usage: blender -b -P scripts/assets/studio.py -- <out-dir> [--scale 1.0] [--samples 160] [--only name,name]"""
import math
import random
import sys

import bpy
from mathutils import Vector, noise as mn

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = argv[0]
opt = lambda name, default: argv[argv.index(name) + 1] if name in argv else default
SCALE, SAMPLES = float(opt('--scale', 1)), int(opt('--samples', 160))
ONLY = set(filter(None, opt('--only', '').split(',')))


def lin(hex_):
    c = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c)


def reset():
    global scene
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    scene.render.engine = 'CYCLES'
    c = scene.cycles
    c.device, c.samples, c.use_denoising, c.max_bounces = 'GPU', SAMPLES, True, 8
    c.caustics_reflective = False
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.world = bpy.data.worlds.new('W')
    scene.world.use_nodes = True


def sky(colour, power):
    b = scene.world.node_tree.nodes['Background']
    b.inputs[0].default_value = (*colour, 1)
    b.inputs[1].default_value = power


def mat(colour, rough=0.7, bump=0.0, scale=30.0, vary=0.0, glass=False, metal=0.0, sheen=0.0, speckle=None, coat=0.0):
    m = bpy.data.materials.new('m')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*colour, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Sheen Weight'].default_value = sheen
    if glass:
        b.inputs['Transmission Weight'].default_value = 1
        b.inputs['IOR'].default_value = 1.45
    co = n.new('ShaderNodeTexCoord')
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 8
        l.new(co.outputs['Object'], t.inputs['Vector'])
        u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = 0.02
        l.new(t.outputs[0], u.inputs['Height']); l.new(u.outputs[0], b.inputs['Normal'])
    if vary or speckle:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 90 if speckle else 2.4; t.inputs['Detail'].default_value = 3 if speckle else 9
        l.new(co.outputs['Object'], t.inputs['Vector'])
        r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
        if speckle:
            e[0].position, e[1].position = 0.63, 0.68
            e[0].color, e[1].color = (*colour, 1), (*speckle, 1)
        else:
            e[0].position, e[1].position = 0.3, 0.72
            e[0].color = (*[c * (1 - vary) for c in colour], 1); e[1].color = (*[min(1, c * (1 + vary)) for c in colour], 1)
        l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    return m


def finish(ob, m, smooth=True, bevel=0.0):
    ob.data.materials.append(m)
    if smooth:
        ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))
    if bevel:
        b = ob.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 4; b.limit_method = 'ANGLE'
    return ob


def box(at, size, m, turn=0.0, bevel=0.008):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=(0, 0, turn))
    ob = bpy.context.object
    ob.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(ob, m, False, bevel)


def cylinder(at, r, h, m, bevel=0.01, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=r, depth=h, location=at, rotation=rot)
    ob = finish(bpy.context.object, m, False, bevel)
    ob.modifiers['b'].angle_limit = 1.0
    ob.data.polygons.foreach_set('use_smooth', [abs(p.normal.z) < 0.5 for p in ob.data.polygons])
    return ob


def lathe(at, outline, m, wall=0.02, turn=0.0, tilt=(0, 0), wobble=0.0, seed=0):
    """Turns an outline [(radius, height)] into a vessel with a wall."""
    pts = [Vector((r, 0, z)) for r, z in outline]
    dense = []
    for i in range(len(pts) - 1):
        p0, p1, p2, p3 = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]
        for k in range(10):
            t = k / 10
            dense.append(0.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    dense.append(pts[-1])
    v, f, N = [], [], 128
    for p in dense:
        for k in range(N):
            a = math.tau * k / N
            r = max(p.x, 0.0005) * (1 + wobble * mn.noise(Vector((math.cos(a) * 1.4, math.sin(a) * 1.4, p.z * 2 + seed))))
            v.append((r * math.cos(a), r * math.sin(a), p.z))
    for j in range(len(dense) - 1):
        for k in range(N):
            f.append((j * N + k, j * N + (k + 1) % N, (j + 1) * N + (k + 1) % N, (j + 1) * N + k))
    me = bpy.data.meshes.new('v'); me.from_pydata(v, [], f)
    ob = bpy.data.objects.new('v', me); scene.collection.objects.link(ob)
    ob.location, ob.rotation_euler = at, (tilt[0], tilt[1], turn)
    finish(ob, m)
    if wall:
        s = ob.modifiers.new('s', 'SOLIDIFY'); s.thickness = wall; s.offset = -1
        b = ob.modifiers.new('b', 'BEVEL'); b.width = wall * 0.4; b.segments = 3; b.limit_method = 'ANGLE'
    return ob


def pear(at, k, m, stem, lean=0.0, turn=0.0, seed=0):
    outline = [(0.0, 0.03), (0.22, 0.0), (0.42, 0.12), (0.47, 0.34), (0.38, 0.62), (0.23, 0.86), (0.17, 1.02), (0.09, 1.11), (0.0, 1.09)]
    ob = lathe(at, [(r * k, z * k) for r, z in outline], m, 0, turn, (lean, 0), 0.07, seed)
    tube([Vector(at) + Vector((0, 0, 0)) + (ob.rotation_euler.to_matrix() @ Vector(p)) * k for p in ((0, 0, 1.07), (0.02, 0.01, 1.2), (0.08, 0.02, 1.36))], 0.018 * k, stem)
    return ob


def tube(points, r, m, taper=1.0):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True
    s = c.splines.new('NURBS'); s.points.add(len(points) - 1); s.use_endpoint_u = True; s.order_u = min(4, len(points))
    for i, (q, p) in enumerate(zip(s.points, points)):
        q.co = (*p, 1); q.radius = 1 + (taper - 1) * i / max(1, len(points) - 1)
    ob = bpy.data.objects.new('t', c); scene.collection.objects.link(ob); c.materials.append(m)
    return ob


def leaf(at, direction, size, m, curl=0.25, width=0.34):
    d = Vector(direction).normalized()
    side = d.cross(Vector((0, 0, 1))); side = side.normalized() if side.length > 0.01 else Vector((1, 0, 0))
    up = side.cross(d)
    v, f, N, M = [], [], 16, 8
    for i in range(N + 1):
        t = i / N
        w = width * math.sin(math.pi * t ** 0.8) ** 0.9
        for j in range(M + 1):
            u = j / M * 2 - 1
            v.append(Vector(at) + (d * t + side * u * w * 0.5 + up * (0.12 * abs(u) * w - curl * t * t)) * size)
    for i in range(N):
        for j in range(M):
            k = i * (M + 1) + j; f.append((k, k + 1, k + M + 2, k + M + 1))
    me = bpy.data.meshes.new('l'); me.from_pydata(v, [], f)
    ob = bpy.data.objects.new('l', me); scene.collection.objects.link(ob)
    return finish(ob, m)


def cloth(at, size, m, seed=0, height=0.16, hang=None):
    v, f, N = [], [], 320
    for j in range(N + 1):
        for i in range(N + 1):
            x, y = (i / N - 0.5) * size[0], (j / N - 0.5) * size[1]
            q = Vector((x * 0.95 + y * 0.45, y * 0.35 - x * 0.12, seed))
            fold = 1 - abs(mn.noise(q * 1.15)) * 2
            z = max(0, fold) ** 2.2 * height + 0.35 * height * max(0, 1 - abs(mn.noise(q * 2.6)) * 2.4) ** 2
            v.append((x + 0.05 * mn.noise(q * 2), y, z))
    for j in range(N):
        for i in range(N):
            k = j * (N + 1) + i; f.append((k, k + 1, k + N + 2, k + N + 1))
    me = bpy.data.meshes.new('c'); me.from_pydata(v, [], f)
    ob = bpy.data.objects.new('c', me); scene.collection.objects.link(ob); ob.location = at
    finish(ob, m)
    s = ob.modifiers.new('s', 'SOLIDIFY'); s.thickness = 0.006
    return ob


def cove(m, floor=None, width=14, back=2.6, height=7):
    """Paper sweep: floor that curves up into the wall."""
    v, f, N = [], [], 24
    line = [(-9, 0), (back - 1.2, 0)] + [(back - 1.2 + 1.2 * math.sin(a), 1.2 - 1.2 * math.cos(a)) for a in [math.pi / 2 * k / N for k in range(1, N + 1)]] + [(back, height)]
    for y, z in line:
        v += [(-width / 2, y, z), (width / 2, y, z)]
    for i in range(len(line) - 1):
        f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    me = bpy.data.meshes.new('cove'); me.from_pydata(v, [], f)
    ob = bpy.data.objects.new('cove', me); scene.collection.objects.link(ob)
    return finish(ob, m)


def sun(azimuth, elevation, colour, power, soft=1.0):
    a, e = math.radians(azimuth), math.radians(elevation)
    ob = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); scene.collection.objects.link(ob)
    ob.rotation_euler = Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e))).to_track_quat('Z', 'Y').to_euler()
    ob.data.color, ob.data.energy, ob.data.angle = colour, power, math.radians(soft)


def window(at, target, size, colour, power):
    ob = bpy.data.objects.new('area', bpy.data.lights.new('area', 'AREA')); scene.collection.objects.link(ob)
    ob.location = at
    ob.rotation_euler = (Vector(target) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    ob.data.shape = 'RECTANGLE'; ob.data.size, ob.data.size_y = size; ob.data.color, ob.data.energy = colour, power


def gobo(at, turn, bars, gap, width, length):
    """Window bars between the sun and the set, for a cast shadow."""
    m = mat((0.02, 0.02, 0.02))
    for i in range(bars):
        d = (i - (bars - 1) / 2) * gap
        box((at[0] + d * math.cos(turn), at[1] + d * math.sin(turn), at[2]), (width, 0.02, length), m, turn, 0)


def shoot(name, size, at, target, lens, focus=None, stop=5.6, exposure=0.0):
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); scene.collection.objects.link(cam); scene.camera = cam
    cam.location = at
    cam.rotation_euler = (Vector(target) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    cam.data.lens = lens; cam.data.sensor_width = cam.data.sensor_height = 36; cam.data.sensor_fit = 'AUTO'
    if focus:
        cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector(focus) - Vector(at)).length; cam.data.dof.aperture_fstop = stop
    scene.view_settings.exposure = exposure
    r = scene.render
    r.resolution_x, r.resolution_y = int(size[0] * SCALE), int(size[1] * SCALE)
    r.image_settings.file_format = 'PNG'; r.filepath = f'{OUT}/{name}.png'
    bpy.ops.render.render(write_still=True)
    print('RENDERED', name, flush=True)


CLAY, SKY, BLUE, OCHRE, BONE, RUST, OLIVE, INK, ROSE = map(lin, ('#c9704a', '#9cc3dc', '#1d5f92', '#d9a441', '#e9dfd0', '#8a3a22', '#6b7040', '#1d2430', '#e3a493'))
SETS = {}


def picture(fn):
    SETS[fn.__name__.replace('_', '-')] = fn
    return fn


@picture
def three_pears():
    cove(mat(SKY, 0.95, 0.05, 60))
    skin = lambda c: mat(c, 0.42, 0.12, 26, 0.28)
    stem = mat(lin('#3d2a1c'), 0.8)
    box((0.15, 0.1, 0.28), (2.0, 0.95, 0.56), mat(CLAY, 0.9, 0.35, 45, 0.12), 0.08, 0.02)
    pear((-0.34, 0.05, 0.56), 0.62, skin(lin('#a9a13a')), stem, 0, 0.6, 1)
    pear((0.32, 0.18, 0.56), 0.56, skin(lin('#c98f2e')), stem, 0.05, 2.4, 4)
    ob = pear((1.42, -0.75, 0.255), 0.58, skin(lin('#b5592c')), stem, 1.42, 0.9, 7)
    sun(-122, 33, (1, 0.90, 0.78), 5.2, 0.9); sky((0.55, 0.68, 0.85), 0.55)
    shoot('three-pears', (1500, 1900), (0.55, -7.6, 1.9), (0.5, 0, 0.84), 70, (-0.3, -0.1, 0.9), 4)


@picture
def blue_vessels(late=False):
    cove(mat(ROSE, 0.95, 0.05, 60))
    glaze = lambda c, r=0.3: mat(c, r, 0.08, 14, 0.12, coat=0.4)
    lathe((-1.0, 0.2, 0), [(0.02, 0), (0.34, 0.0), (0.44, 0.35), (0.40, 0.9), (0.18, 1.35), (0.13, 1.75), (0.19, 1.98)], glaze(BLUE), 0.03)
    lathe((0.0, -0.15, 0), [(0.02, 0), (0.42, 0.0), (0.60, 0.30), (0.62, 0.62), (0.46, 0.95), (0.40, 1.04)], mat(BONE, 0.75, 0.15, 40, speckle=lin('#7a6248')), 0.035)
    lathe((1.02, 0.28, 0), [(0.02, 0), (0.22, 0.0), (0.25, 0.6), (0.22, 1.3), (0.30, 1.52)], glaze(lin('#7fb0cf')), 0.025)
    lathe((0.86, -0.62, 0), [(0.02, 0), (0.16, 0.0), (0.27, 0.12), (0.30, 0.26)], glaze(RUST, 0.4), 0.02)
    stem = mat(lin('#54562e'), 0.7)
    tube([(1.02, 0.28, 0.2), (1.05, 0.28, 1.5), (1.25, 0.24, 2.2), (1.7, 0.2, 2.75)], 0.012, stem, 0.4)
    green = mat(OLIVE, 0.55, 0.1, 20, 0.2)
    rnd = random.Random(2)
    for i in range(13):
        t = 0.25 + 0.75 * i / 12
        p = Vector((1.05, 0.28, 1.5)).lerp(Vector((1.7, 0.2, 2.75)), t) + Vector((0.08 * math.sin(t * 3), 0, 0.10 * math.sin(t * math.pi)))
        leaf(p, (math.cos(i * 2.6) * 0.9 + 0.3, math.sin(i * 2.6) * 0.6, 0.35), rnd.uniform(0.34, 0.5), green, 0.3)
    if late:
        sun(-104, 11, (1, 0.60, 0.32), 5.6, 0.7); sky((0.42, 0.50, 0.85), 0.34)
    else:
        sun(126, 30, (1, 0.86, 0.72), 5.0, 1.2); sky((0.7, 0.72, 0.85), 0.55)
    shoot('blue-vessels-late' if late else 'blue-vessels', (1900, 1500), (0.05, -8.6, 1.75), (0.1, 0, 1.18), 70, (0, -0.4, 0.8), 5.6)


@picture
def blue_vessels_late():
    blue_vessels(True)


@picture
def citrus():
    m = mat(lin('#27608e'), 0.9, 0.12, 200)
    box((0, 0, -0.05), (9, 9, 0.1), m, 0, 0)
    peel, pith, flesh, wall = mat(lin('#e08a1e'), 0.45, 0.45, 60), mat(lin('#f3dcae'), 0.8), mat(lin('#ef7a1c'), 0.18, 0.5, 22, 0.25, coat=0.5), mat(lin('#f7c676'), 0.5)
    def half(x, y, r):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=r, location=(x, y, 0))
        ob = bpy.context.object
        for p in ob.data.vertices:
            p.co.z = min(p.co.z, 0) * 0.92
        ob.location.z = r * 0.92
        finish(ob, peel)
        cylinder((x, y, r * 0.92), r * 0.955, 0.012, pith, 0.004)
        for k in range(10):
            a0, a1 = math.tau * k / 10 + 0.035, math.tau * (k + 1) / 10 - 0.035
            pts = [(0.10 * r * math.cos((a0 + a1) / 2), 0.10 * r * math.sin((a0 + a1) / 2))] + [(0.86 * r * math.cos(a0 + (a1 - a0) * t / 14), 0.86 * r * math.sin(a0 + (a1 - a0) * t / 14)) for t in range(15)]
            z = r * 0.92 + 0.006
            v = [(x + px, y + py, z) for px, py in pts] + [(x + px * 0.97, y + py * 0.97, z + 0.022) for px, py in pts]
            n = len(pts)
            f = [tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
            me = bpy.data.meshes.new('seg'); me.from_pydata(v, [], f)
            ob = bpy.data.objects.new('seg', me); scene.collection.objects.link(ob); finish(ob, flesh, False, 0.012)
    def whole(x, y, r):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=r, location=(x, y, r * 0.95))
        ob = bpy.context.object; ob.scale = (1, 1, 0.95); finish(ob, peel)
    half(-0.55, 0.42, 0.52); half(0.78, -0.62, 0.46); whole(0.62, 0.62, 0.52); half(-0.72, -0.95, 0.40)
    green = mat(lin('#476032'), 0.4, 0.1, 20, 0.2, coat=0.3)
    leaf((0.62, 0.62, 0.98), (0.8, 0.45, 0.1), 0.62, green, 0.2, 0.42); leaf((0.6, 0.62, 0.98), (-0.3, 0.9, 0.1), 0.5, green, 0.2, 0.42)
    lathe((-0.15, 1.55, 0), [(0.02, 0.01), (0.3, 0.0), (0.58, 0.06), (0.72, 0.14)], mat(BONE, 0.5, 0.05, 30, coat=0.3), 0.025)
    box((-0.05, -0.32, 0.02), (0.045, 1.5, 0.012), mat((0.7, 0.7, 0.72), 0.22, metal=1.0), 0.95, 0.004)
    sun(-50, 26, (1, 0.93, 0.84), 5.4, 0.6); sky((0.6, 0.72, 0.9), 0.5)
    shoot('citrus', (1600, 1600), (0, -0.4, 8.2), (0, 0.03, 0), 80, None)


@picture
def stair_and_shadow():
    wall, step = mat(CLAY, 0.95, 0.3, 26, 0.10), mat(lin('#d98962'), 0.95, 0.3, 26, 0.08)
    box((0, 3.4, 3), (16, 0.4, 14), wall, 0, 0); box((0, 0, -0.1), (16, 12, 0.2), step, 0, 0)
    for i in range(11):
        box((-2.8 + i * 0.55, 2.35, 0.19 * (i + 1) * 1.0), (0.55, 1.7, 0.38 * (i + 1)), step, 0, 0.012)
    box((3.55, 1.9, 2.6), (0.9, 2.6, 5.2), mat(BLUE, 0.9, 0.2, 30, 0.08), 0, 0.02)
    box((-1.9, 3.16, 3.7), (1.1, 0.2, 1.6), mat(lin('#18344e'), 0.6), 0, 0.01)
    sun(-128, 44, (1, 0.93, 0.83), 6.0, 0.4); sky((0.40, 0.60, 0.95), 0.75)
    shoot('stair-and-shadow', (1500, 2000), (0.4, -11, 2.5), (0.5, 3, 2.75), 62)


@picture
def folded_paper():
    cove(mat(lin('#e8c9b8'), 0.95, 0.04, 80))
    paper = mat(lin('#f1ece2'), 0.9, 0.06, 90)
    blue = mat(lin('#4f86ad'), 0.9, 0.06, 90)
    def fan(x, y, h, n, pitch, angle, m, turn):
        v, f = [], []
        for i in range(n + 1):
            a = turn + angle * (i / n - 0.5)
            r = 1.0 if i % 2 else 1.0 - pitch
            px, py = x + math.sin(a) * r * 1.5, y - math.cos(a) * r * 1.5 + 1.5
            v += [(px, py, 0), (px * 0.98 + x * 0.02, py, h * (0.9 + 0.1 * math.cos(a * 2)))]
        for i in range(n):
            f.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
        me = bpy.data.meshes.new('p'); me.from_pydata(v, [], f)
        ob = bpy.data.objects.new('p', me); scene.collection.objects.link(ob); finish(ob, m, False)
        s = ob.modifiers.new('s', 'SOLIDIFY'); s.thickness = 0.012
    fan(-0.55, 0.1, 2.5, 26, 0.20, 2.0, paper, -0.15)
    fan(1.05, -0.75, 1.35, 20, 0.16, 1.7, blue, 0.35)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=0.3, location=(-1.35, -1.35, 0.3)); finish(bpy.context.object, mat(RUST, 0.6, 0.1, 40, 0.1))
    sun(-114, 24, (1, 0.88, 0.76), 5.4, 0.8); sky((0.62, 0.72, 0.9), 0.5)
    shoot('folded-paper', (1900, 1300), (0.1, -9, 1.9), (0.15, 0, 1.12), 70)


@picture
def bread_and_cloth():
    box((0, 0, -0.05), (10, 10, 0.1), mat(lin('#4a3224'), 0.75, 0.3, 12, 0.25), 0, 0)
    cloth((0.25, 0.1, 0.005), (9, 8), mat(lin('#cfdbe2'), 0.95, 0.25, 260, sheen=0.3), 3, 0.20)
    crust = mat(lin('#a9672f'), 0.85, 0.5, 34, 0.5)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=160, ring_count=80, radius=0.82, location=(-0.25, 0.15, 0.36))
    loaf = bpy.context.object
    for p in loaf.data.vertices:
        c = p.co
        c.z *= 0.60 if c.z > 0 else 0.40
        cut = min(abs(c.x * 0.8 + c.y * 0.6 + d + 0.05 * mn.noise(c * 2)) for d in (-0.30, 0.02, 0.33))
        if c.z > 0.12 and abs(-c.x * 0.6 + c.y * 0.8) < 0.56:
            c.z += -0.055 * math.exp(-(cut / 0.05) ** 2) + 0.012 * math.exp(-((cut - 0.07) / 0.03) ** 2)
        c += c.normalized() * 0.016 * mn.fractal(c * 3, 0.8, 2, 5)
    finish(loaf, crust)
    lathe((1.35, 0.95, 0.03), [(0.02, 0), (0.24, 0.0), (0.34, 0.24), (0.32, 0.56), (0.35, 0.66)], mat(BLUE, 0.35, 0.06, 20, coat=0.4), 0.025)
    figs = mat(lin('#3b2140'), 0.5, 0.2, 18, 0.3)
    for i, (x, y) in enumerate(((1.28, -0.35), (1.62, -0.05), (1.02, -0.82))):
        pear((x, y, 0.05), 0.33, figs, mat(lin('#56603a'), 0.7), 0.4 * i, i * 1.7, i + 11)
    window((-4.2, 2.6, 3.4), (0, 0, 0.2), (2.4, 2.4), (1, 0.92, 0.82), 620); sky((0.4, 0.5, 0.65), 0.22)
    shoot('bread-and-cloth', (2000, 1400), (0.6, -5.2, 4.1), (0.32, 0.06, 0.22), 58, (0, -0.4, 0.5), 5.6, 0.25)


@picture
def glass_and_water():
    cove(mat(lin('#d7e6ee'), 0.95, 0.03, 80))
    clear, tint = mat((0.97, 0.99, 1), 0.0, glass=True), mat(lin('#8fc3de'), 0.0, glass=True)
    amber = mat(lin('#e8893a'), 0.0, glass=True)
    lathe((-0.75, 0.1, 0), [(0.02, 0.02), (0.34, 0.02), (0.36, 0.4), (0.36, 1.25), (0.36, 1.4)], clear, 0.03)
    lathe((0.35, 0.35, 0), [(0.02, 0.02), (0.30, 0.02), (0.42, 0.45), (0.36, 1.05), (0.12, 1.45), (0.11, 2.05), (0.15, 2.12)], tint, 0.03)
    lathe((0.95, -0.55, 0), [(0.02, 0.02), (0.24, 0.02), (0.30, 0.2), (0.32, 0.55)], amber, 0.028)
    tube([(-0.75, 0.1, 0.06), (-0.72, 0.1, 1.2), (-0.62, 0.05, 2.0), (-0.38, 0.0, 2.6)], 0.014, mat(lin('#5c6f3c'), 0.6), 0.6)
    petal = mat(lin('#d9543a'), 0.55, 0.1, 30, 0.2, sheen=0.4)
    for ring, (n, tilt, s) in enumerate(((6, 0.9, 0.44), (6, 0.35, 0.40), (5, -0.2, 0.30))):
        for k in range(n):
            a = math.tau * k / n + ring * 0.5
            leaf((-0.38, 0.0, 2.58), (math.cos(a), math.sin(a), tilt), s, petal, -0.25, 0.75)
    sun(118, 27, (1, 0.94, 0.86), 5.0, 0.8); sky((0.75, 0.85, 1.0), 0.75)
    shoot('glass-and-water', (1500, 1900), (0.1, -8.4, 1.6), (0.08, 0, 1.36), 80, (0, -0.2, 1.2), 5.6)


@picture
def arches():
    wall = mat(lin('#e6d3c3'), 0.95, 0.25, 30, 0.07)
    N = 64
    for row in range(4):
        y = row * 2.0
        for side in (-1, 1):
            v, f = [], []
            w, spring, top = 0.95, 2.0, 7.0
            pts = [(side * 6, 0), (side * w, 0), (side * w, spring)] + [(side * w * math.cos(math.pi / 2 * k / N), spring + w * math.sin(math.pi / 2 * k / N)) for k in range(1, N + 1)] + [(0, top), (side * 6, top)]
            for d in (0, 0.55):
                v += [(px, y + d, pz) for px, pz in pts]
            n = len(pts)
            f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
            me = bpy.data.meshes.new('a'); me.from_pydata(v, [], f); me.validate()
            ob = bpy.data.objects.new('a', me); scene.collection.objects.link(ob); finish(ob, wall, False)
    box((0, 3, -0.05), (12, 18, 0.1), mat(lin('#b98a70'), 0.8, 0.2, 20, 0.12), 0, 0)
    box((0, 9.4, 3), (14, 0.2, 9), mat(lin('#2b6c9c'), 0.95, 0.1, 30, 0.06), 0, 0)
    cylinder((0.5, 5.2, 0.42), 0.34, 0.84, mat(CLAY, 0.9, 0.2, 30, 0.1))
    sun(-132, 34, (1, 0.90, 0.78), 6.0, 0.4); sky((0.45, 0.62, 0.92), 0.8)
    shoot('arches', (1400, 1900), (-0.35, -5.6, 1.6), (0.05, 6, 1.75), 46)


for key, build in SETS.items():
    if ONLY and key not in ONLY:
        continue
    reset()
    random.seed(1)
    build()
