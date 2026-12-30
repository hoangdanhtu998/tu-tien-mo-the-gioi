"""
AAA Donghua-Grade Mounts & Spirit Beasts Sculptor v3 for Blender 5.3.
Art-Director Overhaul:
  1. Fire Phoenix: Zero flat butt-cap (smooth tapered rump + 12 layered tail coverts),
     3-layer anatomical arched wings (Coverts + Secondaries + fanned swept-up Primaries,
     NO picket-fence comb!), sculpted golden tail eye-medallions, rich crimson-molten-gold palette.
  2. Celestial Dragon: Rich imperial bronze-gold & deep scarlet-crimson (zero pastel peach!),
     graduated sweeping dorsal flame-crest, sculpted cheek-fins & muscular shoulder armor,
     seamless 11-frond blazing tail-fan, UV-mapped for live serpentine swimming shader!
  3. Nine-Tailed Spirit Fox: Seamless sculpted fox with 9 separated fluffy rose-tipped tails.
"""
import math
import os
import bpy
import bmesh
from mathutils import Vector

OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "public", "mounts"))
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, base_rgba, metallic=0.35, roughness=0.34, emissive_rgba=None, emissive_strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = base_rgba
    bsdf.inputs["Metallic"].default_value = min(metallic, 0.56)
    bsdf.inputs["Roughness"].default_value = max(roughness, 0.22)
    if emissive_rgba and emissive_strength > 0:
        bsdf.inputs["Emission Color"].default_value = emissive_rgba
        bsdf.inputs["Emission Strength"].default_value = emissive_strength
    return m


def add_mesh_obj(name, bm, mat, parent=None, smooth=True, subdiv=0):
    mesh = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    if smooth:
        for p in obj.data.polygons:
            p.use_smooth = True
    if subdiv > 0:
        mod = obj.modifiers.new("Subsurf", "SUBSURF")
        mod.levels = subdiv
        mod.render_levels = subdiv
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if parent:
        obj.parent = parent
    return obj


