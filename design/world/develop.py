# From render to web picture: a little glow and colour, then AVIF. Only what is new.   python develop.py [set ...]
import sys, os, glob, json
from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np
from PIL import Image
from pathlib import Path
OUT = str(Path(__file__).resolve().parents[2] / 'public' / 'world')
LOOK = {'arrive': (1.22, 1.06, .30), 'dusk': (1.16, 1.05, .42), 'hall': (1.18, 1.06, .30), 'gate': (1.14, 1.05, .36)}     # colour, contrast, glow


def grade(f, world):
    sat, con, glow = LOOK[world]; f = f.astype(np.float32) / 255
    g = cv2.GaussianBlur(np.clip(f - .72, 0, 1), (0, 0), 26 * max(f.shape[:2]) / 1920); f = np.minimum(f + g * glow, 1.2)
    l = f @ np.array([.299, .587, .114], np.float32); f = l[..., None] + (f - l[..., None]) * sat
    return (np.clip((f - .5) * con + .492, 0, 1) * 255 + .5).astype(np.uint8)


def one(job):
    src, dst, world, q = job; cv2.setNumThreads(1)
    try: im = np.asarray(Image.open(src).convert('RGB'))
    except Exception as e: return f'skip {src}: {e}'       # still being written
    os.makedirs(os.path.dirname(dst), exist_ok=True); Image.fromarray(grade(im, world)).save(dst, quality=q, speed=5, subsampling='4:2:0')
    return os.path.getsize(dst)


if __name__ == '__main__':
    sets = sys.argv[1:] or [os.path.basename(d) for d in glob.glob('out/film/*')]; jobs = []
    for s in sets:
        for f in sorted(glob.glob(f'out/film/{s}/*.png')):
            d = f'{OUT}/{s}/{os.path.basename(f)[:3]}.avif'
            if not os.path.exists(d) or os.path.getmtime(d) < os.path.getmtime(f): jobs.append((f, d, s.split('-')[0], 70))
    with ProcessPoolExecutor(3) as ex: sizes = list(ex.map(one, jobs))
    ok = [x for x in sizes if isinstance(x, int)]; print(len(ok), 'pictures', sum(ok) // 1024, 'KB', 'each', (sum(ok) // max(1, len(ok))) // 1024, 'KB', [x for x in sizes if not isinstance(x, int)][:3])
