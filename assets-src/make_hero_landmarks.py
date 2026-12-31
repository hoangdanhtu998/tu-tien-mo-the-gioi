import sys, os
sys.path.insert(0, r'C:\Users\hoang\Documents\tu-tien-mo-the-gioi\assets-src')
from detail import detail_pass
import bpy, bmesh, math, random
from mathutils import Vector, Euler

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
    b.inputs['Metallic'].default_value = min(metal, 0.36)
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    if double: m.use_backface_culling = False
    return m

def smooth(o):
    for f in o.data.polygons: f.use_smooth = True

def cyl(name, r1, r2, h, segs, loc, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=segs, radius1=r1, radius2=r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.data.materials.append(m); smooth(o); return o

def box(name, sx, sy, sz, loc, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = (sx, sy, sz); o.data.materials.append(m); return o

def sph(name, r, loc, m, sc=(1, 1, 1), seg=16, ring=10):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=ring, location=loc)
    o = bpy.context.object; o.name = name; o.scale = sc; o.data.materials.append(m); smooth(o); return o

def torus(name, R, r, loc, m, rot=(0, 0, 0), ms=24, ns=8):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=ms, minor_segments=ns, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.data.materials.append(m); smooth(o); return o

def curved_roof(name, sides, r_bot, r_top, h, flare, loc, m):
    """Authentic upturned East-Asian curved pagoda roof with upturned eaves & corner ridges."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    rings = 7
    verts = []
    for ri in range(rings):
        t = ri / (rings - 1)
        # Concave sweep: steeper near top, flaring gracefully outward at eaves!
        rad = r_bot * ((1 - t) ** 1.45) + r_top * (1 - (1 - t) ** 1.45)
        z = h * (t ** 1.25)
        # Upturned eaves at bottom ring
        eave_lift = flare * ((1 - t) ** 3.0)
        row = []
        for si in range(sides):
            a = (si / sides) * math.tau + math.pi / sides
            # Corner ribs project further out & higher for classic upturned temple eaves!
            corner = 1.0 + 0.14 * ((1 - t) ** 2.0)
            x = math.cos(a) * rad * corner
            y = math.sin(a) * rad * corner
            row.append(bm.verts.new((x, y, z + eave_lift)))
        verts.append(row)
    for ri in range(rings - 1):
        for si in range(sides):
            sn = (si + 1) % sides
            bm.faces.new((verts[ri][si], verts[ri][sn], verts[ri + 1][sn], verts[ri + 1][si]))
    # Cap top
    top_c = bm.verts.new((0, 0, h + 0.04))
    for si in range(sides):
        bm.faces.new((verts[-1][si], verts[-1][(si + 1) % sides], top_c))
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.location = loc
    bpy.context.collection.objects.link(o); me.materials.append(m)
    o.modifiers.new('s', 'SOLIDIFY').thickness = 0.045
    smooth(o); return o

def lotus_petal(name, length, width, tilt, yaw, z0, r0, m):
    """3D cupped sculpted lotus petal with raised rim and pointed tip."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    segs = 6
    rows = []
    for i in range(segs + 1):
        t = i / segs
        w = width * math.sin(t * math.pi) ** 0.72 + 0.004
        # Curve outward then curl softly upward at tip
        rad = r0 + length * (t * 0.85 + 0.15 * math.sin(t * math.pi))
        z = z0 + length * math.sin(tilt) * (t ** 1.15) + 0.05 * math.sin(t * math.pi)
        cup = 0.045 * math.sin(t * math.pi)
        row = []
        for s in (-1, 0, 1):
            lat = s * w
            # Local X = rad, Y = lat, Z = z + cup when edge
            row.append(bm.verts.new((rad, lat, z + abs(s) * cup)))
        rows.append(row)
    for i in range(segs):
        for j in range(2):
            bm.faces.new((rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]))
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.rotation_euler[2] = yaw
    bpy.context.collection.objects.link(o); me.materials.append(m)
    o.modifiers.new('s', 'SOLIDIFY').thickness = 0.018
    smooth(o); return o

def export(name):
    detail_pass(seed=17)
    objs = list(bpy.data.objects)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(filepath=OUT + '\\' + name, export_format='GLB',
                              use_selection=True, export_apply=True, export_yup=True, export_image_format='WEBP')
    return len(objs)

