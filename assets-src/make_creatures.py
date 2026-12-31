import sys, os
sys.path.insert(0, r'C:\Users\hoang\Documents\tu-tien-mo-the-gioi\assets-src')
from detail import detail_pass
import bpy, bmesh, math, random
from mathutils import Vector

OUT = r'C:\Users\hoang\Documents\tu-tien-mo-the-gioi\public\models'

def clean():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.materials): bpy.data.materials.remove(m, do_unlink=True)

def mat(name, col, rough=0.72, metal=0.0, emit=None, es=0.0, double=False):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = min(metal, 0.38)
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    if double: m.use_backface_culling = False
    return m

def P(x, yf, z): return (x, -yf, z)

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
                              export_apply=True, export_yup=True, export_image_format='WEBP')

def fan_wing(name, outline, hinge, sign, m_main, m_acc=None, zlift=0.18, accent_scale=0.58):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    def build(scale, zoff, mi):
        c = bm.verts.new((0, 0, zoff))
        vs = [bm.verts.new((sign * x * scale, -y * scale, zoff + abs(x) * scale * zlift)) for x, y in outline]
        for i in range(len(vs)):
            f = bm.faces.new((c, vs[i], vs[(i + 1) % len(vs)])); f.material_index = mi
    build(1.0, 0.0, 0)
    if m_acc: build(accent_scale, 0.0025, 1)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.location = P(*hinge)
    bpy.context.collection.objects.link(o)
    me.materials.append(m_main)
    if m_acc: me.materials.append(m_acc)
    o.modifiers.new('s', 'SOLIDIFY').thickness = 0.004
    smooth(o); return o

def eye(pre, loc, r, m):
    return ell(pre, loc, (r, r, r), m, 10, 6)

# =============================================================== 1. LINH DIEP (Antique Jade Swallowtail)
def linh_diep():
    clean()
    # Deep antique celadon-jade & indigo-ink wing (no washed-out pastel!)
    wing = mat('LD_wing', (0.09, 0.24, 0.21), 0.65, 0.0, None, 0.0, True)
    acc  = mat('LD_acc',  (0.03, 0.11, 0.14), 0.68, 0.0, (0.08, 0.26, 0.22), 0.18, True)
    body = mat('LD_body', (0.025, 0.04, 0.035), 0.72)
    gold = mat('LD_gold', (0.36, 0.25, 0.07), 0.45, 0.35)
    ell('LD_thorax', (0, 0, 0), (0.015, 0.065, 0.015), body)
    ell('LD_abdomen', (0, -0.085, -0.004), (0.010, 0.07, 0.010), body)
    ell('LD_head', (0, 0.08, 0.004), (0.015, 0.015, 0.015), body, 10, 6)
    for sx in (-1, 1):
        tube('LD_ant', [(sx * 0.004, 0.085, 0.01), (sx * 0.028, 0.14, 0.045), (sx * 0.05, 0.175, 0.065)], 0.0014, 0.0008, body, 2)
        ell('LD_tip', (sx * 0.05, 0.175, 0.065), (0.0038,) * 3, gold, 8, 5)
    out = [(0.01, 0.055), (0.09, 0.155), (0.20, 0.17), (0.28, 0.10), (0.24, 0.02), (0.27, -0.05), (0.21, -0.15),
           (0.11, -0.20), (0.045, -0.13), (0.01, -0.035)]
    fan_wing('wingL', out, (0, 0.02, 0.012), -1, wing, acc)
    fan_wing('wingR', out, (0, 0.02, 0.012), 1, wing, acc)
    export('linh-diep.glb')

