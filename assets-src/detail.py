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
    """Generate and pack 3 seamless 256x256 weathered PBR maps (albedo weathering, roughness, strong carved normal)."""
    img_a = bpy.data.images.get('OrganicAlbedo')
    img_r = bpy.data.images.get('OrganicRough')
    img_n = bpy.data.images.get('OrganicNorm')
    if img_a and img_r and img_n:
        return img_a, img_r, img_n

    S = 256
    h = [0.0] * (S * S)
    crack = [0.0] * (S * S)
    moss = [0.0] * (S * S)
    for y in range(S):
        for x in range(S):
            ax = (x / S) * math.tau
            ay = (y / S) * math.tau
            p = Vector((math.cos(ax) * 2.2, math.sin(ax) * 2.2, math.cos(ay) * 2.2 + math.sin(ay) * 1.15))
            v1 = _fbm(p, 4)
            v2 = _fbm(p * 3.2 + Vector((7.3, 2.1, 4.9)), 3)
            v3 = noise.noise(p * 8.5 + Vector((1.7, 9.2, 3.4)))
            # Ridged stone-vein / fracture lines (sharp dark crevices like cuu-long-co-dinh & hon-nguc-thap!)
            ridge = 1.0 - abs(noise.noise(p * 4.2 + Vector((3.1, 5.7, 2.2))))
            cr = max(0.0, (ridge - 0.72) / 0.28) ** 1.6
            hv = max(0.0, min(1.0, 0.52 + v1 * 0.42 + v2 * 0.30 + v3 * 0.14 - cr * 0.45))
            k = y * S + x
            h[k] = hv
            crack[k] = cr
            moss[k] = max(0.0, min(1.0, (v1 * 0.6 + v2 * 0.4 - 0.12) * 2.2))

    img_a = bpy.data.images.new('OrganicAlbedo', S, S, alpha=False)
    img_r = bpy.data.images.new('OrganicRough', S, S, alpha=False)
    img_n = bpy.data.images.new('OrganicNorm', S, S, alpha=False)
    img_n.colorspace_settings.name = 'Non-Color'
    px_a = [0.0] * (S * S * 4)
    px_r = [0.0] * (S * S * 4)
    px_n = [0.0] * (S * S * 4)

    for y in range(S):
        ym = (y - 1) % S; yp = (y + 1) % S
        for x in range(S):
            xm = (x - 1) % S; xp = (x + 1) % S
            idx = y * S + x
            k = idx * 4
            hv = h[idx]; cr = crack[idx]; ms = moss[idx]
            # High-contrast weathered mineral grain (0.34..1.0) with subtle antique moss-ochre patina
            lum = max(0.28, min(1.0, 0.44 + hv * 0.56 - cr * 0.42))
            r_c = lum * (1.0 - ms * 0.14)
            g_c = lum * (1.0 + ms * 0.04)
            b_c = lum * (1.0 - ms * 0.22)
            px_a[k] = min(1.0, r_c); px_a[k + 1] = min(1.0, g_c); px_a[k + 2] = min(1.0, b_c); px_a[k + 3] = 1.0

            rv = max(0.54, min(0.96, 0.62 + (1.0 - hv) * 0.30 + cr * 0.15))
            px_r[k] = rv; px_r[k + 1] = rv; px_r[k + 2] = rv; px_r[k + 3] = 1.0

            dx = (h[y * S + xp] - h[y * S + xm]) * 6.5
            dy = (h[yp * S + x] - h[ym * S + x]) * 6.5
            nx, ny, nz = -dx, -dy, 1.0
            ln = math.sqrt(nx * nx + ny * ny + nz * nz) or 1.0
            px_n[k]     = (nx / ln) * 0.5 + 0.5
            px_n[k + 1] = (ny / ln) * 0.5 + 0.5
            px_n[k + 2] = (nz / ln) * 0.5 + 0.5
            px_n[k + 3] = 1.0

    img_a.pixels.foreach_set(px_a)
    img_r.pixels.foreach_set(px_r)
    img_n.pixels.foreach_set(px_n)
    tmp = tempfile.gettempdir()
    for im, fn in ((img_a, 'org_alb.png'), (img_r, 'org_rough.png'), (img_n, 'org_norm.png')):
        p = os.path.join(tmp, fn)
        im.filepath_raw = p
        im.file_format = 'PNG'
        im.update()
        im.save()
        im.pack()
    return img_a, img_r, img_n

def _ensure_box_uv(me, scale=1.6):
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

