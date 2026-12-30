# Build one person:  blender -b --factory-startup --python art/people/build.py -- <id> [side] [stills folder] [head|show]
# Without a stills folder: writes the game's files (public/people/<id>.bin, pictures in art/people/out for pack.py).
# With one: a GLB in art/people/out and stills in Blender. The numbers printed are measured on the result.
import sys, os, json, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np, bpy
from kit import *
import people, body

arg = sys.argv[sys.argv.index('--') + 1:]; who, side = arg[0], int(arg[1]) if len(arg) > 1 else 1024; stills = arg[2] if len(arg) > 2 else None
t0 = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True)
only_head = 'head' in arg; body.ATLAS_FACE = bool(stills); f = people.PEOPLE[who](); parts = [p for p in f.parts if not only_head or p.at(np.array(.5), np.array(.5))[1] > 1.45]; names = [p.name for p in parts]; assert len(set(names)) == len(names), 'two parts share a name'
rects, density = atlas(parts, side); full = [p.grid(False) for p in parts]; open_ = shade(parts, full); t1 = time.time(); col, nor = paint_all(parts, rects, open_, side); t2 = time.time()
out = os.path.join(HERE, '..', '..', 'public', 'people'); os.makedirs(out, exist_ok=True); tmp = os.path.join(HERE, 'out'); os.makedirs(tmp, exist_ok=True)
tag = who + ('-head' if only_head else ''); A, N = picture('col', col, os.path.join(tmp, tag + '-col.png')), picture('nor', nor, os.path.join(tmp, tag + '-nor.png'))
if not stills:          # the game's own files; textures are turned into WebP by pack.py
    from export import write
    print('RESULT', json.dumps(dict(id=who, px_per_m=round(density), shade_s=round(t1 - t0, 1), paint_s=round(t2 - t1, 1), **write(os.path.join(out, who + '.bin'), os.path.join(tmp, who + '-face.png'), parts, full, rects, side, f)))); sys.exit()
rig = skeleton(); hi, nf = mesh('full', parts, rects, side, False, rig); lo, nl = mesh('lite', parts, rects, side, True, rig)
bpy.ops.object.select_all(action='DESELECT')
for o in (rig, hi, lo): o.select_set(True)
glb = os.path.join(tmp, who + '.glb')
if only_head: open(glb, 'wb').close()
else: bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', use_selection=True, export_attributes=True, export_animations=False, export_materials='NONE', export_yup=True, export_skins=True, export_all_influences=False)
print('RESULT', json.dumps(dict(id=who, full=nf, lite=nl, patches=len(parts), px_per_m=round(density), glb_kB=round(os.path.getsize(glb) / 1024), shade_s=round(t1 - t0, 1), paint_s=round(t2 - t1, 1), by_part=sorted([(p.name, len(g[4])) for p, g in zip(parts, full)], key=lambda q: -q[1])[:14])))

if stills:      # a plain studio, only to judge the shape and the painting before it goes into the game
    os.makedirs(stills, exist_ok=True); lo.hide_render = True; s = bpy.context.scene
    def look(clay):
        m = bpy.data.materials.new('m'); m.use_nodes = True; T = m.node_tree; b = T.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .85; b.inputs['Specular IOR Level'].default_value = .2; q = T.nodes.new('ShaderNodeTexImage'); q.image = N; N.colorspace_settings.name = 'Non-Color'; sep = T.nodes.new('ShaderNodeSeparateColor'); T.links.new(q.outputs['Color'], sep.inputs['Color'])
        com = T.nodes.new('ShaderNodeCombineColor'); com.inputs['Blue'].default_value = 1.; T.links.new(sep.outputs['Red'], com.inputs['Red']); T.links.new(sep.outputs['Green'], com.inputs['Green']); nm = T.nodes.new('ShaderNodeNormalMap'); T.links.new(com.outputs['Color'], nm.inputs['Color']); T.links.new(nm.outputs['Normal'], b.inputs['Normal'])
        mul = T.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1.
        if clay: mul.inputs[6].default_value = (.5, .5, .5, 1)
        else: i = T.nodes.new('ShaderNodeTexImage'); i.image = A; T.links.new(i.outputs['Color'], mul.inputs[6])
        T.links.new(q.outputs['Alpha'], mul.inputs[7]); T.links.new(mul.outputs[2], b.inputs['Base Color']); hi.data.materials.clear(); hi.data.materials.append(m)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.34, .40, .48, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .8
    for e, r in ((3.2, (.8, .1, .7)), (.9, (1.0, 0, -2.4))): l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.angle = .02; o = bpy.data.objects.new('l', l); o.rotation_euler = r; bpy.context.collection.objects.link(o)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'
    s.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [i.identifier for i in s.render.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'; s.view_settings.view_transform = 'Standard'; s.eevee.taa_render_samples = 40
    from mathutils import Vector
    def shot(name, az, size, y, W, H, clay=False):
        look(clay); a = math.radians(az); d = Vector((math.sin(a), -math.cos(a), .12)); cam.location = Vector((0, 0, y)) + d * 4; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); cam.data.ortho_scale = size; s.render.resolution_x, s.render.resolution_y = W, H; s.render.filepath = os.path.join(stills, f'{who}-{name}.png'); bpy.ops.render.render(write_still=True)
    if 'show' in arg:       # the finished frame: a standing pose, a warm key, a cool fill and a strong light from behind
        from mathutils import Matrix
        def bend(bone, axis, deg):
            b = rig.pose.bones[bone]; h = b.head.copy(); b.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation(-h) @ b.matrix; bpy.context.view_layer.update()
        out_, fold_, look_ = dict(tho=(20, 34, 0), hoa=(16, 42, 0)).get(who, (13, 30, 0)); bend('chest', 'Z', -5); bend('head', 'Z', 9); bend('head', 'X', 3)
        bend('armL', 'Y', -out_); bend('armR', 'Y', out_); bend('armL', 'X', 6); bend('armR', 'X', -10); bend('foreL', 'X', -fold_ * .45); bend('foreR', 'X', -fold_ * 1.5); bend('foreR', 'Z', 22); bend('foreL', 'Z', -8)
        for o in list(bpy.data.objects):
            if o.type == 'LIGHT': bpy.data.objects.remove(o)
        for e, r, c in ((3.6, (.95, 0, -.75), (1, .90, .78)), (.7, (1.1, 0, 1.0), (.72, .84, 1)), (3.4, (-1.05, 0, .55), (.86, .93, 1))): l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.color = c; l.angle = .03; o = bpy.data.objects.new('l', l); o.rotation_euler = r; bpy.context.collection.objects.link(o)
        w.node_tree.nodes['Background'].inputs[0].default_value = (.42, .47, .55, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62; s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'
        shot('show', -24, 2.16, .98, 720, 1080); shot('showback', 152, 2.16, .98, 720, 1080); shot('showface', -26, .50, 1.66, 560, 560); print('STILLS', round(time.time() - t2, 1), 's'); sys.exit()
    if only_head:
        for n, az, c in (('h0', 0, 0), ('h1', 38, 0), ('h2', 90, 0), ('h3', 38, 1)): shot(n, az, .40, 1.655, 520, 560, bool(c))
        sys.exit()
    for n, az in (('front', 0), ('three', 38), ('side', 90), ('back', 180)): shot(n, az, 2.0, .92, 420, 800)
    shot('clay', 38, 2.0, .92, 420, 800, True); shot('face', 0, .44, 1.67, 400, 400); shot('head', 32, .44, 1.67, 400, 400)
    print('STILLS', round(time.time() - t2, 1), 's')
