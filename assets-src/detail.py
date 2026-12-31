import bpy, bmesh, math, random
from mathutils import Vector, noise

def _fbm(p, oct=4):
    s, a, f = 0.0, 0.5, 1.0
    for _ in range(oct):
        s += a * noise.noise(p * f); a *= 0.5; f *= 2.07
    return s  # about -0.9..0.9

def _is_emissive(o):
    for m in o.data.materials:
        if m and m.use_nodes:
            b = m.node_tree.nodes.get('Principled BSDF')
            if b and b.inputs['Emission Strength'].default_value > 0.2: return True
    return False

def detail_pass(seed=3):
    """Break up flat 'plastic' colour: subdivide thin cards, then paint noise, per-plate tint and a ground-AO gradient into vertex colours."""
    rnd = random.Random(seed)
    # curves -> meshes
    for o in [o for o in bpy.data.objects if o.type == 'CURVE']:
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.convert(target='MESH')
    meshes = [o for o in bpy.data.objects if o.type == 'MESH']
    zmax = max((max((o.matrix_world @ v.co).z for v in o.data.vertices) for o in meshes), default=1.0) or 1.0
    for o in meshes:
        n = o.name.lower()
        thin = any(k in n for k in ('wing', 'blade', 'feather'))
        if thin and len(o.data.vertices) < 400:
            bm = bmesh.new(); bm.from_mesh(o.data)
            bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=(1 if 'blade' in n else 2), use_grid_fill=True)
            bm.to_mesh(o.data); bm.free()
            for f in o.data.polygons: f.use_smooth = True
        if _is_emissive(o): continue
        me = o.data
        attr = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
        plated = any(k in n for k in ('shell', 'leaf', 'blade', 'feather', 'wart', 'stone', 'scute'))
        rocky = any(k in n for k in ('stone', 'soil', 'bark', 'trunk', 'branch', 'shell'))
        freq = 9.0 if rocky else 5.0
        off = Vector((rnd.random() * 50, rnd.random() * 50, rnd.random() * 50))
        for poly in me.polygons:
            pr = 1.0 - (rnd.random() * (0.30 if plated else 0.08))
            for li in poly.loop_indices:
                v = me.vertices[me.loops[li].vertex_index].co
                w = o.matrix_world @ v
                nn = _fbm(w * freq + off) * 0.5 + 0.5              # 0..1
                fine = noise.noise(w * freq * 4.5 + off) * 0.5 + 0.5
                k = 0.60 + 0.30 * nn + 0.10 * fine                 # 0.6..1.0 brightness breakup
                if rocky: k = 0.50 + 0.38 * nn + 0.12 * fine
                ao = 0.78 + 0.22 * max(0.0, min(1.0, w.z / (zmax * 0.55)))   # darker near the ground
                c = k * ao * pr
                tint = 1.0 + (nn - 0.5) * 0.10
                attr.data[li].color = (min(1, c * tint), min(1, c), min(1, c / tint), 1.0)
