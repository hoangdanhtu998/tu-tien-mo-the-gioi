import bpy, math
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
base=r'C:\Users\hoang\Documents\tu-tien-mo-the-gioi'
for i,n in enumerate(['thanh-linh-thao','chu-qua']):
    bpy.ops.import_scene.gltf(filepath=base+r'\public\models\%s.glb'%n)
    for o in bpy.context.selected_objects:
        o.location.x += i*1.6
sc=bpy.context.scene
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(0.8,-4.2,1.3); co.rotation_euler=(math.radians(84),0,0); cam.lens=45
sc.render.engine='BLENDER_WORKBENCH'; sc.display.shading.light='STUDIO'; sc.display.shading.color_type='MATERIAL'
sc.display.shading.show_cavity=True
sc.render.resolution_x=1000; sc.render.resolution_y=560
sc.render.filepath=base+r'\assets-src\preview.png'; bpy.ops.render.render(write_still=True)
