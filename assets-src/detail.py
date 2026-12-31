import bpy, bmesh, math, random, os, tempfile
from mathutils import Vector, noise

def _fbm(p, oct=4):
    s, a, f = 0.0, 0.5, 1.0
    for _ in range(oct):
        s += a * noise.noise(p * f); a *= 0.5; f *= 2.07
    return s

def _mat_is_emissive(m):
    if not m or not m.use_nodes: return False
    b = m.node_tree.nodes.get('Principled BSDF')
    return bool(b and b.inputs['Emission Strength'].default_value > 0.25)

def _get_grain_images():
    """Generate and pack two lightweight 256x256 tileable organic grain maps (albedo breakup + normal/bump) once per blend."""
    img_r = bpy.data.images.get('OrganicRough')
    img_n = bpy.data.images.get('OrganicNorm')
    if img_r and img_n:
        return img_r, img_n

    S = 256
    h = [0.0] * (S * S)
    for y in range(S):
        for x in range(S):
            # Seamless 4D torus-like periodic noise via 2D tiled sin/cos coords
            ax = (x / S) * math.tau
            ay = (y / S) * math.tau
            p = Vector((math.cos(ax) * 2.4, math.sin(ax) * 2.4, math.cos(ay) * 2.4 + math.sin(ay) * 1.1))
            v = _fbm(p, 4) * 0.55 + _fbm(p * 3.1 + Vector((7.3, 2.1, 4.9)), 3) * 0.35 + noise.noise(p * 7.5) * 0.15
            h[y * S + x] = max(0.0, min(1.0, 0.5 + v * 0.65))

    # Roughness/micro-grain grayscale map
    img_r = bpy.data.images.new('OrganicRough', S, S, alpha=False)
    px_r = [0.0] * (S * S * 4)
    # Tangent-space normal map from heightfield
    img_n = bpy.data.images.new('OrganicNorm', S, S, alpha=False)
    img_n.colorspace_settings.name = 'Non-Color'
    px_n = [0.0] * (S * S * 4)

    for y in range(S):
        ym = (y - 1) % S; yp = (y + 1) % S
        for x in range(S):
            xm = (x - 1) % S; xp = (x + 1) % S
            k = (y * S + x) * 4
            hv = h[y * S + x]
            # Roughness value in [0.58, 0.92] so surfaces never look like smooth plastic
            rv = 0.58 + hv * 0.34
            px_r[k] = rv; px_r[k + 1] = rv; px_r[k + 2] = rv; px_r[k + 3] = 1.0

            dx = (h[y * S + xp] - h[y * S + xm]) * 2.8
            dy = (h[yp * S + x] - h[ym * S + x]) * 2.8
            nx, ny, nz = -dx, -dy, 1.0
            ln = math.sqrt(nx * nx + ny * ny + nz * nz) or 1.0
            px_n[k]     = (nx / ln) * 0.5 + 0.5
            px_n[k + 1] = (ny / ln) * 0.5 + 0.5
            px_n[k + 2] = (nz / ln) * 0.5 + 0.5
            px_n[k + 3] = 1.0

    img_r.pixels.foreach_set(px_r)
    img_n.pixels.foreach_set(px_n)
    tmp = tempfile.gettempdir()
    for im, fn in ((img_r, 'org_rough.png'), (img_n, 'org_norm.png')):
        p = os.path.join(tmp, fn)
        im.filepath_raw = p
        im.file_format = 'PNG'
        im.update()
        im.save()
        im.pack()
    return img_r, img_n

def _ensure_box_uv(me, scale=2.2):
    if not me.uv_layers:
        me.uv_layers.new(name='UVMap')
    uv_layer = me.uv_layers.active.data
    for poly in me.polygons:
        n = poly.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for li in poly.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co
            if az >= ax and az >= ay:
                u, w = v.x, v.y
            elif ax >= ay and ax >= az:
                u, w = v.y, v.z
            else:
                u, w = v.x, v.z
            uv_layer[li].uv = (u * scale, w * scale)

