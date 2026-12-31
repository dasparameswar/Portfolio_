# The A: straight on across still water, night turning into sunrise. Imported by world.py.
from kit import *
import numpy as np


def build(W_):
    """He leans on the A's right leg. As we step back the sun comes up exactly in the gate."""
    start, letters, paving, slabs, solid, sea, PLACE, CUE, D = (getattr(W_, k) for k in ('start', 'letters', 'paving', 'slabs', 'solid', 'sea', 'PLACE', 'CUE', 'D'))
    scene = start(exposure=.2); letters(door_power=1000); m = paving(); fx = 6.0 - D / 2            # the A's front face
    left, right, mid = PLACE['A']['left'], PLACE['A']['right'], PLACE['A']['gate']; print('gate', round(left, 2), round(mid, 2), round(right, 2))
    slabs(((mid, fx + 4.5), (mid, fx - 30)), 3.0, 1.98, m); solid(box((mid + 1.9, fx - .85, .04), (7.4, 1.5, .24), m, .02))
    solid(figure((right + 1.15, fx - .34, .16), 1.82, lit=1.45), 'figure')
    line = glow('line', colour=(1.0, .46, .16), strength=14); lamps = []
    for x, d in ((left + .55, 1), (right - .55, -1)):
        box((x, fx + 2.6, .19), (.07, 4.6, .05), line); lamps.append(soft((x, fx + 2.6, .35), (x - d * 1.2, fx + 2.6, 6), .5, 4.4, 420, (1, .52, .22)))
    lamps.append(soft((mid - 1.6, fx - 5.2, .5), (right + 1.2, fx, 1.5), 1.6, .7, 250, (1, .66, .42)))
    rim = soft((right + 7, fx - 6, 5), (right + 1.1, fx, 1.4), 2.5, 2.5, 60, (.55, .70, 1))
    sea(.0022, (.80, .84, 1), calm=.8)
    # two skies, one fading into the other
    w = bpy.data.worlds.new('sky'); scene.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links
    bg = n['Background']; tc = n.new('ShaderNodeTexCoord'); out = []
    for hdr, turn in (('qwantani_night_puresky', 120), ('belfast_sunset_puresky', None)):
        t = n.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(A(hdr, hdr + '.hdr')); mp = n.new('ShaderNodeMapping')
        l.new(tc.outputs['Generated'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0])
        if turn is None:           # stand the brightest part of the horizon behind the A
            iw, ih = t.image.size; px = np.empty(iw * ih * 4, np.float32); t.image.pixels.foreach_get(px)
            row = px.reshape(ih, iw, 4)[int(ih * .5):int(ih * .53), :, :3].sum((0, 2)); k = np.convolve(np.r_[row[-60:], row, row[:60]], np.ones(121), 'valid'); u = (int(np.argmax(k)) + .5) / iw
            turn = math.degrees(-(u - .5) * 2 * math.pi) - 90; print('sun at u', round(u, 3), 'turn', round(turn, 1))
        mp.inputs['Rotation'].default_value[2] = math.radians(turn)
        g = n.new('ShaderNodeVectorMath'); g.operation = 'MULTIPLY'; l.new(t.outputs[0], g.inputs[0]); out.append(g)
    add = n.new('ShaderNodeVectorMath'); add.operation = 'ADD'; l.new(out[0].outputs[0], add.inputs[0]); l.new(out[1].outputs[0], add.inputs[1])
    l.new(add.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1
    disc_m = glow('sun', colour=(1.0, .50, .16), strength=0)
    bpy.ops.mesh.primitive_circle_add(vertices=64, radius=11, fill_type='NGON', location=(mid, 900, 0), rotation=(math.pi / 2, 0, 0)); disc = give(bpy.context.object, disc_m)
    sl = sun((88, 0, 180), 0, (1, .55, .28), 1.4); moon = sun((58, 0, -38), .10, (.62, .76, 1), 1.0)
    power = lambda mat: mat.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    ramp = lambda t, a, b: max(0., min(1., (t - a) / (b - a)))
    mix = lambda a, b, k: a + (b - a) * k

    def time(t):
        """0 is night, 1 is the sun just clear of the sea."""
        d, dark = ramp(t, .12, .95), 1 - ramp(t, .05, .75)
        out[0].inputs[1].default_value = tuple(q * .62 * dark ** 1.4 for q in (.30, .46, 1.0))
        k = .015 + .50 * d ** 1.5; out[1].inputs[1].default_value = tuple(k * q for q in (mix(.55, 1.12, d), mix(.72, .92, d), mix(1.35, .84, d)))
        disc.location.z = mix(-14, 24, ramp(t, .45, 1)); power(disc_m).default_value = 26 * ramp(t, .45, .8)
        sl.data.energy = 3.4 * ramp(t, .5, 1); sl.rotation_euler = (math.radians(90 - mix(.2, 1.6, ramp(t, .5, 1))), 0, math.radians(180)); moon.data.energy = .10 * dark
        power(line).default_value = mix(14, 3, d)
        for q, e in zip(lamps, (420, 420, 250)): q.data.energy = e * mix(1, .22, d)
        rim.data.energy = 60 * mix(1, .5, d); scene.view_settings.exposure = mix(.2, -.10, d)
    CUE['time'] = time; time(0)
