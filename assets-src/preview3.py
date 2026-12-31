import bpy, math
base=r'C:\Users\hoang\Documents\tu-tien-mo-the-gioi'
names=['thanh-linh-thao','chu-qua','ngoc-tho','hoa-quy','kim-thiem','huyen-vu']
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
for i,n in enumerate(names):
    bpy.ops.import_scene.gltf(filepath=base+r'\public\models\%s.glb'%n)
    for o in bpy.context.selected_objects:
        if o.parent is None:
            o.location.x += (i%3)*1.5; o.location.y += (i//3)*-1.5
sc=bpy.context.scene
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(1.5,-5.6,2.3); co.rotation_euler=(math.radians(73),0,0); cam.lens=42
sc.render.engine='BLENDER_WORKBENCH'; sc.display.shading.light='FLAT'; sc.display.shading.color_type='VERTEX'
sc.render.resolution_x=1400; sc.render.resolution_y=800
sc.render.filepath=base+r'\assets-src\preview3.png'; bpy.ops.render.render(write_still=True)
