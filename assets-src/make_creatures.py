import sys, os
sys.path.insert(0, r'C:\Users\hoang\Documents\tu-tien-mo-the-gioi\assets-src')
from detail import detail_pass
import bpy, bmesh, math, random
from mathutils import Vector

OUT = r'C:\Users\hoang\Documents\tu-tien-mo-the-gioi\public\models'

def clean():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)

def mat(name, col, rough=0.6, metal=0.0, emit=None, es=0.0, double=False):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    if double: m.use_backface_culling = False
    return m

def P(x, yf, z): return (x, -yf, z)   # yf = forward; glTF +Z == Blender -Y

def smooth(o):
    for f in o.data.polygons: f.use_smooth = True

def ell(pre, loc, sc, m, seg=18, ring=10, rot=(0, 0, 0), jitter=0.0, seed=1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=seg, ring_count=ring, location=P(*loc))
    o = bpy.context.object; o.name = pre; o.scale = sc; o.rotation_euler = rot
    if jitter:
        r = random.Random(seed)
        for v in o.data.vertices: v.co *= 1 + (r.random() - 0.5) * jitter
    o.data.materials.append(m); smooth(o); return o

def tube(pre, pts, r0, r1, m, bevel_res=3):
    cu = bpy.data.curves.new(pre, 'CURVE'); cu.dimensions = '3D'
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        bp = sp.bezier_points[i]; bp.co = P(*p); bp.handle_left_type = bp.handle_right_type = 'AUTO'
        bp.radius = r0 + (r1 - r0) * i / max(1, len(pts) - 1)
    cu.bevel_depth = 1.0; cu.bevel_resolution = bevel_res; cu.resolution_u = 10; cu.use_fill_caps = True
    o = bpy.data.objects.new(pre, cu); bpy.context.collection.objects.link(o); cu.materials.append(m); return o

def export(name):
    detail_pass()
    objs = list(bpy.data.objects)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(filepath=OUT + '\\' + name, export_format='GLB', use_selection=True,
                              export_apply=True, export_yup=True)

