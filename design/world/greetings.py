# The greetings as solid letters. Two steps, because outlines need OpenCV and solids need Blender:
#   python greetings.py                      pictures → outlines, and the glow around each word
#   blender -b -P greetings.py -- solid      outlines → public/world/words.bin and words.json
import json, os, struct, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; OUT = HERE.parents[1] / 'public' / 'world'; W = HERE / 'out' / 'words'
DEEP = .16          # how thick the letters are, as a share of the word's height
PAD = .55           # how far the glow reaches, same measure
CELL = (256, 112)   # one word's glow in the picture that holds them all, two to a row


def outlines():
    import cv2, numpy as np
    from PIL import Image
    names = json.load(open(W / 'list.json')); out = {}; sheet = np.zeros((CELL[1] * ((len(names) + 1) // 2), CELL[0] * 2), np.uint8)
    for i, n in enumerate(names):
        g = cv2.imread(str(W / f'{n}.png'), 0); ys, xs = np.where(g > 127); g = g[ys.min() - 4:ys.max() + 5, xs.min() - 4:xs.max() + 5]; h = ys.max() - ys.min() + 1; w = xs.max() - xs.min() + 1
        up = cv2.GaussianBlur(cv2.resize(g, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC), (0, 0), 1.6); cs, tree = cv2.findContours((up > 127).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); rings = []
        for c in cs:
            if cv2.contourArea(c) < 60: continue
            s = c[:, 0].astype(np.float32); k = 5                              # a light smoothing takes the pixel steps out
            s = np.stack([np.convolve(np.r_[s[-k:, a], s[:, a], s[:k, a]], np.ones(2 * k + 1) / (2 * k + 1), 'valid') for a in (0, 1)], 1).astype(np.float32)
            p = cv2.approxPolyDP(s[:, None], 2.0, True)[:, 0]
            rings.append([[round(float(x / 3 - 4) / h, 5), round(float(h + 4 - y / 3) / h, 5)] for x, y in p])
        out[n] = {'wide': round(w / h, 4), 'rings': rings}
        pad = int(h * PAD); big = cv2.copyMakeBorder(g[4:-4, 4:-4], pad, pad, pad, pad, cv2.BORDER_CONSTANT); f = big.astype(np.float32) / 255
        halo = sum(k * cv2.GaussianBlur(f, (0, 0), h * s) for k, s in ((.55, .045), (.55, .11), (.75, .22))); fade = np.minimum.outer(np.minimum(np.arange(big.shape[0]), np.arange(big.shape[0])[::-1]), np.full(big.shape[1], 1e9)); fx = np.minimum(np.arange(big.shape[1]), np.arange(big.shape[1])[::-1])
        halo *= np.clip(np.minimum(fade, fx[None]) / (pad * .6), 0, 1); r, c_ = divmod(i, 2); sheet[r * CELL[1]:(r + 1) * CELL[1], c_ * CELL[0]:(c_ + 1) * CELL[0]] = (np.clip(cv2.resize(halo, CELL, interpolation=cv2.INTER_AREA), 0, 1) * 255).astype(np.uint8)
    json.dump(out, open(W / 'outlines.json', 'w')); Image.fromarray(sheet).save(OUT / 'words.avif', quality=60); Image.fromarray(sheet).save(W / 'halo.png'); print({k: (v['wide'], len(v['rings']), sum(map(len, v['rings']))) for k, v in out.items()}, os.path.getsize(OUT / 'words.avif') // 1024, 'KB glow')


def solids():
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); words = json.load(open(W / 'outlines.json')); V, F, index = [], [], []
    for n, d in words.items():
        c = bpy.data.curves.new(n, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = DEEP / 2; c.bevel_depth = 0
        for ring in d['rings']:
            s = c.splines.new('POLY'); s.points.add(len(ring) - 1); s.use_cyclic_u = True
            for p, (x, y) in zip(s.points, ring): p.co = (x - d['wide'] / 2, y, 0, 1)
        o = bpy.data.objects.new(n, c); bpy.context.collection.objects.link(o); bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.calc_loop_triangles(); base = len(V); a = len(F); seen = {}; idx = []
        for v in me.vertices:
            k = (round(v.co.x * 4000), round(-v.co.z * 4000), round(v.co.y * 4000))        # x along the word, y away from the reader, z up
            if k not in seen: seen[k] = len(V); V.append(k)
            idx.append(seen[k])
        F.extend(t for t in (tuple(idx[i] for i in t.vertices) for t in me.loop_triangles) if len(set(t)) == 3); index.append({'name': n, 'wide': d['wide'], 'from': a * 3, 'count': (len(F) - a) * 3})
    assert len(V) < 65536 and max(abs(q) for v in V for q in v) < 32768
    with open(OUT / 'words.bin', 'wb') as f: f.write(struct.pack(f'<{len(V) * 4}h', *[q for v in V for q in (*v, 0)])); f.write(struct.pack(f'<{len(F) * 3}H', *[i for t in F for i in t]))
    json.dump({'verts': len(V), 'tris': len(F), 'unit': 4000, 'pad': PAD, 'words': index}, open(OUT / 'words.json', 'w'), separators=(',', ':')); print('WORDS', len(V), 'points', len(F), 'triangles', os.path.getsize(OUT / 'words.bin') // 1024, 'KB')


solids() if 'solid' in sys.argv else outlines()