def loft_tube(pts, radii, sides=20, oval_x=1.0, oval_y=1.0, scale_emboss=0.0, belly_rib=0.0, cap_ends=True, uv_repeat_u=1.0):
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    n = len(pts)
    rings = []
    world_up = Vector((0, 0, 1))
    for i in range(n):
        p = pts[i]
        t = (pts[min(n - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
        side = t.cross(world_up)
        side = Vector((1, 0, 0)) if side.length < 1e-4 else side.normalized()
        up = side.cross(t).normalized()
        r = radii[i]
        ring = []
        for j in range(sides):
            th = (j / sides) * math.tau
            ang_c, ang_s = math.cos(th), math.sin(th)
            dr = 0.0
            if scale_emboss > 0 and ang_c > -0.40:
                stagger = 0.5 * (i % 2)
                s_val = math.sin((j + stagger) * math.pi) * math.sin(i * 1.25)
                dorsal_mask = max(0.0, (ang_c + 0.40) / 1.40)
                dr += scale_emboss * r * dorsal_mask * (0.4 + 0.6 * abs(s_val))
            if scale_emboss > 0 and ang_c > 0.84:
                dr += scale_emboss * r * 0.85 * ((ang_c - 0.84) / 0.16)
            if belly_rib > 0 and ang_c < -0.52:
                rib = 0.5 + 0.5 * math.sin(i * math.pi)
                dr += belly_rib * r * rib * ((-ang_c - 0.52) / 0.48)
            rx = ang_s * (r + dr) * oval_x
            ry = ang_c * (r + dr) * (oval_y * (1.08 if ang_c > 0 else 0.84))
            ring.append(bm.verts.new(p + side * rx + up * ry))
        rings.append(ring)
    bm.verts.ensure_lookup_table()
    for i in range(n - 1):
        u0 = (i / max(1, n - 1)) * uv_repeat_u
        u1 = ((i + 1) / max(1, n - 1)) * uv_repeat_u
        r0, r1 = rings[i], rings[i + 1]
        for j in range(sides):
            jn = (j + 1) % sides
            v0, v1 = j / sides, (j + 1) / sides
            fc = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
            fc.loops[0][uv_layer].uv = (u0, v0)
            fc.loops[1][uv_layer].uv = (u0, v1)
            fc.loops[2][uv_layer].uv = (u1, v1)
            fc.loops[3][uv_layer].uv = (u1, v0)
    if cap_ends:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def make_curved_blade(pts, widths, thick=0.04, twist=0.0):
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    n = len(pts)
    world_up = Vector((0, 0, 1))
    rings = []
    for i in range(n):
        f = i / max(1, n - 1)
        p = pts[i]
        t = (pts[min(n - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
        side = t.cross(world_up)
        side = Vector((1, 0, 0)) if side.length < 1e-4 else side.normalized()
        up = side.cross(t).normalized()
        if abs(twist) > 1e-4:
            ct, st = math.cos(twist * f), math.sin(twist * f)
            side, up = side * ct + up * st, up * ct - side * st
        w = widths[i]
        th = thick * (0.26 + 0.74 * (1.0 - f))
        rings.append((
            bm.verts.new(p - side * w),
            bm.verts.new(p + up * th),
            bm.verts.new(p + side * w),
            bm.verts.new(p - up * th * 0.6),
        ))
    for i in range(n - 1):
        u0, u1 = i / max(1, n - 1), (i + 1) / max(1, n - 1)
        a, b = rings[i], rings[i + 1]
        for j in range(4):
            jn = (j + 1) % 4
            fc = bm.faces.new((a[j], a[jn], b[jn], b[j]))
            fc.loops[0][uv_layer].uv = (u0, j / 4.0)
            fc.loops[1][uv_layer].uv = (u0, (j + 1) / 4.0)
            fc.loops[2][uv_layer].uv = (u1, (j + 1) / 4.0)
            fc.loops[3][uv_layer].uv = (u1, j / 4.0)
    bm.faces.new((rings[0][3], rings[0][2], rings[0][1], rings[0][0]))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def append_bm(dst, src):
    uv_dst = dst.loops.layers.uv.verify()
    uv_src = src.loops.layers.uv.active
    off = len(dst.verts)
    for v in src.verts:
        dst.verts.new(v.co)
    dst.verts.ensure_lookup_table()
    for fc in src.faces:
        nf = dst.faces.new([dst.verts[off + v.index] for v in fc.verts])
        if uv_src:
            for l_old, l_new in zip(fc.loops, nf.loops):
                l_new[uv_dst].uv = l_old[uv_src].uv
    src.free()


# =============================================================================
# 1. CELESTIAL IMPERIAL DRAGON v3 — Ứng Long · Thái Cổ Cự Long
#    Rich Imperial Bronze-Gold + Deep Scarlet-Crimson Mane/Fins (zero pastel peach!),
#    graduated sweeping dorsal flame-crest, armored shoulders, 11-frond tail plume.
# =============================================================================
def build_celestial_dragon():
    clear_scene()
    root = bpy.data.objects.new("CelestialDragon", None)
    bpy.context.collection.objects.link(root)

    m_scale = make_mat("DragonScales", (0.72, 0.46, 0.10, 1.0), metallic=0.55, roughness=0.26,
                       emissive_rgba=(0.78, 0.48, 0.10, 1.0), emissive_strength=0.14)
    m_belly = make_mat("DragonBelly",  (0.92, 0.76, 0.36, 1.0), metallic=0.34, roughness=0.32,
                       emissive_rgba=(0.90, 0.68, 0.24, 1.0), emissive_strength=0.12)
    m_mane  = make_mat("DragonMane",   (0.58, 0.06, 0.04, 1.0), metallic=0.24, roughness=0.34,
                       emissive_rgba=(0.95, 0.22, 0.04, 1.0), emissive_strength=0.52)
    m_horn  = make_mat("DragonHorn",   (0.90, 0.72, 0.30, 1.0), metallic=0.54, roughness=0.22,
                       emissive_rgba=(0.98, 0.78, 0.32, 1.0), emissive_strength=0.24)
    m_ivory = make_mat("DragonIvory",  (0.98, 0.94, 0.85, 1.0), metallic=0.05, roughness=0.20)
    m_eye   = make_mat("DragonEye",    (1.00, 0.88, 0.22, 1.0), metallic=0.05, roughness=0.08,
                       emissive_rgba=(1.00, 0.82, 0.14, 1.0), emissive_strength=3.0)
    m_pearl = make_mat("DragonPearl",  (1.00, 0.94, 0.60, 1.0), metallic=0.10, roughness=0.06,
                       emissive_rgba=(1.00, 0.76, 0.20, 1.0), emissive_strength=2.8)

    SEG = 76
    body_pts, body_rad = [], []
    for i in range(SEG):
        f = i / (SEG - 1)
        y = 2.85 - f * 6.8
        x = math.sin(f * math.tau * 1.15) * (0.24 + 0.48 * f)
        z = (
            math.exp(-((f - 0.05) / 0.11) ** 2) * 0.86
            - math.exp(-((f - 0.28) / 0.15) ** 2) * 0.14
            + math.sin(f * math.tau * 1.30 + 0.4) * 0.28 * (0.35 + 0.65 * f)
        )
        body_pts.append(Vector((x, y, z)))
        chest = math.exp(-((f - 0.18) / 0.16) ** 2) * 0.19
        body_rad.append(0.032 + (0.34 + chest) * ((1.0 - f) ** 0.72))

    add_mesh_obj("Dragon_Body", loft_tube(body_pts, body_rad, sides=22, oval_x=1.06, oval_y=0.96, scale_emboss=0.095, belly_rib=0.05, uv_repeat_u=4.5), m_scale, parent=root)

    belly_pts = [body_pts[i] + Vector((0, 0, -body_rad[i] * 0.65)) for i in range(SEG - 5)]
    belly_rad = [body_rad[i] * 0.56 for i in range(SEG - 5)]
    add_mesh_obj("Dragon_BellyPlates", loft_tube(belly_pts, belly_rad, sides=12, oval_x=1.24, oval_y=0.44, belly_rib=0.11, uv_repeat_u=4.5), m_belly, parent=root)

    # Graduated Flowing Swept Dorsal Flame-Crest (organic varying heights & curves — NO zipper look!)
    bm_fins = bmesh.new()
    for i in range(2, SEG - 4, 2):
        f = i / (SEG - 1)
        p = body_pts[i]
        t = (body_pts[min(SEG - 1, i + 1)] - body_pts[max(0, i - 1)]).normalized()
        r = body_rad[i]
        # Organic wave modulation so dorsal fins flow like imperial fire plumes!
        wave_h = 0.78 + 0.34 * math.sin(f * 26.0)
        h = (0.48 + 0.42 * math.exp(-((f - 0.08) / 0.13) ** 2)) * (0.36 + 0.64 * (1.0 - f)) * wave_h
        base = p + Vector((0, 0, r * 0.68))
        fp = [
            base,
            base + Vector((0, 0, h * 0.52)) + t * (h * 0.65),
            base + Vector((0, 0, h * 0.85)) + t * (h * 1.45),
        ]
        append_bm(bm_fins, make_curved_blade(fp, [0.15 * (1 - f * 0.35), 0.12 * (1 - f * 0.35), 0.010], thick=0.044))

    # 11-Frond Blazing Imperial Tail-Fan Plume
    tail_base = body_pts[-3]
    tail_dir = (body_pts[-1] - body_pts[-4]).normalized()
    for k in range(11):
        ang = (k - 5) * 0.18
        fan_d = Vector((tail_dir.x + math.sin(ang) * 0.74, tail_dir.y, tail_dir.z + math.cos(ang) * 0.34)).normalized()
        flen = 1.45 - abs(k - 5) * 0.11
        fp = [
            tail_base,
            tail_base + fan_d * (flen * 0.46) + Vector((0, 0, 0.18)),
            tail_base + fan_d * flen + Vector((0, 0, 0.32)),
        ]
        append_bm(bm_fins, make_curved_blade(fp, [0.09, 0.20, 0.012], thick=0.034))
    bmesh.ops.recalc_face_normals(bm_fins, faces=bm_fins.faces)
    add_mesh_obj("Dragon_DorsalFins", bm_fins, m_mane, parent=root)

    # HEROIC EASTERN DRAGON HEAD
    head_grp = bpy.data.objects.new("Dragon_Head", None)
    head_grp.location = body_pts[0] + Vector((0, 0.06, 0.06))
    head_grp.parent = root
    bpy.context.collection.objects.link(head_grp)

    snout_pts = [Vector((0, -0.42, 0.04)), Vector((0, 0.00, 0.16)), Vector((0, 0.38, 0.12)), Vector((0, 0.74, 0.07)), Vector((0, 1.04, 0.09)), Vector((0, 1.22, 0.15))]
    snout_rad = [0.37, 0.43, 0.34, 0.27, 0.26, 0.18]
    add_mesh_obj("Head_CraniumSnout", loft_tube(snout_pts, snout_rad, sides=18, oval_x=1.20, oval_y=0.80, scale_emboss=0.05), m_scale, parent=head_grp, subdiv=1)

    for s in (-1, 1):
        brow_pts = [Vector((s * 0.24, -0.10, 0.26)), Vector((s * 0.35, 0.16, 0.35)), Vector((s * 0.26, 0.44, 0.27))]
        add_mesh_obj(f"Head_Brow_{s}", loft_tube(brow_pts, [0.075, 0.115, 0.06], sides=10), m_horn, parent=head_grp)
        nos_pts = [Vector((s * 0.14, 0.90, 0.15)), Vector((s * 0.22, 1.04, 0.25)), Vector((s * 0.14, 1.14, 0.23))]
        add_mesh_obj(f"Head_Nostril_{s}", loft_tube(nos_pts, [0.058, 0.082, 0.044], sides=10), m_scale, parent=head_grp)
        bm_e = bmesh.new()
        bmesh.ops.create_uvsphere(bm_e, u_segments=12, v_segments=8, radius=0.092)
        bmesh.ops.translate(bm_e, verts=bm_e.verts, vec=Vector((s * 0.29, 0.24, 0.19)))
        add_mesh_obj(f"Head_Eye_{s}", bm_e, m_eye, parent=head_grp)
        # Sweeping Golden Cheek-Fins
        cf = [Vector((s * 0.28, 0.05, 0.02)), Vector((s * 0.56, -0.25, 0.06)), Vector((s * 0.72, -0.68, 0.14))]
        add_mesh_obj(f"Head_CheekFin_{s}", make_curved_blade(cf, [0.09, 0.14, 0.012], thick=0.028), m_horn, parent=head_grp)

    jaw_pts = [Vector((0, -0.16, -0.10)), Vector((0, 0.24, -0.22)), Vector((0, 0.66, -0.32)), Vector((0, 0.98, -0.34))]
    add_mesh_obj("Head_LowerJaw", loft_tube(jaw_pts, [0.27, 0.23, 0.17, 0.12], sides=14, oval_x=1.20, oval_y=0.60), m_belly, parent=head_grp, subdiv=1)

    for s in (-1, 1):
        for (fy, fz, fdir, flen, frad) in [
            (0.88, -0.02, -1, 0.24, 0.038), (0.58, -0.03, -1, 0.17, 0.030),
            (0.80, -0.26,  1, 0.20, 0.034), (0.50, -0.22,  1, 0.14, 0.026),
        ]:
            fpts = [Vector((s * 0.15, fy, fz)), Vector((s * 0.15, fy + 0.03, fz + fdir * flen * 0.5)), Vector((s * 0.14, fy + 0.01, fz + fdir * flen))]
            add_mesh_obj(f"Fang_{s}_{int(fy*100)}", loft_tube(fpts, [frad, frad * 0.6, 0.004], sides=8), m_ivory, parent=head_grp)

    bm_p = bmesh.new()
    bmesh.ops.create_uvsphere(bm_p, u_segments=14, v_segments=10, radius=0.15)
    bmesh.ops.translate(bm_p, verts=bm_p.verts, vec=Vector((0, 1.48, -0.06)))
    add_mesh_obj("Dragon_Pearl", bm_p, m_pearl, parent=head_grp)

    for s in (-1, 1):
        ant_main = [Vector((s * 0.18, -0.04, 0.28)), Vector((s * 0.40, -0.38, 0.68)), Vector((s * 0.58, -0.86, 1.06)), Vector((s * 0.68, -1.38, 1.28)), Vector((s * 0.60, -1.86, 1.42))]
        add_mesh_obj(f"Antler_Main_{s}", loft_tube(ant_main, [0.082, 0.065, 0.050, 0.036, 0.010], sides=10), m_horn, parent=head_grp)
        t1 = [ant_main[1], ant_main[1] + Vector((s * 0.14, 0.18, 0.36)), ant_main[1] + Vector((s * 0.22, 0.28, 0.62))]
        add_mesh_obj(f"Antler_T1_{s}", loft_tube(t1, [0.046, 0.028, 0.008], sides=8), m_horn, parent=head_grp)
        t2 = [ant_main[2], ant_main[2] + Vector((s * 0.30, -0.10, 0.28)), ant_main[2] + Vector((s * 0.46, -0.18, 0.50))]
        add_mesh_obj(f"Antler_T2_{s}", loft_tube(t2, [0.042, 0.026, 0.008], sides=8), m_horn, parent=head_grp)
        t3 = [ant_main[3], ant_main[3] + Vector((s * 0.06, 0.12, 0.26)), ant_main[3] + Vector((s * 0.08, 0.18, 0.44))]
        add_mesh_obj(f"Antler_T3_{s}", loft_tube(t3, [0.032, 0.020, 0.006], sides=8), m_horn, parent=head_grp)

    # Lush 2-Layer Sweeping Crimson Lion-Dragon Flame Mane
    bm_mane = bmesh.new()
    for layer, y_off, r_m, mlen in [(0, -0.14, 0.28, 0.92), (1, -0.36, 0.32, 1.18)]:
        for k in range(16):
            ang = (k / 16.0) * math.tau + layer * 0.20
            bx, bz = math.sin(ang) * r_m, math.cos(ang) * r_m * 0.88 + 0.04
            mp = [
                Vector((bx * 0.70, y_off, bz * 0.70)),
                Vector((bx * 1.52, y_off - mlen * 0.48, bz * 1.34 + 0.08)),
                Vector((bx * 1.58, y_off - mlen, bz * 1.22 + 0.20)),
            ]
            append_bm(bm_mane, make_curved_blade(mp, [0.14, 0.12, 0.014], thick=0.044, twist=0.35 * (1 if bx >= 0 else -1)))
    bmesh.ops.recalc_face_normals(bm_mane, faces=bm_mane.faces)
    add_mesh_obj("Head_FlameMane", bm_mane, m_mane, parent=head_grp)

    for s in (-1, 1):
        w_pts, w_rad = [], []
        for k in range(18):
            wf = k / 17.0
            w_pts.append(Vector((
                s * (0.18 + wf * 1.05 + math.sin(wf * 6.4) * 0.16),
                0.90 - wf * 2.35,
                0.08 + math.cos(wf * 5.2) * 0.18 - wf * 0.14,
            )))
            w_rad.append(0.030 * (1.0 - wf * 0.78))
        add_mesh_obj(f"Head_Whisker_{s}", loft_tube(w_pts, w_rad, sides=8), m_horn, parent=head_grp)

    # 4 Muscular Armored Limbs with 5 Curved Golden Imperial Claws
    for limb_name, seg_idx in [("Front", 14), ("Rear", 44)]:
        bp = body_pts[seg_idx]
        for s in (-1, 1):
            sh_in = bp + Vector((s * 0.04, 0.04, -0.02))
            sh = bp + Vector((s * 0.36, 0.00, -0.08))
            el = sh + Vector((s * 0.38, -0.28, -0.36))
            wr = el + Vector((s * 0.14,  0.42, -0.34))
            leg_pts = [sh_in, sh, sh.lerp(el, 0.5) + Vector((s * 0.06, 0, 0.05)), el, el.lerp(wr, 0.5), wr]
            add_mesh_obj(f"Leg_{limb_name}_{s}", loft_tube(leg_pts, [0.24, 0.20, 0.15, 0.125, 0.105, 0.092], sides=12, scale_emboss=0.06), m_scale, parent=root)
            et = [el, el + Vector((s * 0.16, -0.44, 0.06)), el + Vector((s * 0.26, -0.88, 0.18))]
            add_mesh_obj(f"ElbowTuft_{limb_name}_{s}", make_curved_blade(et, [0.10, 0.14, 0.012], thick=0.030), m_mane, parent=root)
            for cl in range(5):
                ca = (cl - 2.0) * 0.38
                cdir = Vector((math.sin(ca) * 0.55 + s * 0.15, math.cos(ca) * 0.85, -0.38)).normalized()
                cpts = [wr - cdir * 0.04, wr + cdir * 0.20, wr + cdir * 0.40 + Vector((0, 0, -0.14))]
                add_mesh_obj(f"Claw_{limb_name}_{s}_{cl}", loft_tube(cpts, [0.038, 0.025, 0.005], sides=6), m_horn, parent=root)

    out_path = os.path.join(OUT_DIR, "celestial-dragon.glb")
    bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB", export_apply=True)
    print(f"Exported {out_path}")


# =============================================================================
# 2. VERMILION FIRE PHOENIX v3 — Chu Tước · Cửu Thiên Thần Phượng
#    Smooth tapered rump (ZERO flat butt cap!) + 12 layered tail coverts +
#    3-Layer Arched Anatomical Wings (Coverts + Secondaries + Fanned Primaries)
#    + 9 Flowing Tail Plumes with Sculpted Golden Eye-Medallions!
# =============================================================================
def build_fire_phoenix():
    clear_scene()
    root = bpy.data.objects.new("FirePhoenix", None)
    bpy.context.collection.objects.link(root)

    m_crimson = make_mat("PhxCrimson", (0.62, 0.07, 0.04, 1.0), metallic=0.30, roughness=0.30,
                         emissive_rgba=(0.88, 0.18, 0.04, 1.0), emissive_strength=0.32)
    m_flame   = make_mat("PhxFlame",   (0.96, 0.38, 0.06, 1.0), metallic=0.38, roughness=0.26,
                         emissive_rgba=(1.00, 0.46, 0.08, 1.0), emissive_strength=0.68)
    m_gold    = make_mat("PhxGold",    (0.98, 0.78, 0.26, 1.0), metallic=0.55, roughness=0.22,
                         emissive_rgba=(1.00, 0.84, 0.30, 1.0), emissive_strength=0.55)
    m_eye     = make_mat("PhxEye",     (1.00, 0.94, 0.42, 1.0), metallic=0.05, roughness=0.08,
                         emissive_rgba=(1.00, 0.92, 0.34, 1.0), emissive_strength=2.8)

    # Smooth Tapered Phoenix Body — tapers cleanly to 0.03 at rump (ZERO flat circular butt!)
    body_pts = [
        Vector((0, -1.65, 0.14)),  # sharp tapered tail-root tip!
        Vector((0, -1.20, 0.12)),
        Vector((0, -0.62, 0.06)),
        Vector((0,  0.00, 0.02)),
        Vector((0,  0.62, 0.16)),
        Vector((0,  1.06, 0.56)),
        Vector((0,  1.26, 0.98)),
        Vector((0,  1.42, 1.24)),
    ]
    body_rad = [0.025, 0.18, 0.40, 0.50, 0.40, 0.22, 0.16, 0.14]
    add_mesh_obj("Phoenix_Body", loft_tube(body_pts, body_rad, sides=22, oval_x=1.06, oval_y=0.90, uv_repeat_u=2.5), m_crimson, parent=root)

    # Sculpted Hawk-Phoenix Head + Curved Golden Beak + Eyes + 9-Plume Royal Crown Crest
    hc = Vector((0, 1.46, 1.26))
    bm_hd = bmesh.new()
    bmesh.ops.create_uvsphere(bm_hd, u_segments=18, v_segments=14, radius=0.22)
    bmesh.ops.scale(bm_hd, verts=bm_hd.verts, vec=Vector((0.86, 1.20, 0.90)))
    bmesh.ops.translate(bm_hd, verts=bm_hd.verts, vec=hc)
    add_mesh_obj("Phoenix_Head", bm_hd, m_crimson, parent=root)

    beak_pts = [hc + Vector((0, 0.14, 0.02)), hc + Vector((0, 0.46, -0.02)), hc + Vector((0, 0.62, -0.16))]
    add_mesh_obj("Phoenix_Beak", loft_tube(beak_pts, [0.11, 0.06, 0.008], sides=10), m_gold, parent=root)
    for s in (-1, 1):
        bm_e = bmesh.new()
        bmesh.ops.create_uvsphere(bm_e, u_segments=10, v_segments=8, radius=0.048)
        bmesh.ops.translate(bm_e, verts=bm_e.verts, vec=hc + Vector((s * 0.15, 0.12, 0.04)))
        add_mesh_obj(f"Phoenix_Eye_{s}", bm_e, m_eye, parent=root)

    for k in range(9):
        ang = (k - 4) * 0.16
        cp = [
            hc + Vector((0, -0.04, 0.10)),
            hc + Vector((math.sin(ang) * 0.22, -0.38, 0.38 + (4 - abs(k - 4)) * 0.05)),
            hc + Vector((math.sin(ang) * 0.40, -0.92, 0.48 + (4 - abs(k - 4)) * 0.09)),
        ]
        add_mesh_obj(f"Phoenix_Crest_{k}", make_curved_blade(cp, [0.05, 0.085, 0.012], thick=0.020), m_gold if k % 2 == 0 else m_flame, parent=root)

    # Lush Layered Chest/Neck Ruff + 12 Overlapping Tail-Covert Feathers hiding tail root seamlessly!
    bm_ruff = bmesh.new()
    for k in range(14):
        ang = (k / 14.0) * math.tau
        bx, by = math.sin(ang) * 0.28, 0.72 + math.cos(ang) * 0.22
        rp = [Vector((bx * 0.55, by, 0.34)), Vector((bx * 1.18, by - 0.30, 0.18)), Vector((bx * 1.38, by - 0.68, 0.04))]
        append_bm(bm_ruff, make_curved_blade(rp, [0.10, 0.14, 0.015], thick=0.024))
    for k in range(12):
        ang = (k - 5.5) * 0.26
        tp = [
            Vector((math.sin(ang) * 0.16, -0.88, 0.14 + math.cos(ang) * 0.10)),
            Vector((math.sin(ang) * 0.42, -1.42, 0.22 + math.cos(ang) * 0.12)),
            Vector((math.sin(ang) * 0.68, -2.02, 0.18 + math.cos(ang) * 0.08)),
        ]
        append_bm(bm_ruff, make_curved_blade(tp, [0.14, 0.18, 0.018], thick=0.026))
    bmesh.ops.recalc_face_normals(bm_ruff, faces=bm_ruff.faces)
    add_mesh_obj("Phoenix_PlumageRuff", bm_ruff, m_flame, parent=root)

    # 3-LAYER ANATOMICAL ARCHED CELESTIAL WINGS (`WingL`, `WingR` — NO picket-fence comb!)
    for s, wname in [(-1, "WingL"), (1, "WingR")]:
        wg = bpy.data.objects.new(wname, None)
        wg.location = Vector((s * 0.26, 0.34, 0.20))
        wg.parent = root
        bpy.context.collection.objects.link(wg)

        # Graceful S-arched wing leading edge bone
        arm = [
            Vector((0, 0, 0)),
            Vector((s * 0.85, 0.38, 0.34)),
            Vector((s * 1.85, 0.22, 0.62)),
            Vector((s * 2.68, -0.14, 0.50)),
        ]
        add_mesh_obj(f"{wname}_Arm", loft_tube(arm, [0.18, 0.13, 0.085, 0.032], sides=10), m_crimson, parent=wg)

        def sample_arm(u):
            if u < 0.33:
                return arm[0].lerp(arm[1], u / 0.33)
            if u < 0.67:
                return arm[1].lerp(arm[2], (u - 0.33) / 0.34)
            return arm[2].lerp(arm[3], (u - 0.67) / 0.33)

        # Layer 1: 14 Broad Overlapping Crimson-Gold Shoulder/Covert Feathers
        bm_cov = bmesh.new()
        for k in range(14):
            f = k / 13.0
            b = sample_arm(f * 0.86) + Vector((0, 0, 0.05))
            flen = 0.68 + 0.55 * math.sin(f * math.pi)
            dx = s * (0.25 + 0.55 * f) * flen * 0.55
            dy = -(0.85 - 0.25 * f) * flen
            fp = [b, b + Vector((dx * 0.5, dy * 0.5, 0.08)), b + Vector((dx, dy, 0.02))]
            append_bm(bm_cov, make_curved_blade(fp, [0.18, 0.22, 0.02], thick=0.028))
        bmesh.ops.recalc_face_normals(bm_cov, faces=bm_cov.faces)
        add_mesh_obj(f"{wname}_Coverts", bm_cov, m_crimson, parent=wg)

        # Layer 2: 16 Lush Curved Secondary Flame Feathers fanning smoothly backward
        bm_sec = bmesh.new()
        for k in range(16):
            f = k / 15.0
            b = sample_arm(0.06 + f * 0.72)
            flen = 1.15 + 1.05 * math.sin(f * math.pi * 0.88 + 0.12)
            dx = s * (0.22 + 0.65 * f) * flen * 0.58
            dy = -(0.86 - 0.22 * f) * flen
            dz = 0.14 * math.sin(f * math.pi) - 0.12 * (1 - f)
            fp = [b, b + Vector((dx * 0.52, dy * 0.48, dz + 0.10)), b + Vector((dx, dy, dz))]
            append_bm(bm_sec, make_curved_blade(fp, [0.16, 0.22, 0.020], thick=0.024, twist=s * 0.18))
        bmesh.ops.recalc_face_normals(bm_sec, faces=bm_sec.faces)
        add_mesh_obj(f"{wname}_Secondaries", bm_sec, m_flame, parent=wg)

        # Layer 3: 10 Dramatic Fanned Golden Primary Pinion Feathers sweeping OUT & UP at wingtips!
        bm_pri = bmesh.new()
        for k in range(10):
            f = k / 9.0
            b = sample_arm(0.68 + f * 0.32)
            ang = 0.35 + f * 0.92  # fans outward from trailing edge around to dramatic swept wingtip!
            flen = 1.65 + 0.75 * math.sin(f * math.pi * 0.85 + 0.15)
            dx = s * math.sin(ang) * flen
            dy = -math.cos(ang) * flen * 0.85
            dz = 0.26 + f * 0.32
            fp = [b, b + Vector((dx * 0.55, dy * 0.52, dz * 0.45)), b + Vector((dx, dy, dz))]
            append_bm(bm_pri, make_curved_blade(fp, [0.14, 0.19, 0.014], thick=0.022, twist=s * 0.24))
        bmesh.ops.recalc_face_normals(bm_pri, faces=bm_pri.faces)
        add_mesh_obj(f"{wname}_Primaries", bm_pri, m_gold, parent=wg)

    # 9 Flowing Ribbon Tail Plumes with Sculpted Golden Peacock-Phoenix Eye-Medallions!
    bm_med = bmesh.new()
    for k in range(9):
        off = (k - 4)
        tlen = 3.55 - abs(off) * 0.28
        t_pts, t_w = [], []
        for j in range(15):
            jf = j / 14.0
            t_pts.append(Vector((
                off * (0.10 + jf * 0.34) + math.sin(jf * 5.2 + off * 0.8) * 0.16,
                -1.25 - jf * tlen,
                0.14 + math.sin(jf * 4.4 + off * 0.5) * 0.24 - jf * 0.16,
            )))
            t_w.append(0.065 + (0.20 if jf > 0.82 else 0.04) * math.sin(jf * math.pi))
        add_mesh_obj(f"Phoenix_Tail_{k}", make_curved_blade(t_pts, t_w, thick=0.020), m_gold if k % 2 == 0 else m_flame, parent=root)
        # Sculpted Glowing Eye-Medallion at tail feather tip
        tip_p = t_pts[-2]
        bm_m = bmesh.new()
        bmesh.ops.create_uvsphere(bm_m, u_segments=10, v_segments=8, radius=0.14)
        bmesh.ops.scale(bm_m, verts=bm_m.verts, vec=Vector((1.0, 1.55, 0.28)))
        bmesh.ops.translate(bm_m, verts=bm_m.verts, vec=tip_p)
        append_bm(bm_med, bm_m)
    bmesh.ops.recalc_face_normals(bm_med, faces=bm_med.faces)
    add_mesh_obj("Phoenix_TailEyes", bm_med, m_eye, parent=root)

    out_path = os.path.join(OUT_DIR, "fire-phoenix.glb")
    bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB", export_apply=True)
    print(f"Exported {out_path}")


# =============================================================================
# 3. NINE-TAILED SPIRIT FOX — Cửu Vĩ Linh Hồ (kept clean v2)
# =============================================================================
def build_nine_tail_fox():
    clear_scene()
    root = bpy.data.objects.new("NineTailFox", None)
    bpy.context.collection.objects.link(root)

    m_white = make_mat("FoxWhite", (0.96, 0.95, 0.94, 1.0), metallic=0.06, roughness=0.46,
                       emissive_rgba=(0.94, 0.92, 0.98, 1.0), emissive_strength=0.16)
    m_tip   = make_mat("FoxTip",   (0.92, 0.24, 0.34, 1.0), metallic=0.10, roughness=0.36,
                       emissive_rgba=(1.00, 0.36, 0.44, 1.0), emissive_strength=0.52)
    m_gold  = make_mat("FoxGold",  (0.96, 0.80, 0.36, 1.0), metallic=0.52, roughness=0.22,
                       emissive_rgba=(1.00, 0.82, 0.36, 1.0), emissive_strength=0.68)
    m_eye   = make_mat("FoxEye",   (1.00, 0.76, 0.20, 1.0), metallic=0.05, roughness=0.08,
                       emissive_rgba=(1.00, 0.72, 0.16, 1.0), emissive_strength=2.2)
    m_nose  = make_mat("FoxNose",  (0.14, 0.10, 0.12, 1.0), metallic=0.10, roughness=0.25)

    b_pts = [Vector((0, -0.34, 0.04)), Vector((0, -0.14, 0.04)), Vector((0, 0.08, 0.06)), Vector((0, 0.22, 0.18)), Vector((0, 0.30, 0.28))]
    b_rad = [0.12, 0.16, 0.15, 0.12, 0.11]
    add_mesh_obj("Fox_Body", loft_tube(b_pts, b_rad, sides=18, oval_x=0.94, oval_y=0.96, uv_repeat_u=2.0), m_white, parent=root)

    hc = Vector((0, 0.34, 0.31))
    bm_hd = bmesh.new()
    bmesh.ops.create_uvsphere(bm_hd, u_segments=16, v_segments=12, radius=0.155)
    bmesh.ops.scale(bm_hd, verts=bm_hd.verts, vec=Vector((1.05, 1.02, 0.92)))
    bmesh.ops.translate(bm_hd, verts=bm_hd.verts, vec=hc)
    add_mesh_obj("Fox_Head", bm_hd, m_white, parent=root)

    muz_pts = [hc + Vector((0, 0.06, -0.02)), hc + Vector((0, 0.22, -0.04)), hc + Vector((0, 0.32, -0.05))]
    add_mesh_obj("Fox_Muzzle", loft_tube(muz_pts, [0.095, 0.062, 0.028], sides=12, oval_x=1.1, oval_y=0.82), m_white, parent=root)
    bm_n = bmesh.new()
    bmesh.ops.create_uvsphere(bm_n, u_segments=8, v_segments=6, radius=0.024)
    bmesh.ops.translate(bm_n, verts=bm_n.verts, vec=hc + Vector((0, 0.33, -0.045)))
    add_mesh_obj("Fox_Nose", bm_n, m_nose, parent=root)

    bm_ruff = bmesh.new()
    for k in range(10):
        ang = (k / 10.0) * math.tau
        bx, bz = math.sin(ang) * 0.12, 0.18 + math.cos(ang) * 0.10
        rp = [Vector((bx * 0.6, 0.22, bz)), Vector((bx * 1.3, 0.16, bz - 0.06)), Vector((bx * 1.5, 0.08, bz - 0.12))]
        append_bm(bm_ruff, make_curved_blade(rp, [0.05, 0.06, 0.01], thick=0.02))
    bmesh.ops.recalc_face_normals(bm_ruff, faces=bm_ruff.faces)
    add_mesh_obj("Fox_NeckRuff", bm_ruff, m_white, parent=root)

    for s in (-1, 1):
        ep = [hc + Vector((s * 0.07, -0.02, 0.06)), hc + Vector((s * 0.13, -0.01, 0.24)), hc + Vector((s * 0.17, 0.00, 0.38))]
        add_mesh_obj(f"Fox_Ear_{s}", make_curved_blade(ep, [0.072, 0.056, 0.008], thick=0.026), m_white, parent=root)
        ip = [hc + Vector((s * 0.075, 0.012, 0.08)), hc + Vector((s * 0.125, 0.014, 0.22)), hc + Vector((s * 0.155, 0.016, 0.32))]
        add_mesh_obj(f"Fox_InnerEar_{s}", make_curved_blade(ip, [0.038, 0.030, 0.005], thick=0.014), m_tip, parent=root)
        bm_e = bmesh.new()
        bmesh.ops.create_uvsphere(bm_e, u_segments=10, v_segments=8, radius=0.032)
        bmesh.ops.translate(bm_e, verts=bm_e.verts, vec=hc + Vector((s * 0.10, 0.10, 0.02)))
        add_mesh_obj(f"Fox_Eye_{s}", bm_e, m_eye, parent=root)
        fp = [Vector((s * 0.05, 0.12, 0.04)), Vector((s * 0.09, 0.16, -0.08)), Vector((s * 0.09, 0.26, -0.14))]
        add_mesh_obj(f"Fox_PawF_{s}", loft_tube(fp, [0.055, 0.038, 0.028], sides=10), m_white, parent=root)
        rp = [Vector((s * 0.06, -0.20, 0.04)), Vector((s * 0.11, -0.24, -0.09)), Vector((s * 0.10, -0.16, -0.15))]
        add_mesh_obj(f"Fox_PawR_{s}", loft_tube(rp, [0.060, 0.040, 0.028], sides=10), m_white, parent=root)

    crest = [hc + Vector((0, 0.12, 0.05)), hc + Vector((0, 0.13, 0.12)), hc + Vector((0, 0.11, 0.17))]
    add_mesh_obj("Fox_Crest", make_curved_blade(crest, [0.020, 0.028, 0.004], thick=0.010), m_gold, parent=root)

    tail_origin = Vector((0, -0.28, 0.05))
    for k in range(9):
        ang = (k - 4) * 0.42
        elev = 0.20 + (4 - abs(k - 4)) * 0.12 + (0.10 if k % 2 == 1 else -0.04)
        tlen = 0.90 + (4 - abs(k - 4)) * 0.06
        pts, rads = [], []
        for j in range(13):
            jf = j / 12.0
            sx = math.sin(ang) * jf * tlen * 0.95 + math.sin(jf * 4.8 + k * 0.9) * 0.08
            sy = -jf * tlen * math.cos(ang * 0.55)
            sz = elev * math.sin(jf * math.pi * 0.85) + jf * 0.34
            pts.append(tail_origin + Vector((sx, sy, sz)))
            rads.append(0.032 + 0.072 * math.sin(jf * math.pi) * (1.0 - 0.22 * jf))
        add_mesh_obj(f"Fox_TailBase_{k}", loft_tube(pts[:9], rads[:9], sides=10), m_white, parent=root)
        add_mesh_obj(f"Fox_TailTip_{k}", loft_tube(pts[8:], rads[8:], sides=10), m_tip, parent=root)

    out_path = os.path.join(OUT_DIR, "nine-tail-fox.glb")
    bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB", export_apply=True)
    print(f"Exported {out_path}")


if __name__ == "__main__":
    build_celestial_dragon()
    build_fire_phoenix()
    build_nine_tail_fox()
    print("ALL 3 SCULPTED MOUNTS v3 EXPORTED SUCCESSFULLY!")
