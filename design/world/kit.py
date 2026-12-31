# Shared pieces for the three scenes: real skies, scanned concrete, glowing screens, the figure, the camera.
import bpy, math, os, sys
from mathutils import Vector, Matrix
W = os.path.dirname(os.path.abspath(__file__))
A = lambda *p: os.path.join(W, 'assets', *p)
T = lambda n: os.path.join(W, 'tex', n)
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RES, SPP = int(args[0]) if args else 960, int(args[1]) if len(args) > 1 else 64


def start(look='AgX - Medium High Contrast', exposure=0.0, volume=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = 'OPTIX'; p.get_devices()
    for d in p.devices: d.use = d.type == 'OPTIX'
    c = s.cycles
    c.device = 'GPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.015
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = True
    c.max_bounces = 10; c.diffuse_bounces = 5; c.glossy_bounces = 5; c.transparent_max_bounces = 16
    c.volume_bounces = 1; c.sample_clamp_indirect = 8; c.caustics_reflective = c.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y = RES, RES * 9 // 16
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_depth = '16'
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = look; s.view_settings.exposure = exposure
    return s


def nodes(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    return m, n, l, n['Principled BSDF']


def sky(hdr, strength=1.0, turn=0.0, seen=1.0):
    w = bpy.data.worlds.new('sky'); bpy.context.scene.world = w; w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    t = n.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(A(hdr, hdr + '.hdr'))
    m = n.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value[2] = math.radians(turn)
    c = n.new('ShaderNodeTexCoord'); l.new(c.outputs['Generated'], m.inputs[0]); l.new(m.outputs[0], t.inputs[0])
    b = n['Background']; b.inputs[1].default_value = strength; l.new(t.outputs[0], b.inputs[0])
    if seen != 1.0:   # what we see (and see mirrored) can be dimmer than the light it gives
        lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMix'); mx.data_type = 'FLOAT'; mm = n.new('ShaderNodeMath'); mm.operation = 'MAXIMUM'
        l.new(lp.outputs['Is Camera Ray'], mm.inputs[0]); l.new(lp.outputs['Is Glossy Ray'], mm.inputs[1])
        l.new(mm.outputs[0], mx.inputs[0]); mx.inputs[2].default_value = strength; mx.inputs[3].default_value = strength * seen
        l.new(mx.outputs[0], b.inputs[1])
    return w


def scan(tex, size=3.0, tint=(1, 1, 1), rough=(0.0, 1.0), bump=0.02, turn=0):
    """A scanned surface, laid on from all sides at a real size in metres."""
    m, n, l, b = nodes(tex)
    c = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); l.new(c.outputs['Position'], mp.inputs[0])
    mp.inputs['Scale'].default_value = (1 / size,) * 3; mp.inputs['Rotation'].default_value[2] = turn
    def img(k, colour):
        t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(A(tex, k + '.jpg')); t.projection = 'BOX'; t.projection_blend = 0.15
        if not colour: t.image.colorspace_settings.name = 'Non-Color'
        l.new(mp.outputs[0], t.inputs[0]); return t
    d = img('diff', True); mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
    l.new(d.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1); l.new(mx.outputs[2], b.inputs['Base Color'])
    r = img('rough', False); mr = n.new('ShaderNodeMapRange'); mr.inputs[3].default_value, mr.inputs[4].default_value = rough
    l.new(r.outputs[0], mr.inputs[0]); l.new(mr.outputs[0], b.inputs['Roughness'])
    h = img('disp', False); bp = n.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = bump; bp.inputs['Strength'].default_value = 0.8
    l.new(h.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m


def plain(name, colour, rough=0.5, metal=0.0):
    m, n, l, b = nodes(name); b.inputs['Base Color'].default_value = (*colour, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    return m


def glow(name, picture=None, colour=(1, 1, 1), strength=2.0, coat=0.0):
    m, n, l, b = nodes(name)
    b.inputs['Base Color'].default_value = (0.01, 0.01, 0.012, 1); b.inputs['Roughness'].default_value = 0.12 if coat else 0.4
    b.inputs['Emission Strength'].default_value = strength
    if picture:
        t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(T(picture)); t.extension = 'EXTEND'; l.new(t.outputs[0], b.inputs['Emission Color'])
    else: b.inputs['Emission Color'].default_value = (*colour, 1)
    return m


def give(o, m):
    o.data.materials.clear(); o.data.materials.append(m); return o


def box(at, size, m, bevel=0.0, turn=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=(0, 0, turn)); o = bpy.context.object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel: md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 3
    return give(o, m)


def panel(at, w, h, m, turn=(math.pi / 2, 0, 0)):
    """An upright picture that faces -y."""
    bpy.ops.mesh.primitive_plane_add(size=1, location=at, rotation=turn); o = bpy.context.object; o.scale = (w, h, 1); return give(o, m)


def words(text, height, depth, m, at=(0, 0, 0), turn=(math.pi / 2, 0, 0), bevel=0.02, spacing=0.94, align='LEFT', font=None):
    c = bpy.data.curves.new(text, 'FONT'); c.body = text; c.font = bpy.data.fonts.load(font or T('notch.ttf'), check_existing=True)
    c.size = height / 0.7; c.extrude = depth / 2; c.bevel_depth = bevel; c.bevel_resolution = 2; c.space_character = spacing; c.align_x = align
    o = bpy.data.objects.new(text, c); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = turn
    c.materials.append(m); return o


def figure(at, height=1.76, lit=1.0, picture='person.png', turn=0.0):
    m, n, l, b = nodes('figure')
    t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(T(picture)); t.extension = 'CLIP'
    g = n.new('ShaderNodeMix'); g.data_type = 'RGBA'; g.blend_type = 'MULTIPLY'; g.inputs[0].default_value = 1; g.clamp_result = False
    l.new(t.outputs[0], g.inputs[6]); g.inputs[7].default_value = (lit, lit, lit, 1); l.new(g.outputs[2], b.inputs['Base Color']); l.new(t.outputs[1], b.inputs['Alpha'])
    b.inputs['Roughness'].default_value = 0.85; b.inputs['Specular IOR Level'].default_value = 0.1
    h = height * 1910 / 1820; w = h * 650 / 1910
    return panel((at[0], at[1], at[2] + h / 2 - height * 0.026), w, h, m, (math.pi / 2, 0, turn))


def sun(rot, strength, colour=(1, 1, 1), size=0.6):
    d = bpy.data.lights.new('sun', 'SUN'); d.energy = strength; d.color = colour; d.angle = math.radians(size)
    o = bpy.data.objects.new('sun', d); bpy.context.collection.objects.link(o); o.rotation_euler = [math.radians(a) for a in rot]; return o


def soft(at, aim, w, h, strength, colour=(1, 1, 1)):
    d = bpy.data.lights.new('soft', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = w, h; d.energy = strength; d.color = colour
    o = bpy.data.objects.new('soft', d); bpy.context.collection.objects.link(o); o.location = at
    o.rotation_euler = (Vector(aim) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o


def haze(density, colour=(1, 1, 1), size=(200, 200, 60), at=(0, 0, 0), aniso=0.35):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at); o = bpy.context.object; o.scale = size
    m = bpy.data.materials.new('haze'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.remove(n['Principled BSDF'])
    v = n.new('ShaderNodeVolumeScatter'); v.inputs['Density'].default_value = density; v.inputs['Anisotropy'].default_value = aniso; v.inputs['Color'].default_value = (*colour, 1)
    l.new(v.outputs[0], n['Material Output'].inputs['Volume']); return give(o, m)


def camera(at, aim, lens=28, focus=None, fstop=4.0, shift=(0, 0)):
    d = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', d); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o
    o.location = at; o.rotation_euler = (Vector(aim) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); d.lens = lens; d.shift_x, d.shift_y = shift; d.clip_end = 2000
    if focus: d.dof.use_dof = True; d.dof.focus_distance = focus; d.dof.aperture_fstop = fstop
    return o


def bring(name):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=A(name, name + '.gltf')); new = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in new if o.type == 'MESH']; extra = [o.name for o in new if o.type != 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes: o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    if len(meshes) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for x in extra:
        if x in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[x])
    return o


def shoot(name):
    s = bpy.context.scene; s.render.filepath = os.path.join(W, 'out', name); bpy.ops.render.render(write_still=True); print('DONE', name)