def _wire_organic_pbr(m, img_a, img_r, img_n):
    if not m or not m.use_nodes or _mat_is_emissive(m):
        return
    nt = m.node_tree
    if nt.nodes.get('OrganicNormTex'):
        return
    bsdf = nt.nodes.get('Principled BSDF')
    if not bsdf:
        return
    if bsdf.inputs['Metallic'].default_value > 0.38:
        bsdf.inputs['Metallic'].default_value = 0.38
    if bsdf.inputs['Transmission Weight'].default_value > 0.3:
        return

    # 1. Bake per-material tinted weathered albedo image (128x128 WebP ~6KB — 100% standard glTF 2.0 baseColorTexture!)
    base_col = tuple(bsdf.inputs['Base Color'].default_value[:3])
    tint_name = f'Alb_{m.name}'
    img_t = bpy.data.images.get(tint_name)
    if not img_t:
        S = img_a.size[0]
        src_px = list(img_a.pixels)
        out_px = [0.0] * len(src_px)
        # Convert linear base_col slightly boosted so multiplied with ~0.72 average grain it lands right on target!
        br, bg, bb = [min(1.0, c * 1.35) for c in base_col]
        for i in range(0, len(src_px), 4):
            # Convert linear tint to sRGB for PNG storage (Blender treats sRGB PNG -> linear on load)
            lr = min(1.0, src_px[i] * br)
            lg = min(1.0, src_px[i + 1] * bg)
            lb = min(1.0, src_px[i + 2] * bb)
            out_px[i]     = lr ** (1.0 / 2.2) if lr > 0 else 0.0
            out_px[i + 1] = lg ** (1.0 / 2.2) if lg > 0 else 0.0
            out_px[i + 2] = lb ** (1.0 / 2.2) if lb > 0 else 0.0
            out_px[i + 3] = 1.0
        img_t = bpy.data.images.new(tint_name, S, S, alpha=False)
        img_t.pixels.foreach_set(out_px)
        p = os.path.join(tempfile.gettempdir(), f'{tint_name}.png')
        img_t.filepath_raw = p; img_t.file_format = 'PNG'; img_t.update(); img_t.save(); img_t.pack()
    tex_a = nt.nodes.new('ShaderNodeTexImage')
    tex_a.name = 'OrganicAlbTex'
    tex_a.image = img_t
    nt.links.new(tex_a.outputs['Color'], bsdf.inputs['Base Color'])

    # 2. Micro-roughness texture
    tex_r = nt.nodes.new('ShaderNodeTexImage')
    tex_r.name = 'OrganicRoughTex'
    tex_r.image = img_r
    nt.links.new(tex_r.outputs['Color'], bsdf.inputs['Roughness'])

    # 3. Balanced tactile normal map (0.78: rich carved stone/wood grain without noisy over-bump!)
    tex_n = nt.nodes.new('ShaderNodeTexImage')
    tex_n.name = 'OrganicNormTex'
    tex_n.image = img_n
    nmap = nt.nodes.new('ShaderNodeNormalMap')
    nmap.inputs['Strength'].default_value = 0.78
    nt.links.new(tex_n.outputs['Color'], nmap.inputs['Color'])
    nt.links.new(nmap.outputs['Normal'], bsdf.inputs['Normal'])

def detail_pass(seed=3):
    """Break up smooth plastic look with weathered albedo/roughness/normal maps + vertex-color AO."""
    rnd = random.Random(seed)
    img_a, img_r, img_n = _get_grain_images()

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

        uv_sc = 1.25 if any(k in n for k in ('wall', 'plinth', 'dais', 'stele', 'roof', 'floor', 'shaft', 'base')) else 2.2
        _ensure_box_uv(me, scale=uv_sc)
        for m in me.materials:
            _wire_organic_pbr(m, img_a, img_r, img_n)

        attr = me.color_attributes.get('Col') or me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
        plated = any(k in n for k in ('shell', 'leaf', 'blade', 'feather', 'wart', 'stone', 'scute', 'wing', 'pet'))
        rocky = any(k in n for k in ('stone', 'soil', 'bark', 'trunk', 'branch', 'shell', 'wall', 'plinth', 'dais', 'stele', 'roof'))
        freq = 8.0 if rocky else 5.5
        off = Vector((rnd.random() * 50, rnd.random() * 50, rnd.random() * 50))
        for poly in me.polygons:
            mat_i = poly.material_index
            pm = me.materials[mat_i] if mat_i < len(me.materials) else None
            if _mat_is_emissive(pm):
                for li in poly.loop_indices:
                    attr.data[li].color = (1.0, 1.0, 1.0, 1.0)
                continue
            mc = pm.get('_orig_col') if pm else None
            mr, mg, mb = (mc[0], mc[1], mc[2]) if mc else (1.0, 1.0, 1.0)
            pr = 1.0 - (rnd.random() * (0.24 if plated else 0.08))
            for li in poly.loop_indices:
                v = me.vertices[me.loops[li].vertex_index].co
                w = o.matrix_world @ v
                nn = _fbm(w * freq + off) * 0.5 + 0.5
                fine = noise.noise(w * freq * 4.5 + off) * 0.5 + 0.5
                k = (0.58 + 0.30 * nn + 0.12 * fine) if rocky else (0.66 + 0.24 * nn + 0.10 * fine)
                ao = 0.72 + 0.28 * max(0.0, min(1.0, w.z / (zmax * 0.55)))
                c = k * ao * pr
                tint = 1.0 + (nn - 0.5) * 0.10
                attr.data[li].color = (min(1.0, mr * c * tint), min(1.0, mg * c), min(1.0, mb * c / tint), 1.0)
