# The resting places as plain pictures, cut to what the page shows.   python stills.py [wide|tall ...]
import json, os, sys
import numpy as np
from PIL import Image
from develop import grade
from pathlib import Path
P = str(Path(__file__).resolve().parents[2] / 'public' / 'world')
os.makedirs(P + '/still', exist_ok=True)
for shape in sys.argv[1:] or ['wide', 'tall']:
    for world in ('arrive', 'dusk', 'hall', 'gate'):
        facts = json.load(open(f'out/data/{world}.json'))
        for name, key in facts[shape]['rests'].items():
            f = f'out/film/{world}-{shape}/{key:03d}.png'
            if not os.path.exists(f): print('not yet', world, shape, name); continue
            im = Image.fromarray(grade(np.asarray(Image.open(f).convert('RGB')), world)); w, h = im.size; k = 1 / facts['over']; cw, ch = round(w * k), round(h * k)
            im = im.crop(((w - cw) // 2, (h - ch) // 2, (w + cw) // 2, (h + ch) // 2)); im = im.resize((1600, 900) if shape == 'wide' else (772, 1372), Image.LANCZOS)
            o = f'{P}/still/{world}-{name}' + ('-tall' if shape == 'tall' else ''); im.save(o + '.avif', quality=66, speed=4); im.save(o + '.webp', quality=84, method=6)
            print(world, name, shape, os.path.getsize(o + '.avif') // 1024, 'KB', os.path.getsize(o + '.webp') // 1024, 'KB')
