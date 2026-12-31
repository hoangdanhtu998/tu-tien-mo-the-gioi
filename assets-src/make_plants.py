import sys, os
sys.path.insert(0, r'C:\Users\hoang\Documents\tu-tien-mo-the-gioi\assets-src')
from detail import detail_pass
import bpy, bmesh, math, random
from mathutils import Vector

OUT = r'C:\Users\hoang\Documents\tu-tien-mo-the-gioi\public\models'

def clean():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.materials): bpy.data.materials.remove(m, do_unlink=True)

def mat(name, col, rough=0.72, metal=0.0, trans=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = min(metal, 0.35)
    if trans:
        b.inputs['Transmission Weight'].default_value = trans
    return m

def smooth(o):
    for f in o.data.polygons: f.use_smooth = True

def export(prefix, name):
    detail_pass()
    objs = [o for o in bpy.data.objects if o.name.startswith(prefix)]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(filepath=OUT + '\\' + name, export_format='GLB',
                              use_selection=True, export_apply=True, export_yup=True, export_image_format='WEBP')
    return len(objs)

def blob_rock(name, r, loc, material, squash=0.7, seed=0):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=2, location=loc)
    s = bpy.context.object; s.name = name; s.scale = (1.25, 1.0, squash)
    rnd = random.Random(seed)
    for v in s.data.vertices: v.co *= 1 + (rnd.random() - 0.5) * 0.28
    s.data.materials.append(material); smooth(s)
    return s

# ---------------------------------------------------------------- 1. Thanh Linh Thao (Dewdrops anchored to blade!)
def make_thanh_linh():
    clean(); random.seed(11)
    jade = [
        mat('TLT_jade1', (0.025, 0.12, 0.048), 0.62),
        mat('TLT_jade2', (0.042, 0.17, 0.065), 0.60),
        mat('TLT_jade3', (0.075, 0.22, 0.082), 0.58),
        mat('TLT_jade4', (0.018, 0.09, 0.040), 0.66),
    ]
    soil  = mat('TLT_soil',  (0.045, 0.032, 0.022), 0.94)
    stone = mat('TLT_stone', (0.14, 0.14, 0.125), 0.88)
    moss  = mat('TLT_moss',  (0.04, 0.095, 0.025), 0.90)
    dew   = mat('TLT_dew',   (0.75, 0.88, 0.84), 0.06, 0.0, 0.88)

    def blade(length, width, bend, twist, fold, yaw, segs=8):
        me = bpy.data.meshes.new('TLT_bm'); bm = bmesh.new(); rows = []
        dew_pt = None
        for i in range(segs + 1):
            t = i / segs
            w = width * (math.sin(min(1, t * 1.25 + 0.08) * math.pi * 0.5) ** 0.7) * (1 - t) ** 0.55 + 0.001
            ang = bend * t; R = length / bend
            z = R * math.sin(ang); x = R * (1 - math.cos(ang)); tw = twist * t
            row = []
            for s in (-1, 0, 1):
                lat = s * w
                co = Vector((x + lat * math.sin(tw) * 0.3, lat * math.cos(tw), z + abs(s) * w * fold))
                row.append(bm.verts.new(co))
                if s == 0 and i == segs - 2:
                    dew_pt = co.copy()
            rows.append(row)
        for i in range(segs):
            for j in range(2):
                bm.faces.new((rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]))
        bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new('TLT_blade', me); o.rotation_euler[2] = yaw
        bpy.context.collection.objects.link(o)
        for f in me.polygons: f.use_smooth = True
        me.materials.append(random.choice(jade))
        o.modifiers.new('s', 'SOLIDIFY').thickness = 0.004
        return o, dew_pt

    blades = []
    for k in range(20):
        ring = 0 if k < 7 else (1 if k < 14 else 2)
        L = [0.76, 0.60, 0.42][ring] * (0.85 + random.random() * 0.3)
        blades.append(blade(L, 0.048 + 0.018 * random.random(), [1.4, 1.8, 2.2][ring] + random.random() * 0.45,
                            (random.random() - 0.5) * 0.8, 0.55, k * 2.399 + random.random() * 0.4))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.22, segments=18, ring_count=10, location=(0, 0, 0))
    m = bpy.context.object; m.name = 'TLT_soil'; m.scale = (1, 1, 0.26); m.data.materials.append(soil); smooth(m)
    for i in range(5):
        a = i * 1.3 + 0.4; r = 0.2 + random.random() * 0.05
        blob_rock('TLT_stone', 0.04 + random.random() * 0.035, (math.cos(a) * r, math.sin(a) * r, 0.02),
                  stone if i % 2 else moss, 0.7, i)
    # Anchor dewdrops firmly ON the upper mid-spine of blades (zero floating!)
    for b, dp in blades[:6]:
        if dp is None: continue
        p = dp.copy(); p.rotate(b.rotation_euler)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.010, segments=10, ring_count=6, location=(p.x, p.y, p.z + 0.005))
        d = bpy.context.object; d.name = 'TLT_dew'; d.data.materials.append(dew); smooth(d)
    return export('TLT_', 'thanh-linh-thao.glb')

