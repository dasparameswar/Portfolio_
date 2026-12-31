# The four places of the site, built for Cycles. Each builder returns nothing; everything the browser
# needs to know about the solid shapes is marked with o['solid'] = True and exported by export.py.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils.bvhtree import BVHTree

BLACK = 'C:/Windows/Fonts/ariblk.ttf'
H, D = 12.0, 5.2          # the letters: height and depth in metres
GATE = 3.1                # how high the A's gate is
PLACE = {}                # facts a camera path needs: door positions, screen centres


def solid(o, kind='stone'):
    o['solid'] = kind
    return o


def concrete(): return scan('brushed_concrete_2', 6.4, tint=(.80, .79, .78), rough=(.55, 1.0), bump=.035)
def paving(): return scan('brushed_concrete_2', 2.2, tint=(.62, .61, .60), rough=(.18, .7), bump=.01)


def sea(haze_density=.0030, tint=(1, .90, .84), box_=((400, 300, 30), (0, 110, 14.9)), calm=1.0):
    bpy.ops.mesh.primitive_plane_add(size=1200, location=(0, 300, 0)); w = bpy.context.object
    m, n, l, b = nodes('water'); b.inputs['Base Color'].default_value = (.004, .010, .014, 1); b.inputs['Roughness'].default_value = .02; b.inputs['IOR'].default_value = 1.33
    g = n.new('ShaderNodeNewGeometry'); h = None
    for sc, st, sy in ((.30, .026 * calm, .4), (1.7, .0065 * calm, .45)):
        mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (sc * sy, sc, sc); l.new(g.outputs['Position'], mp.inputs[0])
        t = n.new('ShaderNodeTexNoise'); t.inputs['Detail'].default_value = 4; l.new(mp.outputs[0], t.inputs['Vector'])
        bp = n.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = st; l.new(t.outputs[0], bp.inputs['Height'])
        if h: l.new(h, bp.inputs['Normal'])
        h = bp.outputs[0]
    l.new(h, b.inputs['Normal']); give(w, m)
    if haze_density: haze(haze_density, tint, *box_, .6)