# ==============================================================================
# 1. TỤ LINH NGỌC TRÌ (`tu-linh-ngoc-tri.glb`) — Hero Lotus Spirit Fountain!
# ==============================================================================
def make_lotus_fountain():
    clean()
    granite  = mat('F_granite',  (0.17, 0.18, 0.17), 0.85)
    darkst   = mat('F_darkst',   (0.10, 0.11, 0.105), 0.88)
    bronze   = mat('F_bronze',   (0.28, 0.21, 0.09), 0.48, 0.34)
    jade     = mat('F_jade',     (0.12, 0.26, 0.22), 0.42, 0.05)
    jade_hi  = mat('F_jade_hi',  (0.24, 0.40, 0.34), 0.36, 0.05)
    pearl    = mat('F_pearl',    (0.88, 0.78, 0.48), 0.18, 0.0, (0.95, 0.82, 0.46), 1.6)
    moss     = mat('F_moss',     (0.05, 0.11, 0.035), 0.90)

    # Stepped octagonal carved granite base & basin wall (radius ~1.55m, sits around existing water cylinder at y=0.42)
    cyl('F_plinth0', 1.72, 1.66, 0.14, 8, (0, 0, 0.07), darkst)
    cyl('F_plinth1', 1.56, 1.50, 0.16, 8, (0, 0, 0.22), granite)
    # Hollow octagonal stone rim (8 carved rim blocks + 8 corner lotus-bud posts!)
    for i in range(8):
        a = (i / 8) * math.tau
        a_mid = a + math.pi / 8
        rx, ry = math.cos(a_mid) * 1.38, math.sin(a_mid) * 1.38
        box(f'F_wall_{i}', 0.24, 1.14, 0.44, (rx, ry, 0.46), granite, (0, 0, a_mid))
        box(f'F_cap_{i}',  0.30, 1.18, 0.09, (rx, ry, 0.70), darkst,  (0, 0, a_mid))
        # Bronze filigree inlay bar on outer face
        bx, by = math.cos(a_mid) * 1.51, math.sin(a_mid) * 1.51
        box(f'F_trim_{i}', 0.03, 0.82, 0.08, (bx, by, 0.48), bronze, (0, 0, a_mid))
        # Corner carved pillar with bronze lotus finial
        px, py = math.cos(a) * 1.44, math.sin(a) * 1.44
        cyl(f'F_post_{i}', 0.13, 0.11, 0.62, 8, (px, py, 0.56), darkst)
        sph(f'F_finial_{i}', 0.085, (px, py, 0.93), bronze, (1.0, 1.0, 1.35), 12, 8)

    # Central carved pedestal rising from the pond
    cyl('F_ped_base', 0.52, 0.36, 0.48, 12, (0, 0, 0.44), darkst)
    torus('F_ped_ring', 0.38, 0.045, (0, 0, 0.66), bronze)
    cyl('F_ped_stem', 0.24, 0.30, 0.46, 12, (0, 0, 0.88), granite)
    torus('F_ped_collar', 0.33, 0.04, (0, 0, 1.10), bronze)

    # 3-Tier Sculpted 24-Petal Jade Lotus Blossom crowning the fountain!
    for i in range(10):
        lotus_petal(f'F_petA_{i}', 0.58, 0.19, 0.22, (i / 10) * math.tau, 1.06, 0.16, jade)
    for i in range(8):
        lotus_petal(f'F_petB_{i}', 0.46, 0.16, 0.58, (i / 8) * math.tau + 0.2, 1.12, 0.12, jade_hi)
    for i in range(6):
        lotus_petal(f'F_petC_{i}', 0.34, 0.12, 1.02, (i / 6) * math.tau + 0.5, 1.18, 0.08, jade_hi)

    # Luminous Golden-Jade Spirit Pearl cradled inside the lotus + delicate bronze halo ring
    sph('F_pearl', 0.16, (0, 0, 1.54), pearl, (1, 1, 1), 16, 12)
    torus('F_halo', 0.32, 0.018, (0, 0, 1.54), bronze, (math.radians(78), 0, 0), 28, 8)
    # 4 mossy river stones nestled at the outer base
    for i, (sx, sy, sr) in enumerate(((1.68, 0.52, 0.22), (-1.62, -0.68, 0.25), (0.72, -1.65, 0.19), (-0.85, 1.62, 0.21))):
        sph(f'F_rock_{i}', sr, (sx, sy, sr * 0.48), moss if i % 2 else darkst, (1.3, 1.0, 0.62), 10, 7)
    return export('tu-linh-ngoc-tri.glb')

