import bpy, math
base=r'C:\Users\hoang\Documents\tu-tien-mo-the-gioi'
names=['linh-diep','ngoc-tho','hoa-quy','kim-thiem','thanh-loan','huyen-vu']
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
for i,n in enumerate(names):
    bpy.ops.import_scene.gltf(filepath=base+r'\public\models\%s.glb'%n)
    sel=list(bpy.context.selected_objects)
    for o in sel:
        if o.parent is None:
            o.location.x += (i%3)*1.4; o.location.y += (i//3)*-1.3
sc=bpy.context.scene
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(1.4,-5.2,1.9); co.rotation_euler=(math.radians(74),0,math.radians(0)); cam.lens=42
sc.render.engine='BLENDER_WORKBENCH'; sc.display.shading.light='STUDIO'; sc.display.shading.color_type='MATERIAL'
sc.render.resolution_x=1400; sc.render.resolution_y=800
sc.render.filepath=base+r'\assets-src\preview2.png'; bpy.ops.render.render(write_still=True)