def letters(door_power=1300, warm_strength=3.4):
    stone = concrete(); warm = glow('warm', colour=(1.0, .42, .12), strength=warm_strength)
    def letter(ch, x, y, dw, dh):
        o = words(ch, H, D, stone, (x, y, 0), bevel=.05, font=BLACK); bpy.context.view_layer.update()
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH'); o = bpy.context.object
        bpy.context.view_layer.update(); t = BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get()); inv = o.matrix_world.inverted(); r = inv.to_3x3()
        hit = lambda px, z: t.ray_cast(inv @ Vector((px, y - 30, z)), (r @ Vector((0, 1, 0))).normalized())[0] is not None
        PLACE[ch] = {'x': [x, x + max((inv.inverted() @ v.co).x for v in o.data.vertices) - x], 'y': y, 'solid': [round(x + i * .1, 1) for i in range(0, 130) if hit(x + i * .1, 1.0)], 'gate_h': next((z / 20 for z in range(2, 100) if hit((x + max((inv.inverted() @ v.co).x for v in o.data.vertices)) / 2, z / 20)), 0)}
        solid(o)
        if ch == 'A':        # open the gate up to three metres, along the slope of its own legs
            edge = lambda z, d: next(cx + d * i * .02 for i in range(400) if hit(cx + d * i * .02, z)); cx = sum(PLACE[ch]['x']) / 2
            (l0, l1), (r0, r1) = [(edge(.3, d), edge(1.2, d)) for d in (-1, 1)]; at = lambda e0, e1, z: e0 + (e1 - e0) * (z - .3) / .9
            z0, z1 = -.5, GATE; q = [(at(l0, l1, z0), z0), (at(r0, r1, z0), z0), (at(r0, r1, z1), z1), (at(l0, l1, z1), z1)]
            v = [(px, y - 6, pz) for px, pz in q] + [(px, y + 6, pz) for px, pz in q]; me = bpy.data.meshes.new('gate'); me.from_pydata(v, [], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]); me.update()
            c = bpy.data.objects.new('gate', me); bpy.context.collection.objects.link(c); c.hide_render = True; m = o.modifiers.new('gate', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
            PLACE[ch].update(left=at(l0, l1, 0), right=at(r0, r1, 0), left_top=at(l0, l1, z1), right_top=at(r0, r1, z1), gate=(at(l0, l1, 0) + at(r0, r1, 0)) / 2)
        if not dw: return
        def head(px):            # how high the stone goes, unbroken, over the whole width of a door here
            z = .1
            while z < dh + .6 and all(hit(px + q, z) for q in (-dw / 2 - .25, -dw / 4, 0, dw / 4, dw / 2 + .25)): z += .05
            return z
        tops = [(x + i * .05, head(x + i * .05)) for i in range(260)]; best = max(t for _, t in tops); ok = [p for p, t in tops if t > best - .08]
        px = ok[len(ok) // 2]; dh = min(dh, best - .42); PLACE[ch].update(door=px, door_h=round(dh, 2))
        bpy.ops.mesh.primitive_cube_add(size=1, location=(px, y - D / 2, dh / 2)); c = bpy.context.object; c.scale = (dw, 5.0, dh); c.hide_render = True
        m = o.modifiers.new('door', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
        solid(panel((px, y - D / 2 + 2.46, dh / 2), dw - .02, dh, warm), 'light')
        l = bpy.data.lights.new('door', 'AREA'); l.size = min(1.2, dw * .8); l.energy = door_power * dw / 1.55; l.color = (1, .55, .24); lo = bpy.data.objects.new('door', l); bpy.context.collection.objects.link(lo); lo.location = (px, y - D / 2 + 1.6, dh * .56); lo.rotation_euler = (math.radians(90), 0, 0); lo.visible_camera = False
    letter('D', -12.5, 0, 1.55, 3.2); letter('A', -.2, 6.0, 0, 0); letter('S', 13.5, 12.0, 1.15, 2.05)


def slabs(points, w=3.1, step=1.98, m=None):
    """Stepping slabs along a line of points, all square to the picture like the first ones."""
    m = m or paving(); (x0, y0), (x1, y1) = points; n = int(abs(y1 - y0) // step) + 1
    for i in range(n): t = i * step / abs(y1 - y0); solid(box((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, .04), (w, 1.66, .24), m, .02))
    return m


def dusk(phone=False):
    start(exposure=-.15); letters(); m = paving(); dx = PLACE['D']['door']
    for i in range(12): solid(box((dx - i * .34, -4.4 - i * 1.98, .04), (3.1, 1.66, .24), m, .02))
    solid(box((dx + 1.2, -3.35, .04), (6.2, 1.5, .24), m, .02)); solid(box((dx, -1.35, .04), (1.53, 2.5, .22), m))
    solid(figure((dx + 1.65, -2.90, .16), 1.82, lit=2.2), 'figure')
    sea(); sky('syferfontein_0d_clear_puresky', .85, 200); soft((-30, -30, 14), (0, 0, 5), 20, 12, 900, (.55, .70, 1))


SCREENS = ['kai', 'aurora', 'lake', 'cohors', 'career']
FIRST, GAP, SW, SH, TURN = 13.0, 13.0, 6.2, 3.875, math.radians(38)
HALF, TALL, LONG, BAY = 7.8, 8.4, 88.0, 4.0


def monolith(x, y, side, pic, sw=SW, sh=SH, turn=TURN, bottom=.85, gain=2.0, stone=None, name=None):
    """A slab standing in the water with a lit screen let into its face, turned towards whoever is coming."""
    t = -side * turn if side else 0; n = Vector((math.sin(t), -math.cos(t), 0)); c = Vector((x, y, bottom + sh / 2))
    back = c - n * .30; o = box((back.x, back.y, (bottom + sh + .38) / 2 - .15), (sw + .7, .56, bottom + sh + .38 + .3), stone, .03, t); solid(o)
    p = panel(c + n * .0, sw, sh, glow('scr-' + pic, f'{pic}.jpg', strength=gain), (math.pi / 2, 0, t)); solid(p, 'screen:' + (name or pic)); p.location = c + n * -.012
    PLACE.setdefault('screens', {})[name or pic] = {'at': list(c), 'n': list(n)}


LIT = {}                  # emission nodes of the screens, so a camera path can switch them on and off


def hall(phone=False):
    start(exposure=.10)
    stone = concrete(); m = paving(); fin = scan('brushed_concrete_2', 5.0, tint=(.82, .81, .80), rough=(.55, 1.0), bump=.03)
    for i in range(int((LONG + 14) / 1.98)): solid(box((0, -12 + i * 1.98, .04), (3.0, 1.66, .24), m, .02))
    n = int((LONG + 20) / BAY)
    for i in range(n):
        y = -14 + i * BAY
        if y > LONG + 1: break
        for s in (-1, 1): solid(box((s * (HALF + .55), y, TALL / 2 - .2), (1.1, .56, TALL + .4), fin, .02))
        if i % 2 == 0: solid(box((0, y, TALL + .45), (1.7, .56, .6), fin, .02))
    for s in (-1, 1): solid(box((s * (HALF + 1.1 + .8) / 2, LONG / 2 - 7, TALL + .40), (HALF + 1.1 - .8, LONG + 16, .8), stone, .03))
    dw, dh = 1.9, 3.9
    for s in (-1, 1): solid(box((s * (dw / 2 + (HALF + 1.1 - dw / 2) / 2), LONG, TALL / 2 - .2), (HALF + 1.1 - dw / 2, .9, TALL + .4), stone, .03))
    solid(box((0, LONG, dh + (TALL - dh) / 2), (dw, .9, TALL - dh), stone, .0)); warm = glow('warm', colour=(1.0, .42, .12), strength=3.4)
    solid(panel((0, LONG + 1.6, dh / 2), 6, dh + 2, warm), 'light'); solid(box((0, LONG + .4, .04), (dw, 2.4, .22), m)); soft((0, LONG + 1.0, dh * .5), (0, LONG - 20, 1), 1.6, 3.2, 1500, (1, .55, .24))
    for i, pic in enumerate(SCREENS): s = 1 if i % 2 == 0 else -1; monolith(s * 4.45, FIRST + i * GAP, s, pic, stone=stone)
    for x, y, s, pic, w in ((5.7, 79.6, 1, 'web', 3.0), (3.4, 83.2, 1, 'decor', 2.3), (-5.6, 78.6, -1, 'amore', 2.7), (-3.5, 82.6, -1, 'studio', 2.2)): monolith(x, y, s, pic, w, w * .625, math.radians(24), .75, 1.9, stone)
    line = glow('line', colour=(1.0, .46, .16), strength=20)
    for i in range(1, n, 2):
        y = -14 + i * BAY
        if y < LONG - 1:
            for s in (-1, 1): box((s * (HALF - .03), y, .62), (.05, .09, 1.0), line)
    for mt in bpy.data.materials:
        if mt.name.startswith('scr-'): LIT[mt.name[4:]] = mt.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    sea(.007, (1, .92, .88), ((60, LONG + 60, 12), (0, LONG / 2, 5.9)), calm=.55); sky('syferfontein_0d_clear_puresky', 2.1, 200, seen=.29)


CUE = {}                  # what a camera path may change on the way: the time of day at the gate


def gate(phone=False):
    import gate_world; gate_world.build(sys.modules[__name__])


def arrive(phone=False):
    """The same place as dusk an hour later: nobody has lit the doors yet. The welcome glides in from far out."""
    scene = start(exposure=-.35); letters(door_power=0.0, warm_strength=0.0); m = paving(); dx = PLACE['D']['door']
    for i in range(12): solid(box((dx - i * .34, -4.4 - i * 1.98, .04), (3.1, 1.66, .24), m, .02))
    solid(box((dx + 1.2, -3.35, .04), (6.2, 1.5, .24), m, .02)); solid(box((dx, -1.35, .04), (1.53, 2.5, .22), m))
    solid(figure((dx + 1.65, -2.90, .16), 1.82, lit=1.3), 'figure')
    sea(.0016, (.72, .80, 1), calm=.75); w = sky('qwantani_night_puresky', .42, 150); n, l = w.node_tree.nodes, w.node_tree.links
    g = n.new('ShaderNodeVectorMath'); g.operation = 'MULTIPLY'; t = next(q for q in n if q.type == 'TEX_ENVIRONMENT'); l.new(t.outputs[0], g.inputs[0]); g.inputs[1].default_value = (.30, .46, 1.0); l.new(g.outputs[0], n['Background'].inputs[0])
    sun((62, 0, -30), .07, (.62, .76, 1), 1.0)


BUILD = {'arrive': arrive, 'dusk': dusk, 'hall': hall, 'gate': gate}
