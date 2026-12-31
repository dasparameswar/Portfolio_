# Renders the walk.  blender -b -P film.py -- <width> <samples> <world> <wide|tall> <sheet|keys> [from] [to] [step]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import world; from world import BUILD, LIT, CUE
from paths import Path, lit
import time as clock
OVER = 1.12                          # the pictures show a little more than the page does, for leaning and turning


class Film:
    def __init__(self, name, tall, width):
        self.name, self.tall, self.path = name, tall, Path(name, tall); BUILD[name](tall); self.keys = self.path.keys()
        s = bpy.context.scene; s.render.use_persistent_data = True; s.render.resolution_x, s.render.resolution_y = (width, width * 16 // 9) if tall else (width, width * 9 // 16)
        d = bpy.data.cameras.new('film'); self.cam = bpy.data.objects.new('film', d); bpy.context.collection.objects.link(self.cam); s.camera = self.cam
        d.sensor_fit = 'HORIZONTAL'; d.sensor_width = 36; d.clip_end = 3000
        s.render.image_settings.color_depth = '8'; s.render.dither_intensity = 1.0

    def place(self, t):
        pos, aim, lens, cue = self.path.at(t); self.cam.location = pos; self.cam.rotation_euler = (Vector(aim) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); self.cam.data.lens = lens / OVER
        if LIT:
            for k, v in lit(pos[1]).items(): LIT[k].default_value = .03 + 1.97 * v * v * (3 - 2 * v)
        if cue is not None: CUE['time'](cue)


if __name__ == '__main__':
    name, shape, mode = args[2], args[3], args[4]; a, b, st = (int(args[5]) if len(args) > 5 else 0), (int(args[6]) if len(args) > 6 else 9999), (int(args[7]) if len(args) > 7 else 1)
    f = Film(name, shape == 'tall', RES); print('KEYS', name, shape, len(f.keys), 'rests', {k: f.keys.index(float(v)) for k, v in f.path.names.items()})
    folder = os.path.join(W, 'out', {'sheet': 'sheet', 'rests': 'rests'}.get(mode, 'film'), f'{name}-{shape}'); os.makedirs(folder, exist_ok=True); t0 = clock.time(); done = 0
    half = {'first': 0, 'second': 1}.get(mode); mode = 'keys' if half is not None else mode
    for i, t in enumerate(f.keys):
        if half is not None and i % 2 != half: continue
        to = os.path.join(folder, f'{i:03d}.png')
        if mode == 'rests' and t not in [float(v) for v in f.path.names.values()]: continue
        if i < a or i >= b or (i - a) % st or (mode == 'keys' and os.path.exists(to)): continue
        f.place(t); bpy.context.scene.render.filepath = to; bpy.ops.render.render(write_still=True); done += 1
    print('DONE', name, shape, done, 'pictures', round(clock.time() - t0, 1), 's')