# =============================================================== 2. NGOC THO (Carved Mutton-Fat Jade Rabbit)
def ngoc_tho():
    clean()
    # Warm celadon-ivory antique mutton-fat jade (never chalky bleached white!)
    jade  = mat('NT_jade',  (0.46, 0.45, 0.39), 0.62)
    jade2 = mat('NT_jade2', (0.32, 0.34, 0.29), 0.68)
    pink  = mat('NT_pink',  (0.36, 0.18, 0.17), 0.72)
    eyem  = mat('NT_eye',   (0.24, 0.02, 0.02), 0.25)
    gold  = mat('NT_gold',  (0.42, 0.30, 0.08), 0.42, 0.35)
    wood  = mat('NT_wood',  (0.11, 0.065, 0.035), 0.85)
    ell('NT_body', (0, -0.02, 0.19), (0.145, 0.23, 0.165), jade, 20, 12, jitter=0.04, seed=2)
    ell('NT_haunchL', (-0.115, -0.12, 0.13), (0.075, 0.13, 0.10), jade, 14, 8)
    ell('NT_haunchR', (0.115, -0.12, 0.13), (0.075, 0.13, 0.10), jade, 14, 8)
    ell('NT_chest', (0, 0.12, 0.17), (0.105, 0.115, 0.125), jade, 14, 8)
    ell('NT_head', (0, 0.24, 0.31), (0.10, 0.12, 0.10), jade, 18, 10)
    ell('NT_snout', (0, 0.335, 0.29), (0.052, 0.058, 0.044), jade, 12, 8)
    ell('NT_nose', (0, 0.388, 0.295), (0.011, 0.01, 0.01), pink, 8, 6)
    for sx in (-1, 1):
        eye('NT_eye', (sx * 0.062, 0.305, 0.332), 0.016, eyem)
        tube('NT_ear', [(sx * 0.04, 0.22, 0.38), (sx * 0.058, 0.20, 0.51), (sx * 0.068, 0.15, 0.62)], 0.030, 0.013, jade, 5)
        tube('NT_earin', [(sx * 0.04, 0.235, 0.39), (sx * 0.058, 0.215, 0.51), (sx * 0.068, 0.17, 0.61)], 0.016, 0.007, pink, 4)
        ell('NT_paw', (sx * 0.05, 0.21, 0.04), (0.038, 0.065, 0.032), jade, 10, 6)
        ell('NT_foot', (sx * 0.115, -0.04, 0.03), (0.048, 0.115, 0.032), jade, 10, 6)
    ell('NT_tail', (0, -0.26, 0.21), (0.056, 0.056, 0.056), jade2, 12, 8, jitter=0.14, seed=4)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.024, minor_radius=0.0045, major_segments=20, minor_segments=6,
                                     location=P(0, 0.32, 0.38), rotation=(math.radians(70), 0, 0))
    c = bpy.context.object; c.name = 'NT_moon'; c.data.materials.append(gold)
    tube('NT_pestle', [(0.19, 0.15, 0.02), (0.19, 0.15, 0.29)], 0.013, 0.013, wood, 4)
    ell('NT_pestlehead', (0.19, 0.15, 0.30), (0.020, 0.020, 0.028), gold, 10, 6)
    export('ngoc-tho.glb')