def _wire_organic_pbr(m, img_r, img_n):
    if not m or not m.use_nodes or _mat_is_emissive(m):
        return
    nt = m.node_tree
    if nt.nodes.get('OrganicNormTex'):
        return
    bsdf = nt.nodes.get('Principled BSDF')
    if not bsdf:
        return
    # Cap metallic so assets never look black/blown-out under valley IBL
    if bsdf.inputs['Metallic'].default_value > 0.38:
        bsdf.inputs['Metallic'].default_value = 0.38
    # Skip glassy/transmissive dewdrops
    if bsdf.inputs['Transmission Weight'].default_value > 0.3:
        return

    # Connect micro-roughness texture
    tex_r = nt.nodes.new('ShaderNodeTexImage')
    tex_r.name = 'OrganicRoughTex'
    tex_r.image = img_r
    nt.links.new(tex_r.outputs['Color'], bsdf.inputs['Roughness'])

    # Connect normal map for tactile micro-relief (breaks up smooth plastic shading!)
    tex_n = nt.nodes.new('ShaderNodeTexImage')
    tex_n.name = 'OrganicNormTex'
    tex_n.image = img_n
    nmap = nt.nodes.new('ShaderNodeNormalMap')
    nmap.inputs['Strength'].default_value = 0.42
    nt.links.new(tex_n.outputs['Color'], nmap.inputs['Color'])
    nt.links.new(nmap.outputs['Normal'], bsdf.inputs['Normal'])

def detail_pass(seed=3):
    """Break up flat plastic look: organic normal/roughness maps + vertex-color noise, per-plate tint, and ground AO."""
    rnd = random.Random(seed)
    img_r, img_n = _get_grain_images()

    for o in [o for o in bpy.data.objects if o.type == 'CURVE']:
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.convert(target='MESH')

    meshes = [o for o in bpy.data.objects if o.type == 'MESH']
    zmax = max((max((o.matrix_world @ v.co).z for v in o.data.vertices) for o in meshes), default=1.0) or 1.0

    for o in meshes:
        n = o.name.lower()
        me = o.data
        thin = any(k in n for k in ('wing', 'blade', 'feather'))
        if thin and len(me.vertices) < 320:
            bm = bmesh.new(); bm.from_mesh(me)
            bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True)
            bm.to_mesh(me); bm.free()
            for f in me.polygons: f.use_smooth = True

        _ensure_box_uv(me, scale=3.2 if any(k in n for k in ('shell', 'bark', 'trunk', 'stone', 'soil')) else 2.2)
        for m in me.materials:
            _wire_organic_pbr(m, img_r, img_n)

        attr = me.color_attributes.get('Col') or me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
        plated = any(k in n for k in ('shell', 'leaf', 'blade', 'feather', 'wart', 'stone', 'scute', 'wing'))
        rocky = any(k in n for k in ('stone', 'soil', 'bark', 'trunk', 'branch', 'shell'))
        freq = 10.0 if rocky else 6.0
        off = Vector((rnd.random() * 50, rnd.random() * 50, rnd.random() * 50))
        for poly in me.polygons:
            mat_i = poly.material_index
            pm = me.materials[mat_i] if mat_i < len(me.materials) else None
            if _mat_is_emissive(pm):
                for li in poly.loop_indices:
                    attr.data[li].color = (1.0, 1.0, 1.0, 1.0)
                continue
            pr = 1.0 - (rnd.random() * (0.28 if plated else 0.10))
            for li in poly.loop_indices:
                v = me.vertices[me.loops[li].vertex_index].co
                w = o.matrix_world @ v
                nn = _fbm(w * freq + off) * 0.5 + 0.5
                fine = noise.noise(w * freq * 4.5 + off) * 0.5 + 0.5
                k = (0.48 + 0.38 * nn + 0.14 * fine) if rocky else (0.56 + 0.32 * nn + 0.12 * fine)
                ao = 0.72 + 0.28 * max(0.0, min(1.0, w.z / (zmax * 0.55)))
                c = k * ao * pr
                tint = 1.0 + (nn - 0.5) * 0.12
                attr.data[li].color = (min(1.0, c * tint), min(1.0, c), min(1.0, c / tint), 1.0)
