"""
Headless Blender 3D Scene Renderer for SOLARIS AERO Scroll-Motion Website.

Run locally (once Blender is installed) or on a Google Colab GPU:
    blender --background --python blender/render_scene.py

Renders a 36-frame golden-hour camera orbit around a procedural 6-rotor eVTOL
into ../assets/frames/0001.png .. 0036.png for scroll-scrubbing or Higgsfield video input.
"""

import math
import os
import bpy

# Reset scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items else 'CYCLES'
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.image_settings.file_format = 'PNG'
scene.frame_start = 1
scene.frame_end = 36

# Golden-hour sky world
world = bpy.data.worlds.new("GoldenHour")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs[0].default_value = (0.95, 0.56, 0.34, 1.0)
    bg.inputs[1].default_value = 1.1

# Materials
def make_mat(name, color, metallic=0.1, roughness=0.25):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat

white_mat = make_mat("FuselageWhite", (0.96, 0.97, 0.98), metallic=0.15, roughness=0.18)
carbon_mat = make_mat("CarbonFiber", (0.08, 0.10, 0.14), metallic=0.65, roughness=0.28)
glass_mat = make_mat("CanopyGlass", (0.05, 0.08, 0.14), metallic=0.2, roughness=0.05)

# Fuselage
bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=1.0, location=(0, 0, 0))
fuselage = bpy.context.active_object
fuselage.scale = (0.85, 2.8, 0.65)
fuselage.data.materials.append(white_mat)
bpy.ops.object.shade_smooth()

# Main Wing
bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.2, 0.18))
wing = bpy.context.active_object
wing.scale = (7.2, 1.0, 0.12)
wing.data.materials.append(white_mat)

# 6 Tilt-Rotors
rotor_coords = [
    (-3.2, 0.4, 0.25), (-1.7, 0.4, 0.25), (1.7, 0.4, 0.25), (3.2, 0.4, 0.25),
    (-1.5, -1.9, 0.35), (1.5, -1.9, 0.35),
]
for i, loc in enumerate(rotor_coords):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.58, depth=0.04, location=loc)
    rotor = bpy.context.active_object
    rotor.name = f"Rotor_{i+1}"
    rotor.data.materials.append(carbon_mat)

# Sun Light
bpy.ops.object.light_add(type='SUN', location=(10, 8, 8))
sun = bpy.context.active_object
sun.data.energy = 4.0
sun.data.color = (1.0, 0.78, 0.55)

# Animated Camera Orbit
bpy.ops.object.camera_add(location=(0, -10, 2.5))
cam = bpy.context.active_object
scene.camera = cam

# Track-to empty at origin
bpy.ops.object.empty_add(location=(0, 0, 0.2))
target = bpy.context.active_object
track = cam.constraints.new(type='TRACK_TO')
track.target = target
track.track_axis = 'TRACK_NEGATIVE_Z'
track.up_axis = 'UP_Y'

for f in range(scene.frame_start, scene.frame_end + 1):
    t = (f - 1) / (scene.frame_end - 1)
    angle = -0.5 + t * math.pi * 1.2
    cam.location = (math.sin(angle) * 9.5, -math.cos(angle) * 9.5, 1.8 + math.sin(t * math.pi) * 1.4)
    cam.keyframe_insert(data_path="location", frame=f)

out_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "assets", "frames"))
os.makedirs(out_dir, exist_ok=True)
scene.render.filepath = os.path.join(out_dir, "frame_")
bpy.ops.render.render(animation=True)
print(f"Rendered {scene.frame_end} frames to {out_dir}")
