# 3. The TV Tower: a pile of real televisions in a dark hall. The middle sets make up one portrait; the rest run his projects.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import random; random.seed(7)
s = start(exposure=.25)
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.010, .013, .022, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1
SETS = {'wide': ('Television_01', .6, .457, .19, (-.265, .103, .403, .308)), 'tall': ('television_02', .4, .411, .10, (-.152, .142, .306, .236))}
base = {}
for k, v in SETS.items():
    o = bring(v[0]); base[k] = o; o.location = (0, -60, 0); bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
    print(k, [round(min(c[i] for c in bb), 3) for i in range(3)], [round(max(c[i] for c in bb), 3) for i in range(3)])
def tv(kind, x, z, y, k, pic, turn=0.0, gain=7.0):
    _, W_, H_, gz, (rx, ry, rw, rh) = SETS[kind]
    o = base[kind].copy(); bpy.context.collection.objects.link(o); o.scale = (k, k, k); o.location = (x, y, z); o.rotation_euler = (0, 0, turn)
    m = glow('scr' + pic, f'tv-{pic}.jpg', strength=gain, coat=1)
    # a picture tube is a shallow dome, not a flat sheet
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=24, y_subdivisions=18, size=1); g = bpy.context.object
    for v in g.data.vertices: u_, v_ = v.co.x * 2, v.co.y * 2; v.co.z = .012 * (1 - .5 * (u_ * u_ + v_ * v_)) / 1
    g.scale = (rw, rh, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); bpy.ops.object.shade_smooth(); give(g, m)
    g.rotation_euler = (math.pi / 2, 0, 0); bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    c = Matrix.Rotation(turn, 4, 'Z') @ Vector(((rx + rw / 2) * k, -(gz + .004) * k, (ry + rh / 2) * k)); g.scale = (k, k, k); g.location = (x + c.x, y + c.y, z + c.z); g.rotation_euler = (0, 0, turn)
rows = [('career', 'kai', 'web', 'lake', 'decor', 'cohors', 'amore'), ('aurora', 'me20', 'me21', 'me22', 'kai', 'web'), ('lake', 'me10', 'me11', 'me12', 'aurora', 'cohors'), ('me00', 'me01', 'me02', 'career', 'decor'), ('web', 'face', 'kai')]
K, GW, GH = 1.55, .62 * 1.55, .470 * 1.55
for r, row in enumerate(rows):
    off = {0: -3.5, 1: -2.5, 2: -2.5, 3: -1.5, 4: -1.0}[r]
    for i, pic in enumerate(row):
        me = pic.startswith('me'); x = (off + i + .5) * GW
        tv('wide', x + (0 if me else random.uniform(-.015, .015)), r * GH, 0 if me else random.uniform(-.07, .05), K, pic, 0 if me else random.uniform(-.09, .09), 3.4 if me else 2.9)
for x, y, k, pic, t in ((-4.35, -1.0, 1.7, 'lake', .5), (4.25, -.85, 1.75, 'face', -.45), (3.0, -1.75, 1.35, 'aurora', -.25)): tv('tall', x, 0, y, k, pic, t, 3)
floor = scan('worn_concrete_floor', 3.4, tint=(.40, .41, .44), rough=(-.22, .42), bump=.004); wall = scan('brushed_concrete_2', 5.0, tint=(.42, .43, .46), rough=(.5, 1), bump=.012)
box((0, 0, -.1), (40, 40, .2), floor); box((0, 4.2, 5), (40, .3, 12), wall)
haze(.020, (.8, .88, 1), (30, 20, 12), (0, 0, 5.9), .3)
soft((-7, 2.6, 6.5), (0, 0, 1.6), 1.2, 4, 520, (.35, .55, 1)); soft((7.5, 2.8, 6), (0, 0, 1.6), 1.2, 4, 340, (1, .42, .18)); soft((0, -9, 7), (0, 0, 1.5), 6, 2, 60, (.7, .8, 1))
camera((-1.55, -6.5, .62), (.22, 0, 1.83), 27, 6.4, 2.8)
shoot('tower')