# =============================================================== 3 & 6. TURTLES (Hoa Quy & Huyen Vu)
def scute_shell(length, width, height, shell_m, crack_m, loc=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=8, radius=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * width, v.co.y * length, v.co.z * height))
    kill = [f for f in bm.faces if f.calc_center_median().z < 0.0]
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    before = set(bm.faces)
    bmesh.ops.inset_individual(bm, faces=list(bm.faces), thickness=0.026, depth=0.0)
    for f in bm.faces:
        f.material_index = 0 if f in before else 1
        f.smooth = False
    for f in before:
        for v in f.verts: v.co += f.normal * 0.014
    me = bpy.data.meshes.new('shell'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('TURT_shell', me); o.location = P(*loc)
    bpy.context.collection.objects.link(o); me.materials.append(shell_m); me.materials.append(crack_m)
    return o

def turtle_body(L, shell_m, crack_m, skin, belly, eyem, tail=True):
    scute_shell(L * 0.62, L * 0.50, L * 0.36, shell_m, crack_m, (0, 0, L * 0.22))
    ell('TURT_plastron', (0, 0, L * 0.19), (L * 0.46, L * 0.58, L * 0.07), belly, 18, 8)
    ell('TURT_neck', (0, L * 0.58, L * 0.26), (L * 0.10, L * 0.18, L * 0.10), skin)
    ell('TURT_head', (0, L * 0.80, L * 0.30), (L * 0.13, L * 0.16, L * 0.11), skin, 16, 10)
    ell('TURT_beak', (0, L * 0.94, L * 0.275), (L * 0.07, L * 0.06, L * 0.045), skin, 10, 6)
    for sx in (-1, 1):
        eye('TURT_eye', (sx * L * 0.095, L * 0.86, L * 0.335), L * 0.024, eyem)
        for fy in (0.34, -0.36):
            ell('TURT_leg', (sx * L * 0.46, L * fy, L * 0.11), (L * 0.11, L * 0.15, L * 0.11), skin, 12, 8)
            ell('TURT_foot', (sx * L * 0.50, L * fy + L * 0.03, L * 0.045), (L * 0.12, L * 0.17, L * 0.05), skin, 12, 6)
    if tail:
        tube('TURT_tail', [(0, -L * 0.60, L * 0.15), (0, -L * 0.82, L * 0.12), (0, -L * 0.98, L * 0.17)],
             L * 0.07, L * 0.012, skin, 4)

def hoa_quy():
    clean()
    shell = mat('HQ_shell', (0.095, 0.038, 0.022), 0.82)
    crack = mat('HQ_crack', (0.68, 0.22, 0.03), 0.55, 0.0, (0.85, 0.28, 0.04), 1.4)
    skin  = mat('HQ_skin',  (0.16, 0.075, 0.048), 0.84)
    belly = mat('HQ_belly', (0.28, 0.20, 0.12), 0.82)
    eyem  = mat('HQ_eye',   (0.78, 0.36, 0.06), 0.25, 0.0, (0.85, 0.35, 0.05), 1.2)
    turtle_body(0.46, shell, crack, skin, belly, eyem)
    for i in range(3):
        ell('HQ_horn', ((i - 1) * 0.032, 0.36, 0.185), (0.010, 0.010, 0.038), crack, 8, 5)
    export('hoa-quy.glb')

def huyen_vu():
    clean()
    shell  = mat('HV_shell',  (0.055, 0.070, 0.082), 0.72, 0.18)
    crack  = mat('HV_crack',  (0.14, 0.26, 0.32), 0.55, 0.0, (0.12, 0.28, 0.36), 0.65)
    skin   = mat('HV_skin',   (0.085, 0.105, 0.115), 0.78)
    belly  = mat('HV_belly',  (0.22, 0.24, 0.23), 0.82)
    eyem   = mat('HV_eye',    (0.35, 0.55, 0.62), 0.25, 0.0, (0.28, 0.48, 0.58), 1.1)
    snake  = mat('HV_snake',  (0.035, 0.10, 0.085), 0.62)
    snake2 = mat('HV_snake2', (0.26, 0.28, 0.15), 0.68)
    L = 0.62
    turtle_body(L, shell, crack, skin, belly, eyem)
    pts = []
    for i in range(14):
        t = i / 13
        a = t * math.pi * 2.3 + 0.6
        x = math.cos(a) * L * 0.36 * (1 - 0.3 * t); y = math.sin(a) * L * 0.46 * (1 - 0.3 * t)
        u = (x / (L * 0.50)) ** 2 + (y / (L * 0.62)) ** 2
        z = L * 0.22 + L * 0.36 * math.sqrt(max(0.0, 1 - u)) + 0.016
        if i >= 11: z += (i - 10) * 0.04
        pts.append((x, y, z))
    tube('HV_snake', pts, 0.023, 0.015, snake, 5)
    hp = pts[-1]
    ell('HV_snakehead', (hp[0], hp[1], hp[2] + 0.018), (0.030, 0.045, 0.023), snake, 12, 8)
    for sx in (-1, 1):
        eye('HV_snakeeye', (hp[0] + sx * 0.020, hp[1] + 0.026, hp[2] + 0.030), 0.006, eyem)
    for i in range(4):
        ell('HV_belly', pts[2 + i * 3], (0.018, 0.018, 0.011), snake2, 8, 5)
    export('huyen-vu.glb')

# =============================================================== 4. KIM THIEM (Antique Patinated Bronze-Gold Toad)
def kim_thiem():
    clean(); random.seed(5)
    gold  = mat('KT_gold',  (0.36, 0.25, 0.065), 0.48, 0.36)
    gold2 = mat('KT_gold2', (0.20, 0.14, 0.040), 0.62, 0.28)
    belly = mat('KT_belly', (0.44, 0.34, 0.14),  0.58, 0.24)
    red   = mat('KT_red',   (0.28, 0.035, 0.025), 0.55)
    eyem  = mat('KT_eye',   (0.55, 0.44, 0.12),  0.25, 0.0, (0.55, 0.40, 0.08), 0.35)
    pupil = mat('KT_pupil', (0.015, 0.015, 0.015), 0.25)
    ell('KT_body', (0, -0.04, 0.16), (0.185, 0.215, 0.155), gold, 22, 14, jitter=0.04, seed=7)
    ell('KT_belly', (0, 0.02, 0.11), (0.155, 0.155, 0.095), belly, 14, 8)
    ell('KT_head', (0, 0.13, 0.205), (0.175, 0.14, 0.11), gold, 20, 12)
    ell('KT_mouth', (0, 0.235, 0.155), (0.135, 0.011, 0.009), red, 14, 6)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.040, minor_radius=0.010, major_segments=20, minor_segments=8,
                                     location=P(0, 0.25, 0.108), rotation=(math.radians(90), 0, 0))
    c = bpy.context.object; c.name = 'KT_coin'; c.data.materials.append(gold2)
    bpy.ops.mesh.primitive_cube_add(size=0.026, location=P(0, 0.25, 0.108)); q = bpy.context.object
    q.name = 'KT_hole'; q.scale = (0.5, 0.2, 0.5); q.data.materials.append(red)
    for sx in (-1, 1):
        ell('KT_eyeball', (sx * 0.092, 0.11, 0.305), (0.045, 0.045, 0.045), eyem, 14, 8)
        eye('KT_pupil', (sx * 0.096, 0.148, 0.318), 0.020, pupil)
        ell('KT_brow', (sx * 0.092, 0.11, 0.292), (0.052, 0.050, 0.028), gold2, 12, 6)
        ell('KT_thigh', (sx * 0.155, -0.11, 0.10), (0.070, 0.12, 0.092), gold, 14, 8)
        ell('KT_hindfoot', (sx * 0.185, -0.02, 0.024), (0.068, 0.135, 0.028), gold2, 12, 6)
        ell('KT_foreleg', (sx * 0.092, 0.155, 0.065), (0.032, 0.032, 0.065), gold, 10, 6)
        ell('KT_forefoot', (sx * 0.092, 0.185, 0.017), (0.055, 0.068, 0.020), gold2, 12, 6)
    for i in range(24):
        a = random.uniform(0, math.tau); h = random.uniform(0.18, 0.94)
        x = math.cos(a) * 0.185 * math.sqrt(1 - h * h) * 0.97
        y = -0.04 + math.sin(a) * 0.215 * math.sqrt(1 - h * h) * 0.97
        ell('KT_wart', (x, y, 0.16 + 0.155 * h), (0.016, 0.016, 0.011), gold2, 8, 5)
    export('kim-thiem.glb')