# ---------------------------------------------------------------- 2. Chu Qua (Rich & Lightweight < 750 KB!)
def curve_tube(name, pts, r0, r1, material, res=6):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        bp = sp.bezier_points[i]; bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
        bp.radius = r0 + (r1 - r0) * i / (len(pts) - 1)
    cu.bevel_depth = 1.0; cu.bevel_resolution = 2; cu.resolution_u = res; cu.use_fill_caps = True
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o)
    cu.materials.append(material)
    return o

def make_chu_qua():
    clean(); random.seed(23)
    bark = mat('CQ_bark', (0.060, 0.038, 0.024), 0.92)
    leaves = [
        mat('CQ_leaf1', (0.36, 0.075, 0.025), 0.65),
        mat('CQ_leaf2', (0.48, 0.16,  0.030), 0.65),
        mat('CQ_leaf3', (0.26, 0.045, 0.022), 0.68),
        mat('CQ_leaf4', (0.52, 0.28,  0.050), 0.65),
    ]
    fruit = mat('CQ_fruit', (0.40, 0.024, 0.020), 0.36)
    calyx = mat('CQ_calyx', (0.065, 0.11, 0.030), 0.78)
    stone = mat('CQ_stone', (0.14, 0.135, 0.12), 0.90)
    moss  = mat('CQ_moss',  (0.04, 0.095, 0.025), 0.92)
    soil  = mat('CQ_soil',  (0.045, 0.032, 0.022), 0.95)

    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.3, segments=18, ring_count=10, location=(0, 0, 0))
    m = bpy.context.object; m.name = 'CQ_soil'; m.scale = (1, 1, 0.25); m.data.materials.append(soil); smooth(m)
    for i in range(6):
        a = i * 1.1 + 0.3; r = 0.27 + random.random() * 0.06
        blob_rock('CQ_stone', 0.05 + random.random() * 0.05, (math.cos(a) * r, math.sin(a) * r, 0.03),
                  stone if i % 3 else moss, 0.7, 40 + i)
    trunk = [(0, 0, 0), (0.08, 0.03, 0.30), (-0.06, 0.05, 0.62), (0.07, -0.03, 0.95), (0.02, 0.0, 1.22)]
    curve_tube('CQ_trunk', trunk, 0.085, 0.03, bark, 8)
    tips = []
    for b in range(5):
        a = b * 2.399 + 0.5; z0 = 0.55 + b * 0.16
        s = Vector((0.0, 0.0, z0))
        mid = Vector((math.cos(a) * 0.20, math.sin(a) * 0.20, z0 + 0.20))
        end = Vector((math.cos(a) * 0.42, math.sin(a) * 0.42, z0 + 0.34 + 0.06 * (b % 2)))
        curve_tube('CQ_branch', [s, mid, end], 0.032, 0.008, bark, 5)
        tips.append((end, a))
    tips.append((Vector((0.02, 0, 1.22)), 0.0))

    # Merge all maple leaves into ONE mesh object (huge draw-call & file-size win!)
    lm = bpy.data.meshes.new('CQ_leaves'); bm = bmesh.new()
    outline = [(0, 0), (0.25, 0.20), (0.45, 0.42), (0.58, 0.18), (0.95, 0.12), (0.72, -0.02), (1.0, -0.30),
               (0.62, -0.20), (0.42, -0.42), (0.28, -0.14)]
    for (p, a) in tips:
        for _ in range(22):
            d = Vector((random.gauss(0, 0.17), random.gauss(0, 0.17), random.gauss(0.04, 0.10)))
            size = 0.11 + random.random() * 0.05
            loc = p + d
            rx, ry, rz = random.uniform(-0.8, 0.8), random.uniform(-0.8, 0.8), random.uniform(0, 6.28)
            from mathutils import Euler
            rotm = Euler((rx, ry, rz)).to_matrix()
            mi = random.randrange(len(leaves))
            c = bm.verts.new(loc + rotm @ (Vector((0.5, 0, 0.06)) * size))
            vs = [bm.verts.new(loc + rotm @ (Vector((x, y, 0.0)) * size)) for x, y in outline]
            for i in range(len(vs)):
                f = bm.faces.new((c, vs[i], vs[(i + 1) % len(vs)]))
                f.material_index = mi
        for _ in range(3):
            d = Vector((random.gauss(0, 0.13), random.gauss(0, 0.13), -0.10 - random.random() * 0.06))
            fp = p + d
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.040 + random.random() * 0.012, segments=12, ring_count=7, location=fp)
            f = bpy.context.object; f.name = 'CQ_fruit'; f.data.materials.append(fruit); smooth(f)
            bpy.ops.mesh.primitive_cone_add(radius1=0.018, radius2=0.0, depth=0.02, vertices=6, location=(fp.x, fp.y, fp.z + 0.04))
            c = bpy.context.object; c.name = 'CQ_calyx'; c.data.materials.append(calyx)
            curve_tube('CQ_stem', [(fp.x, fp.y, fp.z + 0.04), (fp.x, fp.y, fp.z + 0.075), (p.x + d.x * .2, p.y + d.y * .2, p.z)], 0.004, 0.004, bark, 3)

    bm.to_mesh(lm); bm.free()
    lo = bpy.data.objects.new('CQ_leaf_canopy', lm)
    bpy.context.collection.objects.link(lo)
    for m_l in leaves: lm.materials.append(m_l)
    for f in lm.polygons: f.use_smooth = True
    return export('CQ_', 'chu-qua.glb')

n1 = make_thanh_linh()
n2 = make_chu_qua()
print('RESULT', n1, n2)
