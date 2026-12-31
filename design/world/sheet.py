# python sheet.py <folder under out/> <columns> <cell width> → out/<name>.jpg
import sys, glob, os
from PIL import Image, ImageDraw
d, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sorted(glob.glob(f'out/{d}/*.png')); a = Image.open(fs[0]); h = a.height * w // a.width
s = Image.new('RGB', (cols * (w + 4), ((len(fs) + cols - 1) // cols) * (h + 4)), (20, 20, 20)); dr = ImageDraw.Draw(s)
for i, f in enumerate(fs):
    x, y = (i % cols) * (w + 4), (i // cols) * (h + 4); s.paste(Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS), (x, y)); dr.text((x + 4, y + 3), os.path.basename(f)[:3], fill=(255, 220, 120))
o = 'out/' + d.replace('/', '-') + '.jpg'; s.save(o, quality=86); print(o, s.size, len(fs))