# ==============================================================================
# 2. ẨN LINH THẠCH ĐĂNG (`an-linh-thach-dang.glb`) — Carved Pagoda Stone Lantern!
# ==============================================================================
def make_pagoda_lantern():
    clean()
    stone  = mat('L_stone',  (0.18, 0.19, 0.175), 0.86)
    darkst = mat('L_darkst', (0.11, 0.12, 0.115), 0.88)
    bronze = mat('L_bronze', (0.30, 0.22, 0.09),  0.46, 0.35)
    core   = mat('L_core',   (0.95, 0.72, 0.32),  0.25, 0.0, (1.0, 0.74, 0.30), 2.2)

    # Hexagonal stepped lotus pedestal
    cyl('L_base0', 0.58, 0.52, 0.18, 6, (0, 0, 0.09), darkst)
    cyl('L_base1', 0.46, 0.34, 0.22, 6, (0, 0, 0.29), stone)
    torus('L_ring0', 0.30, 0.032, (0, 0, 0.42), bronze, ms=18)
    # Tapered hexagonal stone column with carved collar rings
    cyl('L_shaft', 0.20, 0.16, 1.32, 6, (0, 0, 1.08), stone)
    torus('L_ring1', 0.20, 0.025, (0, 0, 1.08), bronze, ms=18)
    torus('L_ring2', 0.22, 0.030, (0, 0, 1.72), bronze, ms=18)
    # Flared lotus-tray platform for the firebox
    cyl('L_tray0', 0.24, 0.48, 0.20, 6, (0, 0, 1.84), darkst)
    cyl('L_tray1', 0.50, 0.46, 0.08, 6, (0, 0, 1.98), stone)
    # Open-lattice firebox with 6 bronze-stone mullions & glowing amber flame core
    sph('L_flame', 0.17, (0, 0, 2.28), core, (0.85, 0.85, 1.25), 12, 8)
    for i in range(6):
        a = (i / 6) * math.tau + math.pi / 6
        mx, my = math.cos(a) * 0.33, math.sin(a) * 0.33
        cyl(f'L_mull_{i}', 0.036, 0.032, 0.56, 6, (mx, my, 2.28), darkst)
    # Sweeping upturned 6-corner temple pagoda roof!
    curved_roof('L_roof', 6, 0.72, 0.14, 0.52, 0.14, (0, 0, 2.52), stone)
    # Bronze gourd finial + upturned eave bells
    cyl('L_fin0', 0.14, 0.06, 0.12, 8, (0, 0, 3.08), bronze)
    sph('L_fin1', 0.085, (0, 0, 3.22), bronze, (1.0, 1.0, 1.35), 12, 8)
    for i in range(6):
        a = (i / 6) * math.tau + math.pi / 6
        bx, by = math.cos(a) * 0.74, math.sin(a) * 0.74
        cyl(f'L_bell_{i}', 0.025, 0.040, 0.09, 6, (bx, by, 2.56), bronze)
    return export('an-linh-thach-dang.glb')

