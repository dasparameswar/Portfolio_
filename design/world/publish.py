# Copies the shapes and the path to the site, and notes which pictures exist if some are still missing.
import json, glob, os, shutil
from pathlib import Path
P = str(Path(__file__).resolve().parents[2] / 'public' / 'world')
for w in ('arrive', 'dusk', 'hall', 'gate'):
    d = json.load(open(f'out/data/{w}.json'))
    for s in ('wide', 'tall'):
        have = sorted(int(os.path.basename(f)[:3]) for f in glob.glob(f'{P}/{w}-{s}/*.avif')); n = len(d[s]['keys'])
        if len(have) < n: d[s]['have'] = have
        print(w, s, len(have), 'of', n)
    json.dump(d, open(f'{P}/{w}.json', 'w'), separators=(',', ':'))
    if w != 'arrive': shutil.copy(f'out/data/{w}.bin', f'{P}/{w}.bin')      # arrive has the same shapes as dusk
