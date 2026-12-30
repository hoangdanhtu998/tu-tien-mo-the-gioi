import bpy,glob,math
for path in glob.glob('public/mounts/*.glb'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=path)
    meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
    assert all(math.isfinite(c) for o in meshes for v in o.data.vertices for c in v.co)
    assert all(o.data.materials for o in meshes)
    if 'phoenix' in path: assert {'WingL','WingR'}<=set(bpy.data.objects.keys())
    if 'fox' in path: assert sum(o.name.startswith('Fox_Tail_') for o in meshes)==9
    else: assert 'Rider_Seat' in bpy.data.objects
    print('PASS',path,len(meshes),sum(len(o.data.polygons) for o in meshes))