# ==============================================================================
# 3. ĐỘNG PHỦ BẠCH NGỌC ĐÀI (`dong-phu-altar.glb`) — Meditation Cushion + Twin Censers + Dao Stele!
# ==============================================================================
def make_dong_phu_altar():
    clean()
    marble = mat('D_marble', (0.44, 0.43, 0.39), 0.58)
    slate  = mat('D_slate',  (0.14, 0.15, 0.16), 0.84)
    bronze = mat('D_bronze', (0.30, 0.22, 0.09), 0.46, 0.35)
    silk   = mat('D_silk',   (0.38, 0.07, 0.06), 0.74)
    gold   = mat('D_gold',   (0.46, 0.34, 0.10), 0.40, 0.36)
    ember  = mat('D_ember',  (0.95, 0.42, 0.08), 0.35, 0.0, (0.95, 0.40, 0.08), 1.6)

    # Grand stepped octagonal meditation dais
    cyl('D_dais0', 2.25, 2.18, 0.18, 8, (0, 0, 0.09), slate)
    cyl('D_dais1', 1.85, 1.78, 0.18, 8, (0, 0, 0.27), marble)
    torus('D_inlay', 1.62, 0.024, (0, 0, 0.365), bronze, ms=32)

    # Plush White-Jade & Crimson-Silk Meditation Futon (Bồ Đoàn) at center
    cyl('D_mat', 0.72, 0.76, 0.12, 20, (0, 0, 0.42), silk)
    torus('D_mat_trim', 0.73, 0.025, (0, 0, 0.48), gold, ms=24)
    sph('D_cushion', 0.46, (0, 0, 0.50), marble, (1.0, 1.0, 0.24), 20, 10)

    # Carved Daoist Cloud Stele rising behind the dais (Y = +1.55)
    box('D_stele_base', 1.48, 0.52, 0.36, (0, 1.52, 0.52), slate)
    box('D_stele_body', 1.12, 0.26, 2.35, (0, 1.52, 1.84), slate)
    box('D_stele_trim', 1.18, 0.30, 0.10, (0, 1.52, 3.04), bronze)
    curved_roof('D_stele_cap', 4, 0.96, 0.26, 0.48, 0.12, (0, 1.52, 3.06), slate)
    # Golden Bagua Taiji medallion inlaid on the front face of the stele
    torus('D_bagua0', 0.34, 0.030, (0, 1.38, 2.05), gold, (math.radians(90), 0, 0), 24, 8)
    torus('D_bagua1', 0.18, 0.020, (0, 1.38, 2.05), bronze, (math.radians(90), 0, 0), 18, 8)

    # Twin Tripod Antique Bronze Incense Censers flanking the dais
    for sx in (-1.38, 1.38):
        cyl(f'D_c_plinth_{sx}', 0.34, 0.30, 0.24, 6, (sx, 0.45, 0.46), slate)
        for k in range(3):
            a = (k / 3) * math.tau + 0.5
            cyl(f'D_c_leg_{sx}_{k}', 0.035, 0.028, 0.34, 6, (sx + math.cos(a) * 0.16, 0.45 + math.sin(a) * 0.16, 0.72), bronze)
        sph(f'D_c_bowl_{sx}', 0.24, (sx, 0.45, 0.96), bronze, (1.0, 1.0, 0.68), 16, 10)
        torus(f'D_c_rim_{sx}', 0.23, 0.026, (sx, 0.45, 1.08), gold, ms=20)
        sph(f'D_c_coal_{sx}', 0.14, (sx, 0.45, 1.06), ember, (1.0, 1.0, 0.32), 10, 6)
    return export('dong-phu-altar.glb')

