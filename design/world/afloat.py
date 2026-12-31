# The sixteen views of the boat in one picture, four to a row.   python afloat.py
import glob, os
from pathlib import Path
import numpy as np
from PIL import Image
OUT = Path(__file__).resolve().parents[2] / 'public' / 'world'; fs = sorted(glob.glob('out/boat/*.png')); a = Image.open(fs[0]); w, h = a.size; s = Image.new('RGBA', (w * 4, h * 4))
for i, f in enumerate(fs):
    im = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32); k = im[..., 3:] / 255; rgb = im[..., :3]
    rgb = np.where(k > .01, rgb, 0); im = np.dstack([rgb, im[..., 3]]); s.paste(Image.fromarray(im.astype(np.uint8), 'RGBA'), ((i % 4) * w, (i // 4) * h))
s.save(OUT / 'boat.avif', quality=68); print(s.size, os.path.getsize(OUT / 'boat.avif') // 1024, 'KB')
