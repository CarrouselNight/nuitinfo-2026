import bpy
import math

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 8
scene.cycles.use_denoising = True
scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 50
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 720

def cube(name, position, size, color):
    bpy.ops.mesh.primitive_cube_add(size=1, location=position)
    obj = bpy.context.object
    obj.name = name
    obj.scale = size

    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1)
    obj.data.materials.append(material)

    return obj

def texte(content, position, size):
    bpy.ops.object.text_add(
        location=position,
        rotation=(math.pi / 2, 0, 0)
    )

    obj = bpy.context.object
    obj.data.body = content
    obj.data.size = size
    obj.data.align_x = 'CENTER'

    return obj

cube("Sol", (0, 0, -0.2), (30, 30, 0.4), (0.25, 0.25, 0.25))
cube("Mur", (0, 3, 3), (16, 0.4, 6), (0.65, 0.65, 0.65))
cube("Toit", (0, 2, 6), (17, 4, 0.5), (0.8, 0.8, 0.8))

for x in [-8, -5, 5, 8]:
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=32,
        radius=0.4,
        depth=6,
        location=(x, 0, 3)
    )

noms = ["Quotidien", "Climat", "Sante", "Espace", "Insolites"]

for i in range(5):
    x = (i - 2) * 2.5

    cube("Porte", (x, 2.7, 1.5),
         (1.5, 0.3, 3), (0.25, 0.12, 0.05))

    texte(noms[i], (x, 2.4, 3.3), 0.25)

texte("MUSEE DES INNOVATIONS", (0, 2.5, 5), 0.65)
texte("2006 - 2046", (0, 2.5, 4.2), 0.4)

bpy.ops.object.light_add(type='AREA', location=(0, -5, 9))
light = bpy.context.object
light.data.energy = 2500
light.data.shape = 'DISK'
light.data.size = 10

bpy.ops.object.camera_add(
    location=(0, -22, 5),
    rotation=(math.pi / 2, 0, 0)
)

camera = bpy.context.object
scene.camera = camera

camera.keyframe_insert(data_path="location", frame=1)

camera.location = (0, -14, 4)
camera.keyframe_insert(data_path="location", frame=240)

camera.location = (0, -9, 3)
camera.keyframe_insert(data_path="location", frame=480)

camera.location = (0, -5, 2)
camera.keyframe_insert(data_path="location", frame=720)

scene.frame_set(1)

bpy.ops.wm.save_as_mainfile(filepath="/home/cieltheoutsider/Documents/BUT2/nuit_info/nuitinfo-2026/video/museum.blend")