def fan_wing(name, outline, hinge, sign, m_main, m_acc=None, zlift=0.15, accent_scale=0.55):
    """Flat membrane wing. Origin sits at the hinge so the game can flap it around the body."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    def build(scale, zoff, mi):
        c = bm.verts.new((0, 0, zoff))
        vs = [bm.verts.new((sign * x * scale, -(y - 0.0) * scale, zoff + abs(x) * scale * zlift)) for x, y in outline]
        for i in range(len(vs)):
            f = bm.faces.new((c, vs[i], vs[(i + 1) % len(vs)])); f.material_index = mi
    build(1.0, 0.0, 0)
    if m_acc: build(accent_scale, 0.002, 1)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.location = P(*hinge)
    bpy.context.collection.objects.link(o)
    me.materials.append(m_main)
    if m_acc: me.materials.append(m_acc)
    smooth(o); return o

def eye(pre, loc, r, m):
    return ell(pre, loc, (r, r, r), m, 10, 6)

# =============================================================== LINH DIEP (butterfly)
def linh_diep():
    clean()
    wing = mat('LD_wing', (0.55, 0.82, 0.74), 0.35, 0.0, (0.35, 0.75, 0.65), 0.25, True)
    acc = mat('LD_acc', (0.10, 0.34, 0.36), 0.4, 0.0, (0.2, 0.6, 0.6), 0.3, True)
    body = mat('LD_body', (0.04, 0.09, 0.08), 0.5)
    gold = mat('LD_gold', (0.75, 0.58, 0.18), 0.35, 0.6)
    ell('LD_thorax', (0, 0, 0), (0.016, 0.07, 0.016), body)
    ell('LD_abdomen', (0, -0.09, -0.004), (0.011, 0.075, 0.011), body)
    ell('LD_head', (0, 0.085, 0.004), (0.016, 0.016, 0.016), body, 10, 6)
    for sx in (-1, 1):
        tube('LD_ant', [(sx * 0.004, 0.09, 0.01), (sx * 0.03, 0.15, 0.05), (sx * 0.055, 0.19, 0.07)], 0.0014, 0.0008, body, 2)
        ell('LD_tip', (sx * 0.055, 0.19, 0.07), (0.004,) * 3, gold, 8, 5)
    out = [(0.01, 0.06), (0.10, 0.17), (0.22, 0.19), (0.31, 0.12), (0.28, 0.02), (0.31, -0.05), (0.24, -0.17),
           (0.13, -0.22), (0.05, -0.15), (0.01, -0.04)]
    fan_wing('wingL', out, (0, 0.02, 0.012), -1, wing, acc)
    fan_wing('wingR', out, (0, 0.02, 0.012), 1, wing, acc)
    export('linh-diep.glb')

# =============================================================== NGOC THO (jade rabbit)
def ngoc_tho():
    clean()
    jade = mat('NT_jade', (0.84, 0.86, 0.80), 0.32)
    jade2 = mat('NT_jade2', (0.62, 0.72, 0.64), 0.38)
    pink = mat('NT_pink', (0.78, 0.50, 0.50), 0.55)
    eyem = mat('NT_eye', (0.45, 0.02, 0.03), 0.15)
    gold = mat('NT_gold', (0.85, 0.65, 0.2), 0.3, 0.7)
    wood = mat('NT_wood', (0.22, 0.13, 0.07), 0.8)
    ell('NT_body', (0, -0.02, 0.19), (0.15, 0.24, 0.17), jade, 20, 12)
    ell('NT_haunchL', (-0.12, -0.12, 0.13), (0.075, 0.13, 0.10), jade, 14, 8)
    ell('NT_haunchR', (0.12, -0.12, 0.13), (0.075, 0.13, 0.10), jade, 14, 8)
    ell('NT_chest', (0, 0.12, 0.17), (0.11, 0.12, 0.13), jade, 14, 8)
    ell('NT_head', (0, 0.24, 0.31), (0.105, 0.125, 0.105), jade, 18, 10)
    ell('NT_snout', (0, 0.34, 0.29), (0.055, 0.06, 0.045), jade, 12, 8)
    ell('NT_nose', (0, 0.395, 0.295), (0.012, 0.01, 0.01), pink, 8, 6)
    for sx in (-1, 1):
        eye('NT_eye', (sx * 0.065, 0.31, 0.335), 0.017, eyem)
        # tall ear with pink inner
        tube('NT_ear', [(sx * 0.04, 0.22, 0.38), (sx * 0.06, 0.20, 0.52), (sx * 0.07, 0.15, 0.64)], 0.032, 0.014, jade, 5)
        tube('NT_earin', [(sx * 0.04, 0.235, 0.39), (sx * 0.06, 0.215, 0.52), (sx * 0.07, 0.17, 0.63)], 0.017, 0.008, pink, 4)
        ell('NT_paw', (sx * 0.05, 0.22, 0.04), (0.04, 0.07, 0.035), jade, 10, 6)
        ell('NT_foot', (sx * 0.12, -0.04, 0.03), (0.05, 0.12, 0.035), jade, 10, 6)
    ell('NT_tail', (0, -0.27, 0.22), (0.06, 0.06, 0.06), jade2, 12, 8, jitter=0.15, seed=4)
    # crescent moon mark on the forehead
    bpy.ops.mesh.primitive_torus_add(major_radius=0.026, minor_radius=0.005, major_segments=20, minor_segments=6,
                                     location=P(0, 0.325, 0.385), rotation=(math.radians(70), 0, 0))
    c = bpy.context.object; c.name = 'NT_moon'; c.scale = (1, 1, 1); c.data.materials.append(gold)
    # little jade pestle held at its side
    tube('NT_pestle', [(0.2, 0.15, 0.02), (0.2, 0.15, 0.30)], 0.014, 0.014, wood, 4)
    ell('NT_pestlehead', (0.2, 0.15, 0.31), (0.022, 0.022, 0.03), gold, 10, 6)
    export('ngoc-tho.glb')

# =============================================================== turtle builder
def scute_shell(length, width, height, shell_m, crack_m, loc=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=8, radius=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * width, v.co.y * length, v.co.z * height))
    kill = [f for f in bm.faces if f.calc_center_median().z < 0.0]
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    before = set(bm.faces)
    r = bmesh.ops.inset_individual(bm, faces=list(bm.faces), thickness=0.028, depth=0.0)
    for f in bm.faces:
        f.material_index = 0 if f in before else 1
        f.smooth = False
    for f in before:
        for v in f.verts: v.co += f.normal * 0.012
    me = bpy.data.meshes.new('shell'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('TURT_shell', me); o.location = P(*loc)
    bpy.context.collection.objects.link(o); me.materials.append(shell_m); me.materials.append(crack_m)
    return o

def turtle_body(L, shell_m, crack_m, skin, belly, eyem, tail=True):
    """L = overall half-length scale; returns nothing. Faces forward (+yf)."""
    scute_shell(L * 0.62, L * 0.50, L * 0.36, shell_m, crack_m, (0, 0, L * 0.22))
    ell('TURT_plastron', (0, 0, L * 0.19), (L * 0.46, L * 0.58, L * 0.07), belly, 18, 8)
    ell('TURT_neck', (0, L * 0.58, L * 0.26), (L * 0.10, L * 0.18, L * 0.10), skin)
    ell('TURT_head', (0, L * 0.80, L * 0.30), (L * 0.13, L * 0.16, L * 0.11), skin, 16, 10)
    ell('TURT_beak', (0, L * 0.94, L * 0.275), (L * 0.07, L * 0.06, L * 0.045), skin, 10, 6)
    for sx in (-1, 1):
        eye('TURT_eye', (sx * L * 0.095, L * 0.86, L * 0.335), L * 0.026, eyem)
        for fy in (0.34, -0.36):   # four stout legs
            ell('TURT_leg', (sx * L * 0.46, L * fy, L * 0.11), (L * 0.11, L * 0.15, L * 0.11), skin, 12, 8)
            ell('TURT_foot', (sx * L * 0.50, L * fy + L * 0.03, L * 0.045), (L * 0.12, L * 0.17, L * 0.05), skin, 12, 6)
    if tail:
        tube('TURT_tail', [(0, -L * 0.60, L * 0.15), (0, -L * 0.82, L * 0.12), (0, -L * 0.98, L * 0.17)],
             L * 0.07, L * 0.012, skin, 4)

def hoa_quy():
    clean()
    shell = mat('HQ_shell', (0.17, 0.065, 0.04), 0.78)
    crack = mat('HQ_crack', (0.95, 0.38, 0.06), 0.5, 0.0, (1.0, 0.42, 0.08), 3.0)
    skin = mat('HQ_skin', (0.30, 0.13, 0.08), 0.8)
    belly = mat('HQ_belly', (0.55, 0.38, 0.22), 0.8)
    eyem = mat('HQ_eye', (1.0, 0.55, 0.1), 0.2, 0.0, (1.0, 0.5, 0.1), 2.0)
    turtle_body(0.52, shell, crack, skin, belly, eyem)
    # small ember crown on the head
    for i in range(3):
        ell('HQ_horn', ((i - 1) * 0.035, 0.40, 0.205), (0.012, 0.012, 0.045), crack, 8, 5)
    export('hoa-quy.glb')

def huyen_vu():
    clean()
    shell = mat('HV_shell', (0.10, 0.13, 0.16), 0.55, 0.2)
    crack = mat('HV_crack', (0.35, 0.65, 0.85), 0.4, 0.0, (0.25, 0.6, 0.9), 1.6)
    skin = mat('HV_skin', (0.15, 0.19, 0.22), 0.7)
    belly = mat('HV_belly', (0.42, 0.45, 0.46), 0.8)
    eyem = mat('HV_eye', (0.6, 0.9, 1.0), 0.2, 0.0, (0.5, 0.85, 1.0), 2.0)
    snake = mat('HV_snake', (0.07, 0.20, 0.17), 0.45)
    snake2 = mat('HV_snake2', (0.55, 0.62, 0.30), 0.5)
    L = 0.72
    turtle_body(L, shell, crack, skin, belly, eyem)
    # serpent coiled over the shell, head raised at the rear (Xuan Wu)
    pts = []
    for i in range(14):
        t = i / 13
        a = t * math.pi * 2.3 + 0.6
        x = math.cos(a) * L * 0.36 * (1 - 0.3 * t); y = math.sin(a) * L * 0.46 * (1 - 0.3 * t)
        u = (x / (L * 0.50)) ** 2 + (y / (L * 0.62)) ** 2
        z = L * 0.22 + L * 0.36 * math.sqrt(max(0.0, 1 - u)) + 0.018
        if i >= 11: z += (i - 10) * 0.045
        pts.append((x, y, z))
    tube('HV_snake', pts, 0.026, 0.017, snake, 5)
    hp = pts[-1]
    ell('HV_snakehead', (hp[0], hp[1], hp[2] + 0.02), (0.034, 0.05, 0.026), snake, 12, 8)
    for sx in (-1, 1):
        eye('HV_snakeeye', (hp[0] + sx * 0.022, hp[1] + 0.03, hp[2] + 0.035), 0.007, eyem)
    for i in range(4):
        ell('HV_belly', pts[2 + i * 3], (0.02, 0.02, 0.012), snake2, 8, 5)
    export('huyen-vu.glb')

# =============================================================== KIM THIEM (golden money toad)
def kim_thiem():
    clean(); random.seed(5)
    gold = mat('KT_gold', (0.80, 0.58, 0.14), 0.30, 0.45)
    gold2 = mat('KT_gold2', (0.55, 0.36, 0.08), 0.45, 0.35)
    belly = mat('KT_belly', (0.88, 0.76, 0.40), 0.4, 0.3)
    red = mat('KT_red', (0.55, 0.05, 0.04), 0.35)
    eyem = mat('KT_eye', (0.9, 0.82, 0.3), 0.15, 0.0, (1.0, 0.8, 0.2), 0.8)
    pupil = mat('KT_pupil', (0.02, 0.02, 0.02), 0.2)
    ell('KT_body', (0, -0.04, 0.17), (0.20, 0.23, 0.17), gold, 22, 14)
    ell('KT_belly', (0, 0.02, 0.12), (0.17, 0.17, 0.10), belly, 14, 8)
    ell('KT_head', (0, 0.14, 0.22), (0.19, 0.15, 0.12), gold, 20, 12)
    # wide mouth line + coin
    ell('KT_mouth', (0, 0.255, 0.165), (0.15, 0.012, 0.010), red, 14, 6)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.045, minor_radius=0.011, major_segments=20, minor_segments=8,
                                     location=P(0, 0.27, 0.115), rotation=(math.radians(90), 0, 0))
    c = bpy.context.object; c.name = 'KT_coin'; c.data.materials.append(gold2)
    bpy.ops.mesh.primitive_cube_add(size=0.03, location=P(0, 0.27, 0.115)); q = bpy.context.object
    q.name = 'KT_hole'; q.scale = (0.5, 0.2, 0.5); q.data.materials.append(red)
    for sx in (-1, 1):
        ell('KT_eyeball', (sx * 0.10, 0.12, 0.33), (0.050, 0.050, 0.050), eyem, 14, 8)
        eye('KT_pupil', (sx * 0.105, 0.16, 0.345), 0.022, pupil)
        ell('KT_brow', (sx * 0.10, 0.12, 0.315), (0.058, 0.055, 0.03), gold2, 12, 6)
        ell('KT_thigh', (sx * 0.17, -0.12, 0.11), (0.075, 0.13, 0.10), gold, 14, 8)
        ell('KT_hindfoot', (sx * 0.20, -0.02, 0.025), (0.075, 0.15, 0.03), gold2, 12, 6)
        ell('KT_foreleg', (sx * 0.10, 0.17, 0.07), (0.035, 0.035, 0.07), gold, 10, 6)
        ell('KT_forefoot', (sx * 0.10, 0.20, 0.018), (0.06, 0.075, 0.022), gold2, 12, 6)
    for i in range(26):   # warts along the back
        a = random.uniform(0, math.tau); h = random.uniform(0.15, 0.95)
        x = math.cos(a) * 0.20 * math.sqrt(1 - h * h) * 0.97
        y = -0.04 + math.sin(a) * 0.23 * math.sqrt(1 - h * h) * 0.97
        if math.sin(a) < -0.2 or True:
            ell('KT_wart', (x, y, 0.17 + 0.17 * h), (0.018, 0.018, 0.012), gold2, 8, 5)
    export('kim-thiem.glb')

# =============================================================== THANH LOAN (azure luan bird)
def feather_wing(name, hinge, sign, mats_, n=9, span=0.5):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    for i in range(n):
        t = i / (n - 1)
        a = math.radians(-12 + t * 78)           # primaries sweep backwards
        L = span * (0.62 + 0.38 * (1 - abs(t - 0.2)))
        w = 0.040 + 0.012 * (1 - t)
        dx, dy = math.cos(a) * sign, -math.sin(a)
        nx, ny = -dy, dx
        pts = [(0, 0), (dx * L * 0.35 + nx * w, dy * L * 0.35 + ny * w), (dx * L * 0.82 + nx * w * 0.8, dy * L * 0.82 + ny * w * 0.8),
               (dx * L, dy * L), (dx * L * 0.82 - nx * w * 0.8, dy * L * 0.82 - ny * w * 0.8), (dx * L * 0.35 - nx * w, dy * L * 0.35 - ny * w)]
        vs = [bm.verts.new((px, py, 0.012 * i + abs(px) * 0.12)) for px, py in pts]
        f = bm.faces.new(vs); f.material_index = i % 3 if i < n - 1 else 2
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.location = P(*hinge); bpy.context.collection.objects.link(o)
    for m in mats_: me.materials.append(m)
    smooth(o); return o

def thanh_loan():
    clean()
    teal = mat('TL_teal', (0.10, 0.42, 0.40), 0.4)
    blue = mat('TL_blue', (0.08, 0.20, 0.42), 0.4)
    gold = mat('TL_gold', (0.80, 0.60, 0.18), 0.3, 0.5)
    cream = mat('TL_cream', (0.88, 0.84, 0.66), 0.5)
    red = mat('TL_red', (0.70, 0.12, 0.08), 0.4)
    black = mat('TL_black', (0.02, 0.02, 0.02), 0.3)
    wm = [mat('TL_w1', (0.08, 0.38, 0.40), 0.4, 0.0, None, 0.0, True), mat('TL_w2', (0.07, 0.22, 0.46), 0.4, 0.0, None, 0.0, True),
          mat('TL_w3', (0.82, 0.62, 0.20), 0.35, 0.3, None, 0.0, True)]
    ell('TL_body', (0, -0.02, 0), (0.075, 0.18, 0.075), teal, 18, 10, jitter=0.0)
    ell('TL_breast', (0, 0.06, -0.01), (0.07, 0.11, 0.07), cream, 14, 8)
    tube('TL_neck', [(0, 0.12, 0.02), (0, 0.19, 0.08), (0, 0.22, 0.14)], 0.040, 0.030, teal, 6)
    ell('TL_head', (0, 0.235, 0.165), (0.043, 0.055, 0.043), teal, 14, 8)
    tube('TL_beak', [(0, 0.27, 0.16), (0, 0.32, 0.145)], 0.017, 0.004, gold, 4)
    for sx in (-1, 1):
        eye('TL_eye', (sx * 0.032, 0.245, 0.18), 0.009, black)
        ell('TL_cheek', (sx * 0.038, 0.235, 0.158), (0.012, 0.014, 0.010), red, 8, 5)
    for i in range(5):  # crown plume
        a = (i - 2) * 0.22
        tube('TL_crest', [(0, 0.22, 0.20), (math.sin(a) * 0.03, 0.18, 0.28 + 0.02 * (2 - abs(i - 2))),
                          (math.sin(a) * 0.05, 0.12, 0.30 + 0.03 * (2 - abs(i - 2)))], 0.008, 0.002, gold if i == 2 else blue, 3)
    # long trailing tail plumes with golden eyes
    for k, sx in enumerate((-0.05, 0.0, 0.05)):
        tube('TL_tail', [(0, -0.16, 0.0), (sx * 1.4, -0.34, -0.03 + 0.03 * (k == 1)), (sx * 2.2, -0.62 - 0.08 * (k == 1), -0.10)],
             0.016, 0.004, teal if k == 1 else blue, 4)
        ell('TL_tailEye', (sx * 2.2, -0.62 - 0.08 * (k == 1), -0.10), (0.022, 0.034, 0.010), gold, 10, 6)
    for sx in (-1, 1):
        tube('TL_leg', [(sx * 0.03, 0.0, -0.06), (sx * 0.03, 0.02, -0.14)], 0.007, 0.006, gold, 3)
        ell('TL_toe', (sx * 0.03, 0.04, -0.15), (0.012, 0.035, 0.006), gold, 6, 4)
    feather_wing('wingL', (-0.055, 0.04, 0.03), -1, wm, 9, 0.50)
    feather_wing('wingR', (0.055, 0.04, 0.03), 1, wm, 9, 0.50)
    export('thanh-loan.glb')

linh_diep(); ngoc_tho(); hoa_quy(); kim_thiem(); thanh_loan(); huyen_vu()
print('RESULT done')