# =============================================================== 5. THANH LOAN (Refined Antique Peacock-Teal Luan Bird, 0.64x scale!)
def curved_feather_wing(name, hinge, sign, mats_, n=10, span=0.33):
    """Sculpted 3D arched layered bird wing (upper covert layer + curved primary feathers with thickness — zero paper-fan look!)."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    # Two overlapping tiers: tier 0 = primary flight feathers, tier 1 = shorter upper coverts
    for tier, (cnt, sp, zbase, wid_mul) in enumerate(((n, span, 0.0, 1.0), (n - 2, span * 0.58, 0.014, 1.15))):
        for i in range(cnt):
            t = i / max(1, cnt - 1)
            a = math.radians(-8 + t * 72)
            L = sp * (0.60 + 0.40 * (1 - abs(t - 0.24)))
            w = (0.026 + 0.008 * (1 - t)) * wid_mul
            dx, dy = math.cos(a) * sign, -math.sin(a)
            nx, ny = -dy, dx
            # 3-segment curved feather spine (arches up near shoulder, gently droops at tip!)
            segs = [(0.0, 0.0, 0.15), (0.38, 0.022, 1.0), (0.76, 0.015, 0.82), (1.0, -0.016, 0.08)]
            prev_l = prev_r = None
            for s_idx, (u, arch, wf) in enumerate(segs):
                cx, cy = dx * L * u, dy * L * u
                cz = zbase + arch + abs(cx) * 0.06
                if s_idx == 0:
                    v0 = bm.verts.new((cx, cy, cz))
                    prev_l = prev_r = v0
                elif s_idx == len(segs) - 1:
                    vt = bm.verts.new((cx, cy, cz))
                    f = bm.faces.new((prev_l, vt, prev_r))
                    f.material_index = (i % 2) if tier == 0 else 2
                else:
                    vl = bm.verts.new((cx + nx * w * wf, cy + ny * w * wf, cz + 0.003))
                    vr = bm.verts.new((cx - nx * w * wf, cy - ny * w * wf, cz - 0.002))
                    if s_idx == 1:
                        f = bm.faces.new((prev_l, vl, vr))
                    else:
                        f = bm.faces.new((prev_l, vl, vr, prev_r))
                    f.material_index = (i % 2) if tier == 0 else 2
                    prev_l, prev_r = vl, vr
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.location = P(*hinge); bpy.context.collection.objects.link(o)
    for m in mats_: me.materials.append(m)
    o.modifiers.new('s', 'SOLIDIFY').thickness = 0.004
    smooth(o); return o

def thanh_loan():
    clean()
    # Deep Song-Dynasty mineral peacock-teal, indigo-slate & antique bronze-gold (zero bleached cyan/white!)
    teal  = mat('TL_teal',  (0.028, 0.145, 0.145), 0.68)
    blue  = mat('TL_blue',  (0.022, 0.062, 0.155), 0.70)
    gold  = mat('TL_gold',  (0.36, 0.25, 0.070),   0.48, 0.34)
    cream = mat('TL_cream', (0.34, 0.30, 0.21),    0.72)
    red   = mat('TL_red',   (0.30, 0.045, 0.032),  0.64)
    black = mat('TL_black', (0.015, 0.015, 0.015), 0.28)
    wm = [
        mat('TL_w1', (0.025, 0.135, 0.140), 0.68, 0.0, None, 0.0, True),  # deep teal primaries
        mat('TL_w2', (0.020, 0.068, 0.160), 0.70, 0.0, None, 0.0, True),  # indigo secondaries
        mat('TL_w3', (0.28,  0.20,  0.065), 0.56, 0.26, None, 0.0, True), # antique gold-olive coverts
    ]
    S = 0.64  # Compact, graceful scale relative to player & lotus basin!
    ell('TL_body', (0, -0.015 * S, 0), (0.072 * S, 0.175 * S, 0.072 * S), teal, 18, 10)
    ell('TL_breast', (0, 0.055 * S, -0.01 * S), (0.066 * S, 0.105 * S, 0.065 * S), cream, 14, 8)
    tube('TL_neck', [(0, 0.11 * S, 0.02 * S), (0, 0.18 * S, 0.08 * S), (0, 0.21 * S, 0.14 * S)], 0.038 * S, 0.028 * S, teal, 6)
    ell('TL_head', (0, 0.225 * S, 0.165 * S), (0.042 * S, 0.054 * S, 0.042 * S), teal, 14, 8)
    tube('TL_beak', [(0, 0.26 * S, 0.16 * S), (0, 0.315 * S, 0.142 * S)], 0.016 * S, 0.004 * S, gold, 4)
    for sx in (-1, 1):
        eye('TL_eye', (sx * 0.031 * S, 0.238 * S, 0.178 * S), 0.009 * S, black)
        ell('TL_cheek', (sx * 0.036 * S, 0.228 * S, 0.158 * S), (0.010 * S, 0.012 * S, 0.008 * S), red, 8, 5)
    for i in range(5):
        a = (i - 2) * 0.22
        tube('TL_crest', [
            (0, 0.21 * S, 0.195 * S),
            (math.sin(a) * 0.028 * S, 0.17 * S, (0.275 + 0.018 * (2 - abs(i - 2))) * S),
            (math.sin(a) * 0.046 * S, 0.11 * S, (0.295 + 0.026 * (2 - abs(i - 2))) * S),
        ], 0.007 * S, 0.002 * S, gold if i == 2 else blue, 3)
    for k, sx in enumerate((-0.048, 0.0, 0.048)):
        tube('TL_tail', [
            (0, -0.155 * S, 0.0),
            (sx * 1.35 * S, -0.33 * S, (-0.025 + 0.025 * (k == 1)) * S),
            (sx * 2.05 * S, (-0.60 - 0.07 * (k == 1)) * S, -0.09 * S),
        ], 0.015 * S, 0.004 * S, teal if k == 1 else blue, 4)
        ell('TL_tailEye', (sx * 2.05 * S, (-0.60 - 0.07 * (k == 1)) * S, -0.09 * S),
            (0.020 * S, 0.032 * S, 0.009 * S), gold, 10, 6)
    for sx in (-1, 1):
        tube('TL_leg', [(sx * 0.028 * S, 0.0, -0.055 * S), (sx * 0.028 * S, 0.018 * S, -0.13 * S)], 0.006 * S, 0.005 * S, gold, 3)
        ell('TL_toe', (sx * 0.028 * S, 0.036 * S, -0.14 * S), (0.011 * S, 0.032 * S, 0.006 * S), gold, 6, 4)
    curved_feather_wing('wingL', (-0.052 * S, 0.038 * S, 0.028 * S), -1, wm, 10, 0.34)
    curved_feather_wing('wingR', (0.052 * S, 0.038 * S, 0.028 * S), 1, wm, 10, 0.34)
    export('thanh-loan.glb')

linh_diep(); ngoc_tho(); hoa_quy(); kim_thiem(); thanh_loan(); huyen_vu()
print('RESULT done')