# ==============================================================================
# 4. SẠP THƯƠNG HỘI TIÊN CÁC (`thuong-hoi-stall.glb`) — Grand Market Pavilion Stall!
# ==============================================================================
def make_market_stall():
    clean()
    wood   = mat('M_wood',   (0.14, 0.065, 0.035), 0.78)
    lacq   = mat('M_lacq',   (0.32, 0.045, 0.032), 0.48)
    roof   = mat('M_roof',   (0.10, 0.12, 0.135),  0.76)
    stone  = mat('M_stone',  (0.18, 0.185, 0.175), 0.86)
    gold   = mat('M_gold',   (0.45, 0.32, 0.09),   0.40, 0.35)
    silk   = mat('M_silk',   (0.38, 0.08, 0.05),   0.72)
    jade   = mat('M_jade',   (0.14, 0.34, 0.26),   0.38)
    lan    = mat('M_lan',    (0.92, 0.36, 0.12),   0.35, 0.0, (0.95, 0.42, 0.14), 1.8)

    # Raised granite floor terrace (3.8m × 2.4m)
    box('M_floor', 3.9, 2.5, 0.24, (0, 0, 0.12), stone)

    # 4 Vermilion Lacquered Timber Columns with stone drum bases
    for sx in (-1.65, 1.65):
        for sy in (-0.95, 0.95):
            cyl(f'M_pbase_{sx}_{sy}', 0.20, 0.16, 0.22, 8, (sx, sy, 0.35), stone)
            cyl(f'M_col_{sx}_{sy}',   0.11, 0.10, 2.75, 10, (sx, sy, 1.80), lacq)
            torus(f'M_cap_{sx}_{sy}', 0.125, 0.025, (sx, sy, 3.05), gold, ms=14)

    # Cross-beams & gilded shop signboard ("Thương Hội")
    box('M_beamF', 3.6, 0.16, 0.18, (0, -0.95, 3.08), wood)
    box('M_beamB', 3.6, 0.16, 0.18, (0,  0.95, 3.08), wood)
    box('M_beamL', 0.16, 2.2, 0.18, (-1.65, 0, 3.08), wood)
    box('M_beamR', 0.16, 2.2, 0.18, ( 1.65, 0, 3.08), wood)
    # Gilded horizontal plaque centered under front eaves
    box('M_plaque', 1.55, 0.08, 0.46, (0, -1.04, 2.74), lacq)
    box('M_pframe', 1.62, 0.05, 0.52, (0, -1.01, 2.74), gold)

    # Sweeping 2-Tier Upturned Pagoda Roof!
    r1 = curved_roof('M_roof1', 4, 2.95, 1.45, 0.92, 0.24, (0, 0, 3.12), roof)
    r1.scale = (1.18, 0.84, 1.0)
    r2 = curved_roof('M_roof2', 4, 1.62, 0.24, 0.72, 0.18, (0, 0, 3.92), roof)
    r2.scale = (1.15, 0.82, 1.0)
    # Golden ridge finial
    box('M_ridge', 1.15, 0.14, 0.16, (0, 0, 4.66), gold)

    # Wooden Counter & Brocade Tablecloth + Back Display Shelf
    box('M_counter', 2.95, 0.72, 0.88, (0, -0.58, 0.68), wood)
    box('M_cloth',   2.60, 0.76, 0.10, (0, -0.60, 1.10), silk)
    box('M_backwall', 3.10, 0.14, 2.45, (0, 0.86, 1.46), wood)
    for sz in (1.05, 1.65, 2.25):
        box(f'M_shelf_{sz}', 2.85, 0.36, 0.07, (0, 0.68, sz), wood)

    # Treasures displayed on the counter: Jade Gourd, Pill Jars, Gold Ingots & Spirit Stones!
    # 1. Calabash Alchemy Gourd (left)
    sph('M_gourd0', 0.14, (-0.95, -0.58, 1.26), gold, (1, 1, 1.1), 12, 8)
    sph('M_gourd1', 0.095, (-0.95, -0.58, 1.45), gold, (1, 1, 1.15), 12, 8)
    # 2. Jade Pill Jars (center)
    for i, ox in enumerate((-0.32, 0.0, 0.32)):
        cyl(f'M_jar_{i}', 0.10, 0.08, 0.26, 10, (ox, -0.58, 1.28), jade)
        sph(f'M_lid_{i}', 0.07, (ox, -0.58, 1.42), gold, (1, 1, 0.65), 10, 6)
    # 3. Sword Box (right)
    box('M_swbox', 0.82, 0.24, 0.12, (0.95, -0.58, 1.21), lacq, (0, 0, 0.18))
    box('M_swclasp', 0.12, 0.26, 0.13, (0.95, -0.58, 1.21), gold, (0, 0, 0.18))

    # Twin Glowing Red Silk Lanterns hanging from front eaves!
    for sx in (-1.42, 1.42):
        cyl(f'M_lcord_{sx}', 0.012, 0.012, 0.42, 6, (sx, -1.08, 2.86), gold)
        sph(f'M_lan_{sx}', 0.22, (sx, -1.08, 2.48), lan, (0.95, 0.95, 1.22), 14, 10)
        cyl(f'M_ltop_{sx}', 0.11, 0.11, 0.06, 10, (sx, -1.08, 2.74), gold)
        cyl(f'M_lbot_{sx}', 0.10, 0.10, 0.06, 10, (sx, -1.08, 2.22), gold)
    return export('thuong-hoi-stall.glb')

r1 = make_lotus_fountain()
r2 = make_pagoda_lantern()
r3 = make_dong_phu_altar()
r4 = make_market_stall()
print('RESULT', r1, r2, r3, r4)
