# 1. The Monument: DAS in raw concrete, standing in still water at first light. Every letter has a lit door.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils.bvhtree import BVHTree
s = start(exposure=-0.15)
concrete = scan('brushed_concrete_2', 6.4, tint=(.80, .79, .78), rough=(.55, 1.0), bump=.035)
H, D = 12.0, 5.2
warm = glow('warm', colour=(1.0, .42, .12), strength=3.4)
def letter(ch, x, y, want=None, dw=1.55, dh=3.2):
    o = words(ch, H, D, concrete, (x, y, 0), bevel=.05, font='C:/Windows/Fonts/ariblk.ttf'); bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH'); o = bpy.context.object
    bpy.context.view_layer.update(); t = BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get()); inv = o.matrix_world.inverted(); r = inv.to_3x3()
    xs = [x + i * .05 for i in range(0, 260)]; solid = lambda px, z: t.ray_cast(inv @ Vector((px, y - 30, z)), (r @ Vector((0, 1, 0))).normalized())[0] is not None
    ok = [px for px in xs if all(solid(px + q, z) for q in (-dw / 2 - .35, 0, dw / 2 + .35) for z in (.3, 1.6, dh + .4))]
    if not ok: print('no room for a door in', ch); return o, None
    px = min(ok, key=lambda v: abs(v - (want if want is not None else ok[0]))) if want is not None else ok[len(ok) // 2]
    bpy.ops.mesh.primitive_cube_add(size=1, location=(px, y - D / 2, dh / 2)); c = bpy.context.object; c.scale = (dw, 5.0, dh); c.hide_render = True
    m = o.modifiers.new('door', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
    panel((px, y - D / 2 + 2.46, dh / 2), dw - .02, dh, warm)
    l = bpy.data.lights.new('door', 'AREA'); l.size = 1.2; l.energy = 1300; l.color = (1, .55, .24); lo = bpy.data.objects.new('door', l); bpy.context.collection.objects.link(lo); lo.location = (px, y - D / 2 + 1.6, 1.8); lo.rotation_euler = (math.radians(90), 0, 0); lo.visible_camera = False
    print('door', ch, round(px, 2)); return o, px
d, dx = letter('D', -12.5, 0); a, ax = letter('A', -.2, 6.0); z, zx = letter('S', 13.5, 12.0)
slab = scan('brushed_concrete_2', 2.2, tint=(.62, .61, .60), rough=(.18, .7), bump=.01)
dx = dx or -10
for i in range(12): box((dx - i * .34, -4.4 - i * 1.98, .04), (3.1, 1.66, .24), slab, .02)
box((dx + 1.2, -3.35, .04), (6.2, 1.5, .24), slab, .02)
figure((dx + 1.65, -2.90, .16), 1.82, lit=2.2)
bpy.ops.mesh.primitive_plane_add(size=1200, location=(0, 300, 0)); w = bpy.context.object
m, n, l, b = nodes('water'); b.inputs['Base Color'].default_value = (.004, .010, .014, 1); b.inputs['Roughness'].default_value = .02; b.inputs['IOR'].default_value = 1.33
g = n.new('ShaderNodeNewGeometry'); h = None
for sc, st, sy in ((.30, .026, .4), (1.7, .0065, .45)):
    mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (sc * sy, sc, sc); l.new(g.outputs['Position'], mp.inputs[0])
    t = n.new('ShaderNodeTexNoise'); t.inputs['Detail'].default_value = 4; l.new(mp.outputs[0], t.inputs['Vector'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = st; l.new(t.outputs[0], bp.inputs['Height'])
    if h: l.new(h, bp.inputs['Normal'])
    h = bp.outputs[0]
l.new(h, b.inputs['Normal']); give(w, m)
hz = haze(.0030, (1, .90, .84), (400, 300, 30), (0, 110, 14.9), .6)
camera((dx - 2.2, -20.5, 1.72), (2.4, 2, 5.5), 21)
sky('syferfontein_0d_clear_puresky', .85, 200)
soft((-30, -30, 14), (0, 0, 5), 20, 12, 900, (.55, .70, 1))
shoot('monument')
