# A boita: the small lamp-boat people in Odisha set afloat before sunrise on Kartika Purnima, for the sailors who
# once left Kalinga. Rendered from sixteen sides, lit by its own lamp.   blender -b -P boat.py -- 288 96 [one]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import random; random.seed(4)
s = start(exposure=.1); s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '8'
s.render.resolution_x, s.render.resolution_y = RES, RES
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.10, .17, .34, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
root = bpy.data.objects.new('boat', None); bpy.context.collection.objects.link(root)


def grid(name, f, nu, nv, m, thick=0):
    me = bpy.data.meshes.new(name); v = [f(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)]; q = lambda i, j: i * (nv + 1) + j
    me.from_pydata(v, [], [(q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)) for i in range(nu) for j in range(nv)]); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.parent = root
    for p in me.polygons: p.use_smooth = True
    if thick: md = o.modifiers.new('t', 'SOLIDIFY'); md.thickness = thick; md.offset = 0
    return give(o, m)


def bark():                                  # the sheath of a banana stem: pale, ribbed, a little glossy
    m, n, l, b = nodes('bark'); b.inputs['Roughness'].default_value = .38; b.inputs['Subsurface Weight'].default_value = .25; b.inputs['Subsurface Radius'].default_value = (.03, .02, .008)
    g = n.new('ShaderNodeTexCoord'); wv = n.new('ShaderNodeTexWave'); wv.bands_direction = 'Z'; wv.inputs['Scale'].default_value = 9; wv.inputs['Distortion'].default_value = 1.6; l.new(g.outputs['Object'], wv.inputs[0])
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.42, .30, .13, 1); r.color_ramp.elements[1].color = (.74, .62, .34, 1); l.new(wv.outputs[1], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color']); return m


def hull(u, v):
    x = u * 2 - 1; beam = .30 * max(0, 1 - abs(x) ** 2.4) ** .62; top = .13 + .30 * abs(x) ** 3.1; a = (v * 2 - 1) * math.pi / 2
    return (x * .92, beam * math.sin(a), top - (top + .07 * (1 - abs(x) ** 3)) * math.cos(a) ** .8)


grid('hull', hull, 44, 18, bark(), .018)
sail_m, n, l, b = nodes('sail'); tr = n.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value = (1.0, .50, .13, 1); b.inputs['Base Color'].default_value = (.90, .36, .08, 1); b.inputs['Roughness'].default_value = .8
mx = n.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .72; l.new(b.outputs[0], mx.inputs[1]); l.new(tr.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n['Material Output'].inputs[0])
grid('sail', lambda u, v: (.10 - .15 * math.sin(math.pi * u) * math.sin(math.pi * (.15 + v * .7)), (u - .5) * (.80 - .16 * v), .30 + v * .66), 22, 18, sail_m)
wood = plain('wood', (.12, .06, .03), .6)
for a, z, r in (((.12, 0, .56), 1.0, .011), ((.10, 0, .97), .72, .009), ((.10, 0, .30), .86, .009)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=z, location=a, rotation=(0, 0, 0) if z == 1.0 else (math.pi / 2, 0, 0)); o = bpy.context.object; o.parent = root; give(o, wood)
clay = plain('clay', (.33, .11, .05), .75)
grid('diya', lambda u, v: (-.30 + (.02 + .085 * u) * math.cos(v * 2 * math.pi), (.02 + .085 * u) * math.sin(v * 2 * math.pi), .10 + .07 * u ** 1.8), 8, 24, clay, .012)
fl = glow('flame', colour=(1.0, .62, .20), strength=26); bpy.ops.mesh.primitive_uv_sphere_add(radius=.030, location=(-.30, 0, .235), segments=20, ring_count=14); f = bpy.context.object; f.parent = root; give(f, fl)
for v in f.data.vertices:
    if v.co.z > 0: k = v.co.z / .030; v.co.z *= 2.7; v.co.x *= 1 - .75 * k; v.co.y *= 1 - .75 * k
bpy.ops.object.shade_smooth()
d = bpy.data.lights.new('lamp', 'POINT'); d.energy = 15; d.color = (1, .56, .20); d.shadow_soft_size = .03; o = bpy.data.objects.new('lamp', d); bpy.context.collection.objects.link(o); o.parent = root; o.location = (-.30, 0, .27)
gold = plain('marigold', (.95, .36, .02), .7)
for i in range(16):
    x = random.uniform(-.62, .55); bpy.ops.mesh.primitive_ico_sphere_add(radius=random.uniform(.030, .045), subdivisions=2, location=(x, random.choice((-1, 1)) * .10 * (1 - abs(x)), .085 + .06 * abs(x))); o = bpy.context.object; o.scale.z = .6; o.parent = root; give(o, gold)

cam = camera((0, -9, 1.72), (0, 0, .43), 135); s.render.resolution_y = RES * 7 // 8
folder = os.path.join(W, 'out', 'boat'); os.makedirs(folder, exist_ok=True)
for i in ([2] if len(args) > 2 else range(16)):
    root.rotation_euler[2] = i * math.pi / 8; s.render.filepath = os.path.join(folder, f'{i:02d}.png'); bpy.ops.render.render(write_still=True)
print('BOAT done')
