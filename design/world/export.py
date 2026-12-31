# Writes what the browser needs to stand inside the pictures: the solid shapes (metres, z up), where every
# picture was taken from, and the path between them.   blender -b -P export.py -- 64 1 <world>
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import json, struct, world
from world import BUILD, PLACE
from paths import Path
from film import OVER
from mathutils.geometry import tessellate_polygon
name = args[2]; BUILD[name](False)
for o in bpy.data.objects:                       # the 2 cm bevels are not worth their triangles
    for m in o.modifiers:
        if m.type == 'BEVEL': m.show_viewport = False
bpy.context.view_layer.update(); deps = bpy.context.evaluated_depsgraph_get()
V, F, parts, screens = [], [], [], {}
outline = json.load(open(os.path.join(W, 'tex', 'outline.json')))
def add(verts, tris, kind):
    base = len(V); seen = {}; idx = []
    for v in verts:
        k = (round(v[0], 3), round(v[1], 3), round(v[2], 3))
        if k not in seen: seen[k] = len(V); V.append(k)
        idx.append(seen[k])
    a = len(F); F.extend(tuple(idx[i] for i in t) for t in tris); F[a:] = [t for t in F[a:] if len(set(t)) == 3]
    parts.append([kind, a, len(F) - a])
order = lambda o: 0 if o['solid'] in ('stone', 'light') else 1
for o in sorted((o for o in bpy.data.objects if o.get('solid')), key=order):
    kind = o['solid']; mw = o.matrix_world
    if kind == 'figure':
        pts = [mw @ Vector((u - .5, .5 - v, 0)) for u, v in outline]; flat = [Vector((u, v, 0)) for u, v in outline]
        add([tuple(p) for p in pts], tessellate_polygon([flat]), 'figure'); continue
    me = o.evaluated_get(deps).to_mesh(); me.calc_loop_triangles(); vs = [tuple(mw @ v.co) for v in me.vertices]
    if kind.startswith('screen:'):
        q = [mw @ Vector(c) for c in ((-.5, .5, 0), (.5, .5, 0), (.5, -.5, 0), (-.5, -.5, 0))]; screens[kind[7:]] = [[round(x, 4) for x in p] for p in q]
    add(vs, [tuple(t.vertices) for t in me.loop_triangles], kind.split(':')[0]); o.evaluated_get(deps).to_mesh_clear()
def views(tall):
    p = Path(name, tall); r = lambda v: [round(x, 4) for x in v]
    line = []; n = len(p.p) - 1
    for i in range(n * 40 + 1): pos, aim, lens, cue = p.at(i / 40); line.append(r(pos) + r(aim) + [round(18 / lens, 5)])
    keys = p.keys(); assert len(keys) < 1000
    return {'rests': {k: keys.index(float(v)) for k, v in p.names.items()}, 'keys': [round(k, 4) for k in keys], 'path': line}
out = {'over': OVER, 'parts': [], 'screens': screens, 'wide': views(False), 'tall': views(True), 'verts': len(V), 'tris': len(F), 'place': {k: {q: w for q, w in v.items() if q != 'solid'} for k, v in PLACE.items() if k in 'DAS'}}
for k in ('stone', 'light', 'screen', 'figure'):      # one run of triangles per kind
    pass
runs = []
for kind, a, c in parts:
    if runs and runs[-1][0] == kind and runs[-1][1] + runs[-1][2] == a: runs[-1][2] += c
    else: runs.append([kind, a, c])
out['parts'] = runs
folder = os.path.join(W, 'out', 'data'); os.makedirs(folder, exist_ok=True)
with open(os.path.join(folder, f'{name}.bin'), 'wb') as f:
    f.write(struct.pack(f'<{len(V) * 3}f', *[c for v in V for c in v])); f.write(struct.pack(f'<{len(F) * 3}{"H" if len(V) < 65536 else "I"}', *[i for t in F for i in t]))
json.dump(out, open(os.path.join(folder, f'{name}.json'), 'w'), separators=(',', ':'))
print('EXPORT', name, len(V), 'points', len(F), 'triangles', [r[0] for r in runs], os.path.getsize(os.path.join(folder, f'{name}.bin')) // 1024, 'KB', 'json', os.path.getsize(os.path.join(folder, f'{name}.json')) // 1024, 'KB')
