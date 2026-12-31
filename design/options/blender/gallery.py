# 2. The Gallery: a long concrete hall, sun through a slatted roof, his projects as very large lit works on the wall.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
s = start(exposure=.70)
sky('kloofendal_48d_partly_cloudy_puresky', 2.0, 0)
wall = scan('brushed_concrete_2', 4.2, tint=(.98, .97, .95), rough=(.55, 1), bump=.012)
floor = scan('brushed_concrete_2', 5.2, tint=(.74, .74, .74), rough=(-.12, .34), bump=.002)
W2, L, H = 5.6, 40.0, 7.2
box((0, L / 2 - 4, -.1), (W2 * 2 + 1, L + 8, .2), floor)
box((-W2 - .25, L / 2 - 4, H / 2), (.5, L + 8, H), wall); box((W2 + .25, L / 2 - 4, H / 2), (.5, L + 8, H), wall); box((0, L + .2, H / 2), (W2 * 2 + 1, .5, H), wall); box((0, -8.2, H / 2), (W2 * 2 + 1, .4, H), wall)
beam = scan('brushed_concrete_2', 2.6, tint=(.90, .89, .87), rough=(.6, 1), bump=.01)
for i in range(62): box((0, -7.4 + i * .78, H - .22), (W2 * 2, .17, .62), beam)
for x in (-W2 + .25, W2 - .25): box((x, L / 2 - 4, H + .06), (.7, L + 8, .5), beam)
frame = plain('frame', (.012, .012, .014), .35, .6)
def work(y, pic, w=5.4, side=1, z=3.05, gain=2.4):
    h = w * .625; x = side * (W2 - .05); t = -side * math.pi / 2
    box((side * (W2 - .035), y, z), (.09, w + .14, h + .14), frame)
    panel((side * (W2 - .095), y, z), w, h, glow('art' + pic, f'{pic}.jpg', strength=gain), (math.pi / 2, 0, t if side > 0 else math.pi / 2))
    d = bpy.data.lights.new('spill', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = w, h; d.energy = 26
work(5.6, 'lake', 6.0); work(14.0, 'kai', 6.0); work(22.4, 'web', 6.0); work(30.8, 'cohors', 6.0)
# the far wall: one saturated picture, so the eye has somewhere to go
box((0, L - .08, 3.35), (8.1, .12, 5.5), frame); panel((0, L - .16, 3.35), 7.95, 5.3, glow('end', 'me-blue.jpg', strength=2.6))
black = plain('letters', (.010, .010, .012), .30, .85)
words('Parameswar', 1.72, .16, black, (-W2 + .10, 3.4, 3.15), (math.pi / 2, 0, math.pi / 2), .008); words('Das', 1.72, .16, black, (-W2 + .10, 3.4, 1.05), (math.pi / 2, 0, math.pi / 2), .008)
col = box((-2.25, 9.6, H / 2), (1.0, 1.0, H), wall, .015); figure((-2.12, 9.0, 0), 1.82, lit=1.7)
wood = plain('bench', (.16, .085, .045), .42); box((1.75, 11.4, .43), (.62, 3.4, .10), wood, .015)
for y in (10.1, 12.7): box((1.75, y, .19), (.5, .10, .38), frame)
plant = bring('potted_plant_02'); bb = [plant.matrix_world @ Vector(c) for c in plant.bound_box]; h = max(c.z for c in bb) - min(c.z for c in bb); k = 1.7 / h; plant.scale = (k,) * 3; plant.location = (-4.7, 13.2, -min(c.z for c in bb) * k); print('plant', round(h, 2))
sun((41, 0, 62), 8.5, (1, .87, .72), .5)
soft((-4.8, 14, 5.6), (5.6, 14, 1.5), 26, 1.2, 420, (.86, .92, 1))
haze(.006, (1, .97, .92), (W2 * 2, L + 8, H - .6), (0, L / 2 - 4, H / 2 - .3), .3)
camera((-.45, -4.2, 1.60), (.10, 20, 2.72), 21, 14, 5.6)
shoot('gallery')
