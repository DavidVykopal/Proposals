# Blockout demo: grey-box tank drives toward a barricade, camera tracks from the side.
# Run: ./render.sh  (Blender 5 renders PNG frames, ffmpeg makes blockout.mp4)
import bpy, sys, math
out = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "//blockout"
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'
sc.frame_start, sc.frame_end, sc.render.fps = 1, 144, 24
sc.render.resolution_x, sc.render.resolution_y = 1280, 720

def box(name, loc, size, mat):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.object; o.name = name; o.scale = [s / 2 for s in size]
    o.data.materials.append(mat); return o

def mat(name, rgb):
    m = bpy.data.materials.new(name); m.diffuse_color = (*rgb, 1); return m

grey, dark, light, red = mat("grey", (.55,.55,.55)), mat("dark", (.3,.3,.32)), mat("light", (.8,.8,.78)), mat("red", (.7,.25,.2))
box("ground", (0, 0, -0.05), (200, 60, 0.1), grey)
box("road", (0, 0, 0.0), (200, 8, 0.02), dark)
for i, x in enumerate(range(-60, 70, 14)):
    box(f"ruin{i}", (x, 14 + (i % 3) * 4, 3 + (i % 2) * 2), (6, 6, 6 + (i % 2) * 4), light)
    box(f"ruinb{i}", (x + 5, -16 - (i % 2) * 3, 2.5 + (i % 3)), (5, 5, 5 + (i % 3) * 2), light)
# barricade of sandbags
for i in range(5):
    box(f"bag{i}", (34, -3 + i * 1.5, 0.6), (1.6, 1.3, 1.2), light)
# tank = hull + turret + barrel, parented to an empty
bpy.ops.object.empty_add(location=(-30, 0, 0)); tank = bpy.context.object; tank.name = "tank"
for part in [box("hull", (-30, 0, 1.0), (7, 4, 1.6), red), box("turret", (-30.5, 0, 2.3), (3.2, 2.6, 1.1), red), box("barrel", (-27.2, 0, 2.4), (4, 0.4, 0.4), dark)]:
    part.parent = tank; part.matrix_parent_inverse = tank.matrix_world.inverted()
tank.location = (-30, 0, 0); tank.keyframe_insert("location", frame=1)
tank.location = (26, 0, 0); tank.keyframe_insert("location", frame=144)
# camera tracks the tank from the side, slight push-in
bpy.ops.object.camera_add(location=(-36, -22, 6)); cam = bpy.context.object; sc.camera = cam
cam.data.lens = 32
cam.keyframe_insert("location", frame=1); cam.location = (18, -16, 4); cam.keyframe_insert("location", frame=144)
t = cam.constraints.new('TRACK_TO'); t.target = tank; t.track_axis = 'TRACK_NEGATIVE_Z'; t.up_axis = 'UP_Y'
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(50), 0, math.radians(30)))
sc.render.engine = 'BLENDER_WORKBENCH'
sc.world = bpy.data.worlds.new('sky'); sc.world.color = (.62, .68, .75)
sc.display.shading.background_type = 'WORLD'
sc.display.shading.light = 'STUDIO'; sc.display.shading.color_type = 'MATERIAL'
sc.display.shading.show_shadows = True; sc.display.shading.show_cavity = True
sc.render.image_settings.file_format = 'PNG'
sc.render.filepath = out + "_frames/f_"  # PNG frames; render.sh joins them with ffmpeg
bpy.ops.render.render(animation=True)
